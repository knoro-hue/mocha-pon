// 画面と進行。ルールは engine.js、絵は art.js
import { RUSH, Game, giftFor } from './engine.js';
import { level, rankOf, COUNT, compact } from './levels.js';
import { DEBUT } from './gen.js';
import { COLOR, INK, RAINBOW, Pet, sprite, resize, icon, portrait, coatOf, sky, drawPaw, hand, drawStar, rocket } from './art.js';
import { play, music, playing, SONGS, setSound, wake, voice, lips, hush } from './sound.js';
import { VOICE } from './voice.js';
import { WEAR, SLOT } from './wear.js';
import { KEY, TESTKEY, OLD, read, write, pack, unpack, cloud, push } from './save.js';
import * as STORY from './story.js';
import * as ECON from './econ.js';
import * as BOND from './bond.js';
import { Room, widen, PALS, WALL, FLOOR, GOODS, thumb } from './room.js';

const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// 演出の軽さ。0=きれい 1=ふつう 2=かるい。「自動」では、画面の小さい機種（iPhone SE・12 mini など）は軽めから始め、カクついたら1段ずつ下げて覚える
let qSet = Number(read('mocha-pon-q')) || 0;
const SMALL = Math.min(screen.width, screen.height) <= 375, SHORT = Math.max(screen.width, screen.height) <= 667;
compact(SMALL || innerHeight < 600); // 小さい画面では、マスの少ない盤を使う
let fxAuto = Math.max(SMALL ? (SHORT ? 2 : 1) : 0, Number(read('mocha-pon-fx')) || 0), lag = 0;
const lite = () => (qSet ? qSet - 1 : fxAuto), few = () => !lite() || Math.random() < (lite() > 1 ? 0.3 : 0.6);
// 合体の時に盤へ出す文字
const COMBO = { dash2: 'ダブルロケット！', yarnDash: 'ばくだんロケット！', yarn2: 'でっかいばくだん！', bellDash: '虹ロケット！', bellYarn: '虹ばくだん！' };
const TOOLS = { punch: ['パンチ', '1マスこわす', 120], lane: ['ロケット', '横1列を消す', 180], mix: ['ふみふみ', '肉球でふんで並びをまぜる', 100] };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const EMPTY = () => ({ stars: {}, coins: 200, tools: { punch: 2, lane: 2, mix: 2 }, sound: 2, bgm: { town: 'home2', play: 'cozy' }, gift: '', login: 0, day: '', quest: {}, run: null,
  own: [], wear: {}, pals: ['tora'], team: ['tora'], walls: ['cream'], floors: ['wood'], goods: ['window', 'ball'], miss: {}, job: { n: 1, items: { slot: 2, lift: 2, mix: 2 } }, town: null, box: {}, parcel: {}, room: { wall: 'cream', floor: 'wood', items: { window: [0.24, 0.42], ball: [0.66, 0.92] }, owner: [0.74, 0.45] } });
let S = EMPTY(), TEST = false, onCloud = false;
const INF = 9999999, money = () => (TEST ? '∞' : S.coins);
// 古い版や一部だけのデータでも、足りない所を補って読む
const fill = (s) => { const e = EMPTY(); return s ? { ...e, ...s, tools: { ...e.tools, ...s.tools }, bgm: { ...e.bgm, ...s.bgm }, room: { ...e.room, ...s.room }, job: { ...e.job, ...s.job, items: { ...e.job.items, ...s.job?.items } }, run: s.run?.g ? s.run : null } : e; };
let atStart = true, saved = false; // スタート画面を開いているか、この端末にセーブがあったか
const store = () => { if (atStart && !saved) return false; /* 始める前の空のデータで、続きを上書きしない */ S.at = Date.now(); if (TEST) S.coins = INF; const ok = write(TEST ? TESTKEY : KEY, S); if (!TEST) push(S); return ok; };
const QUEST = [
  { k: 'cat', name: 'ブロックを200個消す', short: 'ブロック', need: 200, tool: 'punch' },
  { k: 'sp', name: '必殺を12回つかう', short: '必殺', need: 12, tool: 'lane' },
  { k: 'win', name: 'ステージを3回クリア', short: 'クリア', need: 3, tool: 'mix' },
];
const roll = () => { if (S.day !== today()) { S.day = today(); S.quest = { cat: 0, sp: 0, win: 0, took: [] }; } };
const count = (k, n = 1) => { roll(); const q = QUEST.find((e) => e.k === k), was = S.quest[k]; S.quest[k] += n; if (was < q.need && S.quest[k] >= q.need) toast(`お題クリア！「${q.name}」`); };
const next = () => { let n = 1; while (S.stars[n]) n++; return n; }; // 10000面より先も、終わりなく続く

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
const goalPiece = (k) => (k === 'big' ? { k, mini: 1 } : k === 'cbox' || k === 'chest' ? { k } : k === 'ice' ? { k, hp: 2, c: 1 } : k[0] === 'c' && k.length === 2 ? { k: 'cat', c: +k[1] } : { k, hp: 1, n: 1 });
const goalName = (k) => (k[0] === 'c' && k.length === 2 ? COLOR[+k[1]].name : { box: '段ボール', mat: '布団', balloon: '風船', fish: 'おさかな', mouse: 'ネズミ', web: 'からまり毛糸', ice: '氷', cbox: '色つき箱', chest: '宝箱', big: '大きな箱' }[k]);
const starSvg = (n, go) => `<div class="stars${go && !calm ? ' go' : ''}">` + [0, 1, 2].map((i) => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5.2 10.8 11.8 1.6-8.6 8.2 2.1 11.8L20 29.7 9.5 35.4l2.1-11.8L3 15.400l11.800-1.600z" fill="${i < n ? '#ffdb70' : '#f3e9d9'}" stroke="${i < n ? INK : '#cbb9a5'}" stroke-width="2.500" stroke-linejoin="round"/></svg>`).join('') + '</div>';

// ---- 題名の画面 ----
const song = (at) => music(S.bgm[at]);
const speaker = () => { const on = S.sound; const s = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" fill="currentColor"/>${on === 2 ? '<path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>' : on === 1 ? '<path d="M15.500 9a4.500 4.500 0 0 1 0 6"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`; for (const i of ['sound', 'sound2']) { $(i).innerHTML = s; $(i).setAttribute('aria-label', ['音なし', '効果音だけ', '音あり'][on]); } };
$('sound').onclick = $('sound2').onclick = () => { S.sound = (S.sound + 2) % 3; setSound(S.sound); speaker(); store(); if (!$('play').hidden) tip(['音なし', '効果音だけ', '音あり'][S.sound], 1100); };
// 主画面は街。3D が使えない端末だけ、題名の画面を使う
let no3d = false;
const home = () => { if (no3d) title(); else goTown(); };
const title = () => {
  roll(); dress(); $('room').hidden = $('town').hidden = $('job').hidden = true; $('home').hidden = false; $('play').hidden = $('fx').hidden = $('bed').hidden = true; hush(); fitCast(); song('town');
  $('coins').textContent = money();
  const n = next();
  $('go').innerHTML = S.run ? `つづきから<small>パズル ステージ${S.run.n}</small>` : `パズル<small>ステージ ${n}</small>`; $('gotown').innerHTML = `まちづくり<small>コイン ${S.coins}枚</small>`;
  $('go').onclick = () => { play.tap(); if (S.run) start(S.run.n, S.run); else brief(n); };
  $('daily').className = S.gift !== today() || QUEST.some((q) => S.quest[q.k] >= q.need && !S.quest.took.includes(q.k)) ? 'dot' : '';
};
const PAGE = 100;
$('stages').onclick = () => listing();
const listing = (at) => { // 100面ずつ見せる
  const n = next(), end = Math.max(COUNT, n), page = Math.max(0, Math.min(Math.ceil(end / PAGE) - 1, at ?? Math.floor((n - 1) / PAGE))), a = page * PAGE;
  open(`<h2>ステージ</h2><p>★ ${Object.values(S.stars).reduce((x, y) => x + y, 0)}　ぜんぶで${COUNT}面</p><div class="pager"><button id="pp" aria-label="前の100面" ${page ? '' : 'disabled'}>◀︎</button><b>${a + 1}〜${Math.min(end, a + PAGE)}</b><button id="pn" aria-label="次の100面" ${(page + 1) * PAGE < end ? '' : 'disabled'}>▶︎</button></div><div class="lvs">` + Array.from({ length: Math.min(PAGE, end - a) }, (_, i) => { const k = a + i + 1, s = S.stars[k] || 0; return `<button data-n="${k}" class="pop ${k === n && !s ? 'now' : rankOf(k) > 2 ? 'top' : rankOf(k) > 1 ? 'hard' : ''}" ${k > n ? 'disabled' : ''} aria-label="ステージ${k} 星${s}">${k}<small>${'★'.repeat(s)}</small></button>`; }).join('') + '</div>', close);
  card.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => brief(+b.dataset.n))); $('pp').onclick = () => { play.tap(); listing(page - 1); }; $('pn').onclick = () => { play.tap(); listing(page + 1); };
  if (at === undefined) card.querySelector('.now')?.scrollIntoView({ block: 'center' });
};
// ログインボーナス。7日で1周。休んでも、続きの日から押せる
const BONUS = [{ coin: 100 }, { coin: 120 }, { coin: 100, tool: 'punch' }, { coin: 150 }, { coin: 100, tool: 'lane' }, { coin: 200 }, { coin: 500, tool: 'all' }];
const claimable = (q) => S.quest[q.k] >= q.need && !S.quest.took.includes(q.k);
const login = (after = close) => {
  roll(); const got = S.gift === today(), n = (S.login || 0) % 7, at = got ? (n + 6) % 7 : n, prize = (b) => `<b ${mark({ k: 'coin' })}>${b.coin}</b>${b.tool ? `<b ${mark({ k: b.tool === 'all' ? 'mix' : b.tool })}>${b.tool === 'all' ? '道具3種' : TOOLS[b.tool][0]}</b>` : ''}`;
  open(`<h2>ログインボーナス</h2><p>${got ? '今日の分は受け取りました。また明日にゃ！' : `<b>${at + 1}日目</b>のごほうびがあるにゃ！`}</p><div class="cal">` + BONUS.map((b, i) => { const done = i < at || (got && i === at); return `<div class="day${done ? ' done' : ''}${i === at ? ' now' : ''}${i === 6 ? ' wide7' : ''}"><small>${i === at ? '今日' : `${i + 1}日目`}</small>${prize(b)}${done ? '<i class="stamp"></i>' : ''}</div>`; }).join('') + `</div><button class="big pop" id="g">${got ? 'とじる' : '受け取る'}</button><p class="fine">毎日0時に次のごほうびになります。休んでも続きから進みます。</p>`, after);
  card.querySelectorAll('.stamp').forEach((e) => e.append(stampIcon()));
  $('g').onclick = got ? after : () => {
    if (S.gift === today()) return after(); const b = BONUS[at]; S.gift = today(); S.login = (S.login || 0) + 1; S.coins += b.coin; for (const k of b.tool === 'all' ? Object.keys(TOOLS) : b.tool ? [b.tool] : []) S.tools[k]++; store(); for (const c of ['coins', 'coins2', 'coins3']) $(c).textContent = money();
    const d = card.querySelector('.now'), s = document.createElement('i'); s.className = 'stamp hit'; s.append(stampIcon()); d.classList.add('done'); d.append(s); play.ring(); setTimeout(() => play.buy(), 180); $('g').disabled = true; $('g').textContent = `コイン +${b.coin}${b.tool ? '・道具もゲット！' : ''}`; const me = $('g'); setTimeout(() => { if ($('g') === me) after(); }, 1500);
  };
};
const stampIcon = () => { const c = document.createElement('canvas'); c.width = c.height = 96; const q = c.getContext('2d'); q.translate(48, 50); q.rotate(-0.25); drawPaw(q, 0, 0, 74, '#ff6f86'); return c; };
// 起動した時と、日付が変わって戻ってきた時に出す
let later = ''; // ×で閉じた日は、もう自動では出さない（お題をタップすれば受け取れる）
const greet = () => { if (atStart || TEST || later === today() || (!$('town').hidden && $('tbar').hidden) || S.gift === today() || !veil.hidden || telling || !$('play').hidden || !$('room').hidden) return; if (!$('home').hidden || !$('town').hidden) login(() => { later = today(); close(); if ($('town').hidden) home(); else townHud(); }); };
const daily = () => {
  roll(); const got = S.gift === today();
  open(`<h2>おくりもの</h2><div class="q"><span ${mark({ k: 'coin' })}></span><div>ログインボーナス<br><small>${got ? 'また明日にゃ！' : '今日の分があります'}</small></div><button id="g" ${got ? '' : 'class="hot"'}>${got ? '見る' : 'もらう'}</button></div><h3>今日のお題</h3>` + QUEST.map((q) => { const v = Math.min(q.need, S.quest[q.k]), t = S.quest.took.includes(q.k); return `<div class="q"><span ${mark({ k: q.tool })}></span><div>${q.name}<br><small>ごほうび：${TOOLS[q.tool][0]} 1個</small><div class="meter"><i style="width:${(v / q.need) * 100}%"></i></div></div><button data-q="${q.k}" ${t || v < q.need ? 'disabled' : ''}>${t ? '受取済' : v < q.need ? `${v}/${q.need}` : 'もらう'}</button></div>`; }).join('') + '<p>お題は毎日0時に入れかわります。</p>', () => { close(); home(); });
  $('g').onclick = () => login(daily);
  card.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => { const q = QUEST.find((e) => e.k === b.dataset.q); if (!claimable(q)) return; S.quest.took.push(q.k); S.tools[q.tool]++; play.ring(); store(); daily(); }));
};
// 町の左上のお題
let questSig = '';
const questBoard = () => {
  const box = $('quest'), hide = TEST || $('tbar').hidden; if (box.hidden !== hide) box.hidden = hide; if (hide) return;
  const sig = S.day + JSON.stringify(S.quest); if (sig === questSig) return; questSig = sig; roll(); const left = QUEST.filter((q) => !S.quest.took.includes(q.k)), ready = left.some(claimable);
  box.classList.toggle('ready', ready); box.innerHTML = `<b>${ready ? 'ごほうびを受け取る' : left.length ? '今日のお題' : '今日のお題 ぜんぶ達成！'}</b>` + left.map((q) => { const v = Math.min(q.need, S.quest[q.k]), ok = claimable(q); return `<span class="${ok ? 'ok' : ''}"><em ${mark({ k: q.tool })}></em><span>${q.short}<i><u style="width:${(v / q.need) * 100}%"></u></i></span><strong>${ok ? 'OK' : `${v}/${q.need}`}</strong></span>`; }).join(''); box.querySelectorAll('[data-i]').forEach((e) => e.append(icon(JSON.parse(e.dataset.i))));
};
let toastT = 0; const toast = (t) => { const e = $('toast'); e.textContent = t; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; clearTimeout(toastT); toastT = setTimeout(() => (e.hidden = true), 2800); };
$('daily').onclick = daily; $('quest').onclick = () => { play.tap(); daily(); };
$('about').onclick = () => open(`<h2>遊び方</h2><div class="how"><p>同じ色が3個以上つながった所をタップ。目標を集めたらクリアです。</p><ul>
<li ${mark({ k: 'dash', d: 'h', c: 0 })}><span><b>ロケット</b>：5個以上で登場。1列を消して飛ぶ</span></li><li ${mark({ k: 'yarn', c: 2 })}><span><b>爆弾</b>：7個以上。まわり1マス（3×3）を消す。爆弾どうしなら3マス先まで</span></li><li ${mark({ k: 'bell', c: 3 })}><span><b>にじ玉</b>：9個以上。くじで選ばれた1色のブロックをぜんぶ消す。爆弾やロケットと合体すると、その色のブロックが全部、爆弾やロケットに変わる</span></li></ul><p>ブロックの絵がロケットなどに変わったら、押すとそれができる合図です。</p><p>必殺どうしがとなり合うと、合体してもっと派手になります。</p><p><b>おたすけ</b>：同じ面で2回失敗すると、次から必殺が最初に置かれます。失敗が続くほど増え、クリアすると元に戻ります。</p>
<ul><li ${mark({ k: 'box', hp: 1 })}><span>となりで消すか、ロケットや爆弾を当てるとこわれる。リボンつきは2回</span></li><li ${mark({ k: 'mat', n: 1 })}><span>その場所のブロックを消すとはがれる。桃色は2枚</span></li><li ${mark({ k: 'fish' })}><span>いちばん下まで落とす</span></li><li ${mark({ k: 'mouse' })}><span><b>ネズミ</b>：1手ごとに、押した所から遠くへ逃げる。すみへ追いつめて、となりで消す</span></li><li ${mark({ k: 'web' })}><span><b>からまり毛糸</b>：となりで消すとほどける。1つもほどけなかった手は、1マス広がる</span></li><li ${mark({ k: 'ice', hp: 2, c: 3 })}><span><b>氷</b>：となりで2回消すととける。中のブロックは、とけるまで動かない</span></li><li ${mark({ k: 'cbox', c: 0 })}><span><b>色つき箱</b>：となりで同じ色を消すとこわれる。必殺ならどの色でもこわせる</span></li><li ${mark({ k: 'key' })}><span><b>鍵と宝箱</b>：鍵をいちばん下か、宝箱の上まで落とすと開き、ロケットになる</span></li><li ${mark({ k: 'big', mini: 1 })}><span><b>大きな箱</b>：数字の分だけ、となりで消すとこわれる。大きい塊ほど一度にへる</span></li></ul><p><b>ベルト</b>：1手ごとに、その段が矢印の向きへ1マス動く。はしのブロックは反対がわから出てくる。</p><p><b>ワープ穴</b>：穴に落ちたブロックは、同じ色の穴の下から出てくる。</p>
<h3>セーブ</h3><p>メニューの「セーブ・引き継ぎ」で、別のブラウザや端末へ続きを移せます。</p><h3>まちづくり</h3><p>最初の画面が町です。パズルで稼いだコインで、つぎの建物を順番に建てていきます。右上の矢印で町を回せます。建てるとお話が進み、章が終わると土地が広がります。お客さんがレジでお会計すると、コインが増えます。見えないお店の分も入ります。おるすばん中も、3時間分までたまります。公園やおうちは、パズルとアルバイトのごほうびを増やします。</p><p>パン屋・ラーメン屋・郵便局などには、アイテムづくりをお願いできます。右上のコインを押すと、まとめてお願いできます。</p><h3>アルバイト</h3><p>「アルバイトする」では、おむかえ係の仕事でコインをかせげます。バッグを矢印の向きに出して、同じ色のお客さんを入れます。</p><p>「おへや」では服・友達・家具を買えます。部屋の家具やかいぬしをタップすると、もちゃが遊びに行きます。友達は、町におうちを建てると呼べる数が増えます。</p><h3>出典</h3><p>猫「もちゃ」の元の姿：<a href="https://knoro-hue.github.io/shukkin-musou/" target="_blank" rel="noopener">出勤無双</a>。3D表示：three.js（MIT License）。BGM（CC0・OpenGameArt）：${SONGS.map((s) => `${s[5]}「${s[4]}」`).join('、')}。</p><p>もちゃの声：<a href="https://soalunashosya.jimdofree.com/" target="_blank" rel="noopener">フリーボイス素材屋すぱらんど。/すぱるな瀟洒</a></p></div>`, close);
const RANK = { 2: 'むずかしい', 3: 'ちょうムズ！' };
const brief = (n, off = close) => {
  const lv = level(n), go = () => { close(); start(n); }, news = Object.values(DEBUT).includes(n);
  open(`<h2>ステージ ${n}</h2>${news ? '<p class="rank new">あたらしい仕掛け！</p>' : ''}${RANK[lv.rank] ? `<p class="rank r${lv.rank}">${RANK[lv.rank]}<small>コイン ${lv.rank}倍</small></p>` : ''}${starSvg(S.stars[n] || 0)}<div class="want">${Object.entries(lv.goals).map(([k, v]) => `<span ${mark(goalPiece(k))}>${v}</span>`).join('')}</div><p>${lv.moves}手以内に集めよう</p>${helpOf(n) ? `<p class="goal">おたすけ：${helpText(helpOf(n))}</p>` : ''}${S.run ? '<p>途中のステージは消えます。</p>' : ''}<button class="big pop" id="ok">スタート</button>`, off);
  $('ok').onclick = () => { play.tap(); go(); };
};

// ---- もちゃの実況 ----
const pet = new Pet('mocha'), crew = {}, pals = [];
const dress = () => { pet.wear = S.wear.mocha; pals.length = 0; S.team.forEach((c, i) => { crew[c] ??= new Pet(c, i + 1); crew[c].wear = S.wear[c]; pals.push({ p: crew[c] }); }); };
let lesson = '', bubble = 0, quiet = 0, rank = 0; const lastLine = {};
const text = (t) => { if (t) $('tip').textContent = t.length > 13 ? t.replace('、', '、\n') : t; $('tip').classList.toggle('off', !t); };
const tip = (t, ms = 0) => { if (ms) { text(t); bubble = performance.now() + ms; rank = 5; quiet = bubble; } else { lesson = t; if (performance.now() > bubble || t) text(t); } };
// pri が高いほど、しゃべっている途中でも割りこむ
const say = (key, pri = 1) => {
  const a = VOICE[key]; if (!a) return false; // せりふがあるのは、必殺を発動した時（1つだけでも合体でも）と、クリアした時だけ
  const t = performance.now(); if (t < quiet && pri <= rank) return false;
  let i = Math.floor(Math.random() * a.length); if (a.length > 1 && i === lastLine[key]) i = (i + 1) % a.length; lastLine[key] = i;
  rank = pri; quiet = t + a[i][2] * 1000 + 220; bubble = Math.max(t + 1500, quiet + 300); voice(a[i]); text(a[i][0]); return true;
};
$('poke').onclick = () => { idle = now; pet.kick(1.4); play.pop(3); if (!over) mood('wow', 0.9); };

