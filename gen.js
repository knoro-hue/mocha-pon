// 面の組み立て。面の番号と種（seed）から、いつも同じ盤ができる。
// 注意：ここの計算を変えると、stages.js の選別ずみの面がすべて変わる。変えたら tools/make.mjs で作り直すこと
import { rng } from './engine.js';
export const FIRST = 21;
// 難しさの波。10面で1組。0=息抜き 1=普通 2=難しい 3=超難しい
const WAVE = [1, 1, 1, 1, 2, 0, 1, 1, 2, 3];
// 新しい仕掛けが出る面
export const DEBUT = { mouse: 21, web: 36, ice: 51, cbox: 66, key: 81, big: 96, belt: 111, warp: 126 };
const NEW = Object.fromEntries(Object.entries(DEBUT).map(([k, n]) => [n, k]));
export const tier = (n) => (NEW[n] ? 0 : NEW[n - 1] ? 1 : WAVE[(n - 1) % 10]);
// 外がわの形
const OUT = {
  full: () => 0, round: (u, v) => u + v < 1, oct: (u, v) => u + v < 2, diamond: (u, v) => u + v < 3, bigdia: (u, v) => u + v < 4, cross: (u, v) => u < 2 && v < 2, plus: (u, v, x, y, w, h) => u < 2 && v < 3,
  ears: (u, v, x, y, w) => y < 2 && x > 1 + y && x < w - 2 - y, pit: (u, v, x, y, w, h) => h - 1 - y + u < 3, tent: (u, v, x, y) => y + u < 3, hour: (u, v, x, y, w, h) => { const d = Math.abs(y - (h - 1) / 2); return u < 2 - Math.floor(d); },
  crown: (u, v, x, y) => y === 0 && x % 2 === 1, teeth: (u, v, x, y, w, h) => y === h - 1 && x % 2 === 1, bridge: (u, v, x, y, w, h) => y > h - 3 && Math.abs(x - (w - 1) / 2) < 1.6, slantL: (u, v, x, y) => x + y < 3, slantR: (u, v, x, y, w, h) => w - 1 - x + y < 3 || x + h - 1 - y < 3,
  bump: (u, v, x, y, w, h) => u === 0 && (y % 4 === 1), waist: (u, v, x, y, w, h) => u === 0 && v > 2, shield: (u, v, x, y, w, h) => h - 1 - y + u < 4, vase: (u, v, x, y, w, h) => u === 0 && y > 1 && y < 5,
};
// 内がわの穴
const IN = {
  none: () => 0, donut: (u, v, x, y, w, h) => Math.abs(x - (w - 1) / 2) < 1.1 && Math.abs(y - (h - 1) / 2) < 1.1, eyes: (u, v, x, y, w, h) => u === 2 && Math.abs(y - (h - 1) / 2) < 0.6, rooms: (u, v, x, y, w, h) => x === (w >> 1) && Math.abs(y - (h >> 1)) > 1,
  wall: (u, v, x, y, w) => x === (w >> 1) && y > 3, pillars: (u, v) => u === 2 && v > 2, zig: (u, v, x, y, w, h) => (y === 4 && x < w / 2 - 1.5) || (y === h - 4 && x > w / 2 + 0.5), dots: (u, v, x, y) => x % 3 === 1 && y % 4 === 3, bar: (u, v, x, y, w, h) => y === (h >> 1) && u > 1, xeyes: (u, v, x, y, w, h) => u === 3 && (y === 3 || y === h - 4), floor2: (u, v, x, y, w, h) => y === h - 4 && u < 3,
};
// 仕掛けを置く場所。u は左右の端から、l は下からの段
const ZONE = {
  floor: (u, l) => l < 2, deep: (u, l) => l < 3, foot: (u, l) => l === 0, roof: (u, l) => l === 4 || l === 5, shelf: (u, l) => l === 4, sides: (u, l, x, w, h) => u === 0 && l < h - 3, sides2: (u, l, x, w, h) => u < 2 && l < h - 4, corner: (u, l) => u < 3 && l < 3,
  heart: (u, l, x, w) => (w - 1) / 2 - u + Math.abs(l - 4) < 3.2, check: (u, l, x) => (x + l) % 2 === 0 && l < 5, ribs: (u, l) => l === 1 || l === 5, core: (u, l, x, w) => (w - 1) / 2 - u < 1.6 && l > 1 && l < 7, arch: (u, l) => (l === 4 && u > 0) || (u === 1 && l < 4), stairs: (u, l) => l <= u, steps: (u, l, x, w) => l < 1 + x / 2 && l < 5, vstripe: (u, l, x) => x % 2 === 0 && l < 4, ring: (u, l) => (u === 1 && l > 0 && l < 6) || (u > 1 && (l === 1 || l === 5)), middle: (u, l) => u > 1 && l > 1 && l < 6, band: (u, l) => l === 2 || l === 3,
};
const NAMES = { box: 'b', Box: 'B', mat: 'm', Mat: 'M', balloon: 'o', mouse: 'n', web: 'w', ice: 'i', cbox: '0', key: 'c', big: 'G' };
const OUTS = Object.keys(OUT), INS = Object.keys(IN), ZONES = Object.keys(ZONE);
export const goalsOf = (map, want, fish) => {
  const t = map.join(''), g = { ...want }; for (const [k, re] of [['box', /b/gi], ['mat', /m/gi], ['balloon', /o/g], ['mouse', /n/g], ['web', /w/g], ['ice', /i/g], ['cbox', /[0-4]/g], ['chest', /c/g], ['big', /G/g]]) { const n = (t.match(re) || []).length; if (n) g[k] = n; }
  if (fish) g.fish = fish; return g;
};
// 組み立てる。成り立たない時は null
// small は、画面の小さい機種用。縦横が1〜2マス少ない
export const build = (n, seed, small = false) => {
  const r = rng(n * 7919 + seed * 104729 + 13), pick = (a) => a[Math.floor(r() * a.length)], hard = tier(n), fresh = NEW[n] || NEW[n - 1], soft = hard === 0;
  const w = pick(small ? [8, 8, 8, 9] : [8, 9, 9, 9, 9, 10, 10]), h = pick(small ? [9, 9, 10] : [10, 11, 11, 11, 12]), out = pick(OUTS), inn = r() < 0.5 || NEW[n] ? 'none' : pick(INS), g = [];
  for (let y = 0; y < h; y++) g.push(Array.from({ length: w }, (_, x) => { const u = Math.min(x, w - 1 - x), v = Math.min(y, h - 1 - y); return OUT[out](u, v, x, y, w, h) || IN[inn](u, v, x, y, w, h) ? '#' : '.'; }));
  const count = (c) => g.reduce((s, v) => s + v.filter((e) => e === c).length, 0), size = count('.');
  if (size < w * h * 0.68) return null;
  // どこからも届かない小島を作らない
  const seen = new Set(), q = []; for (let x = 0; x < w && !q.length; x++) for (let y = 0; y < h; y++) if (g[y][x] === '.') { q.push([x, y]); seen.add(y * 16 + x); break; }
  while (q.length) { const [x, y] = q.pop(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + i, b = y + j; if (g[b]?.[a] === '.' && !seen.has(b * 16 + a)) { seen.add(b * 16 + a); q.push([a, b]); } } }
  if (seen.size !== size) return null;
  const colors = soft ? (r() < 0.25 ? 3 : 4) : hard === 1 ? (r() < 0.12 ? 5 : 4) : r() < 0.4 ? 5 : 4, shift = n % 5, hue = Array.from({ length: colors }, (_, i) => (i + shift) % 5);
  // 使う仕掛けを選ぶ
  const open = ['box', 'Box', 'mat', 'Mat', 'balloon', 'fish', ...Object.keys(DEBUT).filter((k) => DEBUT[k] <= n)], last = Object.keys(DEBUT).filter((k) => DEBUT[k] <= n).pop(), kinds = [];
  if (fresh) kinds.push(fresh); else {
    if (n < DEBUT.warp + 15 && r() < 0.6) kinds.push(last);
    const want = r() < (soft ? 0.6 : 0.2) ? 1 : r() < 0.65 ? 2 : 3; for (let i = 0; kinds.length < want && i < 20; i++) { const k = pick(open); if (!kinds.some((e) => e.toLowerCase() === k.toLowerCase()) && !(k === 'belt' && kinds.includes('warp')) && !(k === 'warp' && kinds.includes('belt'))) kinds.push(k); }
  }
  const belt = [], keep = new Set(); let fish = 0, room = size * (soft ? 0.24 : hard > 1 ? 0.42 : 0.34);
  if (kinds.includes('warp')) {
    const Y = 4 + Math.floor(r() * (h - 8)), pairs = r() < 0.35 ? 2 : 1; for (let k = 0; k < pairs; k++) { const a = Math.floor(r() * (w >> 1)), b = w - 1 - a; if (a === b || g[Y][a] !== '.' || g[Y][b] !== '.' || g[Y - 1][a] !== '.' || g[Y + 1][b] !== '.' || g[Y - 1][b] !== '.' || g[Y + 1][a] !== '.') { if (!k) return null; continue; } g[Y][a] = g[Y][b] = k ? 'Q' : 'P'; }
  }
  if (kinds.includes('belt')) {
    const rows = []; for (let y = 3; y < h - 1; y++) if (g[y].every((c) => c === '.')) rows.push(y); if (!rows.length) return null;
    for (let i = 0, m = r() < 0.4 ? 2 : 1; i < m && rows.length; i++) { const y = rows.splice(Math.floor(r() * rows.length), 1)[0]; belt.push([y, i ? -belt[0][1] : r() < 0.5 ? 1 : -1]); keep.add(y); }
  }
  const spots = (zone) => { const a = []; for (let y = 3; y < h; y++) if (!keep.has(y)) for (let x = 0; x < w; x++) if (g[y][x] === '.' && ZONE[zone](Math.min(x, w - 1 - x), h - 1 - y, x, w, h)) a.push([x, y]); return a; };
  if (kinds.includes('big')) {
    const a = spots(pick(['deep', 'band', 'middle', 'corner'])).filter(([x, y]) => g[y][x + 1] === '.' && g[y + 1]?.[x] === '.' && g[y + 1][x + 1] === '.' && !keep.has(y + 1)), m = soft ? 1 : 1 + Math.floor(r() * 3); let k = 0;
    while (k < m && a.length) { const [x, y] = a.splice(Math.floor(r() * a.length), 1)[0], ok = (i) => i >= 0 && g[y][i] === '.' && g[y][i + 1] === '.' && g[y + 1][i] === '.' && g[y + 1][i + 1] === '.', set = (i) => { g[y][i] = 'G'; g[y][i + 1] = g[y + 1][i] = g[y + 1][i + 1] = 'g'; k++; room -= 4; }; if (!ok(x)) continue; set(x); if (k < m && ok(w - 2 - x)) set(w - 2 - x); }
    if (!k) return null;
  }
  // 少しだけ置く物は、左右の組で置く
  const few = (sign, zone, m) => { const a = spots(zone); let k = 0; while (k < m && a.length) { const [x, y] = a.splice(Math.floor(r() * a.length), 1)[0]; if (g[y][x] !== '.') continue; g[y][x] = sign; k++; const z = w - 1 - x; if (k < m && g[y][z] === '.' && !keep.has(y) && r() < 0.8) { g[y][z] = sign; k++; } } return k; };
  if (kinds.includes('key')) {
    const m = soft ? 1 : 1 + Math.floor(r() * 3), k = few('c', pick(['deep', 'corner', 'band', 'middle']), m), a = []; if (!k) return null; room -= k; for (let x = 0; x < w; x++) { const y = g.findIndex((v) => v[x] !== '#'); if (g[y][x] === '.') a.push([x, y]); }
    for (let i = 0; i < k; i++) { if (!a.length) return null; const [x, y] = a.splice(Math.floor(r() * a.length), 1)[0]; g[y][x] = 'k'; }
  }
  for (const k of kinds) {
    if (k === 'mouse' && !few('n', pick(['deep', 'middle', 'core', 'check', 'band']), soft ? 3 : 3 + Math.floor(r() * 6))) return null;
    if (k === 'web' && !few('w', pick(['floor', 'sides', 'corner', 'ribs', 'middle', 'foot']), soft ? 3 : 3 + Math.floor(r() * 5))) return null;
    if (k === 'fish') { fish = soft ? 2 : 2 + Math.floor(r() * 3); const x = 1 + Math.floor(r() * (w - 2)), y = g.findIndex((v) => v[x] !== '#'); if (g[y][x] !== '.') return null; g[y][x] = 'f'; }
    if (['box', 'Box', 'mat', 'Mat', 'balloon', 'ice', 'cbox'].includes(k)) {
      const a = spots(pick(ZONES)); if (a.length < 4 || a.length > room) return null; room -= a.length * (k === 'mat' || k === 'Mat' ? 0.5 : 1); const p = pick(hue), z = pick(hue), way = Math.floor(r() * 3);
      for (const [x, y] of a) g[y][x] = k === 'cbox' ? String([x < w / 2, y % 2, (x + y) % 2][way] ? p : z) : NAMES[k];
    }
  }
  const only = kinds.every((k) => k === 'belt' || k === 'warp'), want = {};
  if (only || r() < (soft ? 0.3 : 0.5)) { const c = [...hue], m = only || (hard > 1 && r() < 0.5) ? 2 : 1; for (let i = 0; i < m; i++) want['c' + c.splice(Math.floor(r() * c.length), 1)[0]] = 18 + Math.floor(r() * 8) * 3 + (only ? 10 : 0); }
  const map = g.map((v) => v.join('')), goals = goalsOf(map, want, fish); if (Object.keys(goals).length > 5) return null;
  return { n, w, h, colors, shift, map, goals, fish, belt, tier: hard, sign: `${out}/${inn}|${[...kinds].sort().join('+')}`, kinds };
};
