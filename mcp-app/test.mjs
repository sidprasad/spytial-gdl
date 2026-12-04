import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { exampleManifest } from '../scripts/example-manifest.mjs';
import { packageDesktop } from './package-desktop.mjs';

const examples = await exampleManifest();
const server = fileURLToPath(new URL('./server.mjs', import.meta.url));
const toolName = 'show_spytial_diagram';
const uri = 'ui://spytial-gdl/diagram.html';
const toolCall = args => ['tools/call', { name: toolName, arguments: args }];

function exchange(entry, ...requests) {
  const messages = [
    { id: 0, method: 'initialize', params: { protocolVersion: '2025-11-25', clientInfo: { name: 'test', version: '1' }, capabilities: {} } },
    { method: 'notifications/initialized' },
    ...requests.map(([method, params], index) => ({ id: index + 1, method, params })),
  ];
  const input = messages.map(message => JSON.stringify({ jsonrpc: '2.0', ...message })).join('\n') + '\n';
  const response = spawnSync(process.execPath, [entry], { input, encoding: 'utf8', maxBuffer: 8_000_000, timeout: 15_000 });
  assert.equal(response.status, 0, response.error?.message || response.stderr);
  const [initialize, ...answers] = response.stdout.trim().split('\n').map(line => JSON.parse(line));
  assert.equal(initialize.result.protocolVersion, '2025-11-25');
  assert.equal(answers.length, requests.length);
  return answers.map((answer, index) => {
    assert.equal(answer.id, index + 1);
    assert.equal(answer.error, undefined, JSON.stringify(answer.error));
    return answer.result;
  });
}

test('MCP exposes a source-only tool and the widget', () => {
  const [catalog, resources] = exchange(server, ['tools/list'], ['resources/list']);
  const [tool] = catalog.tools;
  assert.equal(tool._meta.ui.resourceUri, uri);
  assert.equal(tool._meta['openai/ui'].preferredModelDisplayMode, 'inline');
  assert.deepEqual(tool.inputSchema.required, ['source']);
  assert.deepEqual(Object.keys(tool.inputSchema.properties), ['source', 'title']);
  assert.equal(resources.resources[0].mimeType, 'text/html;profile=mcp-app');
});

test('MCP accepts authored source and returns syntax and layout diagnostics', () => {
  const [graph, malformed, unknown, conflict] = exchange(
    server,
    toolCall({ source: 'a[A] -> b[B]', title: 'My diagram' }),
    toolCall({ source: 'gdl-sequence\nstate {' }),
    toolCall({ example: 'binary-tree.gdl', source: 'a -> b' }),
    toolCall({ source: 'a -> b : next\nb -> a : next\n@orientation(selector=next, directions=[right])' }),
  );
  assert.equal(graph.structuredContent.title, 'My diagram');
  assert.equal(graph.structuredContent.source, 'a[A] -> b[B]');
  assert.match(graph.content[0].text, /Open in the Spytial playground/);
  assert.equal(malformed.isError, true);
  assert.match(malformed.content[0].text, /Line \d/);
  assert.equal(unknown.isError, true);
  assert.match(unknown.content[0].text, /source/);
  assert.ok(conflict.structuredContent.diagnostics.length > 0);
});

async function showWidget(page, resource, result) {
  // Simulate the MCP Apps host forwarding the tool result into a sandboxed widget.
  const html = resource.text;
  const imageDomains = resource._meta.ui.csp.resourceDomains;
  await page.goto('about:blank');
  await page.evaluate(({ html, imageDomains, result }) => {
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.style.cssText = 'display:block;width:100%;height:480px;border:0';
    addEventListener('message', event => {
      if (event.source !== frame.contentWindow) return;
      const message = event.data;
      if (message.method === 'ui/initialize') {
        frame.contentWindow.postMessage({ jsonrpc: '2.0', id: message.id, result: {
          protocolVersion: '2026-01-26', hostInfo: { name: 'Test host', version: '1.0' }, hostCapabilities: {}, hostContext: { theme: 'dark' },
        } }, '*');
      }
      if (message.method === 'ui/notifications/initialized') {
        frame.contentWindow.postMessage({ jsonrpc: '2.0', method: 'ui/notifications/tool-result', params: result }, '*');
      }
    });
    frame.srcdoc = html.replace('<head>', `<head><meta http-equiv="Content-Security-Policy"
      content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: ${imageDomains.join(' ')};">`);
    document.body.append(frame);
  }, { html, imageDomains, result });
  const frame = page.frameLocator('iframe');
  await frame.locator('#diagram[data-ready=true]').waitFor();
  return frame;
}

