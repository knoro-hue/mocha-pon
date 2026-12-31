// 町のお金。建てる費用、お店の売上、ごほうびの割増、アイテム作り
import { PLAN, START, MAIN, rankOf } from './story.js';
// 売上のないかわりに、町をにぎやかにする建物。パズルとアルバイトのごほうびが増える
const CHARM = new Set(['hall', 'house', 'fountain', 'park', 'school', 'clinic', 'run', 'clock', 'statue', 'light']);
// アイテムを作ってくれる建物。bag=0 パズル用 / 1 アルバイト用、min=1個にかかる分
export const MAKER = {
  bakery: { bag: 0, k: 'mix', name: 'ふみふみ', min: 15, say: '生地をふみふみして' }, ramen: { bag: 0, k: 'punch', name: 'パンチ', min: 25, say: '麺をパンチして' }, post: { bag: 0, k: 'lane', name: 'ロケット', min: 40, say: '速達ロケットを組み立てて' },
  salon: { bag: 1, k: 'mix', name: '色まぜ', min: 20, say: 'カラーをまぜて' }, depot: { bag: 1, k: 'slot', name: '場所+1', min: 30, say: '置き場所を空けて' }, port: { bag: 1, k: 'lift', name: 'つり上げ', min: 45, say: 'クレーンを用意して' },
};
const at = Object.fromEntries(PLAN.map((p, i) => [p.id, Math.max(0, i - START)])), of = Object.fromEntries(PLAN.map((p) => [p.id, p]));
export const CYCLE = 30, AWAY = 180; // 何秒ごとに集金するか。留守番は何分ぶんまで（半分のペース）
export const CHARMUP = 8; // 1軒で増えるごほうび（%）
export const staffed = (id) => !['house', 'fountain', 'park', 'run', 'clock', 'statue'].includes(of[id]?.k); // 店番のいる建物
export const isShop = (id) => !CHARM.has(of[id]?.k);
export const rateOf = (id, rank = 1) => (isShop(id) ? Math.round((4 + at[id] * 0.3) * (1 + (rank - 1) * 0.6)) : 0); // 1分の売上
export const charmOf = (id, rank = 1) => (isShop(id) ? 0 : CHARMUP * (at[id] ? rank : rank - 1));
const built = (step) => PLAN.slice(0, START + Math.min(step, MAIN));
export const income = (step) => built(step).reduce((a, p) => a + rateOf(p.id, rankOf(p.id, step)), 0);
export const bonus = (step) => built(step).reduce((a, p) => a + charmOf(p.id, rankOf(p.id, step)), 0);
export const makers = (step) => built(step).filter((p) => MAKER[p.k]).map((p) => p.id);
// 時間を進める。遊んでいる間はそのまま、留守の間は半分のペースで3時間分まで。戻り値=留守中にたまった枚数
export const tick = (t, now = Date.now()) => {
  t.till ??= 0; const min = (now - (t.at || now)) / 6e4; t.at = now; if (!(min > 0)) return 0;
  const away = min > 1.5, add = income(t.step) * (away ? Math.min(min, AWAY) / 2 : min); t.till += add; return away ? Math.floor(add) : 0;
};
// アイテム作り：1回に、ランクの数だけできる
export const order = (t, id, now = Date.now()) => { const r = rankOf(id, t.step), m = MAKER[id]; (t.make ??= {})[id] = { from: now, end: now + m.min * 6e4, n: r }; };
export const work = (t, id, now = Date.now()) => { const w = t.make?.[id]; return !w ? null : { ...w, done: now >= w.end, p: Math.min(1, Math.max(0, (now - w.from) / (w.end - w.from))), left: Math.max(0, w.end - now) }; };
export const take = (S, id) => { const w = S.town.make[id], m = MAKER[id], bag = m.bag ? S.job.items : S.tools; bag[m.k] = (bag[m.k] || 0) + w.n; delete S.town.make[id]; return w.n; };
// 建てると何がうれしいか
export const merit = (id, rank = 1) => {
  const m = MAKER[id], up = rank > 1, a = []; if (isShop(id)) a.push(up ? `売上 1分${rateOf(id, rank - 1)}枚 → ${rateOf(id, rank)}枚` : `1分に${rateOf(id)}枚かせぐ`); else a.push(`ごほうびコイン +${charmOf(id, rank) - (up ? charmOf(id, rank - 1) : 0)}%`);
  if (m) a.push(up ? `${m.name}を1回に${rank}個つくる` : `${m.name}をつくってくれる`); return a;
};
