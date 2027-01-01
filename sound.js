// 音。効果音はその場で合成、BGMは CC0 の曲
let ctx, sfx, bgm, voc, node, say1, want = null, vol = 1;
const buf = {};
let mouth = null; // いましゃべっているせりふ
export const setSound = (n) => { vol = n; if (ctx) { sfx.gain.value = n ? 0.5 : 0; bgm.gain.cancelScheduledValues(0); bgm.gain.value = n > 1 ? 0.22 : 0; voc.gain.value = n ? 1.5 : 0; } };
export const wake = () => {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C(); sfx = ctx.createGain(); bgm = ctx.createGain(); voc = ctx.createGain(); voc.gain.value = 1.5; voc.connect(ctx.destination); sfx.connect(ctx.destination); bgm.connect(ctx.destination); setSound(vol); if (want) music(want); }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
};
document.addEventListener('visibilitychange', () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); });
const clip = (name) => (buf[name] ??= fetch(`snd/${name}.mp3`).then((r) => { if (!r.ok) throw Error(name); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)));
// もちゃのせりふ。[文字, 始まり, 長さ, 口の開き]。声の間は曲を小さくする
export const voice = async ([, at, len, env]) => {
  const t0 = performance.now(); mouth = { t0, env: env || Array.from({ length: Math.ceil(len * 12) }, (_, i) => 0.25 + 0.4 * Math.abs(Math.sin(i * 1.15))) };
  if (at === null || !ctx || !vol) return;
  try { const b = await clip('voice'); if (performance.now() - t0 > 500) return; say1?.stop(); say1 = ctx.createBufferSource(); say1.buffer = b; say1.connect(voc); say1.start(0, at, len + 0.08); /* 頭の子音が切れないよう、余白ごと鳴らす */ mouth.t0 = performance.now(); const g = bgm.gain, n = ctx.currentTime; if (vol > 1) { g.cancelScheduledValues(n); g.setTargetAtTime(0.09, n, 0.05); g.setTargetAtTime(0.22, n + len, 0.25); } } catch { /* 声がなくても吹き出しは出る */ }
};
export const lips = () => { if (!mouth) return 0; const i = (performance.now() - mouth.t0) / 50, a = mouth.env[Math.floor(i)]; if (a === undefined) { mouth = null; return 0; } return a + ((mouth.env[Math.floor(i) + 1] ?? 0) - a) * (i % 1); };
export const hush = () => { try { say1?.stop(); } catch { /* 済み */ } mouth = null; };
// 選べる曲（どれも CC0）。[ファイル, 曲名, 感じ, ループの長さ（秒）, 元の曲名, 作者, 配布ページ]
export const SONGS = [
  ['home2', 'おうちじかん', 'ピアノとフルート', 82.2857, "Children's Game Music 3 - Home", 'heartade', 'childrens-game-music-3-home'],
  ['cozy', 'ひなたぼっこ', 'のんびりボサノバ', 130.1695, 'Cozy Puzzle In-Game 1', 'MintoDog', 'cozy-puzzle-in-game-1'],
  ['guitar', 'だんろのそば', 'しずかなギター', 101.65, 'Calm fireplace guitar song', 'ShggothSlave', 'calm-fireplace-guitar-song'],
  ['picnic', 'ピクニック', 'かわいい童謡ふう', 37.1, "Children's Game Music 1 - Picnic", 'heartade', 'childrens-game-music-1-picnic'],
  ['onsen', 'おんせんの町', '和風でゆったり', 160, 'Hot Springs Town', 'Kistol', 'hot-springs-town'],
  ['park', 'こうえんの一日', '明るくおさんぽ', 72.35, 'Day in the Park', 'SterlingRay', 'day-in-the-park'],
  ['home', 'よふかしローファイ', 'まえの町の曲', 0, 'Chill lofi inspired', 'omfgdude（ループ編集 qubodup）', 'chill-lofi-inspired'],
  ['result', 'うきうき', 'まえのパズルの曲', 0, 'Joyfully', 'MintoDog', 'joyfully'],
];
// 曲は1つだけ持つ（ほどくと数十MBになるため）。前後に0.3秒の余白がある曲は、その内側をくり返す
const off = (n) => { if (!n) return; const t = ctx.currentTime; n.amp.gain.setTargetAtTime(0, t, 0.12); n.stop(t + 0.7); };
export const music = async (name) => {
  want = name; if (!ctx) return; if (node?.name === name) return;
  const old = node; node = null; off(old); if (old) delete buf[old.name]; if (!name) return;
  try {
    const b = await clip(name); if (want !== name) { if (node?.name !== name) delete buf[name]; return; } if (node) return;
    const n = ctx.createBufferSource(), len = SONGS.find((x) => x[0] === name)?.[3], t = ctx.currentTime; n.name = name; n.buffer = b; n.loop = true; n.amp = ctx.createGain(); n.amp.gain.setValueAtTime(0, t); n.amp.gain.linearRampToValueAtTime(1, t + 0.25);
    if (len) { n.loopStart = 0.2; n.loopEnd = 0.2 + len; } n.connect(n.amp).connect(bgm); n.start(0, len ? 0.3 : 0); node = n;
  } catch { delete buf[name]; /* 曲がなくても遊べる */ }
};
export const playing = () => node?.name ?? null;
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
  crush: (n) => { noise(0.09, 2600 - Math.min(n, 40) * 30, 500, 0.3); tone(900 + (n % 7) * 130, 300, 0.07, 'triangle', 0.12); }, nova: () => { tone(180, 1500, 2.2, 'triangle', 0.16); tone(270, 2250, 2.2, 'sine', 0.1); [0, 4, 7, 11, 14, 19].forEach((k, i) => tone(523 * 2 ** (k / 12), 527 * 2 ** (k / 12), 0.8, 'sine', 0.14, 0.1 + i * 0.09)); noise(0.5, 300, 1800, 0.25); },
  knock: (n) => { noise(0.05, n ? 3800 : 1500, n ? 2200 : 500, 0.5); tone(n ? 1480 : 620, n ? 1400 : 380, n ? 0.16 : 0.09, n ? 'triangle' : 'sine', n ? 0.26 : 0.5); }, // トン・カン
  shower: () => noise(2.6, 3600, 3000, 0.16), splash: () => { noise(0.5, 900, 2600, 0.5); noise(0.25, 400, 200, 0.5); tone(420, 900, 0.16, 'sine', 0.2, 0.06); },
  chime: () => { tone(988, 980, 0.55, 'sine', 0.34); tone(784, 778, 0.9, 'sine', 0.34, 0.42); }, // ピンポーン
  knead: (n) => { noise(0.09, 420, 140, 0.35); tone(n % 2 ? 300 : 250, 130, 0.12, 'sine', 0.4); },
  pop: (n) => tone(PENTA[Math.min(n, 8)], PENTA[Math.min(n, 8)] * 1.5, 0.11, 'triangle', 0.32),
  no: () => tone(190, 130, 0.12, 'square', 0.08), land: () => tone(210, 120, 0.06, 'sine', 0.16),
  make: () => [0, 4, 7].forEach((k, i) => tone(660 * 2 ** (k / 12), 680 * 2 ** (k / 12), 0.18, 'triangle', 0.25, i * 0.05)),
  charge: (len) => { tone(180, 760, len, 'triangle', 0.22); noise(len, 300, 1600, 0.12); }, buy: () => [0, 5, 9, 12].forEach((k, i) => tone(784 * 2 ** (k / 12), 790 * 2 ** (k / 12), 0.16, 'triangle', 0.26, i * 0.07)),
  run: () => { noise(0.75, 350, 4200, 0.5); tone(200, 1300, 0.65, 'sawtooth', 0.05); }, boom: () => { noise(0.9, 800, 60, 1); noise(0.12, 2600, 900, 0.6); tone(140, 36, 0.7, 'sine', 0.75); },
  ring: () => [0, 7, 12].forEach((k, i) => tone(1320 * 2 ** (k / 12), 1310 * 2 ** (k / 12), 0.7, 'sine', 0.2, i * 0.07)),
  box: () => { noise(0.1, 700, 250, 0.7); tone(170, 90, 0.1, 'square', 0.12); }, tap: () => tone(500, 700, 0.06, 'triangle', 0.2),
  belt: () => { noise(0.2, 300, 700, 0.18); tone(150, 170, 0.18, 'square', 0.05); }, ice: () => { noise(0.08, 5200, 2600, 0.25); tone(2100, 1500, 0.12, 'sine', 0.14); },
  go: () => { tone(520, 620, 0.09, 'square', 0.07); tone(660, 780, 0.12, 'square', 0.07, 0.1); noise(0.35, 200, 900, 0.16); }, full: () => [0, 4, 7, 12].forEach((k, i) => tone(880 * 2 ** (k / 12), 890 * 2 ** (k / 12), 0.2, 'triangle', 0.22, i * 0.06)),
  flee: () => [0, 1].forEach((i) => tone(1500 + i * 250, 2100 + i * 200, 0.06, 'sine', 0.13, i * 0.08)), grow: () => { noise(0.22, 500, 1500, 0.22); tone(240, 420, 0.24, 'sine', 0.2); },
  get: () => tone(1175, 1568, 0.08, 'sine', 0.12), win: () => [0, 4, 7, 12, 7, 12].forEach((k, i) => tone(523 * 2 ** (k / 12), 526 * 2 ** (k / 12), 0.3, 'triangle', 0.3, i * 0.12)), lose: () => [7, 4, 0].forEach((k, i) => tone(330 * 2 ** (k / 12), 320 * 2 ** (k / 12), 0.35, 'triangle', 0.25, i * 0.2)),
};