// ---- 盤 ----
let g = $('fx').getContext('2d'); // 描く先。煙を描く間だけ、別の紙に替える
const fx = $('fx'), bed = $('bed'), board = $('board');
let nova = null, shards = [], orb = null, G = null, V = new Map(), busy = false, over = false, now = 0, cell = 40, ox = 0, oy = 0, dpr = 1, shown = {}, line = [], bits = [], runs = [], flies = [], rings = [], glow = [], mats = [], tool = null, shake = 0, flash = null, dim = 0, dimTo = 0, slow = 0, words = [], booms = [], marks = [], lastHit = -9, blasts = 0, many = 1, idle = 0, cur = null, token = 0, nag = 0;
const see = (p, x, y, o = {}) => { const v = { p, x, y, vy: 0, s: 1, sv: 0, amp: 0, lt: 9, wait: 0, ty: y, ...o }; V.set(p, v); return v; };
const px = (x) => ox + (x + 0.5) * cell, py = (y) => oy + (y + 0.5) * cell;
let innerWidth0 = innerWidth, innerHeight0 = innerHeight;
const fit = () => {
  fitCast(); if (!G || $('play').hidden) return;
  const b = board.getBoundingClientRect(), z = fx.getBoundingClientRect(); innerWidth0 = innerWidth; innerHeight0 = innerHeight; dpr = Math.min([2, 1.6, 1.4][lite()], devicePixelRatio || 1);
  fx.width = innerWidth * dpr; fx.height = innerHeight * dpr; fx.style.width = innerWidth + 'px'; fx.style.height = innerHeight + 'px';
  cell = Math.floor(Math.min((b.width - 14) / G.w, (b.height - 20) / G.h, 64));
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
  const all = (grow, col, rad) => { c.fillStyle = col; for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) if (!G.hole[y][x] || gate(x, y)) { c.beginPath(); c.roundRect(x * cell - grow, y * cell - grow, cell + grow * 2, cell + grow * 2, rad); c.fill(); } };
  const gate = (x, y) => /[PQ]/.test(G.lv.map[y][x]);
  all(10, INK, 17); all(7, '#fffaf1', 14); all(2, '#efdfca', 9);
  for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) if (!G.hole[y][x]) { c.fillStyle = '#f7ebda'; c.beginPath(); c.roundRect(x * cell + 1.5, y * cell + 1.5, cell - 3, cell - 3, cell * 0.25); c.fill(); }
  for (const [y, d] of G.belt) { // ベルト
    c.fillStyle = '#8c93a8'; c.beginPath(); c.roundRect(-4, y * cell + 1, G.w * cell + 8, cell - 2, cell * 0.2); c.fill(); c.fillStyle = '#b9c0d4'; c.fillRect(-2, y * cell + cell * 0.1, G.w * cell + 4, cell * 0.8); c.strokeStyle = '#fff'; c.lineWidth = cell * 0.13; c.lineCap = c.lineJoin = 'round';
    for (let x = 0; x < G.w; x++) { const X = (x + 0.5) * cell, Y = (y + 0.5) * cell, a = cell * 0.17 * d; c.beginPath(); c.moveTo(X - a, Y - cell * 0.24); c.lineTo(X + a, Y); c.lineTo(X - a, Y + cell * 0.24); c.stroke(); }
    c.fillStyle = '#f0657b'; for (const X of [-9, G.w * cell + 9]) { c.beginPath(); c.moveTo(X + 6 * d, (y + 0.5) * cell); c.lineTo(X - 5 * d, (y + 0.5) * cell - 8); c.lineTo(X - 5 * d, (y + 0.5) * cell + 8); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
  }
  for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) if (gate(x, y)) { // ワープ穴。同じ色どうしがつながる
    const X = (x + 0.5) * cell, Y = (y + 0.5) * cell, [a, b, d] = G.lv.map[y][x] === 'P' ? ['#6b4fc9', '#a98bff', '#e2d6ff'] : ['#1f8f86', '#58cfc2', '#d2fbf4']; c.fillStyle = INK; c.beginPath(); c.arc(X, Y, cell * 0.47, 0, 7); c.fill(); c.fillStyle = b; c.beginPath(); c.arc(X, Y, cell * 0.42, 0, 7); c.fill(); c.fillStyle = a; c.beginPath(); c.arc(X, Y, cell * 0.31, 0, 7); c.fill(); c.strokeStyle = d; c.lineWidth = cell * 0.06; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, r = cell * 0.36 * (1 - t * 0.9), k = t * 11; c[i ? 'lineTo' : 'moveTo'](X + Math.cos(k) * r, Y + Math.sin(k) * r); } c.stroke();
  }
};
const hud = () => {
  $('mvn').textContent = G.moves; $('mv').classList.toggle('low', G.moves <= 5);
  $('tools').innerHTML = ''; for (const k in TOOLS) { const b = document.createElement('button'), n = S.tools[k]; b.className = 'tool' + (tool === k ? ' on' : ''); b.append(icon({ k }), TOOLS[k][0]); b.setAttribute('aria-label', `${TOOLS[k][0]}：${TOOLS[k][1]}。${n ? `のこり${n}` : `${TOOLS[k][2]}コイン`}`); const i = document.createElement('i'); i.textContent = n || `${TOOLS[k][2]}枚`; if (!n) i.className = 'buy'; b.append(i); b.onclick = () => use(k); $('tools').append(b); }
};
const goals = () => { $('goals').innerHTML = ''; for (const k in shown) { const d = document.createElement('div'); d.className = 'goal pop'; d.id = 'g-' + k; d.title = goalName(k); const t = document.createElement('span'); d.append(icon(goalPiece(k)), t); $('goals').append(d); tick(k); } };
const tick = (k) => { const d = $('g-' + k); if (!d) return; d.lastChild.textContent = shown[k] > 0 ? shown[k] : 'OK'; d.classList.toggle('done', shown[k] <= 0); };
const LESSON = { 1: '同じ色が3個以上つながった所をタップ！', 2: '5個以上でロケットができるよ', 3: '7個で爆弾、9個でにじ玉！', 4: '段ボールは、となりを消すとこわれるよ', 6: '必殺どうしをくっつけてタップ！', 7: '布団は、その場所を消すとはがれるよ', 11: 'おさかなは、いちばん下まで落とそう', 12: '風船は、となりを消すと割れるよ', 21: 'ネズミは逃げるよ、となりを消そう', 36: '毛糸は広がるよ、となりを消そう', 51: '氷は、となりを2回消すととけるよ', 66: '色つき箱は、同じ色で消そう', 81: '鍵を下まで落とすと宝箱が開くよ', 96: '大きな箱は、数字の分だけ消そう', 111: 'ベルトは、1手ごとに動くよ', 126: 'ワープ穴は、同じ色の穴とつながるよ' };
// 同じ面で失敗が続いたら、はじめから必殺を置く。[置く物, ふやす手数]。クリアすると、もとに戻る
const HELP = [null, null, [['dash', 'yarn'], 0], [['dash', 'yarn', 'dash'], 2], [['bell', 'yarn', 'dash'], 3], [['bell', 'yarn', 'dash', 'yarn'], 5]], HNAME = { dash: 'ロケット', yarn: '爆弾', bell: 'にじ玉' };
const helpOf = (n) => HELP[Math.min(HELP.length - 1, S.miss[n] || 0)], helpText = (h) => [...new Set(h[0])].map((k) => HNAME[k] + (h[0].filter((e) => e === k).length > 1 ? '2つ' : '')).join('と') + (h[1] ? `、+${h[1]}手` : '');
const start = (n, saved) => {
  token++; wake(); const lv = level(n); if (saved && (saved.v || 1) !== lv.v) saved = null; // 面の中身が変わっていたら、はじめから
  try { G = saved ? Game.load(lv, saved.g) : new Game(lv, (Math.random() * 2 ** 32) >>> 0); } catch { G = new Game(lv, Date.now() >>> 0); saved = null; }
  const aid = saved ? null : helpOf(n), aided = aid ? G.gift(...aid) : [];
  V = new Map(); line = []; bits = []; runs = []; flies = []; rings = []; glow = []; words = []; booms = []; marks = []; lastHit = -9; blasts = 0; orb = null; stomps = []; debris = []; shards = []; nova = null; tilt = 0; bed.style.transform = ''; flash = null; dim = dimTo = slow = 0; tool = null; busy = over = false; cur = null; idle = now; shake = 0; nag = 0; lesson = ''; bubble = quiet = 0;
  shown = { ...G.goals }; mats = G.mat.map((r) => [...r]);
  G.grid.forEach((r, y) => r.forEach((p, x) => { const b = p?.k === 'big' ? 0.5 : 0; if (p && (!b || (p.x === x && p.y === y))) see(p, x + b, (saved ? y : y - G.h - 1) + b, { ty: y + b, wait: saved ? 0 : x * 0.03 + (G.h - 1 - y) * 0.035 }); }));
  dress(); $('home').hidden = $('town').hidden = true; $('play').hidden = fx.hidden = bed.hidden = false; $('lvname').textContent = `ステージ ${n}`; song('play');
  goals(); hud(); fit(); hints(); mood('sit', 0); text(''); tip(LESSON[n] && !S.stars[n] ? LESSON[n] : ''); if (aid) { const id = token; tip(`おたすけ！ ${helpText(aid)}`, 2600); wait(1100).then(() => { if (id !== token) return; play.make(); for (const [x, y] of aided) { rings.push({ x, y, t: 0, l: 0.6, R: 1.8, c: '#ffe27a' }); puff(x, y, '#ffe066', 8); } }); }
  S.run = { n, v: lv.v, g: G.save() }; store(); if (saved) check();
};
const hints = (off) => { for (const v of V.values()) v.was = v.h, v.h = null; if (!off) for (const q of G.groups()) { const f = !q.sp && giftFor(q.cells.length); if (f) for (const [x, y] of q.cells) V.get(G.grid[y][x]).h = f; } for (const v of V.values()) if (v.h && v.h !== v.was) v.sv += 2.2; };
const mood = (p, s) => { const m = p === 'sit' ? 'idle' : p === 'swipe' ? 'point' : p; if (pet.mood === m) { pet.until = s ? pet.t + s : 0; return; } pet.set(m, s); }; // 同じポーズ中は、やり直さない
const wait = (ms) => new Promise((r) => line.push({ at: now + ms / 1000, f: r }));
const puff = (x, y, c, n = 7) => { if (calm) n = 2; else if (lite()) n = Math.ceil(n * (lite() > 1 ? 0.35 : 0.6)); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * 5; spark(thick(), { x: px(x), y: py(y), z: Math.random() < 0.3 && tilt > 0.1 ? 1.6 : 0, vx: Math.cos(a) * v * cell, vy: Math.sin(a) * v * cell - cell * 2, t: 0, l: 0.45 + Math.random() * 0.25, c, r: (0.06 + Math.random() * 0.08) * cell, k: i % 3, a: Math.random() * 6 }); } };
let fogG = null, fogS = null;
const word = (s, x, y, size, c, l = 0.95) => words.push({ s, x: Math.max(size * 1.4, Math.min(innerWidth - size * 1.4, px(x))), y: py(y), size, c, t: 0, l, r: (Math.random() - 0.5) * 0.2 });
const PUFF = { balloon: '#ffb27c', mouse: '#c6d0e0', web: '#f6a5bd', cbox: '#fffaf1' };
// 「どっかーん！」は、いつも1つだけ。盤の上に出し、爆発が増えるほど大きくする
const bang = (n) => { blasts += n; const size = Math.min(60, 32 + 9 * Math.log2(blasts)); words = words.filter((w) => w.s !== 'びゅーん！'); const w = words.find((q) => q.bang); if (w) { w.size = size; w.t = Math.min(w.t, 0.12); } else words.push({ s: 'どっかーん！', bang: 1, x: px(G.w / 2 - 0.5), y: oy - cell * 0.15, size, c: '#ffb347', t: 0, l: 1.3, r: -0.04 }); };
// できごとを、時刻どおりに画面へ出す
const show = (ev) => {
  let end = 0, pops = 0; blasts = 0; many = Math.max(1, ev.reduce((n, e) => n + (e.e === 'boom' ? (e.R > 2 ? 3 : 1) : 0), 0)); // 同時に爆発する数。多いほど、1つずつの演出を控えめにする
  for (const e of ev) {
    end = Math.max(end, e.t); if (e.was) { const v = V.get(e.p); if (v) v.hp ??= e.was; } // 残りの数は、当たった瞬間に変える
    line.push({ at: now + e.t / 1000, f: () => {
      const v = e.p && V.get(e.p); if (v && e.was) v.hp = e.hp || undefined;
      switch (e.e) {
        case 'pop': if (v) { if (e.to) Object.assign(v, { go: e.to, gt: 0 }); else if (nova && !calm && few()) { shatter(e.p, v.x, v.y); V.delete(e.p); } else { v.pop = 0; if (dimTo) marks.push({ x: e.x, y: e.y, t: 0, c: PUFF[e.p.k] || COLOR[e.p.c]?.bg || '#ffe066' }); const q = runs.filter((r) => (r.d === 'h' ? r.y === v.y && (v.x - r.x) * r.k >= 0 : r.x === v.x && (v.y - r.y) * r.k >= 0)).pop(), w = booms[booms.length - 1]; const near = Math.random() < 0.22, fling = (vx, vy) => { debris.push({ p: e.p, x: px(v.x), y: py(v.y), vx: vx * cell, vy: vy * cell, vz: (near ? 17 : 8 + Math.random() * 5) * cell, h: thick(), t: 0, r: 0, w: (Math.random() - 0.5) * 9, f: Math.random() * 1.5, s: 7 + Math.random() * 8 }); V.delete(e.p); }, R = () => (Math.random() - 0.5) * 2.5; if (!calm && !(many > 9 && Math.random() < 0.5)) { if (q) q.d === 'h' ? fling(q.k * 3.2, R()) : fling(R(), q.k * 3.2); else if (w && w.t < 0.5) { const l = Math.hypot(v.x - w.x, v.y - w.y) || 1; fling(((v.x - w.x) / l) * 7 + R(), ((v.y - w.y) / l) * 7 + R()); } else if (dimTo) fling(R(), R()); }  puff(v.x, v.y, PUFF[e.p.k] || COLOR[e.p.c].bg, many > 9 ? 3 : 6); } } if (nova) play.crush(nova.n++); else play.pop(pops++); break;
        case 'make': see(e.p, e.x, e.y, { s: 0.1 }); play.make(); rings.push({ x: e.x, y: e.y, t: 0, l: 0.4, R: 1.4, c: '#fff' }); mood('wow', 1.2); break;
        case 'merge': if (v) Object.assign(v, { go: e.to, gt: 0, slow: 1 }); dimTo = 1; if (!orb) orb = { x: e.to[0], y: e.to[1], t: 0, l: 1.15 }; break;
        case 'turn': V.delete(e.old); see(e.p, e.x, e.y, { s: 0.3 }); play.pop(pops++); puff(e.x, e.y, '#fff', 3); break;
        case 'charge': { const o = v || see(e.p, e.x, e.y); o.ch = 0; o.cl = e.len / 1000; o.go = undefined; dimTo = 1; play.charge(e.len / 1000); line.push({ at: now + (e.len / 1000) * 0.55, f: () => { play.make(); shake = Math.max(shake, 0.18); if (many < 10) rings.push({ x: e.x, y: e.y, t: 0, l: 0.45, R: 1.5, c: COLOR[e.p.c]?.hi || '#fff' }); if (many < 10) puff(e.x, e.y, '#fff', 4); } }); break; }
        case 'use': V.delete(e.p); count('sp'); break;
        case 'combo': orb = null; count('sp'); shake = 0.5; dimTo = 1; flash = { t: 0, l: 0.35, c: '#fff' }; if (e.kind !== 'nova') word(COMBO[e.kind], G.w / 2 - 0.5, -0.75, 34, '#ffe066', 1.5); say('go', 6); rings.push({ x: e.x, y: e.y, t: 0, l: 0.5, R: 3, c: '#ffe27a' }); break;
        case 'run': for (const k of [-1, 1]) runs.push({ d: e.d, k, x: e.x, y: e.y, c: e.c, t: 0, st: e.s / 1000 }); glowBand(e); shake = Math.max(shake, 0.22); if (!words.some((w) => w.s === 'びゅーん！' || w.bang || w.c === '#ffe066')) word('びゅーん！', e.x, e.y - 0.9, 34, '#a8e4ff', 1.4); play.run(); break;
        case 'boom': booms.push({ x: e.x, y: e.y, R: e.R + 0.5, t: 0, l: e.l }); shake = Math.max(shake, 0.15); line.push({ at: now + e.l * 0.2, f: () => { const k = many > 9 ? 4 : many > 3 ? 7 : 12, big = e.R > 2; puff(e.x, e.y, '#ffb347', k); puff(e.x, e.y, '#ffe066', k); puff(e.x, e.y, '#fff', k >> 1); shake = Math.min(1, Math.max(shake, 0.4) + (big ? 0.6 : many > 9 ? 0.12 : 0.35)); /* 一瞬だけ光って、時間が止まる。続けて起きる時は間をあける */ if (now - lastHit > 0.5) { lastHit = now; flash = { t: 0, l: 0.16, c: '#fff6d8' }; slow = big ? 0.09 : 0.05; } rings.push({ x: e.x, y: e.y, t: 0, l: 0.42, R: e.R + (big ? 2.2 : 1.3), c: '#fff' }); if (!words.some((w) => w.c === '#ffe066')) bang(e.R > 2 ? 3 : 1); } }); play.boom(); break;
        case 'nova': nova = { x: e.x, y: e.y, t: 0, lead: e.lead, k: e.k, n: 0 }; dimTo = 1; shake = 0.3; word('ぜんぶ消えるにゃー！', G.w / 2 - 0.5, G.h * 0.14, 31, '#ffc2cb', 2); play.nova(); for (let i = 0; i < 7; i++) line.push({ at: now + e.lead + i * 0.25, f: () => (shake = Math.max(shake, 0.28 + i * 0.03)) }); break;
        case 'ring': see({ k: 'bell', c: e.c, tmp: 1 }, e.x, e.y, { life: e.all + 0.35, all: e.all + 0.35, ring: 1 }); e.cells.forEach(([x, y], n) => glow.push({ x: e.x, y: e.y, a: x, b: y, t: -(e.when[n] - 0.42), c: RAINBOW[n % 6], bend: n % 2 ? 1 : -1 })); play.ring(); flash = { t: 0, l: 0.4, c: '#fff' }; if (!words.some((w) => w.c === '#ffe066')) word('みーんな集まれ！', G.w / 2 - 0.5, e.y - 1.2, 34, '#d9c2ff', 1.5); break;
        case 'box': puff(e.x, e.y, '#d99b58', 8); play.box(); if (e.hp <= 0) { if (nova && !calm) shatter(e.p, e.x, e.y); V.delete(e.p); } else if (v) v.sv += 5; break;
        case 'mat': mats[e.y][e.x] = e.n; puff(e.x, e.y, '#fff6e4', 6); break;
        case 'flee': { const o = V.get(e.o), [a, b] = e.to; if (v) Object.assign(v, { fx: v.x, fy: v.y, ft: 0, x: a, y: b, ty: b }); if (o) Object.assign(o, { fx: o.x, fy: o.y, ft: 0, x: e.x, y: e.y, ty: e.y }); play.flee(); break; }
        case 'grow': V.delete(e.old); see(e.p, e.x, e.y, { s: 0.2 }); shown.web = (shown.web || 0) + 1; tick('web'); puff(e.x, e.y, '#f6a5bd', 5); play.grow(); break;
        case 'belt': e.row.forEach((p, x) => { const w = p && V.get(p), a = (x + e.d + G.w) % G.w; if (w) Object.assign(w, { fx: a - e.d, fy: e.y, ft: 0, x: a, y: e.y, ty: e.y, wy: 0 }); }); play.belt(); break;
        case 'ice': if (v) v.sv += 5; puff(e.x, e.y, '#d6f3ff', 6); play.ice(); break;
        case 'thaw': V.delete(e.old); see(e.p, e.x, e.y, { s: 0.75 }); puff(e.x, e.y, '#bfeaff', 10); play.ice(); break;
        case 'big': puff(e.x + 0.5, e.y + 0.5, '#d99b58', e.hp ? 8 : 26); play.box(); if (e.hp) { if (v) v.sv += 3; } else { if (nova && !calm) shatter(e.p, e.x + 0.5, e.y + 0.5); V.delete(e.p); rings.push({ x: e.x + 0.5, y: e.y + 0.5, t: 0, l: 0.5, R: 2.4, c: '#ffe27a' }); shake = Math.max(shake, 0.35); } break;
        case 'open': glow.push({ x: e.from[0], y: e.from[1], a: e.x, b: e.y, t: 0.01, c: '#ffd65c', bend: 1 }); V.delete(e.old); see(e.p, e.x, e.y, { s: 0.3 }); puff(e.x, e.y, '#ffe066', 14); rings.push({ x: e.x, y: e.y, t: 0, l: 0.5, R: 2, c: '#ffe27a' }); play.make(); break;
        case 'catch': if (v) V.delete(e.p); play.ring(); break;
        case 'goal': if (e.key[0] === 'c' && e.key.length === 2) count('cat'); if (e.hit && $('g-' + e.key)) { const r = $('g-' + e.key).firstChild.getBoundingClientRect(); const s = proj(px(e.x), py(e.y)); flies.push({ x: s[0], y: s[1], a: r.left + r.width / 2, b: r.top + r.height / 2, t: 0, key: e.key, p: goalPiece(e.key), side: Math.random() - 0.5, star: nova && !calm ? RAINBOW[Math.floor(Math.random() * 6)] : null }); } break;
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
    for (const f of fall) { const v = V.get(f.p) || see(f.p, f.x, f.from); v.ty = f.to; v.x = f.x; v.wx = f.x0; v.wy = f.wy || 0; v.wait = (G.h - f.to) * 0.014; far = Math.max(far, f.to - f.from); }
    if (fall.length) { while (!flat()) { await wait(0.1); if (id !== token) return; } play.land(); }
    if (!ev.length) break;
    await wait(show(ev) + 120); if (id !== token) return;
  }
};
const turn = async (ev, extra = 20) => {
  const id = token, low = G.moves; busy = true; idle = now; nag = 0; hints(true); hud(); S.run = { n: G.lv.n, v: G.lv.v, g: null };
  await wait(show(ev) + extra); dimTo = 0; if (id !== token) return;
  await drop(id); if (id !== token) return;
  const more = G.after(); if (more.length) { await wait(show(more) + 300); if (id !== token) return; if (G.belt.length) { await drop(id); if (id !== token) return; } } // ネズミが逃げ、毛糸が広がる
  S.run = { n: G.lv.n, v: G.lv.v, g: G.save() }; store();
  if (!G.won()) { if (low === 5) { mood('worry', 1.8); } else if (low === 1) { mood('worry', 3); } }
  await check(id);
};
const check = async (id = token) => {
  if (G.won()) return finish(id);
  if (G.moves <= 0) { over = true; await wait(500); if (id === token) failed(); return; }
  if (!G.trio()) { busy = true; const had = G.anyMove(); await wait(250); if (id !== token) return; if (G.shuffle() || !had) { fresh(); remix(); await wait(KNEAD * 1000 + 60); } }
  if (id !== token) return; S.run = { n: G.lv.n, v: G.lv.v, g: G.save() }; hints(); busy = false; hud();
};
const fresh = () => G.grid.forEach((r, y) => r.forEach((p, x) => { if (p && !V.has(p)) see(p, x, y); })) || V.forEach((v, p) => { if (!G.grid.some((r) => r.includes(p))) V.delete(p); }); // シャッフルで入れかわったもの
// ふみふみ。たくさんの肉球が左右交互にふみ、ひとふみごとにブロックが動く
const KNEAD = 1.9, BEATS = 6; let stomps = [];
const remix = () => {
  G.grid.forEach((r, y) => r.forEach((p, x) => { const v = p && p.k !== 'big' && V.get(p); if (v && (v.x !== x || v.y !== y)) Object.assign(v, { mx: v.x, my: v.y, x, y, ty: y, mt: 0, bend: Math.random() < 0.5 ? 1 : -1 }); }));
  const fur = ['#fffaf1', '#d9b48e', '#fffaf1', '#f6bd72', '#a9bccd', '#756b7e']; stomps = [];
  for (let b = 0; b < BEATS; b++) { const at = 0.1 + (b * (KNEAD - 0.35)) / BEATS; for (let y = 0.4; y < G.h; y += 1.75) for (let x = 0.3 + ((b + Math.round(y / 1.75)) % 2) * 1.05; x < G.w; x += 2.1) stomps.push({ x: x - 0.5 + (Math.random() - 0.5) * 0.7, y: y - 0.5 + (Math.random() - 0.5) * 0.6, t: -at - Math.random() * 0.07, r: (Math.random() - 0.5) * 0.7, c: fur[Math.floor(Math.random() * 6)] }); line.push({ at: now + at + 0.13, f: () => { play.knead(b); shake = Math.max(shake, 0.16); } }); }
  word('ふみふみ！', G.w / 2 - 0.5, G.h / 2 - 0.5, 44, '#ffc2cb', KNEAD);
};
const pressed = (x, y) => { let s = 0; for (const e of stomps) { const u = e.t - 0.13; if (u < 0 || u > 0.24) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < 1.15) s = Math.max(s, (1 - d / 1.15) * Math.sin((1 - u / 0.24) * 1.57)); } return s; };
// 公園やおうちなど、売上のない建物は、ごほうびのコインを増やす
const extra = (pay) => (S.town?.v === 3 ? Math.round((pay * ECON.bonus(S.town.step)) / 100) : 0), plusLine = (n) => (n ? `<br><small class="plus">町のにぎわい +${n}</small>` : '');
const goalLine = () => { const p = S.town?.v === 3 && STORY.upNext(S.town.step); return p ? `<p class="goal">${S.coins >= p.price ? `${bname(p)}${p.rank ? `を ★${p.rank} にできるよ！` : 'が建てられるよ！'}` : `${bname(p)}${p.rank ? ` ★${p.rank}` : ''}まで、あと${p.price - S.coins}枚`}</p>` : ''; };
const finish = async (id) => {
  over = busy = true; const n = G.lv.n, left = G.moves, st = left / G.lv.moves >= 0.3 ? 3 : left / G.lv.moves >= 0.1 ? 2 : 1, first = !S.stars[n], pay = ((first ? 80 : 20) + left * 3 + S.team.length * 3 + (S.townLv || 1) * 5) * Math.max(1, G.lv.rank), plus = extra(pay);
  S.stars[n] = Math.max(S.stars[n] || 0, st); S.coins += pay + plus; S.run = null; delete S.miss[n]; count('win'); const near = BOND.add(S, (first ? 6 : 2) + st * 2); store(); // 演出の途中で閉じても結果は残る
  tip(''); play.win(); mood('cheer', 0); say('win', 9); await wait(700); if (id !== token) return;
  const ev = G.finale(); if (ev.length) { G.moves = 0; $('mvn').textContent = 0; await wait(show(ev) + 200); if (id !== token) return; await drop(id); if (id !== token) return; }
  await wait(450); if (id !== token) return; store();
  open(`<div class="hero" data-pet="${['mocha', 'tora', 'mocha', 'kuro', 'mocha', 'shiro', 'mocha', 'blue'][n % 8]} cheer"></div><h2>クリア！</h2>${starSvg(st, 1)}<p>コイン +${pay}${plusLine(plus)}</p><p class="near">なかよし度 +${near}${BOND.ready(S) ? '<br>おへやで、新しいお話が読めるよ！' : ''}</p>${goalLine()}<button class="big pop" id="ok">つぎへ</button><button class="sub" id="again">もう一度</button><button class="sub" id="top">まちへ</button><p>もってるコイン ${S.coins}枚</p>`);
  $('ok').onclick = () => { close(); if (rankOf(n + 1) > 1 || Object.values(DEBUT).includes(n + 1)) brief(n + 1, () => { close(); home(); }); else start(n + 1); }; $('again').onclick = () => { close(); start(n); }; $('top').onclick = () => { close(); goTown(); };
};
const failed = () => {
  const n = G.lv.n, can = S.coins >= 150; S.miss[n] = (S.miss[n] || 0) + 1; store(); const next1 = helpOf(n); play.lose(); mood('sad', 0);
  open(`<div class="hero" data-pet="mocha sad"></div><h2>あと少し！</h2><div class="want">${Object.entries(G.goals).filter(([, v]) => v > 0).map(([k, v]) => `<span ${mark(goalPiece(k))}>${v}</span>`).join('')}</div>${next1 ? `<p class="goal">つぎの挑戦は、おたすけ付き！<br>${helpText(next1)}</p>` : ''}<button class="big pop" id="ok">${can ? '5手ふやす<small>コイン150枚</small>' : 'もう一度'}</button>${can ? '<button class="sub" id="again">もう一度</button>' : ''}<button class="sub" id="top">まちへ</button><p>コイン ${S.coins}枚</p>`);
  const again = () => { close(); start(n); };
  $('ok').onclick = can ? () => { S.coins -= 150; G.moves += 5; over = false; close(); mood('cheer', 1.2); idle = now; check(); store(); } : again;
  if (can) $('again').onclick = again; $('top').onclick = () => { S.run = null; store(); close(); home(); };
};
const use = (k) => {
  if (busy || over) return; wake(); play.tap();
  if (tool === k) { tool = null; tip(''); return hud(); }
  if (!S.tools[k]) { if (S.coins < TOOLS[k][2]) return tip(`コインが足りません（${S.coins}枚）`, 1600); S.coins -= TOOLS[k][2]; S.tools[k]++; store(); tip(`${TOOLS[k][0]}を買いました（のこり${S.coins}枚）`, 1600); return hud(); }
  if (k === 'mix') { S.tools.mix--; G.shuffle(); busy = true; hints(true); fresh(); remix(); hud(); wait(KNEAD * 1000 + 60).then(() => check()).then(store); return; }
  tool = k; tip(k === 'punch' ? 'こわすマスをタップ' : '走らせる列をタップ'); hud();
};
const act = (x, y) => {
  if (busy || over || !G.ok(x, y)) return; idle = now;
  if (tool) { const k = tool, ev = G.tool(k, x, y); if (!ev) return play.no(); tool = null; S.tools[k]--; tip(''); if (k === 'punch') { flies.push({ punch: 1, x, y, t: 0 }); } return turn(ev); }
  const p = G.at(x, y), n = p ? G.group(x, y).length : 0, ev = G.tap(x, y); pet.look((px(x) - 70) / 170, (py(y) - innerHeight + 110) / 260); pet.lookT = pet.t;
  if (!ev) { const v = p && V.get(p); if (v) v.no = 0.35; return play.no(); }
  if (p.k !== 'cat' && n === 1) say('go', 5); // 1つだけの発動。合体の声は combo で出す
  lesson = ''; try { navigator.vibrate?.(8); } catch { /* 非対応 */ }
  turn(ev);
};
// 指の位置をマスにする。画面が動いても合うよう、描いている面の「今の位置」を毎回測る
const cellAt = (e) => {
  const r = fx.getBoundingClientRect(), fxX = ((e.clientX - r.left) * innerWidth0) / r.width, fxY = ((e.clientY - r.top) * innerHeight0) / r.height, [bx, by] = unproj(fxX, fxY), u = (bx - ox) / cell, w = (by - oy) / cell; let x = Math.floor(u), y = Math.floor(w); const can = (a, b) => { if (!G.ok(a, b)) return false; if (tool) return true; const p = G.at(a, b); return !!p && (p.k !== 'cat' ? G.group(a, b).length > 0 : G.group(a, b).length >= 3); };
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
$('back').onclick = () => { if (over) return; token++; if (busy && S.run && !S.run.g) { while (G.settle().ev.length); if (G.after().length) while (G.settle().ev.length); S.run.g = G.save(); if (G.won() || G.moves <= 0) S.run = G.won() ? { n: G.lv.n, v: G.lv.v, g: S.run.g } : null; } store(); home(); };
// ギブアップ。手を半分以上使っていたら、失敗と同じく「おたすけ」に近づく
$('giveup').onclick = () => {
  if (over) return; play.tap(); const n = G.lv.n, half = G.used * 2 >= G.lv.moves, off = () => { close(); idle = now; };
  const quit = (then) => () => { if (over) return off(); token++; if (half) S.miss[n] = (S.miss[n] || 0) + 1; S.run = null; store(); close(); then(); };
  open(`<div class="hero" data-pet="mocha sad"></div><h2>ギブアップする？</h2><p>ステージ ${n} のとちゅうの盤は消えます。</p><button class="big pop" id="ok">つづける</button><button class="sub" id="again">はじめからやり直す</button><button class="sub" id="top">ギブアップして、まちへ</button>`, off);
  $('ok').onclick = off; $('again').onclick = quit(() => start(n)); $('top').onclick = quit(home);
};
document.addEventListener('pointerdown', wake, true);

// ---- 毎コマ ----
const put = (p, x, y, sx = 1, sy = sx, al = 1) => { const c = sprite(p), w = (c.width / dpr) * sx, h = (c.height / dpr) * sy; if (al < 1) g.globalAlpha = al; g.drawImage(c, x - w / 2, y - h / 2 + (sx - sy) * cell * 0.46, w, h); if (al < 1) g.globalAlpha = 1; };
const ease = (t) => t * t * (3 - 2 * t);
const cast = $('cast'), cg = cast.getContext('2d');
// 手は1枚の絵にしてから使う（すけた時に重なりがにごらない）
const hands = {}, handPic = (c = '#fffaf1') => (hands[c] ??= (() => { const v = document.createElement('canvas'), q = v.getContext('2d'); v.width = v.height = 240; q.translate(120, 120); q.scale(200, 200); hand(q, c); return v; })()), stampHand = (c) => g.drawImage(handPic(c), -0.6, -0.6, 1.2, 1.2);
// ---- 奥行き。必殺の間だけ、盤を奥へたおして見る。h は盤からの高さ（画面の点） ----
const EYE = 760; let tilt = 0, debris = [];
const proj = (X, Y, h = 0) => {
  if (tilt === 0 && h === 0) return [X, Y, 1]; const cx = ox + (G.w * cell) / 2, cy = oy + (G.h * cell) / 2, x = X - cx, y = Y - cy, s0 = Math.sin(tilt), c0 = Math.cos(tilt), s = (EYE / (EYE - Math.min(EYE * 0.72, y * s0 + h * c0))) * (1 - tilt * 0.2);
  return [cx + x * s, cy + (y * c0 - h * s0) * s, s];
};
// proj の逆。盤が傾いていても、指の下のマスが分かる
const unproj = (a, b) => { if (tilt === 0) return [a, b]; const cx = ox + (G.w * cell) / 2, cy = oy + (G.h * cell) / 2, z = 1 - tilt * 0.2, h = thick(), s0 = Math.sin(tilt), c0 = Math.cos(tilt), B = (b - cy) / z, y = (B * (EYE - h * c0) + h * s0 * EYE) / (c0 * EYE + B * s0); return [cx + (((a - cx) / z) * (EYE - y * s0 - h * c0)) / EYE, cy + y]; };
// (X,Y,h) を中心に描くための座標にする。flat=盤にねているもの
const lift = (X, Y, h = 0, flat = 0) => { const [a, b, s] = proj(X, Y, h); g.translate(a, b); g.scale(s, flat ? s * Math.cos(tilt) : s); g.translate(-X, -Y); };
const on = (X, Y, h, flat, f) => { g.save(); lift(X, Y, h, flat); f(); g.restore(); };
const quad = (x0, y0, x1, y1, h = 0) => { for (const [i, p] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].entries()) { const q = proj(p[0], p[1], h); g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } g.closePath(); };
const shade = (X, Y, r, h) => on(X, Y, 0, 1, () => { const f = 1 / (1 + h / (cell * 2.2)); g.globalAlpha = 0.34 * f; g.fillStyle = '#3a2440'; g.beginPath(); g.ellipse(X + h * 0.12, Y + r * 0.35, r * (0.75 + 0.35 * (1 - f)), r * (0.6 + 0.3 * (1 - f)), 0, 0, 7); g.fill(); g.globalAlpha = 1; });
const spark = (h, o) => { const [a, b, s] = proj(o.x, o.y, h); bits.push({ ...o, x: a, y: b, r: o.r * s }); };
// ブロックの側面。上の絵を暗くした物
const dusks = new WeakMap(), dusk = (p) => { const c = sprite(p); let d = dusks.get(c); if (!d) { d = document.createElement('canvas'); d.width = c.width; d.height = c.height; const q = d.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = (COLOR[p.c] || { lo: '#a8825c' }).lo; q.fillRect(0, 0, d.width, d.height); q.fillStyle = 'rgba(60,30,60,.22)'; q.fillRect(0, 0, d.width, d.height); dusks.set(c, d); } return d; };
const putDark = (p, sx, sy) => { const c = dusk(p), w = (c.width / dpr) * sx, h = (c.height / dpr) * sy; g.drawImage(c, -w / 2, -h / 2 + (sx - sy) * cell * 0.46, w, h); };
const thick = () => cell * 0.3 * Math.min(1, tilt / 0.3);
const solid = (p, x, y, sx, sy, al = 1, h = 0) => {
  if (al < 1) g.globalAlpha = al; if (p.k === 'cat' || p.k === 'box' || p.k === 'web' || p.k === 'ice' || p.k === 'cbox' || p.k === 'big') { const H = thick(); for (let i = 0; i < 4; i++) on(x, y, h + (H * i) / 4, 1, () => { g.translate(x, y); putDark(p, sx, sy); }); on(x, y, h + H, 1, () => put(p, x, y, sx, sy)); }
  else { const up = cell * 0.22 * Math.min(1, tilt / 0.3); shade(x, y, cell * 0.42 * sx, up); if (al < 1) g.globalAlpha = al; on(x, y, h + up, 0, () => { if (p.k === 'bell') { g.translate(x, y); g.rotate(now * 0.7); put(p, 0, 0, sx, sx); } else put(p, x, y, sx, sy); }); } g.globalAlpha = 1;
};
// ---- 粉砕。ブロックの絵を、ひび割れの形に7つへ切り分けておく ----
const cuts = new WeakMap(), pieces = (p) => {
  const c = sprite(p); let L = cuts.get(c); if (L) return L; const n = 7, W = c.width, mx = W * 0.47, my = W * 0.52, R = W * 0.75, rim = Array.from({ length: n }, (_, i) => i * (6.283 / n) + 0.35 * Math.sin(i * 5.3 + 1)), at = (a, r) => [mx + Math.cos(a) * r, my + Math.sin(a) * r];
  L = rim.map((a, i) => { const b = i + 1 < n ? rim[i + 1] : rim[0] + 6.283, m = (a + b) / 2, d = document.createElement('canvas'), q = d.getContext('2d'); d.width = d.height = W; const path = () => { q.beginPath(); q.moveTo(mx, my); q.lineTo(...at(a + 0.12, R * 0.3)); q.lineTo(...at(a, R)); q.lineTo(...at(m, R * 1.3)); q.lineTo(...at(b, R)); q.lineTo(...at(b + 0.12, R * 0.3)); q.closePath(); }; q.save(); path(); q.clip(); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-atop'; q.strokeStyle = 'rgba(255,255,255,.85)'; q.lineWidth = W * 0.035; path(); q.stroke(); q.restore(); const [X, Y] = at(m, W * 0.24); return { c: d, X: X - W / 2, Y: Y - W / 2, a: m }; });
  cuts.set(c, L); return L;
};
const shatter = (p, bx, by) => {
  const X = px(bx), Y = py(by), dx = bx - nova.x, dy = by - nova.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  for (const q of pieces(p)) { const near = Math.random() < 0.08; shards.push({ q, x: X + q.X / dpr, y: Y + q.Y / dpr, h: thick(), vx: (ux * 3.4 + Math.cos(q.a) * 2.4 + (Math.random() - 0.5) * 1.5) * cell, vy: (uy * 3.4 + Math.sin(q.a) * 2.4 + (Math.random() - 0.5) * 1.5) * cell, vz: (near ? 15 : 5 + Math.random() * 6) * cell, r: 0, w: (Math.random() - 0.5) * 16, f: 0, s: 5 + Math.random() * 11, t: 0, l: 0.75 + Math.random() * 0.3 }); }
  const col = (COLOR[p.c] || { bg: '#e6b27a', hi: '#fff' }); for (let i = 0; i < 4; i++) spark(thick(), { x: X, y: Y, vx: (ux * 4 + (Math.random() - 0.5) * 7) * cell, vy: (uy * 4 + (Math.random() - 0.5) * 7 - 2) * cell, t: 0, l: 0.4 + Math.random() * 0.25, c: i % 2 ? '#fff' : col.bg, r: cell * (0.05 + Math.random() * 0.06), k: i === 0 ? 1 : 0 });
};
// 虹の輪。盤の上を、立ち上がる光の壁になって広がる
const hoop = (cx, cy, r0, r1, h0 = 0, h1 = h0) => { g.beginPath(); for (const [r, h, d] of [[r1, h1, 1], [r0, h0, -1]]) { for (let i = 0; i <= 64; i++) { const a = d * i * 0.09817, q = proj(cx + Math.cos(a) * r, cy + Math.sin(a) * r, h); g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } g.closePath(); } };
const drawNova = (dt) => {
  const e = nova; e.t += dt; const x = px(e.x), y = py(e.y), u = Math.min(1, e.t / e.lead), far = e.t < e.lead ? 0 : ((e.t - e.lead) / e.k) ** (1 / RUSH), max = Math.hypot(G.w, G.h) + 2; if (far > max) { nova = null; return; }
  const R = cell * (far + 0.55 * ease(u)), band = cell * (0.1 + 0.13 * Math.min(1, far / 2)) * (0.4 + 0.6 * u), fade = Math.min(1, (max - far) / 2.5), H0 = thick() * 0.6;
  on(x, y, H0, 1, () => { const q = g.createRadialGradient(x, y, 0, x, y, R + 1); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(0.55, 'rgba(255,240,250,.32)'); q.addColorStop(1, 'rgba(255,255,255,.12)'); g.globalAlpha = fade * (0.35 + 0.65 * (1 - Math.min(1, far / 7))); g.fillStyle = q; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); });
  for (let i = 0; i < 6; i++) { g.globalAlpha = fade * 0.95; g.fillStyle = RAINBOW[5 - i]; hoop(x, y, Math.max(0, R - band * (6 - i)), Math.max(0, R - band * (5 - i)), H0); g.fill('evenodd'); } // 地面の虹
  for (let i = 0; i < 6; i++) { const lo = cell * 0.24 * i, hi = cell * 0.24 * (i + 1), k = 0.5 + 0.5 * u; g.globalAlpha = fade * (0.62 - i * 0.085); g.fillStyle = RAINBOW[i]; hoop(x, y, R, R + cell * 0.03, H0 + lo * k, H0 + hi * k); g.fill('evenodd'); } // 光の壁
  g.globalAlpha = fade; g.strokeStyle = '#fff'; g.lineWidth = cell * 0.09; hoop(x, y, R, R, H0); g.stroke();
  const n = 10 + Math.floor(Math.min(14, far * 2)); g.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const a = i * (6.283 / n) + e.t * (i % 2 ? 1.6 : -1.1), h = H0 + cell * (0.3 + 0.7 * Math.abs(Math.sin(e.t * 5 + i * 1.7))), [X, Y, s] = proj(x + Math.cos(a) * R, y + Math.sin(a) * R, h); g.globalAlpha = fade * (0.6 + 0.4 * Math.sin(e.t * 9 + i)); g.save(); g.translate(X, Y); g.rotate(e.t * 5 + i); drawStar(g, 0, 0, cell * 0.17 * s); g.restore(); }
  if (far < 1.5) on(x, y, cell * 0.8 * u, 0, () => halo(x, y, cell * (0.7 + 1.5 * u), '#ffe9f6', (1 - far / 1.5) * u)); g.globalAlpha = 1;
  // 輪がせまるマスは、白く光って震える（先ぶれ）
  if (far > 0) for (const v of V.values()) { const d = Math.hypot(v.x - e.x, v.y - e.y) - far; if (d > 0 && d < 1.3 && v.pop === undefined) { g.globalAlpha = (1 - d / 1.3) * 0.55; g.fillStyle = '#fff'; g.beginPath(); quad(px(v.x) - cell * 0.46, py(v.y) - cell * 0.46, px(v.x) + cell * 0.46, py(v.y) + cell * 0.46, thick() * 1.05); g.fill(); g.globalAlpha = 1; } }
};
const drawShards = (dt) => {
  shards = shards.filter((e) => { e.t += dt; e.vz -= 24 * cell * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.h += e.vz * dt; if (e.h < thick() * 0.4 && e.vz < 0 && !e.hit) { e.hit = 1; e.vz *= -0.35; e.vx *= 0.5; e.vy *= 0.5; } e.r += e.w * dt; e.f += e.s * dt; return e.t < e.l; });
  for (const e of shards) { const u = e.t / e.l, c = e.q.c, W = (c.width / dpr) * (1.05 - u * 0.35); g.save(); lift(e.x, e.y, e.h); g.translate(e.x, e.y); g.rotate(e.r); g.scale(Math.max(0.2, Math.abs(Math.cos(e.f))), 1); g.globalAlpha = Math.min(1, (1 - u) * 2.6); g.drawImage(c, -W / 2 - (e.q.X / dpr) * (W / (c.width / dpr)), -W / 2 - (e.q.Y / dpr) * (W / (c.width / dpr)), W, W); g.restore(); }
};
// 丸い玉。左上から光が当たる
const ball = (x, y, r, c, lit, dark, edge = 2) => { if (r <= 0.5) return; g.fillStyle = INK; g.beginPath(); g.arc(x, y, r + edge, 0, 7); g.fill(); const q = g.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r * 1.02); q.addColorStop(0, lit); q.addColorStop(0.42, c); q.addColorStop(0.8, c); q.addColorStop(1, dark); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const span = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
// ロケット1機。k=進む向き
const ship = (d, k, x, y, z, fire, c, al = 1) => { const a = d === 'h' ? (k > 0 ? 0 : Math.PI) : (k * Math.PI) / 2; g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(a); if (d === 'h' && k < 0) g.scale(1, -1); g.scale(z, z); rocket(g, c, fire, d === 'h' ? 0 : a); g.restore(); };
const halos = {}, halo = (x, y, r, c, al) => { // 1度描いた光の絵を、のばして使う
  if (al <= 0 || r <= 0) return; const v = (halos[c] ??= (() => { const e = document.createElement('canvas'), k = e.getContext('2d'), q = k.createRadialGradient(64, 64, 0, 64, 64, 64); e.width = e.height = 128; q.addColorStop(0, '#fff'); q.addColorStop(0.35, c); q.addColorStop(1, c + '00'); k.fillStyle = q; k.fillRect(0, 0, 128, 128); return e; })()); g.globalAlpha = Math.min(1, al); g.drawImage(v, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
// 煙の玉（炎・火の粉・けむり）も絵にしておく
const balls = [], smokeBall = (i) => (balls[i] ??= (() => { const e = document.createElement('canvas'); e.width = e.height = 128; const k = e.getContext('2d'), R = 63, [c, lit, dark] = [['#ffe27a', '#fffbe0', '#ffbe4d'], ['#ffb352', '#ffe08a', '#ee7c3e'], ['#f6e8d8', '#ffffff', '#d3b9a8']][i], q = k.createRadialGradient(64 - R * 0.3, 64 - R * 0.5, 0, 64 - R * 0.12, 64 - R * 0.2, R * 1.25); q.addColorStop(0, lit); q.addColorStop(0.45, c); q.addColorStop(1, dark); k.fillStyle = q; k.beginPath(); k.arc(64, 64, R, 0, 7); k.fill(); return e; })());
// 必殺の前半。溜め 0〜0.5：ちぢんで力をためる ／ 変化 0.5〜0.8：姿が変わる ／ 発射直前 0.8〜1：ぐっと引く
const charge = (v) => {
  const k = v.p.k, x = px(v.x), y = py(v.y), C = COLOR[v.p.c] || COLOR[1];
  if (v.ring) { // にじ玉の動作中。光を出しながら小さくなり、最後に消える
    const u = 1 - v.life / v.all, z = (1.55 + 0.1 * Math.sin(now * 14)) * (1 - span(u, 0.7, 1) ** 2), H = cell * (1.5 + 0.2 * Math.sin(now * 5)), al = 1 - span(u, 0.55, 0.95), a = now * (5 + u * 12); shade(x, y, cell * 0.6 * z, H); on(x, y, 0, 1, () => halo(x, y, cell * 1.9, '#ffe9a0', 0.5 * al)); on(x, y, H, 0, () => { halo(x, y, cell * 1.2 * z, '#fff1b8', 0.8); petals(x, y, 1 + u, a, al, -1); g.save(); g.translate(x, y); g.rotate(now * (8 + u * 10)); put(v.p, 0, 0, z, z); g.restore(); gloss(x, y, cell * 0.36 * z); petals(x, y, 1 + u, a, al, 1); }); return; }
  const lite = many > 9 && k !== 'bell'; /* たくさん同時の時は、光と火花を控えめに */ const t = Math.min(1, v.ch), hold = span(t, 0, 0.5), turn = span(t, 0.5, 0.8), pull = span(t, 0.8, 1), shiver = calm ? 0 : (hold * hold * 0.045 + pull * 0.05) * cell, jx = Math.sin(now * 71) * shiver, jy = Math.cos(now * 83) * shiver, white = Math.sin(span(t, 0.46, 0.72) * Math.PI);
  // 浮き上がる高さ。爆弾は最後に落ちて、着地で爆発
  const H = calm ? 0 : cell * (k === 'yarn' ? 0.15 * hold + 1.75 * ease(turn) - 1.75 * pull ** 2.4 : k === 'dash' ? 0.12 * hold + 0.85 * ease(turn) - 0.25 * ease(pull) : 0.12 * hold + 1.4 * ease(turn)); shade(x, y, cell * (0.42 + 0.25 * turn), H);
  // 当たる場所の予告。真ん中から外へ、だんだん速く広がる
  const lane = Math.max(turn ** 2 * 0.55, 0) + pull ** 2 * 0.45; if (lane > 0) { g.globalAlpha = 0.3 + 0.12 * Math.sin(now * 20); g.fillStyle = k === 'yarn' ? '#ffb27a' : C.hi; if (k === 'dash') { const h = v.p.d === 'h', n = lane * (h ? G.w : G.h); for (let y1 = 0; y1 < G.h; y1++) for (let x1 = 0; x1 < G.w; x1++) if (!G.hole[y1][x1] && (h ? y1 === v.y && Math.abs(x1 - v.x) <= n : x1 === v.x && Math.abs(y1 - v.y) <= n)) { g.beginPath(); quad(ox + x1 * cell + 2, oy + y1 * cell + 2, ox + (x1 + 1) * cell - 2, oy + (y1 + 1) * cell - 2, thick() * 1.05); g.fill(); } } else if (k === 'yarn') { g.save(); const w = cell * 1.5 * lane; g.beginPath(); quad(x - w, y - w, x + w, y + w, thick() * 1.05); g.fill(); g.globalAlpha = 0.85; g.strokeStyle = '#fff'; g.lineWidth = cell * 0.07; g.setLineDash([cell * 0.22, cell * 0.16]); g.lineDashOffset = -now * cell * 1.5; g.stroke(); g.setLineDash([]); g.restore(); } g.globalAlpha = 1; }
  // 光の粒が集まる。はじめはゆっくり
  if (!lite) { g.save(); lift(x, y, H * 0.35, 1); g.strokeStyle = '#fff'; const pace = t ** 1.7; for (let i = 0; i < 3; i++) { const u = (pace * 3.2 + i / 3) % 1; g.globalAlpha = u * 0.7 * (1 - pull); g.lineWidth = cell * 0.06 * u; g.beginPath(); g.arc(x, y, cell * (0.5 + (1 - u) ** 1.5 * 2), 0, 7); g.stroke(); }
  g.fillStyle = '#fff6c4'; for (let i = 0; i < 18; i++) { const u = (pace * 3 + ((i * 0.618) % 1)) % 1, a = i * 2.4 + u * u * 2.2, r = cell * (0.4 + (1 - u * u) * 2.2); g.globalAlpha = Math.min(1, u * 2.5) * (1 - pull * 0.7) * Math.min(1, t * 6); drawStar(g, x + Math.cos(a) * r, y + Math.sin(a) * r, cell * (0.04 + 0.1 * u)); } g.restore(); }
  // 放射の光。変化で一気に伸びる
  if (!lite) { g.save(); lift(x, y, H * 0.5, 1); g.translate(x, y); g.rotate(now * 0.6 + t * t * 3); g.fillStyle = k === 'yarn' ? '#ffd27a' : '#fff6c4'; g.globalAlpha = 0.2 * hold + 0.5 * turn; const R = cell * (0.55 + hold * 0.35 + ease(turn) * 0.75 - pull * 0.3); for (let i = 0; i < 12; i++) { g.rotate(0.5236); g.beginPath(); g.moveTo(-R * 0.08, 0); g.lineTo(0, -R * (i % 2 ? 0.8 : 1.35)); g.lineTo(R * 0.08, 0); g.fill(); } g.restore(); }
  g.save(); lift(x, y, H); halo(x, y, cell * (0.7 + 0.9 * turn), k === 'yarn' ? '#ffb45e' : C.hi, (0.35 * hold + 0.45 * turn) * (lite ? 0.55 : 1));
  const crouch = 1 - 0.2 * ease(hold), grow = ease(turn) + Math.sin(turn * Math.PI) * 0.25;
  if (k === 'dash') { // 1機がしゃがむ → 光って2機に分かれる → ぐっと寄って、発射
    const h = v.p.d === 'h', back = hold * hold * 0.16, split = ease(span(t, 0.58, 0.8)) * 0.74 - ease(pull) * 0.22, z = cell * (crouch + 0.7 * grow + pull * 0.05), fire = hold * hold * 0.35 + turn * 0.4 + pull * 0.45 * (0.8 + 0.2 * Math.sin(now * 60));
    if (t < 0.58) ship(v.p.d, h ? 1 : -1, x + jx - (h ? back * cell : 0), y + jy + (h ? 0 : back * cell), z, fire, v.p.c);
    else for (const s of [-1, 1]) ship(v.p.d, s, x + jx + (h ? s * split * cell : 0), y + jy + (h ? 0 : s * split * cell), z * (0.8 + 0.2 * span(t, 0.58, 0.72)), fire, v.p.c);
    if (!calm && Math.random() < (0.25 + t * 0.6) * (lite ? 0.35 : 1)) for (const s of t < 0.58 ? [h ? 1 : -1] : [-1, 1]) spark(H, { x: x - (h ? s * cell * 0.45 : 0), y: y - (h ? 0 : s * cell * 0.45), vx: (Math.random() - 0.5) * cell * 2 - (h ? s * cell * 2 * t : 0), vy: (Math.random() - 0.5) * cell * 2 - (h ? 0 : s * cell * 2 * t), t: 0, l: 0.5, c: t > 0.6 && Math.random() < 0.5 ? '#ffd27a' : '#fff', r: cell * (0.07 + 0.06 * t), k: 0, soft: 1 });
  } else if (k === 'yarn') { // ちぢむ → 黄→だいだい→赤と熱くなり、脈が速くなる → 一瞬しぼんで、爆発
    const beat = Math.sin(t ** 2.6 * 70), z = crouch + (lite ? 0.7 : 0.95) * grow - 0.45 * ease(pull) + beat * 0.07 * (hold * 0.4 + turn); put(v.p, x + jx, y + jy, z * (1 + beat * 0.03), z * (1 - beat * 0.03));
    const hot = ['#ffe066', '#ffa23e', '#ff5a3c', '#ffffff'], n = Math.min(2.999, span(t, 0.3, 1) * 3), i = Math.floor(n); for (const [c, w] of [[hot[i], 1 - (n - i)], [hot[i + 1], n - i]]) { g.globalAlpha = w * (0.15 + 0.6 * span(t, 0.3, 1)) * (0.75 + 0.25 * beat); g.fillStyle = c; g.beginPath(); g.ellipse(x + jx, y + jy + cell * 0.08 * z, cell * 0.36 * z, cell * 0.35 * z, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
    if (turn > 0) { g.strokeStyle = '#fff8d0'; g.lineCap = 'round'; g.lineWidth = cell * 0.05; g.globalAlpha = turn; for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.4, L = cell * 0.34 * z * turn; g.beginPath(); g.moveTo(x + Math.cos(a) * L * 0.2, y + cell * 0.08 * z + Math.sin(a) * L * 0.2); g.lineTo(x + Math.cos(a + 0.22) * L * 0.6, y + cell * 0.08 * z + Math.sin(a + 0.22) * L * 0.6); g.lineTo(x + Math.cos(a) * L, y + cell * 0.08 * z + Math.sin(a) * L); g.stroke(); } g.globalAlpha = 1; } // ひびから光がもれる
    if (!calm && Math.random() < (0.35 + t * 0.6) * (lite ? 0.35 : 1)) spark(H, { x: x + cell * 0.45 * z, y: y - cell * 0.42 * z, vx: (Math.random() - 0.3) * cell * 4, vy: -Math.random() * cell * 4, t: 0, l: 0.4, c: Math.random() < 0.5 ? '#ffd65c' : '#ff9a3c', r: cell * 0.09, k: 1 });
  } else { // 回りながらちぢむ → 6色の光に分かれて、まわりを回る → 引きよせて、放つ
    const z = crouch + 0.7 * grow - 0.12 * pull; const far = ease(turn) * (1 - 0.45 * ease(pull)), pa = now * 3 + t ** 2.5 * 14, al = Math.min(1, turn * 2); petals(x, y, far, pa, al, -1); g.save(); g.translate(x + jx * 0.5, y + jy * 0.5); g.rotate(now * 0.7 + t ** 2.6 * 16); put(v.p, 0, 0, z, z); g.restore(); gloss(x, y, cell * 0.36 * z); petals(x, y, far, pa, al, 1); }
  halo(x, y, cell * (0.6 + white * 0.9), '#ffffff', white * (lite ? 0.5 : 0.95)); g.restore(); // 姿が変わる瞬間を、光でつなぐ
};
// 球のつや
const gloss = (x, y, r) => { const q = g.createRadialGradient(x - r * 0.4, y - r * 0.45, 0, x, y, r * 1.1); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(0.35, 'rgba(255,255,255,0)'); q.addColorStop(0.75, 'rgba(60,20,70,0)'); q.addColorStop(1, 'rgba(60,20,70,.38)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
// ななめの軌道を回る6色の玉。half=-1 は奥側だけ、1 は手前側だけ
const petals = (x, y, far, a, al, half) => { if (al <= 0) return; for (let i = 0; i < 6; i++) for (let j = 4; j >= 0; j--) { const b = a + i * 1.047 - j * 0.13, r = cell * 1.25 * far, z = Math.sin(b); if (z * half < 0) continue; const X = x + Math.cos(b) * r, Y = y + z * r * 0.42, q = cell * 0.17 * (1 + z * 0.42) * (1 - j * 0.14); g.globalAlpha = al * (1 - j * 0.2) * (0.8 + 0.2 * z); if (j) { g.fillStyle = RAINBOW[i]; g.beginPath(); g.arc(X, Y, q, 0, 7); g.fill(); } else ball(X, Y, q, RAINBOW[i], '#fff', RAINBOW[i], 1.2); } g.globalAlpha = 1; };
let castW = 0, castH = 0;
const fitCast = () => { const r = cast.getBoundingClientRect(); if (!r.width) return; const d = Math.min(2, devicePixelRatio || 1); castW = r.width; castH = r.height; cast.width = castW * d; cast.height = castH * d; };
cast.onclick = (e) => { const q = cast.getBoundingClientRect(), x = (e.clientX - q.left) / q.width - 0.5, y = (e.clientY - q.top) / q.height; wake(); const o = Math.abs(x) < 0.2 ? pet : pals[(x < 0 ? 0 : 1) + (y < 0.62 ? 2 : 0)]?.p; if (!o) return; o.set('cheer', 1.3); o.kick(1.3); play.pop(3); };
const homeFrame = (dt) => {
  pet.side = 0; if (!castW) fitCast(); const d = cast.width / castW, u = Math.min(castH / 3.2, (castW - 24) / 4.1); cg.setTransform(d, 0, 0, d, 0, 0); cg.clearRect(0, 0, castW, castH);
  const spot = (i) => [i % 2 ? 1 : -1, i < 2]; // 0,1=手前の左右 2,3=奥の左右
  for (const [i, q] of pals.entries()) { q.p.step(dt); const [k, front] = spot(i); if (!front) q.p.draw(cg, castW / 2 + k * u * 1.36, castH - u * 1.72, u * 0.54, 0, k); }
  pet.talk = lips(); pet.step(dt); pet.draw(cg, castW / 2, castH - u * 0.5, u);
  for (const [i, q] of pals.entries()) { const [k, front] = spot(i); if (front) q.p.draw(cg, castW / 2 + k * u * 1.4, castH - u * 0.08, u * 0.5, 0, k); }
};
let prev = 0, restAt = 0;
const frame = (ms) => {
  requestAnimationFrame(frame);
  if (G && !$('play').hidden) {
    if (!busy && !over && !aim && !bits.length && !words.length && !flies.length && !stomps.length && !booms.length && !debris.length && !tool && ms - prev < 28) return; // 何も起きていない間は、半分の回数で描いて電池と熱をおさえる
    if (busy && !qSet && ms - prev < 400) { lag += ms - prev > 27 ? 1 : -0.7; if (lag < 0) lag = 0; else if (lag > 45 && fxAuto < 2) { lag = 0; fxAuto++; write('mocha-pon-fx', fxAuto); fit(); } }
  }
  let dt = Math.min(0.05, Math.max(0, (ms - prev) / 1000) || 0); prev = ms;
  if (ms > restAt) { restAt = ms + 4000; if ($('town').hidden) town?.rest?.(); if ($('room').hidden) den?.rest?.(); }
  if (!$('home').hidden) return homeFrame(dt);
  if (!$('room').hidden) return inRoom() ? den?.frame(dt) : tryFrame(dt);
  if (!$('town').hidden) return townFrame(dt);
  if (!$('job').hidden) return jobView?.frame(dt);
  if (!G || $('play').hidden) return;
  if (slow > 0) { slow -= dt; dt *= 0.25; } now += dt; dim += (dimTo - dim) * (1 - Math.exp(-dt * 9));
  for (let i = 0; i < line.length; ) if (line[i].at <= now) line.splice(i, 1)[0].f(); else i++;
  { const to = calm || lite() ? 0 : dimTo ? 0.56 : stomps.length ? 0.42 : flies.some((e) => e.punch) ? 0.34 : booms.length || debris.length || shards.length || nova ? 0.4 : 0, was = tilt; tilt += (to - tilt) * (1 - Math.exp(-dt * (to > tilt ? 5 : 9))); if (!to && tilt < 0.006) tilt = 0; if (tilt !== was) bed.style.transform = tilt ? `scale(${1 - tilt * 0.2}) perspective(${EYE}px) rotateX(${tilt}rad)` : ''; }
  if (bubble && performance.now() > bubble) { bubble = 0; text(lesson); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
  if (shake > 0) { shake = Math.max(0, shake - dt); const q = calm ? 0 : Math.min(9, shake * shake * 26); g.translate(Math.sin(now * 46) * q, Math.cos(now * 39) * q); }
  const list = [], hard = now - idle > 6 && !busy && !over ? best() : null, h3 = dt / 2;
  if (hard && nag === 0) { nag = 1; mood('point', 2); } else if (nag === 1 && now - idle > 24) { nag = 2; mood('sleep', 0); } if (pet.mood === 'sleep' && now - idle < 1 && !over) mood('sit', 0);
  for (const v of V.values()) {
    if (v.life !== undefined && (v.life -= dt) < 0) { V.delete(v.p); continue; }
    if (v.go && (v.gt += dt / (v.slow ? 1.12 : 0.2)) >= 1) { V.delete(v.p); continue; }
    if (v.pop !== undefined && (v.pop += dt / 0.3) >= 1) { V.delete(v.p); continue; }
    if (v.s !== 1 || v.sv) { for (let i = 0; i < 2; i++) { v.sv += ((1 - v.s) * 420 - v.sv * 19) * h3; v.s += v.sv * h3; } if (Math.abs(1 - v.s) < 0.002 && Math.abs(v.sv) < 0.02) { v.s = 1; v.sv = 0; } }
    if (v.wait > 0) v.wait = Math.max(0, v.wait - dt);
    else if (v.y < v.ty) { const a = 62, u = Math.min(22, v.vy + a * dt); v.y += ((v.vy + u) / 2) * dt; v.vy = u; if (v.y >= v.ty) { v.y = v.ty; v.amp = Math.min(0.17, v.vy * 0.0105); v.lt = 0; v.vy = 0; } }
    if (v.lt < 0.7) v.lt += dt; if (v.no > 0) v.no -= dt; if (v.mt !== undefined && (v.mt += dt / KNEAD) >= 1) v.mt = undefined; if (v.ft !== undefined && (v.ft += dt / 0.28) >= 1) v.ft = undefined;
    list.push(v);
  }
  list.sort((a, b) => a.y - b.y || a.x - b.x);
  // ロケットの通り道が光る
  bands = bands.filter((e) => (e.t += dt / 1.7) < 1); for (const e of bands) { g.globalAlpha = Math.sin(e.t * 3.14) * 0.75; const q = cell * (0.35 + 0.5 * Math.sin(Math.min(1, e.t * 2) * 1.57)); g.fillStyle = e.c; g.beginPath(); if (e.d === 'h') quad(ox, py(e.y) - q / 2, ox + G.w * cell, py(e.y) + q / 2); else quad(px(e.x) - q / 2, oy, px(e.x) + q / 2, oy + G.h * cell); g.fill(); } g.globalAlpha = 1;
  const top = [], bellOn = [...V.values()].find((v) => v.p.k === 'bell' && (v.ring || v.ch > 0.45)), calling = bellOn && !calm ? { c: bellOn.p.c, t: bellOn.ring ? 1 : Math.min(1, (bellOn.ch - 0.45) / 0.4) } : null;
  g.save(); g.beginPath(); for (let x = 0; x < G.w; x++) { let y = 0; while (y < G.h && G.hole[y][x]) y++; if (tilt) quad(ox + x * cell - 3, oy + y * cell - 2 - thick(), ox + (x + 1) * cell + 3, oy + G.h * cell + 8, thick() * 0.6); else g.rect(ox + x * cell - 1, oy + y * cell - 2, cell + 2, (G.h - y) * cell + 6); } g.clip();
  for (const v of list) {
    if (v.ch !== undefined || v.ring) { if (v.ch !== undefined) v.ch += dt / v.cl; top.push(v); continue; }
    let x = px(v.wy && v.y < v.wy ? v.wx : v.x), y = py(v.y), sx = v.s, al = 1; const k = v.p.k;
    if (v.go && v.slow) { const t = v.gt ** 2.4, X = px(v.go[0]), Y = py(v.go[1]), a = t * 4.2, dx = (x - X) * (1 - t), dy = (y - Y) * (1 - t), lift = Math.sin(Math.min(1, v.gt * 2.2) * 1.57) * cell * 0.12; x = X + dx * Math.cos(a) - dy * Math.sin(a); y = Y + dx * Math.sin(a) + dy * Math.cos(a) - lift * (1 - t); sx *= 1 + Math.sin(v.gt * 3.14) * 0.22 - t * 0.5; } else if (v.go) { const t = ease(v.gt); x += (px(v.go[0]) - x) * t; y += (py(v.go[1]) - y) * t; sx *= 1 - t * 0.55; }
    if (v.pop !== undefined) { const t = v.pop; sx *= t < 0.35 ? 1 + 0.16 * Math.sin((t / 0.35) * 1.57) : 1.16 * (1 - ease((t - 0.35) / 0.65)); al = 1 - t * t * 0.6; }
    if (v.mt !== undefined) { const n = Math.min(BEATS - 0.001, v.mt * BEATS), t = (Math.floor(n) + ease(n % 1)) / BEATS, w = Math.sin(t * 3.14) * v.bend * 0.32, dx = v.x - v.mx, dy = v.y - v.my; x = px(v.mx + dx * t - dy * w); y = py(v.my + dy * t + dx * w); x = Math.max(ox + cell / 2, Math.min(ox + (G.w - 0.5) * cell, x)); y = Math.max(oy + cell / 2, Math.min(oy + (G.h - 0.5) * cell, y)); }
    if (v.ft !== undefined) { const t = ease(v.ft); x = px(v.fx + (v.x - v.fx) * t); y = py(v.fy + (v.y - v.fy) * t) - (k === 'mouse' ? Math.sin(v.ft * 3.14) * cell * 0.28 : 0); }
    if (v.no > 0) x += Math.sin(v.no * 45) * cell * 0.09 * (v.no / 0.35);
    if (calling && k === 'cat' && calling.c === v.p.c) { const t = calling.t; y -= Math.abs(Math.sin(now * (7 + t * 9) + v.x)) * cell * 0.13 * t; sx *= 1 + 0.07 * t; }
    if (hard?.has(v.p) && !calm) sx *= 1 + 0.045 * Math.sin((now - idle - 6) * 6);
    let sy = sx; if (v.vy > 3) { const e = Math.min(0.07, v.vy * 0.0035); sy += e; sx -= e; } if (v.lt < 0.7) { const e = v.amp * Math.exp(-v.lt * 8) * Math.sin(v.lt * 21 + 0.5); sy -= e; sx += e * 0.6; }
    if (stomps.length) { const s = pressed((x - ox) / cell - 0.5, (y - oy) / cell - 0.5); sy -= s * 0.3; sx += s * 0.16; }
    if (!calm && (k === 'dash' || k === 'yarn' || k === 'bell' || k === 'balloon' || k === 'mouse')) { const e = Math.sin(now * 4.4 + v.x * 1.3); if (k === 'dash') { if (v.p.d === 'h') x += e * cell * 0.03; else y += e * cell * 0.03; } else { sx *= 1 + e * 0.025; sy *= 1 - e * 0.025; } }
    if (tilt) { let h = 0; if (v.go && v.slow) h = Math.sin(Math.min(1, v.gt * 1.15) * 1.57) * cell * 1.1; else if (calling && k === 'cat' && calling.c === v.p.c) h = Math.abs(Math.sin(now * (7 + calling.t * 9) + v.x)) * cell * 0.35 * calling.t; solid(v.h && k === 'cat' ? { k: 'cat', c: v.p.c, h: v.h } : v.hp && v.hp !== v.p.hp ? { ...v.p, hp: v.hp } : v.p, x, y, sx, sy, al, h); continue; }
    if (k === 'bell') { g.save(); g.translate(x, y); g.rotate(now * 0.7); put(v.p, 0, 0, sx, sx); g.restore(); continue; }
    put(v.h && k === 'cat' ? { k: 'cat', c: v.p.c, h: v.h } : v.hp && v.hp !== v.p.hp ? { ...v.p, hp: v.hp } : v.p, x, y, sx, sy, al);
  }
  g.restore();
  mats.forEach((r, y) => r.forEach((n, x) => { if (n) on(px(x), py(y), 0, 1, () => put({ k: 'mat', n }, px(x), py(y))); }));
  for (const [y, d] of G.belt) { g.save(); g.lineCap = g.lineJoin = 'round'; const n = G.w, off = calm ? 0 : (now * 0.7) % 1; for (let i = 0; i < n; i++) { const u = ((i + (d > 0 ? off : 1 - off)) % n) / n, X = ox + u * n * cell, Y = oy + (y + 0.95) * cell, z = cell * 0.09 * d; for (const [c, w] of [[INK, cell * 0.13], ['#ffe066', cell * 0.06]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...proj(X - z, Y - cell * 0.1, thick()).slice(0, 2)); g.lineTo(...proj(X + z, Y, thick()).slice(0, 2)); g.lineTo(...proj(X - z, Y + cell * 0.1, thick()).slice(0, 2)); g.stroke(); } } g.restore(); } // ベルトの向き
  // ふむ手。上から降りて、ぎゅっと押し、はなれる
  if (stomps.length) { stomps = stomps.filter((e) => (e.t += dt) < 0.42); for (const e of stomps) { if (e.t < 0) continue; const d = Math.min(1, e.t / 0.13), u = span(e.t, 0.24, 0.42), press = Math.sin(span(e.t, 0.13, 0.26) * 3.14), X = px(e.x), Y = py(e.y), h = cell * ((1 - d * d) * 5 + u * u * 3.5) + thick() * (1 - press * 0.7), z = cell * 1.4; shade(X, Y, cell * 0.62, h); g.save(); lift(X, Y, h, 1); g.globalAlpha = Math.min(1, d * 1.6) * (1 - u); g.translate(X, Y); g.rotate(e.r); g.scale(z * (1 + press * 0.13), z * (1 - press * 0.1)); stampHand(e.c); g.restore(); } }
  if (aim && !busy) { const pt = (X, Y) => proj(X, Y, thick()).slice(0, 2), has = new Set(aim.set.map(([x, y]) => y * 16 + x)), ok = tool || aim.set.length >= 3 || G.at(aim.x, aim.y)?.k !== 'cat'; g.save(); g.lineCap = 'round'; for (const [w, c] of [[8, INK], [4.5, ok ? '#fff' : '#d8c8ba']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const [x, y] of aim.set) { const X = ox + x * cell, Y = oy + y * cell; if (!has.has(y * 16 + x - 1)) { g.moveTo(...pt(X, Y)); g.lineTo(...pt(X, Y + cell)); } if (!has.has(y * 16 + x + 1)) { g.moveTo(...pt(X + cell, Y)); g.lineTo(...pt(X + cell, Y + cell)); } if (!has.has(y * 16 - 16 + x)) { g.moveTo(...pt(X, Y)); g.lineTo(...pt(X + cell, Y)); } if (!has.has(y * 16 + 16 + x)) { g.moveTo(...pt(X, Y + cell)); g.lineTo(...pt(X + cell, Y + cell)); } } g.stroke(); } g.restore(); }
  if (cur) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(ox + cur[0] * cell, oy + cur[1] * cell, cell, cell, 12); g.stroke(); }
  // 発動のため。まわりを暗くして、主役だけを光らせる
  if (dim > 0.01) { g.globalAlpha = dim * 0.26; g.fillStyle = '#4a3a55'; for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) if (!G.hole[y][x]) { g.beginPath(); quad(ox + x * cell, oy + y * cell, ox + (x + 1) * cell, oy + (y + 1) * cell, thick()); g.fill(); } g.globalAlpha = 1; }
  if (orb && (orb.t += dt / orb.l) < 1.05) { // 合体の光の玉。浮き上がりながら大きくなる
    const t = Math.min(1, orb.t) ** 2.2, x = px(orb.x), y = py(orb.y), h = cell * (0.8 + t * 1.2), r = cell * (0.15 + t * 0.85) * (1 + Math.sin(now * 38) * 0.05 * t); on(x, y, 0, 1, () => halo(x, y, r * 2.6, '#ffd27a', t * 0.8)); on(x, y, h, 0, () => { halo(x, y, r * 2, '#ffe9a0', t); const q = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); q.addColorStop(0, '#fff'); q.addColorStop(0.6, '#ffefad'); q.addColorStop(1, '#ffb74f'); g.globalAlpha = Math.min(1, t * 2); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; }); }
  for (const v of top) charge(v);
  if (nova) drawNova(dt); if (shards.length) drawShards(dt);
  // もちゃ。左下から、体をかたむけてのぞきこむ（右手で遊んでもかくれない）
  const left = Math.max(0, $('play').getBoundingClientRect().left); g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); /* 画面が揺れても、猫は揺らさない */ pet.side = 1; pet.talk = lips(); pet.step(dt); const big = innerHeight < 640 ? 34 : innerWidth < 355 ? 42 : 50; pet.draw(g, left + big, innerHeight + 7, big, 0.07); g.restore();
  // 光・輪・ロケット・粒・飛ぶ目標
  g.lineCap = g.lineJoin = 'round'; glow = glow.filter((e) => (e.t += dt) < 0.75);
  for (const e of glow) if (e.t > 0) {
    const u = Math.min(1, e.t / 0.42) ** 2.3, fade = Math.min(1, (0.75 - e.t) / 0.33), A = [px(e.x), py(e.y)], B = [px(e.a), py(e.b)], mx = (A[0] + B[0]) / 2 - (B[1] - A[1]) * 0.28 * e.bend, my = (A[1] + B[1]) / 2 + (B[0] - A[0]) * 0.28 * e.bend, at = (t) => proj((1 - t) ** 2 * A[0] + 2 * t * (1 - t) * mx + t * t * B[0], (1 - t) ** 2 * A[1] + 2 * t * (1 - t) * my + t * t * B[1], calm ? 0 : cell * (1.5 * (1 - t) + 3.4 * t * (1 - t) + 0.3 * t)), tail = e.t > 0.42 ? Math.min(1, ((e.t - 0.42) / 0.33) ** 0.7) : Math.max(0, u - 0.55);
    for (let i = 0; i < 12; i++) { const a = at(tail + ((u - tail) * i) / 12), b = at(tail + ((u - tail) * (i + 1)) / 12), w = (i + 1) / 12; for (const [c, k] of [[e.c, 0.2], ['#fff', 0.075]]) { g.globalAlpha = fade * (0.25 + 0.75 * w); g.strokeStyle = c; g.lineWidth = cell * k * w * b[2] ** 2; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }
    const [X, Y, S1] = at(u); g.globalAlpha = fade; g.fillStyle = '#fff'; g.save(); g.translate(X, Y); g.rotate(e.t * 9); drawStar(g, 0, 0, cell * (0.18 + 0.12 * u) * S1 ** 2); g.restore();
  }
  rings = rings.filter((e) => (e.t += dt / e.l) < 1);
  for (const e of rings) { const t = 1 - (1 - e.t) ** 3; g.save(); lift(px(e.x), py(e.y), thick(), 1); if (e.fill) { g.fillStyle = e.c; g.globalAlpha = (1 - e.t) * 0.6; g.beginPath(); for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283, r = t * e.R * cell * (i % 2 ? 0.86 : 1); g.lineTo(px(e.x) + Math.cos(a) * r, py(e.y) + Math.sin(a) * r); } g.closePath(); g.fill(); } g.globalAlpha = 1 - ease(e.t); g.strokeStyle = e.fill ? '#fff' : e.c; g.lineWidth = cell * 0.2 * (1 - e.t); g.beginPath(); g.arc(px(e.x), py(e.y), t * e.R * cell, 0, 7); g.stroke(); g.restore(); }
  g.globalAlpha = 1; runs = runs.filter((e) => (e.t += dt) < e.st * 16 ** RUSH);
  for (const e of runs) {
    const farAt = (t) => (Math.max(0, t) / e.st) ** (1 / RUSH), far = farAt(e.t), h = e.d === 'h', at = (f) => [px(e.x + (h ? f * e.k : 0)), py(e.y + (h ? 0 : f * e.k))], v = (far - farAt(e.t - 0.03)) / 0.03, fast = Math.min(1, v / 22), [x, y] = at(far + 0.08 + 0.44 * Math.max(0, 1 - far / 2.5)), a = h ? (e.k > 0 ? 0 : Math.PI) : (e.k * Math.PI) / 2, L = Math.min(far + 0.25, 0.6 + v * 0.2) * cell, z = cell * (1.55 + 0.25 * Math.min(1, e.t / 0.2));
    const hh = (f) => (calm ? 0 : cell * (0.72 + 0.05 * f + 0.028 * f * f)), H = hh(far); shade(x, y, cell * 0.8, H); g.save(); lift(x, y, H, !h); g.save(); g.translate(x, y); g.rotate(a);
    for (const [w0, w1, c0, c1] of [[0.2, 0.42, 'rgba(255,170,70,.55)', 'rgba(255,170,70,0)'], [0.17, 0.27, 'rgba(255,236,150,.8)', 'rgba(255,236,150,0)'], [0.1, 0.08, 'rgba(255,255,255,.95)', 'rgba(255,255,255,0)']]) { const q = g.createLinearGradient(0, 0, -L, 0); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.beginPath(); g.moveTo(0, -cell * w0); g.quadraticCurveTo(-L * 0.4, -cell * (w1 + Math.sin(now * 40) * 0.04), -L, 0); g.quadraticCurveTo(-L * 0.4, cell * (w1 + Math.cos(now * 43) * 0.04), 0, cell * w0); g.fill(); }
    if (!calm && fast > 0.2) { g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const s = ((i * 0.37 + e.t * 5) % 1), Y = ((i % 3) - 1) * cell * 0.36 + (i > 2 ? cell * 0.14 : 0); g.globalAlpha = fast * (1 - s) * 0.8; g.lineWidth = cell * 0.045; g.beginPath(); g.moveTo(cell * 0.4 - s * L * 1.1, Y); g.lineTo(cell * 0.4 - s * L * 1.1 - cell * (0.3 + fast * 0.8), Y); g.stroke(); } g.globalAlpha = 1; } g.restore();
    for (const n of [3, 2, 1]) { const f = farAt(e.t - n * 0.035); if (far - f > 0.12) { const q = at(f); g.restore(); on(q[0], q[1], hh(f), !h, () => ship(e.d, e.k, q[0], q[1], z * (1 - n * 0.05), 0.4, e.c, 0.3 - n * 0.07)); g.save(); lift(x, y, H, !h); } }
    ship(e.d, e.k, x, y, z, 0.7 + 0.5 * fast + 0.2 * Math.sin(now * 55), e.c); g.restore();
    if (e.t < 0.28) { const u = e.t / 0.28; g.globalAlpha = 1 - u; g.strokeStyle = '#fff'; g.lineWidth = cell * 0.13 * (1 - u); const [X, Y] = at(0.2 + u * 0.3); g.save(); lift(X, Y, hh(0.4), !h); g.beginPath(); g.ellipse(X, Y, cell * (h ? 0.15 + u * 0.3 : 0.3 + u), cell * (h ? 0.3 + u : 0.15 + u * 0.3), 0, 0, 7); g.stroke(); g.restore(); g.globalAlpha = 1; } // 飛び出す時の輪
    if (!calm && (e.puff = (e.puff || 0) + dt * (0.5 + fast * 1.4)) > 0.03) { e.puff = 0; const f = Math.random() < 0.5; spark(H, { x, y, vx: (Math.random() - 0.5) * cell * 6, vy: (Math.random() - 0.5) * cell * 6, t: 0, l: 0.6, c: f ? '#ffb347' : '#ffe066', r: cell * 0.11, k: 1 }); spark(H, { x, y, vx: (Math.random() - 0.5) * cell * 2, vy: (Math.random() - 0.5) * cell * 2, t: 0, l: 0.55, c: '#fff', r: cell * 0.14, k: 0, a: 0, soft: 1 }); }
  }
  booms = booms.filter((e) => (e.t += (dt * (e.t > 0.6 ? 1.35 : 1)) / e.l) < 1);
  const PQ = [0.6, 0.5, 0.4][lite()], PW = Math.ceil(fx.width * PQ), PH = Math.ceil(fx.height * PQ), PT = g.getTransform();
  const fog = booms.length ? (fogG ??= document.createElement('canvas').getContext('2d')) : null, view = g; if (fog) { const c = fog.canvas; if (c.width !== PW || c.height !== PH) { c.width = PW; c.height = PH; } }
  const sum = fog ? (fogS ??= document.createElement('canvas').getContext('2d')) : null, late = []; if (sum) { const c = sum.canvas; if (c.width !== PW || c.height !== PH) { c.width = PW; c.height = PH; } else sum.clearRect(0, 0, PW, PH); }
  for (const e of booms) { // 光る玉 → 火の玉 → もくもく。大きさは、実際に消えるマスの中におさめる
    const X = px(e.x), Y = py(e.y), t = e.t < 0.35 ? (e.t / 0.35) ** 2.1 * 0.9 : 0.9 + 0.1 * (1 - (1 - (e.t - 0.35) / 0.65) ** 2), fade = e.t > 0.68 ? 1 - ease((e.t - 0.68) / 0.32) : 1, big = e.R * cell * 0.95, rise = e.t * cell * 0.7;
    on(X, Y, 0, 1, () => { g.globalAlpha = 0.18 * fade; g.fillStyle = '#4a2a35'; g.beginPath(); g.arc(X, Y, big * t * 0.95, 0, 7); g.fill(); g.globalAlpha = 1; halo(X, Y, big * (0.5 + t * 0.95), '#ffb04a', (many > 9 ? 0.45 : 0.8) * (1 - span(e.t, 0.3, 0.8))); });
    if (e.t < 0.6) on(X, Y, thick(), 1, () => { const u = span(e.t, 0.12, 0.6), r = big * (0.3 + 1.2 * (1 - (1 - u) ** 2)); g.globalAlpha = (1 - u) * 0.95; g.strokeStyle = '#fff'; g.lineWidth = cell * (many > 9 ? 0.2 : 0.36) * (1 - u); g.beginPath(); g.arc(X, Y, r, 0, 7); g.stroke(); g.globalAlpha = 1; });
    const heap = []; /* 1つずつ紙に描き、濃さを変えてのせる */ for (const [n, far, size, high, till] of lite() ? [[9, 0.78, 0.35, 0.12, 1], [6, 0.48, 0.39, 0.38, 0.92], [3, 0.22, 0.42, 0.68, 0.86]] : [[12, 0.78, 0.3, 0.12, 1], [8, 0.5, 0.33, 0.38, 0.92], [5, 0.24, 0.34, 0.68, 0.86], [1, 0, 0.4, 0.8, 0.8]]) { if (e.t > till) continue; for (let i = 0; i < n; i++) { const a = i * (6.283 / n) + e.x + far * 3, m = 0.78 + 0.35 * Math.sin(i * 2.4 + e.y + far * 5) ** 2, f = Math.sqrt(Math.min(1, (till - e.t) * 5) * fade); heap.push({ x: X + Math.cos(a) * big * far * t, y: Y + Math.sin(a) * big * far * t, h: big * high * 0.9 * t * m + rise * (0.4 + high), r: big * size * m * (0.16 + t * 0.9) * f, hot: far }); } }
    heap.sort((a, b) => a.y + a.h * 0.2 - b.y - b.h * 0.2); const cool = span(e.t, 0.18, 0.85); for (const q of heap) { const [x, y, s] = proj(q.x, q.y, calm ? 0 : q.h), w = Math.max(0, Math.min(1, cool * 1.5 - (1 - q.hot) * 0.55)); Object.assign(q, { X: x, Y: y, R: q.r * s, i: w < 0.34 ? 0 : w < 0.72 ? 1 : 2 }); }
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; for (const q of heap) { const w = q.R + 4; bx0 = Math.min(bx0, q.X - w); by0 = Math.min(by0, q.Y - w); bx1 = Math.max(bx1, q.X + w); by1 = Math.max(by1, q.Y + w); }
    const FX = Math.max(0, Math.floor((bx0 * PT.a + PT.e) * PQ)), FY = Math.max(0, Math.floor((by0 * PT.d + PT.f) * PQ)), FW = Math.min(PW, Math.ceil((bx1 * PT.a + PT.e) * PQ)) - FX, FH = Math.min(PH, Math.ceil((by1 * PT.d + PT.f) * PQ)) - FY; if (!heap.length || FW < 1 || FH < 1) continue;
    fog.setTransform(1, 0, 0, 1, 0, 0); fog.clearRect(FX, FY, FW, FH); fog.setTransform(PT.a * PQ, 0, 0, PT.d * PQ, PT.e * PQ, PT.f * PQ);
    g = fog; g.globalAlpha = 1; g.fillStyle = INK; g.beginPath(); for (const q of heap) { g.moveTo(q.X + q.R + 2.4, q.Y); g.arc(q.X, q.Y, q.R + 2.4, 0, 7); } g.fill(); // 線は外側だけ。中は陰影で丸く見せる
    for (const q of heap) if (q.R >= 0.5) g.drawImage(smokeBall(q.i), q.X - q.R, q.Y - q.R, q.R * 2, q.R * 2);
    g = view; sum.globalAlpha = Math.min(1, fade * 1.6); sum.drawImage(fog.canvas, FX, FY, FW, FH, FX, FY, FW, FH); late.push(() => { if (e.t < 0.36) on(X, Y, big * 0.25 * t, 0, () => halo(X, Y, big * (0.3 + t * 0.6), '#fff0b0', (many > 9 ? 0.6 : 1) * (1 - (e.t / 0.36) ** 3)));
    if (e.t > 0.1 && e.t < 0.46) on(X, Y, thick(), 1, () => { const u = span(e.t, 0.1, 0.46), a0 = 1 - (1 - u) ** 3, n = many > 9 ? 8 : 14; g.strokeStyle = '#fffbe6'; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + e.x * 1.7 + e.y, k = 0.8 + 0.45 * Math.sin(i * 2.7 + e.x) ** 2, r1 = big * 1.75 * a0 * k, r0 = big * 1.75 * k * Math.max(0, a0 - 0.45 * (1 - u) - 0.08); g.globalAlpha = 1 - u * u; g.lineWidth = cell * 0.13 * (1 - u); g.beginPath(); g.moveTo(X + Math.cos(a) * r0, Y + Math.sin(a) * r0); g.lineTo(X + Math.cos(a) * r1, Y + Math.sin(a) * r1); g.stroke(); } g.globalAlpha = 1; }); }); // 外へ走る光のすじ
  }
  if (sum) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = SMOKE; g.drawImage(sum.canvas, 0, 0, fx.width, fx.height); g.restore(); for (const f of late) f(); }
  // 消えたマス。煙より手前に、ブロックの色の細い枠だけを残す
  marks = marks.filter((e) => (e.t += dt / 0.5) < 1);
  for (const e of marks) { const x = ox + e.x * cell, y = oy + e.y * cell, i = cell * 0.07, a = Math.min(1, (1 - e.t) * 2.2); g.beginPath(); quad(x + i, y + i, x + cell - i, y + cell - i, 0); g.lineJoin = 'round'; g.globalAlpha = a; g.strokeStyle = '#fff'; g.lineWidth = cell * 0.1; g.stroke(); g.strokeStyle = e.c; g.lineWidth = cell * 0.05; g.stroke(); } g.globalAlpha = 1;
  // 飛び散るブロック。放物線で飛び、いくつかは手前まで来る
  debris = debris.filter((e) => { e.t += dt; e.vz -= 27 * cell * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.h += e.vz * dt; e.r += e.w * dt; e.f += e.s * dt; return e.t < 1.25 && e.h > -cell * 3; }).sort((a, b) => a.h - b.h);
  for (const e of debris) { const al = Math.min(1, (e.h < 0 ? 1 + e.h / (cell * 2) : 1) * (1.25 - e.t) * 4), flip = Math.cos(e.f), w = Math.max(0.12, Math.abs(flip)); if (al <= 0) continue; if (e.h > 0) shade(e.x, e.y, cell * 0.4, e.h); on(e.x, e.y, e.h, 0, () => { g.translate(e.x, e.y); g.rotate(e.r); g.globalAlpha = al; for (let i = 3; i > 0; i--) { g.save(); g.translate(Math.sin(e.f) * cell * 0.09 * i, 0); putDark(e.p, 0.82 * w, 0.82); g.restore(); } if (flip > 0) put(e.p, 0, 0, 0.82 * w, 0.82); else putDark(e.p, 0.82 * w, 0.82); }); g.globalAlpha = 1; }
  g.globalAlpha = 1;
  bits = bits.filter((e) => (e.t += dt / e.l) < 1);
  for (const e of bits) { if (!e.soft) e.vy += 15 * cell * dt; e.x += e.vx * dt; e.y += e.vy * dt; const r = e.r * (e.soft ? 0.7 + e.t : 1.15 - e.t * 0.8) * (1 + (e.z || 0) * e.t); // z>0 は、手前へ飛んでくる粒
    g.globalAlpha = 1 - e.t * e.t; g.fillStyle = e.c; if (e.k === 1) drawStar(g, e.x, e.y, r * 1.5); else if (e.k === 2) drawPaw(g, e.x, e.y, r * 2, e.c); else { g.beginPath(); g.arc(e.x, e.y, r, 0, 7); g.fill(); } }
  g.globalAlpha = 1;
  if (flash) { flash.t += dt / flash.l; if (flash.t >= 1) flash = null; else if (!calm) { g.globalAlpha = (1 - flash.t) ** 2 * 0.6; g.fillStyle = flash.c; g.fillRect(-20, -20, innerWidth + 40, innerHeight + 40); g.globalAlpha = 1; } }
  words = words.filter((e) => (e.t += dt / e.l) < 1); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const e of words) { const z = e.t < 0.2 ? 0.3 + 0.85 * Math.sin((e.t / 0.2) * 1.9) / 0.946 : 1.1 - (e.t - 0.2) * 0.08; g.save(); g.translate(e.x, e.y - e.t * cell * 0.5); g.rotate(e.r); g.font = `${e.size}px "Mochiy Pop One","Zen Maru Gothic",sans-serif`; const w = g.measureText(e.s).width, k = Math.min(1, (innerWidth - 24 - e.size * 0.4) / (w * 1.12)); g.translate(Math.max(12 + (w * k) / 2, Math.min(innerWidth - 12 - (w * k) / 2, e.x)) - e.x, 0); g.scale(z * k, z * k); g.globalAlpha = e.t > 0.75 ? (1 - e.t) * 4 : 1; g.lineJoin = 'round'; g.lineWidth = e.size * 0.34; g.strokeStyle = INK; g.strokeText(e.s, 0, 0); g.lineWidth = e.size * 0.14; g.strokeStyle = '#fff'; g.strokeText(e.s, 0, 0); g.fillStyle = e.c; g.fillText(e.s, 0, 0); g.restore(); }
  flies = flies.filter((e) => {
    e.t += dt / (e.punch ? 0.75 : 0.62);
    if (e.punch) { const a = ease(span(e.t, 0, 0.45)), h = span(e.t, 0.45, 0.62) ** 2.2, b = ease(span(e.t, 0.74, 1)), hit = Math.sin(span(e.t, 0.6, 0.76) * 3.14), X = px(e.x) + (1 - h + b) * cell * 0.9, Y = py(e.y) + (1 - h + b) * cell * 1.1, up = cell * (2 + a * 4 - h * 6 + b * 3.5) + thick(), z = cell * 1.55; shade(X, Y, cell * 0.6, up); g.save(); lift(X, Y, up); g.globalAlpha = Math.min(1, e.t * 8) * (1 - b); g.translate(X, Y); g.rotate(-0.35 - a * 0.3 + h * 0.4); g.scale(z * (1 + hit * 0.2), z * (1 - hit * 0.15)); stampHand(); g.restore(); if (e.t > 0.62 && !e.hit) { e.hit = 1; shake = 0.35; rings.push({ x: e.x, y: e.y, t: 0, l: 0.4, R: 1.5, c: '#fff' }); } return e.t < 1; }
    if (e.t >= 1) { shown[e.key]--; tick(e.key); const d = $('g-' + e.key); if (d) { d.classList.remove('hit'); void d.offsetWidth; d.classList.add('hit'); } play.get(); return false; }
    const t = ease(e.t), u = 1 - t, mx = (e.x + e.a) / 2 + e.side * cell * 4, my = Math.max(e.y, e.b) + cell * 0.6; const X = u * u * e.x + 2 * u * t * mx + t * t * e.a, Y = u * u * e.y + 2 * u * t * my + t * t * e.b; if (e.star) { for (const [c, r] of [[e.star, 0.3], ['#fff', 0.17]]) { g.fillStyle = c; g.save(); g.translate(X, Y); g.rotate(e.t * 7); drawStar(g, 0, 0, cell * r); g.restore(); } } else put(e.p, X, Y, 0.8 - t * 0.15); return true;
  });
};
const SMOKE = 0.8; // 爆発の煙の濃さ（1で透けない）
let bestAt = -1, bestSet = null;
const best = () => { if (bestAt !== idle) { bestAt = idle; const q = G.groups().sort((a, b) => b.sp - a.sp || b.cells.length - a.cells.length)[0]; bestSet = new Set(q ? q.cells.map(([x, y]) => G.grid[y][x]) : []); } return bestSet; };

$('sky').innerHTML = sky();
// ---- おへや ----
// 部屋は3D。使えない端末だけ、平らな絵の部屋にする
let den = null, denWait = null, denMod = null, shelfOf = 'all';
const SHELF = [['all', 'ぜんぶ'], [1, 'ふつう'], [2, 'いいもの'], [3, '高級'], ['own', 'もってる']], STARS = ['', '', '★', '★★'];
const denUp = () => (denWait ??= (async () => {
  try { if (no3d) throw 0; denMod = await import('./room3.js'); den = new denMod.Den($('denview')); }
  catch (e) { if (e) console.warn(e); const a = $('denview'), b = a.cloneNode(); a.replaceWith(b); den = new Room(b); }
  den.onMove = () => { store(); }; den.onSfx = (k) => { if (!$('room').hidden && inRoom()) play[k](3); }; den.onNote = (n) => { if (!$('room').hidden && inRoom()) play.pop(n); }; den.onCat = () => { play.pop(4); love(BOND.play(S, 'pet', 2)); }; den.onPlay = (k) => { play.tap(); if (pick) return; if (k === 'owner' && den.ownerDoing !== 'sit') return toast(den.ownerDoing === 'sleep' ? 'かいぬしは、ぐっすり…' : 'かいぬしが、手をふってるにゃ'); if ((k === 'bath' || k === 'shower') && den.ownerDoing === 'bath') return toast('いま、かいぬしが入ってるにゃ'); love(BOND.play(S, k, k === 'owner' || k === 'bath' ? 3 : 2)); const s = k === 'owner' ? 'かいぬしに、なでてもらいに行くよ' : { sofa: 'ソファで、ひとやすみ', hbed: 'かいぬしのベッドで、おひるね', meal: 'ごはんを食べに行くよ', bath: 'おふろに入るにゃ〜', shower: 'シャワーをあびるよ' }[k] || `${GOODS[k].name}で遊ぶみたい！`; if (pane) $('info').textContent = s; else toast(s); };
})());
// ---- もちゃとのお話 ---- なかよし度がたまると、つづきが読める
const love = (n) => { if (!n) return; store(); bondHud(); if (!$('room').hidden && den?.look) { const e = document.createElement('div'); e.className = 'plusb'; e.textContent = `なかよし +${n}`; $('bond').append(e); e.animate([{ transform: 'translateY(6px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1, offset: 0.2 }, { transform: 'translateY(0)', opacity: 1, offset: 0.7 }, { transform: 'translateY(-8px)', opacity: 0 }], { duration: 1500 }).onfinish = () => e.remove(); } };
const bondHud = () => { S.bond ??= BOND.fresh(S); const b = S.bond, e = BOND.EP[b.ep], on = BOND.ready(S); $('bondn').textContent = on ? '新しいお話！' : e ? `なかよし ${b.p}/${e.at}` : `なかよし ${b.p}`; $('bondb').style.width = `${BOND.progress(S) * 100}%`; $('bond').classList.toggle('dot', on); $('bond').hidden = !!pane || !!craft || reading; };
let reading = false, askStory = 0;
const readEp = async (i) => {
  const e = BOND.EP[i], first = i === S.bond.ep; if (reading || !den?.look) return; reading = true; setPane(''); TW ??= await import('./town.js'); roomPost(); bondHud(); $('dock').hidden = true; if (den.ownerDoing === 'sit') { den.only = 'owner'; den.restart('owner'); } const g = den.items.get('owner').position; den.eyeAt = { x: g.x + 0.5, y: 1.1, z: g.z + 0.3 }; den.zoomTo = 0.42;
  $('epname').innerHTML = `<small>第${i + 1}話</small>${e.name}`; $('epname').hidden = false; play.make(); await nap(1700); $('epname').hidden = true; await scene(e.lines, (q) => { $('room').classList.toggle('memo', !!q?.[3]); $('room').classList.toggle('rain', q?.[3] === 'r'); });
  $('room').classList.remove('memo', 'rain'); $('dock').hidden = false; reading = den.only = false; den.eyeAt = null; den.zoomTo = WIDE; lookName(); if (!first) return bondHud();
  S.bond.ep++; S.coins += e.coins; if (e.gift && !S.goods.includes(e.gift)) S.goods.push(e.gift); store(); $('coins2').textContent = money(); bondHud(); play.buy(); den.cheer('mocha');
  open(`<div class="hero" data-pet="mocha cheer"></div><h2>第${i + 1}話 おしまい</h2><p>${e.name}</p><p>コイン +${e.coins}${e.gift ? `<br>思い出の品「${GOODS[e.gift].name}」をもらった！` : ''}</p>${BOND.EP[i + 1] ? `<p class="goal">つぎのお話は、なかよし度 ${BOND.EP[i + 1].at} で読めるよ</p>` : '<p class="goal">いまのお話は、ここまで。ふたりの毎日は、つづくにゃ</p>'}<button class="big pop" id="ok">とじる</button>`, close); $('ok').onclick = close;
};
const bondCard = () => { const b = S.bond, on = BOND.ready(S); open(`<h2>もちゃとのお話</h2><p>なかよし度 <b>${b.p}</b></p><p class="fine">ステージやバイトのクリア、家具の組み立て、町の建設、なでる・遊ぶで、たまります。高級な家具ほど、たくさん増えます。</p>${BOND.EP.map((e, i) => `<div class="q ${i > b.ep || (i === b.ep && !on) ? 'no' : ''}"><div>第${i + 1}話　${i < b.ep || (i === b.ep && on) ? e.name : '？？？'}<br><small>${i < b.ep ? '読んだ' : i === b.ep && on ? '読めるよ！' : `なかよし度 ${e.at}`}</small></div>${i < b.ep || (i === b.ep && on) ? `<button data-ep="${i}" class="${i === b.ep ? 'hot' : ''}">${i < b.ep ? 'もう一度' : '読む'}</button>` : ''}</div>`).join('')}`, close); card.querySelectorAll('[data-ep]').forEach((e) => (e.onclick = () => { close(); readEp(+e.dataset.ep); })); };
$('bond').onclick = () => { play.tap(); if (BOND.ready(S)) readEp(S.bond.ep); else bondCard(); };
// ---- 家具の宅配 ---- 注文 → 玄関に届く → 受け取る → 場所を決める → トンカン組み立て
const SHIP = 20, HITS = 8, WIDE = 0.68, GATE = { x: 5.3, y: 1.0, z: 5.4 }; // 届くまでの秒数、たたく回数、ふだんの引き具合
let craft = null, rang = '';
const late = (q) => Math.max(0, Math.ceil((q.due - Date.now()) / 1000)), parcelOf = () => Object.keys(S.parcel).map((id) => [id, S.parcel[id]]).filter(([id]) => GOODS[id]);
const laterCraft = () => { if (!craft) return; craft = null; den.onTap = null; if (den.job) den.built(1); den.making = null; den.eyeAt = den.focus = null; };
const postBar = (html, ...btn) => { const e = $('parcel'), sig = html + btn.map((b) => b[0]).join(); if (e.dataset.s === sig) return; e.dataset.s = sig; e.hidden = !html; if (!html) return; e.innerHTML = `<span>${html}</span>`; for (const [t, f, c] of btn) { const b = document.createElement('button'); b.textContent = t; b.className = c || ''; b.onclick = f; e.append(b); } };
const denWord = (t, [x, y, z]) => { const [X, Y] = den.screen(x, y, z), e = document.createElement('div'); e.className = 'tonkan'; e.textContent = t; $('denbox').append(e); const r = (Math.random() - 0.5) * 24; e.animate([{ transform: `translate(${X}px,${Y}px) translate(-50%,-50%) rotate(${r}deg) scale(.4)`, opacity: 0 }, { transform: `translate(${X}px,${Y - 26}px) translate(-50%,-50%) rotate(${r}deg) scale(1.2)`, opacity: 1, offset: 0.25 }, { transform: `translate(${X}px,${Y - 34}px) translate(-50%,-50%) rotate(${r}deg) scale(1)`, opacity: 1, offset: 0.7 }, { transform: `translate(${X}px,${Y - 52}px) translate(-50%,-50%) rotate(${r}deg) scale(1)`, opacity: 0 }], { duration: 620, fill: 'both' }).onfinish = () => e.remove(); };
// かいぬしへのお願い。右のボタンからいつでも頼める。忙しい時は、終わってからやってくれる
const orders = () => {
  const e = $('orders'), on = !!den?.look && !!den.state && !pane && !craft && !reading; e.hidden = !on; if (!on) return; const now = den.ownerNow, zz = den.ownerDoing === 'sleep';
  for (const b of e.querySelectorAll('button')) { const k = b.dataset.o; b.classList.toggle('on', now === k); if (k === 'sleep') b.lastElementChild.textContent = zz ? 'おこす' : 'ねる'; }
};
for (const b of document.querySelectorAll('#orders button')) b.onclick = () => { const k = b.dataset.o, zz = den.ownerDoing === 'sleep', busy = den.ownerDoing === 'move' || den.ownerDoing === 'bath'; play.tap(); den.ask(k === 'sleep' && zz ? 'wake' : k); toast(`${busy ? 'つぎに、' : ''}${{ bath: 'おふろに入るね', sleep: zz ? 'おはよ〜…' : 'おやすみ〜', dress: 'お着替えするね' }[k]}`); orders(); };
const roomPost = () => {
  if (reading) { $('orders').hidden = true; return postBar(''); }
  orders(); bondHud(); if (askStory && Date.now() > askStory) { askStory = 0; if (BOND.ready(S) && !craft && !pane && !reading && veil.hidden) return void readEp(S.bond.ep); } // 部屋に入った時だけ、自分から始まる
  if (!den?.look || !den.state || pane) return postBar(''); const all = parcelOf(), here = all.filter(([, q]) => !q.got && !late(q)), got = all.filter(([, q]) => q.got), ride = all.filter(([, q]) => !q.got && late(q)); den.parcels([...here, ...got].filter(([id]) => id !== craft?.id).map(([id]) => id), here.length > 0);
  if (craft) return;
  if (here.length) { const k = here.map(([id]) => id).join(); if (rang !== k) { rang = k; play.chime(); den.eyeAt = GATE; den.zoomTo = 0.42; lookName(); } return postBar(`<b>ピンポーン！</b>${here.map(([id]) => GOODS[id].name).join('と')}が届いたよ`, ['受け取る', () => { play.pop(5); for (const [, q] of here) q.got = 1; store(); rang = ''; toast('ありがとにゃ！ はこを開けて、組み立てよう'); roomPost(); }, 'ok']); }
  if (got.length) { const [id] = got[0]; return postBar(`玄関に<b>${GOODS[id].name}</b>の箱があるよ`, [GOODS[id].wall ? '取り付ける' : '組み立てる', () => place(id), 'ok']); }
  if (ride.length) { const [id, q] = ride[0]; return postBar(`<b>${GOODS[id].name}</b>を配達中… あと${late(q)}秒`); } postBar('');
};
// 置く場所を決める。つまんで動かせる
const place = (id) => { play.tap(); craft = { id, n: 0 }; den.making = id; view(); den.eyeAt = null; den.focus = id; den.zoomTo = 0.5; postBar('つまんで、置きたい場所へ', ['あとで', () => { S.parcel[id].spot = trial.items[id]; laterCraft(); store(); setPane(''); }], ['ここに決めた', () => hammer(id), 'ok']); };
const hammer = (id) => {
  S.parcel[id].spot = trial.items[id]; store(); play.make(); craft.on = 1; den.zoomTo = 0.4; den.build(id); const say = () => postBar(`<b>トンカン！</b>${GOODS[id].wall ? '取り付け' : '組み立て'}中<i class="pbar"><u style="width:${(craft.n / HITS) * 100}%"></u></i>`, ['トンカン', hit, 'hot']);
  const hit = () => { if (!craft || craft.id !== id || craft.n >= HITS) return true; craft.n++; const last = craft.n === HITS; say(); den.knock(craft.n / HITS, (k, p) => { play.knock(k); denWord(k ? 'カン！' : 'トン！', p); if (last && k) setTimeout(() => done(id), 380); }); return true; };
  den.onTap = hit; say();
};
const done = (id) => { if (craft?.id !== id) return; love(BOND.add(S, [0, 10, 40, 150][GOODS[id].grade])); const spot = S.parcel[id].spot; delete S.parcel[id]; S.goods.push(id); S.room.items[id] = spot; craft = null; den.onTap = null; trial = null; den.built(); view(); store(); play.buy(); toast(`${GOODS[id].name}が、できあがったにゃ！`); postBar(''); setTimeout(() => { if (!craft && !pane && !$('room').hidden) { den.focus = null; den.zoomTo = WIDE; lookName(); } }, 2200); };
setInterval(() => { if (!$('room').hidden) roomPost(); if (S?.parcel) $('toden').classList.toggle('dot', parcelOf().some(([, q]) => q.got || !late(q)) || BOND.ready(S)); }, 500);
// 部屋の画面。pane='' は部屋だけ、wear/pals は別の画面、goods/wall は部屋を見ながら置く
let pane = '', tab = 'wear', who = 'mocha', pick = null, trial = null, tryPet = null, tryId = '';
const TAB = { wear: 'ふく', pals: 'ともだち', goods: 'かぐ', wall: 'もよう' }, inRoom = () => pane !== 'wear' && pane !== 'pals';
const arts = {}, art = (k, f) => (arts[k] ??= f()); // 一覧の絵は1度だけ描いて使い回す
// 3Dの家具の写真は、画面が止まらないよう1枚ずつ撮る
const shots = []; const shotOf = (id) => { const c = document.createElement('canvas'); c.width = c.height = 150; shots.push([c, id]); if (shots.length === 1) setTimeout(shoot, 30); return c; }, shoot = () => { const [c, id] = shots[0]; c.getContext('2d').drawImage(denMod.photo(id), 0, 0); shots.shift(); if (shots.length) setTimeout(shoot, 30); };
const setPane = (p) => { if (craft) laterCraft(); pane = p; if (p) tab = p; pick = null; $('room').dataset.pane = p || 'main'; $('dent').textContent = p ? TAB[p] : 'もちゃのおへや'; if (den?.look) { den.focus = den.eyeAt = null; den.zoomTo = WIDE; } lookName(); shop(); $('goods').scrollTop = $('goods').scrollLeft = 0; den?.fit(); fitTry(); };
const lookName = () => { $('look').lastElementChild.textContent = den?.look && den.zoomTo < 0.7 ? 'ぜんぶ' : 'もちゃ'; };
// 試着姿。大きな絵で、その場で動く
const fitTry = () => { const c = $('tryon'), r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (r.width) { c.width = r.width * d; c.height = r.height * d; } };
const tryFrame = (dt) => {
  const c = $('tryon'), g = c.getContext('2d'), id = tab === 'pals' && pick ? pick : who; if (!c.width) return fitTry(); if (tryId !== id) { tryId = id; tryPet = new Pet(id, 1); tryPet.set('cheer', 1); }
  tryPet.wear = pick && tab === 'wear' ? { ...S.wear[id], [WEAR[pick].slot]: pick } : S.wear[id]; tryPet.step(dt); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.lineCap = g.lineJoin = 'round'; tryPet.draw(g, c.width / 2, c.height * 0.9, Math.min(c.height / 3.15, c.width / 3.2));
};
// まだ持っていない家具・もようは、買う前に部屋で試せる
const view = () => {
  if (widen(S.room)) store(); if (!den) return; let st = S.room; trial = null;
  if (pick && tab === 'goods' && !S.room.items[pick]) st = trial = { ...S.room, items: { ...S.room.items, [pick]: [...GOODS[pick].at] } };
  if (craft) st = trial = { ...S.room, items: { ...S.room.items, [craft.id]: [...S.parcel[craft.id].spot] } };
  if (pick && tab === 'wall') { const [k, id] = pick.split(':'); st = { ...S.room, [k]: id }; }
  den.sync(['mocha'], S.wear, st); if (den.look && pane === 'goods') { den.focus = pick; den.zoomTo = pick ? 0.55 : 1; } // 選んだ家具の所へ寄る
};
const priceOf = () => (tab === 'wear' ? WEAR[pick] : tab === 'pals' ? PALS[pick] : tab === 'goods' ? GOODS[pick] : (pick.startsWith('wall') ? WALL : FLOOR)[pick.split(':')[1]]);
const shop = () => {
  $('coins2').textContent = money();
  if (!pane) return view(); // 部屋だけの時は、一覧を作らない
  $('who').hidden = tab !== 'wear'; if (!S.pals.includes(who)) who = 'mocha';
  $('who').innerHTML = ['mocha', ...S.pals].map((k) => `<button data-w="${k}" aria-pressed="${k === who}">${k === 'mocha' ? 'もちゃ' : PALS[k].name}</button>`).join('');
  $('who').querySelectorAll('button').forEach((b) => (b.onclick = () => { who = b.dataset.w; shop(); }));
  const box = $('goods'), top = box.scrollTop, side = box.scrollLeft, add = (id, name, art, own, on, d, act) => { const b = document.createElement('button'); b.className = (on ? 'on' : '') + (d?.grade > 1 ? ` g${d.grade}` : '') + (pick === id ? ' sel' : '') + (!own && tab === 'pals' ? ' far' : ''); b.append(art, name); const m = document.createElement('small'); m.textContent = own ? (tab === 'goods' && S.parcel[id] ? (late(S.parcel[id]) ? '配達中' : '玄関にある') : on ? (tab === 'goods' ? '置いてある' : 'つかい中') : tab === 'pals' ? '町にいる' : 'もってる') : tab === 'pals' ? `第${STORY.joinAt[id].ch + 1}章` : d.gift ? 'お話でもらえる' : `${d.price}枚`; b.append(m); b.onclick = () => { play.tap(); if (own) { pick = null; act(); store(); } else if (d.gift) { toast('もちゃとのお話を読むと、もらえるよ'); return; } else pick = pick === id ? null : id; shop(); }; box.append(b); };
  box.innerHTML = '';
  if (tab === 'wear') for (const id in WEAR) { const w = WEAR[id], on = S.wear[who]?.[w.slot] === id; add(id, w.name, art(`w:${id}`, () => portrait('mocha', 'idle', { [w.slot]: id }, 260, 250)), S.own.includes(id), on, w, () => { S.wear[who] = { ...S.wear[who], [w.slot]: on ? null : id }; }); }
  if (tab === 'pals') for (const id in PALS) add(id, `${PALS[id].name}\n${PALS[id].dog ? 'ワンコ' : coatOf(id).long ? '長毛' : '短毛'}`, art(`p:${id}${JSON.stringify(S.wear[id] || 0)}`, () => portrait(id, 'idle', S.wear[id], 260, 250)), S.pals.includes(id), false, PALS[id], () => { who = id; queueMicrotask(() => setPane('wear')); });
  if (tab === 'goods') { const w = $('who'); w.hidden = false; w.innerHTML = SHELF.map(([k, n]) => `<button data-f="${k}" aria-pressed="${String(shelfOf) === String(k)}">${n}</button>`).join(''); w.querySelectorAll('button').forEach((b) => (b.onclick = () => { play.tap(); shelfOf = b.dataset.f; pick = null; box.scrollLeft = 0; shop(); })); }
  if (tab === 'goods') for (const id of Object.keys(GOODS).filter((id) => { const o = GOODS[id], mine = S.goods.includes(id) || S.parcel[id]; return (den?.look || !o.v3) && (!o.gift || mine || shelfOf === 'all') && (shelfOf === 'all' || (shelfOf === 'own' ? mine : o.grade === +shelfOf)); })) { const on = !!S.room.items[id]; add(id, `${STARS[GOODS[id].grade]}${GOODS[id].name}`, art(`g:${id}`, () => (GOODS[id].v3 && den?.look ? shotOf(id) : thumb('goods', id))), S.goods.includes(id) || !!S.parcel[id], on, GOODS[id], () => { if (S.parcel[id]) return; if (!on) S.room.items[id] = [...GOODS[id].at]; pick = id; }); } // 持っている家具は、選ぶと部屋に出る
  if (tab === 'wall') for (const [k, T, own] of [['wall', WALL, S.walls], ['floor', FLOOR, S.floors]]) for (const id in T) add(`${k}:${id}`, T[id].name, art(`${k}:${id}`, () => thumb(k, id)), own.includes(id), S.room[k] === id, T[id], () => { S.room[k] = id; });
  box.scrollTop = top; box.scrollLeft = side; view();
  const b = $('buy'); b.hidden = !pick;
  if (!pick) $('info').textContent = { wear: 'だれに着せるか選んで、服をタップ', pals: `友達は町でくらしているよ（${S.pals.length}/${Object.keys(PALS).length}匹）。タップで着せ替え`, goods: '家具を選ぶと、部屋に置いて見られるよ', wall: 'かべとゆかを選んでね' }[tab];
  else {
    if (tab === 'goods' && S.goods.includes(pick)) { $('info').textContent = `${GOODS[pick].name}：つまんで好きな場所へ`; b.textContent = 'しまう'; b.disabled = false; return; }
    const d = priceOf(), lack = d.price - S.coins; if (tab === 'pals') { b.hidden = true; $('info').textContent = `${d.name}は、町に${bname(STORY.joinAt[pick])}ができると仲間になるよ`; return; }
    $('info').textContent = `${d.name}を${tab === 'wear' ? 'ためし着中' : tab === 'goods' ? 'ためし置き中' : 'おためし中'}${lack > 0 ? `（あと${lack}枚）` : ''}`; b.textContent = `${tab === 'goods' && den?.look ? '注文' : 'かう'} ${d.price}`; b.disabled = lack > 0;
  }
};
$('buy').onclick = () => {
  if (pick && tab === 'goods' && S.goods.includes(pick)) { delete S.room.items[pick]; pick = null; play.tap(); store(); return shop(); }
  const d = priceOf(); if (!pick || tab === 'pals' || S.coins < d.price) return; S.coins -= d.price;
  if (tab === 'wear') { S.own.push(pick); S.wear[who] = { ...S.wear[who], [d.slot]: pick }; }
  else if (tab === 'goods' && den?.look) { S.parcel[pick] = { spot: trial?.items[pick] || [...d.at], due: Date.now() + SHIP * 1000 }; const n = d.name; pick = null; play.buy(); store(); setPane(''); toast(`${n}を注文したにゃ！ もうすぐ届くよ`); return; }
  else if (tab === 'goods') { S.goods.push(pick); S.room.items[pick] = trial?.items[pick] || [...d.at]; }
  else { const [k, id] = pick.split(':'); (k === 'wall' ? S.walls : S.floors).push(id); S.room[k] = id; }
  pick = null; play.buy(); store(); shop(); if (inRoom()) den?.cheer('mocha'); else tryPet?.set('cheer', 1.6);
};
let denFrom = 0;
const goDen = (from) => { denFrom = from; play.tap(); wake(); pick = null; $('home').hidden = $('town').hidden = true; $('room').hidden = false; setPane(''); denUp().then(() => { if ($('room').hidden) return; den.quality?.(town ? town.q : 2); den.fit(); view(); rang = ''; den.eyeAt = null; den.zoomTo = WIDE; lookName(); askStory = Date.now() + 1800; }); };
$('den').onclick = () => goDen(0);
for (const b of $('dock').children) b.onclick = () => { play.tap(); const p = b.dataset.p; if (p !== 'look') return setPane(p); if (den?.look) { den.eyeAt = null; den.zoomTo = den.zoomTo > 0.7 ? 0.36 : 1; lookName(); } }; // 虫めがね：部屋ぜんぶ ⇔ もちゃを追いかける
$('denback').onclick = () => { if (reading) return; if (craft) { S.parcel[craft.id].spot = trial?.items[craft.id] || S.parcel[craft.id].spot; laterCraft(); store(); return setPane(''); } play.tap(); store(); if (pane) return setPane(''); if (denFrom) goTown(); else home(); };
addEventListener('resize', () => { if (!$('room').hidden) { den?.fit(); fitTry(); } if (!$('town').hidden) town?.fit(); });

// ---- まち ----
let TW = null, town = null, telling = false, talk = null, gainsOn = [];
const SKY = [['いま', null], ['ひる', 11], ['ゆうがた', 17.6], ['よる', 21]]; let skyI = 0;
const bar = (html, ...btn) => { $('act').hidden = !html; $('tbar').hidden = !!html; $('actt').textContent = html || ''; $('actb').replaceChildren(...btn.map(([n, f, c, off]) => { const b = document.createElement('button'); b.textContent = n; b.className = c || ''; b.disabled = !!off; b.onclick = f; return b; })); };
const idleTown = () => { bar(''); if (telling) $('tbar').hidden = true; };
const bname = (p) => STORY.NAME[p.k];
const myName = (id) => (id === 'mocha' ? 'もちゃ' : id === 'owner' ? 'かいぬし' : PALS[id]?.name || 'お客さん');
const townHud = () => {
  const s = S.town, p = STORY.upNext(s.step), { title, n, all } = STORY.inChapter(s.step), ready = p && S.coins >= p.price; S.townLv = STORY.chapterOf(s.step) * 2 + 1 + (p.rank ? (p.rank - 1) * 4 : 0); $('coins3').textContent = money();
  $('lvt').textContent = title; $('lvb').style.width = `${(n / all) * 100}%`; $('build').innerHTML = `${ready ? (p.rank ? 'ランクアップ！' : '建てられる！') : `つぎは あと${p.price - S.coins}枚`}<small>${bname(p)}${p.rank ? ` ★${p.rank}` : ''}</small>`; $('build').classList.toggle('ready', !!ready);
  const rate = ECON.income(s.step); $('rate').textContent = rate ? `+${rate}/分` : ''; workHud();
};
// ---- お店の売上とアイテム作り ----
// 作っている間は輪が進み、できたら建物の上ではずむ
const itemArt = (m, px) => { if (!m.bag) return icon({ k: m.k }); if (jobArt) return jobArt(m.k); return icon({ k: 'coin' }); };
const mins = (ms) => { const m = Math.ceil(ms / 6e4); return m >= 60 ? `${Math.floor(m / 60)}時間${m % 60 ? `${m % 60}分` : ''}` : `${m}分`; };
let workSig = '';
const workHud = () => {
  const s = S.town, list = town ? town.st.b.filter((b) => ECON.MAKER[b.id] && s.make?.[b.id]) : [], sig = list.map((b) => `${b.id}${ECON.work(s, b.id).done}${!!jobArt}`).join(); $('purse').classList.toggle('dot', list.some((b) => ECON.work(s, b.id).done)); if (sig === workSig && gainsOn.length === list.length) { gainsOn = list; return; }
  workSig = sig; gainsOn = list; $('gains').replaceChildren(...list.map((b) => { const d = document.createElement('div'); d.className = 'gain' + (ECON.work(s, b.id).done ? ' done' : ''); d.append(itemArt(ECON.MAKER[b.id])); return d; }));
};
const receive = (id) => { const m = ECON.MAKER[id], n = ECON.take(S, id); play.buy(); store(); workHud(); toast(`${m.name}を${n}個もらったにゃ！`); };
const askFor = (id) => { ECON.order(S.town, id); play.make(); store(); workHud(); };
// お会計：見えているお店の売上は、お客さんがレジで払った時に入る。見えないお店の分は、しずかに足す
const fly = (cls, x, y, keys, opt, text) => { const d = document.createElement('div'); d.className = cls; if (text) d.textContent = text; else d.append(icon({ k: 'coin' })); $('fly').append(d); const a = d.animate(keys(x, y), { fill: 'both', ...opt }); a.onfinish = () => d.remove(); return a; };
const due = new Map(); let cycleAt = 0, payAt = 0, lastAt = 0, awaySum = 0;
const credit = (n) => { const s = S.town; n = Math.min(n, Math.floor(s.till || 0)); if (n < 1) return 0; s.till -= n; S.coins += n; if (!telling) $('coins3').textContent = TEST ? '∞' : S.coins; return n; };
const pay = (b, p) => {
  if (telling || atStart || $('town').hidden || !ECON.isShop(b.id)) return; const got = credit(Math.floor(due.get(b.id) || 0)); if (got) due.set(b.id, due.get(b.id) - got); if (calm) return;
  const [x, y] = town.screen(...p), k = Math.max(0.55, Math.min(1, 34 / town.dist)); if (x < 0 || x > town.w || y < 70) return;
  for (const dx of got > 9 ? [-16, 2, 18] : [0]) fly('zeni', x, y, () => [{ transform: `translate(${x}px,${y + 10}px) scale(${0.3 * k})`, opacity: 0, easing: 'ease-out' }, { transform: `translate(${x + dx * 0.7}px,${y - 30 * k}px) scale(${k})`, opacity: 1, offset: 0.35, easing: 'ease-in' }, { transform: `translate(${x + dx}px,${y - 14 * k}px) scale(${k})`, opacity: 1, offset: 0.7 }, { transform: `translate(${x + dx}px,${y - 20 * k}px) scale(${0.7 * k})`, opacity: 0 }], { duration: 950, delay: Math.abs(dx) * 3 });
  if (got) fly('zenit', x, y, () => [{ transform: `translate(${x}px,${y - 30 * k}px) translate(-50%,0) scale(${0.5 * k})`, opacity: 0 }, { transform: `translate(${x}px,${y - 58 * k}px) translate(-50%,0) scale(${k})`, opacity: 1, offset: 0.3 }, { transform: `translate(${x}px,${y - 66 * k}px) translate(-50%,0) scale(${k})`, opacity: 1, offset: 0.75 }, { transform: `translate(${x}px,${y - 78 * k}px) translate(-50%,0) scale(${k})`, opacity: 0 }], { duration: 1200 }, `+${got}`);
};
setInterval(() => { if (document.hidden || atStart || S.town?.v !== 3) return; awaySum += ECON.tick(S.town); if (!$('town').hidden && town && !telling) workHud(); }, 1000);
const earnFrame = () => {
  const now = performance.now(), dt = Math.min(1, (now - lastAt) / 1000); lastAt = now; if (telling || !veil.hidden || atStart || !ECON.income(S.town.step)) return;
  const on = new Set(); for (const b of town.st.b) if (b.id !== 'site' && STORY.NAME[b.k] && ECON.isShop(b.id) && town.onView(b.x + 2.5, b.y + 2.5, 1)) { on.add(b.id); due.set(b.id, (due.get(b.id) || 0) + (ECON.rateOf(b.id, b.rank) * dt) / 60); } for (const id of due.keys()) if (!on.has(id)) due.delete(id);
  if (awaySum || now - cycleAt > 5000) { cycleAt = now; let keep = 0; for (const v of due.values()) keep += v; credit(Math.floor((S.town.till || 0) - keep)); if (awaySum) toast(`おるすばん中に、${awaySum}枚かせいだにゃ！`); awaySum = 0; if (now - payAt > 15000) { payAt = now; store(); } if (!telling) townHud(); }
};
// かせぎの一覧。アイテムのお願いも、まとめてできる
const shopList = () => {
  const s = S.town, now = Date.now(), have = ECON.makers(s.step), row = (id) => { const m = ECON.MAKER[id], w = ECON.work(s, id, now), n = STORY.rankOf(id, s.step), own = (m.bag ? S.job.items : S.tools)[m.k] || 0, ok = have.includes(id); return `<div class="q ${ok ? '' : 'no'}"><span data-it="${id}"></span><div>${m.name}<em>${ok ? STORY.NAME[id] : m.bag ? 'バイト用' : ''}</em><br><small>${!ok ? `${STORY.NAME[id]}を建てると、つくれる` : w?.done ? 'できあがり！' : w ? 'つくり中' : `${m.min}分で${n}個（所持${own}）`}</small>${w && !w.done ? `<i class="pbar"><u style="width:${w.p * 100}%"></u></i>` : ''}</div>${ok ? `<button data-mk="${id}" class="${w?.done ? 'hot' : ''}" ${w && !w.done ? 'disabled' : ''}>${w?.done ? 'もらう' : w ? `あと${mins(w.left)}` : 'お願い'}</button>` : ''}</div>`; };
  const ids = Object.keys(ECON.MAKER), idle = have.filter((id) => !ECON.work(s, id, now) || ECON.work(s, id, now).done), up = ECON.bonus(s.step);
  open(`<h2>町のかせぎ</h2><div class="earn"><p>お店の売上<b>1分 ${ECON.income(s.step)}枚</b></p><p>パズル・バイトのごほうび<b>+${up}%</b></p></div><p class="fine">お客さんがレジでお会計すると、売上が入ります。画面に見えないお店の分も入ります。おるすばん中は半分のペースで、${ECON.AWAY / 60}時間分までたまります。</p><h3>アイテムづくり</h3>${ids.map(row).join('')}${idle.length > 1 ? '<button class="big pop" id="ok">ぜんぶ、もらってお願い</button>' : ''}`, close);
  card.querySelectorAll('[data-it]').forEach((e) => e.append(itemArt(ECON.MAKER[e.dataset.it]))); const go = (id) => { if (ECON.work(S.town, id)?.done) receive(id); else askFor(id); };
  card.querySelectorAll('[data-mk]').forEach((b) => (b.onclick = () => { go(b.dataset.mk); shopList(); })); if (idle.length > 1) $('ok').onclick = () => { for (const id of idle) { if (ECON.work(S.town, id)?.done) receive(id); askFor(id); } shopList(); };
};
$('purse').onclick = () => { if (telling || !town) return; idleTown(); play.tap(); shopList(); };
// ---- お話 ----
// 会話。画面をタップで次へ。[だれ, せりふ, 表情] の並び
const faces = {};
const faceOf = async (id, mood = 'idle') => { const k = id + mood; if (faces[k]) return faces[k]; if (id === 'owner') { const { owner } = await import('./owner.js'), o = owner(); for (let i = 0; i < 40; i++) o.step(1, 1 / 30, mood === 'cheer' ? 'wave' : 'watch', 0); return (faces[k] = TW.snapshot(o.root, 260, [[1.2, 2.3, 7.4], [0, 1.72, 0]])); } return (faces[k] = portrait(id, mood || 'idle', S.wear[id], 260, 250)); };
const scene = (lines, onLine) => new Promise((end) => {
  const box = $('scene'); let i = -1, busyNow = false; box.hidden = false; $('says').hidden = true;
  const done = () => { box.hidden = true; box.onclick = $('skip').onclick = null; onLine?.(null); end(); };
  const next = async () => { if (busyNow) return; if (++i >= lines.length) return done(); busyNow = true; onLine?.(lines[i]); const [id, text, mood] = lines[i], f = $('sface'); $('sname').textContent = id ? myName(id) : ''; $('sname').hidden = !id; $('stext').textContent = text; f.replaceChildren(); f.hidden = !id; if (id) { f.append(await faceOf(id, mood)); f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; } busyNow = false; };
  box.onclick = () => { play.tap(); next(); }; $('skip').onclick = (e) => { e.stopPropagation(); play.tap(); done(); }; next();
});
// 進みぐあいを、町の形に直す。前の自由に置く町は、かかったコインにして返す
const OLD_PRICE = { house: 250, cafe: 400, flower: 350, bakery: 550, fish: 600, run: 500, post: 700, book: 750, bath: 1000, clock: 1300, wheel: 2500, tree: 30, sakura: 60, bed: 25, lamp: 50, bench: 45, stall: 180, fountain: 450, statue: 900, path: 4, brick: 6, sand: 2, pond: 12, fence: 6 };
const plot = () => {
  if (S.town?.v !== 3) { const o = S.town; let back = 0; if (o?.b) { for (const b of o.b) back += OLD_PRICE[b.k] || 0; for (const k in o.map) back += OLD_PRICE[o.map[k]] || 0; for (const k in S.box) back += (OLD_PRICE[k] || 0) * S.box[k]; write('mocha-pon-oldtown', o); } S.town = STORY.fresh(); S.box = {}; if (back) { S.coins += back; S.town.back = back; } store(); }
  if (S.town.step === 23 && !S.town.p2) S.town.told = Math.min(S.town.told, 22); S.town.p2 = 1; S.town.ch = STORY.chapterOf(S.town.step); for (const p of STORY.PLAN.slice(0, STORY.START + S.town.step)) if (p.join && p.join !== 'mocha' && !S.pals.includes(p.join)) S.pals.push(p.join); return TW.plan(S.town);
};
const nap = (ms) => new Promise((f) => setTimeout(f, ms)), lotB = (p) => { const [x, y] = STORY.lotOf(p, TW.BUILD[p.k].size); return { k: p.k, x, y, r: 0 }; };
// 町を開いた時：はじまりのお話 → つぎに建てるもののお話
const tell = async () => {
  if (telling || TEST || $('town').hidden || !veil.hidden || !town) return; const s = S.town, p = STORY.upNext(s.step); if (s.told >= s.step && !s.back) return;
  telling = true; idleTown(); try {
    if (s.told < 0 && s.step === 0) await scene(STORY.PROLOGUE); if (s.back) { await scene([['mocha', `前の町の建物は、コイン${s.back}枚にかえておいたにゃ。`], ['owner', 'これからは、お話といっしょに町を大きくしていこう。']]); delete s.back; }
    if (p && s.told < s.step) { town.peek(lotB(p), 9, 3); await scene(p.pre); } s.told = s.step; store();
  } finally { telling = false; } idleTown(); townHud(); if (!$('town').hidden) nextCard();
};
const nextCard = () => {
  const p = STORY.upNext(S.town.step); play.tap(); const { title, n, all } = STORY.inChapter(S.town.step), lack = p.price - S.coins;
  open(`<p class="chap">${title}（${n}/${all}）</p><h2>${p.rank ? `${bname(p)}を<br>ランクアップ！` : `つぎは、${bname(p)}を<br>建てよう！`}</h2>${p.rank ? `<p class="star">${p.rank > 2 ? `★${p.rank - 1}` : '★1'} → <b>★${p.rank}「${STORY.ranked(p.k, p.rank)}」</b></p>` : ''}<div class="site"></div><p>${p.note || '新しいおうち'}${p.join && !S.pals.includes(p.join) ? `<br><b>${myName(p.join)}が仲間になって、${ECON.staffed(p.id) ? '店番をするよ' : '住むよ'}</b>` : ''}</p><div class="merit">${ECON.merit(p.id, p.rank || 1).map((t) => `<span>${t}</span>`).join('')}</div><div class="meter"><i style="width:${Math.min(100, (S.coins / p.price) * 100)}%"></i></div><p>コイン ${money()} / ${p.price}枚</p><button class="big pop" id="ok">${lack > 0 ? `パズルでかせぐ<small>あと${lack}枚</small>` : p.rank ? 'ランクアップする！' : '建てる！'}</button><button class="sub" id="log">町のあゆみ</button>`, close);
  const c = document.createElement('canvas'); c.width = c.height = 300; c.getContext('2d').drawImage(TW.picture(p.k, 300, p.rank), 0, 0); card.querySelector('.site').append(c);
  $('ok').onclick = () => { close(); if (lack > 0) { $('topz').onclick(); } else raise(); }; $('log').onclick = album;
};
const album = () => { const st = S.town.step, up = STORY.upNext(st), at = STORY.START + st, now = STORY.chapterOf(st); open(`<h2>町のあゆみ</h2>${up.rank ? `<p>町ぜんぶを ★${up.rank} にする途中だよ。ランクアップは、ずっと続くにゃ</p>` : ''}<div class="album">${STORY.CH.map((c, i) => `<h3>第${i + 1}章 ${i <= now ? c.name : '？？？'}</h3><p>${STORY.PLAN.map((p, n) => [p, n]).filter(([p]) => p.ch === i).map(([p, n]) => { const r = STORY.rankOf(p.id, st), next = p.id === up.id; return `<span class="${next ? 'now' : n < at ? 'on' : ''}">${next && !up.rank ? `つぎ：${bname(p)}` : n < at ? `${bname(p)}${r > 1 ? ` ★${r}` : ''}` : '？'}</span>`; }).join('')}</p>`).join('')}</div>`, close); };
const pickOf = (a, i) => a[i % a.length], HOME = () => [STORY.HUB[0], 0, STORY.HUB[1]];
// 建てる：場所へ寄る → 工事 → 完成 → お礼。章が終わったら土地が広がる
const raise = async () => {
  const s = S.town, p = STORY.upNext(s.step); if (telling || S.coins < p.price) return; telling = true; idleTown(); $('gains').hidden = true;
  const b = lotB(p), here = town.inside(b, 0, 0).map((v) => v + 0.5 - TW.N / 2), [w, l] = TW.BUILD[p.k].size, puff = (n, k = 'smoke', up = 0.9) => { for (let i = 0; i < n; i++) town.spark(k, here[0] + (Math.random() - 0.5) * w, 0.3 + Math.random() * 1.2, here[1] + (Math.random() - 0.5) * l, [(Math.random() - 0.5) * 1.2, up + Math.random() * 0.6, (Math.random() - 0.5) * 1.2], 0.9 + Math.random() * 0.5, k === 'smoke' ? 3 : 2); };
  try {
    ECON.tick(s); S.coins -= p.price; s.step++; BOND.add(S, 12); s.told = s.step - 1; const fresh = p.join && !S.pals.includes(p.join); if (fresh) { S.pals.push(p.join); if (S.team.length > 3) S.team.shift(); if (!S.team.includes(p.join)) S.team.push(p.join); } store(); townHud(); $('tbar').hidden = true;
    town.peek(b, TW.BUILD[p.k].tall > 3 ? 13 : 9, 2.6); await nap(900); for (let i = 0; i < 4; i++) { puff(9); play.box(); await nap(330); }
    town.st = TW.plan(s); town.redo(); const G = town.things.children.find((o) => o.userData.b.id === p.id); if (G) G.userData.pop = 0.4; puff(14, 'petal', 1.6); play.buy(); play.win(); town.people(['mocha', ...S.pals], S.wear);
    for (const [i, id] of [...new Set(['mocha', ...p.post.map((q) => q[0])])].filter((q) => town.folk.has(q)).entries()) { const f = town.folk.get(id), q = town.door(b) || [32, 30]; f.path = []; f.act = null; f.sit = 0; f.pose = null; [f.x, f.y] = [q[0] + (i ? 0.9 : -0.3), q[1] + 0.2]; f.hold = 5; f.joy = 3; }
    toast(`${bname(p)}：${ECON.merit(p.id, p.rank || 1).join('・')}！`); await nap(1900); await scene(p.post); const now = STORY.chapterOf(s.step), was = p.rank || 1, after = STORY.upNext(s.step).rank || 1, big = (chap, head, btn) => new Promise((f) => { open(`<div class="hero" data-pet="mocha cheer"></div><p class="chap">${chap}</p><h2>${head}</h2><button class="big pop" id="ok">${btn}</button>`); $('ok').onclick = () => { close(); f(); }; });
    if (after > was) { const gift = 500 * was; if (was === 1) await scene(STORY.CH[p.ch].end); else await scene([['', `町じゅうの建物が、ぜんぶ ★${was} になりました！`], ['mocha', pickOf([`でも、まだまだ上があるにゃ。つぎは ★${after} にゃ！`, `みんな、ありがとにゃ！ このまま ★${after} をめざすにゃ！`], was), 'cheer'], ['owner', `お祝いに、コイン${gift}枚をどうぞ。`]]); S.coins += gift; store(); town.at.set(...HOME()); town.goal = null; town.dist = 100; play.win(); await nap(900); await big(was === 1 ? '第二部 完！' : `町ぜんぶ ★${was} 達成！`, was === 1 ? `ここからは<br>ランクアップの日々` : `つぎの目標は<br>★${after}`, 'つづける'); town.dist = 38; }
    else if (now > s.ch) { await scene(STORY.CH[p.ch].end); s.ch = now; store(); play.win(); town.at.set(...HOME()); town.goal = null; town.dist = 104; await nap(700); town.st = TW.plan(s); town.redo(); await nap(500); await big('町が広くなった！', `第${now + 1}章<br>${STORY.CH[now].name}`, 'すすむ'); town.dist = 38; }
    store();
  } finally { telling = false; $('gains').hidden = false; } idleTown(); townHud(); tell();
};
const speak = (id, t, ms = 2800) => { talk = { id, end: performance.now() + ms }; const b = document.createElement('b'); b.textContent = myName(id); $('says').replaceChildren(b, t); $('says').hidden = false; };
const chat = (id) => {
  const dog = PALS[id]?.dog, h = town.hour(), p = STORY.upNext(S.town.step), pickOne = (a) => a[Math.floor(Math.random() * a.length)], e = dog ? 'わん' : 'にゃ', da = dog ? 'だわん' : 'にゃ';
  const L = [`この町、だいすき${da}！`, `おさんぽ、たのしい${da}`, `パズルでコインをかせぐ${e}！`]; if (h > 18.5 || h < 5) L.push(`夜の町、きれい${da}`, `ねむくなってきた${e}…`); else L.push(`いい天気${da}！`); L.push(p.rank ? `${bname(p)}が ★${p.rank} になるの、たのしみ${da}！` : `${bname(p)}、たのしみ${da}！`);
  const f = town.folk.get(id), at = f?.act, D = { cafe: [`コーヒー、おいしい${e}〜`, `ここの席、おちつく${da}`], bakery: [`やきたての、いい匂い${da}`], flower: [`どの花にしよう${e}…`], fish: [`どれも、ぴちぴち${da}！`], ramen: [`ずるずる…うまい${e}！`], post: [`友だちに手紙を出す${e}`], book: [`しーっ、いいところ${da}`], school: [`きょうは算数${da}…`], clinic: [`ちょっと、みてもらう${e}`], bath: [`ごくらく、ごくらく${da}〜`], salon: [`かわいくしてもらう${e}`], arcade: [`あと1回だけ${da}！`], cinema: [`いま、いいところ${da}`], stage: [`アンコール${da}！`], hall: [`町長に、おねがいがある${e}`], house: [`おうちは、おちつく${da}`], bench: [`ひとやすみ${e}〜`], park: [`すべり台、たのしい${da}！`], run: [`かけっこする${e}！`], fountain: [`お水がキラキラ${da}`], station: [`電車、まだ${dog ? 'わん' : 'かにゃ'}`], factory: [`おやつが、流れてくる${e}！`], depot: [`この荷物、どこ行き${dog ? 'わん' : 'にゃ'}？`], bank: [`ちょきん、ちょきん${da}`], market: [`安い！ 買っちゃう${e}`], aquarium: [`クラゲ、きれい${da}…`], hotel: [`お部屋、ひろい${e}！`], green: [`ぽかぽか、ねむい${da}`], jam: [`いちごジャム、あまい${e}`], it: [`いま、コードを書いてる${da}`, `バグ、みつけた${e}！`, `キーボード、あったかい${da}`], lab: [`じっけん中${da}。どかん`], tv: [`本番、5秒前${e}！`], mall: [`どっちの服がいい${dog ? 'わん' : 'かにゃ'}？`], museum: [`ふむふむ…芸術${da}`], airport: [`どこへ行こう${dog ? 'わん' : 'かにゃ'}`], power: [`風が、つよい${da}〜`], port: [`お船、おっきい${e}！`], light: [`海が、きらきら${da}`], farm: [`にんじん、ぬけた${e}！`], ranch: [`ひつじ、もこもこ${da}`], rocket: [`いつか、月へ行く${e}`], castle: [`おしろの見はり番${da}`], tower: [`てっぺん、見えない${e}`] };
  if (at?.sat) { L.length = 0; L.push(...(at.i < 0 ? [`いらっしゃいませ${e}！`, `おしごと中${da}！`] : f.pose === 'lie' ? ['すやすや…', `むにゃむにゃ${e}…`] : D[at.k] || [`ひとやすみ${e}〜`])); } else if (f?.has) L.push(`いいもの買えた${e}！`, `いいもの買えた${e}！`);
  if (!L.length) L.push(`ひとやすみ${e}〜`); speak(id, pickOne(L)); play.pop(dog ? 1 : 5);
};
const info = (b) => {
  const d = TW.BUILD[b.k]; if (b.id === 'site') return nextCard(); if (!STORY.PLAN.some((p) => p.id === b.id)) return idleTown(); play.tap();
  const mk = ECON.MAKER[b.id], w = mk && ECON.work(S.town, b.id); if (w?.done) receive(b.id);
  const p = STORY.PLAN.find((q) => q.id === b.id), in_ = town.guests(b), keep = p.join && in_.includes(p.join) ? p.join : '', others = in_.filter((q) => q !== keep), names = others.filter((q) => q === 'mocha' || PALS[q]).map(myName), who_ = `${keep ? `店番は${myName(keep)}` : ''}${others.length ? `${keep ? '。' : ''}お客さん${others.length}匹${names.length ? `（${names.slice(0, 2).join('、')}も）` : ''}` : ''}` || 'おさんぽ中';
  bar(`${STORY.ranked(p.k, b.rank)}${b.rank > 1 ? ` ★${b.rank}` : ''}：${who_}。${ECON.isShop(b.id) ? `売上 1分${ECON.rateOf(b.id, b.rank)}枚` : ECON.charmOf(b.id, b.rank) ? `ごほうび +${ECON.charmOf(b.id, b.rank)}%` : ''}${w && !w.done ? `。${mk.name}をつくり中（あと${mins(w.left)}）` : ''}`, ...(mk && (!w || w.done) ? [[`${mk.name}をお願い（${mk.min}分）`, () => { askFor(b.id); idleTown(); toast(`${mk.say}、${mk.name}をつくるにゃ！`); }, 'ok']] : []), ['中をのぞく', () => { play.tap(); idleTown(); town.peek(b, d.tall > 3 ? 11 : d.size[0] < 4 ? 5 : 7.4, 0.8); }, mk && (!w || w.done) ? '' : 'ok'], ['とじる', idleTown]);
};
const gainAt = (b) => { const d = TW.BUILD[b.k], [w, l] = d.size; return town.screen(b.x + w / 2 - TW.N / 2, d.tall ? 3 : 2.9, b.y + l / 2 - TW.N / 2); };
const waitTell = () => { if ($('town').hidden || telling) return; if (atStart || !veil.hidden || (!TEST && S.gift !== today() && later !== today())) return setTimeout(waitTell, 500); tell(); };
const goTown = async () => { roll();
  pet.set('idle'); for (const i of ['home', 'room', 'play', 'fx', 'bed', 'job']) $(i).hidden = true; $('town').hidden = false; G = null; if (!jobArt) import('./job.js').then((m) => { jobArt = m.jobIcon; if (!telling && town && S.town?.v === 3) workHud(); }).catch(() => {}); song('town'); hush(); bar(''); $('coins3').textContent = money();
  try {
    if (!TW) { $('lvt').textContent = '町をよみこみ中…'; TW = await import('./town.js'); } const st = plot(); if ($('town').hidden) return;
    if (town) { if (!telling) { town.st = st; town.redo(); } } else town = new TW.Town($('view'), st, { folk: chat, build: info, none: idleTown, pay, coin: (x, y) => { const r = $('town').getBoundingClientRect(); let best = null, d = 30; gainsOn.forEach((b) => { const p = gainAt(b), m = Math.hypot(r.left + p[0] - x, r.top + p[1] - y); if (m < d) { d = m; best = b; } }); return best; } });
    town.fit(); setQ(); town.people(['mocha', ...S.pals], S.wear); idleTown(); $('lab').hidden = $('meter').hidden = !TEST; townHud(); store(); setTimeout(greet, 900); setTimeout(waitTell, 1500);
  } catch (e) { console.warn(e); town = null; $('town').hidden = true; open('<h2>町をひらけませんでした</h2><p>この端末では3D表示が使えないようです。パズルとおへやは、そのまま遊べます。</p><button class="big pop" id="ok">もどる</button>'); no3d = true; $('ok').onclick = () => { close(); home(); }; }
};
const townFrame = (dt) => {
  questBoard(); if (!town) return; gauge(); town.frame(dt); const pop = $('gains').children;
  earnFrame(); gainsOn.forEach((b, i) => { const [x, y] = gainAt(b), w = ECON.work(S.town, b.id); if (pop[i] && w) pop[i].style.setProperty('--p', w.p.toFixed(3)); if (pop[i]) pop[i].style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; });
  if (talk) { const p = town.head(talk.id); if (!p || performance.now() > talk.end) { talk = null; $('says').hidden = true; } else { const s = $('says'), w = s.offsetWidth, h = s.offsetHeight; s.style.transform = `translate(${Math.max(6, Math.min(town.w - w - 6, p[0] - w / 2)).toFixed(1)}px,${Math.max(74, p[1] - h).toFixed(1)}px)`; } }
};
// ---- アルバイト ----
let jobView = null, jobArt = null, jtT = 0, earned = 0;
const JITEM = { slot: ['場所+1', '待つ場所を1つふやす', 120], lift: ['つり上げ', 'ふさがれたバッグも1台出す', 200], mix: ['色まぜ', '残っているバッグの色を入れかえる', 100] };
const jtip = (t, ms = 1800) => { $('jtip').textContent = t; $('jtip').classList.toggle('off', !t); clearTimeout(jtT); if (ms) jtT = setTimeout(() => $('jtip').classList.add('off'), ms); };
const JRANK = ['のんびり', '', 'いそがしい', '大いそがし！'];
let jobSig = '', soonT = 0;
const soon = () => { clearTimeout(soonT); soonT = setTimeout(store, 700); }; // 出発が続く間は、保存を1回にまとめる
const jobHud = () => {
  const v = jobView, k = v.stage.rank, put = (id, s) => { const e = $(id); if (e.textContent !== s) e.textContent = s; }; put('jname', `アルバイト ${v.n}`); put('coins4', `${money()}`); put('jleft', `${JRANK[k] ? JRANK[k] + '　' : ''}お客さん ${v.g.remaining}匹`); $('jleft').className = k > 1 ? 'hot' : '';
  const sig = JSON.stringify([S.job.items, v.tool]); if (sig === jobSig && $('jitems').children.length) return; jobSig = sig; // ボタンは、個数か選び方が変わった時だけ作り直す
  $('jitems').innerHTML = ''; for (const i in JITEM) { const b = document.createElement('button'), n = S.job.items[i], t = document.createElement('i'); { const q = document.createElement('span'); q.textContent = JITEM[i][0]; b.append(jobArt(i), q); } b.className = v.tool === i ? 'on' : ''; b.setAttribute('aria-label', `${JITEM[i][1]}。${n ? `のこり${n}` : `${JITEM[i][2]}コイン`}`); t.textContent = n || `${JITEM[i][2]}枚`; if (!n) t.className = 'buy'; b.append(t); b.onclick = () => jobItem(i); $('jitems').append(b); }
};
const jobItem = (i) => {
  play.tap(); const v = jobView; if (v.done) return; if (!S.job.items[i]) { if (S.coins < JITEM[i][2]) return jtip(`コインが足りません（${S.coins}枚）`); S.coins -= JITEM[i][2]; S.job.items[i]++; store(); jtip(`${JITEM[i][0]}を買いました`); return jobHud(); }
  const r = v.use(i); if (r) { S.job.items[i]--; store(); } jobHud();
};
const jobHelp = (go) => open(`<h2>アルバイトする</h2><div class="how"><p>おむかえ係のお仕事です。お客さんを、同じ色のキャリーバッグに入れて送り出します。</p><ul><li><span>バッグをタップすると、<b>矢印の向き</b>に出ます。前がふさがっていると出られません</span></li><li><span>出たバッグは、上の<b>待つ場所</b>に入り、まわってきた同じ色のお客さんが入ります</span></li><li><span>満員になると風船で飛んでいき、<b>コイン</b>がもらえます</span></li><li><span>待つ場所が全部うまって、だれも入れなくなると止まります。<b>「＋」の枠</b>を解放すると続けられます。輪にいるお客さんの色を見て出そう</span></li><li><span>「？」のバッグは、道があくと色が分かります</span></li><li><span>下の「2倍」「3倍」は、<b>押している間だけ</b>早送り</span></li></ul></div><button class="big pop" id="ok">はじめる</button>`, go);
const goJob = async (n = S.job.n) => {
  play.tap(); wake(); if (!jobView) { try { const { Job, jobIcon } = await import('./job.js'); jobArt = jobIcon; jobView = new Job($('jview'), jobOn, lite()); } catch (e) { console.error(e); return open('<h2>ひらけませんでした</h2><p>この端末では3D表示が使えないようです。</p><button class="big pop" id="ok">もどる</button>', close), ($('ok').onclick = close); } }
  G = null; idleTown(); for (const i of ['home', 'room', 'play', 'fx', 'bed', 'town']) $(i).hidden = true; $('job').hidden = false; hush(); song('play'); earned = 0; setFast(1); jobView.start(n); { const hint = n > 1 && !S.job.hint; if (hint) { S.job.hint = 1; store(); } jtip(n === 1 ? '矢印の向きに、バッグを出そう' : hint ? '輪をまわっている色のバッグから出そう' : '', n === 1 || hint ? 6000 : 0); }
  if (!S.job.seen) { S.job.seen = 1; store(); jobView.lock = true; const go = () => { jobView.lock = false; close(); }; jobHelp(go); $('ok').onclick = go; }
};
const jobOn = {
  laid: (y) => $('job').style.setProperty('--fy', `${Math.round(y)}px`), hud: () => jobHud(), tip: (t) => { jtip(t); jobHud(); }, used: (i) => { S.job.items[i]--; store(); jobHud(); }, more: () => { // ＋の枠。アイテムがあれば使い、なければコインでその場で解放
    if (S.job.items.slot) return jobItem('slot'); const c = JITEM.slot[2]; if (S.coins < c) return jtip(`枠の解放はコイン${c}枚（いま${S.coins}枚）`); play.tap(); jobView.lock = true; const off = () => { jobView.lock = false; close(); };
    open(`<h2>待つ場所をふやす</h2><p>コイン${c}枚で、枠を1つ解放します。</p><button class="big pop" id="ok">解放する<small>コイン${c}枚</small></button><button class="sub" id="top">やめる</button><p>もってるコイン ${money()}枚</p>`, off); $('ok').onclick = () => { off(); if (jobView.use('slot')) { S.coins -= c; store(); } jobHud(); }; $('top').onclick = off;
  },
  coin: (x, y) => { const c = 4; S.coins += c; earned += c; soon(); jobHud(); const b = document.createElement('b'); b.className = 'tipc'; b.textContent = `+${c}`; b.style.left = x + 'px'; b.style.top = y + 'px'; document.body.append(b); setTimeout(() => b.remove(), 1150); },
  win: async (rank, cars) => {
    const n = jobView.n, pay = (90 + cars * 2 + (S.townLv || 1) * 5) * [1, 1, 2, 3][rank], plus = extra(pay); S.coins += pay + plus; S.job.n = Math.max(S.job.n, n + 1); BOND.add(S, 6); store(); play.win(); await new Promise((f) => setTimeout(f, 500)); if ($('job').hidden) return;
    open(`<div class="hero" data-pet="mocha cheer"></div><h2>おつかれさま！</h2><p>バイト代 +${pay}枚${[1, 1, 2, 3][rank] > 1 ? `（${JRANK[rank]} ${[1, 1, 2, 3][rank]}倍）` : ''}<br>送り出したお礼 +${earned}枚${plusLine(plus)}</p>${goalLine()}<button class="big pop" id="ok">つぎの仕事</button><button class="sub" id="top">まちへ</button><p>もってるコイン ${money()}枚</p>`); $('ok').onclick = () => { close(); goJob(n + 1); }; $('top').onclick = () => { close(); home(); };
  },
  lose: (left) => {
    // 枠が残っていれば、解放してそのまま続けられる。1つの仕事につき最初の1回は無料、次からはアイテムかコイン
    const v = jobView, n = v.n, room = v.g.open < 7, free = room && !v.saved, item = room && !free && S.job.items.slot > 0, coin = room && !free && !item && S.coins >= 150, can = free || item || coin;
    play.lose(); open(`<div class="hero" data-pet="mocha sad"></div><h2>いっぱいだにゃ…</h2><p>お客さんは、あと${left}匹${can ? '<br>枠を1つ解放して、続きからできます' : ''}</p><button class="big pop" id="ok">${can ? `枠を解放して続ける<small>${free ? '1回目は無料' : item ? `場所+1を1つ使う（のこり${S.job.items.slot}）` : 'コイン150枚'}</small>` : 'もう一度'}</button>${can ? '<button class="sub" id="again">はじめからやり直す</button>' : ''}<button class="sub" id="top">まちへ</button><p>コイン ${money()}枚</p>`);
    const again = () => { close(); goJob(n); }; $('ok').onclick = can ? () => { if (free) v.saved = true; else if (item) S.job.items.slot--; else S.coins -= 150; store(); close(); v.g.addSlot(); play.make(); v.resume(); jobHud(); } : again; if (can) $('again').onclick = again; $('top').onclick = () => { close(); home(); };
  },
};
// 押している間だけ早送り
// 早送り。1回押すと入ったまま、もう一度押すと元の速さ
const setFast = (k) => { if (jobView) jobView.fast = k; for (const [id, n] of [['jf2', 2], ['jf3', 3]]) { $(id).classList.toggle('on', n === k); $(id).setAttribute('aria-pressed', n === k); } };
for (const [id, k] of [['jf2', 2], ['jf3', 3]]) { const b = $(id); b.oncontextmenu = (e) => e.preventDefault(); b.onclick = () => { if (!jobView) return; play.tap(); setFast(jobView.fast === k ? 1 : k); }; }
$('tojob').onclick = $('hjob').onclick = () => goJob(); $('jback').onclick = () => { play.tap(); home(); }; $('jhelp').onclick = () => { play.tap(); jobView.lock = true; const go = () => { jobView.lock = false; close(); }; jobHelp(go); $('ok').textContent = 'とじる'; $('ok').onclick = go; };
$('gotown').onclick = () => { play.tap(); goTown(); }; $('build').onclick = () => nextCard(); $('tback').onclick = () => menu(); $('rot').onclick = () => { play.tap(); if (town) town.turn++; }; $('toden').onclick = () => { idleTown(); goDen(1); }; $('topz').onclick = () => { idleTown(); store(); const n = next(); if (S.run) start(S.run.n, S.run); else brief(n); };
// 曲えらび。押すとその場で鳴り、そのまま決まる
const songs = (at) => {
  const now = S.bgm[at], row = (id, a, b) => `<button data-s="${id}" class="${now === id ? 'on' : ''}" aria-pressed="${now === id}"><i></i><b>${a}</b><small>${b}</small></button>`;
  const y = card.querySelector('.songs')?.scrollTop || 0;
  open(`<h2>BGMをえらぶ</h2><div class="tabs2">${[['town', '町'], ['play', 'パズル']].map(([k, n]) => `<button data-at="${k}" class="${at === k ? 'on' : ''}" aria-pressed="${at === k}">${n}の曲</button>`).join('')}</div><div class="songs">${SONGS.map((s) => row(s[0], s[1], s[2])).join('')}${row('', 'BGMなし', '効果音だけ')}</div>`, () => { close(); song('town'); });
  card.querySelector('.songs').scrollTop = y; song(at);
  for (const b of card.querySelectorAll('[data-at]')) b.onclick = () => { play.tap(); songs(b.dataset.at); };
  for (const b of card.querySelectorAll('[data-s]')) b.onclick = () => { S.bgm[at] = b.dataset.s; if (S.sound < 2) { S.sound = 2; setSound(2); speaker(); } store(); songs(at); };
};
const menu = () => {
  idleTown(); play.tap(); roll(); const gift = S.gift !== today() || QUEST.some((q) => S.quest[q.k] >= q.need && !S.quest.took.includes(q.k));
  open(`<h2 class="logo">もちゃ<i>ポン！</i></h2><div class="menu"><button id="m1">ステージをえらぶ</button><button id="m2" class="${gift ? 'dot' : ''}">おくりもの</button><button id="m3">時間：${SKY[skyI][0]}</button><button id="m4">${['音なし', '効果音だけ', '音あり'][S.sound]}</button><button id="m6">BGMをえらぶ</button><button id="m5">遊び方と出典</button><button id="m7">画質：${qName()}</button><button id="m8">セーブ・引き継ぎ</button><button id="m9">${TEST ? "本番にもどる" : "テストモード"}</button>${TEST ? '' : '<button id="m10">スタート画面へ</button>'}</div>`, close);
  $('m1').onclick = () => $('stages').onclick(); $('m2').onclick = () => daily(); $('m3').onclick = () => { skyI = (skyI + 1) % 4; if (town) { town.clock = SKY[skyI][1]; town.st1 = 0; } menu(); }; $('m4').onclick = () => { $('sound').onclick(); menu(); }; $('m5').onclick = () => $('about').onclick(); $('m6').onclick = () => songs('town'); $('m7').onclick = () => { qSet = (qSet + 1) % 4; jobView?.level(lite()); write('mocha-pon-q', qSet); setQ(); menu(); }; $('m8').onclick = saves; if ($('m10')) $('m10').onclick = () => { close(); store(); starter(); }; $('m9').onclick = () => (TEST ? mode(false) : open('<h2>テストモード</h2><p>コインは無限で、建物は全部使えます。本番のデータとは別に保存されるので、何をしても本番の町は変わりません。</p><p>次に開いたときは、本番から始まります。</p><button class="big pop" id="ok">はじめる</button>', close), !TEST && $('ok') ? ($('ok').onclick = () => mode(true)) : 0);
};

// ---- 画質と負荷 ----
let qAuto = SMALL ? 1 : 2, ticks = [], last0 = 0, gaugeAt = 0, slowFor = 0, probe = null;
const qName = () => ['自動', 'きれい', 'ふつう', 'かるい'][qSet];
const setQ = () => { town?.quality(qSet ? 3 - qSet : qAuto); };
const fpsOf = (a) => { const m = a.reduce((x, y) => x + y, 0) / a.length, w = [...a].sort((x, y) => y - x).slice(0, Math.max(1, Math.round(a.length * 0.05))); return [1000 / m, 1000 / (w.reduce((x, y) => x + y, 0) / w.length)]; };
const gauge = () => {
  const t = performance.now(), d = t - last0; last0 = t; if (d > 400 || d <= 0) return; ticks.push(d); if (ticks.length > 90) ticks.shift(); probe?.push(d); if (t < gaugeAt || ticks.length < 30) return; gaugeAt = t + 500; const [f] = fpsOf(ticks);
  if (TEST) { const i = town.r.info.render; $('meter').textContent = `${Math.round(f)} fps\n建物・かざり ${town.st.b.length}　住民 ${town.folk.size}\n描画 ${i.calls}回　${(i.triangles / 1000).toFixed(0)}千面`; }
  // 自動：カクつきが3秒続いたら、画質を1段下げる
  if (!qSet && !probe) { slowFor = f < 40 ? slowFor + 1 : 0; if (slowFor > 6 && qAuto > 0) { qAuto--; slowFor = -4; setQ(); } }
};
// ---- テストモード ----
const refresh = () => { town.st = plot(); town.redo(); town.people(['mocha', ...S.pals], S.wear); };
const mode = (on) => {
  if (!TEST) store(); else write(TESTKEY, S); TEST = on; S = fill(read(on ? TESTKEY : KEY)); if (on) { S.coins = INF; S.pals = [...new Set(S.pals)]; for (let n = 1; n <= COUNT; n++) S.stars[n] ??= 1; }
  close(); pick = null; who = 'mocha'; ticks = []; talk = null; $('says').hidden = true; if (town) refresh(); goTown(); if (on) setTimeout(lab, 300);
};
const jump = (i) => ({ ...STORY.fresh(), step: [3, 23, STORY.MAIN, STORY.MAIN + STORY.PLAN.length * 5][i], told: 99 });
const lab = () => {
  open(`<h2>テストメニュー</h2><p class="fine">本番のデータは変わりません</p><p><b>お話の進みぐあい</b></p><div class="menu"><button data-b="0">第2章のはじめ</button><button data-b="1">第6章のはじめ</button><button data-b="2">ぜんぶ建てた町</button><button data-b="3">町ぜんぶ ★6</button><button id="t1">住民を全員よぶ</button><button id="t2">はじめの町へ</button><button id="t3">服・家具を全部</button></div><button class="wide hot" id="t4">負荷テスト（約20秒）</button><button class="wide" id="t5">本番の町を写してためす</button><button class="wide" id="t6">本番にもどる</button>`, close);
  const done = (m) => { store(); refresh(); townHud(); close(); bar(m, ['メニュー', lab], ['とじる', idleTown, 'ok']); };
  card.querySelectorAll('[data-b]').forEach((b) => (b.onclick = () => { S.town = jump(+b.dataset.b); S.pals = []; done(`${b.textContent}まで進めたよ`); }));
  $('t1').onclick = () => { S.pals = Object.keys(PALS); done('住民を全員よんだよ'); }; $('t2').onclick = () => { S.town = STORY.fresh(); S.pals = ['tora']; S.team = ['tora']; done('はじめの町にもどしたよ'); };
  $('t3').onclick = () => { S.own = Object.keys(WEAR); S.goods = Object.keys(GOODS); S.walls = Object.keys(WALL); S.floors = Object.keys(FLOOR); done('服・家具・もようを全部もったよ'); };
  $('t4').onclick = stress; $('t5').onclick = () => { const p = fill(read(KEY)); S.town = JSON.parse(JSON.stringify(p.town || STORY.fresh())); S.pals = [...p.pals]; S.wear = JSON.parse(JSON.stringify(p.wear)); done('本番の町を写したよ。本番には影響しません'); }; $('t6').onclick = () => mode(false);
};
const stress = async () => {
  close(); idleTown(); $('tbar').hidden = true; const keep = [S.town, S.pals, town.dist, town.turn], rows = []; probe = [];
  for (const [i, n] of [['第2章', 4], ['第6章', 14], ['全部', 19]].entries()) {
    S.town = jump(i); S.pals = Object.keys(PALS).slice(0, n[1]); refresh(); gainsOn = []; workSig = ''; $('gains').innerHTML = ''; town.dist = 80; town.at.set(...HOME()); $('says').hidden = true; bar(`${n[0]}を測定中…（${i + 1}/3）`); $('tbar').hidden = true; await nap(1300); probe = []; for (let t = 0; t < 4; t++) { town.turn++; await nap(1200); if (document.hidden || $('town').hidden) { probe = null; break; } }
    if (!probe || probe.length < 5) { probe = null; break; } const [a, w] = fpsOf(probe), f = town.r.info.render; rows.push([n[0], town.st.b.length, a, w, f.calls, f.triangles]);
  }
  const cut = !probe; probe = null; [S.town, S.pals, town.dist] = keep; town.turn = keep[3]; town.yaw = Math.PI / 4 + keep[3] * Math.PI / 2; refresh(); idleTown(); townHud(); if (cut) return bar('測定を中止しました。画面を開いたまま、もう一度ためしてね', ['メニュー', lab], ['とじる', idleTown, 'ok']);
  const bad = rows.find((q) => q[2] < 30), so = rows.find((q) => q[2] < 50), says = bad ? `「${bad[0]}」で重くなります。画質「かるい」でもう一度ためしてください` : so ? `「${so[0]}」で少し重くなりますが、遊べる範囲です` : '限界まで置いても、なめらかに動きます', px = town.r.getPixelRatio();
  const text = `もちゃポン！ 負荷テスト\n画質 ${qName()}（倍率${px}） 画面 ${innerWidth}x${innerHeight}\n${rows.map((q) => `${q[0]}：建物等${q[1]} 平均${q[2].toFixed(0)}fps 低いとき${q[3].toFixed(0)}fps 描画${q[4]}回 ${(q[5] / 1000).toFixed(0)}千面`).join('\n')}\n${navigator.userAgent}`;
  open(`<h2>負荷テストの結果</h2><p>${says}</p><table class="tbl"><tr><th>町</th><th>個数</th><th>平均fps</th><th>低いとき</th><th>描画</th></tr>${rows.map((q) => `<tr><td>${q[0]}</td><td>${q[1]}</td><td>${q[2].toFixed(0)}</td><td>${q[3].toFixed(0)}</td><td>${q[4]}回</td></tr>`).join('')}</table><p class="fine">画質 ${qName()}・倍率${px}。60が満点で、30を切るとカクつきます。</p><button class="wide hot" id="cp">結果をコピー</button><button class="wide" id="ok">とじる</button>`, close); $('ok').onclick = close; $('cp').onclick = () => copy($('cp'), text); window.lastStress = rows;
};
$('lab').onclick = () => { play.tap(); idleTown(); lab(); };
// ---- セーブと引き継ぎ ----
const copy = async (b, t) => { try { await navigator.clipboard.writeText(t); b.textContent = 'コピーしました'; play.buy(); } catch { let a = $('raw'); if (!a) { a = document.createElement('textarea'); a.id = 'raw'; a.readOnly = true; b.after(a); } a.value = t; a.focus(); a.select(); b.textContent = '下の文字を長押しでコピー'; } };
const summary = (s) => { const n = Object.keys(s.stars || {}).length, d = s.at ? new Date(s.at) : null; return `ステージ${n}クリア・コイン${s.coins}枚・${s.town?.v === 3 ? `町は${STORY.inChapter(s.town.step).title}` : `建物など${s.town?.b?.length ?? 0}個`}・友達${s.pals?.length ?? 0}匹${d ? `（${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}）` : ''}`; };
const took = (s) => { const n = fill(s); if (TEST) TEST = false; if (Object.keys(S.stars).length || S.town) write(OLD, fill(read(KEY) || S)); S = n; saved = true; store(); setSound(S.sound); speaker(); close(); if (atStart) starter(); pick = null; if (town) refresh(); home(); };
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

// ---- スタート画面 ----
const played = (s) => Object.keys(s.stars || {}).length > 0 || (s.town?.step || 0) > 0 || !!s.town?.b;
const starter = (wait) => {
  atStart = true; const has = played(S), box = $('start'), n = Object.keys(S.stars).length, where = S.town?.v === 3 ? STORY.inChapter(S.town.step).title : ''; box.hidden = false; document.body.classList.add('starting');
  $('hero').replaceChildren(portrait('mocha', 'cheer', S.wear.mocha, 520, 460));
  $('cont').disabled = !!wait; $('cont').innerHTML = wait ? 'セーブを確認中…' : has ? `つづきから<small>${where ? `${where}<br>` : ''}${n}ステージクリア・コイン${S.coins}枚</small>` : 'はじめる'; $('anew').hidden = !has || !!wait;
  $('cont').onclick = () => { wake(); play.tap(); begin(); }; $('anew').onclick = () => { wake(); play.tap(); sure(1); };
};
const begin = () => { atStart = false; saved = true; store(); $('start').hidden = true; document.body.classList.remove('starting'); setTimeout(greet, 500); setTimeout(waitTell, 900); };
// 「さいしょから」の確認。3回たずね、最後は3秒の長押し。まちがって続けて押しても進まないよう、ボタンの場所を変え、少しの間は押せない
const sure = (step) => {
  const n = Object.keys(S.stars).length, built = S.town?.v === 3 ? STORY.START + Math.min(S.town.step, STORY.MAIN) : 0, no = '<button class="big pop" id="no">やめる</button>';
  open(step === 1 ? `<p class="chap">確認 1/3</p><h2>さいしょから<br>はじめる？</h2><p>今の町と記録は、ぜんぶ消えます。</p><ul class="lose"><li>町：${S.town?.v === 3 ? `${STORY.inChapter(S.town.step).title}（建物${built}か所）` : 'まだ'}</li><li>ステージ：${n}クリア</li><li>コイン：${S.coins}枚</li><li>仲間：${S.pals.length}匹、服と家具：${S.own.length + S.goods.length}個</li></ul>${no}<button class="sub" id="yes">消して、さいしょから</button>`
    : step === 2 ? `<p class="chap">確認 2/3</p><div class="hero" data-pet="mocha sad"></div><h2>本当に？</h2><p>もちゃたちと作った町が、<br>原っぱにもどっちゃうにゃ…。</p><button class="sub" id="yes">それでも、さいしょから</button>${no}`
      : `<p class="chap">確認 3/3</p><h2>本当に、本当に<br>さいしょから？</h2><p>これが最後の確認です。<br>消すときは、下のボタンを<b>3秒</b>押しつづけてね。</p>${no}<button class="hold" id="yes"><i></i><span>長押しで消す</span></button>`, close);
  $('no').onclick = () => { play.tap(); close(); }; const y = $('yes'); y.disabled = true; setTimeout(() => (y.disabled = false), 1200);
  if (step < 3) { y.onclick = () => { play.tap(); sure(step + 1); }; return; }
  let t = 0; const off = () => { clearTimeout(t); t = 0; y.classList.remove('go'); }, on = (e) => { if (y.disabled || t || (e.type === 'keydown' && !['Enter', ' '].includes(e.key))) return; e.preventDefault(); y.classList.add('go'); t = setTimeout(() => { off(); wipe(); }, 3000); };
  y.onpointerdown = on; y.onkeydown = on; for (const k of ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur']) y.addEventListener(k, off); y.oncontextmenu = (e) => e.preventDefault();
};
const wipe = () => {
  if (played(S)) write(OLD, S); const { sound, bgm } = S; S = { ...EMPTY(), sound, bgm, reset: Date.now() }; later = ''; saved = true; store(); pick = null; who = 'mocha'; talk = null; if (town) { refresh(); town.goal = null; town.at.set(...HOME()); town.dist = 38; } close(); starter();
  open('<h2>さいしょから<br>はじめます</h2><p>まちがえた時は、メニューの「セーブ・引き継ぎ」にある「1つ前にもどす」で、消す前の町にもどせます。</p><button class="big pop" id="ok">はじめる</button>'); $('ok').onclick = () => { close(); begin(); home(); };
};
const boot = (hot) => {
  saved = !!read(KEY); S = fill(read(KEY) || hot?.S); navigator.storage?.persist?.().catch(() => {}); // ブラウザに、勝手に消さないよう頼む
  setSound(S.sound); speaker(); $('coinface').append(icon({ k: 'coin' })); $('coinface2').append(icon({ k: 'coin' })); $('coinface3').append(icon({ k: 'coin' })); $('coinface4').append(icon({ k: 'coin' }));
  window.claude?.hot?.snapshot?.(() => ({ S: TEST ? read(KEY) : S })); requestAnimationFrame(frame); const ask1 = !!window.claude?.use && !played(S); starter(ask1); home(); fromLink(); setTimeout(greet, 900); document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(greet, 400); });
  const seen = () => { if (atStart) starter(); }; if (ask1) setTimeout(seen, 8000);
  cloud(() => (TEST ? fill(read(KEY)) : S), (s) => { if (TEST) return write(KEY, fill(s)); if (G) return write(KEY, S = fill(s)), home(); S = fill(s); saved = true; write(KEY, S); if (town) refresh(); if (S.gift === today() && $('g')) close(); home(); setTimeout(greet, 300); }, () => { onCloud = true; }).finally(seen);
};
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
if (/^(localhost|127\.)/.test(location.hostname)) window.T = { get tilt() { return tilt; }, set tilt(v) { tilt = v; }, top: (X, Y) => proj(X, Y, thick()), cellAt, get aim() { return aim; }, geo: () => [ox, oy, cell], check, V: () => V, get G() { return G; }, get busy() { return busy; }, get over() { return over; }, S: () => S, start, act, say, goJob, get job() { return jobView; }, V: () => V, get pet() { return pet; }, get den() { return den; }, store, menu, songs, playing, saves, starter, sure, get atStart() { return atStart; }, tell, raise, nextCard, get telling() { return telling; }, mode, lab, stress, pack, get TEST() { return TEST; }, get town() { return town; }, get TW() { return TW; }, at: (x, y) => [px(x), py(y)] };