async function dragNode(page, graph) {
  const group = graph.locator('g.node').first();
  const node = group.locator(':scope > rect').first();
  await group.hover({ timeout: 3500 });
  const box = await node.boundingBox();
  assert.ok(box && box.width > 0);
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const before = await node.evaluate(el => ({ x: el.getBoundingClientRect().x, y: el.getBoundingClientRect().y }));
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 25, y + 32, { steps: 5 });
  // WebCola responds on the next animation frames rather than in the pointer handler.
  const during = await node.evaluate(async (el, original) => {
    const until = performance.now() + 500;
    let shift;
    do {
      await new Promise(requestAnimationFrame);
      const { x, y } = el.getBoundingClientRect();
      shift = Math.hypot(x - original.x, y - original.y);
    } while (shift <= 1 && performance.now() < until);
    return shift;
  }, before);
  await page.mouse.up();
  assert.ok(during > 1, 'the node follows a pointer drag');
}

test('the packaged plugin renders and supports drag on every example', { timeout: 60_000 }, async t => {
  // Build outside the checkout so missing runtime dependencies cannot resolve
  // against the repository's node_modules.
  const marketplace = await mkdtemp(join(tmpdir(), 'spytial-plugin-'));
  t.after(() => rm(marketplace, { recursive: true, force: true }));
  const archives = await packageDesktop(marketplace);
  for (const archive of Object.values(archives)) {
    const unpacked = spawnSync('unzip', ['-q', archive, '-d', marketplace], { encoding: 'utf8' });
    assert.equal(unpacked.status, 0, unpacked.error?.message ?? unpacked.stderr);
  }
  const root = join(marketplace, 'spytial-plugins');
  const claudeCatalog = JSON.parse(await readFile(join(root, '.claude-plugin', 'marketplace.json'), 'utf8'));
  assert.equal(claudeCatalog.name, 'spytial-local');
  const [catalogEntry] = claudeCatalog.plugins;
  assert.equal(catalogEntry.name, 'spytial-gdl');
  const plugin = join(root, catalogEntry.source);
  const config = JSON.parse(await readFile(join(plugin, 'mcp.json'), 'utf8'));
  const launch = config.mcpServers['spytial-gdl'];
  assert.equal(launch.type, 'stdio');
  assert.equal(launch.command, 'node');
  const [entry] = launch.args.map(arg => arg.replace('${PLUGIN_ROOT}', plugin));
  const codePlugin = JSON.parse(await readFile(join(plugin, '.claude-plugin', 'plugin.json'), 'utf8'));
  assert.equal(codePlugin.name, catalogEntry.name);
  const codeLaunch = codePlugin.mcpServers['spytial-gdl'];
  assert.equal(codeLaunch.command, 'node');
  assert.equal(codeLaunch.type, 'stdio');
  const [codeEntry] = codeLaunch.args.map(arg => arg.replace('${CLAUDE_PLUGIN_ROOT}', plugin));
  assert.equal(codeEntry, entry);
  const skill = join(plugin, 'skills', 'spytial-gdl');
  const originalSkill = new URL('../skills/spytial-gdl/', import.meta.url);
  for (const file of ['SKILL.md', 'scripts/render.mjs', 'references/check-and-export.md']) {
    assert.equal(await readFile(join(skill, file), 'utf8'), await readFile(new URL(file, originalSkill), 'utf8'));
  }
  assert.match(await readFile(join(skill, 'SKILL.md'), 'utf8'), /show_spytial_diagram/);
  const fixtures = [];
  for (const name of examples) {
    const source = await readFile(new URL(`../playground/examples/${name}`, import.meta.url), 'utf8');
    const enabled = source.replace(/^%%\{\r?\n([\s\S]*?)^\}%%/m, '$1');
    fixtures.push({ name, source });
    if (enabled !== source) fixtures.push({ name, source: enabled, variant: true });
  }
  const [resource, ...results] = exchange(
    entry,
    ['resources/read', { uri }],
    ...fixtures.map(({ source }) => toolCall({ source })),
  );
  const claude = JSON.parse(await readFile(join(marketplace, 'manifest.json'), 'utf8'));
  assert.equal(claude.server.type, 'node');
  assert.equal(claude.server.mcp_config.command, 'node');
  const [claudeEntry] = claude.server.mcp_config.args.map(arg => arg.replace('${__dirname}', marketplace));
  assert.equal(claudeEntry, join(marketplace, claude.server.entry_point));
  const [claudeResource, ...claudeExamples] = exchange(
    claudeEntry, ['resources/read', { uri }], ...fixtures.map(({ source }) => toolCall({ source })),
  );
  assert.deepEqual(claudeResource, resource);
  assert.deepEqual(claudeExamples, results);
  const browser = await chromium.launch({
    executablePath: process.env.SPYTIAL_CHROMIUM_EXECUTABLE,
    args: process.env.SPYTIAL_TEST_SINGLE_PROCESS ? ['--single-process', '--no-zygote', '--disable-gpu', '--disable-software-rasterizer'] : [],
  });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 660, height: 520 } });
  const iconRequests = new Set();
  await page.route('**/*', async route => {
    const url = route.request().url();
    if (!/^https:\/\/cdn\.jsdelivr\.net\/npm\/lucide-static@[^/]+\/icons\/(apple|cherry)\.svg$/.test(url)) {
      await route.abort();
      return;
    }
    iconRequests.add(url);
    await route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6"/></svg>' });
  });
  page.setDefaultTimeout(6500);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  for (const [index, result] of results.entries()) {
    const { name, source, variant } = fixtures[index];
    await t.test(`${name}${variant ? ' with layout rules enabled' : ''}`, async () => {
      assert.equal(result.isError, undefined, result.content[0].text);
      assert.deepEqual(result.structuredContent.diagnostics, []);
      assert.equal(result.structuredContent.source, source);
      const frame = await showWidget(page, resource.contents[0], result);
      const graph = frame.locator('webcola-cnd-graph').first();
      assert.equal(await graph.getAttribute('theme'), 'dark');
      await dragNode(page, graph);
      if (name === 'operand-order.gdl' && variant) {
        const positions = await graph.evaluate(el => Object.fromEntries(el.getNodePositions().map(({ id, x, y }) => [id, { x, y }])));
        for (const [operator, left, right] of [['mul', 'add', 'sub'], ['add', 'div', '1'], ['div', '8', '2'], ['sub', '9', '3']]) {
          assert.ok(positions[left].x < positions[operator].x && positions[right].x > positions[operator].x);
          assert.ok(positions[left].y > positions[operator].y && positions[right].y > positions[operator].y);
        }
        const scale = await graph.evaluate(el => el.getCurrentTransform().k);
        await graph.getByRole('button', { name: 'Zoom in' }).click();
        await frame.locator('webcola-cnd-graph').evaluate(async (el, before) => {
          const timeout = performance.now() + 2000;
          while (el.getCurrentTransform().k <= before && performance.now() < timeout) {
            await new Promise(requestAnimationFrame);
          }
          if (el.getCurrentTransform().k <= before) throw new Error('Zoom did not change the scale');
        }, scale);
      }
      if (name === 'apples.gdl' && variant) {
        assert.ok(await graph.locator('.group').count() >= 2);
        assert.equal(await graph.locator('image.node-icon').count(), 10);
        assert.equal(iconRequests.size, 2);
      }
      if (name === 'state-sequence.gdl') {
        await frame.getByRole('button', { name: 'Next state' }).click();
        await frame.getByText('2 / 3', { exact: true }).waitFor();
        await frame.getByRole('button', { name: 'Two states' }).click();
        await frame.locator('webcola-cnd-graph').nth(1).waitFor();
        assert.equal(await frame.locator('webcola-cnd-graph').count(), 2);
        await frame.getByRole('button', { name: 'One state' }).click();
        await frame.locator('webcola-cnd-graph').nth(1).waitFor({ state: 'detached' });
        await frame.getByRole('button', { name: 'Previous state' }).click();
        await frame.getByText('1 / 3', { exact: true }).waitFor();
      }
    });
  }
  assert.deepEqual(errors, []);
});
