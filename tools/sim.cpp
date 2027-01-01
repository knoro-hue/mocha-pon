// engine.js と同じ決まりで、2種のAIを高速に遊ばせる。入力1行ごとに、クリアまでの手数を返す（届かなければ 999）
// 入力: runs cap seed bot(0=smart 1=dumb) w h colors shift fish goals(11個) belts... / 盤（|区切り）
#include <bits/stdc++.h>
using namespace std; typedef uint8_t u8;
enum { NO, CAT, DASH, YARN, BELL, BOX, BALLOON, FISH, MOUSE, WEB, ICE, CBOX, KEY, CHEST, BIG };
struct P { u8 k = 0, c = 0, hp = 0, o = 0; }; // o: DASHの向き(1=横) / BIGの番号
struct Rng { uint64_t s; uint32_t next() { s += 0x9E3779B97F4A7C15ull; uint64_t z = s; z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9ull; z = (z ^ (z >> 27)) * 0x94D049BB133111EBull; return (z ^ (z >> 31)) >> 32; } int n(int m) { return ((uint64_t)next() * m) >> 32; } double d() { return next() / 4294967296.0; } };
enum { GB = 5, GM, GO, GN, GW, GI, GC, GH, GG, GF, NG };
static int W, H, COL, SH, N; static bool hole[192]; static vector<vector<int>> lane; static vector<pair<int, int>> belt; static string mapv[16]; static int foot_[16];
static inline int id(int x, int y) { return y * 16 + x; }
static const int D[4] = {1, -1, 16, -16};
static bool okc[256]; static inline bool ok(int i) { return i >= 0 && i < 192 && okc[i]; } // 横はしは、16列のうち使わない列が番兵になる
static const bool STILL[] = {0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 0, 1, 1};
static inline bool sp(const P &p) { return p.k >= DASH && p.k <= BELL; }
struct G {
  P g[192]; u8 mat[192]; int goal[NG]; short bigHp[8], bigAt[8]; int moves, used, fishLeft; bool cut; int due; Rng r;
  P cat() { P p; p.k = CAT; p.c = (r.n(COL) + SH) % 5; return p; }
  bool won() const { for (int v : goal) if (v > 0) return false; return true; }
  void got(int k) { if (goal[k] > 0) goal[k]--; }
  int flood(int i, int *out) const { static u8 seen[192]; static int st; if (!++st || st > 250) { memset(seen, 0, sizeof seen); st = 1; } int n = 0, h = 0; const P &p = g[i]; bool s = sp(p); if (!s && p.k != CAT) return 0; out[n++] = i; seen[i] = st; while (h < n) { int a = out[h++]; for (int d : D) { int b = a + d; if (ok(b) && seen[b] != st && (s ? sp(g[b]) : g[b].k == CAT && g[b].c == p.c)) { seen[b] = st; out[n++] = b; } } } return n; }
  struct Q { vector<pair<int, P>> l; bool m[192] = {}, b[192] = {}; };
  void unmat(int i) { if (!--mat[i]) got(GM); }
  void dent(int o, int n) { if (bigHp[o] <= 0) return; bigHp[o] -= n; if (bigHp[o] <= 0) { int a = bigAt[o]; for (int d : {0, 1, 16, 17}) g[a + d] = P(); got(GG); } }
  void melt(int i) { if (--g[i].hp == 0) { P p; p.k = CAT; p.c = g[i].c; g[i] = p; got(GI); } }
  void boxh(int i) { if (--g[i].hp == 0) { g[i] = P(); got(GB); } }
  void lose(int i) { switch (g[i].k) { case CAT: got(g[i].c); break; case BALLOON: got(GO); break; case MOUSE: got(GN); break; case WEB: got(GW); cut = true; break; case CBOX: got(GC); break; } g[i] = P(); }
  void hit(int i, Q &q) { if (!ok(i)) return; P p = g[i]; if (sp(p)) { q.l.push_back({i, p}); g[i] = P(); return; } if (mat[i] && !q.m[i]) { q.m[i] = 1; unmat(i); } switch (p.k) { case NO: case FISH: case KEY: case CHEST: return; case BIG: dent(p.o, 3); return; case ICE: if (!q.b[i]) { q.b[i] = 1; melt(i); } return; case BOX: if (!q.b[i]) { q.b[i] = 1; (g[i].hp = 1, boxh(i)); } return; } lose(i); }
  void row(int y, Q &q) { if (y >= 0 && y < H) for (int x = 0; x < W; x++) hit(id(x, y), q); }
  void col(int x, Q &q) { if (x >= 0 && x < W) for (int y = 0; y < H; y++) hit(id(x, y), q); }
  void boom(int i, int R, Q &q) { int x = i % 16, y = i / 16; for (int b = max(0, y - R); b <= min(H - 1, y + R); b++) for (int a = max(0, x - R); a <= min(W - 1, x + R); a++) hit(id(a, b), q); }
  void ring(int c, Q &q, int into) { for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { int i = id(x, y); if (g[i].k == CAT && g[i].c == c) { if (!into) hit(i, q); else { got(c); P p; p.k = into; p.c = c; p.o = r.n(2); g[i] = P(); q.l.push_back({i, p}); } } } }
  void fire(Q &q) { for (size_t a = 0; a < q.l.size(); a++) { auto [i, p] = q.l[a]; if (mat[i] && !q.m[i]) { q.m[i] = 1; unmat(i); } if (p.k == DASH) p.o ? row(i / 16, q) : col(i % 16, q); else if (p.k == YARN) boom(i, 1, q); else ring(p.c, q, 0); } }
  void tap(int i) {
    static int c[192]; cut = false; int n = flood(i, c), c0 = g[i].c;
    if (g[i].k == CAT) {
      static int near[400]; int m = 0, big[8] = {}; bool s[192] = {};
      for (int a = 0; a < n; a++) { got(c0); g[c[a]] = P(); if (mat[c[a]]) unmat(c[a]); }
      for (int a = 0; a < n; a++) for (int d : D) { int b = c[a] + d; if (!ok(b)) continue; const P &p = g[b]; if (p.k == BIG) big[p.o]++; else if ((p.k == BOX || p.k == BALLOON || p.k == MOUSE || p.k == WEB || p.k == ICE || (p.k == CBOX && p.c == c0)) && !s[b]) { s[b] = 1; near[m++] = b; } }
      for (int a = 0; a < m; a++) { int b = near[a]; if (g[b].k == BOX) boxh(b); else if (g[b].k == ICE) melt(b); else lose(b); }
      for (int o = 0; o < 8; o++) if (big[o]) dent(o, big[o]);
      if (n >= 5) { P p; p.k = n >= 9 ? BELL : n >= 7 ? YARN : DASH; p.c = c0; p.o = r.n(2); g[i] = p; }
    } else {
      Q q; int x = i % 16, y = i / 16;
      if (n > 1) {
        int bell = 0, yarn = 0; int mate = -1; for (int a = 0; a < n; a++) { bell += g[c[a]].k == BELL; yarn += g[c[a]].k == YARN; } int into = yarn ? YARN : DASH; if (g[i].k == into) mate = g[i].c; else for (int a = 0; a < n; a++) if (g[c[a]].k == into) { mate = g[c[a]].c; break; }
        for (int a = 0; a < n; a++) { int b = c[a]; g[b] = P(); if (mat[b]) { q.m[b] = 1; unmat(b); } }
        if (bell > 1) { for (int b = 0; b < H; b++) row(b, q); } else if (bell) ring(mate, q, into); else if (yarn > 1) boom(i, 3, q); else if (yarn) for (int a = -1; a <= 1; a++) { row(y + a, q); col(x + a, q); } else { row(y, q); col(x, q); }
      } else { q.l.push_back({i, g[i]}); g[i] = P(); }
      fire(q);
    }
    moves--; used++; due = i;
  }
  bool settle() {
    for (auto &L : lane) { if (L.empty()) continue; int to = L.size() - 1; for (int i = to; i >= 0; i--) { P p = g[L[i]]; if (p.k && STILL[p.k]) { to = i - 1; continue; } if (!p.k) continue; while (to > i && g[L[to]].k) to--; if (to > i) { g[L[to]] = p; g[L[i]] = P(); } }
      int n = 0; while (n < (int)L.size() && !g[L[n]].k) n++; for (int i = n - 1; i >= 0; i--) { P p = cat(); if (fishLeft > 0) { int f = 0; for (int a = 0; a < 192; a++) f += g[a].k == FISH; if (f < 2 && r.d() < 0.12) { p = P(); p.k = FISH; fishLeft--; } } g[L[i]] = p; } }
    bool ev = false; for (int x = 0; x < W; x++) { bool foot = true; for (int y = H - 1; y >= 0; y--) { int i = id(x, y); if (!okc[i]) continue; bool low = foot; foot = false; if (g[i].k == FISH && low) { g[i] = P(); got(GF); ev = true; } else if (g[i].k == KEY && (low || (y + 1 < H && okc[i + 16] && g[i + 16].k == CHEST))) { g[i] = P(); ev = true; int b = -1, d = 99; for (int j = 0; j < H; j++) for (int a = 0; a < W; a++) if (g[id(a, j)].k == CHEST) { int e = abs(a - x) + abs(j - y); if (e < d) d = e, b = id(a, j); } if (b >= 0) { P p; p.k = DASH; p.o = r.n(2); p.c = cat().c; g[b] = p; got(GH); } } } }
    return ev;
  }
  void rest() { for (int k = 0; k < 9; k++) if (!settle()) break; }
  void after() {
    int f = due; due = -1; if (f < 0 || moves <= 0 || won()) return; static int mice[192], webs[192], way[800]; int m = 0, w = 0, fx = f % 16, fy = f / 16; for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { int i = id(x, y); if (g[i].k == MOUSE) mice[m++] = i; else if (g[i].k == WEB) webs[w++] = i; }
    auto far = [&](int i) { return abs(i % 16 - fx) + abs(i / 16 - fy); };
    for (int a = 0; a < m; a++) { int i = mice[a], n = 0; for (int d : D) if (ok(i + d) && g[i + d].k == CAT && far(i + d) > far(i)) way[n++] = i + d; if (n) swap(g[i], g[way[r.n(n)]]); }
    if (w && !cut && w < N * 0.4) { int n = 0; for (int a = 0; a < w; a++) for (int d : D) if (ok(webs[a] + d) && g[webs[a] + d].k == CAT) way[n++] = webs[a] + d; if (n) { P p; p.k = WEB; g[way[r.n(n)]] = p; goal[GW]++; } }
    for (auto [y, d] : belt) { P o[16]; bool big = false; for (int x = 0; x < W; x++) { o[x] = g[id(x, y)]; big |= o[x].k == BIG; } if (!big) for (int x = 0; x < W; x++) g[id((x + d + W) % W, y)] = o[x]; }
    if (!belt.empty()) rest();
  }
  struct Grp { int n, a, b; bool s; }; 
  int groups(Grp *o, int *cells, int *at) const { bool s[192] = {}; int m = 0, t = 0; for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { int i = id(x, y); if (s[i] || !g[i].k || (g[i].k != CAT && !sp(g[i]))) continue; int n = flood(i, cells + t); for (int a = 0; a < n; a++) s[cells[t + a]] = 1; if (sp(g[i]) || n >= 3) { o[m] = {n, cells[t], cells[t + n - 1], sp(g[i])}; at[m++] = t; t += n; } } return m; }
  bool trio() const { static Grp o[192]; static int c[400], a[192]; int m = groups(o, c, a); for (int i = 0; i < m; i++) if (!o[i].s) return true; return false; }
  bool any() const { static Grp o[192]; static int c[400], a[192]; return groups(o, c, a) > 0; }
  bool shuffle() { static int at[192]; int n = 0; for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) if (g[id(x, y)].k == CAT) at[n++] = id(x, y); for (int k = 0; k < 60; k++) { for (int i = n - 1; i > 0; i--) swap(g[at[i]], g[at[r.n(i + 1)]]); if (trio()) return true; }
    for (int a = 0; a < n; a++) { vector<int> v{at[a]}; set<int> s{at[a]}; for (size_t h = 0; h < v.size() && v.size() < 3; h++) for (int d : D) { int b = v[h] + d; if (ok(b) && g[b].k == CAT && !s.count(b)) { s.insert(b); v.push_back(b); } } if (v.size() >= 3) { for (int i = 0; i < 3; i++) g[v[i]].c = g[at[a]].c; return true; } }
    if (any()) return false; if (n) { P p; p.k = DASH; p.o = 1; p.c = g[at[0]].c; g[at[0]] = p; return true; } return false; }
};
static const double WORTH[NG] = {1, 1, 1, 1, 1, 3, 3, 3, 5, 3.2, 3.5, 3.5, 7, 9, 6};
static double need(const G &t) { double s = 0; for (int k = 0; k < NG; k++) if (t.goal[k] > 0) s += t.goal[k] * WORTH[k]; return s; }
static double deep(const G &t) { double s = 0; for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { const P &p = t.g[id(x, y)]; if (p.k == FISH || p.k == KEY) s += (foot_[x] - y) * 0.8; else if (p.k == BOX || p.k == ICE) s += p.hp; s += t.mat[id(x, y)]; } for (int o = 0; o < 8; o++) if (t.bigHp[o] > 0) s += t.bigHp[o] * 1.1; return s; }
static int smart(const G &t, Rng &r) {
  static G::Grp o[192]; static int c[400], at[192]; int m = t.groups(o, c, at), best = -1; double top = -1e9, was = need(t) + deep(t); static int ax[400], ay[400], ak[400]; int na = 0;
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { int i = id(x, y); const P &p = t.g[i]; auto put = [&](int k) { ax[na] = x; ay[na] = y; ak[na++] = k; }; if (p.k == BOX || p.k == BALLOON || p.k == MOUSE || p.k == WEB || p.k == ICE || p.k == BIG) put(1); else if (p.k == CBOX) put(10 + p.c); else if (p.k == FISH || p.k == KEY) put(2); if (t.mat[i]) put(0); }
  static G u; for (int a = 0; a < m; a++) { int gift = o[a].s ? 0 : o[a].n >= 9 ? 9 : o[a].n >= 7 ? 6 : o[a].n >= 5 ? 4 : 0;
    for (int e = 0; e < (gift || o[a].s ? 2 : 1); e++) { int i = e ? o[a].b : o[a].a; u = t; u.r.s = ((uint64_t)r.next() << 32) | r.next(); u.tap(i); u.rest(); double left = need(u); u.after(); double nu = need(u), v = (was - left - deep(u)) * 1.5 - (nu - left) * 0.8 + r.d() + gift;
      if (gift) for (int j = 0; j < na; j++) if (ax[j] == i % 16 || ay[j] == i / 16) { v += 1.5; break; }
      if (o[a].s) v -= 4.5 * o[a].n - 3; else { double s = 0; int col = t.g[o[a].a].c; for (int q = 0; q < o[a].n; q++) { int x = c[at[a] + q] % 16, y = c[at[a] + q] / 16; for (int j = 0; j < na; j++) { if (ak[j] == 2) { if (x == ax[j] && y > ay[j]) s += 1.6; } else { if (ak[j] >= 10 && ak[j] - 10 != col) continue; double d = abs(x - ax[j]) * 1.5 + (y < ay[j] ? (ay[j] - y) * 0.6 : (y - ay[j]) * 2); if (d < 5) s += (5 - d) * 0.09; } } } v += min(s, 6.0); }
      if (v > top) top = v, best = i; } }
  return best;
}
static int dumb(const G &t) { static G::Grp o[192]; static int c[400], at[192]; int m = t.groups(o, c, at), b = -1; for (int a = 0; a < m; a++) if (b < 0 || (o[a].s && !o[b].s) || (o[a].s == o[b].s && o[a].n > o[b].n)) b = a; return b < 0 ? -1 : o[b].a; }
int main() {
  ios::sync_with_stdio(false); cin.tie(0); string line; while (getline(cin, line)) {
    istringstream in(line); int runs, cap, bot, fish, nb; uint64_t seed; G base; in >> runs >> cap >> seed >> bot >> W >> H >> COL >> SH >> fish; for (int k = 0; k < NG; k++) in >> base.goal[k]; in >> nb; belt.clear(); while (nb--) { int y, d; in >> y >> d; belt.push_back({y, d}); } string m; in >> m; for (int y = 0; y < H; y++) mapv[y] = m.substr(y * (W + 1), W);
    memset(okc, 0, sizeof okc); N = 0; for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { char ch = mapv[y][x]; if (ch != '#' && ch != 'P' && ch != 'Q') { okc[id(x, y)] = 1; N++; foot_[x] = y; } }
    lane.clear(); for (int a = 0; a < W; a++) { vector<int> L; int x = a; for (int y = 0; y < H; y++) { char ch = mapv[y][x]; if (ch == 'P' || ch == 'Q') { int p = mapv[y].find(ch); x = p == x ? mapv[y].rfind(ch) : p; } else if (ch != '#') L.push_back(id(x, y)); } lane.push_back(L); }
    int f0 = count(m.begin(), m.end(), 'f');
    for (int k = 0; k < runs; k++) { G t = base; t.r.s = seed * 1000003ull + k * 7919ull; Rng r{t.r.s ^ 0x5bd1e995}; memset(t.mat, 0, sizeof t.mat); memset(t.bigHp, 0, sizeof t.bigHp); t.moves = cap; t.used = 0; t.fishLeft = fish - f0; t.cut = false; t.due = -1; int nbig = 0; for (auto &p : t.g) p = P();
      for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { int i = id(x, y); char ch = mapv[y][x]; if (!okc[i] || ch == 'g') continue; P p; switch (ch) { case 'b': p.k = BOX; p.hp = 1; break; case 'B': p.k = BOX; p.hp = 2; break; case 'o': p.k = BALLOON; break; case 'f': p.k = FISH; break; case 'n': p.k = MOUSE; break; case 'w': p.k = WEB; break; case 'i': p = t.cat(); p.k = ICE; p.hp = 2; break; case 'k': p.k = KEY; break; case 'c': p.k = CHEST; break; case 'G': p.k = BIG; p.o = nbig; t.bigHp[nbig] = 12; t.bigAt[nbig++] = i; for (int d : {1, 16, 17}) t.g[i + d] = p; break; default: if (ch >= '0' && ch <= '4') { p.k = CBOX; p.c = ch - '0'; } else p = t.cat(); if (ch == 'm') t.mat[i] = 1; if (ch == 'M') t.mat[i] = 2; } t.g[i] = p; }
      if (!t.trio()) t.shuffle(); bool dead = false; while (!t.won() && t.moves > 0) { for (int z = 0; z < 20 && !t.trio(); z++) if (!t.shuffle()) { if (t.any()) break; dead = true; break; } if (dead) break; int i = bot ? dumb(t) : smart(t, r); if (i < 0) { dead = true; break; } t.tap(i); t.rest(); t.after(); }
      cout << (t.won() ? t.used : 999) << (k + 1 < runs ? ' ' : '\n'); } cout.flush(); }
}
