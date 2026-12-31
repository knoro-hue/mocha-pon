// アルバイトの面を選ぶ。node tools/jobs.mjs [300]。必ずクリアでき、何も考えずに押すとほどよく失敗する面だけ残す
import fs from 'node:fs';
import { place, verify, jobRank, params } from '../jam.js';
const TO = +(process.argv[2] ?? 300), WANT = [[0.7, 1], [0.25, 0.8], [0.05, 0.5], [0, 0.25]], out = [], log = [];
for (let n = 1; n <= TO; n++) {
  const k = jobRank(n), P = params(n); let best = null;
  for (let s = 0; s < 600 && !(best && s > 80); s++) {
    const st = place(n, s); if (st.vehicles.length < P.count * (s < 40 ? 0.85 : s < 80 ? 0.7 : 0.5) || verify(st).result !== 'clear') continue;
    let a = 0, b = 0; for (let i = 0; i < 10; i++) { a += verify(st, 'random', i + 1).result === 'clear'; b += verify(st, 'greedy', i + 1).result === 'clear'; }
    const w = (a + b) / 20, off = w < WANT[k][0] ? WANT[k][0] - w : w > WANT[k][1] ? w - WANT[k][1] : 0; if (!best || off < best.off) best = { s, off, w, c: st.vehicles.length }; if (!off) break;
  }
  if (!best) throw Error(n + '面が決まらない'); out.push(best.s); log.push([n, k, best.c, best.w, best.off]);
}
for (let k = 0; k < 4; k++) { const v = log.filter((e) => e[1] === k); console.log('難しさ', k, v.length + '面', '車', Math.min(...v.map((e) => e[2])), '〜', Math.max(...v.map((e) => e[2])), '適当な打ち方の勝率', (v.reduce((s, e) => s + e[3], 0) / v.length).toFixed(2), '範囲の外', v.filter((e) => e[4] > 0.1).length); }
fs.writeFileSync(new URL('../jobs.js', import.meta.url), `// tools/jobs.mjs が選んだ、アルバイトの面の種\nexport const SEEDS = ${JSON.stringify(out)};\n`);
