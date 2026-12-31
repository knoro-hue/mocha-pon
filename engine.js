// もちゃポン！ ルール部分。画面には一切触れない（Node でもそのまま動く）
// マスの中身 p: {k:'cat',c} 猫 / {k:'dash',d:'h'|'v',c} / {k:'yarn',c} / {k:'bell',c} / {k:'box',hp} / {k:'balloon',c} / {k:'fish'} / {k:'mouse'} ネズミ（1手ごとに逃げる）/ {k:'web'} からまり毛糸（ほうっておくと広がる）
// grid[y][x] は中身か null。hole[y][x] は盤の外。mat[y][x] は敷かれた布団の枚数
export const rng = (seed) => {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.state = () => a;
  return f;
};
export const MIN = 3; // 何個つながれば消えるか
export const NEED = { dash: 5, yarn: 7, bell: 9 };
export const giftFor = (n) => (n >= NEED.bell ? 'bell' : n >= NEED.yarn ? 'yarn' : n >= NEED.dash ? 'dash' : null);
const isSp = (p) => !!p && (p.k === 'dash' || p.k === 'yarn' || p.k === 'bell');
const falls = (p) => !!p && p.k !== 'box' && p.k !== 'web';
const BREAK = new Set(['box', 'balloon', 'mouse', 'web']); // となりを消すと、こわれるもの
const WEBMAX = 0.4; // 毛糸が広がるのは、盤のこの割合まで
const SIDE = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// 演出の時間（ms）。必殺は「溜め→変化→動作」。CHARGE は溜めと変化の合計。動作は、はじめゆっくり、だんだん速く
const CHARGE = { dash: 840, yarn: 1250, bell: 1100 }, JOIN = 1150, CALL = 620;
export const RUSH = 0.55; // n マス先へ届く時間 = RUN × n^RUSH（1より小さいほど、後半が速い）
const RUN = 235, BLAST = 1500, SWELL = 0.35; // SWELL=爆発が広がりきるまでの割合
const NOVA = [380, 500]; // 虹の輪：[ためる時間, 広がる速さ]。n マス先へは NOVA[0] + NOVA[1] × n^RUSH
const speedUp = (n, N, all) => all * (n / Math.max(1, N)) ** 0.6; // N個を all ミリ秒で。間かくがだんだん短くなる

