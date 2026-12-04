import { Console } from 'node:console';
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { deflateRawSync } from 'node:zlib';
import * as core from 'spytial-core';
import {
  compileGdlSequence, compileSpytialGdl, isGdlSequence, solveSpytialGdl, sourceDiagnostics,
} from '../src/index.js';

// The layout engine writes diagnostics to the console. Stdout is reserved for JSON-RPC.
globalThis.console = new Console(process.stderr);

const iconCdn = 'https://cdn.jsdelivr.net';
const resource = {
  uri: 'ui://spytial-gdl/diagram.html',
  name: 'Interactive Spytial diagram',
  mimeType: 'text/html;profile=mcp-app',
  _meta: { ui: { prefersBorder: true, csp: { resourceDomains: [iconCdn] } } },
};
const tool = {
  name: 'show_spytial_diagram',
  title: 'Show interactive Spytial diagram',
  description: [
    'Validate and render a node-and-edge diagram that you write for the user’s subject.',
    'Inspect the relevant context, write Spytial-GDL source with the important nodes, relationships, and spatial rules, and pass it as source.',
    'Use this when asked for Spytial or when the user prefers it over Mermaid.',
  ].join(' '),
  inputSchema: {
    type: 'object',
    properties: {
      source: { type: 'string', description: 'Raw Spytial-GDL or gdl-sequence source without a Markdown fence.' },
      title: { type: 'string' },
    },
    required: ['source'],
    additionalProperties: false,
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  _meta: {
    ui: { resourceUri: resource.uri, visibility: ['model'] },
    'openai/ui': { preferredModelDisplayMode: 'inline' },
  },
};

const instructions = [
  'When a graph would help explain the answer and the user prefers Spytial-GDL, write source for the subject of their request and call show_spytial_diagram.',
  'Use the actual entities and links from the conversation or the files you inspect. Pass the diagram as raw source.',
  'Use `parent[Parent] -> child[Child] : childOf` for an edge and `@orientation(selector=childOf, directions=[below])` to constrain its layout.',
  'For a sequence, start with `gdl-sequence` on its own line and put each complete snapshot in a `state name { ... }` block.',
  'Read the returned diagnostics and correct errors in generated source before presenting the diagram.',
  'For syntax and layout rules see https://www.siddharthaprasad.com/spytial-gdl/docs/.',
].join(' ');

function toolError(message) {
  return { isError: true, content: [{ type: 'text', text: message }] };
}

function diagnosticText(diagnostic) {
  const location = diagnostic.line == null ? '' : `Line ${diagnostic.line}: `;
  return `${location}${diagnostic.message.replace(/<\/?span\b[^>]*>/gi, '')}`;
}

function showDiagram(args) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) return toolError('Provide diagram arguments as an object.');
  const { source: gdl, title } = args;
  if (Object.keys(args).some(key => !Object.hasOwn(tool.inputSchema.properties, key)) ||
      typeof gdl !== 'string' || !gdl.trim() ||
      (title !== undefined && typeof title !== 'string')) {
    return toolError('Provide nonempty Spytial-GDL source and an optional title.');
  }

  const sequence = isGdlSequence(gdl);
  const compiled = sequence ? compileGdlSequence(gdl) : compileSpytialGdl(gdl);
  const sourceIssues = sequence ? compiled.diagnostics : sourceDiagnostics(compiled.annotationErrors, compiled.parseErrors);
  if (!compiled.ok) {
    return toolError(sourceIssues.map(diagnosticText).join('\n') || compiled.reason || 'Invalid Spytial-GDL source.');
  }

  const states = sequence ? compiled.states.map(state => state.compiled) : [compiled];
  const issues = new Set(sourceIssues.map(diagnosticText));
  for (const state of states) {
    const solved = solveSpytialGdl(core, state);
    for (const diagnostic of solved.diagnostics) issues.add(diagnosticText(diagnostic));
    if (solved.error) issues.add(diagnosticText(solved.error));
  }

  const name = title?.trim() || 'Spytial diagram';
  const summary = sequence ? `Spytial sequence with ${states.length} states.` : 'Interactive Spytial diagram.';
  const playground = 'https://www.siddharthaprasad.com/spytial-gdl/playground/#z=' +
    deflateRawSync(JSON.stringify({ m: gdl })).toString('base64url');
  let fenceLength = 3;
  for (const [backticks] of gdl.matchAll(/`+/g)) fenceLength = Math.max(fenceLength, backticks.length + 1);
  const fence = '`'.repeat(fenceLength);
  const text = [
    summary, ...issues,
    ...(playground.length <= 2000 ? [`[Open in the Spytial playground](${playground})`] : []),
    `${fence}${sequence ? 'gdl-sequence' : 'spytial-gdl'}\n${gdl.trimEnd()}\n${fence}`,
  ].join('\n\n');

  return {
    content: [{ type: 'text', text }],
    structuredContent: { title: name, source: gdl, diagnostics: [...issues] },
  };
}

let widget;
function readWidget() {
  widget ??= readFile(new URL('./widget.bundle.html', import.meta.url), 'utf8').catch(async error => {
    if (error.code !== 'ENOENT') throw error;
    // Compiling on demand is only for running this server from the checkout.
    const { buildWidget } = await import(new URL('./build-widget.mjs', import.meta.url));
    return buildWidget();
  });
  return widget;
}

const protocolVersions = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const methods = {
  initialize: ({ protocolVersion }) => ({
    protocolVersion: protocolVersions.includes(protocolVersion) ? protocolVersion : protocolVersions[0],
    serverInfo: { name: 'spytial-gdl', version: '0.1.0' },
    capabilities: { tools: {}, resources: {} },
    instructions,
  }),
  ping: () => ({}),
  'tools/list': () => ({ tools: [tool] }),
  'tools/call': ({ name, arguments: args = {} }) => name === tool.name
    ? showDiagram(args)
    : toolError(`Unknown tool: ${name}`),
  'resources/list': () => ({ resources: [resource] }),
  'resources/templates/list': () => ({ resourceTemplates: [] }),
  'resources/read': async ({ uri }) => uri === resource.uri
    ? { contents: [{ ...resource, text: await readWidget() }] }
    : null,
};

const send = message => process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);
const error = (id, code, message) => send({ id, error: { code, message } });

for await (const line of createInterface({ input: process.stdin, crlfDelay: Infinity })) {
  let request;
  try { request = JSON.parse(line); }
  catch { error(null, -32700, 'Parse error'); continue; }
  if (request?.jsonrpc !== '2.0' || typeof request.method !== 'string') {
    error(request?.id ?? null, -32600, 'Invalid request');
    continue;
  }
  if (request.id === undefined) continue;
  if (!Object.hasOwn(methods, request.method)) {
    error(request.id, -32601, 'Method not found');
    continue;
  }
  try {
    const result = await methods[request.method](request.params ?? {});
    if (result === null) error(request.id, -32002, 'Resource not found');
    else send({ id: request.id, result });
  } catch (cause) {
    console.error(cause);
    error(request.id, -32603, 'Spytial could not complete the request.');
  }
}
