import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { dragNode } from './drag-node.mjs';

test('MCP Inspector runs the packaged tool and displays a draggable graph', async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(20_000);
  const output = new URL('../../dist/inspector/', import.meta.url);
  await mkdir(output, { recursive: true });
  const screenshot = name => page.screenshot({ path: new URL(name, output).pathname });
  try {
    await page.goto('http://127.0.0.1:6274/');
    await page.getByRole('switch', { name: /^Connect or disconnect / }).press('Space');
    await page.locator('[data-testid="connection-status"][data-status="connected"]').waitFor();
    await page.locator('label[for$="-Apps"]').click();
    await page.getByText('Show interactive Spytial diagram', { exact: true }).first().click();
    const source = 'parser[Parser] -> checker[Checker] : feeds';
    await page.getByRole('textbox', { name: /^source/i }).fill(source);
    await page.getByTestId('open-app').click();

    // Inspector isolates the widget in a nested frame on a separate origin.
    const widget = page.frameLocator('[data-testid="apps-form"] iframe').frameLocator('iframe');
    await widget.locator('#diagram[data-ready="true"]').waitFor();
    assert.equal(await widget.locator('#source').textContent(), source);
    const graph = widget.locator('webcola-cnd-graph');
    assert.equal(await graph.locator('g.node').count(), 2);
    await screenshot('before-drag.png');
    await dragNode(page, graph);
    await screenshot('after-drag.png');
  } catch (error) {
    await screenshot('failure.png');
    for (const frame of page.frames()) {
      console.error(await frame.locator('body').innerText({ timeout: 2000 }).catch(() => 'Frame unavailable'));
    }
    throw error;
  }
});
