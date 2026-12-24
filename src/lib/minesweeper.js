export const LEVELS = {
  Beginner: { cols: 9, rows: 9, mines: 10 },
  Intermediate: { cols: 16, rows: 16, mines: 40 },
  Expert: { cols: 30, rows: 16, mines: 99 },
};

export function newGame(level = 'Beginner') {
  const { cols, rows, mines } = LEVELS[level];
  return {
    level, cols, rows, mines,
    status: 'ready', // ready | playing | won | lost
    cells: Array.from({ length: cols * rows }, () => ({ mine: false, open: false, mark: '', near: 0 })),
  };
}

export function neighbours(g, i) {
  const x = i % g.cols;
  const y = (i / g.cols) | 0;
  const out = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if ((dx || dy) && nx >= 0 && ny >= 0 && nx < g.cols && ny < g.rows) out.push(ny * g.cols + nx);
    }
  }
  return out;
}

/** Mines are laid after the first click, so the first square is never a mine. */
function layMines(g, first, random) {
  const safe = new Set([first, ...neighbours(g, first)]);
  const free = g.cells.map((_, i) => i).filter((i) => !safe.has(i));
  for (let n = 0; n < g.mines; n++) {
    const k = n + Math.floor(random() * (free.length - n));
    [free[n], free[k]] = [free[k], free[n]];
    g.cells[free[n]].mine = true;
  }
  g.cells.forEach((c, i) => { c.near = neighbours(g, i).filter((j) => g.cells[j].mine).length; });
}

const copy = (g) => ({ ...g, cells: g.cells.map((c) => ({ ...c })) });

function reveal(g, start) {
  const stack = [start];
  while (stack.length) {
    const i = stack.pop();
    const c = g.cells[i];
    if (c.open || c.mark === 'flag') continue;
    c.open = true;
    if (c.mine) { g.status = 'lost'; c.hit = true; continue; }
    if (!c.near) stack.push(...neighbours(g, i));
  }
}

function settle(g) {
  if (g.status !== 'lost' && g.cells.every((c) => c.mine || c.open)) {
    g.status = 'won';
    g.cells.forEach((c) => { if (c.mine) c.mark = 'flag'; });
  }
  return g;
}

export function open(game, i, random = Math.random) {
  if (game.status === 'won' || game.status === 'lost') return game;
  if (game.cells[i].open || game.cells[i].mark === 'flag') return game;
  const g = copy(game);
  if (g.status === 'ready') { layMines(g, i, random); g.status = 'playing'; }
  reveal(g, i);
  return settle(g);
}

/** Open all neighbours of a number whose flags are already placed. */
export function chord(game, i) {
  const c = game.cells[i];
  if (game.status !== 'playing' || !c.open || !c.near) return game;
  const around = neighbours(game, i);
  if (around.filter((j) => game.cells[j].mark === 'flag').length !== c.near) return game;
  const g = copy(game);
  around.forEach((j) => reveal(g, j));
  return settle(g);
}

export function mark(game, i) {
  if (game.status === 'won' || game.status === 'lost' || game.cells[i].open) return game;
  const g = copy(game);
  g.cells[i].mark = { '': 'flag', flag: '?', '?': '' }[g.cells[i].mark];
  return g;
}

export const minesLeft = (g) => g.mines - g.cells.filter((c) => c.mark === 'flag').length;
