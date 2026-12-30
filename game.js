// 画面と進行。ルールは engine.js、絵は art.js
import { Game, giftFor } from './engine.js';
import { level, COUNT } from './levels.js';
import { COLOR, INK, RAINBOW, Pet, sprite, resize, icon, portrait, coatOf, sky, drawPaw, drawStar, rocket } from './art.js';
import { play, music, setSound, wake, voice, lips, hush } from './sound.js';
import { VOICE } from './voice.js';
import { WEAR, SLOT } from './wear.js';
import { KEY, TESTKEY, OLD, read, write, pack, unpack, cloud, push } from './save.js';
import { Room, PALS, WALL, FLOOR, GOODS, thumb } from './room.js';

const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const TOOLS = { punch: ['パンチ', '1マスこわす', 120], lane: ['ロケット', '横1列を消す', 180], mix: ['まぜまぜ', '並びを混ぜる', 100] };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const EMPTY = () => ({ stars: {}, coins: 200, tools: { punch: 2, lane: 2, mix: 2 }, sound: 2, gift: '', day: '', quest: {}, run: null,
  own: [], wear: {}, pals: ['tora'], team: ['tora'], walls: ['cream'], floors: ['wood'], goods: ['window', 'ball'], town: null, box: {}, room: { wall: 'cream', floor: 'wood', items: { window: [0.24, 0.42], ball: [0.66, 0.92] } } });
