// 面を自動で作り、自動プレイで選んで stages.js に書き出す。node tools/make.mjs [はじめ=21] [おわり=50] [作り直す面だけ 24,31]
// 面を増やすときは「おわり」を大きくし、levels.js の COUNT もそろえる
import fs from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';
import { rng } from '../engine.js';
import { SHAPE as OLD } from '../levels.js';
import { smart, dumb, play } from './bots.mjs';
const RUNS = 200, CAP = 60;
// 難しさの波。10面で1組。[種類, 上手なAIの目標勝率, 倍率]
const EASY = ['息抜き', 0.9, 1], MID = ['普通', 0.7, 1], HARD = ['難しい', 0.45, 2], TOP = ['超難しい', 0.25, 3];
const WAVE = [MID, MID, MID, MID, HARD, EASY, MID, MID, HARD, TOP];
const mid = (w) => (w - 1) / 2;
const SHAPE = { ...OLD,
  cross: (x, y, w, h) => Math.min(x, w - 1 - x) < 2 && Math.min(y, h - 1 - y) < 2,
  hour: (x, y, w, h) => { const d = Math.abs(y - (h - 1) / 2); return d < 1.6 && Math.min(x, w - 1 - x) < 1 + (d < 0.6); }, // 砂時計
  donut: (x, y, w, h) => Math.abs(x - mid(w)) < 1.1 && Math.abs(y - (h - 1) / 2) < 1.1, // まん中に穴
  eyes: (x, y, w, h) => (x === 2 || x === w - 3) && y === Math.floor(h / 2) - 1,
  rooms: (x, y, w, h) => x === Math.floor(w / 2) && y !== Math.floor(h / 2) && y !== Math.floor(h / 2) - 1, // 左右の小部屋
  wall: (x, y, w, h) => x === Math.floor(w / 2) && y > 1, // 上だけつながる
  stepsL: (x, y, w, h) => y < 3 && x < 3 - y, stepsR: (x, y, w, h) => y < 3 && w - 1 - x < 3 - y,
  diamond: (x, y, w, h) => Math.min(x, w - 1 - x) + Math.min(y, h - 1 - y) < 3,
  teeth: (x, y, w, h) => y === h - 1 && x % 2 === 1, crown: (x, y) => y === 0 && x % 2 === 1,
  pillars: (x, y, w, h) => (x === 2 || x === w - 3) && y > 2 && y < h - 2,
  zig: (x, y, w, h) => (y === 3 && x < w / 2 - 1) || (y === h - 3 && x > w / 2),
  fishy: (x, y, w, h) => x > w - 3 && Math.abs(y - (h - 1) / 2) < (x === w - 1 ? 1.1 : 0.1),
  bridge: (x, y, w, h) => y > h - 3 && Math.abs(x - mid(w)) < 1.1,
};
// 狙いごとの置き方。u は左右の端からの遠さ、l は下からの段
const AT = {
  floor: (u, l) => l < 2, deep: (u, l) => l < 3, foot: (u, l) => l === 0, mids: (u, l, w) => l > 1 && l < 5 && u > 1, roof: (u, l) => l === 3 || l === 4,
  sides: (u) => u === 0, corner: (u, l) => u < 2 && l < 2, hearts: (u, l, w) => mid(w) - u + Math.abs(l - 3) < 3, checks: (u, l, w, x) => (x + l) % 2 === 0 && l < 4,
  ribs: (u, l) => l === 1 || l === 4, core: (u, l, w) => mid(w) - u < 1.6 && l > 2 && l < 5, arch: (u, l) => (l === 3 && u > 0) || (u === 1 && l < 3),
};
// [狙い, 使う仕掛け（記号:置き方。?数 は、その範囲からいくつか選ぶ）]
const AIM = {
  hunt: ['ネズミをすみへ追いつめる', [['n', 'mids', 3, 5]]],
  den: ['箱をこわして、奥のネズミをつかまえる', [['b', 'arch'], ['n', 'floor', 3, 4]]],
  crowd: ['大ぜいのネズミを必殺でまとめて取る', [['n', 'deep', 5, 7]]],
  bed: ['布団をはがしながらネズミを追う', [['m', 'floor'], ['n', 'mids', 2, 4]]],
  party: ['風船とネズミのどちらを先にするか選ぶ', [['o', 'ribs'], ['n', 'floor', 2, 4]]],
  dig: ['上の箱を先に崩して、下に道を開ける', [['b', 'roof'], ['m', 'floor']]],
  fort: ['かたい箱を、必殺の合体でこわす', [['B', 'floor'], ['n', 'mids', 2, 3]]],
  catchF: ['おさかなの通り道を開ける', [['b', 'ribs']], 'fish'],
  quilt: ['2枚重ねの布団を、ロケットでなぞる', [['M', 'hearts']]],
  knot: ['毛糸を広がる前に全部ほどく', [['w', 'floor', 3, 4]]],
  tangle: ['毛糸を止めながら、ネズミを追う', [['w', 'sides', 3, 4], ['n', 'mids', 2, 3]]],
  sew: ['毛糸が布団をおおう前に急ぐ', [['w', 'foot', 2, 4], ['m', 'mids']]],
  pack: ['箱にかくれた毛糸へ、早くたどり着く', [['b', 'roof'], ['w', 'floor', 2, 4]]],
  net: ['毛糸をほどいて、おさかなを通す', [['w', 'ribs', 4, 6]], 'fish'],
  rescue: ['両側の毛糸を、交互におさえる', [['w', 'corner', 4, 6], ['o', 'core']]],
};
// どの面で何をさせるか。新しい仕掛けは「単独でやさしく→普通→組み合わせ」
const PLAN = { 21: 'hunt', 22: 'hunt', 23: 'bed', 24: 'catchF', 25: 'den', 26: 'party', 27: 'quilt', 28: 'crowd', 29: 'fort', 30: 'den', 31: 'dig', 32: 'hunt', 33: 'party', 34: 'catchF', 35: 'bed',
  36: 'knot', 37: 'knot', 38: 'sew', 39: 'pack', 40: 'tangle', 41: 'rescue', 42: 'crowd', 43: 'net', 44: 'dig', 45: 'sew', 46: 'quilt', 47: 'tangle', 48: 'pack', 49: 'rescue', 50: 'tangle' };
