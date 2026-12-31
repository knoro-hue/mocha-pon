// 自動プレイで手数を決める。node tools/tune.mjs [--check]
import fs from 'node:fs';
import { Game, giftFor } from '../engine.js';
import { level, COUNT } from '../levels.js';
import { MOVES } from '../moves.js';
const clone = (g) => Game.load(g.lv, structuredClone(g.save()));
const need = (g) => { let s = 0; for (const [k, v] of Object.entries(g.goals)) s += v * (k[0] === 'c' ? 1 : k === 'fish' ? 6 : 3); return s; };
const deep = (g) => { let s = 0; g.grid.forEach((r, y) => r.forEach((p) => { if (p?.k === 'fish') s += (g.h - 1 - y) * 0.8; if (p?.k === 'box') s += p.hp; })); g.mat.forEach((r) => r.forEach((m) => (s += m))); return s; };
// 残っている的（箱・布団・風船・魚）に近い所を動かすほど高い
const aims = (g) => { const a = []; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const p = g.grid[y][x]; if (p?.k === 'box' || p?.k === 'balloon') a.push([x, y, 1]); else if (p?.k === 'fish') a.push([x, y, 2]); if (g.mat[y][x]) a.push([x, y, 0]); } return a; };
const near = (cells, a) => { let s = 0; for (const [x, y] of cells) for (const [i, j, k] of a) { if (k === 2) { if (x === i && y > j) s += 1.6; } else { const d = Math.abs(x - i) * 1.5 + (y < j ? (j - y) * 0.6 : (y - j) * 2); if (d < 5) s += (5 - d) * 0.09; } } return Math.min(s, 6); };
export function play(lv, seed, cap = 90) {
  const g = new Game({ ...lv, moves: cap }, seed);
  while (!g.won() && g.moves > 0) {
    for (let k = 0; k < 20 && !g.trio(); k++) if (!g.shuffle()) { if (g.anyMove()) break; return cap; }
    let best = null, top = -1e9;
    const a = aims(g), was = need(g) + deep(g);
    for (const q of g.groups()) {
      const spots = q.sp ? [q.cells[0]] : [q.cells[0], q.cells[q.cells.length - 1]];
      for (const [x, y] of giftFor(q.cells.length) ? spots : [q.cells[0]]) {
        const t = clone(g);
        t.tap(x, y); t.settle();
        let v = (was - need(t) - deep(t)) * 1.5 + g.r();
        const gift = !q.sp && giftFor(q.cells.length);
        v += gift === 'bell' ? 9 : gift === 'yarn' ? 6 : gift === 'dash' ? 4 : 0;
        if (gift && a.some(([i, j]) => i === x || j === y)) v += 1.5;
        if (q.sp) v -= 4.5 * q.cells.length - 3; else v += near(q.cells, a);
        if (v > top) [top, best] = [v, [x, y]];
      }
    }
    if (!g.tap(...best)) throw Error('tap');
    for (let k = 0; k < 9; k++) if (!g.settle().ev.length) break;
    if (g.fishLeft < 0) throw Error('fish');
  }
  return g.won() ? g.used : cap;
}
const RUNS = 50, out = [];
for (let n = 1; n <= COUNT; n++) {
  let base = level(n), line; if (base.v === 2) { out.push(MOVES[n - 1]); continue; } // この面の手数は make.mjs が決める
  for (let c = n <= 3 ? base.colors : 4 + (n > 24); c >= 3; c--) {
    const lv = level(n, c), a = Array.from({ length: RUNS }, (_, i) => play(lv, n * 1000 + i)).sort((p, q) => p - q), at = (f) => a[Math.min(RUNS - 1, Math.floor(RUNS * f))];
    const m = Math.max(12, n <= 5 ? at(0.95) + 4 : lv.hard ? at(0.6) + 1 : n <= 20 ? at(0.9) + 3 : at(0.8) + 2);
    line = [m, c, `med ${at(0.5)} max ${a[RUNS - 1]} win ${Math.round((a.filter((v) => v <= m && v < 90).length / RUNS) * 100)}%`, JSON.stringify(lv.goals)];
    if (m <= 38) break;
  }
  out.push(line.slice(0, 2)); console.log(n, ...line);
}
fs.writeFileSync(new URL('../moves.js', import.meta.url), '// tools/tune.mjs が書き出す [手数, 毛色の数]\nexport const MOVES = ' + JSON.stringify(out) + ';\n');