let S = EMPTY(), TEST = false, onCloud = false;
const INF = 9999999, money = () => (TEST ? '∞' : S.coins);
// 古い版や一部だけのデータでも、足りない所を補って読む
const fill = (s) => { const e = EMPTY(); return s ? { ...e, ...s, tools: { ...e.tools, ...s.tools }, room: { ...e.room, ...s.room }, run: s.run?.g ? s.run : null } : e; };
const store = () => { S.at = Date.now(); if (TEST) S.coins = INF; const ok = write(TEST ? TESTKEY : KEY, S); if (!TEST) push(S); return ok; };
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
  card.querySelectorAll('[data-pet]').forEach((e) => { const [c, m] = e.dataset.pet.split(' '); e.append(portrait(c, m, S.wear[c])); });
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
// 主画面は街。3D が使えない端末だけ、題名の画面を使う
let no3d = false;
const home = () => { if (no3d) title(); else goTown(); };
const title = () => {
  roll(); dress(); $('room').hidden = $('town').hidden = true; $('home').hidden = false; $('play').hidden = $('fx').hidden = $('bed').hidden = true; hush(); fitCast(); music('home');
  $('coins').textContent = money();
  const n = next();
  $('go').innerHTML = S.run ? `つづきから<small>パズル ステージ${S.run.n}</small>` : `パズル<small>ステージ ${n}</small>`; $('gotown').innerHTML = `まちづくり<small>コイン ${S.coins}枚</small>`;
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
$('about').onclick = () => open(`<h2>遊び方</h2><div class="how"><p>同じ色が3個以上つながった所をタップ。目標を集めたらクリアです。</p><ul>
<li ${mark({ k: 'dash', d: 'h', c: 0 })}><span><b>ロケット</b>：5個以上で登場。1列を消して飛ぶ</span></li><li ${mark({ k: 'yarn', c: 2 })}><span><b>爆弾</b>：7個以上。まわりをまとめて消す</span></li><li ${mark({ k: 'bell', c: 3 })}><span><b>にじ玉</b>：9個以上。同じ色をぜんぶ消す</span></li></ul><p>ブロックの絵がロケットなどに変わったら、押すとそれができる合図です。</p><p>必殺どうしがとなり合うと、合体してもっと派手になります。</p>
<ul><li ${mark({ k: 'box', hp: 1 })}><span>となりで消すとこわれる。リボンつきは2回</span></li><li ${mark({ k: 'mat', n: 1 })}><span>その場所のブロックを消すとはがれる。桃色は2枚</span></li><li ${mark({ k: 'fish' })}><span>いちばん下まで落とす</span></li></ul>
<h3>セーブ</h3><p>メニューの「セーブ・引き継ぎ」で、別のブラウザや端末へ続きを移せます。</p><h3>まちづくり</h3><p>最初の画面が町です。パズルで稼いだコインで、お店や家、木や道を置けます。右上の矢印で町を回せます。置くほど「にぎわい」が増えて、まちレベルが上がり、作れる物が増えます。お店は1日1回、売上をくれます。まちレベルと部屋の友達が多いほど、パズルのコインも増えます。</p><p>「おへや」では服・友達・家具を買えます。友達は、町におうちを建てると呼べる数が増えます。</p><h3>出典</h3><p>猫「もちゃ」の元の姿：<a href="https://knoro-hue.github.io/shukkin-musou/" target="_blank" rel="noopener">出勤無双</a>。3D表示：three.js（MIT License）。BGM：omfgdude「Chill lofi inspired」（ループ編集 qubodup）、MintoDog「Joyfully」（CC0）。</p></div>`, close);
const brief = (n) => {
  const lv = level(n), go = () => { close(); start(n); };
  open(`<h2>ステージ ${n}</h2>${lv.hard ? '<p>むずかしい</p>' : ''}${starSvg(S.stars[n] || 0)}<div class="want">${Object.entries(lv.goals).map(([k, v]) => `<span ${mark(goalPiece(k))}>${v}</span>`).join('')}</div><p>${lv.moves}手以内に集めよう</p>${S.run ? '<p>途中のステージは消えます。</p>' : ''}<button class="big pop" id="ok">スタート</button>`, close);
  $('ok').onclick = () => { play.tap(); go(); };
};

// ---- もちゃの実況 ----
const pet = new Pet('mocha'), crew = {}, pals = [];
const dress = () => { pet.wear = S.wear.mocha; pals.length = 0; S.team.forEach((c, i) => { crew[c] ??= new Pet(c, i + 1); crew[c].wear = S.wear[c]; pals.push({ p: crew[c] }); }); };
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
let G = null, V = new Map(), busy = false, over = false, now = 0, cell = 40, ox = 0, oy = 0, dpr = 1, shown = {}, line = [], bits = [], runs = [], flies = [], rings = [], glow = [], mats = [], tool = null, shake = 0, flash = null, dim = 0, dimTo = 0, slow = 0, words = [], booms = [], idle = 0, cur = null, token = 0, nag = 0;
const see = (p, x, y, o = {}) => { const v = { p, x, y, vy: 0, s: 1, sv: 0, amp: 0, lt: 9, wait: 0, ty: y, ...o }; V.set(p, v); return v; };
const px = (x) => ox + (x + 0.5) * cell, py = (y) => oy + (y + 0.5) * cell;
let innerWidth0 = innerWidth, innerHeight0 = innerHeight;
const fit = () => {
  fitCast(); if (!G || $('play').hidden) return;
  const b = board.getBoundingClientRect(), z = fx.getBoundingClientRect(); innerWidth0 = innerWidth; innerHeight0 = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
  fx.width = innerWidth * dpr; fx.height = innerHeight * dpr; fx.style.width = innerWidth + 'px'; fx.style.height = innerHeight + 'px';
  cell = Math.floor(Math.min((b.width - 14) / G.w, (b.height - 22) / G.h, 64));
  ox = Math.round(b.left - z.left + (b.width - cell * G.w) / 2); oy = Math.round(b.top - z.top + (b.height - cell * G.h) / 2);
  resize(cell * dpr); under();
};
addEventListener('resize', fit);
// 文字の読みこみなどで配置が変わったら測り直す。文字入力の後に画面がずれたままになるのも戻す
new ResizeObserver(() => fit()).observe(board); document.fonts?.ready.then(() => fit());
const level0 = () => { if (!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '')) { scrollTo(0, 0); fit(); } }; addEventListener('focusout', () => setTimeout(level0, 120)); visualViewport?.addEventListener('resize', () => setTimeout(level0, 60));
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
const LESSON = { 1: '同じ色が3個以上つながった所をタップ！', 2: '5個以上でロケットができるよ', 3: '7個で爆弾、9個でにじ玉！', 4: '段ボールは、となりを消すとこわれるよ', 6: '必殺どうしをくっつけてタップ！', 7: '布団は、その場所を消すとはがれるよ', 11: 'おさかなは、いちばん下まで落とそう', 12: '風船は、となりを消すと割れるよ' };
const start = (n, saved) => {
  token++; wake(); const lv = level(n);
  try { G = saved ? Game.load(lv, saved.g) : new Game(lv, (Math.random() * 2 ** 32) >>> 0); } catch { G = new Game(lv, Date.now() >>> 0); }
  V = new Map(); line = []; bits = []; runs = []; flies = []; rings = []; glow = []; words = []; booms = []; flash = null; dim = dimTo = slow = 0; tool = null; busy = over = false; cur = null; idle = now; shake = 0; nag = 0; lesson = ''; bubble = quiet = 0;
  shown = { ...G.goals }; mats = G.mat.map((r) => [...r]);
  G.grid.forEach((r, y) => r.forEach((p, x) => { if (p) see(p, x, saved ? y : y - G.h - 1, { ty: y, wait: saved ? 0 : x * 0.03 + (G.h - 1 - y) * 0.035 }); }));
  dress(); $('home').hidden = $('town').hidden = true; $('play').hidden = fx.hidden = bed.hidden = false; $('lvname').textContent = `ステージ ${n}`; music('result');
  goals(); hud(); fit(); hints(); mood('sit', 0); text(''); tip(LESSON[n] && !S.stars[n] ? LESSON[n] : ''); setTimeout(() => { if (!over && !busy) say('start', 1); }, 350);
  S.run = { n, g: G.save() }; store(); if (saved) check();
};
const hints = (off) => { for (const v of V.values()) v.was = v.h, v.h = null; if (!off) for (const q of G.groups()) { const f = !q.sp && giftFor(q.cells.length); if (f) for (const [x, y] of q.cells) V.get(G.grid[y][x]).h = f; } for (const v of V.values()) if (v.h && v.h !== v.was) v.sv += 2.2; };
const mood = (p, s) => { pet.set(p === 'sit' ? 'idle' : p === 'swipe' ? 'point' : p, s); if (p !== 'sleep') pet.kick(0.7); };
const wait = (ms) => new Promise((r) => line.push({ at: now + ms / 1000, f: r }));
const puff = (x, y, c, n = 7) => { if (calm) n = 2; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * 5; bits.push({ x: px(x), y: py(y), vx: Math.cos(a) * v * cell, vy: Math.sin(a) * v * cell - cell * 2, t: 0, l: 0.45 + Math.random() * 0.25, c, r: (0.06 + Math.random() * 0.08) * cell, k: i % 3, a: Math.random() * 6 }); } };
const word = (s, x, y, size, c, l = 0.95) => words.push({ s, x: Math.max(size * 1.4, Math.min(innerWidth - size * 1.4, px(x))), y: py(y), size, c, t: 0, l, r: (Math.random() - 0.5) * 0.2 });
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
        case 'merge': if (v) Object.assign(v, { go: e.to, gt: 0, slow: 1 }); dimTo = 1; break;
        case 'turn': V.delete(e.old); see(e.p, e.x, e.y, { s: 0.3 }); play.pop(pops++); puff(e.x, e.y, '#fff', 3); break;
        case 'charge': { const o = v || see(e.p, e.x, e.y); o.ch = 0; o.cl = e.len / 1000; o.go = undefined; dimTo = 1; play.charge(e.len / 1000); mood('wow', 0.8); break; }
        case 'use': V.delete(e.p); count('sp'); mood('cheer', 1.6); say({ dash: 'fly', yarn: 'boom', bell: 'beam' }[e.p.k], 2); break;
        case 'combo': count('sp'); shake = 0.5; mood('cheer', 2.6); say('combo', 4); dimTo = 1; flash = { t: 0, l: 0.35, c: '#fff' }; word('合体にゃー！', e.x, e.y - 1.2, 46, '#ffe066', 1.3); rings.push({ x: e.x, y: e.y, t: 0, l: 0.5, R: 3, c: '#ffe27a' }); break;
        case 'run': for (const k of [-1, 1]) runs.push({ d: e.d, k, x: e.x, y: e.y, c: e.c, t: 0, st: e.s / 1000 }); glowBand(e); shake = Math.max(shake, 0.22); if (!words.some((w) => w.s === 'びゅーん！' && w.t < 0.5)) word('びゅーん！', e.x, e.y - 0.9, 34, '#a8e4ff', 1.4); play.run(); break;
        case 'boom': booms.push({ x: e.x, y: e.y, R: e.R + 0.6, t: 0, l: 1.8 }); rings.push({ x: e.x, y: e.y, t: 0, l: 1.2, R: e.R + 2, c: '#fff' }); puff(e.x, e.y, '#ffb347', 14); puff(e.x, e.y, '#ffe066', 14); shake = 0.7; flash = { t: 0, l: 0.45, c: '#fff3c4' }; slow = 0.16; word('どっかーん！', e.x, e.y, e.R > 2 ? 60 : 46, '#ffb347', 1.7); play.boom(); break;
        case 'nova': rings.push({ x: e.x, y: e.y, t: 0, l: 1.6, R: 13, c: '#fff1c4', fill: 1 }); shake = 0.9; flash = { t: 0, l: 0.7, c: '#fff' }; word('ぜんぶ消えるにゃー！', G.w / 2 - 0.5, G.h / 2, 38, '#ffc2cb', 1.8); play.boom(); play.ring(); break;
        case 'ring': see({ k: 'bell', c: e.c, tmp: 1 }, e.x, e.y, { life: e.lead + 0.5 + e.cells.length * e.gap, ring: 1 }); e.cells.forEach(([x, y], n) => glow.push({ x: e.x, y: e.y, a: x, b: y, t: 1.05 - (e.lead + n * e.gap) * 3, c: RAINBOW[n % 6] })); play.ring(); flash = { t: 0, l: 0.4, c: '#fff' }; word('みーんな集まれ！', G.w / 2 - 0.5, e.y - 1.2, 34, '#d9c2ff', 1.5); break;
        case 'box': puff(e.x, e.y, '#d99b58', 8); play.box(); if (e.hp <= 0) { V.delete(e.p); say('box', 1); } else if (v) v.sv += 5; break;
        case 'mat': mats[e.y][e.x] = e.n; puff(e.x, e.y, '#fff6e4', 6); break;
        case 'catch': if (v) V.delete(e.p); play.ring(); mood('cheer', 1.6); say('fish', 4); break;
        case 'goal': if (e.key[0] === 'c' && e.key.length === 2) count('cat'); if (e.hit && $('g-' + e.key)) { const r = $('g-' + e.key).firstChild.getBoundingClientRect(); flies.push({ x: px(e.x), y: py(e.y), a: r.left + r.width / 2, b: r.top + r.height / 2, t: 0, key: e.key, p: goalPiece(e.key), side: Math.random() - 0.5 }); } break;
      }
    } });
  }
  return end;
};
const glowBand = (e) => bands.push({ d: e.d, x: e.x, y: e.y, t: 0, c: COLOR[e.c].hi });
let bands = [];
const flat = () => [...V.values()].every((v) => v.y === v.ty && !v.wait);
const drop = async (id) => { dimTo = 0; // 落下と補充。魚が取れたら、もう一度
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
  await wait(show(ev) + extra); dimTo = 0; if (id !== token) return;
  await drop(id); if (id !== token) return;
  S.run = { n: G.lv.n, g: G.save() }; store();
  if (!G.won()) { if (low === 5) { say('five', 4); mood('worry', 1.8); } else if (low === 1) { say('one', 4); mood('worry', 3); } }
  await check(id);
};
const check = async (id = token) => {
  if (G.won()) return finish(id);
  if (G.moves <= 0) { over = true; await wait(500); if (id === token) failed(); return; }
  if (!G.trio()) { busy = true; const had = G.anyMove(); await wait(250); if (id !== token) return; if (G.shuffle() || !had) { say('mix', 5); word('シャッフル！', G.w / 2 - 0.5, G.h / 2 - 0.5, 44, '#a8e4ff', 1.3); await wait(350); if (id !== token) return; fresh(); remix(); await wait(720); } }
  if (id !== token) return; S.run = { n: G.lv.n, g: G.save() }; hints(); busy = false; hud();
};
const fresh = () => G.grid.forEach((r, y) => r.forEach((p, x) => { if (p && !V.has(p)) see(p, x, y); })) || V.forEach((v, p) => { if (!G.grid.some((r) => r.includes(p))) V.delete(p); }); // シャッフルで入れかわったもの
const remix = () => { G.grid.forEach((r, y) => r.forEach((p, x) => { const v = p && V.get(p); if (v && (v.x !== x || v.y !== y)) Object.assign(v, { mx: v.x, my: v.y, x, y, ty: y, mt: 0 }); })); play.run(); };
const finish = async (id) => {
  over = busy = true; const n = G.lv.n, left = G.moves, st = left / G.lv.moves >= 0.3 ? 3 : left / G.lv.moves >= 0.1 ? 2 : 1, first = !S.stars[n], pay = (first ? 80 : 20) + left * 3 + S.team.length * 3 + (S.townLv || 1) * 4;
  S.stars[n] = Math.max(S.stars[n] || 0, st); S.coins += pay; S.run = null; count('win'); store(); // 演出の途中で閉じても結果は残る
  tip(''); play.win(); mood('cheer', 0); say(st === 3 ? 'three' : 'win', 9); await wait(700); if (id !== token) return;
  const ev = G.finale(); if (ev.length) { G.moves = 0; $('mvn').textContent = 0; await wait(show(ev) + 200); if (id !== token) return; await drop(id); if (id !== token) return; }
  await wait(450); if (id !== token) return; store();
  open(`<div class="hero" data-pet="${['mocha', 'tora', 'mocha', 'kuro', 'mocha', 'shiro', 'mocha', 'blue'][n % 8]} cheer"></div><h2>クリア！</h2>${starSvg(st, 1)}<p>コイン +${pay}</p><button class="big pop" id="ok">${n < COUNT ? 'つぎへ' : 'もどる'}</button><button class="sub" id="again">もう一度</button><button class="sub" id="top">まちへ</button><p>もってるコイン ${S.coins}枚</p>`);
  $('ok').onclick = () => { close(); if (n < COUNT) start(n + 1); else home(); }; $('again').onclick = () => { close(); start(n); }; $('top').onclick = () => { close(); goTown(); };
};
const failed = () => {
  const n = G.lv.n, can = S.coins >= 150; play.lose(); mood('sad', 0); say('lose', 9);
  open(`<div class="hero" data-pet="mocha sad"></div><h2>あと少し！</h2><div class="want">${Object.entries(G.goals).filter(([, v]) => v > 0).map(([k, v]) => `<span ${mark(goalPiece(k))}>${v}</span>`).join('')}</div><button class="big pop" id="ok">${can ? '5手ふやす<small>コイン150枚</small>' : 'もう一度'}</button>${can ? '<button class="sub" id="again">もう一度</button>' : ''}<button class="sub" id="top">まちへ</button><p>コイン ${S.coins}枚</p>`);
  const again = () => { close(); start(n); };
  $('ok').onclick = can ? () => { S.coins -= 150; G.moves += 5; over = false; close(); mood('cheer', 1.2); idle = now; check(); store(); } : again;
  if (can) $('again').onclick = again; $('top').onclick = () => { S.run = null; store(); close(); home(); };
};
const use = (k) => {
  if (busy || over) return; wake(); play.tap();
  if (tool === k) { tool = null; tip(''); return hud(); }
  if (!S.tools[k]) { if (S.coins < TOOLS[k][2]) return tip(`コインが足りません（${S.coins}枚）`, 1600); S.coins -= TOOLS[k][2]; S.tools[k]++; store(); tip(`${TOOLS[k][0]}を買いました（のこり${S.coins}枚）`, 1600); return hud(); }
  if (k === 'mix') { S.tools.mix--; say('mix', 4); G.shuffle(); busy = true; hints(true); fresh(); remix(); hud(); wait(720).then(() => check()).then(store); return; }
  tool = k; tip(k === 'punch' ? 'こわすマスをタップ' : '走らせる列をタップ'); hud();
};
const act = (x, y) => {
  if (busy || over || !G.ok(x, y)) return; idle = now;
  if (tool) { const k = tool, ev = G.tool(k, x, y); if (!ev) return play.no(); tool = null; S.tools[k]--; tip(''); mood('swipe', 0.8); if (k === 'punch') { say('punch', 4); flies.push({ punch: 1, x, y, t: 0 }); } return turn(ev); }
  const p = G.at(x, y), n = p ? G.group(x, y).length : 0, ev = G.tap(x, y); pet.look((px(x) - innerWidth + 70) / 170, (py(y) - innerHeight + 110) / 260); pet.lookT = pet.t;
  if (!ev) { const v = p && V.get(p); if (v) v.no = 0.35; say('no', 1); return play.no(); }
  lesson = ''; pet.kick(0.5); if (p.k === 'cat' && n < 5 && (n === 4 || Math.random() < 0.25)) say('good', 1); try { navigator.vibrate?.(8); } catch { /* 非対応 */ }
  turn(ev);
};
// 指の位置をマスにする。画面が動いても合うよう、描いている面の「今の位置」を毎回測る
const cellAt = (e) => {
  const r = fx.getBoundingClientRect(), fxX = ((e.clientX - r.left) * innerWidth0) / r.width, fxY = ((e.clientY - r.top) * innerHeight0) / r.height, u = (fxX - ox) / cell, w = (fxY - oy) / cell; let x = Math.floor(u), y = Math.floor(w); const can = (a, b) => { if (!G.ok(a, b)) return false; if (tool) return true; const p = G.at(a, b); return !!p && (p.k !== 'cat' ? G.group(a, b).length > 0 : G.group(a, b).length >= 3); };
  if (!can(x, y)) { // 消せない所の、ふちぎりぎりなら、となりの消せる方を選ぶ
    const f = u - x, h = w - y, near = [[f, -1, 0], [1 - f, 1, 0], [h, 0, -1], [1 - h, 0, 1]].filter(([d, i, j]) => d < 0.24 && can(x + i, y + j)).sort((a, b) => a[0] - b[0])[0]; if (near) { x += near[1]; y += near[2]; } }
  return [x, y];
};
// 押している間は、消える場所が光る。ずらして選び直せて、離すと決まる
let aim = null, finger = null;
const aimTo = (e) => { const [x, y] = cellAt(e); aim = G.ok(x, y) ? { x, y, set: tool ? [[x, y]] : (G.group(x, y).length ? G.group(x, y) : [[x, y]]) } : null; };
board.addEventListener('pointerdown', (e) => { e.preventDefault(); wake(); cur = null; if (!G || busy || over || finger !== null) return; finger = e.pointerId; try { board.setPointerCapture(finger); } catch { /* 済み */ } aimTo(e); });
board.addEventListener('pointermove', (e) => { if (e.pointerId === finger && G && !busy) aimTo(e); });
for (const k of ['pointerup', 'pointercancel']) board.addEventListener(k, (e) => { if (e.pointerId !== finger) return; finger = null; const a = aim; aim = null; if (k === 'pointerup' && a && G) act(a.x, a.y); });
board.addEventListener('keydown', (e) => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { e.preventDefault(); cur = cur ? [Math.max(0, Math.min(G.w - 1, cur[0] + m[0])), Math.max(0, Math.min(G.h - 1, cur[1] + m[1]))] : [G.w >> 1, G.h >> 1]; } else if ((e.key === 'Enter' || e.key === ' ') && cur) { e.preventDefault(); wake(); act(...cur); } });
$('back').onclick = () => { if (over) return; token++; if (busy && S.run && !S.run.g) { while (G.settle().ev.length); S.run.g = G.save(); if (G.won() || G.moves <= 0) S.run = G.won() ? { n: G.lv.n, g: S.run.g } : null; } store(); home(); };
document.addEventListener('pointerdown', wake, true);

