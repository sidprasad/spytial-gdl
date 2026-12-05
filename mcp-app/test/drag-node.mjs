import assert from 'node:assert/strict';

export async function dragNode(page, graph) {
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
