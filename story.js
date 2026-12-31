// 町づくりのお話と、町の設計図。建てる順番も場所もここで決まる（3Dの部品は town.js と inside.js）
export const N = 49; // 町全体のマス
// 章。rect は、その章で使える土地 [左, 奥, 右, 手前]
export const CH = [
  { name: 'はじまりの広場', rect: [13, 14, 35, 36], end: [['mocha', 'みて！ 広場に、みんなの声がするにゃ。', 'cheer'], ['owner', 'お店をやりたい子が、もっといるみたい。土地を広げよっか！'], ['mocha', 'さんせいにゃー！', 'cheer']] },
  { name: 'にぎわい通り', rect: [6, 7, 42, 36], end: [['kiji', '通りがいい匂いだらけになったニャ！'], ['owner', '子どもたちが遊んだり、勉強したりする所もほしいね。'], ['mocha', 'じゃあ、つぎは南の丘にゃ！', 'cheer']] },
  { name: 'まなびの丘', rect: [6, 6, 42, 46], end: [['sabi', '…鐘の音で、地面から湯気が出てきた。'], ['mocha', 'えっ、温泉にゃ！？', 'cheer'], ['owner', '西の土地を、温泉街にしちゃおう！']] },
  { name: 'ゆけむり温泉街', rect: [0, 6, 42, 46], end: [['owner', 'いい町になったね、もちゃ。'], ['mocha', 'まだ夢がひとつあるにゃ。みんなで乗る、おっきなかんらん車！'], ['owner', 'よーし、東の海ぎわに遊園地をつくろう！']] },
  { name: 'ゆめの遊園地', rect: [0, 6, 48, 46], end: [['mocha', 'ぼくの像…ちょっとてれるにゃ。', 'cheer'], ['owner', 'さいしょは、原っぱだったのにね。'], ['mocha', 'ぜんぶ、みんなとかいぬしのおかげにゃ。', 'cheer'], ['', 'こうして、もちゃの町は大きな町になりました。暮らしは、これからもつづきます。']] },
];
export const PROLOGUE = [['', '海のそばの、小さな原っぱ。もちゃと、かいぬしがやってきました。'], ['owner', 'ここに、猫も犬も人みたいに暮らせる町があったらいいな。'], ['mocha', 'ぼくが町長になるにゃ！ 役場とおうちは、もう建てたにゃ。', 'cheer'], ['owner', 'はやい！ じゃあ、パズルでコインを集めて、ひとつずつ増やしていこう。']];
// 建てる順。lot=場所 k=建物 join=仲間になる子 pre=建てる前 post=建てた後
const P = (id, k, ch, lot, price, join, note, pre, post) => ({ id, k, ch, lot, price, join, note, pre, post });
export const PLAN = [
  P('hall', 'hall', 0, 'M-1', 0, 'mocha'), P('home1', 'house', 0, 'M1', 0),
  P('cafe', 'cafe', 0, 'B1', 120, 'siam', 'コーヒーとケーキのお店', [['mocha', 'ふぁ〜。ねむいにゃ…。'], ['owner', 'コーヒーが飲める所があると、朝がたのしくなるよ。'], ['mocha', 'つぎは、カフェを建てようにゃ！', 'cheer']], [['siam', 'はじめまして、ミルクです。おいしいコーヒー、いれますね。', 'cheer'], ['mocha', 'いい香りにゃ〜。', 'cheer']]),
  P('bakery', 'bakery', 0, 'B-1', 180, 'tora', '焼きたてパンのお店', [['tora', 'ねえねえ、ぼくパンを焼くのが夢なんだ！'], ['mocha', 'カフェのコーヒーに、焼きたてパン…！'], ['mocha', 'つぎは、パン屋を建てようにゃ！', 'cheer']], [['tora', 'やったー！ まいあさ、ふわふわを焼くよ！', 'cheer']]),
  P('fountain', 'fountain', 0, 'plaza', 220, 'mame', '広場のまんなか。待ち合わせに', [['owner', 'お店はできたけど、まんなかがちょっとさみしいね。'], ['mocha', 'みんなが集まる、ふんすいがほしいにゃ！']], [['mame', 'わん！ みずがキラキラしてる！ ここに住んでいい？', 'cheer'], ['mocha', 'もちろんにゃ！', 'cheer']]),
  P('flower', 'flower', 1, 'M2', 260, 'momo', '花たばと鉢うえのお店', [['momo', 'この町、とっても素敵。でも、お花がもっとあるといいな。'], ['mocha', 'じゃあ、つぎは花屋を建てようにゃ！']], [['momo', 'さくらです。町じゅう、お花でいっぱいにするね。', 'cheer']]),
  P('fish', 'fish', 1, 'B2', 300, 'kuro', '朝どれの魚がならぶお店', [['kuro', '海のそばなのに、さかな屋がないとは…もったいない。'], ['mocha', 'さかな！！ すぐ建てるにゃ！', 'cheer']], [['kuro', 'くろまめだ。今朝とれたやつ、見ていきな。'], ['mocha', 'ぜんぶほしいにゃ…。']]),
  P('home2', 'house', 1, 'M-2', 320, 'koron', '新しい住民のおうち', [['koron', 'あの…この町に、ひっこしてきてもいいですか？'], ['mocha', 'だいかんげいにゃ！ おうちを建てるにゃ！', 'cheer']], [['koron', 'わあ、ベッドもソファもある！ ころんです、よろしくね。', 'cheer']]),
  P('ramen', 'ramen', 1, 'B-2', 340, 'kiji', 'カウンターだけの小さな名店', [['owner', '夜になると、おなかがすくんだよね…。'], ['kiji', 'その言葉、待ってたニャ。ラーメン屋、やらせてくれニャ！']], [['kiji', 'へい、らっしゃい！ 熱いから気をつけるニャ。', 'cheer'], ['mocha', 'ねこじたにゃ…。']]),
  P('post', 'post', 1, 'T1', 360, 'buchi', '手紙と荷物のお店', [['buchi', '離れた友だちに、この町のことを知らせたいんだ。'], ['mocha', '手紙を出せる、郵便局を建てようにゃ！']], [['buchi', 'ぶちが、どこへでも届けるワン！', 'cheer']]),
  P('park', 'park', 1, 'T-1', 380, 'blue', 'すべり台と砂場の公園', [['blue', 'かけっこできる所、ないの？'], ['owner', 'たしかに、公園がほしいね。'], ['mocha', 'すべり台は、ゆずれないにゃ！', 'cheer']], [['blue', 'すべり台、いちばんのり！', 'cheer']]),
  P('book', 'book', 2, 'S-1', 400, 'shiro', '静かに本が読める所', [['shiro', 'ここ、日当たりがよくて…本を読むのにぴったりね。'], ['mocha', '図書館を建てようにゃ。…おひるね、していい？'], ['shiro', 'しずかになら、いいわよ。']], [['shiro', 'もちです。おすすめの本、選んであげる。', 'cheer']]),
  P('school', 'school', 2, 'S1', 440, 'yuki', '黒板とつくえのある教室', [['yuki', '字が読めたら、図書館がもっと楽しくなりますよ。'], ['mocha', '町長も、ひらがながあやしいにゃ…。学校を建てるにゃ！']], [['yuki', 'ゆき先生です。では、出席をとりますワン。', 'cheer'], ['mocha', 'はいにゃ！', 'cheer']]),
  P('clinic', 'clinic', 2, 'S2', 460, 'mint', 'けがや、かぜを診る所', [['blue', 'すべり台で、ひざすりむいた…。'], ['owner', 'たいへん！ 診てもらえる所がいるね。'], ['mocha', '病院を建てようにゃ！']], [['mint', 'ミント先生だよ。ちゅうしゃは…しないから安心して。', 'cheer']]),
  P('run', 'run', 2, 'T2', 480, 'moco', '思いきり走れる犬のひろば', [['moco', '犬はね、走らないと、うずうずするんだ。'], ['mame', 'わかるー！'], ['mocha', 'ドッグランを建てようにゃ！', 'cheer']], [['moco', 'モコだワン！ みんなで、きょうそうだ！', 'cheer']]),
  P('home3', 'house', 2, 'S-2', 500, null, '丘のうえのおうち', [['owner', '住民が増えて、おうちが足りなくなってきたよ。'], ['mocha', '丘のうえに、もう一軒建てようにゃ。']], [['mocha', 'ながめがいいにゃ〜。', 'cheer']]),
  P('clock', 'clock', 2, 'T-2', 520, 'sabi', '町に時間を知らせる塔', [['sabi', 'みんな、待ち合わせに遅れすぎ…。'], ['mocha', 'ぎくっ。…時計台を建てようにゃ。']], [['sabi', 'カカオ。毎日、ぼくが鐘を鳴らすよ。', 'cheer']]),
  P('bath', 'bath', 3, 'M-3', 600, null, '大きな湯ぶねの銭湯', [['kuro', '仕事のあとは、ひとっ風呂あびたいもんだ。'], ['mocha', '銭湯を建てようにゃ！ ぼくは、足だけにゃ。']], [['kuro', 'くぅ〜、しみるねえ。', 'cheer'], ['mocha', '…意外と、わるくないにゃ。', 'cheer']]),
  P('salon', 'salon', 3, 'B-3', 640, null, '毛なみを整える美容室', [['momo', 'お風呂あがりは、毛がボサボサになっちゃうの。'], ['mocha', 'ぼくの毛も、ばくはつしてるにゃ…。美容室を建てようにゃ！']], [['momo', 'もちゃ、ふわっふわ！', 'cheer']]),
  P('arcade', 'arcade', 3, 'S-3', 700, null, 'ゲームがならぶ遊び場', [['tora', '雨の日って、なにして遊ぶ？'], ['owner', 'ゲームセンター！ …わたしが行きたいだけかも。'], ['mocha', '建てようにゃ！', 'cheer']], [['owner', 'クレーンゲーム、あと1回だけ…！'], ['mocha', 'それ、5回目にゃ。']]),
  P('home4', 'house', 3, 'T-3', 750, null, '温泉街のおうち', [['koron', '温泉のちかくに住みたいって、友だちが言ってるの。'], ['mocha', 'まかせるにゃ！']], [['koron', 'これで、ごきんじょさんが増えたね。', 'cheer']]),
  P('stage', 'stage', 4, 'M3', 800, null, '歌とおどりの野外ステージ', [['siam', 'じつは、わたし…歌うのが好きなんです。'], ['mocha', '野外ステージを建てようにゃ！ みんなで聴くにゃ！', 'cheer']], [['siam', '〜♪', 'cheer'], ['mocha', 'アンコールにゃー！', 'cheer']]),
  P('cinema', 'cinema', 4, 'S3', 900, null, '大きなスクリーンの映画館', [['shiro', '本もいいけど、物語を大きな画面で見てみたいわ。'], ['mocha', 'ポップコーンつきの、映画館を建てようにゃ！']], [['shiro', 'しーっ、はじまるわよ。']]),
  P('wheel', 'wheel', 4, 'B3', 1000, null, '海が見えるかんらん車', [['mocha', 'ついに…かんらん車にゃ！', 'cheer'], ['owner', 'てっぺんから、町がぜんぶ見えるね。']], [['mocha', 'たかいにゃー！ ぼくたちの町が、ちっちゃいにゃ！', 'cheer']]),
  P('statue', 'statue', 4, 'T3', 1200, null, '町のみんなからの贈りもの', [['tora', 'ねえ、町長には、ないしょなんだけど…。'], ['kiji', 'みんなで、像を贈るニャ！'], ['mocha', 'なんの話にゃ？']], [['mocha', '…ぼ、ぼくにゃ！？', 'cheer']]),
];
export const START = 2; // はじめから建っている数
export const joinAt = Object.fromEntries(PLAN.filter((p) => p.join).map((p) => [p.join, p]));
export const upNext = (step) => PLAN[START + step] || null;
export const chapterOf = (step) => (upNext(step) || PLAN[PLAN.length - 1]).ch;
export const inChapter = (step) => { const c = chapterOf(step), q = PLAN.map((p, i) => [p, i - START]).filter(([p, i]) => p.ch === c && i >= 0); return [q.filter(([, i]) => i < step).length, q.length]; };
export const fresh = () => ({ v: 3, step: 0, ch: 0, told: -1, sale: {} });
// 場所の名前 → マス。横は中央の大通りから左右へ1〜3、縦は T/M/B/S の4段
const LX = { '-3': 1, '-2': 8, '-1': 15, 1: 28, 2: 35, 3: 42 }, FRONT = { T: 14, M: 22, B: 33, S: 42 };
export const lotOf = (p, [w, l]) => (p.lot === 'plaza' ? [24 - (w >> 1), 24 - (l >> 1)] : [LX[p.lot.slice(1)] + Math.floor((6 - w) / 2), FRONT[p.lot[0]] - l]);
// 進みぐあいから、道・建物・木などの置き場を作る
export const layout = (town, SIZE) => {
  const { step, ch } = town, [x0, y0, x1, y1] = CH[ch].rect, map = {}, b = [], used = new Set(), at = (x, y) => x > x0 && y > y0 && x < x1 && y < y1, road = (x, y, k) => { if (at(x, y)) map[`${x},${y}`] = k; }, kind = ['path', 'brick', 'path', 'sand', 'brick'][0];
  for (let i = 0; i < N; i++) { for (const y of [14, 15, 23, 24, 25, 33, 34, 42, 43]) road(i, y, kind); for (const x of [23, 24, 25]) if (i >= 14 && i <= 43) road(x, i, kind); for (const x of [7, 14, 34, 41]) if (i >= 15 && i <= 43) road(x, i, 'sand'); }
  for (let y = 21; y < 28; y++) for (let x = 21; x < 28; x++) road(x, y, 'brick');
  PLAN.forEach((p, i) => { if (p.ch > ch) return; const s = SIZE(p.k), [x, y] = lotOf(p, s); for (let j = -1; j <= s[1]; j++) for (let n = -1; n <= s[0]; n++) used.add(`${x + n},${y + j}`); if (p.lot !== 'plaza') for (let n = 0; n < 2; n++) road(x + (s[0] >> 1) - (s[0] % 2 ? 0 : 1) + n * (s[0] % 2 ? 0 : 1), y + s[1], 'brick'); if (i < START + step) b.push({ k: p.k, id: p.id, x, y, r: 0, join: p.join, d: town.sale[p.id] || '' }); else if (i === START + step) b.push({ k: `site_${p.k}`, id: 'site', x, y, r: 0, d: 'x' }); });
  // 木・花・街灯・ベンチ。場所はいつも同じ
  const edge = (x, y) => Math.min(x - x0, y - y0, x1 - x, y1 - y);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = `${x},${y}`; if (map[k] || used.has(k)) continue; const h = ((x * 374761393 + y * 668265263) ^ (x * y * 1274126177)) >>> 0, r = (h >>> 7) % 100, by = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => map[`${x + i},${y + j}`]); let q = null; if (by) { if ((x * 3 + y * 5) % 11 === 0) q = 'lamp'; else if (map[`${x},${y + 1}`] && (x + y * 2) % 9 === 0) q = 'bench'; else if (r < 16) q = 'bed'; } else if (edge(x, y) < 2) q = r < 26 ? 'tree' : r < 40 ? 'sakura' : null; else q = r < 14 ? 'tree' : r < 24 ? 'sakura' : r < 34 ? 'bed' : null; if (q) b.push({ k: q, id: k, x, y, r: 0, d: 'x' }); }
  return { map, b, rect: CH[ch].rect };
};
