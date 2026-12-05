import { isGdlSequence, mountGdlSequence, mountGraph, renderSpytialGdl } from '../src/index.js';

const main = document.querySelector('main');
const stage = document.querySelector('#diagram');
const title = document.querySelector('#title');
const status = document.querySelector('#status');
const diagnostics = document.querySelector('#diagnostics');
const details = document.querySelector('#details');
const sourceText = document.querySelector('#source');
const initializeId = 'spytial-gdl-initialize';
let initialized = false;
let theme = 'light';
let graph;
let sequence;
let rendering;

const send = message => window.parent.postMessage({ jsonrpc: '2.0', ...message }, '*');
const notify = (method, params) => send({ method, params });

function updateHostContext(context) {
  if (context?.theme !== 'light' && context?.theme !== 'dark') return;
  theme = context.theme;
  document.documentElement.style.colorScheme = theme;
  graph?.setAttribute('theme', theme);
  sequence?.setTheme(theme);
}

function clearDiagram() {
  rendering?.abort();
  sequence?.dispose();
  stage.replaceChildren();
  delete stage.dataset.ready;
  graph = undefined;
  sequence = undefined;
}

async function render(result) {
  clearDiagram();
  const { title: diagramTitle, source, diagnostics: issues = [] } = result?.structuredContent ?? {};
  if (typeof source !== 'string') {
    for (const element of [stage, title, diagnostics, details]) element.hidden = true;
    status.textContent = result?.content?.find(item => item.type === 'text')?.text || 'No diagram was returned.';
    status.hidden = false;
    return;
  }

  rendering = new AbortController();
  const { signal } = rendering;
  title.textContent = diagramTitle;
  title.hidden = false;
  sourceText.textContent = source;
  details.hidden = false;
  diagnostics.replaceChildren(...issues.map(issue => {
    const item = document.createElement('li');
    item.textContent = issue;
    return item;
  }));
  diagnostics.hidden = !issues.length;
  status.textContent = 'Rendering diagram…';
  status.hidden = false;
  stage.hidden = false;

  try {
    if (isGdlSequence(source)) {
      sequence = mountGdlSequence(stage, source, { theme, ariaLabel: diagramTitle });
      await sequence.ready;
    } else {
      graph = mountGraph(stage, { theme, ariaLabel: diagramTitle });
      const result = await renderSpytialGdl(graph, source, { signal });
      if (!result.applied) throw new Error(result.reason || 'No layout was produced.');
    }
    if (signal.aborted) return;
    status.hidden = true;
    stage.dataset.ready = 'true';
  } catch (error) {
    if (signal.aborted) return;
    stage.hidden = true;
    status.textContent = error.message;
  }
}

const resize = new ResizeObserver(([entry]) => {
  notify('ui/notifications/size-changed', { height: Math.ceil(entry.contentRect.height) });
});

window.addEventListener('message', ({ source, data }) => {
  if (source !== window.parent || data?.jsonrpc !== '2.0') return;
  if (data.id === initializeId && !initialized) {
    if (data.error) {
      status.textContent = 'The conversation host could not open the Spytial viewer.';
      return;
    }
    initialized = true;
    updateHostContext(data.result?.hostContext);
    notify('ui/notifications/initialized');
    resize.observe(main);
    return;
  }
  if (!initialized) return;
  switch (data.method) {
    case 'ui/notifications/tool-result':
      void render(data.params);
      break;
    case 'ui/notifications/host-context-changed':
      updateHostContext(data.params);
      break;
    case 'ui/resource-teardown':
      resize.disconnect();
      clearDiagram();
      send({ id: data.id, result: {} });
      break;
    case 'ping':
      send({ id: data.id, result: {} });
      break;
  }
});

send({
  id: initializeId,
  method: 'ui/initialize',
  params: {
    protocolVersion: '2026-01-26',
    appInfo: { name: 'Spytial-GDL', version: '0.1.0' },
    appCapabilities: { availableDisplayModes: ['inline'] },
  },
});
