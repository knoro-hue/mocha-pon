// 画面と進行。ルールは engine.js、絵は art.js
import { Game, giftFor } from './engine.js';
import { level, COUNT } from './levels.js';
import { COLOR, INK, RAINBOW, Pet, sprite, resize, icon, portrait, sky, drawPaw, drawStar, rocket } from './art.js';
import { play, music, setSound, wake, voice, lips, hush } from './sound.js';
import { VOICE } from './voice.js';

const $ = (id) => document.getElementById(id), KEY = 'mocha-pon-1', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const TOOLS = { punch: ['パンチ', '1マスこわす', 120], lane: ['ロケット', '横1列を消す', 180], mix: ['まぜまぜ', '並びを混ぜる', 100] };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
let S = { stars: {}, coins: 200, tools: { punch: 2, lane: 2, mix: 2 }, sound: 2, gift: '', day: '', quest: {}, run: null };
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* 保存できない環境でも遊べる */ } };
const QUEST = [
  { k: 'cat', name: 'ブロックを200個消す', need: 200, tool: 'punch' },
  { k: 'sp', name: '必殺を12回つかう', need: 12, tool: 'lane' },
  { k: 'win', name: 'ステージを3回クリア', need: 3, tool: 'mix' },
];
const roll = () => { if (S.day !== today()) { S.day = today(); S.quest = { cat: 0, sp: 0, win: 0, took: [] }; } };
const count = (k, n = 1) => { roll(); S.quest[k] += n; };
const next = () => { for (let n = 1; n <= COUNT; n++) if (!S.stars[n]) return n; return COUNT; };