// ---- 毎コマ ----
const put = (p, x, y, sx = 1, sy = sx, al = 1) => { const c = sprite(p), w = (c.width / dpr) * sx, h = (c.height / dpr) * sy; if (al < 1) g.globalAlpha = al; g.drawImage(c, x - w / 2, y - h / 2 + (sx - sy) * cell * 0.46, w, h); if (al < 1) g.globalAlpha = 1; };
const ease = (t) => t * t * (3 - 2 * t);
const cast = $('cast'), cg = cast.getContext('2d');
let castW = 0, castH = 0;
const fitCast = () => { const r = cast.getBoundingClientRect(); if (!r.width) return; const d = Math.min(2, devicePixelRatio || 1); castW = r.width; castH = r.height; cast.width = castW * d; cast.height = castH * d; };
cast.onclick = (e) => { const q = cast.getBoundingClientRect(), x = (e.clientX - q.left) / q.width - 0.5, y = (e.clientY - q.top) / q.height; wake(); const o = Math.abs(x) < 0.2 ? pet : pals[(x < 0 ? 0 : 1) + (y < 0.62 ? 2 : 0)]?.p; if (!o) return; o.set('cheer', 1.3); o.kick(1.3); if (o === pet) say(Math.random() < 0.4 ? 'title' : 'poke', 2); else play.pop(3); };
const homeFrame = (dt) => {
  if (!castW) fitCast(); const d = cast.width / castW, u = Math.min(castH / 3.2, (castW - 24) / 4.1); cg.setTransform(d, 0, 0, d, 0, 0); cg.clearRect(0, 0, castW, castH);
  const spot = (i) => [i % 2 ? 1 : -1, i < 2]; // 0,1=手前の左右 2,3=奥の左右
  for (const [i, q] of pals.entries()) { q.p.step(dt); const [k, front] = spot(i); if (!front) q.p.draw(cg, castW / 2 + k * u * 1.36, castH - u * 1.72, u * 0.54, 0, k); }
  pet.talk = lips(); pet.step(dt); pet.draw(cg, castW / 2, castH - u * 0.5, u);
  for (const [i, q] of pals.entries()) { const [k, front] = spot(i); if (front) q.p.draw(cg, castW / 2 + k * u * 1.4, castH - u * 0.08, u * 0.5, 0, k); }
};
let prev = 0;
const frame = (ms) => {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, Math.max(0, (ms - prev) / 1000) || 0); prev = ms;
  if (!$('home').hidden) return homeFrame(dt);
  if (!$('room').hidden) return den.frame(dt);
  if (!$('town').hidden) return townFrame(dt);
  if (!G || $('play').hidden) return;
  if (slow > 0) { slow -= dt; dt *= 0.25; } now += dt; dim += (dimTo - dim) * (1 - Math.exp(-dt * 9));
  for (let i = 0; i < line.length; ) if (line[i].at <= now) line.splice(i, 1)[0].f(); else i++;
  if (bubble && performance.now() > bubble) { bubble = 0; text(lesson); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
  if (shake > 0) { shake = Math.max(0, shake - dt); const q = calm ? 0 : Math.min(9, shake * shake * 26); g.translate(Math.sin(now * 46) * q, Math.cos(now * 39) * q); }
  const list = [], hard = now - idle > 6 && !busy && !over ? best() : null, h3 = dt / 2;
  if (hard && nag === 0) { nag = 1; say('idle', 1); mood('point', 2); } else if (nag === 1 && now - idle > 24) { nag = 2; say('sleep', 1); mood('sleep', 0); } if (pet.mood === 'sleep' && now - idle < 1 && !over) mood('sit', 0);
  for (const v of V.values()) {
    if (v.life !== undefined && (v.life -= dt) < 0) { V.delete(v.p); continue; }
    if (v.go && (v.gt += dt / (v.slow ? 1.1 : 0.2)) >= 1) { V.delete(v.p); continue; }
    if (v.pop !== undefined && (v.pop += dt / 0.3) >= 1) { V.delete(v.p); continue; }
    if (v.s !== 1 || v.sv) { for (let i = 0; i < 2; i++) { v.sv += ((1 - v.s) * 420 - v.sv * 19) * h3; v.s += v.sv * h3; } if (Math.abs(1 - v.s) < 0.002 && Math.abs(v.sv) < 0.02) { v.s = 1; v.sv = 0; } }
    if (v.wait > 0) v.wait = Math.max(0, v.wait - dt);
    else if (v.y < v.ty) { const a = 62, u = Math.min(22, v.vy + a * dt); v.y += ((v.vy + u) / 2) * dt; v.vy = u; if (v.y >= v.ty) { v.y = v.ty; v.amp = Math.min(0.17, v.vy * 0.0105); v.lt = 0; v.vy = 0; } }
    if (v.lt < 0.7) v.lt += dt; if (v.no > 0) v.no -= dt; if (v.mt !== undefined && (v.mt += dt / 0.7) >= 1) v.mt = undefined;
    list.push(v);
  }
  list.sort((a, b) => a.y - b.y || a.x - b.x);
  // ロケットの通り道が光る
  bands = bands.filter((e) => (e.t += dt / 1.7) < 1); for (const e of bands) { g.globalAlpha = Math.sin(e.t * 3.14) * 0.75; const q = cell * (0.35 + 0.5 * Math.sin(Math.min(1, e.t * 2) * 1.57)); g.fillStyle = e.c; if (e.d === 'h') g.fillRect(ox, py(e.y) - q / 2, G.w * cell, q); else g.fillRect(px(e.x) - q / 2, oy, q, G.h * cell); } g.globalAlpha = 1;
  const top = [];
  g.save(); g.beginPath(); for (let x = 0; x < G.w; x++) { let y = 0; while (y < G.h && G.hole[y][x]) y++; g.rect(ox + x * cell - 1, oy + y * cell - 2, cell + 2, (G.h - y) * cell + 6); } g.clip();
  for (const v of list) {
    if (v.ch !== undefined || v.ring) { if (v.ch !== undefined) v.ch += dt / v.cl; top.push(v); continue; }
    let x = px(v.x), y = py(v.y), sx = v.s, al = 1; const k = v.p.k;
    if (v.go) { const t = ease(v.gt); x += (px(v.go[0]) - x) * t; y += (py(v.go[1]) - y) * t; sx *= 1 - t * 0.55; }
    if (v.pop !== undefined) { const t = v.pop; sx *= t < 0.35 ? 1 + 0.16 * Math.sin((t / 0.35) * 1.57) : 1.16 * (1 - ease((t - 0.35) / 0.65)); al = 1 - t * t * 0.6; }
    if (v.mt !== undefined) { const t = ease(v.mt); x = px(v.mx + (v.x - v.mx) * t); y = py(v.my + (v.y - v.my) * t); sx *= 1 - Math.sin(t * 3.14) * 0.25; }
    if (v.no > 0) x += Math.sin(v.no * 45) * cell * 0.09 * (v.no / 0.35);
    if (hard?.has(v.p) && !calm) sx *= 1 + 0.045 * Math.sin((now - idle - 6) * 6);
    let sy = sx; if (v.vy > 3) { const e = Math.min(0.07, v.vy * 0.0035); sy += e; sx -= e; } if (v.lt < 0.7) { const e = v.amp * Math.exp(-v.lt * 8) * Math.sin(v.lt * 21 + 0.5); sy -= e; sx += e * 0.6; }
    if (!calm && (k === 'dash' || k === 'yarn' || k === 'bell' || k === 'balloon')) { const e = Math.sin(now * 4.4 + v.x * 1.3); if (k === 'dash') { if (v.p.d === 'h') x += e * cell * 0.03; else y += e * cell * 0.03; } else { sx *= 1 + e * 0.025; sy *= 1 - e * 0.025; } }
    if (k === 'bell') { g.save(); g.translate(x, y); g.rotate(now * 0.7); put(v.p, 0, 0, sx, sx); g.restore(); continue; }
    put(v.h && k === 'cat' ? { k: 'cat', c: v.p.c, h: v.h } : v.p, x, y, sx, sy, al);
  }
  g.restore();
  mats.forEach((r, y) => r.forEach((n, x) => { if (n) put({ k: 'mat', n }, px(x), py(y)); }));
  if (aim && !busy) { const has = new Set(aim.set.map(([x, y]) => y * 16 + x)), ok = tool || aim.set.length >= 3 || G.at(aim.x, aim.y)?.k !== 'cat'; g.save(); g.lineCap = 'round'; for (const [w, c] of [[8, INK], [4.5, ok ? '#fff' : '#d8c8ba']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const [x, y] of aim.set) { const X = ox + x * cell, Y = oy + y * cell; if (!has.has(y * 16 + x - 1)) { g.moveTo(X, Y); g.lineTo(X, Y + cell); } if (!has.has(y * 16 + x + 1)) { g.moveTo(X + cell, Y); g.lineTo(X + cell, Y + cell); } if (!has.has(y * 16 - 16 + x)) { g.moveTo(X, Y); g.lineTo(X + cell, Y); } if (!has.has(y * 16 + 16 + x)) { g.moveTo(X, Y + cell); g.lineTo(X + cell, Y + cell); } } g.stroke(); } g.restore(); }
  if (cur) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(ox + cur[0] * cell, oy + cur[1] * cell, cell, cell, 12); g.stroke(); }
  // 発動のため。まわりを暗くして、主役だけを光らせる
  if (dim > 0.01) { g.globalAlpha = dim * 0.42; g.fillStyle = '#4a3a55'; for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) if (!G.hole[y][x]) g.fillRect(ox + x * cell, oy + y * cell, cell + 0.5, cell + 0.5); g.globalAlpha = 1; }
  for (const v of top) {
    const t = v.ring ? 1 : Math.min(1, v.ch), k = v.p.k, x = px(v.x), y = py(v.y), j = calm ? 0 : t * cell * 0.07, jx = Math.sin(now * 71) * j, jy = Math.cos(now * 83) * j;
    g.save(); g.translate(x, y); g.rotate(now * 0.8); g.globalAlpha = 0.35 + 0.4 * t; g.fillStyle = k === 'bell' ? '#fff' : k === 'yarn' ? '#ffd27a' : '#fff6c4'; const r = cell * (0.7 + t * 0.7); for (let i = 0; i < 10; i++) { g.rotate(0.6283); g.beginPath(); g.moveTo(-r * 0.09, 0); g.lineTo(0, -r * (i % 2 ? 1 : 1.35)); g.lineTo(r * 0.09, 0); g.fill(); } g.restore();
    if (!v.ring) { // 光が集まり、輪がしぼんでいく
      g.save(); g.strokeStyle = '#fff'; for (let i = 0; i < 3; i++) { const u = (t * 2.6 + i / 3) % 1; g.globalAlpha = u * 0.8; g.lineWidth = cell * 0.07 * u; g.beginPath(); g.arc(x, y, cell * (0.55 + (1 - u) * 2), 0, 7); g.stroke(); } g.globalAlpha = 0.95; g.fillStyle = '#fff6c4'; for (let i = 0; i < 14; i++) { const u = (t * 2.2 + (i * 0.618) % 1) % 1, a = i * 2.4 + u * 1.2, r = cell * (0.45 + (1 - u) * 2.3); drawStar(g, x + Math.cos(a) * r, y + Math.sin(a) * r, cell * (0.05 + 0.09 * u)); } g.restore(); }
    if (k === 'dash') { const a = v.p.d === 'v' ? -Math.PI / 2 : 0; g.save(); g.translate(x + jx - (a ? 0 : ease(t) * cell * 0.5), y + jy + (a ? ease(t) * cell * 0.5 : 0)); g.rotate(a); const z = cell * (1 + ease(t) * 0.45); g.scale(z, z); rocket(g, v.p.c, t * (0.7 + 0.3 * Math.sin(now * 50)), a); g.restore(); if (!calm && Math.random() < 0.6) bits.push({ x: x - (a ? 0 : cell * 0.7), y: y + (a ? cell * 0.7 : 0), vx: (Math.random() - (a ? 0.5 : 1)) * cell * 3, vy: (Math.random() - (a ? 0 : 0.5)) * cell * 3, t: 0, l: 0.5, c: '#fff', r: cell * 0.12, k: 0, soft: 1 }); }
    else if (k === 'yarn') { const z = 1 + ease(t) * 0.85 + Math.sin(t * t * 42) * 0.09 * t; put(v.p, x + jx, y + jy, z, z); g.globalAlpha = Math.max(0, Math.sin(t * t * 42)) * 0.55 * t; g.fillStyle = '#ff6a4d'; g.beginPath(); g.ellipse(x + jx, y + jy + cell * 0.08 * z, cell * 0.36 * z, cell * 0.35 * z, 0, 0, 7); g.fill(); g.globalAlpha = 1; if (!calm && Math.random() < 0.7) bits.push({ x: x + cell * 0.45 * z, y: y - cell * 0.42 * z, vx: (Math.random() - 0.3) * cell * 4, vy: -Math.random() * cell * 4, t: 0, l: 0.4, c: '#ffd65c', r: cell * 0.09, k: 1 }); }
    else { const z = 1 + ease(t) * 0.55; g.save(); g.translate(x, y); g.rotate(now * (4 + t * 8)); put(v.p, 0, 0, z, z); g.restore(); }
  }
  // もちゃ。右下から、体をかたむけてのぞきこむ
  const right = Math.min(innerWidth, $('play').getBoundingClientRect().right); pet.talk = lips(); pet.step(dt); pet.draw(g, right - 72, innerHeight + 7, 62, -0.09);
  // 光・輪・ロケット・粒・飛ぶ目標
  g.lineCap = g.lineJoin = 'round'; glow = glow.filter((e) => (e.t += dt * 3) < 1.7);
  for (const e of glow) if (e.t > 0) { const t = ease(Math.min(1, e.t)); g.globalAlpha = 1 - ease(Math.max(0, Math.min(1, (e.t - 0.8) / 0.9))); const X = px(e.x + (e.a - e.x) * t), Y = py(e.y + (e.b - e.y) * t); g.strokeStyle = e.c; g.lineWidth = cell * 0.15; g.beginPath(); g.moveTo(px(e.x), py(e.y)); g.lineTo(X, Y); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = cell * 0.055; g.stroke(); g.fillStyle = '#fff'; drawStar(g, X, Y, cell * 0.24); }
  rings = rings.filter((e) => (e.t += dt / e.l) < 1);
  for (const e of rings) { const t = 1 - (1 - e.t) ** 3; if (e.fill) { g.fillStyle = e.c; g.globalAlpha = (1 - e.t) * 0.6; g.beginPath(); for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283, r = t * e.R * cell * (i % 2 ? 0.86 : 1); g.lineTo(px(e.x) + Math.cos(a) * r, py(e.y) + Math.sin(a) * r); } g.closePath(); g.fill(); } g.globalAlpha = 1 - ease(e.t); g.strokeStyle = e.fill ? '#fff' : e.c; g.lineWidth = cell * 0.2 * (1 - e.t); g.beginPath(); g.arc(px(e.x), py(e.y), t * e.R * cell, 0, 7); g.stroke(); }
  g.globalAlpha = 1; runs = runs.filter((e) => (e.t += dt) < e.st * 20);
  for (const e of runs) {
    const far = e.t / e.st, x = px(e.x + (e.d === 'h' ? far * e.k : 0)), y = py(e.y + (e.d === 'v' ? far * e.k : 0)), L = Math.min(far + 0.3, 5.5) * cell, a = e.d === 'h' ? (e.k > 0 ? 0 : Math.PI) : (e.k * Math.PI) / 2;
    g.save(); g.translate(x, y); g.rotate(a); const q = g.createLinearGradient(0, 0, -L, 0); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(0.4, 'rgba(255,240,170,.6)'); q.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, -cell * 0.22); g.lineTo(-L, -cell * 0.36); g.lineTo(-L, cell * 0.36); g.lineTo(0, cell * 0.22); g.fill();
    if (e.d === 'h' && e.k < 0) g.scale(1, -1); g.scale(cell * 1.75, cell * 1.75); rocket(g, e.c, 0.8 + 0.3 * Math.sin(now * 55), e.d === 'h' ? 0 : a); g.restore();
    if (!calm && (e.puff = (e.puff || 0) + dt) > 0.03) { e.puff = 0; const f = Math.random() < 0.5; bits.push({ x, y, vx: (Math.random() - 0.5) * cell * 6, vy: (Math.random() - 0.5) * cell * 6, t: 0, l: 0.6, c: f ? '#ffb347' : '#ffe066', r: cell * 0.11, k: 1 }); bits.push({ x, y, vx: (Math.random() - 0.5) * cell * 2, vy: (Math.random() - 0.5) * cell * 2, t: 0, l: 0.45, c: '#fff', r: cell * 0.13, k: 0, a: 0, soft: 1 }); }
  }
  booms = booms.filter((e) => (e.t += dt / e.l) < 1);
  for (const e of booms) { // もくもくの爆発。外の煙から順に、線つきの丸を重ねる
    const X = px(e.x), Y = py(e.y), t = 1 - (1 - e.t) ** 3, fade = e.t > 0.6 ? 1 - (e.t - 0.6) / 0.4 : 1;
    for (const [n, far, big, c, till] of [[13, 1, 0.42, '#f3e4d2', 1], [10, 0.68, 0.46, '#ffb347', 0.85], [7, 0.36, 0.44, '#ffe27a', 0.7]]) { if (e.t > till) continue; const f = Math.sqrt(Math.min(1, (till - e.t) * 4) * fade); g.globalAlpha = 1; for (const line of [1, 0]) { g.fillStyle = line ? INK : c; g.beginPath(); for (let i = 0; i < n; i++) { const a = i * (6.283 / n) + e.x + far * 3, r = Math.max(0, e.R * cell * big * (0.55 + 0.45 * Math.sin(i * 2.4 + 1) ** 2) * (0.45 + t * 0.6) * (1.15 - e.t * 0.5) * f) + line * 2.5 * f, D = e.R * cell * far * 0.72 * t; g.moveTo(X + Math.cos(a) * D + r, Y + Math.sin(a) * D); g.arc(X + Math.cos(a) * D, Y + Math.sin(a) * D - e.t * cell * 0.5 * far, r, 0, 7); } g.fill(); } }
    if (e.t < 0.3) { g.globalAlpha = 1 - e.t / 0.3; g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(X, Y, e.R * cell * 0.5 * (0.5 + t * 0.6), 0, 7); g.fill(); }
  }
  g.globalAlpha = 1;
  bits = bits.filter((e) => (e.t += dt / e.l) < 1);
  for (const e of bits) { if (!e.soft) e.vy += 15 * cell * dt; e.x += e.vx * dt; e.y += e.vy * dt; const r = e.r * (e.soft ? 0.7 + e.t : 1.15 - e.t * 0.8); g.globalAlpha = 1 - e.t * e.t; g.fillStyle = e.c; if (e.k === 1) drawStar(g, e.x, e.y, r * 1.5); else if (e.k === 2) drawPaw(g, e.x, e.y, r * 2, e.c); else { g.beginPath(); g.arc(e.x, e.y, r, 0, 7); g.fill(); } }
  g.globalAlpha = 1;
  if (flash) { flash.t += dt / flash.l; if (flash.t >= 1) flash = null; else if (!calm) { g.globalAlpha = (1 - flash.t) ** 2 * 0.6; g.fillStyle = flash.c; g.fillRect(-20, -20, innerWidth + 40, innerHeight + 40); g.globalAlpha = 1; } }
  words = words.filter((e) => (e.t += dt / e.l) < 1); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const e of words) { const z = e.t < 0.2 ? 0.3 + 0.85 * Math.sin((e.t / 0.2) * 1.9) / 0.946 : 1.1 - (e.t - 0.2) * 0.08; g.save(); g.translate(e.x, e.y - e.t * cell * 0.5); g.rotate(e.r); g.font = `${e.size}px "Mochiy Pop One","Zen Maru Gothic",sans-serif`; const w = g.measureText(e.s).width, k = Math.min(1, (innerWidth - 24) / w); g.translate(Math.max(12 + (w * k) / 2, Math.min(innerWidth - 12 - (w * k) / 2, e.x)) - e.x, 0); g.scale(z * k, z * k); g.globalAlpha = e.t > 0.75 ? (1 - e.t) * 4 : 1; g.lineJoin = 'round'; g.lineWidth = e.size * 0.34; g.strokeStyle = INK; g.strokeText(e.s, 0, 0); g.lineWidth = e.size * 0.14; g.strokeStyle = '#fff'; g.strokeText(e.s, 0, 0); g.fillStyle = e.c; g.fillText(e.s, 0, 0); g.restore(); }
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
// ---- おへや ----
const den = new Room($('denview'));
let tab = 'wear', who = 'mocha', pick = null, trial = null;
const TAB = { wear: 'ふく', pals: 'ともだち', goods: 'かぐ', wall: 'もよう' };
den.onMove = () => { store(); }; den.onCat = (id) => { play.pop(4); if (tab === 'wear' && who !== id && !pick) { who = id; shop(); } };
// まだ持っていない物は、買う前に部屋で試せる
const view = () => {
  const wear = { ...S.wear }, team = [...S.team]; let st = S.room; trial = null;
  if (pick && tab === 'wear') wear[who] = { ...wear[who], [WEAR[pick].slot]: pick };
  if (pick && tab === 'pals' && !team.includes(pick)) team.push(pick);
  if (pick && tab === 'goods') st = trial = { ...S.room, items: { ...S.room.items, [pick]: [...GOODS[pick].at] } };
  if (pick && tab === 'wall') { const [k, id] = pick.split(':'); st = { ...S.room, [k]: id }; }
  den.sync(['mocha', ...team], wear, st);
};
const priceOf = () => (tab === 'wear' ? WEAR[pick] : tab === 'pals' ? PALS[pick] : tab === 'goods' ? GOODS[pick] : (pick.startsWith('wall') ? WALL : FLOOR)[pick.split(':')[1]]);
const shop = () => {
  $('coins2').textContent = money();
  $('tabs').innerHTML = Object.entries(TAB).map(([k, n]) => `<button role="tab" data-t="${k}" aria-selected="${k === tab}">${n}</button>`).join('');
  $('tabs').querySelectorAll('button').forEach((b) => (b.onclick = () => { tab = b.dataset.t; pick = null; shop(); $('goods').scrollTop = 0; }));
  $('who').hidden = tab !== 'wear'; if (!S.team.includes(who)) who = 'mocha';
  $('who').innerHTML = ['mocha', ...S.team].map((k) => `<button data-w="${k}" aria-pressed="${k === who}">${k === 'mocha' ? 'もちゃ' : PALS[k].name}</button>`).join('');
  $('who').querySelectorAll('button').forEach((b) => (b.onclick = () => { who = b.dataset.w; shop(); }));
  const box = $('goods'), top = box.scrollTop, add = (id, name, art, own, on, d, act) => { const b = document.createElement('button'); b.className = (on ? 'on' : '') + (pick === id ? ' sel' : '') + (!own && d.at > 0 && tab === 'pals' && !S.stars[d.at] ? ' far' : ''); b.append(art, name); const m = document.createElement('small'); m.textContent = own ? (on ? (tab === 'pals' ? 'いっしょ' : 'つかい中') : 'もってる') : tab === 'pals' && !S.stars[d.at] && d.at ? `ステージ${d.at}` : `${d.price}枚`; b.append(m); b.onclick = () => { play.tap(); if (own) { pick = null; act(); store(); } else pick = pick === id ? null : id; shop(); }; box.append(b); };
  box.innerHTML = '';
  if (tab === 'wear') for (const id in WEAR) { const w = WEAR[id], on = S.wear[who]?.[w.slot] === id; add(id, w.name, portrait('mocha', 'idle', { [w.slot]: id }, 260, 250), S.own.includes(id), on, w, () => { S.wear[who] = { ...S.wear[who], [w.slot]: on ? null : id }; }); }
  if (tab === 'pals') for (const id in PALS) { const on = S.team.includes(id); add(id, `${PALS[id].name}<small>${PALS[id].dog ? 'ワンコ' : coatOf(id).long ? '長毛' : '短毛'}</small>`, portrait(id, 'idle', S.wear[id], 260, 250), S.pals.includes(id), on, PALS[id], () => { if (on) S.team = S.team.filter((k) => k !== id); else { if (S.team.length > 3) S.team.shift(); S.team.push(id); } }); }
  if (tab === 'goods') for (const id in GOODS) { const on = !!S.room.items[id]; add(id, GOODS[id].name, thumb('goods', id), S.goods.includes(id), on, GOODS[id], () => { if (on) delete S.room.items[id]; else S.room.items[id] = [...GOODS[id].at]; }); }
  if (tab === 'wall') for (const [k, T, own] of [['wall', WALL, S.walls], ['floor', FLOOR, S.floors]]) for (const id in T) add(`${k}:${id}`, T[id].name, thumb(k, id), own.includes(id), S.room[k] === id, T[id], () => { S.room[k] = id; });
  box.scrollTop = top; view();
  const b = $('buy'); b.hidden = !pick;
  if (!pick) $('info').textContent = { wear: 'だれに着せるか選んで、服をタップ', pals: `部屋でくらすのは4匹まで。町にはみんないるよ（${S.pals.length}/${seats()}匹）`, goods: '部屋の家具は、指で動かせるよ', wall: 'かべとゆかを選んでね' }[tab];
  else {
    const d = priceOf(), far = tab === 'pals' && d.at && !S.stars[d.at], full = tab === 'pals' && !far && S.pals.length >= seats(), lack = d.price - S.coins;
    $('info').textContent = far ? `${d.name}は、ステージ${d.at}をクリアすると会えるよ` : full ? 'まちに「おうち」を建てると、友達をあと2匹よべるよ' : `${d.name}を${tab === 'pals' ? 'むかえる' : tab === 'wear' ? 'ためし着中' : 'おためし中'}${lack > 0 ? `（あと${lack}枚）` : ''}`;
    b.textContent = `${tab === 'pals' ? 'むかえる' : 'かう'} ${d.price}`; b.disabled = !!far || full || lack > 0;
  }
};
$('buy').onclick = () => {
  const d = priceOf(); if (!pick || S.coins < d.price || (tab === 'pals' && S.pals.length >= seats())) return; S.coins -= d.price;
  if (tab === 'wear') { S.own.push(pick); S.wear[who] = { ...S.wear[who], [d.slot]: pick }; }
  else if (tab === 'pals') { S.pals.push(pick); if (S.team.length > 3) S.team.shift(); S.team.push(pick); }
  else if (tab === 'goods') { S.goods.push(pick); S.room.items[pick] = trial?.items[pick] || [...d.at]; }
  else { const [k, id] = pick.split(':'); (k === 'wall' ? S.walls : S.floors).push(id); S.room[k] = id; }
  const id = tab === 'pals' ? pick : who; pick = null; play.buy(); store(); shop(); const c = den.cats.get(tab === 'wear' || tab === 'pals' ? id : 'mocha'); c?.p.set('cheer', 2); c?.p.kick(1.5);
};
let denFrom = 0;
const seats = () => TEST ? 99 : Math.max(4, 2 + 2 * (S.town?.b.filter((b) => b.k === 'house').length ?? 1));
const goDen = (from) => { denFrom = from; play.tap(); wake(); pick = null; $('home').hidden = $('town').hidden = true; $('room').hidden = false; shop(); den.fit(); };
$('den').onclick = () => goDen(0);
$('denback').onclick = () => { play.tap(); store(); if (denFrom) goTown(); else home(); };
addEventListener('resize', () => { if (!$('room').hidden) den.fit(); if (!$('town').hidden) town?.fit(); });

