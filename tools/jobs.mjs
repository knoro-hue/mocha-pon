// アルバイトの面を選ぶ。node tools/jobs.mjs [300]。必ずクリアでき、でたらめに出すとほとんど失敗し、輪の色を見て出せば解ける面だけ残す
import fs from 'node:fs';
import { place, verify, jobRank, params } from '../jam.js';
const TO = +(process.argv[2] ?? 300), LUCK = [0.35, 0.2, 0.1, 0.05], LOOK = [1, 0.9, 0.8, 0.6], out = [], log = []; // でたらめの勝率の上限、色を見た時の勝率の下限
for (let n = 1; n <= TO; n++) {
  const k = jobRank(n), P = params(n), T = 12; let best = null;
  for (let s = 0; s < 300 && !(best && s > 60); s++) {
    const st = place(n, s); if (st.vehicles.length < P.count * (s < 120 ? 0.92 : 0.8) || verify(st).result !== 'clear') continue;
    let a = 0, b = 0; for (let i = 0; i < T; i++) { a += verify(st, 'random', i + 1).result === 'clear'; b += verify(st, 'greedy', i + 1).result === 'clear'; } a /= T; b /= T;
    const off = (n < 4 ? Math.max(0, 0.2 - a) : Math.max(0, a - LUCK[k])) + Math.max(0, LOOK[k] - b); if (!best || off < best.off) best = { s, off, w: a, b, c: st.vehicles.length }; if (!off) break;
  }
  if (!best) throw Error(n + '面が決まらない'); out.push(best.s); log.push([n, k, best.c, best.w, best.off, best.b]);
}
for (let k = 0; k < 4; k++) { const v = log.filter((e) => e[1] === k); console.log('難しさ', k, v.length + '面', '車', Math.min(...v.map((e) => e[2])), '〜', Math.max(...v.map((e) => e[2])), 'でたらめの勝率', (v.reduce((s, e) => s + e[3], 0) / v.length).toFixed(2), '色を見た勝率', (v.reduce((s, e) => s + e[5], 0) / v.length).toFixed(2), '範囲の外', v.filter((e) => e[4] > 0.1).length); }
fs.writeFileSync(new URL('../jobs.js', import.meta.url), `// tools/jobs.mjs が選んだ、アルバイトの面の種\nexport const SEEDS = ${JSON.stringify(out)};\n`);