// ---- 小窓 ----
const card = $('card'), veil = $('veil');
let shut = null, last = null;
const open = (html, onX) => {
  if (veil.hidden) last = document.activeElement;
  card.innerHTML = html + (onX ? '<button class="x" id="x" aria-label="とじる">×</button>' : '');
  veil.hidden = false; card.scrollTop = 0; shut = onX || null;
  card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
  if (onX) $('x').onclick = onX;
  card.querySelectorAll('[data-pet]').forEach((e) => { const [c, m] = e.dataset.pet.split(' '); e.append(portrait(c, m)); });
  card.querySelectorAll('[data-i]').forEach((e) => e.prepend(icon(JSON.parse(e.dataset.i))));
  (card.querySelector('.big') || card.querySelector('button'))?.focus({ preventScroll: true });
};
const close = () => { veil.hidden = true; shut = null; last?.focus?.({ preventScroll: true }); };
veil.onclick = (e) => { if (e.target === veil && shut) shut(); };
const mark = (p) => `data-i='${JSON.stringify(p)}'`;
const goalPiece = (k) => (k[0] === 'c' && k.length === 2 ? { k: 'cat', c: +k[1] } : { k, hp: 1, n: 1 });
const goalName = (k) => (k[0] === 'c' && k.length === 2 ? COLOR[+k[1]].name : { box: '段ボール', mat: '布団', balloon: '風船', fish: 'おさかな' }[k]);
const starSvg = (n, go) => `<div class="stars${go && !calm ? ' go' : ''}">` + [0, 1, 2].map((i) => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5.2 10.8 11.8 1.6-8.6 8.2 2.1 11.8L20 29.7 9.5 35.4l2.1-11.8L3 15.400l11.800-1.600z" fill="${i < n ? '#ffdb70' : '#f3e9d9'}" stroke="${i < n ? INK : '#cbb9a5'}" stroke-width="2.500" stroke-linejoin="round"/></svg>`).join('') + '</div>';

// ---- 題名の画面 ----
const speaker = () => { const on = S.sound; const s = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" fill="currentColor"/>${on === 2 ? '<path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>' : on === 1 ? '<path d="M15.500 9a4.500 4.500 0 0 1 0 6"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`; for (const i of ['sound', 'sound2']) { $(i).innerHTML = s; $(i).setAttribute('aria-label', ['音なし', '効果音だけ', '音あり'][on]); } };
$('sound').onclick = $('sound2').onclick = () => { S.sound = (S.sound + 2) % 3; setSound(S.sound); speaker(); store(); if (!$('play').hidden) tip(['音なし', '効果音だけ', '音あり'][S.sound], 1100); };
const home = () => {
  roll(); $('home').hidden = false; $('play').hidden = $('fx').hidden = $('bed').hidden = true; hush(); fitCast(); music('home');
  $('coins').textContent = S.coins;
  const n = next();
  $('go').innerHTML = S.run ? `つづきから<small>ステージ ${S.run.n}</small>` : `あそぶ<small>ステージ ${n}</small>`;
  $('go').onclick = () => { play.tap(); if (S.run) start(S.run.n, S.run); else brief(n); };
  $('daily').className = S.gift !== today() || QUEST.some((q) => S.quest[q.k] >= q.need && !S.quest.took.includes(q.k)) ? 'dot' : '';
};
$('stages').onclick = () => {
  const n = next();
  open(`<h2>ステージ</h2><p>★ ${Object.values(S.stars).reduce((a, b) => a + b, 0)} / ${COUNT * 3}</p><div class="lvs">` + Array.from({ length: COUNT }, (_, i) => { const k = i + 1, s = S.stars[k] || 0; return `<button data-n="${k}" class="pop ${k === n && !s ? 'now' : level(k).hard ? 'hard' : ''}" ${k > n ? 'disabled' : ''} aria-label="ステージ${k} 星${s}">${k}<small>${'★'.repeat(s)}</small></button>`; }).join('') + '</div>', close);
  card.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => brief(+b.dataset.n)));
  card.querySelector('.now')?.scrollIntoView({ block: 'center' });
};
const daily = () => {
  roll(); const got = S.gift === today();
  open(`<h2>おくりもの</h2><div class="q"><span ${mark({ k: 'coin' })}></span><div>毎日のコイン 100枚</div><button id="g" ${got ? 'disabled' : ''}>${got ? '受取済' : 'もらう'}</button></div>` + QUEST.map((q) => { const v = Math.min(q.need, S.quest[q.k]), t = S.quest.took.includes(q.k); return `<div class="q"><span ${mark({ k: q.tool })}></span><div>${q.name}<div class="meter"><i style="width:${(v / q.need) * 100}%"></i></div></div><button data-q="${q.k}" ${t || v < q.need ? 'disabled' : ''}>${t ? '受取済' : v < q.need ? `${v}/${q.need}` : 'もらう'}</button></div>`; }).join('') + '<p>お題は毎日0時に入れかわります。</p>', () => { close(); home(); });
  $('g').onclick = () => { S.gift = today(); S.coins += 100; play.ring(); store(); daily(); };
  card.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => { const q = QUEST.find((e) => e.k === b.dataset.q); S.quest.took.push(q.k); S.tools[q.tool]++; play.ring(); store(); daily(); }));
};
$('daily').onclick = daily;
$('about').onclick = () => open(`<h2>遊び方</h2><div class="how"><p>同じ色が2個以上つながった所をタップ。目標を集めたらクリアです。</p><ul>
<li ${mark({ k: 'dash', d: 'h', c: 0 })}><span><b>ロケット</b>：5個以上で登場。1列を消して飛ぶ</span></li><li ${mark({ k: 'yarn', c: 2 })}><span><b>爆弾</b>：7個以上。まわりをまとめて消す</span></li><li ${mark({ k: 'bell', c: 3 })}><span><b>にじ玉</b>：9個以上。同じ色をぜんぶ消す</span></li></ul><p>ブロックの絵がロケットなどに変わったら、押すとそれができる合図です。</p><p>必殺どうしがとなり合うと、合体してもっと派手になります。</p>
<ul><li ${mark({ k: 'box', hp: 1 })}><span>となりで消すとこわれる。リボンつきは2回</span></li><li ${mark({ k: 'mat', n: 1 })}><span>その場所のブロックを消すとはがれる。桃色は2枚</span></li><li ${mark({ k: 'fish' })}><span>いちばん下まで落とす</span></li></ul>
<h3>出典</h3><p>猫「もちゃ」の元の姿：<a href="https://knoro-hue.github.io/shukkin-musou/" target="_blank" rel="noopener">出勤無双</a>。もちゃの声：Open JTalk と HTS Voice “Mei”（MMDAgent Project Team、名古屋工業大学、<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>）で合成し、高さを加工。BGM：omfgdude「Chill lofi inspired」（ループ編集 qubodup）、MintoDog「Joyfully」（CC0）。</p></div>`, close);
const brief = (n) => {
  const lv = level(n), go = () => { close(); start(n); };
  open(`<h2>ステージ ${n}</h2>${lv.hard ? '<p>むずかしい</p>' : ''}${starSvg(S.stars[n] || 0)}<div class="want">${Object.entries(lv.goals).map(([k, v]) => `<span ${mark(goalPiece(k))}>${v}</span>`).join('')}</div><p>${lv.moves}手以内に集めよう</p>${S.run ? '<p>途中のステージは消えます。</p>' : ''}<button class="big pop" id="ok">スタート</button>`, close);
  $('ok').onclick = () => { play.tap(); go(); };
};

// ---- もちゃの実況 ----
const pet = new Pet('mocha'), pals = [['blue', -1.28, 0.1, 0.62, 1], ['shiro', 1.3, 0.12, 0.62, 1], ['tora', -0.72, 0, 0.62, 1], ['kuro', 0.74, 0, 0.62, 1]].map(([c, x, y, k, f], i) => ({ p: new Pet(c, i + 1), x, y, k, f }));
let lesson = '', bubble = 0, quiet = 0, rank = 0; const lastLine = {};
const text = (t) => { if (t) $('tip').textContent = t; $('tip').classList.toggle('off', !t); };
const tip = (t, ms = 0) => { if (ms) { text(t); bubble = performance.now() + ms; rank = 5; quiet = bubble; } else { lesson = t; if (performance.now() > bubble || t) text(t); } };
// pri が高いほど、しゃべっている途中でも割りこむ
const say = (key, pri = 1) => {
  const t = performance.now(); if (t < quiet && pri <= rank) return false;
  const a = VOICE[key]; let i = Math.floor(Math.random() * a.length); if (a.length > 1 && i === lastLine[key]) i = (i + 1) % a.length; lastLine[key] = i;
  rank = pri; quiet = t + a[i][2] * 1000 + 220; bubble = Math.max(t + 1500, quiet + 300); voice(a[i]); text(a[i][0]); return true;
};
$('poke').onclick = () => { idle = now; if (say('poke', 2)) { pet.kick(1.4); if (!over) mood('wow', 0.9); } };