export class Game {
  // lv: {w,h,colors,map:[文字列],goals:{種類:数},moves,fish}
  constructor(lv, seed) {
    this.lv = lv; this.w = lv.w; this.h = lv.h; this.r = rng(seed); this.seed = seed;
    this.colors = lv.colors; this.moves = lv.moves; this.goals = { ...lv.goals }; this.used = 0; this.popped = 0;
    this.fishLeft = lv.fish || 0;
    this.hole = []; this.mat = []; this.grid = [];
    for (let y = 0; y < this.h; y++) {
      this.hole.push([]); this.mat.push([]); this.grid.push([]);
      for (let x = 0; x < this.w; x++) {
        const ch = lv.map[y][x];
        this.hole[y].push(ch === '#');
        this.mat[y].push(ch === 'm' ? 1 : ch === 'M' ? 2 : 0);
        this.grid[y].push(ch === '#' ? null : ch === 'b' ? { k: 'box', hp: 1 } : ch === 'B' ? { k: 'box', hp: 2 } : ch === 'o' ? { k: 'balloon' } : ch === 'f' ? { k: 'fish' } : ch === 'n' ? { k: 'mouse' } : ch === 'w' ? { k: 'web' } : this.cat());
      }
    }
    this.fishLeft -= this.lv.map.join('').split('f').length - 1;
    if (!this.trio()) this.shuffle();
  }
  cat() { return { k: 'cat', c: (Math.floor(this.r() * this.colors) + (this.lv.shift || 0)) % 5 }; }
  ok(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && !this.hole[y][x]; }
  at(x, y) { return this.ok(x, y) ? this.grid[y][x] : null; }
  flood(x, y, same) {
    const out = [], seen = new Set(), q = [[x, y]];
    seen.add(y * 16 + x);
    while (q.length) {
      const [a, b] = q.shift(); out.push([a, b]);
      for (const [i, j] of SIDE) { const u = a + i, v = b + j, k = v * 16 + u; if (!seen.has(k) && same(this.at(u, v))) { seen.add(k); q.push([u, v]); } }
    }
    return out;
  }
  group(x, y) {
    const p = this.at(x, y);
    if (!p) return [];
    if (p.k === 'cat') return this.flood(x, y, (q) => q && q.k === 'cat' && q.c === p.c);
    if (isSp(p)) return this.flood(x, y, isSp);
    return [];
  }
  groups() {
    const seen = new Set(), out = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const p = this.at(x, y);
      if (seen.has(y * 16 + x) || !p || (p.k !== 'cat' && !isSp(p))) continue;
      const g = this.group(x, y);
      g.forEach(([a, b]) => seen.add(b * 16 + a));
      if (isSp(p) || g.length >= MIN) out.push({ cells: g, sp: isSp(p), c: p.c });
    }
    return out;
  }
  anyMove() { return this.groups().length > 0; }
  trio() { return this.groups().some((g) => !g.sp); } // 3つそろった猫があるか
  won() { return Object.values(this.goals).every((v) => v <= 0); }
  lost() { return this.moves <= 0 && !this.won(); }
  got(ev, t, x, y, key, p) { ev.push({ t, e: 'goal', x, y, key, hit: (this.goals[key] ?? 0) > 0, p }); if (this.goals[key] > 0) this.goals[key]--; }
  // 1マスを壊す。blast は必殺の効果で、箱も布団も直接こわす
  hit(ev, x, y, t, q) {
    if (!this.ok(x, y)) return;
    const p = this.grid[y][x];
    if (p && isSp(p)) { if (!q.fired.has(p)) { q.fired.add(p); q.list.push({ p, x, y, t: t + 90 * q.quick }); } return; }
    if (this.mat[y][x] && !q.mats.has(y * 16 + x)) { q.mats.add(y * 16 + x); this.unmat(ev, x, y, t); }
    if (!p || p.k === 'fish') return;
    if (p.k === 'box') { if (!q.boxes.has(p)) { q.boxes.add(p); this.box(ev, x, y, t); } return; }
    this.grid[y][x] = null;
    ev.push({ t, e: 'pop', x, y, p });
    if (p.k === 'cat') { this.popped++; this.got(ev, t, x, y, 'c' + p.c, p); } else this.lose(ev, t, x, y, p);
  }
  lose(ev, t, x, y, p) { if (p.k === 'web') this.cut = true; this.got(ev, t, x, y, p.k, p); }
  box(ev, x, y, t) {
    const p = this.grid[y][x];
    p.hp--; ev.push({ t, e: 'box', x, y, p, hp: p.hp });
    if (p.hp <= 0) { this.grid[y][x] = null; this.got(ev, t, x, y, 'box', p); }
  }
  unmat(ev, x, y, t) { this.mat[y][x]--; ev.push({ t, e: 'mat', x, y, n: this.mat[y][x] }); if (!this.mat[y][x]) this.got(ev, t, x, y, 'mat', { k: 'mat' }); }
  fresh(quick = 1) { return { quick, n: 0, fired: new Set(), list: [], mats: new Set(), boxes: new Set() }; }
  row(ev, x, y, t, q, c) {
    const s = RUN * q.quick; ev.push({ t, e: 'run', d: 'h', x, y, c, s });
    for (let i = 0; i < this.w; i++) this.hit(ev, i, y, t + Math.abs(i - x) ** RUSH * s, q);
  }
  col(ev, x, y, t, q, c) {
    const s = RUN * q.quick; ev.push({ t, e: 'run', d: 'v', x, y, c, s });
    for (let i = 0; i < this.h; i++) this.hit(ev, x, i, t + Math.abs(i - y) ** RUSH * s, q);
  }
  boom(ev, x, y, t, q, R) {
    const l = BLAST * Math.sqrt(q.quick) * (R > 2 ? 1.25 : 1); ev.push({ t, e: 'boom', x, y, R, l: l / 1000 });
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) this.hit(ev, x + i, y + j, t + l * SWELL * Math.min(1, 0.25 + 0.75 * Math.sqrt(Math.hypot(i, j) / (R * 1.42))), q);
  }
  ring(ev, x, y, t, q, c, into) {
    // 鈴：同じ毛色の猫をぜんぶ呼ぶ
    const cells = [];
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) { const p = this.at(i, j); if (p && p.k === 'cat' && p.c === c) cells.push([i, j]); }
    const N = cells.length, all = Math.min(1500, N * 85), when = cells.map((_, n) => CALL + speedUp(n, N, all)); ev.push({ t, e: 'ring', x, y, c, cells, when: when.map((v) => v / 1000), all: (CALL + all) / 1000 });
    cells.forEach(([i, j], n) => {
      const at = t + when[n];
      if (into) {
        const old = this.grid[j][i], p = into === 'dash' ? { k: 'dash', d: this.r() < 0.5 ? 'h' : 'v', c } : { k: 'yarn', c };
        this.popped++; this.got(ev, at, i, j, 'c' + c, old);
        this.grid[j][i] = p; q.fired.add(p); ev.push({ t: at, e: 'turn', x: i, y: j, p, old });
        q.list.push({ p, x: i, y: j, t: t + CALL + all + 250 + speedUp(n, N, Math.min(1700, N * 120)) });
      } else this.hit(ev, i, j, at, q);
    });
  }
  fire(ev, q) {
    while (q.list.length) {
      q.list.sort((a, b) => a.t - b.t);
      const { p, x, y, t: t0 } = q.list.shift(), len = CHARGE[p.k] * q.quick * (q.n++ ? (q.n > 4 ? 0.3 : 0.55) : 1), t = t0 + len; // ため。連鎖の2発目からは短く
      ev.push({ t: t0, e: 'charge', x, y, p, len });
      if (this.grid[y][x] === p) this.grid[y][x] = null;
      ev.push({ t, e: 'use', x, y, p });
      if (this.mat[y][x] && !q.mats.has(y * 16 + x)) { q.mats.add(y * 16 + x); this.unmat(ev, x, y, t); }
      if (p.k === 'dash') (p.d === 'h' ? this.row(ev, x, y, t, q, p.c) : this.col(ev, x, y, t, q, p.c));
      else if (p.k === 'yarn') this.boom(ev, x, y, t, q, 1); // まわり1マス（3×3）
      else this.ring(ev, x, y, t, q, p.c);
    }
  }
  // 押した所を消す。できごとの一覧を返す。何も起きなければ null
  tap(x, y) {
    const p = this.at(x, y);
    if (!p || this.moves <= 0) return null;
    this.cut = false;
    const g = this.group(x, y), ev = [], q = this.fresh();
    if (p.k === 'cat') {
      if (g.length < MIN) return null;
      const gift = giftFor(g.length), near = new Set();
      for (const [a, b] of g) {
        const o = this.grid[b][a];
        this.grid[b][a] = null;
        const t = gift ? 0 : (Math.abs(a - x) + Math.abs(b - y)) * 22;
        ev.push({ t, e: 'pop', x: a, y: b, p: o, to: gift ? [x, y] : null });
        this.popped++; this.got(ev, t, a, b, 'c' + o.c, o);
        if (this.mat[b][a]) this.unmat(ev, a, b, t);
        for (const [i, j] of SIDE) { const n = this.at(a + i, b + j); if (n && BREAK.has(n.k)) near.add((b + j) * 16 + a + i); }
      }
      for (const k of near) { const a = k % 16, b = k >> 4; if (this.grid[b][a].k === 'box') this.box(ev, a, b, 50); else { const o = this.grid[b][a]; this.grid[b][a] = null; ev.push({ t: 50, e: 'pop', x: a, y: b, p: o }); this.lose(ev, 50, a, b, o); } }
      if (gift) {
        const s = gift === 'dash' ? { k: 'dash', d: this.r() < 0.5 ? 'h' : 'v', c: p.c } : { k: gift, c: p.c };
        this.grid[y][x] = s; ev.push({ t: 170, e: 'make', x, y, p: s });
      }
    } else if (isSp(p)) {
      if (g.length > 1) {
        const all = g.map(([a, b]) => this.grid[b][a]), n = (k) => all.filter((o) => o.k === k).length;
        for (const [a, b] of g) { const o = this.grid[b][a]; q.fired.add(o); this.grid[b][a] = null; ev.push({ t: 0, e: 'merge', x: a, y: b, p: o, to: [x, y] }); if (this.mat[b][a]) { q.mats.add(b * 16 + a); this.unmat(ev, a, b, 0); } }
        const T = JOIN, bell = all.find((o) => o.k === 'bell');
        const kind = n('bell') > 1 ? 'nova' : bell ? (n('yarn') ? 'bellYarn' : 'bellDash') : n('yarn') > 1 ? 'yarn2' : n('yarn') ? 'yarnDash' : 'dash2'; ev.push({ t: T, e: 'combo', x, y, kind });
        if (n('bell') > 1) { ev.push({ t: T, e: 'nova', x, y, lead: NOVA[0] / 1000, k: NOVA[1] / 1000 }); for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) this.hit(ev, i, j, T + NOVA[0] + Math.hypot(i - x, j - y) ** RUSH * NOVA[1], q); }
        else if (bell) { const into = n('yarn') ? 'yarn' : 'dash', mates = all.filter((o) => o.k === into), mate = mates.includes(p) ? p : mates[0]; this.ring(ev, x, y, T, q, mate.c, into); } // 色は、合体した爆弾・ロケットに合わせる（押した方、なければいちばん近い方）
        else if (n('yarn') > 1) this.boom(ev, x, y, T, q, 3); // 3マス先まで（7×7）
        else if (n('yarn')) for (let i = -1; i <= 1; i++) { if (this.ok(x, y + i)) this.row(ev, x, y + i, T, q, p.c); if (this.ok(x + i, y)) this.col(ev, x + i, y, T, q, p.c); }
        else { this.row(ev, x, y, T, q, all[0].c); this.col(ev, x, y, T, q, all[1].c); }
      } else { q.fired.add(p); q.list.push({ p, x, y, t: 0 }); }
      this.fire(ev, q);
    } else return null;
    this.moves--; this.used++; this.due = [x, y];
    return ev.sort((a, b) => a.t - b.t);
  }
  // 1手の終わり。落下と補充がすんだ後に1度だけ呼ぶ。ネズミは押した所から遠ざかり、毛糸は1つもほどけなかった手だけ広がる
  after() {
    const ev = [], from = this.due; this.due = null;
    if (!from || this.moves <= 0 || this.won()) return ev;
    const mice = [], webs = []; let size = 0;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { if (!this.hole[y][x]) size++; const p = this.grid[y][x]; if (p?.k === 'mouse') mice.push([x, y, p]); else if (p?.k === 'web') webs.push([x, y]); }
    const far = (x, y) => Math.abs(x - from[0]) + Math.abs(y - from[1]);
    for (const [x, y, p] of mice) {
      const way = SIDE.map(([i, j]) => [x + i, y + j]).filter(([a, b]) => this.at(a, b)?.k === 'cat' && far(a, b) > far(x, y));
      if (!way.length) continue; // すみに追いつめられたら、動けない
      const [a, b] = way[Math.floor(this.r() * way.length)], o = this.grid[b][a];
      this.grid[b][a] = p; this.grid[y][x] = o; ev.push({ t: 0, e: 'flee', p, o, x, y, to: [a, b] });
    }
    if (webs.length && !this.cut && webs.length < size * WEBMAX) {
      const way = webs.flatMap(([x, y]) => SIDE.map(([i, j]) => [x + i, y + j])).filter(([a, b]) => this.at(a, b)?.k === 'cat');
      if (way.length) { const [a, b] = way[Math.floor(this.r() * way.length)], old = this.grid[b][a], p = { k: 'web' }; this.grid[b][a] = p; this.goals.web = (this.goals.web || 0) + 1; ev.push({ t: ev.length ? 260 : 0, e: 'grow', x: a, y: b, p, old }); }
    }
    return ev;
  }
  // 道具。手数は減らない
  tool(kind, x, y) {
    const ev = [], q = this.fresh();
    if (kind === 'mix') { this.shuffle(); return ev; }
    if (!this.ok(x, y)) return null;
    if (kind === 'punch') { const p = this.at(x, y); if (!p || p.k === 'fish') return null; this.hit(ev, x, y, 465, q); }
    else this.row(ev, x, y, 0, q, 0);
    this.fire(ev, q);
    return ev.sort((a, b) => a.t - b.t);
  }
  // 残った手数を必殺に変えて打ち上げる
  finale() {
    const ev = [], q = this.fresh(0.36), cats = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const p = this.at(x, y); if (isSp(p)) { q.fired.add(p); q.list.push({ p, x, y, t: 300 + q.list.length * 90 }); } else if (p && p.k === 'cat') cats.push([x, y]); }
    const n = Math.min(this.moves, 12);
    for (let i = 0; i < n && cats.length; i++) {
      const [x, y] = cats.splice(Math.floor(this.r() * cats.length), 1)[0], old = this.grid[y][x], p = { k: 'dash', d: this.r() < 0.5 ? 'h' : 'v', c: old.c };
      this.grid[y][x] = p; q.fired.add(p); ev.push({ t: i * 90, e: 'turn', x, y, p, old });
      q.list.push({ p, x, y, t: 500 + n * 90 + i * 170 });
    }
    this.fire(ev, q);
    return ev.sort((a, b) => a.t - b.t);
  }
  // 落下と補充。{fall:[{p,x,from,to}], ev}。魚が底に着くと、もう一度落ちる
  settle() {
    const fall = [], ev = [];
    for (let x = 0; x < this.w; x++) {
      let to = this.h - 1;
      for (let y = this.h - 1; y >= 0; y--) {
        if (this.hole[y][x]) continue;
        const p = this.grid[y][x];
        if (p && !falls(p)) { to = y - 1; continue; }
        if (!p) continue;
        while (to > y && (this.hole[to][x] || this.grid[to][x])) to--;
        if (to > y) { this.grid[to][x] = p; this.grid[y][x] = null; fall.push({ p, x, from: y, to }); }
      }
      let top = 0;
      const gaps = [];
      for (let y = 0; y < this.h; y++) { if (this.hole[y][x]) continue; if (this.grid[y][x]) break; gaps.push(y); }
      while (top < this.h && this.hole[top][x]) top++;
      gaps.reverse().forEach((y, i) => {
        let p = this.cat();
        if (this.fishLeft > 0 && this.fishOn() < 2 && this.r() < 0.12) { p = { k: 'fish' }; this.fishLeft--; }
        this.grid[y][x] = p; fall.push({ p, x, from: top - 1 - i, to: y, born: true });
      });
    }
    for (let x = 0; x < this.w; x++) {
      let y = this.h - 1;
      while (y >= 0 && this.hole[y][x]) y--;
      const p = y >= 0 && this.grid[y][x];
      if (p && p.k === 'fish') { this.grid[y][x] = null; ev.push({ t: 0, e: 'catch', x, y, p }); this.got(ev, 0, x, y, 'fish', p); }
    }
    return { fall, ev };
  }
  fishOn() { let n = 0; for (const r of this.grid) for (const p of r) if (p && p.k === 'fish') n++; return n; }
  shuffle() {
    const at = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.at(x, y)?.k === 'cat') at.push([x, y]);
    for (let n = 0; n < 60; n++) {
      const v = at.map(([x, y]) => this.grid[y][x]);
      for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; }
      at.forEach(([x, y], i) => (this.grid[y][x] = v[i]));
      if (this.trio()) return true;
    }
    // どう混ぜてもそろわないときは、つながった3つを同じ色にする。3つ続く所もなければロケットを1つ置く
    for (const [x, y] of at) { const g = this.flood(x, y, (q) => q && q.k === 'cat'); if (g.length >= MIN) { for (const [a, b] of g.slice(0, MIN)) this.grid[b][a].c = this.grid[y][x].c; return true; } }
    if (this.anyMove()) return false;
    if (at.length) { const [x, y] = at[0]; this.grid[y][x] = { k: 'dash', d: 'h', c: this.grid[y][x].c }; return true; }
    return false;
  }
  save() { return { seed: this.seed, a: this.r.state(), grid: this.grid, mat: this.mat, goals: this.goals, moves: this.moves, used: this.used, fishLeft: this.fishLeft, popped: this.popped }; }
  static load(lv, s) {
    const g = new Game(lv, s.seed);
    Object.assign(g, { r: rng(s.a), grid: s.grid, mat: s.mat, goals: s.goals, moves: s.moves, used: s.used, fishLeft: s.fishLeft, popped: s.popped });
    return g;
  }
}
