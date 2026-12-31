// ステージ。1〜20面はここに手で書く。21面からは gen.js が組み立て、手数は tools/make.mjs が自動プレイで決める
import { rng } from './engine.js';
import { FIRST, build, goalsOf, tier } from './gen.js'; // 21面からの盤の組み立て
import { COUNT, EASY, CODE } from './stages.js'; // 選別ずみの種と手数
import { EASY as EASY_S, CODE as CODE_S } from './stages-s.js'; // 画面の小さい機種用
export { COUNT };
let small = false;
export const compact = (v) => { small = !!v; last = null; }; // 画面の大きさで、使う盤を切りかえる
// 盤の形。# は盤の外
const SHAPE = {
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
  [9, 10, 3, 'full', {}, [1, 21]],
  [9, 10, 4, 'full', {}, [2, 21]],
  [9, 10, 4, 'round', {}, [2, 30]],
  [9, 11, 3, 'full', { box: 'floor2' }, null],
  [9, 11, 3, 'round', {}, [3, 30]],
  [9, 11, 3, 'full', { box: 'walls' }, [1, 30]],
  [9, 11, 4, 'full', { mat: 'middle' }, null],
  [9, 11, 3, 'oct', { mat: 'heart' }, [1, 30]],
  [9, 11, 3, 'full', { box: 'corners' }, [2, 33]],
  [9, 11, 3, 'full', { box: 'floor2' }, [2, 27]],
  [9, 11, 3, 'full', {}, null, 3],
  [9, 11, 3, 'ears', { balloon: 'bands' }, null],
  [9, 11, 3, 'round', { balloon: 'check' }, null],
  [9, 11, 4, 'full', { mat: 'floor3' }, null],
  [9, 11, 3, 'full', { box: 'stairs' }, null, 2],
  [9, 11, 3, 'oct', {}, [3, 42]],
  [9, 11, 3, 'split', { box: 'floor2' }, null],
  [9, 11, 3, 'full', { balloon: 'walls' }, [2, 30]],
  [9, 11, 4, 'round', { mat: 'bands', box: 'corners' }, null],
  [9, 11, 3, 'full', { Box: 'floor2' }, [1, 36]],
];
const SIGN = { box: 'b', Box: 'B', mat: 'm', Mat: 'M', balloon: 'o' };
export const easy = (n, small = false) => {
  const [W, H, colors, form, put, want, fish = 0] = L[n - 1], w = small ? 8 : W, h = small ? 9 : H, map = [], r = rng(n * 31 + 5), more = {};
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
  if (fish) { const x = 1 + Math.floor(r() * (w - 2)), y = map.findIndex((s) => s[x] !== '#'); map[y] = map[y].slice(0, x) + 'f' + map[y].slice(x + 1); }
  if (want) { const c = Array.from({ length: colors }, (_, i) => (i + n) % 5); for (let i = 0; i < want[0]; i++) more['c' + c.splice(Math.floor(r() * c.length), 1)[0]] = want[1]; }
  return { w, h, colors, shift: n % 5, map, goals: goalsOf(map, more, fish), fish };
};
const NUM = (c) => '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'.indexOf(c);
// 最後の面より先は、21面からの波をくり返す
const base = (n) => (n <= COUNT ? n : FIRST + ((n - FIRST) % (COUNT - FIRST + 1)));
// 1=ふつう 2=むずかしい 3=ちょうムズ。盤を作らずに分かる
export const rankOf = (n) => (n < FIRST ? (n % 10 === 0 ? 2 : 1) : Math.max(1, tier(base(n))));
let last = null;
export function level(n) {
  if (last?.n === n) return last;
  const b = base(n), at = (b - FIRST) * 3, C = small ? CODE_S : CODE, s = b < FIRST ? easy(b, small) : build(b, NUM(C[at]) * 64 + NUM(C[at + 1]), small);
  return (last = { belt: [], ...s, n, v: small ? 5 : 3, moves: b < FIRST ? (small ? EASY_S : EASY)[b - 1] : NUM(C[at + 2]), rank: rankOf(n), hard: rankOf(n) > 1 });
}