// ---- 盤 ----
const fx = $('fx'), g = fx.getContext('2d'), bed = $('bed'), board = $('board');
let G = null, V = new Map(), busy = false, over = false, now = 0, cell = 40, ox = 0, oy = 0, dpr = 1, shown = {}, line = [], bits = [], runs = [], flies = [], rings = [], glow = [], mats = [], tool = null, shake = 0, idle = 0, cur = null, token = 0, nag = 0;
const see = (p, x, y, o = {}) => { const v = { p, x, y, vy: 0, s: 1, sv: 0, amp: 0, lt: 9, wait: 0, ty: y, ...o }; V.set(p, v); return v; };
const px = (x) => ox + (x + 0.5) * cell, py = (y) => oy + (y + 0.5) * cell;
const fit = () => {
  fitCast(); if (!G || $('play').hidden) return;
  const b = board.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
  fx.width = innerWidth * dpr; fx.height = innerHeight * dpr; fx.style.width = innerWidth + 'px'; fx.style.height = innerHeight + 'px';
  cell = Math.floor(Math.min((b.width - 14) / G.w, (b.height - 22) / G.h, 64));
  ox = Math.round(b.left + (b.width - cell * G.w) / 2); oy = Math.round(b.top + (b.height - cell * G.h) / 2);
  resize(cell * dpr); under();
};
addEventListener('resize', fit);
const under = () => { // 盤の下じき。別の層に1度だけ描く
  const m = 16, W = G.w * cell + m * 2, H = G.h * cell + m * 2; bed.width = W * dpr; bed.height = H * dpr; Object.assign(bed.style, { width: W + 'px', height: H + 'px', left: ox - m + 'px', top: oy - m + 'px' });
  const c = bed.getContext('2d'); c.scale(dpr, dpr); c.translate(m, m);
  const all = (grow, col, rad) => { c.fillStyle = col; for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) if (!G.hole[y][x]) { c.beginPath(); c.roundRect(x * cell - grow, y * cell - grow, cell + grow * 2, cell + grow * 2, rad); c.fill(); } };
  all(10, INK, 17); all(7, '#fffaf1', 14); all(2, '#efdfca', 9);
  for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) if (!G.hole[y][x]) { c.fillStyle = '#f7ebda'; c.beginPath(); c.roundRect(x * cell + 1.5, y * cell + 1.5, cell - 3, cell - 3, cell * 0.25); c.fill(); }
};
const hud = () => {
  $('mvn').textContent = G.moves; $('mv').classList.toggle('low', G.moves <= 5);
  $('tools').innerHTML = ''; for (const k in TOOLS) { const b = document.createElement('button'), n = S.tools[k]; b.className = 'tool' + (tool === k ? ' on' : ''); b.append(icon({ k }), TOOLS[k][0]); b.setAttribute('aria-label', `${TOOLS[k][0]}：${TOOLS[k][1]}。${n ? `のこり${n}` : `${TOOLS[k][2]}コイン`}`); const i = document.createElement('i'); i.textContent = n || `${TOOLS[k][2]}枚`; if (!n) i.className = 'buy'; b.append(i); b.onclick = () => use(k); $('tools').append(b); }
};
const goals = () => { $('goals').innerHTML = ''; for (const k in shown) { const d = document.createElement('div'); d.className = 'goal pop'; d.id = 'g-' + k; d.title = goalName(k); const t = document.createElement('span'); d.append(icon(goalPiece(k)), t); $('goals').append(d); tick(k); } };
const tick = (k) => { const d = $('g-' + k); if (!d) return; d.lastChild.textContent = shown[k] > 0 ? shown[k] : 'OK'; d.classList.toggle('done', shown[k] <= 0); };
const LESSON = { 1: '同じ色が2個以上つながった所をタップ！', 2: '5個以上でロケットができるよ', 3: '7個で爆弾、9個でにじ玉！', 4: '段ボールは、となりを消すとこわれるよ', 6: '必殺どうしをくっつけてタップ！', 7: '布団は、その場所を消すとはがれるよ', 11: 'おさかなは、いちばん下まで落とそう', 12: '風船は、となりを消すと割れるよ' };
const start = (n, saved) => {
  token++; wake(); const lv = level(n);
  try { G = saved ? Game.load(lv, saved.g) : new Game(lv, (Math.random() * 2 ** 32) >>> 0); } catch { G = new Game(lv, Date.now() >>> 0); }
  V = new Map(); line = []; bits = []; runs = []; flies = []; rings = []; glow = []; tool = null; busy = over = false; cur = null; idle = now; shake = 0; nag = 0; lesson = ''; bubble = quiet = 0;
  shown = { ...G.goals }; mats = G.mat.map((r) => [...r]);
  G.grid.forEach((r, y) => r.forEach((p, x) => { if (p) see(p, x, saved ? y : y - G.h - 1, { ty: y, wait: saved ? 0 : x * 0.03 + (G.h - 1 - y) * 0.035 }); }));
  $('home').hidden = true; $('play').hidden = fx.hidden = bed.hidden = false; $('lvname').textContent = `ステージ ${n}`; music('result');
  goals(); hud(); fit(); hints(); mood('sit', 0); text(''); tip(LESSON[n] && !S.stars[n] ? LESSON[n] : ''); setTimeout(() => { if (!over && !busy) say('start', 1); }, 350);
  S.run = { n, g: G.save() }; store(); if (saved) check();
};
const hints = (off) => { for (const v of V.values()) v.was = v.h, v.h = null; if (!off) for (const q of G.groups()) { const f = !q.sp && giftFor(q.cells.length); if (f) for (const [x, y] of q.cells) V.get(G.grid[y][x]).h = f; } for (const v of V.values()) if (v.h && v.h !== v.was) v.sv += 2.2; };
const mood = (p, s) => { pet.set(p === 'sit' ? 'idle' : p === 'swipe' ? 'point' : p, s); if (p !== 'sleep') pet.kick(0.7); };
const wait = (ms) => new Promise((r) => line.push({ at: now + ms / 1000, f: r }));
const puff = (x, y, c, n = 7) => { if (calm) n = 2; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * 5; bits.push({ x: px(x), y: py(y), vx: Math.cos(a) * v * cell, vy: Math.sin(a) * v * cell - cell * 2, t: 0, l: 0.45 + Math.random() * 0.25, c, r: (0.06 + Math.random() * 0.08) * cell, k: i % 3, a: Math.random() * 6 }); } };
// できごとを、時刻どおりに画面へ出す
const show = (ev) => {
  let end = 0, pops = 0, cats = 0;
  for (const e of ev) {
    end = Math.max(end, e.t);
    line.push({ at: now + e.t / 1000, f: () => {
      const v = e.p && V.get(e.p);
      switch (e.e) {
        case 'pop': if (v) { if (e.to) Object.assign(v, { go: e.to, gt: 0 }); else { v.pop = 0; puff(v.x, v.y, e.p.k === 'balloon' ? '#ffb27c' : COLOR[e.p.c].bg, 5); } } play.pop(pops++); if (e.p.k === 'cat' && ++cats === 20) say('big', 3); break;
        case 'make': see(e.p, e.x, e.y, { s: 0.1 }); play.make(); say(e.p.k, 3); rings.push({ x: e.x, y: e.y, t: 0, l: 0.4, R: 1.4, c: '#fff' }); mood('wow', 1.2); break;
        case 'merge': if (v) Object.assign(v, { go: e.to, gt: 0 }); break;
        case 'turn': V.delete(e.old); see(e.p, e.x, e.y, { s: 0.3 }); play.pop(pops++); puff(e.x, e.y, '#fff', 3); break;
        case 'use': V.delete(e.p); count('sp'); mood('cheer', 1.6); say({ dash: 'fly', yarn: 'boom', bell: 'beam' }[e.p.k], 2); break;
        case 'combo': count('sp'); shake = 0.45; mood('cheer', 2.2); say('combo', 4); rings.push({ x: e.x, y: e.y, t: 0, l: 0.5, R: 3, c: '#ffe27a' }); break;
        case 'run': for (const k of [-1, 1]) runs.push({ d: e.d, k, x: e.x, y: e.y, c: e.c, t: 0 }); play.run(); break;
        case 'boom': rings.push({ x: e.x, y: e.y, t: 0, l: 0.45, R: e.R + 0.9, c: '#fff1c4', fill: 1 }); puff(e.x, e.y, '#ffd97a', 14); shake = 0.4; play.boom(); break;
        case 'nova': rings.push({ x: e.x, y: e.y, t: 0, l: 0.9, R: 12, c: '#fff1c4', fill: 1 }); shake = 0.6; play.boom(); play.ring(); break;
        case 'ring': see({ k: 'bell', c: e.c, tmp: 1 }, e.x, e.y, { life: 0.7 + e.cells.length * 0.034, ring: 1, t0: now }); e.cells.forEach(([x, y], n) => glow.push({ x: e.x, y: e.y, a: x, b: y, t: -0.1 - n * 0.034, c: RAINBOW[n % 6] })); play.ring(); break;
        case 'box': puff(e.x, e.y, '#d99b58', 8); play.box(); if (e.hp <= 0) { V.delete(e.p); say('box', 1); } else if (v) v.sv += 5; break;
        case 'mat': mats[e.y][e.x] = e.n; puff(e.x, e.y, '#fff6e4', 6); break;
        case 'catch': if (v) V.delete(e.p); play.ring(); mood('cheer', 1.6); say('fish', 4); break;
        case 'goal': if (e.key[0] === 'c' && e.key.length === 2) count('cat'); if (e.hit && $('g-' + e.key)) { const r = $('g-' + e.key).firstChild.getBoundingClientRect(); flies.push({ x: px(e.x), y: py(e.y), a: r.left + r.width / 2, b: r.top + r.height / 2, t: 0, key: e.key, p: goalPiece(e.key), side: Math.random() - 0.5 }); } break;
      }
    } });
  }
  return end;
};
const flat = () => [...V.values()].every((v) => v.y === v.ty && !v.wait);
const drop = async (id) => { // 落下と補充。魚が取れたら、もう一度
  for (let i = 0; i < 12; i++) {
    const { fall, ev } = G.settle(); let far = 0;
    for (const f of fall) { const v = V.get(f.p) || see(f.p, f.x, f.from); v.ty = f.to; v.x = f.x; v.wait = (G.h - f.to) * 0.014; far = Math.max(far, f.to - f.from); }
    if (fall.length) { while (!flat()) { await wait(0.1); if (id !== token) return; } play.land(); }
    if (!ev.length) break;
    await wait(show(ev) + 120); if (id !== token) return;
  }
};
const turn = async (ev, extra = 20) => {
  const id = token, low = G.moves; busy = true; idle = now; nag = 0; hints(true); hud(); S.run = { n: G.lv.n, g: null };
  await wait(show(ev) + extra); if (id !== token) return;
  await drop(id); if (id !== token) return;
  S.run = { n: G.lv.n, g: G.save() }; store();
  if (!G.won()) { if (low === 5) { say('five', 4); mood('worry', 1.8); } else if (low === 1) { say('one', 4); mood('worry', 3); } }
  await check(id);
};
const check = async (id = token) => {
  if (G.won()) return finish(id);
  if (G.moves <= 0) { over = true; await wait(500); if (id === token) failed(); return; }
  if (!G.anyMove()) { say('mix', 5); await wait(500); if (id !== token) return; G.shuffle(); remix(); await wait(420); }
  if (id !== token) return; S.run = { n: G.lv.n, g: G.save() }; hints(); busy = false; hud();
};
const remix = () => { G.grid.forEach((r, y) => r.forEach((p, x) => { const v = p && V.get(p); if (v && (v.x !== x || v.y !== y)) Object.assign(v, { mx: v.x, my: v.y, x, y, ty: y, mt: 0 }); })); play.run(); };
const finish = async (id) => {
  over = busy = true; const n = G.lv.n, left = G.moves, st = left / G.lv.moves >= 0.3 ? 3 : left / G.lv.moves >= 0.1 ? 2 : 1, first = !S.stars[n], pay = (first ? 30 : 10) + left * 2;
  S.stars[n] = Math.max(S.stars[n] || 0, st); S.coins += pay; S.run = null; count('win'); store(); // 演出の途中で閉じても結果は残る
  tip(''); play.win(); mood('cheer', 0); say(st === 3 ? 'three' : 'win', 9); await wait(700); if (id !== token) return;
  const ev = G.finale(); if (ev.length) { G.moves = 0; $('mvn').textContent = 0; await wait(show(ev) + 200); if (id !== token) return; await drop(id); if (id !== token) return; }
  await wait(450); if (id !== token) return; store();
  open(`<div class="hero" data-pet="${['mocha', 'tora', 'mocha', 'kuro', 'mocha', 'shiro', 'mocha', 'blue'][n % 8]} cheer"></div><h2>クリア！</h2>${starSvg(st, 1)}<p>コイン +${pay}</p><button class="big pop" id="ok">${n < COUNT ? 'つぎへ' : 'もどる'}</button><button class="sub" id="again">もう一度</button><button class="sub" id="top">題名へ</button>`);
  $('ok').onclick = () => { close(); home(); if (n < COUNT) brief(n + 1); }; $('again').onclick = () => { close(); start(n); }; $('top').onclick = () => { close(); home(); };
};
const failed = () => {
  const n = G.lv.n, can = S.coins >= 150; play.lose(); mood('sad', 0); say('lose', 9);
  open(`<div class="hero" data-pet="mocha sad"></div><h2>あと少し！</h2><div class="want">${Object.entries(G.goals).filter(([, v]) => v > 0).map(([k, v]) => `<span ${mark(goalPiece(k))}>${v}</span>`).join('')}</div><button class="big pop" id="ok">${can ? '5手ふやす<small>コイン150枚</small>' : 'もう一度'}</button>${can ? '<button class="sub" id="again">もう一度</button>' : ''}<button class="sub" id="top">題名へ</button><p>コイン ${S.coins}枚</p>`);
  const again = () => { close(); start(n); };
  $('ok').onclick = can ? () => { S.coins -= 150; G.moves += 5; over = false; close(); mood('cheer', 1.2); idle = now; check(); store(); } : again;
  if (can) $('again').onclick = again; $('top').onclick = () => { S.run = null; store(); close(); home(); };
};
const use = (k) => {
  if (busy || over) return; wake(); play.tap();
  if (tool === k) { tool = null; tip(''); return hud(); }
  if (!S.tools[k]) { if (S.coins < TOOLS[k][2]) return tip(`コインが足りません（${S.coins}枚）`, 1600); S.coins -= TOOLS[k][2]; S.tools[k]++; store(); tip(`${TOOLS[k][0]}を買いました（のこり${S.coins}枚）`, 1600); return hud(); }
  if (k === 'mix') { S.tools.mix--; say('mix', 4); G.shuffle(); busy = true; hints(true); remix(); hud(); wait(420).then(() => check()).then(store); return; }
  tool = k; tip(k === 'punch' ? 'こわすマスをタップ' : '走らせる列をタップ'); hud();
};
const act = (x, y) => {
  if (busy || over || !G.ok(x, y)) return; idle = now;
  if (tool) { const k = tool, ev = G.tool(k, x, y); if (!ev) return play.no(); tool = null; S.tools[k]--; tip(''); mood('swipe', 0.8); if (k === 'punch') { say('punch', 4); flies.push({ punch: 1, x, y, t: 0 }); } return turn(ev); }
  const p = G.at(x, y), n = p ? G.group(x, y).length : 0, ev = G.tap(x, y); pet.look((px(x) - innerWidth + 70) / 170, (py(y) - innerHeight + 110) / 260); pet.lookT = pet.t;
  if (!ev) { const v = p && V.get(p); if (v) v.no = 0.35; say('no', 1); return play.no(); }
  lesson = ''; pet.kick(0.5); if (p.k === 'cat' && n < 5 && (n >= 4 || Math.random() < 0.22)) say('good', 1); try { navigator.vibrate?.(8); } catch { /* 非対応 */ }
  turn(ev);
};
board.addEventListener('pointerdown', (e) => { e.preventDefault(); wake(); cur = null; if (G) act(Math.floor((e.clientX - ox) / cell), Math.floor((e.clientY - oy) / cell)); });
board.addEventListener('keydown', (e) => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { e.preventDefault(); cur = cur ? [Math.max(0, Math.min(G.w - 1, cur[0] + m[0])), Math.max(0, Math.min(G.h - 1, cur[1] + m[1]))] : [G.w >> 1, G.h >> 1]; } else if ((e.key === 'Enter' || e.key === ' ') && cur) { e.preventDefault(); wake(); act(...cur); } });
$('back').onclick = () => { if (over) return; token++; if (busy && S.run && !S.run.g) { while (G.settle().ev.length); S.run.g = G.save(); if (G.won() || G.moves <= 0) S.run = G.won() ? { n: G.lv.n, g: S.run.g } : null; } store(); home(); };
document.addEventListener('pointerdown', wake, true);

