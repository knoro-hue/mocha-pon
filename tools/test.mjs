// ルールの自動テスト。node tools/test.mjs
import assert from 'node:assert';
import { Game, BIGHP } from '../engine.js';
import { build } from '../gen.js';
import { dumb, play } from './bots.mjs';
const T = { n: 'mouse', w: 'web', c: 'chest', k: 'key' };
const mk = (rows, goals = {}, o = {}) => { const g = new Game({ w: rows[0].length, h: rows.length, colors: 3, map: rows.map((r) => r.replace(/[^#PQGg]/g, '.')), goals, moves: 30, ...o }, 5); rows.forEach((r, y) => [...r].forEach((c, x) => { if (/\d/.test(c)) g.grid[y][x] = { k: 'cat', c: +c }; else if (T[c]) g.grid[y][x] = { k: T[c] }; else if (/[A-E]/.test(c)) g.grid[y][x] = { k: 'cbox', c: c.charCodeAt() - 65 }; else if (c === 'i') g.grid[y][x] = { k: 'ice', hp: 2, c: 1 }; })); return g; };
let g = mk(['0121', '1210', '000n', '1212'], { mouse: 1 }); g.tap(0, 2); assert.equal(g.goals.mouse, 0, 'ネズミは隣で捕まる');
g = mk(['0121', '12n0', '1210', '0002'], { mouse: 1 }); g.tap(0, 3); g.settle(); let e = g.after(); assert.equal(e[0].e, 'flee'); assert.equal(g.after().length, 0, '1手に1度だけ');
g = mk(['w121', '1210', '1210', '0002'], { web: 1 }); g.tap(0, 3); g.settle(); assert(g.after().some((v) => v.e === 'grow')); assert.equal(g.goals.web, 2);
g = mk(['0121', '1210', 'w21w', '0002'], { web: 2 }); g.tap(0, 3); assert.equal(g.goals.web, 1); g.settle(); assert.equal(g.after().length, 0, 'ほどけた手は広がらない');
g = mk(['0121', '1210', 'i212', '0002'], { ice: 1 }); g.tap(0, 3); assert.equal(g.at(0, 2).hp, 1); g.settle(); assert.equal(g.at(0, 2).k, 'ice', '氷は落ちない');
g = mk(['0121', '1210', 'ABA2', '0002'], { cbox: 3 }); g.tap(0, 3); assert.equal(g.goals.cbox, 1, '同じ色の箱だけこわれる'); assert.equal(g.at(1, 2).k, 'cbox');
g = mk(['k121', '1210', '0212', 'c002'], { chest: 1 }); g.grid[1][0] = g.grid[2][0] = null; g.settle(); assert.equal(g.goals.chest, 0, '宝箱の上で開く'); assert.equal(g.at(0, 3).k, 'dash');
g = mk(['0121', 'Gg10', 'gg12', '0002'], { big: 1 }); assert(g.at(0, 1) === g.at(1, 2)); g.tap(0, 3); assert.equal(g.at(0, 1).hp, BIGHP - 2, '接した数だけへる'); { const c = Game.load(g.lv, JSON.parse(JSON.stringify(g.save()))); assert(c.at(0, 1) === c.at(1, 2), '再開しても1つの箱'); }
g = mk(['0121', '1212', '2101', '0002'], {}, { belt: [[1, 1]], goals: { c0: 99 } }); const row = [...g.grid[1]]; g.tap(0, 3); g.grid[3] = [1, 2, 1, 2].map((c) => ({ k: 'cat', c })); g.after(); assert(g.grid[1][1] === row[0] && g.grid[1][0] === row[3], 'ベルトは輪');
g = mk(['01212', '12121', 'P121P', '21212', '12121']); const p = g.grid[1][0]; g.grid[3][4] = g.grid[4][4] = null; const f = g.settle().fall.find((v) => v.p === p); assert.equal(f.x, 4, 'ワープで反対の列へ'); assert.equal(f.to, 4); assert.equal(f.wy, 2);
g = mk(['....', '....', '....']); for (const hp of [1, 2]) { g.grid[1][3] = { k: 'box', hp }; g.goals.box = 1; g.grid[1][0] = { k: 'dash', d: 'h', c: 0 }; g.tap(0, 1); assert.equal(g.goals.box, hp - 1, 'ロケット1回で1へる'); assert.equal(g.at(3, 1)?.hp ?? 0, hp - 1); }
// どの盤でも守られること：目標の数と盤の上の数が同じ、空きマスが残らない、保存して読み直しても同じ
let N = 0; const KEEP = new Set(['box', 'web', 'ice', 'cbox', 'chest', 'big']);
const sure = (g) => {
  N++; const n = { mouse: 0, web: 0, box: 0, ice: 0, cbox: 0, balloon: 0, chest: 0, key: 0 }, big = new Set(); let m = 0; g.grid.forEach((r, y) => r.forEach((p, x) => { if (g.hole[y][x]) assert(!p); if (p?.k === 'big') { assert(p.hp > 0); big.add(p); } else if (p && p.k in n) n[p.k]++; m += g.mat[y][x] > 0; }));
  for (const k in n) if (k !== 'key') assert.equal(n[k], g.goals[k] || 0, k); assert.equal(n.key, n.chest); assert.equal(big.size, g.goals.big || 0); assert.equal(m, g.goals.mat || 0);
  for (const L of g.lane) { let on = true; for (const [x, y] of L) { const p = g.grid[y][x]; if (p && KEEP.has(p.k)) on = false; if (on) assert(p, '空きマス'); } }
  const z = (o) => { const s = JSON.parse(JSON.stringify(o.save())); s.a |= 0; return JSON.stringify(s); }; assert(z(Game.load(g.lv, JSON.parse(JSON.stringify(g.save())))) === z(g), '保存');
};
let made = 0; for (let n = 21; made < 400; n += 7) for (let q = 0; q < 60; q++) { const s = build(n, q); if (!s) continue; made++; play({ ...s, moves: 60 }, n, dumb, 45, sure); break; }
console.log('ok', made + '面', N + '手');
