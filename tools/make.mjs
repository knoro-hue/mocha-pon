// 10000面を作って選び、stages.js に書き出す。
//   g++ -O3 -march=native -std=c++17 -o /tmp/sim tools/sim.cpp && node tools/make.mjs [おわり=10000] [はじめ=21]
// 既定は「軽い試し打ち（64回）で手数を決め、最後にランダムな100面だけくわしく検査」。全部をくわしく調べるときは、最後に --full を付ける（約2時間）
// 途中で止めても、同じ命令で続きから始まる（/tmp/make-*.json）。面を増やすには「おわり」を増やすだけでよい
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import os from 'node:os';
import { createInterface } from 'node:readline';
import { build, tier, FIRST, DEBUT } from '../gen.js';
import { easy } from '../levels.js';
// --small で、画面の小さい機種用の盤（stages-s.js）を作る
const SMALL = process.argv.includes('--small'), SIM = process.env.SIM || '/tmp/sim', TO = +(process.argv[2] ?? 10000), CHUNK = 100, CAP = 70, RUNS = 200, FULL = process.argv.includes('--full'), SAMPLE = 100;
const KEYS = ['c0', 'c1', 'c2', 'c3', 'c4', 'box', 'mat', 'balloon', 'mouse', 'web', 'ice', 'cbox', 'chest', 'big', 'fish'];
const LINE = (s, runs, seed, bot) => [runs, CAP, seed, bot, s.w, s.h, s.colors, s.shift, s.fish, ...KEYS.map((k) => s.goals[k] || 0), s.belt.length, ...s.belt.flat(), s.map.join('|')].join(' ');
// 目標勝率。3000面まで、少しずつきびしくなる
export const aimOf = (n) => { const t = Math.min(1, n / 3000), a = [[0.92, 0.88], [0.74, 0.62], [0.48, 0.38], [0.28, 0.18]][tier(n)]; return a[0] + (a[1] - a[0]) * t; };
const rate = (a, m) => a.filter((v) => v <= m).length / a.length;
const bot = () => { const p = spawn(SIM), q = []; createInterface({ input: p.stdout }).on('line', (l) => q.shift()(l.split(' ').map(Number).sort((a, b) => a - b))); p.on('error', (e) => { throw e; }); return { ask: (l) => new Promise((f) => { q.push(f); p.stdin.write(l + '\n'); }), end: () => p.stdin.end() }; };
const quick = async (n, seed, s, sim) => {
  const a = await sim.ask(LINE(s, 64, n * 9 + seed, 0)), m = a[Math.max(0, Math.round(64 * aimOf(n)) - 1)]; if (m < 14 || m > 42) return '手数';
  return { seed, m, win: aimOf(n), lazy: -1, left: 0 };
};
const judge = async (n, seed, s, sim) => {
  const top = tier(n) === 3, want = aimOf(n); // 超難しい面は、先に「大きい塊を押すだけ」で勝てないかを見て早く落とす
  if (top) { const z = await sim.ask(LINE(s, 24, n, 1)); if (z[4] < 24) return '差'; }
  const few = await sim.ask(LINE(s, 40, n * 9 + seed, 0)), g = few[Math.floor(39 * want)]; if (g < 13 || g > 41) return '手数'; if (few[4] > 38) return '重い';
  const a = [...few, ...(await sim.ask(LINE(s, RUNS - 40, n * 9 + seed + 5e6, 0)))].sort((x, y) => x - y); let m = 0, off = 9; for (let t = 14; t <= 40; t++) { const d = Math.abs(rate(a, t) - want); if (d < off) [m, off] = [t, d]; }
  if (off > (top ? 0.08 : 0.05)) return '勝率'; if (rate(a, 998) < (top ? 0.7 : 0.88)) return '詰み'; if ((a[160] - a[40]) / a[100] > (top ? 1 : 0.75)) return '運';
  const b = await sim.ask(LINE(s, 100, n, 1)), win = rate(a, m), lazy = rate(b, m), k = tier(n); if (k > 1 ? win - lazy < 0.2 || (k === 3 && lazy > 0.1) : k === 1 && win - lazy < 0.1) return '差';
  return { seed, m, win, lazy, left: a.filter((v) => v <= m).reduce((x, y) => x + m - y, 0) / a.filter((v) => v <= m).length };
};
const why = {}, chunk = async (c, sim, before = []) => {
  const file = `/tmp/make${SMALL ? 's' : ''}-${c}.json`; if (fs.existsSync(file) && !before.length) return JSON.parse(fs.readFileSync(file));
  const out = [], near = [...before];
  for (let n = Math.max(FIRST, c * CHUNK + 1); n <= Math.min(TO, (c + 1) * CHUNK); n++) {
    let got = null; for (let seed = 0; seed < 4096 && !got; seed++) { const s = build(n, seed, SMALL); if (!s) continue; const shape = s.sign.split('|')[0]; if (near.slice(-10).some((e) => e === s.sign) || near.slice(-4).some((e) => e.split('|')[0].split('/')[0] === shape.split('/')[0])) { if (seed < 3000) continue; } const v = await (FULL ? judge : quick)(n, seed, s, sim); if (typeof v === 'string') why[v] = (why[v] || 0) + 1; else { got = { n, ...v, sign: s.sign, colors: s.colors }; near.push(s.sign); } }
    if (!got) throw Error(`${n}面が決まらない`); out.push(got);
  }
  fs.writeFileSync(file, JSON.stringify(out)); return out;
};
const all = Array(Math.ceil(TO / CHUNK)), jobs = all.map ? [...all.keys()] : [], t0 = Date.now(); let fin = 0;
await Promise.all(Array.from({ length: os.cpus().length }, async () => { const sim = bot(); while (jobs.length) { const c = jobs.shift(); all[c] = await chunk(c, sim); if (++fin % 10 === 0) console.log(`${fin * CHUNK}面 ${Math.round((Date.now() - t0) / 1000)}秒`); } sim.end(); }));
const list = all.flat(), sim = bot(), MARK = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', first = [];
// 1〜20面は手で決めた盤。手数だけを決める（ほとんど負けない）
for (let n = 1; n < FIRST; n++) { const a = await sim.ask(LINE({ ...easy(n, SMALL), belt: [] }, 400, n, 0)), at = (f) => a[Math.floor(399 * f)]; first.push(Math.min(42, Math.max(12, n <= 5 ? at(0.97) + 5 : n % 10 === 0 ? at(0.7) + 1 : at(0.92) + 3))); }
sim.end();
const code = list.map((s) => MARK[s.seed >> 6] + MARK[s.seed & 63] + MARK[s.m]).join('');
fs.writeFileSync(new URL(SMALL ? '../stages-s.js' : '../stages.js', import.meta.url), `// tools/make.mjs が書き出す。CODE は1面3文字（種2文字＋手数1文字）。盤そのものは gen.js が種から組み立てる\nexport const COUNT = ${TO};\nexport const EASY = ${JSON.stringify(first)}; // 1〜20面の手数\nexport const CODE = '${code}';\n`);
fs.writeFileSync(new URL(SMALL ? './report-s.csv' : './report.csv', import.meta.url), '\ufeff面,種類,上手なAIの勝率,大きい塊AIの勝率,手数,平均の残り手数,色数,形,仕掛け\n' + list.map((s) => [s.n, ['息抜き', '普通', '難しい', '超難しい'][tier(s.n)], s.win.toFixed(3), s.lazy < 0 ? '' : s.lazy.toFixed(2), s.m, s.lazy < 0 ? '' : s.left.toFixed(1), s.colors, ...s.sign.split('|')].join(',')).join('\n') + '\n');
// ランダムに選んだ面だけ、200回ずつくわしく調べる
{ const sim = bot(), G = [[], [], [], []], bad = []; for (let i = 0; i < SAMPLE; i++) { const e = list[Math.floor(Math.random() * list.length)], s = build(e.n, e.seed, SMALL), a = await sim.ask(LINE(s, RUNS, e.n * 31 + 9e6, 0)), w = rate(a, e.m); G[tier(e.n)].push(w - aimOf(e.n)); if (w < 0.08) bad.push(e.n); } sim.end();
  console.log('抽出検査', SAMPLE + '面', G.map((v, k) => ['息抜き', '普通', '難しい', '超難しい'][k] + ` ${v.length}面 目標との差の平均${((v.reduce((x, y) => x + Math.abs(y), 0) / (v.length || 1)) * 100).toFixed(0)}pt`).join(' / '), '勝率8%未満', bad); }
console.log('できた', list.length, why, first.join(' '));