// ---- 毎コマ ----
const put = (p, x, y, sx = 1, sy = sx, al = 1) => { const c = sprite(p), w = (c.width / dpr) * sx, h = (c.height / dpr) * sy; if (al < 1) g.globalAlpha = al; g.drawImage(c, x - w / 2, y - h / 2 + (sx - sy) * cell * 0.46, w, h); if (al < 1) g.globalAlpha = 1; };
const ease = (t) => t * t * (3 - 2 * t);
const cast = $('cast'), cg = cast.getContext('2d');
let castW = 0, castH = 0;
const fitCast = () => { const r = cast.getBoundingClientRect(); if (!r.width) return; const d = Math.min(2, devicePixelRatio || 1); castW = r.width; castH = r.height; cast.width = castW * d; cast.height = castH * d; };
cast.onclick = (e) => { const r = cast.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5; wake(); const o = Math.abs(x) < 0.2 ? pet : pals[x < 0 ? (e.clientY - r.top < r.height * 0.5 ? 0 : 2) : e.clientY - r.top < r.height * 0.5 ? 1 : 3].p; o.set('cheer', 1.3); o.kick(1.3); if (o === pet) say(Math.random() < 0.4 ? 'title' : 'poke', 2); else play.pop(3); };
const homeFrame = (dt) => {
  if (!castW) fitCast(); const d = cast.width / castW, u = Math.min(castH / 3.3, (castW - 24) / 3.9); cg.setTransform(d, 0, 0, d, 0, 0); cg.clearRect(0, 0, castW, castH);
  for (const [i, q] of pals.entries()) { q.p.step(dt); if (i < 2) q.p.draw(cg, castW / 2 + q.x * u * 1.02, castH - u * 1.12, u * 0.56); }
  pet.talk = lips(); pet.step(dt); pet.draw(cg, castW / 2 - u * 0.06, castH - u * 0.26, u);
  for (const [i, q] of pals.entries()) if (i > 1) q.p.draw(cg, castW / 2 + q.x * u * 1.68, castH - u * 0.12, u * 0.6, 0, i === 2 ? -1 : 1);
};
let prev = 0;
const frame = (ms) => {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (ms - prev) / 1000) || 0); prev = ms;
  if (!$('home').hidden) return homeFrame(dt);
  if (!G || $('play').hidden) return;
  now += dt;
  for (let i = 0; i < line.length; ) if (line[i].at <= now) line.splice(i, 1)[0].f(); else i++;
  if (bubble && performance.now() > bubble) { bubble = 0; text(lesson); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
  if (shake > 0) { shake = Math.max(0, shake - dt); const q = calm ? 0 : shake * shake * 26; g.translate(Math.sin(now * 46) * q, Math.cos(now * 39) * q); }
  const list = [], hard = now - idle > 6 && !busy && !over ? best() : null, h3 = dt / 2;
  if (hard && nag === 0) { nag = 1; say('idle', 1); mood('point', 2); } else if (nag === 1 && now - idle > 24) { nag = 2; say('sleep', 1); mood('sleep', 0); } if (pet.mood === 'sleep' && now - idle < 1 && !over) mood('sit', 0);
  for (const v of V.values()) {
    if (v.life !== undefined && (v.life -= dt) < 0) { V.delete(v.p); continue; }
    if (v.go && (v.gt += dt / 0.2) >= 1) { V.delete(v.p); continue; }
    if (v.pop !== undefined && (v.pop += dt / 0.2) >= 1) { V.delete(v.p); continue; }
    if (v.s !== 1 || v.sv) { for (let i = 0; i < 2; i++) { v.sv += ((1 - v.s) * 420 - v.sv * 19) * h3; v.s += v.sv * h3; } if (Math.abs(1 - v.s) < 0.002 && Math.abs(v.sv) < 0.02) { v.s = 1; v.sv = 0; } }
    if (v.wait > 0) v.wait = Math.max(0, v.wait - dt);
    else if (v.y < v.ty) { const a = 62, u = Math.min(22, v.vy + a * dt); v.y += ((v.vy + u) / 2) * dt; v.vy = u; if (v.y >= v.ty) { v.y = v.ty; v.amp = Math.min(0.17, v.vy * 0.0105); v.lt = 0; v.vy = 0; } }
    if (v.lt < 0.7) v.lt += dt; if (v.no > 0) v.no -= dt; if (v.mt !== undefined && (v.mt += dt / 0.42) >= 1) v.mt = undefined;
    list.push(v);
  }
  list.sort((a, b) => a.y - b.y || a.x - b.x);
  g.save(); g.beginPath(); for (let x = 0; x < G.w; x++) { let y = 0; while (y < G.h && G.hole[y][x]) y++; g.rect(ox + x * cell - 1, oy + y * cell - 2, cell + 2, (G.h - y) * cell + 6); } g.clip();
  for (const v of list) {
    let x = px(v.x), y = py(v.y), sx = v.s, al = 1; const k = v.p.k;
    if (v.go) { const t = ease(v.gt); x += (px(v.go[0]) - x) * t; y += (py(v.go[1]) - y) * t; sx *= 1 - t * 0.55; }
    if (v.pop !== undefined) { const t = v.pop; sx *= t < 0.35 ? 1 + 0.16 * Math.sin((t / 0.35) * 1.57) : 1.16 * (1 - ease((t - 0.35) / 0.65)); al = 1 - t * t * 0.6; }
    if (v.mt !== undefined) { const t = ease(v.mt); x = px(v.mx + (v.x - v.mx) * t); y = py(v.my + (v.y - v.my) * t); sx *= 1 - Math.sin(t * 3.14) * 0.25; }
    if (v.no > 0) x += Math.sin(v.no * 45) * cell * 0.09 * (v.no / 0.35);
    if (hard?.has(v.p) && !calm) sx *= 1 + 0.045 * Math.sin((now - idle - 6) * 6);
    let sy = sx; if (v.vy > 3) { const e = Math.min(0.07, v.vy * 0.0035); sy += e; sx -= e; } if (v.lt < 0.7) { const e = v.amp * Math.exp(-v.lt * 8) * Math.sin(v.lt * 21 + 0.5); sy -= e; sx += e * 0.6; }
    if (!calm && (k === 'dash' || k === 'yarn' || k === 'bell' || k === 'balloon')) { const e = Math.sin(now * 4.4 + v.x * 1.3); if (k === 'dash') { if (v.p.d === 'h') x += e * cell * 0.03; else y += e * cell * 0.03; } else { sx *= 1 + e * 0.025; sy *= 1 - e * 0.025; } }
    if (k === 'bell') { g.save(); g.translate(x, y); g.rotate(now * (v.ring ? 9 : 0.7)); if (v.ring) sx = sy = 1.3; put(v.p, 0, 0, sx, sx); g.restore(); continue; }
    put(v.h && k === 'cat' ? { k: 'cat', c: v.p.c, h: v.h } : v.p, x, y, sx, sy, al);
  }
  g.restore();
  mats.forEach((r, y) => r.forEach((n, x) => { if (n) put({ k: 'mat', n }, px(x), py(y)); }));
  if (cur) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(ox + cur[0] * cell, oy + cur[1] * cell, cell, cell, 12); g.stroke(); }
  // もちゃ。右下から、体をかたむけてのぞきこむ
  const right = Math.min(innerWidth, $('play').getBoundingClientRect().right); pet.talk = lips(); pet.step(dt); pet.draw(g, right - 58, innerHeight + 26, 63, -0.13);
  // 光・輪・ロケット・粒・飛ぶ目標
  g.lineCap = g.lineJoin = 'round'; glow = glow.filter((e) => (e.t += dt * 3) < 1.7);
  for (const e of glow) if (e.t > 0) { const t = ease(Math.min(1, e.t)); g.globalAlpha = 1 - ease(Math.max(0, Math.min(1, (e.t - 0.8) / 0.9))); const X = px(e.x + (e.a - e.x) * t), Y = py(e.y + (e.b - e.y) * t); g.strokeStyle = e.c; g.lineWidth = cell * 0.15; g.beginPath(); g.moveTo(px(e.x), py(e.y)); g.lineTo(X, Y); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = cell * 0.055; g.stroke(); g.fillStyle = '#fff'; drawStar(g, X, Y, cell * 0.24); }
  rings = rings.filter((e) => (e.t += dt / e.l) < 1);
  for (const e of rings) { const t = 1 - (1 - e.t) ** 3; if (e.fill) { g.fillStyle = e.c; g.globalAlpha = (1 - e.t) * 0.6; g.beginPath(); for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283, r = t * e.R * cell * (i % 2 ? 0.86 : 1); g.lineTo(px(e.x) + Math.cos(a) * r, py(e.y) + Math.sin(a) * r); } g.closePath(); g.fill(); } g.globalAlpha = 1 - ease(e.t); g.strokeStyle = e.fill ? '#fff' : e.c; g.lineWidth = cell * 0.2 * (1 - e.t); g.beginPath(); g.arc(px(e.x), py(e.y), t * e.R * cell, 0, 7); g.stroke(); }
  g.globalAlpha = 1; runs = runs.filter((e) => (e.t += dt) < 0.95);
  for (const e of runs) {
    const far = e.t / 0.042, x = px(e.x + (e.d === 'h' ? far * e.k : 0)), y = py(e.y + (e.d === 'v' ? far * e.k : 0)), L = Math.min(far, 4.5) * cell, a = e.d === 'h' ? (e.k > 0 ? 0 : Math.PI) : (e.k * Math.PI) / 2;
    g.save(); g.translate(x, y); g.rotate(a); const q = g.createLinearGradient(0, 0, -L, 0); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(0.4, 'rgba(255,240,170,.6)'); q.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, -cell * 0.22); g.lineTo(-L, -cell * 0.36); g.lineTo(-L, cell * 0.36); g.lineTo(0, cell * 0.22); g.fill();
    if (e.d === 'h' && e.k < 0) g.scale(1, -1); g.scale(cell * 1.35, cell * 1.35); rocket(g, e.c, 0.8 + 0.3 * Math.sin(now * 55), e.d === 'h' ? 0 : a); g.restore();
    if (!calm && (e.puff = (e.puff || 0) + dt) > 0.028) { e.puff = 0; bits.push({ x, y, vx: (Math.random() - 0.5) * cell * 2, vy: (Math.random() - 0.5) * cell * 2, t: 0, l: 0.45, c: '#fff', r: cell * 0.13, k: 0, a: 0, soft: 1 }); }
  }
  bits = bits.filter((e) => (e.t += dt / e.l) < 1);
  for (const e of bits) { if (!e.soft) e.vy += 15 * cell * dt; e.x += e.vx * dt; e.y += e.vy * dt; const r = e.r * (e.soft ? 0.7 + e.t : 1.15 - e.t * 0.8); g.globalAlpha = 1 - e.t * e.t; g.fillStyle = e.c; if (e.k === 1) drawStar(g, e.x, e.y, r * 1.5); else if (e.k === 2) drawPaw(g, e.x, e.y, r * 2, e.c); else { g.beginPath(); g.arc(e.x, e.y, r, 0, 7); g.fill(); } }
  g.globalAlpha = 1;
  flies = flies.filter((e) => {
    e.t += dt / (e.punch ? 0.34 : 0.62);
    if (e.punch) { const t = Math.sin(Math.min(1, e.t) * Math.PI); put({ k: 'punch' }, px(e.x) + (1 - t) * cell * 2, py(e.y) + (1 - t) * cell * 2.4, 2); return e.t < 1; }
    if (e.t >= 1) { shown[e.key]--; tick(e.key); if (shown[e.key] === 0 && !G.won()) say('goal', 3); const d = $('g-' + e.key); if (d) { d.classList.remove('hit'); void d.offsetWidth; d.classList.add('hit'); } play.get(); return false; }
    const t = ease(e.t), u = 1 - t, mx = (e.x + e.a) / 2 + e.side * cell * 4, my = Math.max(e.y, e.b) + cell * 0.6; put(e.p, u * u * e.x + 2 * u * t * mx + t * t * e.a, u * u * e.y + 2 * u * t * my + t * t * e.b, 0.8 - t * 0.15); return true;
  });
};
let bestAt = -1, bestSet = null;
const best = () => { if (bestAt !== idle) { bestAt = idle; const q = G.groups().sort((a, b) => b.sp - a.sp || b.cells.length - a.cells.length)[0]; bestSet = new Set(q ? q.cells.map(([x, y]) => G.grid[y][x]) : []); } return bestSet; };

$('sky').innerHTML = sky();
const boot = (hot) => {
  let s = hot?.S; try { s = JSON.parse(localStorage.getItem(KEY)) || s; } catch { /* 初回 */ }
  if (s) S = { ...S, ...s, tools: { ...S.tools, ...s.tools } }; if (S.run && !S.run.g) S.run = null;
  setSound(S.sound); speaker(); $('coinface').append(icon({ k: 'coin' }));
  window.claude?.hot?.snapshot?.(() => ({ S })); home(); requestAnimationFrame(frame);
};
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
if (/^(localhost|127\.)/.test(location.hostname)) window.T = { get G() { return G; }, get busy() { return busy; }, get over() { return over; }, S: () => S, start, act, say, V: () => V, get pet() { return pet; }, at: (x, y) => [px(x), py(y)] };
