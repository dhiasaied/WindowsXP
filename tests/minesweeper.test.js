import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, newGame, open, mark, chord, neighbours, minesLeft } from '../src/lib/minesweeper.js';

test('the first square and its neighbours are never mines, on every level', () => {
  for (const level of Object.keys(LEVELS)) {
    for (let n = 0; n < 40; n++) {
      const i = (n * 37) % (LEVELS[level].cols * LEVELS[level].rows);
      const g = open(newGame(level), i);
      assert.equal(g.cells.filter((c) => c.mine).length, LEVELS[level].mines);
      assert.ok(!g.cells[i].mine && g.cells[i].near === 0 && g.cells[i].open);
    }
  }
});

test('opening every safe square wins and flags the mines', () => {
  let g = open(newGame(), 0);
  g.cells.forEach((c, i) => { if (!c.mine) g = open(g, i); });
  assert.equal(g.status, 'won');
  assert.equal(minesLeft(g), 0);
});

test('opening a mine loses, and a flagged square cannot be opened', () => {
  const g = open(newGame(), 40);
  const i = g.cells.findIndex((c) => c.mine);
  assert.equal(open(mark(g, i), i).status, 'playing');
  assert.equal(open(g, i).status, 'lost');
});

test('marks cycle flag, question, empty', () => {
  let g = newGame();
  const seen = [1, 2, 3].map(() => (g = mark(g, 5)).cells[5].mark);
  assert.deepEqual(seen, ['flag', '?', '']);
});

test('chording opens the neighbours only when the flags match', () => {
  let g = open(newGame(), 0);
  const i = g.cells.findIndex((c) => c.open && c.near);
  assert.equal(chord(g, i), g);
  neighbours(g, i).filter((j) => g.cells[j].mine).forEach((j) => { g = mark(g, j); });
  g = chord(g, i);
  assert.ok(neighbours(g, i).every((j) => g.cells[j].open || g.cells[j].mine));
});
