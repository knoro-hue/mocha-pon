// ステージの設計。形と仕掛けはここ、手数は moves.js（tools/tune.mjs が自動プレイで決める）
import { rng } from './engine.js';
import { MOVES } from './moves.js';
import { FIRST, STAGE } from './stages.js'; // tools/make.mjs が作って選んだ面
export const COUNT = 60;
// 盤の形。# は盤の外
export const SHAPE = {
  full: () => false,
  round: (x, y, w, h) => (x === 0 || x === w - 1) && (y === 0 || y === h - 1),
  oct: (x, y, w, h) => Math.min(x, w - 1 - x) + Math.min(y, h - 1 - y) < 2,
  ears: (x, y, w) => y < 2 && x > 1 + y && x < w - 2 - y, // 猫の耳
  split: (x, y, w, h) => x === (w - 1) / 2 && (y < 2 || y > h - 3),
  pit: (x, y, w, h) => y > h - 3 && (x < y - h + 3 || x > w - 1 - (y - h + 3)),
};
// 仕掛けの置き方。l は下からの段
const PUT = {
  floor2: (x, l) => l < 2, floor3: (x, l) => l < 3,
  walls: (x, l, w) => x === 0 || x === w - 1,
  heart: (x, l, w) => Math.abs(x - (w - 1) / 2) + Math.abs(l - 3) < 3,
  check: (x, l) => (x + l) % 2 === 0 && l < 5,
  bands: (x, l) => l === 1 || l === 4,
  corners: (x, l, w) => Math.min(x, w - 1 - x) < 2 && l < 3,
  middle: (x, l, w) => Math.abs(x - (w - 1) / 2) < 1.6 && l > 1 && l < 5,
  stairs: (x, l) => l <= x / 2 && l < 4,
};
// [横, 縦, 色数, 形, {仕掛け:置き方}, 毛色あつめ(色の数, 1色ごとの数), 魚の数]
const L = [
  [7, 7, 3, 'full', {}, [1, 14]],
  [7, 7, 4, 'full', {}, [2, 14]],
  [7, 7, 4, 'round', {}, [2, 20]],
  [7, 8, 4, 'full', { box: 'floor2' }, null],
  [7, 8, 4, 'round', {}, [3, 20]],
  [7, 8, 4, 'full', { box: 'walls' }, [1, 20]],
  [8, 8, 4, 'full', { mat: 'middle' }, null],
  [8, 8, 4, 'oct', { mat: 'heart' }, [1, 20]],
  [8, 8, 4, 'full', { box: 'corners' }, [2, 22]],
  [8, 8, 5, 'full', { box: 'floor2' }, [2, 18]],
  [7, 8, 4, 'full', {}, null, 3],
  [8, 8, 4, 'ears', { balloon: 'bands' }, null],
  [8, 8, 5, 'round', { balloon: 'check' }, null],
  [8, 9, 5, 'full', { mat: 'floor3' }, null],
  [8, 9, 5, 'full', { box: 'stairs' }, null, 2],
  [9, 9, 5, 'oct', {}, [3, 28]],
  [9, 8, 5, 'split', { box: 'floor2' }, null],
  [8, 9, 5, 'full', { balloon: 'walls' }, [2, 20]],
  [8, 9, 5, 'round', { mat: 'bands', box: 'corners' }, null],
  [9, 9, 5, 'full', { Box: 'floor2' }, [1, 25]],
];
const WAYS = Object.keys(PUT), FORM = Object.keys(SHAPE);
// 61面からは、調整ずみの 21〜60面の形をもとに、終わりなく続ける
const base = (n) => (n <= COUNT ? n : 21 + ((n * 17 + Math.floor((n - 61) / 40) * 7) % 40));
const recipe = (n) => {
  if (n <= L.length) return L[n - 1];
  const r = rng(n * 7919), pick = (a) => a[Math.floor(r() * a.length)], w = 7 + Math.floor(r() * 3), h = 8 + Math.floor(r() * 2),
    kinds = ['box', 'mat', 'balloon', 'Box', 'Mat'], put = {}, a = pick(kinds);
  put[a] = pick(WAYS);
  if (n % 3 === 0) { const b = pick(kinds.filter((k) => k.toLowerCase() !== a.toLowerCase())); put[b] = pick(WAYS); }
  return [w, h, 5, pick(FORM), put, n % 2 ? [1 + Math.floor(r() * 2), 18 + Math.floor(r() * 10)] : null, n % 5 === 1 ? 2 + Math.floor(r() * 3) : 0];
};
const SIGN = { box: 'b', Box: 'B', mat: 'm', Mat: 'M', balloon: 'o' };
export function level(n, force) {
  const s = STAGE[base(n) - FIRST];
  if (s) { const map = s.map.split('/'), num = (re) => (s.map.match(re) || []).length, goals = { ...s.want };
    for (const [k, re] of [['box', /b/gi], ['mat', /m/gi], ['balloon', /o/g], ['mouse', /n/g], ['web', /w/g]]) if (num(re)) goals[k] = num(re);
    if (s.fish) goals.fish = s.fish;
    return { n, v: 2, w: map[0].length, h: map.length, colors: s.colors, shift: s.shift, map, goals, fish: s.fish || 0, moves: s.moves + (n > COUNT ? 1 : 0), rank: s.rank, hard: s.rank > 1, aim: s.aim }; }
  const [w, h, hue, form, put, want, fish] = recipe(base(n)), colors = force ?? MOVES[base(n) - 1]?.[1] ?? hue, map = [], goals = {}, r = rng(n * 31 + 5);
  for (let y = 0; y < h; y++) {
    let s = '';
    for (let x = 0; x < w; x++) {
      let ch = SHAPE[form](x, y, w, h) ? '#' : '.';
      if (ch === '.') for (const k in put) if (PUT[put[k]](x, h - 1 - y, w)) { ch = SIGN[k]; break; }
      s += ch;
    }
    map.push(s);
  }
  // 魚は、はじめの1匹を上の段に置く
  if (fish) { const x = 1 + Math.floor(r() * (w - 2)), y = map.findIndex((s) => s[x] !== '#'); if (map[y][x] === '.') map[y] = map[y].slice(0, x) + 'f' + map[y].slice(x + 1); goals.fish = fish; }
  const all = map.join(''), num = (re) => (all.match(re) || []).length;
  if (num(/b/gi)) goals.box = num(/b/gi);
  if (num(/m/gi)) goals.mat = num(/m/gi);
  if (num(/o/g)) goals.balloon = num(/o/g);
  if (want) { const c = Array.from({ length: colors }, (_, i) => (i + n) % 5); // 使う毛色はステージごとにずらす
    for (let i = 0; i < want[0]; i++) goals['c' + c.splice(Math.floor(r() * c.length), 1)[0]] = want[1]; }
  return { n, v: 1, rank: n > 9 && n % 10 === 0 ? 2 : 1, w, h, colors, shift: n % 5, map, goals, fish: fish || 0, moves: (MOVES[base(n) - 1]?.[0] ?? 25) + (n > COUNT ? 1 : 0), hard: n > 9 && n % 10 === 0 };
}
