import test from 'node:test';
import assert from 'node:assert/strict';
import { flood, hexToRgb } from '../src/lib/flood.js';

test('fills up to a wall and no further', () => {
  const w = 9;
  const h = 7;
  const d = new Uint8ClampedArray(w * h * 4).fill(255);
  for (let y = 0; y < h; y++) d.set([0, 0, 0, 255], (y * w + 4) * 4);
  assert.equal(flood(d, w, h, 1, 1, hexToRgb('#ff0000')), 28);
  assert.deepEqual([...d.slice(0, 3)], [255, 0, 0]);
  assert.deepEqual([...d.slice(5 * 4, 5 * 4 + 3)], [255, 255, 255]);
});

test('filling with the colour already there finishes', () => {
  const d = new Uint8ClampedArray(400).fill(255);
  assert.equal(flood(d, 10, 10, 5, 5, [255, 255, 255]), 100);
});