const RAW = Object.keys(AIM);
const lvOf = (s) => {
  const map = s.map.split('/'), num = (re) => (s.map.match(re) || []).length, goals = { ...s.want };
  for (const [k, re] of [['box', /b/gi], ['mat', /m/gi], ['balloon', /o/g], ['mouse', /n/g], ['web', /w/g]]) if (num(re)) goals[k] = num(re);
  if (s.fish) goals.fish = s.fish;
  return { w: map[0].length, h: map.length, colors: s.colors, shift: s.shift, map, goals, fish: s.fish || 0, moves: 99 };
};
const draft = (n, r, avoid) => {
  const pick = (a) => a[Math.floor(r() * a.length)], [, goal] = WAVE[(n - 1) % 10], soft = goal >= 0.9 || n === 21, aimKey = PLAN[n] ?? pick(RAW), [aim, put, extra] = AIM[aimKey];
  const forms = Object.keys(SHAPE).filter((f) => !avoid.includes(f)), form = pick(forms), w = 7 + Math.floor(r() * 3), h = 8 + Math.floor(r() * 2);
  const colors = soft ? (r() < 0.35 ? 3 : 4) : goal < 0.6 ? (r() < 0.45 ? 5 : 4) : 4, g = [];
  for (let y = 0; y < h; y++) g.push(Array.from({ length: w }, (_, x) => (SHAPE[form](x, y, w, h) ? '#' : '.')));
  const free = (x, y) => y >= 0 && y < h && x >= 0 && x < w && g[y][x] !== '#';
  for (const [sign, where, lo, hi] of put) {
    const spots = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y][x] === '.' && AT[where](Math.min(x, w - 1 - x), h - 1 - y, w, x)) spots.push([x, y]);
    if (!lo) { for (const [x, y] of spots) g[y][x] = sign; continue; }
    const c = Math.min(spots.length, soft ? lo : lo + Math.floor(r() * (hi - lo + 1))); if (c < lo) return null;
    // 左右対称になるよう、組で置く
    while ((g.flat().filter((v) => v === sign).length) < c && spots.length) { const [x, y] = spots.splice(Math.floor(r() * spots.length), 1)[0]; if (g[y][x] !== '.') continue; g[y][x] = sign; const m = w - 1 - x; if (g[y][m] === '.' && r() < 0.8) g[y][m] = sign; }
  }
  let fish = 0; if (extra === 'fish') { fish = 2 + Math.floor(r() * 2); const x = 1 + Math.floor(r() * (w - 2)), y = g.findIndex((v) => v[x] !== '#'); if (g[y][x] !== '.') return null; g[y][x] = 'f'; }
  // 中身のないマス（どこからも届かない小島）を作らない
  const seen = new Set(), all = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (free(x, y)) all.push(y * 16 + x); const q = [all[0]]; seen.add(all[0]); while (q.length) { const k = q.pop(), x = k % 16, y = k >> 4; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (free(x + i, y + j) && !seen.has((y + j) * 16 + x + i)) { seen.add((y + j) * 16 + x + i); q.push((y + j) * 16 + x + i); } }
  if (seen.size !== all.length || all.length < 42) return null;
  const s = { map: g.map((v) => v.join('')).join('/'), colors, shift: n % 5, form, aimKey, aim, fish };
  if (r() < (soft ? 0.3 : 0.55)) { const k = Array.from({ length: colors }, (_, i) => (i + s.shift) % 5), m = goal < 0.6 && r() < 0.5 ? 2 : 1; s.want = {}; for (let i = 0; i < m; i++) s.want['c' + k.splice(Math.floor(r() * k.length), 1)[0]] = 12 + Math.floor(r() * 5) * 3; }
  return s;
};
const rate = (a, m) => a.filter((v) => v <= m).length / a.length;
// 手数を、目標の勝率になる所に決める。条件に合わなければ理由を返す
const judge = (n, s) => {
  const [name, goal, rank] = WAVE[(n - 1) % 10], want = n === 21 ? 0.9 : goal, lv = lvOf(s), go = (bot, c, o = 0) => Array.from({ length: c }, (_, i) => play(lv, n * 1000 + o + i, bot, CAP)).sort((a, b) => a - b);
  const few = go(smart, 40), guess = few[Math.floor(39 * want)]; if (guess < 14 || guess > 36) return '手数';
  if (few[4] > 40 || few[36] > 55 && want > 0.6) return '運';
  const a = [...few, ...go(smart, RUNS - 40, 40)]; let m = 0, off = 9; for (let t = 12; t <= 40; t++) { const d = Math.abs(rate(a, t) - want); if (d < off) [m, off] = [t, d]; }
  if (off > 0.07 || m < 14 || m > 38) return '勝率'; if (a.filter((v) => v === 999).length > RUNS * 0.12) return '詰み';
  const b = go(dumb, RUNS), win = rate(a, m), lazy = rate(b, m); if (goal < 0.6 && win - lazy < 0.2) return '差'; if (goal >= 0.6 && lazy > win - 0.08 && want < 0.9) return '差';
  // 運だけで決まる面をはじく：手数のばらつき
  a.sort((p, q) => p - q); if ((a[Math.floor(RUNS * 0.8)] - a[Math.floor(RUNS * 0.2)]) / a[RUNS / 2] > 0.75) return '運';
  const left = a.filter((v) => v <= m).map((v) => m - v); return { ...s, moves: m, rank, name, win, lazy, left: left.reduce((p, q) => p + q, 0) / left.length };
};
if (isMainThread) {
  const from = +(process.argv[2] ?? 21), to = +(process.argv[3] ?? 50), done = new Map(), redo = (process.argv[4] || '').split(',').filter(Boolean).map(Number), queue = redo.length ? redo : Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (redo.length) { const { STAGE } = await import('../stages.js'); JSON.parse(fs.readFileSync(new URL('./report.json', import.meta.url))).forEach((e, i) => { done.set(e.n, { ...STAGE[i], name: e.種類, form: e.形, win: e.上手なAI, lazy: e.大きい塊AI, left: e.平均の残り }); }); }
  // 形が直前10面と重ならないよう、先に順番を決めて配る
  const forms = Object.keys(SHAPE).filter((f) => f !== 'full'), r = rng(77), order = []; for (let n = from; n <= to; n++) { const near = order.slice(-10), a = forms.filter((f) => !near.includes(f)); order.push(a[Math.floor(r() * a.length)]); }
  await Promise.all(Array.from({ length: Math.max(1, os.cpus().length) }, () => new Promise((end, bad) => {
    const w = new Worker(new URL(import.meta.url), { workerData: 1 }), give = () => { if (!queue.length) { w.terminate(); end(); } else { const n = queue.shift(), near = [...done].filter(([k, s]) => s && !queue.includes(k) && Math.abs(k - n) < 7).map(([, s]) => s.form); w.postMessage([n, near.includes(order[n - from]) ? null : order[n - from], near, redo.length]); } };
    w.on('message', ([n, s, why]) => { if (s || !done.has(n)) done.set(n, s); console.log(n, s ? `${s.name} ${s.form} 色${s.colors} ${s.moves}手 上手${Math.round(s.win * 100)}% 大塊${Math.round(s.lazy * 100)}% 余り${s.left.toFixed(1)} ${s.aim}` : '見つからず', JSON.stringify(why)); give(); }); w.on('error', bad); give();
  })));
  const a = []; for (let n = from; n <= to; n++) { const s = done.get(n); if (!s) throw Error(n + '面が決まらない'); a.push({ map: s.map, colors: s.colors, shift: s.shift, ...(s.want && { want: s.want }), ...(s.fish && { fish: s.fish }), moves: s.moves, rank: s.rank, aim: s.aim }); }
  fs.writeFileSync(new URL('../stages.js', import.meta.url), `// tools/make.mjs が書き出す。map は上から / 区切り（# 盤の外、b/B 箱、m/M 布団、o 風船、n ネズミ、w 毛糸、f 魚）\nexport const FIRST = ${from}, STAGE = [\n${a.map((s) => '  ' + JSON.stringify(s)).join(',\n')},\n];\n`);
  fs.writeFileSync(new URL('./report.json', import.meta.url), JSON.stringify([...done].sort((p, q) => p[0] - q[0]).map(([n, s]) => ({ n, 種類: s.name, 形: s.form, 色: s.colors, 手数: s.moves, 上手なAI: s.win, 大きい塊AI: s.lazy, 平均の残り: +s.left.toFixed(1), 狙い: s.aim })), null, 1));
} else if (workerData) parentPort.on('message', ([n, form, near, again]) => {
  const r = rng(n * 7919 + 13 + (again ? 101 : 0)), why = {}; let got = null;
  for (let i = 0; i < 400 && !got; i++) { const s = draft(n, r, form && i < 25 ? Object.keys(SHAPE).filter((f) => f !== form) : near); if (!s) continue; const v = judge(n, s); if (typeof v === 'string') why[v] = (why[v] || 0) + 1; else got = v; }
  parentPort.postMessage([n, got, why]);
});
