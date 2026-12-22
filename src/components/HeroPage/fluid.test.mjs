import assert from 'node:assert/strict';
import test from 'node:test';

import { createFluid, PER_CELL } from './fluid.js';

test('wine poured in a glass stays in it, and settles at the bottom', () => {
  const columns = 22;
  const rows = 40;
  const most = Math.round(20 * 10 * PER_CELL); // enough for 10 rows of cells
  const fluid = createFluid(columns, rows, most);

  for (let step = 0; step < 900; step += 1) {
    for (let n = 0; n < 6; n += 1) fluid.add(9 + n * 0.6, 36, 0, -40);
    fluid.step(1 / 120, 100);
  }

  assert.equal(fluid.count, most);

  const heights = [...fluid.y].sort((a, b) => a - b);
  assert.ok([...fluid.x].every((x) => x >= 1 && x <= columns - 1));
  assert.ok(heights[0] >= 1);

  const surface = heights[Math.floor(most * 0.98)] - 1;
  assert.ok(surface > 8.5 && surface < 13, `the surface is at ${surface}`);
});