// ---- まち ----
let TW = null, town = null, mtab = 0, hold = null, talk = null, gainsOn = [];
const SKY = [['いま', null], ['ひる', 11], ['ゆうがた', 17.6], ['よる', 21]]; let skyI = 0;
const bar = (html, ...btn) => { $('act').hidden = !html; $('tbar').hidden = !!html; $('actt').textContent = html || ''; $('actb').replaceChildren(...btn.map(([n, f, c, off]) => { const b = document.createElement('button'); b.textContent = n; b.className = c || ''; b.disabled = !!off; b.onclick = f; return b; })); };
const idleTown = () => { hold = null; town?.stop(); $('make').hidden = true; bar(''); };
const rankNow = () => { const q = TW.rank(S.town); return TEST ? { ...q, lv: 9, to: null } : q; };
const townHud = () => {
  const r = rankNow(), was = S.townLv || r.lv; S.townLv = r.lv; $('coins3').textContent = money(); $('lvt').textContent = `Lv.${r.lv}　にぎわい ${r.s}${r.to ? `/${r.to}` : ''}`; $('lvb').style.width = `${r.to ? ((r.s - r.from) / (r.to - r.from)) * 100 : 100}%`;
  if (r.lv > was) { const add = Object.values(TW.BUILD).filter((d) => d.lv > was && d.lv <= r.lv).map((d) => d.name); play.win(); open(`<div class="hero" data-pet="mocha cheer"></div><h2>まちレベル ${r.lv}！</h2><p>町がにぎやかになったにゃ！</p>${add.length ? `<p>新しく作れるもの：${add.join('、')}</p>` : ''}<p>パズルのコインも増えるよ</p><button class="big pop" id="ok">やったにゃ！</button>`, close); $('ok').onclick = close; }
  const day = today(); gainsOn = S.town.b.filter((b) => TW.BUILD[b.k].sale && b.d !== day); const box = $('gains'); while (box.children.length < gainsOn.length) { const d = document.createElement('div'); d.className = 'gain'; d.append(icon({ k: 'coin' })); box.append(d); } while (box.children.length > gainsOn.length) box.lastChild.remove();
};
const changed = () => { town.redo(); store(); townHud(); };
const speak = (id, t, ms = 2800) => { talk = { id, end: performance.now() + ms }; const b = document.createElement('b'); b.textContent = id === 'mocha' ? 'もちゃ' : PALS[id].name; $('says').replaceChildren(b, t); $('says').hidden = false; };
const chat = (id) => {
  const dog = PALS[id]?.dog, h = town.hour(), lv = rankNow().lv, want = Object.entries(TW.BUILD).filter(([k, d]) => d.tab < 2 && d.lv <= lv && !d.one && !S.town.b.some((b) => b.k === k)).map(([, d]) => d.name), have = S.town.b.map((b) => TW.BUILD[b.k]).filter((d) => d.sale), pickOne = (a) => a[Math.floor(Math.random() * a.length)], e = dog ? 'わん' : 'にゃ', da = dog ? 'だわん' : 'にゃ';
  const L = [`この町、だいすき${da}！`, `おさんぽ、たのしい${da}`, `パズルでコインをかせぐ${e}！`]; if (h > 18.5 || h < 5) L.push(`夜の町、きれい${da}`, `ねむくなってきた${e}…`); else L.push(`いい天気${da}！`); if (want.length) L.push(...[1, 2].map(() => `${pickOne(want)}がほしい${e}！`)); if (have.length) L.push(`${pickOne(have).name}に行ってきた${e}！`); if (dog && S.town.b.some((b) => b.k === 'run')) L.push('ドッグラン、さいこうだわん！');
  speak(id, pickOne(L)); play.pop(dog ? 1 : 5);
};
const info = (b) => {
  const d = TW.BUILD[b.k]; play.tap();
  if (d.sale && b.d !== today()) { b.d = today(); S.coins += d.sale; play.ring(); store(); townHud(); }
  const more = d.sale ? `売上は1日${d.sale}枚（今日は受取済み）` : d.note || (b.k === 'hall' ? 'この町のまんなか。まちレベルはここで決まるにゃ' : `にぎわい +${d.pt}`);
  bar(`${d.name}：${more}`, ['うごかす', () => aimAt(b.k, b)], ...(d.one ? [] : [['しまう', () => { S.town.b.splice(S.town.b.indexOf(b), 1); S.box[b.k] = (S.box[b.k] || 0) + 1; idleTown(); changed(); }]]), ['とじる', idleTown]);
};
const aimAt = (k, b) => { $('make').hidden = true; hold = { k, b }; town.begin(k, b); aimBar(); };
const cost = (k) => (S.box[k] ? 0 : TW.BUILD[k].price);
const aimBar = () => {
  if (!hold || !town.ghost) return; const { k, b } = hold, d = TW.BUILD[k], c = b ? 0 : cost(k), lack = c - S.coins, ok = town.ghost.ok;
  bar(ok ? (lack > 0 ? `コインがあと${lack}枚たりないよ。パズルでかせごう！` : `${d.name}をどこに置く？ タップか指で動かせるよ`) : 'ここには置けないよ', ['やめる', idleTown], ['まわす', () => { play.tap(); town.spinGhost(); }], [c ? `おく ${c}` : 'おく', () => {
    const g = town.ghost; if (!g?.ok || S.coins < c) return; if (b) { b.x = g.x; b.y = g.y; b.r = g.r; } else { S.coins -= c; if (S.box[k]) S.box[k]--; S.town.b.push({ k, x: g.x, y: g.y, r: g.r, d: d.sale ? today() : '' }); } play.box(); play.buy(); const again = !b && d.tab === 2 && (S.box[k] || S.coins >= d.price); idleTown(); changed(); const t = town.things.children.find((o) => o.userData.b === (b || S.town.b[S.town.b.length - 1])); if (t) t.userData.pop = 0.4; if (again && veil.hidden) aimAt(k);
  }, 'ok', !ok || lack > 0]);
};
const paintBar = (k) => { hold = { paint: k }; town.stop(); town.brush = k; const P = TW.PAINT[k]; $('make').hidden = true; bar(P ? `${P.name}：なぞって敷くよ（1マス${P.price}枚・のこり${money()}枚）` : 'なぞった道・池・さくを消すよ', [P ? 'けす' : '敷く', () => paintBar(P ? 'erase' : hold.back || 'path')], ['おわる', () => { idleTown(); store(); }, 'ok']); if (P) hold.back = k; };
const shelf = () => {
  const lv = rankNow().lv; $('make').hidden = false; $('act').hidden = true; $('tbar').hidden = true;
  $('mtabs').innerHTML = TW.TABS.map((n, i) => `<button role="tab" aria-selected="${i === mtab}">${n}</button>`).join('') + '<button class="x" aria-label="とじる">×</button>'; [...$('mtabs').children].forEach((b, i) => (b.onclick = () => { play.tap(); if (i < 4) { mtab = i; shelf(); $('shelf').scrollTop = 0; } else idleTown(); }));
  const box = $('shelf'); box.innerHTML = ''; const add = (k, name, note, cls, f) => { const b = document.createElement('button'), c = document.createElement('canvas'), m = document.createElement('small'); c.width = c.height = 132; c.getContext('2d').drawImage(TW.picture(k), 0, 0); m.textContent = note; b.className = cls; b.append(c, name, m); b.onclick = f; box.append(b); };
  if (mtab === 3) for (const k in TW.PAINT) add(k, TW.PAINT[k].name, `1マス ${TW.PAINT[k].price}枚`, '', () => { play.tap(); paintBar(k); });
  else for (const k in TW.BUILD) { const d = TW.BUILD[k]; if (d.tab !== mtab || d.one) continue; const far = d.lv > lv, own = S.box[k]; add(k, d.name, far ? `まちレベル${d.lv}` : own ? `もってる ${own}` : `${d.price}枚`, far ? 'far' : own ? 'own' : '', () => { if (far) return play.no(); play.tap(); aimAt(k); }); }
};
const goTown = async () => { roll();
  pet.set('idle'); for (const i of ['home', 'room', 'play', 'fx', 'bed']) $(i).hidden = true; $('town').hidden = false; G = null; music('home'); hush(); bar(''); $('coins3').textContent = money();
  try {
    if (!TW) { $('lvt').textContent = '町をよみこみ中…'; TW = await import('./town.js'); } S.town ??= TW.fresh(); if ($('town').hidden) return;
    town ??= new TW.Town($('view'), S.town, { folk: chat, build: info, none: () => { if (!hold) idleTown(); }, aim: () => aimBar(), coin: (x, y) => { const r = $('town').getBoundingClientRect(); let best = null, d = 30; gainsOn.forEach((b) => { const q = TW.BUILD[b.k], [w, l] = TW.sizeOf(b.k, b.r), p = town.screen(b.x + w / 2 - TW.N / 2, (q.h || 1.6) + 1.3, b.y + l / 2 - TW.N / 2), m = Math.hypot(r.left + p[0] - x, r.top + p[1] - y); if (m < d) { d = m; best = b; } }); return best; }, paint: (k, x, y) => {
      const id = `${x},${y}`; if (x < 0 || y < 0 || x >= TW.N || y >= TW.N) return; const m = S.town.map; if (k === 'erase') { if (!m[id]) return; delete m[id]; } else { const p = TW.PAINT[k].price; if (m[id] === k || town.occ.get(id)) return; if (S.coins < p) return bar(`コインがたりないよ（1マス${p}枚）。パズルでかせごう！`, ['おわる', idleTown, 'ok']), (town.brush = null); m[id] = k; S.coins -= p; } play.pop(k === 'erase' ? 0 : 2); town.floor(); townHud(); paintBar(k);
    } });
    town.fit(); setQ(); town.people(['mocha', ...S.pals], S.wear); idleTown(); $('lab').hidden = $('meter').hidden = !TEST; townHud(); store();
    if (!S.sawTown) { S.sawTown = 1; store(); setTimeout(() => speak('mocha', 'ここがぼくたちの町にゃ！パズルで稼いで、お店を建てるにゃ', 6000), 500); }
  } catch (e) { console.warn(e); town = null; $('town').hidden = true; open('<h2>町をひらけませんでした</h2><p>この端末では3D表示が使えないようです。パズルとおへやは、そのまま遊べます。</p><button class="big pop" id="ok">もどる</button>'); no3d = true; $('ok').onclick = () => { close(); home(); }; }
};
const townFrame = (dt) => {
  if (!town) return; gauge(); town.frame(dt); const pop = $('gains').children;
  gainsOn.forEach((b, i) => { const d = TW.BUILD[b.k], [w, l] = TW.sizeOf(b.k, b.r), [x, y] = town.screen(b.x + w / 2 - TW.N / 2, (d.h || 1.6) + 1.3, b.y + l / 2 - TW.N / 2); if (pop[i]) pop[i].style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; });
  if (talk) { const p = town.head(talk.id); if (!p || performance.now() > talk.end) { talk = null; $('says').hidden = true; } else { const s = $('says'), w = s.offsetWidth, h = s.offsetHeight; s.style.transform = `translate(${Math.max(6, Math.min(town.w - w - 6, p[0] - w / 2)).toFixed(1)}px,${Math.max(74, p[1] - h).toFixed(1)}px)`; } }
};
$('gotown').onclick = () => { play.tap(); goTown(); }; $('build').onclick = () => { play.tap(); shelf(); }; $('tback').onclick = () => menu(); $('rot').onclick = () => { play.tap(); if (town) town.turn++; }; $('toden').onclick = () => { idleTown(); goDen(1); }; $('topz').onclick = () => { idleTown(); store(); const n = next(); if (S.run) start(S.run.n, S.run); else brief(n); };
const menu = () => {
  idleTown(); play.tap(); roll(); const gift = S.gift !== today() || QUEST.some((q) => S.quest[q.k] >= q.need && !S.quest.took.includes(q.k));
  open(`<h2 class="logo">もちゃ<i>ポン！</i></h2><div class="menu"><button id="m1">ステージをえらぶ</button><button id="m2" class="${gift ? 'dot' : ''}">おくりもの</button><button id="m3">時間：${SKY[skyI][0]}</button><button id="m4">${['音なし', '効果音だけ', '音あり'][S.sound]}</button><button id="m5">遊び方と出典</button><button id="m7">画質：${qName()}</button><button id="m8">セーブ・引き継ぎ</button><button id="m9">${TEST ? "本番にもどる" : "テストモード"}</button></div>`, close);
  $('m1').onclick = () => $('stages').onclick(); $('m2').onclick = () => daily(); $('m3').onclick = () => { skyI = (skyI + 1) % 4; if (town) { town.clock = SKY[skyI][1]; town.st1 = 0; } menu(); }; $('m4').onclick = () => { $('sound').onclick(); menu(); }; $('m5').onclick = () => $('about').onclick(); $('m7').onclick = () => { qSet = (qSet + 1) % 4; write('mocha-pon-q', qSet); setQ(); menu(); }; $('m8').onclick = saves; $('m9').onclick = () => (TEST ? mode(false) : open('<h2>テストモード</h2><p>コインは無限で、建物は全部使えます。本番のデータとは別に保存されるので、何をしても本番の町は変わりません。</p><p>次に開いたときは、本番から始まります。</p><button class="big pop" id="ok">はじめる</button>', close), !TEST && $('ok') ? ($('ok').onclick = () => mode(true)) : 0);
};

