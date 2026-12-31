// 自動プレイ2種。smart=目標を考える人、dumb=必殺か大きい塊を押すだけの人
import { Game, giftFor, rng } from '../engine.js';
const copy = (g, seed) => {
  const c = Object.create(Game.prototype), m = new Map();
  Object.assign(c, g); c.grid = g.grid.map((r) => r.map((p) => { if (!p) return p; const q = { ...p }; m.set(p, q); return q; }));
  c.mat = g.mat.map((r) => [...r]); c.goals = { ...g.goals }; c.r = rng(seed); return c; // 乱数は別にして、先の補充をのぞかない
};
const WORTH = { fish: 6, mouse: 5, web: 3.2, mat: 3, balloon: 3, box: 3 };
const need = (g) => { let s = 0; for (const k in g.goals) if (g.goals[k] > 0) s += g.goals[k] * (WORTH[k] ?? 1); return s; };
const deep = (g) => { let s = 0; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const p = g.grid[y][x]; if (p?.k === 'fish') s += (g.h - 1 - y) * 0.8; if (p?.k === 'box') s += p.hp; s += g.mat[y][x]; } return s; };
const aims = (g) => { const a = []; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const k = g.grid[y][x]?.k; if (k === 'box' || k === 'balloon' || k === 'mouse' || k === 'web') a.push([x, y, 1]); else if (k === 'fish') a.push([x, y, 2]); if (g.mat[y][x]) a.push([x, y, 0]); } return a; };
const near = (cells, a) => { let s = 0; for (const [x, y] of cells) for (const [i, j, k] of a) { if (k === 2) { if (x === i && y > j) s += 1.6; } else { const d = Math.abs(x - i) * 1.5 + (y < j ? (j - y) * 0.6 : (y - j) * 2); if (d < 5) s += (5 - d) * 0.09; } } return Math.min(s, 6); };
const settle = (g) => { for (let k = 0; k < 9; k++) if (!g.settle().ev.length) break; };
export const smart = (g, r) => {
  let best = null, top = -1e9; const a = aims(g), was = need(g) + deep(g);
  for (const q of g.groups()) {
    const gift = !q.sp && giftFor(q.cells.length), n = q.cells.length;
    for (const [x, y] of gift || q.sp ? [q.cells[0], q.cells[n - 1]] : [q.cells[0]]) {
      const t = copy(g, Math.floor(r() * 1e9)); t.tap(x, y); settle(t); const left = need(t); t.after();
      let v = (was - left - deep(t)) * 1.5 - (need(t) - left) * 0.8 + r();
      v += gift === 'bell' ? 9 : gift === 'yarn' ? 6 : gift === 'dash' ? 4 : 0;
      if (gift && a.some(([i, j]) => i === x || j === y)) v += 1.5;
      if (q.sp) v -= 4.5 * n - 3; else v += near(q.cells, a);
      if (v > top) [top, best] = [v, [x, y]];
    }
  }
  return best;
};
export const dumb = (g) => g.groups().sort((a, b) => b.sp - a.sp || b.cells.length - a.cells.length)[0]?.cells[0];
// クリアまでの手数。届かなければ 999
export const play = (lv, seed, bot, cap = 60, watch) => {
  const g = new Game({ ...lv, moves: cap }, seed), r = rng(seed ^ 0x5bd1e995);
  while (!g.won() && g.moves > 0) {
    for (let k = 0; k < 20 && !g.trio(); k++) if (!g.shuffle()) { if (g.anyMove()) break; return 999; }
    const p = bot(g, r); if (!p || !g.tap(...p)) throw Error('tap'); settle(g); g.after(); if (g.belt.length) settle(g); watch?.(g);
  }
  return g.won() ? g.used : 999;
};
