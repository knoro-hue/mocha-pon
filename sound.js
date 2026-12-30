// 音。効果音はその場で合成、BGMは CC0 の曲
let ctx, sfx, bgm, node, want = null, vol = 1;
const buf = {};
export const setSound = (n) => { vol = n; if (ctx) { sfx.gain.value = n ? 0.5 : 0; bgm.gain.value = n > 1 ? 0.22 : 0; } };
export const wake = () => {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C(); sfx = ctx.createGain(); bgm = ctx.createGain(); sfx.connect(ctx.destination); bgm.connect(ctx.destination); setSound(vol); if (want) music(want); }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
};
document.addEventListener('visibilitychange', () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); });
export const music = async (name) => {
  want = name; if (!ctx) return;
  try { buf[name] ??= fetch(`snd/${name}.mp3`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)); const b = await buf[name]; if (want !== name || node?.name === name) return; node?.stop(); node = ctx.createBufferSource(); node.name = name; node.buffer = b; node.loop = true; node.connect(bgm); node.start(); } catch { /* 曲がなくても遊べる */ }
};
const tone = (f, to, len, type = 'sine', v = 0.3, at = 0) => {
  if (!ctx || !vol) return; const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(sfx); o.start(t); o.stop(t + len + 0.02);
};
const noise = (len, from, to, v) => {
  if (!ctx || !vol) return; const t = ctx.currentTime, n = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = n; f.type = 'bandpass'; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(sfx); s.start(t);
};
const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
export const play = {
  pop: (n) => tone(PENTA[Math.min(n, 8)], PENTA[Math.min(n, 8)] * 1.5, 0.11, 'triangle', 0.32),
  no: () => tone(190, 130, 0.12, 'square', 0.08), land: () => tone(210, 120, 0.06, 'sine', 0.16),
  make: () => [0, 4, 7].forEach((k, i) => tone(660 * 2 ** (k / 12), 680 * 2 ** (k / 12), 0.18, 'triangle', 0.25, i * 0.05)),
  run: () => noise(0.42, 600, 3400, 0.4), boom: () => { noise(0.4, 900, 90, 0.9); tone(150, 45, 0.35, 'sine', 0.6); },
  ring: () => [0, 7, 12].forEach((k, i) => tone(1320 * 2 ** (k / 12), 1310 * 2 ** (k / 12), 0.7, 'sine', 0.2, i * 0.07)),
  box: () => { noise(0.1, 700, 250, 0.7); tone(170, 90, 0.1, 'square', 0.12); }, tap: () => tone(500, 700, 0.06, 'triangle', 0.2),
  get: () => tone(1175, 1568, 0.08, 'sine', 0.12), win: () => [0, 4, 7, 12, 7, 12].forEach((k, i) => tone(523 * 2 ** (k / 12), 526 * 2 ** (k / 12), 0.3, 'triangle', 0.3, i * 0.12)), lose: () => [7, 4, 0].forEach((k, i) => tone(330 * 2 ** (k / 12), 320 * 2 ** (k / 12), 0.35, 'triangle', 0.25, i * 0.2)),
};
