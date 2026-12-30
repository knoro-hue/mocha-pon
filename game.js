// 画面と進行。ルールは engine.js、絵は art.js
import { Game, giftFor } from './engine.js';
import { level, COUNT } from './levels.js';
import { IMG, COLOR, load, draw, sprite, resize, icon, sky, drawPaw } from './art.js';
import { play, music, setSound, wake } from './sound.js';

const $ = (id) => document.getElementById(id), KEY = 'mocha-pon-1', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const TOOLS = { punch: ['ねこパンチ', '1マスこわす', 120], lane: ['ダッシュ', '横1列を消す', 180], mix: ['まぜまぜ', '並びを混ぜる', 100] };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
let S = { stars: {}, coins: 200, tools: { punch: 2, lane: 2, mix: 2 }, sound: 2, gift: '', day: '', quest: {}, run: null };
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* 保存できない環境でも遊べる */ } };
const QUEST = [
  { k: 'cat', name: '猫を200匹消す', need: 200, tool: 'punch' },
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
  card.querySelectorAll('[data-i]').forEach((e) => e.prepend(icon(JSON.parse(e.dataset.i))));
  (card.querySelector('.big') || card.querySelector('button'))?.focus({ preventScroll: true });
};
const close = () => { veil.hidden = true; shut = null; last?.focus?.({ preventScroll: true }); };
veil.onclick = (e) => { if (e.target === veil && shut) shut(); };
const mark = (p) => `data-i='${JSON.stringify(p)}'`;
const goalPiece = (k) => (k[0] === 'c' && k.length === 2 ? { k: 'cat', c: +k[1] } : { k, hp: 1, n: 1 });
const goalName = (k) => (k[0] === 'c' && k.length === 2 ? COLOR[+k[1]].name : { box: '段ボール', mat: '布団', balloon: '風船', fish: 'おさかな' }[k]);
const starSvg = (n) => '<div class="stars">' + [0, 1, 2].map((i) => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5.2 10.8 11.8 1.6-8.6 8.2 2.1 11.8L20 29.7 9.5 35.4l2.1-11.8L3 15.400l11.800-1.600z" fill="${i < n ? '#ffc83a' : '#e5cfa8'}" stroke="${i < n ? '#c77f0a' : '#c9ad7e'}" stroke-width="2.500" stroke-linejoin="round"/></svg>`).join('') + '</div>';

// ---- 題名の画面 ----
const speaker = () => { const on = S.sound; const s = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" fill="currentColor"/>${on === 2 ? '<path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>' : on === 1 ? '<path d="M15.500 9a4.500 4.500 0 0 1 0 6"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`; for (const i of ['sound', 'sound2']) { $(i).innerHTML = s; $(i).setAttribute('aria-label', ['音なし', '効果音だけ', '音あり'][on]); } };
$('sound').onclick = $('sound2').onclick = () => { S.sound = (S.sound + 2) % 3; setSound(S.sound); speaker(); store(); if (!$('play').hidden) tip(['音なし', '効果音だけ', '音あり'][S.sound], 1100); };
const home = () => {
  roll(); $('home').hidden = false; $('play').hidden = $('fx').hidden = true; music('home');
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
$('about').onclick = () => open(`<h2>遊び方</h2><div class="how"><p>同じ毛色が2匹以上つながった所をタップ。目標を集めたらクリアです。</p><ul>
<li ${mark({ k: 'dash', d: 'h', c: 0 })}><span><b>ダッシュ猫</b>：5匹以上で登場。1列を走りぬける</span></li><li ${mark({ k: 'yarn', c: 2 })}><span><b>毛糸玉</b>：7匹以上。まわりをまとめて消す</span></li><li ${mark({ k: 'bell', c: 3 })}><span><b>大鈴</b>：9匹以上。同じ毛色をぜんぶ呼ぶ</span></li></ul><p>必殺どうしがとなり合うと、合体してもっと派手になります。</p>
<ul><li ${mark({ k: 'box', hp: 1 })}><span>となりで消すとこわれる。赤いひもは2回</span></li><li ${mark({ k: 'mat', n: 1 })}><span>その場所の猫を消すとはがれる。赤は2枚</span></li><li ${mark({ k: 'fish' })}><span>いちばん下まで落とす</span></li></ul>
<h3>出典</h3><p>猫の3Dモデル「もちゃ」：<a href="https://knoro-hue.github.io/shukkin-musou/" target="_blank" rel="noopener">出勤無双</a>。猫の歩き・走りの動き：Khronos glTF Sample Assets「<a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox" target="_blank" rel="noopener">Fox</a>」（動き tomkranis、変換 @AsoboStudio・@scurest、<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>）を猫に合わせて加工。BGM：omfgdude「Chill lofi inspired」（ループ編集 qubodup）、MintoDog「Joyfully」（CC0）。</p></div>`, close);
const brief = (n) => {
  const lv = level(n), go = () => { close(); start(n); };
  open(`<h2>ステージ ${n}</h2>${lv.hard ? '<p>むずかしい</p>' : ''}${starSvg(S.stars[n] || 0)}<div class="want">${Object.entries(lv.goals).map(([k, v]) => `<span ${mark(goalPiece(k))}>${v}</span>`).join('')}</div><p>${lv.moves}手以内に集めよう</p>${S.run ? '<p>途中のステージは消えます。</p>' : ''}<button class="big pop" id="ok">スタート</button>`, close);
  $('ok').onclick = () => { play.tap(); go(); };
};

// ---- 盤 ----
const fx = $('fx'), g = fx.getContext('2d'), board = $('board');
let G = null, V = new Map(), busy = false, over = false, now = 0, cell = 40, ox = 0, oy = 0, dpr = 1, shown = {}, line = [], bits = [], runs = [], flies = [], rings = [], glow = [], hint = new Map(), mats = [], tool = null, shake = 0, cat = { p: 'sit', t: 0, until: 0 }, idle = 0, cur = null, floor = null, token = 0;
const see = (p, x, y, o = {}) => { const v = { p, x, y, vy: 0, s: 1, sq: 0, wait: 0, ty: y, ...o }; V.set(p, v); return v; };
const px = (x) => ox + (x + 0.5) * cell, py = (y) => oy + (y + 0.5) * cell;
const fit = () => {
  if (!G || $('play').hidden) return;
  const b = board.getBoundingClientRect(); dpr = Math.min(3, devicePixelRatio || 1);
  fx.width = innerWidth * dpr; fx.height = innerHeight * dpr;
  const seat = Math.min(92, b.height * 0.17);
  cell = Math.floor(Math.min((b.width - 14) / G.w, (b.height - seat - 14) / G.h, 60));
  ox = Math.round(b.left + (b.width - cell * G.w) / 2); oy = Math.round(b.top + seat + (b.height - seat - cell * G.h) / 2);
  resize(cell * dpr); floor = null;
};
addEventListener('resize', fit);
const under = () => { // 盤の下じき。1度だけ描いて使い回す
  floor = document.createElement('canvas'); floor.width = fx.width; floor.height = fx.height; const c = floor.getContext('2d'); c.scale(dpr, dpr);
  const all = (grow, dy, col) => { c.fillStyle = col; for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) if (!G.hole[y][x]) { c.beginPath(); c.roundRect(ox + x * cell - grow, oy + y * cell - grow + dy, cell + grow * 2, cell + grow * 2, 10); c.fill(); } };
  all(9, 7, '#173c50'); all(8, 0, '#fff6e4'); all(3, 0, '#2c6580');
  for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) if (!G.hole[y][x] && (x + y) % 2) { c.fillStyle = '#34728e'; c.fillRect(ox + x * cell, oy + y * cell, cell, cell); }
};
const hud = () => {
  $('mvn').textContent = G.moves; $('mv').classList.toggle('low', G.moves <= 5);
  $('tools').innerHTML = ''; for (const k in TOOLS) { const b = document.createElement('button'), n = S.tools[k]; b.className = 'tool' + (tool === k ? ' on' : ''); b.append(icon({ k }), TOOLS[k][0]); b.setAttribute('aria-label', `${TOOLS[k][0]}：${TOOLS[k][1]}。${n ? `のこり${n}` : `${TOOLS[k][2]}コイン`}`); const i = document.createElement('i'); i.textContent = n || `${TOOLS[k][2]}枚`; if (!n) i.className = 'buy'; b.append(i); b.onclick = () => use(k); $('tools').append(b); }
};
const goals = () => { $('goals').innerHTML = ''; for (const k in shown) { const d = document.createElement('div'); d.className = 'goal pop'; d.id = 'g-' + k; d.title = goalName(k); const t = document.createElement('span'); d.append(icon(goalPiece(k)), t); $('goals').append(d); tick(k); } };
const tick = (k) => { const d = $('g-' + k); if (!d) return; d.lastChild.textContent = shown[k] > 0 ? shown[k] : 'OK'; d.classList.toggle('done', shown[k] <= 0); };
let tipT = 0;
const tip = (s, ms = 0) => { $('tip').textContent = s; $('tip').hidden = !s; clearTimeout(tipT); if (ms) tipT = setTimeout(() => ($('tip').hidden = true), ms); };
const LESSON = { 1: '同じ毛色が2匹以上つながった所をタップ！', 2: '5匹以上まとめると「ダッシュ猫」が登場', 3: '7匹以上で「毛糸玉」、9匹以上で「大鈴」', 4: '段ボールは、となりの猫を消すとこわれるよ', 6: '必殺どうしをとなり合わせてタップすると合体！', 7: '布団は、その場所の猫を消すとはがれるよ', 11: 'おさかなは、いちばん下まで落とそう', 12: '風船は、となりの猫を消すと割れるよ' };
const start = (n, saved) => {
  token++; wake(); const lv = level(n);
  try { G = saved ? Game.load(lv, saved.g) : new Game(lv, (Math.random() * 2 ** 32) >>> 0); } catch { G = new Game(lv, Date.now() >>> 0); }
  V = new Map(); line = []; bits = []; runs = []; flies = []; rings = []; glow = []; tool = null; busy = over = false; cur = null; idle = now;
  shown = { ...G.goals }; mats = G.mat.map((r) => [...r]);
  G.grid.forEach((r, y) => r.forEach((p, x) => { if (p) see(p, x, saved ? y : y - G.h - 2 - (G.h - y) * 0.25, { ty: y, wait: saved ? 0 : x * 0.025 }); }));
  $('home').hidden = true; $('play').hidden = fx.hidden = false; $('lvname').textContent = `ステージ ${n}`; music('result');
  goals(); hud(); fit(); hints(); mood('sit', 0); tip(LESSON[n] && !S.stars[n] ? LESSON[n] : '');
  S.run = { n, g: G.save() }; store(); if (saved) check();
};
const hints = () => { hint = new Map(); for (const q of G.groups()) { const f = !q.sp && giftFor(q.cells.length); if (f) for (const [x, y] of q.cells) hint.set(G.grid[y][x], f); } };
const mood = (p, s) => { cat = { p, t: now, until: s ? now + s : 0 }; };
const wait = (ms) => new Promise((r) => line.push({ at: now + ms / 1000, f: r }));
const puff = (x, y, c, n = 7) => { if (calm) n = 2; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * 5; bits.push({ x: px(x), y: py(y), vx: Math.cos(a) * v * cell, vy: Math.sin(a) * v * cell - cell * 2, t: 0, l: 0.45 + Math.random() * 0.25, c, r: (0.07 + Math.random() * 0.09) * cell, paw: i % 4 === 0 }); } };
// できごとを、時刻どおりに画面へ出す
const show = (ev) => {
  let end = 0, pops = 0;
  for (const e of ev) {
    end = Math.max(end, e.t);
    line.push({ at: now + e.t / 1000, f: () => {
      const v = e.p && V.get(e.p);
      switch (e.e) {
        case 'pop': if (v) { if (e.to) Object.assign(v, { go: e.to, gt: 0 }); else { V.delete(e.p); puff(v.x, v.y, e.p.k === 'balloon' ? '#ff9fc6' : COLOR[e.p.c].hi); } } play.pop(pops++); break;
        case 'make': see(e.p, e.x, e.y, { s: 0.1, grow: 1 }); play.make(); rings.push({ x: e.x, y: e.y, t: 0, l: 0.4, R: 1.4, c: '#fff' }); mood('cheer', 1.1); break;
        case 'merge': if (v) Object.assign(v, { go: e.to, gt: 0 }); break;
        case 'turn': V.delete(e.old); see(e.p, e.x, e.y, { s: 0.3, grow: 1 }); play.pop(pops++); puff(e.x, e.y, '#fff', 3); break;
        case 'use': V.delete(e.p); count('sp'); mood('cheer', 1.6); break;
        case 'combo': count('sp'); shake = 0.35; mood('cheer', 2.2); rings.push({ x: e.x, y: e.y, t: 0, l: 0.5, R: 3, c: '#ffe27a' }); break;
        case 'run': for (const k of [-1, 1]) runs.push({ d: e.d, k, x: e.x, y: e.y, c: e.c, t: 0 }); play.run(); break;
        case 'boom': rings.push({ x: e.x, y: e.y, t: 0, l: 0.45, R: e.R + 0.9, c: '#fff1c4', fill: 1 }); puff(e.x, e.y, '#fff', 14); shake = 0.3; play.boom(); break;
        case 'nova': rings.push({ x: e.x, y: e.y, t: 0, l: 0.9, R: 12, c: '#fff1c4', fill: 1 }); shake = 0.6; play.boom(); play.ring(); break;
        case 'ring': see({ k: 'bell', c: e.c, tmp: 1 }, e.x, e.y, { life: 0.7 + e.cells.length * 0.034, ring: 1 }); e.cells.forEach(([x, y], n) => glow.push({ x: e.x, y: e.y, a: x, b: y, t: -0.1 - n * 0.034, c: COLOR[e.c].hi })); play.ring(); break;
        case 'box': puff(e.x, e.y, '#d99b58', 8); play.box(); if (e.hp <= 0) V.delete(e.p); else if (v) v.sq = 1; break;
        case 'mat': mats[e.y][e.x] = e.n; puff(e.x, e.y, '#fff6e4', 6); break;
        case 'catch': if (v) V.delete(e.p); play.ring(); mood('cheer', 1.6); break;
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
    for (const f of fall) { const v = V.get(f.p) || see(f.p, f.x, f.from); v.ty = f.to; v.x = f.x; far = Math.max(far, f.to - f.from); }
    if (fall.length) { while (!flat()) { await wait(16); if (id !== token) return; } play.land(); }
    if (!ev.length) break;
    await wait(show(ev) + 120); if (id !== token) return;
  }
};
const turn = async (ev, extra = 60) => {
  const id = token; busy = true; idle = now; hint = new Map(); hud(); S.run = { n: G.lv.n, g: null };
  await wait(show(ev) + extra); if (id !== token) return;
  await drop(id); if (id !== token) return;
  S.run = { n: G.lv.n, g: G.save() }; store(); await check(id);
};
const check = async (id = token) => {
  if (G.won()) return finish(id);
  if (G.moves <= 0) { over = true; await wait(500); if (id === token) failed(); return; }
  if (!G.anyMove()) { tip('そろう所がないので混ぜるよ', 1500); await wait(500); if (id !== token) return; G.shuffle(); remix(); await wait(420); }
  if (id !== token) return; S.run = { n: G.lv.n, g: G.save() }; hints(); busy = false; hud();
};
const remix = () => { G.grid.forEach((r, y) => r.forEach((p, x) => { const v = p && V.get(p); if (v && (v.x !== x || v.y !== y)) Object.assign(v, { mx: v.x, my: v.y, x, y, ty: y, mt: 0 }); })); play.run(); };
const finish = async (id) => {
  over = busy = true; const n = G.lv.n, left = G.moves, st = left / G.lv.moves >= 0.3 ? 3 : left / G.lv.moves >= 0.1 ? 2 : 1, first = !S.stars[n], pay = (first ? 30 : 10) + left * 2;
  S.stars[n] = Math.max(S.stars[n] || 0, st); S.coins += pay; S.run = null; count('win'); store(); // 演出の途中で閉じても結果は残る
  tip(''); play.win(); mood('cheer', 9); await wait(500); if (id !== token) return;
  const ev = G.finale(); if (ev.length) { G.moves = 0; $('mvn').textContent = 0; await wait(show(ev) + 200); if (id !== token) return; await drop(id); if (id !== token) return; }
  await wait(450); if (id !== token) return; store();
  open(`<img class="hero" src="img/big-${['mocha', 'tora', 'blue', 'kuro', 'shiro'][n % 5]}.webp" alt=""><h2>クリア！</h2>${starSvg(st)}<p>コイン +${pay}</p><button class="big pop" id="ok">${n < COUNT ? 'つぎへ' : 'もどる'}</button><button class="sub" id="again">もう一度</button><button class="sub" id="top">題名へ</button>`);
  $('ok').onclick = () => { close(); home(); if (n < COUNT) brief(n + 1); }; $('again').onclick = () => { close(); start(n); }; $('top').onclick = () => { close(); home(); };
};
const failed = () => {
  const n = G.lv.n, can = S.coins >= 150; play.lose(); mood('sleep', 0);
  open(`<img class="hero" src="img/big-shiro.webp" alt=""><h2>あと少し！</h2><div class="want">${Object.entries(G.goals).filter(([, v]) => v > 0).map(([k, v]) => `<span ${mark(goalPiece(k))}>${v}</span>`).join('')}</div><button class="big pop" id="ok">${can ? '5手ふやす<small>コイン150枚</small>' : 'もう一度'}</button>${can ? '<button class="sub" id="again">もう一度</button>' : ''}<button class="sub" id="top">題名へ</button><p>コイン ${S.coins}枚</p>`);
  const again = () => { close(); start(n); };
  $('ok').onclick = can ? () => { S.coins -= 150; G.moves += 5; over = false; close(); mood('cheer', 1.2); idle = now; check(); store(); } : again;
  if (can) $('again').onclick = again; $('top').onclick = () => { S.run = null; store(); close(); home(); };
};
const use = (k) => {
  if (busy || over) return; wake(); play.tap();
  if (tool === k) { tool = null; tip(''); return hud(); }
  if (!S.tools[k]) { if (S.coins < TOOLS[k][2]) return tip(`コインが足りません（${S.coins}枚）`, 1600); S.coins -= TOOLS[k][2]; S.tools[k]++; store(); tip(`${TOOLS[k][0]}を買いました（のこり${S.coins}枚）`, 1600); return hud(); }
  if (k === 'mix') { S.tools.mix--; G.shuffle(); busy = true; hint = new Map(); remix(); hud(); wait(420).then(() => check()).then(store); return; }
  tool = k; tip(k === 'punch' ? 'こわすマスをタップ' : '走らせる列をタップ'); hud();
};
const act = (x, y) => {
  if (busy || over || !G.ok(x, y)) return; idle = now;
  if (tool) { const k = tool, ev = G.tool(k, x, y); if (!ev) return play.no(); tool = null; S.tools[k]--; tip(''); mood('swipe', 0.8); if (k === 'punch') { flies.push({ punch: 1, x, y, t: 0 }); } return turn(ev); }
  const p = G.at(x, y), ev = G.tap(x, y);
  if (!ev) { const v = p && V.get(p); if (v) v.no = 0.3; return play.no(); }
  tip(''); $('tip').hidden = true; try { navigator.vibrate?.(8); } catch { /* 非対応 */ }
  turn(ev);
};
board.addEventListener('pointerdown', (e) => { e.preventDefault(); wake(); cur = null; if (G) act(Math.floor((e.clientX - ox) / cell), Math.floor((e.clientY - oy) / cell)); });
board.addEventListener('keydown', (e) => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { e.preventDefault(); cur = cur ? [Math.max(0, Math.min(G.w - 1, cur[0] + m[0])), Math.max(0, Math.min(G.h - 1, cur[1] + m[1]))] : [G.w >> 1, G.h >> 1]; } else if ((e.key === 'Enter' || e.key === ' ') && cur) { e.preventDefault(); wake(); act(...cur); } });
$('back').onclick = () => { if (over) return; token++; if (busy && S.run && !S.run.g) { while (G.settle().ev.length); S.run.g = G.save(); if (G.won() || G.moves <= 0) S.run = G.won() ? { n: G.lv.n, g: S.run.g } : null; } store(); home(); };
document.addEventListener('pointerdown', wake, true);

// ---- 毎コマ ----
const put = (p, x, y, s = 1, sy = 1, shutEye) => { const c = sprite(p, shutEye), w = (c.width / dpr) * s, h = (c.height / dpr) * s * sy; g.drawImage(c, x - w / 2, y - h / 2 + (1 - sy) * cell * 0.45, w, h); };
let prev = 0;
const frame = (ms) => {
  requestAnimationFrame(frame);
  const dt = Math.min(0.034, (ms - prev) / 1000 || 0); prev = ms;
  if (!G || $('play').hidden || !IMG.face) return;
  now += dt;
  for (let i = 0; i < line.length; ) if (line[i].at <= now) line.splice(i, 1)[0].f(); else i++;
  if (!floor) under();
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, fx.width, fx.height);
  shake = Math.max(0, shake - dt); const q = calm ? 0 : shake * 12; g.setTransform(dpr, 0, 0, dpr, Math.sin(now * 70) * q * dpr, Math.cos(now * 83) * q * dpr);
  // もちゃ。盤のうしろから見ている
  if (cat.until && now > cat.until) cat = { p: 'sit', t: now, until: 0 };
  if (cat.p === 'sit' && now - idle > 25) cat = { p: 'sleep', t: now, until: 0 }; else if (cat.p === 'sleep' && now - idle < 1 && !over) cat = { p: 'sit', t: now, until: 0 };
  { const [row, n, fps] = { sit: [0, 16, 5], cheer: [1, 10, 17], swipe: [2, 8, 30], sleep: [3, 10, 3] }[cat.p], f = Math.floor((now - cat.t) * (calm ? 1 : fps)), k = cat.p === 'sit' || cat.p === 'sleep' ? Math.abs(((f + n - 1) % (2 * n - 2)) - (n - 1)) : f % n, h = Math.min(136, cell * 3.1), hop = cat.p === 'cheer' && !calm ? Math.abs(Math.sin((now - cat.t) * 9)) * 7 : 0;
    let top = 0; const mx = G.w * 0.76; while (top < G.h - 1 && G.hole[top][Math.floor(mx)]) top++;
    g.drawImage(IMG.act, k * 250, row * 250, 250, 250, ox + mx * cell - h / 2, oy + top * cell - h * (cat.p === 'sleep' ? 0.93 : 0.87) - hop - 4, h, h); }
  g.drawImage(floor, 0, 0, fx.width / dpr, fx.height / dpr);
  const list = [], hard = now - idle > 7 && !busy && !over ? best() : null;
  for (const v of V.values()) {
    if (v.life !== undefined && (v.life -= dt) < 0) { V.delete(v.p); continue; }
    if (v.go) { v.gt += dt / 0.16; if (v.gt >= 1) { V.delete(v.p); continue; } }
    if (v.grow) { v.s += (1 - v.s) * Math.min(1, dt * 16); if (v.s > 0.99) v.s = v.grow = 1; }
    if (v.wait > 0) v.wait = Math.max(0, v.wait - dt);
    else if (v.y < v.ty) { v.vy = Math.min(26, v.vy + 75 * dt); v.y += v.vy * dt; if (v.y >= v.ty) { v.y = v.ty; v.sq = Math.min(1, v.vy / 16); v.vy = 0; } }
    if (v.sq > 0) v.sq = Math.max(0, v.sq - dt * 5);
    if (v.no > 0) v.no -= dt; if (v.mt !== undefined && (v.mt += dt / 0.35) >= 1) v.mt = undefined;
    list.push(v);
  }
  list.sort((a, b) => a.y - b.y || a.x - b.x);
  g.save(); g.beginPath(); for (let x = 0; x < G.w; x++) { let y = 0; while (y < G.h && G.hole[y][x]) y++; g.rect(ox + x * cell - 1, oy + y * cell - cell * 0.13, cell + 2, (G.h - y) * cell + cell * 0.2); } g.clip();
  const blink = Math.floor(now * 1.3);
  for (const v of list) {
    let x = px(v.x), y = py(v.y), s = v.s;
    if (v.go) { const t = v.gt * v.gt; x += (px(v.go[0]) - x) * t; y += (py(v.go[1]) - y) * t; s *= 1 - t * 0.5; }
    if (v.mt !== undefined) { const t = 1 - (1 - v.mt) ** 2; x = px(v.mx + (v.x - v.mx) * t); y = py(v.my + (v.y - v.my) * t); }
    if (v.no > 0) x += Math.sin(v.no * 60) * cell * 0.07;
    if (hard?.has(v.p) && !calm) s *= 1 + 0.05 * Math.sin(now * 7);
    const sq = v.sq > 0 ? 1 - Math.sin(v.sq * Math.PI) * 0.13 : 1, k = v.p.k;
    if (k !== 'cat' && k !== 'box' && !calm) { if (k === 'balloon') y += Math.sin(now * 2 + v.x) * cell * 0.03; else if (k !== 'fish') s *= 1 + 0.025 * Math.sin(now * 5 + v.x); }
    if (v.ring) { g.save(); g.translate(x, y); g.rotate(Math.sin(now * 32) * 0.3); g.translate(-x, -y); put(v.p, x, y, 1.25); g.restore(); continue; }
    put(v.p, x, y, s, sq, k === 'cat' && (v.no > 0 || (blink + Math.round(v.x * 7 + v.ty * 3)) % 13 === 0 || v.go));
    const h = hint.get(v.p); if (h && !v.go) { const u = cell * 0.4; g.fillStyle = '#fff'; g.beginPath(); g.arc(x + cell * 0.3, y + cell * 0.25, u * 0.56, 0, 7); g.fill(); const c = sprite({ k: h, c: v.p.c, d: 'h' }); g.drawImage(c, x + cell * 0.3 - u * 0.58, y + cell * 0.25 - u * 0.58, u * 1.16, u * 1.16); }
  }
  g.restore();
  mats.forEach((r, y) => r.forEach((n, x) => { if (n) put({ k: 'mat', n }, px(x), py(y)); }));
  if (cur) { g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.roundRect(ox + cur[0] * cell, oy + cur[1] * cell, cell, cell, 9); g.stroke(); }
  // 光・輪・走る猫・毛・飛ぶ目標
  glow = glow.filter((e) => (e.t += dt * 3.4) < 1.6); g.lineCap = 'round';
  for (const e of glow) if (e.t > 0) { const t = Math.min(1, e.t); g.globalAlpha = Math.max(0, 1 - Math.max(0, e.t - 0.8) / 0.8); g.strokeStyle = e.c; g.lineWidth = cell * 0.13; g.beginPath(); g.moveTo(px(e.x), py(e.y)); g.lineTo(px(e.x + (e.a - e.x) * t), py(e.y + (e.b - e.y) * t)); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = cell * 0.05; g.stroke(); }
  rings = rings.filter((e) => (e.t += dt / e.l) < 1);
  for (const e of rings) { const t = 1 - (1 - e.t) ** 3; g.globalAlpha = 1 - e.t; if (e.fill) { g.fillStyle = e.c; g.globalAlpha *= 0.45; g.beginPath(); g.arc(px(e.x), py(e.y), t * e.R * cell, 0, 7); g.fill(); g.globalAlpha = 1 - e.t; } g.strokeStyle = e.c; g.lineWidth = cell * 0.22 * (1 - e.t); g.beginPath(); g.arc(px(e.x), py(e.y), t * e.R * cell, 0, 7); g.stroke(); }
  g.globalAlpha = 1;
  runs = runs.filter((e) => (e.t += dt) < 0.75);
  for (const e of runs) { const far = e.t / 0.042, f = Math.floor(e.t * 26) % 8, h = cell * 1.7, x = px(e.x + (e.d === 'h' ? far * e.k : 0)), y = py(e.y + (e.d === 'v' ? far * e.k : 0)), L = Math.min(far, 3.4) * cell;
    const q = e.d === 'h' ? g.createLinearGradient(x, 0, x - L * e.k, 0) : g.createLinearGradient(0, y, 0, y - L * e.k); q.addColorStop(0, 'rgba(255,255,255,.85)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q;
    if (e.d === 'h') g.fillRect(e.k > 0 ? x - L : x, y - cell * 0.32, L, cell * 0.64); else g.fillRect(x - cell * 0.32, e.k > 0 ? y - L : y, cell * 0.64, L);
    if (e.d === 'h') { const w = (h * 205) / 128; g.save(); g.translate(x, y); g.scale(-e.k, 1); g.drawImage(IMG.side, f * 205, e.c * 128, 205, 128, -w / 2, -h * 0.55, w, h); g.restore(); }
    else { const H = cell * 2.1, w = (H * 102) / 164; g.drawImage(e.k > 0 ? IMG.down : IMG.up, f * 102, e.c * 164, 102, 164, x - w / 2, y - H / 2, w, H); } }
  bits = bits.filter((e) => (e.t += dt / e.l) < 1);
  for (const e of bits) { e.vy += 18 * cell * dt; e.x += e.vx * dt; e.y += e.vy * dt; g.globalAlpha = 1 - e.t * e.t; if (e.paw) drawPaw(g, e.x, e.y, e.r * 2.2, '#fff'); else { g.fillStyle = e.c; g.beginPath(); g.ellipse(e.x, e.y, e.r, e.r * 0.6, e.t * 5, 0, 7); g.fill(); } }
  g.globalAlpha = 1;
  flies = flies.filter((e) => {
    e.t += dt / (e.punch ? 0.3 : 0.5);
    if (e.punch) { const t = Math.sin(Math.min(1, e.t) * Math.PI); put({ k: 'punch' }, px(e.x) + (1 - t) * cell * 2, py(e.y) + (1 - t) * cell * 2.4, 2); return e.t < 1; }
    if (e.t >= 1) { shown[e.key]--; tick(e.key); const d = $('g-' + e.key); if (d) { d.classList.remove('hit'); void d.offsetWidth; d.classList.add('hit'); } play.get(); return false; }
    const t = e.t * e.t * (3 - 2 * e.t), u = 1 - t, mx = (e.x + e.a) / 2 + e.side * cell * 5, my = Math.max(e.y, e.b) + cell * 0.5; put(e.p, u * u * e.x + 2 * u * t * mx + t * t * e.a, u * u * e.y + 2 * u * t * my + t * t * e.b, 0.85 - t * 0.2); return true;
  });
};
let bestAt = -1, bestSet = null;
const best = () => { if (bestAt !== idle) { bestAt = idle; const q = G.groups().sort((a, b) => b.sp - a.sp || b.cells.length - a.cells.length)[0]; bestSet = new Set(q ? q.cells.map(([x, y]) => G.grid[y][x]) : []); } return bestSet; };

$('sky').innerHTML = sky();
const boot = (hot) => {
  let s = hot?.S; try { s = JSON.parse(localStorage.getItem(KEY)) || s; } catch { /* 初回 */ }
  if (s) S = { ...S, ...s, tools: { ...S.tools, ...s.tools } }; if (S.run && !S.run.g) S.run = null;
  setSound(S.sound); speaker(); $('coinface').innerHTML = '<svg viewBox="-1 -1 2 2" width="22" height="22" fill="#a66407"><ellipse cy=".25" rx=".5" ry=".4"/><circle cx="-.58" cy="-.15" r=".18"/><circle cx="-.2" cy="-.5" r=".19"/><circle cx=".2" cy="-.5" r=".19"/><circle cx=".58" cy="-.15" r=".18"/></svg>';
  window.claude?.hot?.snapshot?.(() => ({ S })); home(); requestAnimationFrame(frame);
};
$('go').textContent = 'よみこみ中'; $('go').disabled = true;
load().then(() => { $('go').disabled = false; if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {}); }).catch(() => { $('go').textContent = '絵を読みこめませんでした'; });
if (/^(localhost|127\.)/.test(location.hostname)) window.T = { get G() { return G; }, get busy() { return busy; }, get over() { return over; }, S: () => S, start, act, at: (x, y) => [px(x), py(y)] };