// ---- 画質と負荷 ----
let qSet = Number(read('mocha-pon-q')) || 0, qAuto = 2, ticks = [], last0 = 0, gaugeAt = 0, slowFor = 0, probe = null;
const qName = () => ['自動', 'きれい', 'ふつう', 'かるい'][qSet];
const setQ = () => { town?.quality(qSet ? 3 - qSet : qAuto); };
const fpsOf = (a) => { const m = a.reduce((x, y) => x + y, 0) / a.length, w = [...a].sort((x, y) => y - x).slice(0, Math.max(1, Math.round(a.length * 0.05))); return [1000 / m, 1000 / (w.reduce((x, y) => x + y, 0) / w.length)]; };
const gauge = () => {
  const t = performance.now(), d = t - last0; last0 = t; if (d > 400 || d <= 0) return; ticks.push(d); if (ticks.length > 90) ticks.shift(); probe?.push(d); if (t < gaugeAt || ticks.length < 30) return; gaugeAt = t + 500; const [f] = fpsOf(ticks);
  if (TEST) { const i = town.r.info.render; $('meter').textContent = `${Math.round(f)} fps\n建物・かざり ${S.town.b.length}　住民 ${town.folk.size}\n描画 ${i.calls}回　${(i.triangles / 1000).toFixed(0)}千面`; }
  // 自動：カクつきが3秒続いたら、画質を1段下げる
  if (!qSet && !probe) { slowFor = f < 40 ? slowFor + 1 : 0; if (slowFor > 6 && qAuto > 0) { qAuto--; slowFor = -4; setQ(); } }
};
// ---- テストモード ----
const refresh = () => { S.town ??= TW.fresh(); town.st = S.town; town.stop(); town.redo(); town.people(['mocha', ...S.pals], S.wear); };
const mode = (on) => {
  if (!TEST) store(); else write(TESTKEY, S); TEST = on; S = fill(read(on ? TESTKEY : KEY)); if (on) { S.coins = INF; S.pals = [...new Set(S.pals)]; for (let n = 1; n <= COUNT; n++) S.stars[n] ??= 1; S.sawTown = 1; }
  close(); pick = null; who = 'mocha'; ticks = []; talk = null; $('says').hidden = true; if (town) refresh(); goTown(); if (on) setTimeout(lab, 300);
};
const lab = () => {
  open(`<h2>テストメニュー</h2><p class="fine">本番のデータは変わりません</p><p><b>一括で作る</b></p><div class="menu"><button data-b="0">軽め</button><button data-b="1">多め</button><button data-b="2">限界（全面）</button><button id="t1">住民を全員よぶ</button><button id="t2">はじめの町へ</button><button id="t3">服・家具を全部</button></div><button class="wide hot" id="t4">負荷テスト（約20秒）</button><button class="wide" id="t5">本番の町を写してためす</button><button class="wide" id="t6">本番にもどる</button>`, close);
  const done = (m) => { store(); refresh(); townHud(); close(); bar(m, ['メニュー', lab], ['とじる', idleTown, 'ok']); };
  card.querySelectorAll('[data-b]').forEach((b) => (b.onclick = () => { S.town = TW.bulk(+b.dataset.b); done(`${b.textContent}の町を作ったよ（${S.town.b.length}個）`); }));
  $('t1').onclick = () => { S.pals = Object.keys(PALS); done('住民を全員よんだよ'); }; $('t2').onclick = () => { S.town = TW.fresh(); S.pals = ['tora']; S.team = ['tora']; done('はじめの町にもどしたよ'); };
  $('t3').onclick = () => { S.own = Object.keys(WEAR); S.goods = Object.keys(GOODS); S.walls = Object.keys(WALL); S.floors = Object.keys(FLOOR); done('服・家具・もようを全部もったよ'); };
  $('t4').onclick = stress; $('t5').onclick = () => { const p = fill(read(KEY)); S.town = JSON.parse(JSON.stringify(p.town || TW.fresh())); S.pals = [...p.pals]; S.wear = JSON.parse(JSON.stringify(p.wear)); done('本番の町を写したよ。本番には影響しません'); }; $('t6').onclick = () => mode(false);
};
const stress = async () => {
  close(); idleTown(); $('tbar').hidden = true; const keep = [S.town, S.pals, town.dist, town.turn], nap = (ms) => new Promise((f) => setTimeout(f, ms)), rows = []; probe = [];
  for (const [i, n] of [['軽め', 4], ['多め', 9], ['限界', 15]].entries()) {
    S.town = TW.bulk(i); S.pals = Object.keys(PALS).slice(0, n[1]); refresh(); gainsOn = []; $('gains').innerHTML = ''; town.dist = 46; town.at.set(0, 0, 0); $('says').hidden = true; bar(`${n[0]}を測定中…（${i + 1}/3）`); $('tbar').hidden = true; await nap(1300); probe = []; for (let t = 0; t < 4; t++) { town.turn++; await nap(1200); if (document.hidden || $('town').hidden) { probe = null; break; } }
    if (!probe || probe.length < 5) { probe = null; break; } const [a, w] = fpsOf(probe), f = town.r.info.render; rows.push([n[0], S.town.b.length, a, w, f.calls, f.triangles]);
  }
  const cut = !probe; probe = null; [S.town, S.pals, town.dist] = keep; town.turn = keep[3]; town.yaw = Math.PI / 4 + keep[3] * Math.PI / 2; refresh(); idleTown(); townHud(); if (cut) return bar('測定を中止しました。画面を開いたまま、もう一度ためしてね', ['メニュー', lab], ['とじる', idleTown, 'ok']);
  const bad = rows.find((q) => q[2] < 30), so = rows.find((q) => q[2] < 50), says = bad ? `「${bad[0]}」で重くなります。画質「かるい」でもう一度ためしてください` : so ? `「${so[0]}」で少し重くなりますが、遊べる範囲です` : '限界まで置いても、なめらかに動きます', px = town.r.getPixelRatio();
  const text = `もちゃポン！ 負荷テスト\n画質 ${qName()}（倍率${px}） 画面 ${innerWidth}x${innerHeight}\n${rows.map((q) => `${q[0]}：建物等${q[1]} 平均${q[2].toFixed(0)}fps 低いとき${q[3].toFixed(0)}fps 描画${q[4]}回 ${(q[5] / 1000).toFixed(0)}千面`).join('\n')}\n${navigator.userAgent}`;
  open(`<h2>負荷テストの結果</h2><p>${says}</p><table class="tbl"><tr><th>町</th><th>個数</th><th>平均fps</th><th>低いとき</th><th>描画</th></tr>${rows.map((q) => `<tr><td>${q[0]}</td><td>${q[1]}</td><td>${q[2].toFixed(0)}</td><td>${q[3].toFixed(0)}</td><td>${q[4]}回</td></tr>`).join('')}</table><p class="fine">画質 ${qName()}・倍率${px}。60が満点で、30を切るとカクつきます。</p><button class="wide hot" id="cp">結果をコピー</button><button class="wide" id="ok">とじる</button>`, close); $('ok').onclick = close; $('cp').onclick = () => copy($('cp'), text); window.lastStress = rows;
};
$('lab').onclick = () => { play.tap(); idleTown(); lab(); };
// ---- セーブと引き継ぎ ----
const copy = async (b, t) => { try { await navigator.clipboard.writeText(t); b.textContent = 'コピーしました'; play.buy(); } catch { let a = $('raw'); if (!a) { a = document.createElement('textarea'); a.id = 'raw'; a.readOnly = true; b.after(a); } a.value = t; a.focus(); a.select(); b.textContent = '下の文字を長押しでコピー'; } };
const summary = (s) => { const n = Object.keys(s.stars || {}).length, d = s.at ? new Date(s.at) : null; return `ステージ${n}クリア・コイン${s.coins}枚・建物など${s.town?.b?.length ?? 0}個・友達${s.pals?.length ?? 0}匹${d ? `（${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}）` : ''}`; };
const took = (s) => { const n = fill(s); if (TEST) TEST = false; if (Object.keys(S.stars).length || S.town) write(OLD, fill(read(KEY) || S)); S = n; store(); setSound(S.sound); speaker(); close(); pick = null; if (town) refresh(); home(); };
const ask = (s) => { const now = fill(read(KEY)), p = (t, v) => { const e = document.createElement('p'), b = document.createElement('b'); b.textContent = t; e.append(b, document.createElement('br'), summary(v)); return e; }; open('<h2>このデータで<br>続ける？</h2><div id="two"></div><p class="fine">今のデータは入れかわりますが、「1つ前にもどす」で戻せます。</p><button class="big pop" id="ok">続ける</button><button class="sub" id="no">やめる</button>', close); $('two').append(p('読みこむデータ', s), p('今のデータ', now)); $('ok').onclick = () => took(s); $('no').onclick = close; };
const saves = async () => {
  if (TEST) return open('<h2>セーブ・引き継ぎ</h2><p>テストモード中は使えません。本番にもどってから開いてください。</p><button class="big pop" id="ok">わかった</button>', close), ($('ok').onclick = close);
  const ok = store(), code = await pack(S), inCard = !!window.claude?.use, link = `${location.origin}${location.pathname}#s=${code}`;
  open(`<h2>セーブ・引き継ぎ</h2><p>${ok ? 'この端末には自動で保存しています' : 'この端末には保存できません。引き継ぎリンクを残してください'}</p><p id="mine" class="fine"></p>${onCloud ? '<p>Claudeのアカウントにも自動で保存中です。別の端末でこのカードを開いても続きから遊べます。</p>' : ''}${inCard ? '' : '<button class="wide hot" id="s1">引き継ぎリンクをコピー</button><p class="fine">別のブラウザや端末でこのリンクを開くと、今の続きから遊べます。リンクは今の時点の記録です。</p>'}<button class="wide" id="s2">引き継ぎコードをコピー</button>${inCard ? '' : '<button class="wide" id="s3">ファイルに保存</button>'}<textarea id="s4" placeholder="ここにコードやリンクを貼って「読みこむ」" aria-label="引き継ぎコード"></textarea><button class="wide" id="s5">読みこむ</button><button class="wide" id="s6">ファイルから読みこむ</button><input type="file" id="s7" accept=".txt,text/plain" hidden>${read(OLD) ? '<button class="sub" id="s8">1つ前にもどす</button>' : ''}<p id="err" role="alert"></p>`, close);
  $('mine').textContent = summary(S); const load = async (t) => { try { ask(await unpack(t)); } catch (e) { $('err').textContent = `${e.message}。もう一度コピーして貼ってください。`; play.no(); } };
  if ($('s1')) $('s1').onclick = () => copy($('s1'), link); $('s2').onclick = () => copy($('s2'), code);
  if ($('s3')) $('s3').onclick = () => { const a = document.createElement('a'), d = new Date(); a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' })); a.download = `mocha-pon-save-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  $('s5').onclick = () => load($('s4').value); $('s6').onclick = () => $('s7').click(); $('s7').onchange = async () => { const f = $('s7').files[0]; if (f) load(f.size > 3e6 ? '' : await f.text()); }; if ($('s8')) $('s8').onclick = () => ask(read(OLD));
};
// リンクで開かれたら、確かめてから読みこむ
const fromLink = async () => { const m = /[#&]s=(MP1\.[\w.-]+)/.exec(location.hash); if (!m) return; history.replaceState(null, '', location.pathname + location.search); try { const s = await unpack(m[1]); ask(s); } catch (e) { open('<h2>読みこめませんでした</h2><p id="why"></p><button class="big pop" id="ok">とじる</button>', close); $('why').textContent = e.message; $('ok').onclick = close; } };
addEventListener('hashchange', fromLink);

const boot = (hot) => {
  S = fill(read(KEY) || hot?.S); navigator.storage?.persist?.().catch(() => {}); // ブラウザに、勝手に消さないよう頼む
  setSound(S.sound); speaker(); $('coinface').append(icon({ k: 'coin' })); $('coinface2').append(icon({ k: 'coin' })); $('coinface3').append(icon({ k: 'coin' }));
  window.claude?.hot?.snapshot?.(() => ({ S: TEST ? read(KEY) : S })); requestAnimationFrame(frame); home(); fromLink();
  cloud(() => (TEST ? fill(read(KEY)) : S), (s) => { if (TEST) return write(KEY, fill(s)); if (G) return write(KEY, S = fill(s)), home(); S = fill(s); write(KEY, S); if (town) refresh(); home(); }, () => { onCloud = true; });
};
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
if (/^(localhost|127\.)/.test(location.hostname)) window.T = { cellAt, get aim() { return aim; }, geo: () => [ox, oy, cell], check, V: () => V, get G() { return G; }, get busy() { return busy; }, get over() { return over; }, S: () => S, start, act, say, V: () => V, get pet() { return pet; }, store, menu, saves, mode, lab, stress, pack, get TEST() { return TEST; }, get town() { return town; }, get TW() { return TW; }, at: (x, y) => [px(x), py(y)] };
