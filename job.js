// アルバイト「おむかえ係」の画面。ルールは jam.js。
// こたつ・小物・お客さんの猫は、3Dの形にセル画ふうの色を塗る。猫は同じ形を1回でまとめて描くので軽い。地面は1枚の絵
import * as T from './lib/three.js';
import { Game, LOT, LOOP as RULE, VIP, SIZES, GRID, TURN, spin, unspin, getJob, DIRS } from './jam.js';
import { play } from './sound.js';
export const HUE = ['#ff5fae', '#ffd02b', '#3fcf4a', '#2f86ff', '#9b55f5', '#ff8f2a', '#f0403c', '#35d5ea', '#a5643a'];
// 見せる時の輪。ルールの輪（jam.js）より曲がり角を大きくして、内側の猫どうしがぶつからないようにする
const LOOP = { ...RULE, hx: 1.25, r: 1.55, cz: -12.95, laneW: 0.42 };
const loopPoint = (u) => { // のりばを基準に、1周を同じ割合でうつす。だから角でも直線でも間隔が同じ
  const { hx, r, cz, P } = LOOP, a = 2 * hx, b = Math.PI * r, H = a + b; u = ((u - RULE.gateU) / P) * 2 * H + hx; u = ((u % (2 * H)) + 2 * H) % (2 * H); const far = u >= H, k = far ? 1 : -1; if (far) u -= H; // u=0 は下の直線の右はし
  if (u < a) return { x: k * (-hx + u), z: cz - k * r, tx: k, tz: 0 }; const t = (u - a) / r; return { x: k * (hx + Math.sin(t) * r), z: cz - k * Math.cos(t) * r, tx: k * Math.cos(t), tz: k * Math.sin(t) };
};
const zig = (l) => (l & 1 ? 0.165 : -0.165); // となりの列とは互い違いに並べる
const INK = '#4a3340', ROAD = -LOT.Z - 1.25, PARK = ROAD - 2.35, EDGE = PARK - 1.7, BIG = 1.32, REST = 0.2 - Math.PI / 2, SIDE = 5.75, LEAN = 0.2, CAT = 1.25; // CAT=お客さんの大きさ
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, ease = (t) => t * t * (3 - 2 * t), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const slotX = (s) => (s === VIP ? -4.62 : -3.3 + s * 1.32);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round((v + (B[i] - v) * t) * 255).toString(16).padStart(2, '0')).join(''); };
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (f) f(c.getContext('2d'), w, h); return c; };
const texture = (c) => { const t = new T.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t; };

// ---- 塗り。光・中間・影の3段と、つやの光を、はっきり分ける ----
const VERT = 'attribute vec3 tint;attribute float gloss;varying vec3 vC,vN,vV;varying float vG;void main(){vC=tint;vG=gloss;vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}';
const FRAG = 'varying vec3 vC,vN,vV;varying float vG;uniform float lit;void main(){vec3 n=normalize(vN),L=normalize(vec3(-.5,.78,.42));float d=dot(n,L);vec3 sh=vC*vec3(.62,.53,.74),md=vC*vec3(.86,.8,.9);vec3 c=mix(sh,md,smoothstep(.04,.09,d));c=mix(c,vC,smoothstep(.44,.49,d));c=mix(c,min(vC*1.1+.07,1.),smoothstep(.86,.9,d));float s=dot(n,normalize(L+vV));c=mix(c,vec3(1.),vG*.85*smoothstep(.976,.984,s));c=mix(c,vec3(1.),vG*.28*smoothstep(.7,.76,1.-dot(n,vV)));gl_FragColor=vec4(mix(c,vec3(1.),lit),1.);}';
const LINEV = 'uniform float w;void main(){vec4 p=modelMatrix*vec4(position,1.);vec3 n=normalize(mat3(modelMatrix)*normal);p.xyz+=n*w;gl_Position=projectionMatrix*viewMatrix*p;}';
const cel = () => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { lit: { value: 0 } } });
const line = (w = 0.045) => new T.ShaderMaterial({ vertexShader: LINEV, fragmentShader: `void main(){gl_FragColor=vec4(${rgb(INK).map((v) => v.toFixed(3)).join(',')},1.);}`, uniforms: { w: { value: w } }, side: 1 });
const paint = (map, o = {}) => new T.ShaderMaterial({ vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D m;uniform float a;void main(){vec4 c=texture2D(m,u);c.a*=a;if(c.a<.01)discard;gl_FragColor=c;}', uniforms: { m: { value: map }, a: { value: 1 } }, transparent: true, depthWrite: false, ...o });
let FINE = 2; // 形のこまかさ。軽いモードでは1
// ---- 形 ----
const round = (w, h, d, r, { n = FINE, top = 1, nose = 0 } = {}) => { // 角の丸い箱。top で上をすぼめ、nose で前を寝かせる
  const g = new T.BoxGeometry(w, h, d, n * 2, n * 2, n * 2).toNonIndexed(), p = g.attributes.position, N = g.attributes.normal, X = w / 2 - r, Y = h / 2 - r, Z = d / 2 - r;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = clamp(x, -X, X), b = clamp(y, -Y, Y), c = clamp(z, -Z, Z), u = x - a, v = y - b, t = z - c, l = Math.hypot(u, v, t) || 1; x = a + (u / l) * r; y = b + (v / l) * r; z = c + (t / l) * r; const k = (y + h / 2) / h, q = 1 + (top - 1) * k; x = x * q - (x > 0 ? nose * k : 0); z *= q; p.setXYZ(i, x, y, z); N.setXYZ(i, u / l + (x > 0 ? nose * 0.4 : 0), v / l, t / l); }
  return g;
};
const ball = (r, sx = 1, sy = 1, sz = 1, d = 2) => new T.IcosahedronGeometry(r, r > 0.3 ? d : Math.min(d, FINE)).scale(sx, sy, sz), cone = (r, h, n = 12) => new T.ConeGeometry(r, h, n), tube = (r, h, n = 16) => new T.CylinderGeometry(r, r, h, n);
const fuse = (parts) => { // [形, 色, x, y, z, つや]
  const P = [], N = [], C = [], G = []; for (const [g0, col, x = 0, y = 0, z = 0, gloss = 0] of parts) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal, c = rgb(col); for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(...c); G.push(gloss); } }
  const g = new T.BufferGeometry(); for (const [k, a, s] of [['position', P, 3], ['normal', N, 3], ['tint', C, 3], ['gloss', G, 1]]) g.setAttribute(k, new T.Float32BufferAttribute(a, s)); return g;
};
// 輪郭線用。同じ点の面の向きを平均して、線がとぎれないようにする
const smooth = (g) => { const p = g.attributes.position, n = g.attributes.normal, m = new Map(), K = (i) => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`; for (let i = 0; i < p.count; i++) { const k = K(i), v = m.get(k) || [0, 0, 0]; v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i); m.set(k, v); } for (let i = 0; i < p.count; i++) { const v = m.get(K(i)), l = Math.hypot(...v) || 1; n.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); } return g; };
// ---- こたつ。+x が前。着いたら前のふとんが持ち上がり、中のあたたかい床が見える。S・M・L は長さちがい ----
const W = 0.8, skirt = (len, wid, rows, n = FINE > 1 ? 56 : 36) => { // ふとん。角の丸い四角を積んで、すそへ広げる。すそは波うつ
  const P = [], I = [], per = 2 * (len + wid), waves = Math.round(per / 0.36);
  for (const [y, out, wave] of rows) { const X = len / 2 + out, Z = wid / 2 + out, r = Math.min(0.2, Z * 0.6); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.pow(Math.abs(c) ** 4.5 + Math.abs(s) ** 4.5, 1 / 4.5); let x = c * k * X, z = s * k * Z; const m = 1 + (wave * Math.cos((i / n) * Math.PI * 2 * waves)) / Math.hypot(x, z); void r; P.push(x * m, y, z * m); } }
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + ((i + 1) % n), c = a + n, d = b + n; I.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
};
const carShape = (size, col) => {
  const len = SIZES[size].len * GRID.cell - 0.08, h = len / 2, hi = mix(col, '#ffffff', 0.3), pale = mix(col, '#fffaf0', 0.78), lo = mix(col, '#3a1f48', 0.26), wood = '#c9995f', board = '#efd9ae', grain = '#dfc18c', P = [], Q = [], add = (...a) => P.push(a), big = (...a) => { P.push(a); Q.push(a); }, L = len - 0.36, D = W - 0.3, roof = 0.6;
  // 上から：天板の下 → ふくらんだ肩 → すそ。すその近くに白い帯
  const R = [[0.525, -0.1, 0], [0.54, 0.0, 0.002], [0.505, 0.055, 0.006], [0.41, 0.09, 0.013], [0.24, 0.12, 0.022], [0.19, 0.13, 0.026], [0.1, 0.152, 0.032], [0.02, 0.17, 0.036]];
  Q.push([skirt(L, D, R), col]); add(skirt(L, D, R.slice(0, 5)), col, 0, 0, 0, 0.4); add(skirt(L, D, R.slice(4, 6)), lo); add(skirt(L, D, R.slice(5, 7)), pale); add(skirt(L, D, R.slice(6)), col);
  // ふとんの水玉もよう
  const n = size === 'S' ? 3 : size === 'M' ? 4 : 5; for (const k of [-1, 1]) for (let i = 0; i < n; i++) add(ball(0.043, 1, 1, 0.35, 1), pale, (i - (n - 1) / 2) * (L / n), 0.3 + (i % 2) * 0.1, k * (D / 2 + 0.112 - (i % 2) * 0.02)); for (const z of [-0.2, 0, 0.2]) add(ball(0.043, 0.35, 1, 1, 1), pale, -L / 2 - (z ? 0.112 : 0.092), z ? 0.3 : 0.4, z * 0.8);
  // 天板。どの色のこたつも、ベージュの木
  big(round(L + 0.05, 0.075, D + 0.05, 0.036), wood, 0, 0.565, 0, 0.5); add(new T.BoxGeometry(L - 0.02, 0.03, D - 0.02), board, 0, 0.592, 0, 0); for (const [z, x, l] of [[-0.17, 0.04, 0.8], [-0.06, -0.08, 0.7], [0.07, 0.06, 0.86], [0.18, -0.03, 0.66]]) add(new T.BoxGeometry(L * l, 0.004, 0.012), grain, x, 0.608, z); // 木目
  // みかん。大きいこたつは、かごに山もり。後ろの方に置いて、矢印をじゃましない
  const mikan = (x, y, z, r = 0.068) => { big(ball(r, 1, 0.82, 1, 1), '#ff9d1f', x, y + r * 0.8, z, 0.8); add(ball(r * 0.34, 1.2, 0.4, 0.8, 0), '#3fa047', x + r * 0.1, y + r * 1.6, z); };
  if (size === 'S') mikan(-L / 2 + 0.07, 0.6, -D / 2 + 0.07, 0.062); else { const x = -L / 2 + 0.16; big(tube(0.15, 0.06, 14), '#b9733a', x, 0.635, 0, 0.2); add(tube(0.158, 0.02, 14), '#e2ae6c', x, 0.665, 0); mikan(x - 0.06, 0.65, -0.055); mikan(x + 0.065, 0.65, -0.03); mikan(x - 0.01, 0.65, 0.07); mikan(x, 0.73, 0, 0.062); }
  return { g: fuse(P), o: smooth(fuse(Q)), roof, len, arrow: size === 'S' ? [0.8, 0.44, 0.04] : size === 'M' ? [0.9, 0.48, 0.17] : [1.15, 0.52, 0.17] };
};
// 天板の矢印（こたつの色＋白い縁）と「？」
const mark = (hidden, hue = '#ffffff') => texture(canvas(256, 128, (g) => { g.lineJoin = g.lineCap = 'round'; if (hidden) { g.font = '900 118px "Zen Maru Gothic",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#2b2233'; g.strokeText('?', 128, 68); g.fillStyle = '#fff'; g.fillText('?', 128, 68); return; } const p = () => { g.beginPath(); g.moveTo(28, 46); g.lineTo(138, 46); g.lineTo(138, 14); g.lineTo(232, 64); g.lineTo(138, 114); g.lineTo(138, 82); g.lineTo(28, 82); g.closePath(); }; p(); g.lineWidth = 22; g.strokeStyle = INK; g.stroke(); g.lineWidth = 12; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = hue; g.fill(); }));

// ---- お客さんの猫。2本足で歩く3Dの形を1つだけ作り、場所・向き・毛色・足の動きを1匹ずつ渡して、まとめて描く ----
// kind: 0=決まった色 1=毛色 2=うすい毛色 3=こい毛色 / part: 0体 1,2足 3,4手 5頭 6しっぽ。+z が前
const catShape = () => {
  const P = [], Q = [], WH = '#ffffff', add = (g, kind, part, x, y, z, col = WH, gloss = 0) => P.push([g, col, x, y, z, gloss, kind, part]), big = (...a) => { add(...a); Q.push(P.at(-1)); };
  big(ball(0.15, 1, 1.12, 0.86), 1, 0, 0, 0.225, 0); add(ball(0.115, 1, 1.05, 0.6, 1), 2, 0, 0, 0.21, 0.066);
  for (const k of [-1, 1]) {
    const L = k < 0 ? 1 : 2, A = k < 0 ? 3 : 4; big(ball(0.062, 0.95, 1.25, 1.2, 1), 2, L, k * 0.07, 0.07, 0.012); big(ball(0.05, 0.9, 1.65, 0.95, 1), 1, A, k * 0.142, 0.235, 0.03);
    big(cone(0.078, 0.15, 7).scale(1, 1, 0.62).rotateZ(-k * 0.3), 1, 5, k * 0.118, 0.625, -0.005); add(cone(0.046, 0.1, 5).scale(1, 1, 0.4).rotateZ(-k * 0.3), 0, 5, k * 0.114, 0.612, 0.034, '#ffb9c8');
    const face = (g, x, y, z) => g.rotateX(-y * 1.6).rotateY(x * 4.4).translate(x, 0.475 + y, z); // 顔の丸みにそわせる
    add(face(new T.CircleGeometry(0.036, 12).scale(0.86, 1.12, 1), k * 0.083, -0.008, 0.168), 0, 5, 0, 0, 0, '#3a2830'); add(face(new T.CircleGeometry(0.0135, 8), k * 0.083 + 0.01, 0.008, 0.173), 0, 5, 0, 0, 0, WH); add(face(new T.CircleGeometry(0.03, 9).scale(1.2, 0.7, 1), k * 0.132, -0.058, 0.139), 0, 5, 0, 0, 0, '#ff9fb4');
  }
  big(ball(0.195, 1.02, 0.87, 0.88), 1, 5, 0, 0.475, 0); add(ball(0.135, 1.12, 0.68, 0.8, 2), 2, 5, 0, 0.42, 0.07); add(new T.CircleGeometry(0.017, 6).scale(1.25, 0.8, 1), 0, 5, 0, 0.44, 0.181, '#e8687e');
  add(new T.BoxGeometry(0.014, 0.026, 0.004), 0, 5, 0, 0.422, 0.179, '#5a3a40'); for (const k of [-1, 0, 1]) add(ball(0.03, 0.55, 0.5, 1.9, 0), 3, 5, k * 0.052, 0.628 - Math.abs(k) * 0.012, 0.045); // 口とおでこのしま
  [[0.13, -0.155, 0.05], [0.2, -0.205, 0.047], [0.285, -0.205, 0.043]].forEach(([y, z, r], i) => big(ball(r, 1, 1.15, 1, 1), i === 2 ? 2 : 1, 6, 0, y, z));
  const extra = (g, L) => { const K = [], R = []; for (const [q, , , , , , kind, part] of L) { const n = q.index ? q.index.count : q.attributes.position.count; for (let i = 0; i < n; i++) K.push(kind), R.push(part); } g.setAttribute('kind', new T.Float32BufferAttribute(K, 1)); g.setAttribute('part', new T.Float32BufferAttribute(R, 1)); return g; };
  return { g: extra(fuse(P), P), o: extra(smooth(fuse(Q)), Q) };
};
const POSE = `attribute float kind,part;attribute vec4 at,act;attribute vec3 hue;attribute float roll;
vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
vec3 turn(vec3 p,float o){float s=sin(act.x)*act.y;vec3 v;
if(part>5.5){v=vec3(0.,.12,-.13)*o;p=ry(p-v,sin(act.x*.5)*.45)+v;}
else if(part>4.5){v=vec3(0.,.37,0.)*o;p=ry(rx(rz(p-v,s*.07),-.5),act.z)+v;}
else if(part>2.5){float k=part>3.5?1.:-1.;v=vec3(k*.12,.31,.01)*o;p=rz(rx(p-v,k*s*.95),k*.3)+v;}
else if(part>.5){float k=part>1.5?1.:-1.;v=vec3(0.,.17,0.)*o;p=rx(p-v,-k*s*.85)+v;}
v=vec3(0.,.3,0.)*o;p=rz(p-v,roll+s*.05)+v;return ry(p,at.w);}
vec3 stand(vec3 p){return turn(p,1.)*act.w+at.xyz+vec3(0.,abs(cos(act.x))*.035*act.y,0.);}`;
const CATV = POSE + 'attribute vec3 tint;attribute float gloss;varying vec3 vC,vN,vV;varying float vG;void main(){vC=kind<.5?tint:kind<1.5?hue:kind<2.5?mix(hue,vec3(1.),.74):mix(hue,vec3(.29,.12,.24),.34);vG=gloss;vec3 w=stand(position);vN=normalize(turn(normal,0.));vV=normalize(cameraPosition-w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}';
const CATL = POSE + 'uniform float w;void main(){vec3 p=stand(position)+normalize(turn(normal,0.))*w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}';
const CW = 160, CH = 144, COLS = 3, SMOKE = 18; // けむり・星・影の絵
const atlas = () => canvas(CW * COLS, CH, (g) => {
  const at = (i, f) => { g.save(); g.beginPath(); g.rect((i % COLS) * CW, Math.floor(i / COLS) * CH, CW, CH); g.clip(); g.translate((i % COLS) * CW, Math.floor(i / COLS) * CH); f(); g.restore(); };
  at(0, () => { g.translate(16, -10); g.fillStyle = '#fff'; g.strokeStyle = '#b9a9c6'; g.lineWidth = 5; for (const p of [1, 0]) for (const [x, y, r] of [[44, 92, 26], [82, 96, 24], [64, 70, 28]]) { g.beginPath(); g.arc(x, y, r, 0, 7); p ? g.stroke() : g.fill(); } }); // けむり
  at(1, () => { g.translate(80, 72); g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.6283 - 1.571, r = i % 2 ? 24 : 54; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#c77a1e'; g.stroke(); g.fillStyle = '#ffe14f'; g.fill(); g.fillStyle = '#fffbd6'; g.beginPath(); g.ellipse(-12, -12, 9, 6, -0.6, 0, 7); g.fill(); }); // 星
  at(2, () => { g.fillStyle = 'rgba(70,45,90,.34)'; g.beginPath(); g.ellipse(80, 72, 76, 68, 0, 0, 7); g.fill(); }); // 影
});

// ---- 地面の絵（駅前広場） ----
const GX = 18, GZ0 = -27, GZ1 = 12; let PX = 72;
const loopPath = (g, out) => { const { hx, r, cz } = LOOP, R = r + out; g.beginPath(); g.moveTo(-hx, cz - R); g.lineTo(hx, cz - R); g.arc(hx, cz, R, -Math.PI / 2, Math.PI / 2); g.lineTo(-hx, cz + R); g.arc(-hx, cz, R, Math.PI / 2, Math.PI * 1.5); g.closePath(); };
// 行列の道。輪の入口から外へ出て、画面の両はしを上へのぼる
const LANE = [-1, 1].map((k) => { const P = [], e = loopPoint(LOOP.entry[k < 0 ? 0 : 1]), a = [e.x, e.z], b = [k * 4.55, LOOP.cz - 0.35], c = [k * 4.6, LOOP.cz - 3.2], d = [k * 4.35, -30]; for (let i = 0; i <= 24; i++) { const t = i / 24, u = 1 - t; P.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]); } for (let i = 1; i <= 20; i++) P.push([c[0] + ((d[0] - c[0]) * i) / 20, c[1] + ((d[1] - c[1]) * i) / 20]); const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, L }; });
const lanePoint = (s, d) => { const { P, L } = LANE[s]; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const u = (d - L[i - 1]) / (L[i] - L[i - 1]), a = P[i - 1], b = P[i], l = L[i] - L[i - 1]; return { x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, nx: -(b[1] - a[1]) / l, nz: (b[0] - a[0]) / l, fx: (a[0] - b[0]) / l, fz: (a[1] - b[1]) / l }; };
const ground = () => canvas(GX * PX, (GZ1 - GZ0) * PX, (g) => {
  g.scale(PX, PX); g.translate(GX / 2, -GZ0); g.lineJoin = g.lineCap = 'round'; let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  g.fillStyle = '#f7e3c6'; g.fillRect(-9, GZ0, 18, 39); for (let z = GZ0; z < ROAD; z++) for (let x = -9; x < 9; x++) { const v = R(); g.fillStyle = (x + z) & 1 ? '#f3dab8' : v > 0.8 ? '#fbeed6' : '#f8e6cb'; g.beginPath(); g.roundRect(x + 0.03, z + 0.03, 0.94, 0.94, 0.1); g.fill(); g.strokeStyle = 'rgba(196,146,104,.32)'; g.lineWidth = 0.035; g.beginPath(); g.moveTo(x + 0.08, z + 0.97); g.lineTo(x + 0.97, z + 0.97); g.lineTo(x + 0.97, z + 0.08); g.stroke(); }
  // 道路と駐車場
  const road = () => { g.beginPath(); g.moveTo(-9, ROAD + 0.1); g.bezierCurveTo(-7, ROAD + 0.1, -6.6, EDGE, -5.2, EDGE); g.lineTo(5.2, EDGE); g.bezierCurveTo(6.6, EDGE, 7, ROAD + 0.1, 9, ROAD + 0.1); g.lineTo(9, GZ1); g.lineTo(-9, GZ1); g.closePath(); }; road(); g.strokeStyle = INK; g.lineWidth = 0.42; g.stroke(); g.strokeStyle = '#fffaf3'; g.lineWidth = 0.3; g.stroke(); road(); g.fillStyle = '#b98a62'; g.fill(); g.save(); g.clip(); for (let z = EDGE, i = 0; z < ROAD + 1.4; z += 0.46, i++) { g.fillStyle = ['#bd8f67', '#b48459', '#c2966e'][i % 3]; g.fillRect(-9, z, 18, 0.46); g.fillStyle = 'rgba(94,54,36,.34)'; g.fillRect(-9, z + 0.42, 18, 0.045); for (let x = -9 + ((i * 1.7) % 3); x < 9; x += 3) g.fillRect(x, z, 0.045, 0.46); } g.fillStyle = 'rgba(80,40,50,.22)'; g.fillRect(-9, EDGE, 18, 0.32);
  for (let i = 0; i < 150; i++) { g.fillStyle = R() > 0.5 ? 'rgba(255,236,206,.14)' : 'rgba(94,54,36,.12)'; g.fillRect(-9 + R() * 18, EDGE + 0.1 + R() * 4, 0.3 + R() * 0.8, 0.03); }
  // たたみ。2:1 のたたみを交互にしき、こい緑のへりをつける
  g.fillStyle = '#e3e2b0'; g.strokeStyle = '#fffaf3'; g.lineWidth = 0.13; g.beginPath(); g.roundRect(-8.9, -LOT.Z - 0.5, 17.8, 20, 0.6); g.fill(); g.stroke(); g.save(); g.clip(); g.rotate(TURN);
  for (let j = -8; j < 8; j++) for (let i = -5; i < 5; i++) { const x = i * 3.4 + (j & 1 ? 1.7 : 0), z = j * 1.7; g.fillStyle = (i + j) & 1 ? '#e6e5b8' : '#dcdca6'; g.fillRect(x, z, 3.4, 1.7); g.strokeStyle = 'rgba(150,152,84,.2)'; g.lineWidth = 0.03; for (let q = 0.12; q < 1.7; q += 0.12) { g.beginPath(); g.moveTo(x, z + q); g.lineTo(x + 3.4, z + q); g.stroke(); } g.fillStyle = '#b9c48e'; g.fillRect(x, z, 3.4, 0.07); g.fillRect(x, z + 1.63, 3.4, 0.07); g.fillStyle = 'rgba(80,90,50,.35)'; g.fillRect(x, z, 0.03, 1.7); } g.restore(); g.restore();
  // 肉球もよう
  for (const [x, z, s] of [[-2.6, -19, 1.1], [2.2, -17.4, 0.8], [0.3, -21, 1.3], [-0.6, -16.3, 0.6]]) { g.fillStyle = 'rgba(255,158,146,.4)'; g.beginPath(); g.ellipse(x, z + 0.25 * s, 0.42 * s, 0.34 * s, 0, 0, 7); for (const [a, b] of [[-0.46, -0.12], [-0.17, -0.38], [0.17, -0.38], [0.46, -0.12]]) { g.moveTo(x + a * s, z + b * s); g.ellipse(x + a * s, z + b * s, 0.14 * s, 0.19 * s, 0, 0, 7); } g.fill(); }
  // 行列の道と輪
  const lanes = (w, c) => { g.strokeStyle = c; g.lineWidth = w; for (const { P } of LANE) { g.beginPath(); P.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](x, z)); g.stroke(); } loopPath(g, 0); g.stroke(); }; g.save(); g.translate(0.1, 0.16); lanes(2.55, 'rgba(120,70,90,.28)'); g.restore(); lanes(2.46, INK); lanes(2.32, '#fffaf3'); lanes(2.04, '#e79a86'); lanes(1.92, '#ffc9a8');
  loopPath(g, -0.98); g.fillStyle = '#8ed06f'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.2; g.stroke(); g.strokeStyle = '#fffaf3'; g.lineWidth = 0.13; g.stroke(); g.save(); g.clip(); g.fillStyle = '#76bd5f'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(-3 + R() * 6, LOOP.cz - 0.6 + R() * 1.2, 0.16, 0.05, 0, 0, 7); g.fill(); } g.restore();
  // のりば
  g.fillStyle = '#ff8fa6'; g.strokeStyle = INK; g.lineWidth = 0.07; g.beginPath(); g.roundRect(-1.35, LOOP.cz + LOOP.r + 0.72, 2.7, 0.62, 0.16); g.fill(); g.stroke(); g.fillStyle = '#fffaf3'; g.font = '900 0.42px "Zen Maru Gothic",sans-serif'; g.save(); g.scale(0.01, 0.01); g.font = '900 42px "Zen Maru Gothic",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('こ た つ', 0, (LOOP.cz + LOOP.r + 1.05) * 100); g.restore();
});
const sideMark = { slot: (g) => { g.fillStyle = '#7d779c'; g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.roundRect(24, 14, 40, 60, 10); g.fill(); g.stroke(); g.strokeStyle = '#8df07a'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(44, 30); g.lineTo(44, 58); g.moveTo(30, 44); g.lineTo(58, 44); g.stroke(); },
  lift: (g) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(44, 6); g.lineTo(44, 26); g.moveTo(44, 26); g.lineTo(20, 44); g.moveTo(44, 26); g.lineTo(68, 44); g.stroke(); g.fillStyle = '#ff6fae'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(20, 48); g.lineTo(68, 48); g.quadraticCurveTo(72, 62, 80, 76); g.quadraticCurveTo(68, 82, 56, 76); g.quadraticCurveTo(44, 82, 32, 76); g.quadraticCurveTo(20, 82, 8, 76); g.quadraticCurveTo(16, 62, 20, 48); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e0a665'; g.beginPath(); g.roundRect(14, 40, 60, 11, 4); g.fill(); g.stroke(); },
  mix: (g) => { g.lineCap = g.lineJoin = 'round'; for (const [c, a] of [['#ffd02b', 0], ['#4fe0f0', Math.PI]]) { g.save(); g.translate(44, 44); g.rotate(a); for (const [w, s] of [[15, INK], [9, c]]) { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 25, -2.7, -0.4); g.stroke(); } g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.moveTo(34, 2); g.lineTo(11, -7); g.lineTo(31, -24); g.closePath(); g.fill(); g.stroke(); g.restore(); } } };
export const jobIcon = (k) => canvas(88, 88, sideMark[k]);

export class Job {
  // on: { coin(x,y), win(rank,cars), lose(left), tip(text), hud(), used(k), more() }
  constructor(cv, on, lite = 0) {
    this.lite = lite; FINE = lite ? 1 : 2; PX = lite > 1 ? 48 : lite ? 64 : 96;
    this.cv = cv; this.on = on; const r = (this.r = new T.WebGLRenderer({ canvas: cv, antialias: lite < 2, powerPreference: 'high-performance' })); r.setClearColor(0xf7e3c6, 1);
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(22, 1, 4, 120); this.cel = cel(); this.ink = line(0.034); this.thin = line(0.035); this.shapes = {}; this.time = 0; this.g = null;
    const G = texture(ground()); G.anisotropy = 4; const fl = new T.Mesh(new T.PlaneGeometry(GX, GZ1 - GZ0).rotateX(-Math.PI / 2), paint(G, { transparent: false, depthWrite: true })); fl.position.z = (GZ0 + GZ1) / 2; fl.renderOrder = -9; this.scene.add(fl);
    document.fonts?.load('900 42px "Zen Maru Gothic"').then(() => { G.image = ground(); G.needsUpdate = true; }).catch(() => 0);
    this.props(); this.arrow = HUE.map((c) => paint(mark(false, c))); this.what = paint(mark(true)); this.sheet = texture(atlas()); this.crowd(420); this.cats(420); this.world = new T.Group(); this.scene.add(this.world);
    const sh = canvas(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 30, 64, 64, 62); q.addColorStop(0, 'rgba(58,36,84,.5)'); q.addColorStop(0.75, 'rgba(58,36,84,.42)'); q.addColorStop(1, 'rgba(58,36,84,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }); this.shadow = paint(texture(sh)); this.sq = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); this.press(e.clientX, e.clientY); }); addEventListener('resize', () => this.fit()); new ResizeObserver(() => this.fit()).observe(cv);
  }
  model(parts, x, z, w) { const g = Array.isArray(parts) ? fuse(parts) : parts, G = new T.Group(); G.add(new T.Mesh(g, this.cel), new T.Mesh(g, w || this.thin)); G.position.set(x, 0, z); this.scene.add(G); return G; }
  props() {
    const cz = LOOP.cz, leaf = (x, z, s) => [[tube(0.09 * s, 0.4 * s), '#a5643a', x, 0.2 * s, z], [ball(0.42 * s, 1, 0.92, 1), '#5fbf58', x, 0.68 * s, z, 0.2], [ball(0.3 * s, 1, 0.9, 1), '#7ed46a', x - 0.12 * s, 0.98 * s, z, 0.3]];
    // 輪の中：猫の噴水と木
    this.model([[tube(0.5, 0.2, 24), '#f4e6ee', 0, 0.1, cz, 0.3], [tube(0.41, 0.22, 24), '#66cdf0', 0, 0.11, cz, 0.8], [tube(0.13, 0.5), '#f4e6ee', 0, 0.3, cz], [ball(0.25, 1.1, 0.95, 1), '#ffd45c', 0, 0.74, cz, 1], ...[-1, 1].map((k) => [cone(0.1, 0.22), '#ffd45c', k * 0.15, 0.99, cz, 0.6]), ...leaf(-1.45, cz + 0.02, 0.92), ...leaf(1.45, cz + 0.02, 0.92)], 0, 0);
    // 街灯と植木
    for (const k of [-1, 1]) { const x = k * 5.35, z = PARK - 2.35; this.model([[tube(0.34, 0.34), '#f4e6ee', 0, 0.17, 0, 0.3], [ball(0.38, 1, 0.95, 1), '#5fbf58', 0, 0.58, 0, 0.2], [ball(0.25, 1, 0.9, 1), '#86da70', -0.08, 0.82, 0.05, 0.3], ...[[0.2, 0.62, 0.3, '#ff8fb0'], [-0.24, 0.55, 0.27, '#ffe066'], [0.02, 0.78, 0.33, '#ffffff']].map(([a, b, c, h]) => [ball(0.065, 1, 1, 1, 1), h, a, b, c])], x, z); }
  }
  // けむり・星・影。絵の板を1つの形にまとめて、奥から描く
  crowd(max) {
    const g = new T.BufferGeometry(); this.cp = new Float32Array(max * 18); this.cu = new Float32Array(max * 12); g.setAttribute('position', new T.Float32BufferAttribute(this.cp, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.cu, 2)); this.cp = g.attributes.position.array; this.cu = g.attributes.uv.array; this.cg = g; this.cmax = max; this.mob = new T.Mesh(g, paint(this.sheet)); this.mob.frustumCulled = false; this.mob.renderOrder = 5; this.scene.add(this.mob); this.list = []; this.bits = [];
  }
  // 猫の群れ。1匹ずつの値は D に入れて、形は使いまわす
  cats(max) {
    const S = catShape(), D = (this.D = { max, n: 0 }), one = {}; for (const [k, n] of [['at', 4], ['act', 4], ['hue', 3], ['roll', 1]]) { const a = (one[k] = new T.Float32BufferAttribute(new Float32Array(max * n), n)); a.isInstancedBufferAttribute = true; a.meshPerAttribute = 1; D[k] = a; }
    D.G = [S.g, S.o].map((g) => { g.isInstancedBufferGeometry = true; g.instanceCount = 0; for (const k in one) g.setAttribute(k, one[k]); return g; }); this.tone = HUE.map(rgb);
    const add = (g, m) => { const o = new T.Mesh(g, m); o.frustumCulled = false; this.scene.add(o); }; add(S.g, new T.ShaderMaterial({ vertexShader: CATV, fragmentShader: FRAG, uniforms: { lit: { value: 0 } } })); add(S.o, new T.ShaderMaterial({ vertexShader: CATL, fragmentShader: this.ink.fragmentShader, uniforms: { w: { value: 0.017 } }, side: 1 }));
  }
  // c=色 yaw=体の向き walk=足ぶみの大きさ。顔は少しだけこちらへ向ける
  cat(c, x, y, z, yaw, step, walk, s = CAT, roll = 0) {
    const D = this.D, i = D.n; if (i >= D.max || z < this.far) return; D.n++; const r = Math.atan2(Math.sin(-yaw), Math.cos(-yaw)), q = Math.abs(r), look = Math.sign(r) * Math.min(q, 1.05) * clamp((3 - q) / 0.9); D.at.array.set([x, y, z, yaw], i * 4); D.act.array.set([step, walk, look, s], i * 4); D.hue.array.set(this.tone[c], i * 3); D.roll.array[i] = roll;
  }
  put(i, x, y, z, s = 1, sx = 1, a = 0) { this.list.push([i, x, y, z, s, sx, a]); }
  flush() {
    const L = this.list, P = this.cp, U = this.cu, c = this.cam, sn = Math.sin(this.pitch), cs = Math.cos(this.pitch); L.sort((a, b) => (a[0] === 20) - (b[0] === 20) && (a[0] === 20 ? -1 : 1) || a[3] - b[3]); const n = Math.min(L.length, this.cmax); void c;
    for (let i = 0; i < n; i++) { const [k, x, y, z, s, q, rot] = L[i], flat = k === 20, w = (flat ? 0.33 : 0.54) * s * q, h = (flat ? 0.33 : 0.97) * s, uy = flat ? 0 : cs, uz = flat ? 1 : -sn, C = Math.cos(rot), S = Math.sin(rot), V = (a, b, o) => { const A = a * C - (b - h / 2) * S * (flat ? 0 : 1), B = flat ? b - h / 2 : (a * S + (b - h / 2) * C) + h / 2; P[o] = x + A; P[o + 1] = y + B * uy + (flat ? 0.02 : 0); P[o + 2] = z + (flat ? -B * 1.4 : B * uz); }, u0 = (k - SMOKE) / COLS + 0.002, u1 = u0 + 1 / COLS - 0.004, v1 = 1 - 0.002, v0 = 0.002, o = i * 18, e = i * 12; V(-w, 0, o); V(w, 0, o + 3); V(w, h, o + 6); V(-w, 0, o + 9); V(w, h, o + 12); V(-w, h, o + 15); U.set([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], e); }
    this.cg.setDrawRange(0, n * 6); this.cg.attributes.position.needsUpdate = this.cg.attributes.uv.needsUpdate = true; this.list = []; const D = this.D; for (const g of D.G) g.instanceCount = D.n; for (const k of ['at', 'act', 'hue', 'roll']) D[k].needsUpdate = true; D.n = 0;
  }
  fit() {
    const b = this.cv.getBoundingClientRect(); if (!b.width || !b.height) return; this.r.setPixelRatio(Math.min([2.5, 1.7, 1.5][this.lite], devicePixelRatio || 1)); this.r.setSize(b.width, b.height, false); const c = this.cam; c.aspect = b.width / b.height; this.pitch = 0.98;
    // 下はボタンの上に駐車場の手前のはし、横は駐車場の幅。はみ出す分は行列の奥が見える
    const t = Math.tan((c.fov * Math.PI) / 360), low = LOT.Z + 0.35, high = -16.4, pad = (b.height < 600 ? 70 : 98) / b.height; let d = 5.75 / (t * c.aspect), z = 0; const set = () => { c.position.set(0, Math.sin(this.pitch) * d, z + Math.cos(this.pitch) * d); c.lookAt(0, 0, z); c.updateProjectionMatrix(); c.updateMatrixWorld(); }, Y = (w) => (1 - new T.Vector3(0, 0, w).project(c).y) / 2;
    for (let k = 0; k < 6; k++) { for (let i = 0; i < 12; i++) { set(); z += (Y(low) - (1 - pad)) * d * 0.42; } set(); if (Y(high) < (b.height < 600 ? 40 : 62) / b.height) d *= 1.05; else break; }
    this.far = -12; while (this.far > -29 && Y(this.far) > -0.02) this.far -= 0.5; // これより奥の猫は見えないので描かない
  }
  level(n) { this.lite = n; this.fit(); }
  start(n) {
    this.n = n; this.stage = getJob(n); this.g = new Game(this.stage); this.done = false; this.tool = null; this.fast = 1; this.fly = []; this.bits = []; this.shift = [0, 0]; this.join = {}; this.dl = this.was = null; this.world.clear(); this.idle = 0; this.v = this.g.vehicles.map((v) => this.car(v)); this.pads = Array.from({ length: 8 }, (_, s) => this.pad(s)); this.fit(); this.on.hud();
  }
  shape(size, hue) { return (this.shapes[size + hue] ??= carShape(size, hue < 0 ? '#4b4458' : HUE[hue])); }
  car(v) {
    const G = new T.Group(), body = new T.Group(), s = this.shape(v.size, v.hidden ? -1 : v.color), [x, z] = spin(v.x, v.z), shell = new T.Mesh(s.g, this.cel), hull = new T.Mesh(s.o, this.ink), top = new T.Mesh(this.sq, v.hidden ? this.what : this.arrow[v.color]), sh = new T.Mesh(this.sq, this.shadow); this.world.add(G); G.add(sh, body); body.add(shell, hull, top);
    sh.scale.set(v.len * 1.28, 1, 1.28); sh.position.set(0, 0.03, 0); sh.renderOrder = -2; top.scale.set(s.arrow[0], 1, s.arrow[1]); top.position.set(s.arrow[2], s.roof + 0.03, 0); top.renderOrder = 2; G.position.set(x, 0, z); G.rotation.y = -v.ang - TURN; const o = { v, G, body, shell, hull, top, sh, x, z, yaw: -v.ang - TURN, bump: 0, pop: 0, shake: 0 }; if (v.hidden) { top.rotation.y = -o.yaw; top.scale.set(1.3, 1, 0.65); } return o;
  }
  // こたつの中。ふとんが持ち上がった時に見える、あたたかい床
  warm(o) { const l = o.v.len; o.in = new T.Mesh((this.shapes['in' + o.v.size] ??= fuse([[round(l - 0.06, 0.03, W - 0.04, 0.014, { n: 1 }), '#ff9a3f', 0, 0.02, 0], [ball(1, l * 0.44, 0.012, W * 0.42, 2), '#ffc65a', 0.02, 0.034, 0], [ball(1, l * 0.32, 0.012, W * 0.29, 2), '#ffeaa6', 0.04, 0.044, 0]])), this.cel); o.G.add(o.in); }
  dye(o) { const s = this.shape(o.v.size, o.v.color); o.shell.geometry = s.g; o.hull.geometry = s.o; o.top.scale.set(s.arrow[0], 1, s.arrow[1]); o.top.material = this.arrow[o.v.color]; o.top.rotation.y = 0; o.v.hidden = false; o.pop = 1; }
  pad(s) {
    const c = canvas(256, 512), t = texture(c), m = new T.Mesh(this.sq, paint(t)); m.scale.set(1.24, 1, 3.05); m.position.set(slotX(s), 0.035, PARK); m.rotation.y = LEAN; m.renderOrder = -3; const lc = canvas(160, 80), lt = texture(lc), label = new T.Mesh(new T.PlaneGeometry(1.12, 0.56), paint(lt, { depthTest: false })); label.renderOrder = 9; label.visible = false; this.world.add(m, label); return { s, c, t, lc, lt, m, label, sig: '', num: '' };
  }
  drawPad(p) {
    const g = this.g, vip = p.s === VIP, open = vip || p.s < g.open, sig = (open ? 'o' : 'x') + vip; if (sig !== p.sig) { p.sig = sig; const c = p.c.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 128, 256); c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.roundRect(10, 10, 108, 236, 26); c.fillStyle = vip ? '#d9a514' : open ? '#7b5163' : 'rgba(92,54,48,.3)'; c.fill(); c.lineWidth = 9; c.setLineDash(open ? [] : [22, 18]); c.strokeStyle = vip ? '#ffe45e' : open ? '#fffaf3' : '#6d4438'; c.stroke(); c.setLineDash([]); if (vip) { c.fillStyle = '#fff3b0'; c.font = '900 44px "Zen Maru Gothic",sans-serif'; c.textAlign = 'center'; c.fillText('特', 64, 116); c.fillText('別', 64, 166); } if (!open) for (const [w, k] of [[30, '#3c5a34'], [18, '#86ee6c']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(64, 98); c.lineTo(64, 158); c.moveTo(34, 128); c.lineTo(94, 128); c.stroke(); } p.t.needsUpdate = true; }
    const id = g.slots[p.s], v = id >= 0 ? g.vehicles[id] : null, num = v && v.state === 'parked' ? `${Math.max(0, v.cap - v.count - v.incoming)}` : ''; p.label.visible = !!num && num !== '0'; if (num && num !== p.num + '' ) { p.num = num; const c = p.lc.getContext('2d'); c.clearRect(0, 0, 160, 80); c.fillStyle = '#fffaf3'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.roundRect(26, 8, 108, 62, 30); c.fill(); c.stroke(); c.fillStyle = INK; c.font = '400 46px "Mochiy Pop One","Zen Maru Gothic",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(num, 80, 42); p.lt.needsUpdate = true; } if (p.label.visible) { p.label.position.set(slotX(p.s) - 0.06, 1.3, PARK - 0.25); p.label.quaternion.copy(this.cam.quaternion); }
  }
  screen(x, y, z) { const v = new T.Vector3(x, y, z).project(this.cam), b = this.cv.getBoundingClientRect(); return [b.left + ((v.x + 1) / 2) * b.width, b.top + ((1 - v.y) / 2) * b.height]; }
  press(cx, cy) {
    if (!this.g || this.done || this.lock) return; const b = this.cv.getBoundingClientRect(), rc = (this.rc ??= new T.Raycaster()); rc.setFromCamera(new T.Vector2(((cx - b.left) / b.width) * 2 - 1, -((cy - b.top) / b.height) * 2 + 1), this.cam); const P = (h) => { const o = rc.ray.origin, d = rc.ray.direction, t = (h - o.y) / d.y; return [o.x + d.x * t, o.z + d.z * t]; };
    const [x, z] = P(0.5); if (z < ROAD + 0.5) { const [px, pz] = P(0); if (Math.abs(pz - PARK) < 1.6 && this.g.open < 7 && px > slotX(this.g.open) - 0.66) this.on.more(); return; }
    const v = this.g.vehicleAt(...unspin(x, z)); if (v) this.tap(v.id);
  }
  tap(id) {
    this.idle = 0; const g = this.g, o = this.v[id]; if (this.tool === 'lift') { this.tool = null; if (!g.canLift()) return this.on.tip('待つ場所が、いっぱいだよ'); if (o.v.hidden) this.dye(o); const r = g.lift(id); this.drive(o, r.slot, true); this.on.used('lift'); return; }
    const r = g.tap(id);
    if (r.type === 'blocked') { o.bump = 0.42; o.far = Math.min(r.dist, 1.4) + 0.07; if (this.v[r.blocker]) this.v[r.blocker].shake = 0.35; play.no(); if (o.v.hidden) this.on.tip('道があくと、色が分かるよ'); }
    else if (r.type === 'noslot') { o.shake = 0.35; play.no(); this.on.tip('待つ場所が、いっぱいだよ'); }
    else if (r.type === 'go') { this.drive(o, r.slot); play.go(); for (let i = 0; i < 4; i++) this.bit(18, o.x, 0.1, o.z, 0.9); }
  }
  drive(o, s, lift) {
    const v = o.v, X = slotX(s), p = [o.x, o.z], [dx, dz] = spin(...DIRS[v.dir]); if (lift) { o.lift = 0; o.from = p; o.to = [X, PARK]; play.make(); return; }
    // 向いている方へまっすぐ出て、駐車場の外をまわり、上の道から待つ場所へ
    const BX = 5.55, BZ = LOT.Z + 0.75, tx = dx > 0 ? (BX - p[0]) / dx : (-BX - p[0]) / dx, tz = dz > 0 ? (BZ - p[1]) / dz : (ROAD + 0.1 - p[1]) / dz, t = Math.min(tx, tz), E = [p[0] + dx * t, p[1] + dz * t], path = [p, E];
    if (tz <= tx && dz < 0) { /* 上の道へ直接 */ } else if (tx < tz) path.push([Math.sign(dx) * BX, ROAD]); else { const k = E[0] < 0 ? -1 : 1; path.push([k * BX, BZ], [k * BX, ROAD]); }
    path.push([X + 0.25, ROAD], [X, PARK]);
    const q = [path[0]]; for (let i = 1; i < path.length - 1; i++) { const [a, b, c] = [path[i - 1], path[i], path[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), M = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(0.85, L / 2, M / 2); if (r < 0.03) continue; const A = [b[0] - ((b[0] - a[0]) / L) * r, b[1] - ((b[1] - a[1]) / L) * r], C = [b[0] + ((c[0] - b[0]) / M) * r, b[1] + ((c[1] - b[1]) / M) * r]; for (let k = 0; k <= 7; k++) { const t = k / 7; q.push([(1 - t) ** 2 * A[0] + 2 * t * (1 - t) * b[0] + t * t * C[0], (1 - t) ** 2 * A[1] + 2 * t * (1 - t) * b[1] + t * t * C[1]]); } } q.push(path.at(-1));
    const d = [0]; for (let i = 1; i < q.length; i++) d.push(d[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); Object.assign(o, { path: q, d, run: 0, vel: 3, clearAt: t + v.len * 0.5 });
  }
  use(k) {
    if (this.done) return false; const g = this.g; if (k === 'slot') { if (!g.addSlot()) return this.on.tip('これ以上は、ふやせないよ'), false; play.make(); return true; }
    if (k === 'mix') { const c = g.shuffleColors(); if (!c.length) return this.on.tip('まぜられるこたつがないよ'), false; for (const id of c) { const o = this.v[id]; if (o.v.hidden) o.pop = 1; else this.dye(o); } play.ring(); return true; }
    this.tool = this.tool === 'lift' ? null : 'lift'; if (this.tool) this.on.tip('つり上げるこたつをタップ'); return null;
  }
  resume() { this.done = false; }
  bit(k, x, y, z, s = 1, v = 1.4) { if (this.bits.length > (this.lite ? 28 : 70) || (calm && this.bits.length > 6)) return; const a = Math.random() * 6.28, q = Math.random() * v; this.bits.push({ k, x: x + Math.cos(a) * 0.3, y, z: z + Math.sin(a) * 0.3, vx: Math.cos(a) * q, vy: k === 19 ? 2.4 + Math.random() * 2.4 : 0.7, vz: Math.sin(a) * q, l: 0, L: 0.45 + Math.random() * 0.35, s, r: Math.random() * 6 }); }
  frame(dt) {
    const g = this.g; if (!g) return; if (!this.done && !this.lock) dt *= this.fast || 1; this.time += dt; this.idle += dt; const t = this.time;
    if (!this.done && !this.lock) for (const e of g.update(dt)) { if (e.type === 'feed') { this.shift[e.side]++; this.join[e.k] = { s: e.side, t: 0 }; continue; } const p = loopPoint(e.u + zig(e.lane)), w = (e.lane - 1.5) * LOOP.laneW; this.fly.push({ c: e.color, id: e.id, x: p.x - p.tz * w, z: p.z + p.tx * w, lane: e.lane, t: -0.07 * e.lane }); }
    for (const o of this.v) {
      const v = o.v; if (o.gone) continue; const G = o.G; let hop = 0, sx = 1, sy = 1, tilt = 0;
      if (v.hidden && v.state === 'board' && g.canExit(v.id)) { this.dye(o); play.pop(3); for (let i = 0; i < 5; i++) this.bit(19, o.x, 0.7, o.z, 0.5); }
      if (o.path) { const L = o.d.at(-1); o.vel = Math.min(15, o.vel + 28 * dt, 3 + Math.sqrt(Math.max(0, L - o.run)) * 6); o.run += o.vel * dt; if (o.run > o.clearAt) g.leftBoard(v.id); let i = 1; while (i < o.d.length - 1 && o.d[i] < o.run) i++; const u = clamp((o.run - o.d[i - 1]) / (o.d[i] - o.d[i - 1] || 1)), a = o.path[i - 1], b = o.path[i]; G.position.set(a[0] + (b[0] - a[0]) * u, 0, a[1] + (b[1] - a[1]) * u); const want = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); let q = want - G.rotation.y; q = Math.atan2(Math.sin(q), Math.cos(q)); G.rotation.y += q * Math.min(1, dt * 20); tilt = clamp(q, -1, 1) * 0.2; hop = Math.abs(Math.sin(o.run * 2.2)) * 0.13; if (Math.random() < dt * 22) this.bit(18, G.position.x - Math.cos(G.rotation.y) * v.len * 0.5, 0.05, G.position.z + Math.sin(G.rotation.y) * v.len * 0.5, 0.55, 0.4); if (o.run >= L) { o.path = null; G.scale.setScalar(BIG); o.spin = 0; g.arrived(v.id); } else G.scale.setScalar(1 + (BIG - 1) * ease(clamp((o.run / L - 0.6) / 0.4))); }
      else if (o.spin !== undefined) { o.spin += dt / 0.4; const u = ease(clamp(o.spin)); G.rotation.y = REST + Math.PI * (1 + u); G.position.y = Math.sin(clamp(o.spin) * Math.PI) * 0.9; if (o.spin >= 1) { o.spin = undefined; G.rotation.y = REST; G.position.y = 0; o.pop = 0.8; play.land(); for (let i = 0; i < 4; i++) this.bit(18, G.position.x, 0.05, PARK + 0.8, 0.7, 1); } }
      else if (o.lift !== undefined) { o.lift += dt / 0.9; const u = ease(clamp(o.lift)); G.position.set(o.from[0] + (o.to[0] - o.from[0]) * u, Math.sin(clamp(o.lift) * Math.PI) * 3, o.from[1] + (o.to[1] - o.from[1]) * u); G.scale.setScalar(1 + (BIG - 1) * u); let q = REST - o.yaw; q = Math.atan2(Math.sin(q), Math.cos(q)); G.rotation.y = o.yaw + q * u; if (o.lift >= 1) { o.lift = undefined; G.position.y = 0; g.arrived(v.id); o.pop = 1; play.land(); } }
      else if (o.up !== undefined) { o.up += dt; const u = clamp((o.up - 0.4) / 1.1); o.balloon.scale.setScalar(0.2 + ease(clamp(o.up / 0.4)) * 0.8); G.position.y = u * u * 15; G.position.x = o.x0 + Math.sin(u * 4) * 0.5 * u; tilt = Math.sin(o.up * 5) * 0.07; o.sh.visible = u < 0.05; if (u > 0.2 && v.state !== 'gone') g.departed(v.id); if (u >= 1) { o.gone = true; G.visible = false; } } // 満員。風船で空へ
      if (o.bump > 0) { o.bump -= dt; const k = o.bump > 0 ? Math.sin(clamp(1 - o.bump / 0.42) * Math.PI) * o.far : 0, [dx, dz] = spin(...DIRS[v.dir]); if (v.state === 'board') G.position.set(o.x + dx * k, 0, o.z + dz * k); }
      if (o.pop > 0) { o.pop = Math.max(0, o.pop - dt * 3.2); const k = Math.sin((1 - o.pop) * 9) * o.pop * 0.16; sx = 1 + k; sy = 1 - k; } if (o.shake > 0) o.shake -= dt; const wide = v.state === 'parked' && o.spin === undefined && v.count < v.cap ? (v.incoming ? 0.46 : 0.2) : 0, lid = (o.lid = (o.lid || 0) + (wide - (o.lid || 0)) * Math.min(1, dt * (wide ? 9 : 16))), hl = v.len / 2; if (lid > 0.01 && !o.in) this.warm(o); if (o.in) o.in.visible = lid > 0.01; if (v.state !== 'board' && v.state !== 'exiting') o.top.visible = false;
      o.body.rotation.z = lid + (v.incoming ? Math.sin(t * 16) * 0.012 : 0); o.body.position.set((o.shake > 0 ? Math.sin(o.shake * 60) * 0.05 : 0) - hl + hl * Math.cos(lid), hop + hl * Math.sin(lid), 0); // 入口のふとんを、後ろを支点に持ち上げる o.body.scale.set(sx, sy, sx); o.body.rotation.x = tilt;
      if (v.count) { const n = Math.floor(v.count / 4), all = v.cap / 4, per = Math.ceil((all - 2) / 2), ry = G.rotation.y, B = G.scale.x, C = Math.cos(ry) * B, S = Math.sin(ry) * B; for (let i = 0; i < n; i++) { const side = i < all - 2, k = i & 1 ? 1 : -1, m = i >> 1, lx = side ? ((m + 0.5) / per - 0.5) * (v.len - 0.5) - 0.05 : v.len / 2 - 0.14, lz = side ? k * 0.29 : (i - all + 1.5) * 0.36; this.cat(v.color, G.position.x + C * lx + S * lz, G.position.y + hop - 0.04 + Math.sin(t * 2.2 + i * 1.7 + v.id) * 0.015, G.position.z - S * lx + C * lz, ry + (side ? (k > 0 ? 0 : Math.PI) : Math.PI / 2), t * 2 + i, 0.05, 1.12); } } // 4匹入るごとに、ふとんから顔を1つ出す。横から先に、最後の2匹は入口から
      if (this.tool === 'lift' && v.state === 'board') o.body.position.y += Math.abs(Math.sin(t * 6 + v.id)) * 0.1; else if (this.idle > 7 && !this.done && v.state === 'board' && g.canExit(v.id) && g.ring.includes(v.color)) o.body.position.y += Math.abs(Math.sin(t * 6)) * 0.16;
    }
    // お客さん：輪と、左右の行列
    const { lanes: K, N, sp, laneW } = LOOP, go = this.done ? 0 : 1, START = 1.78, show = (c, x, z, yaw, a, w) => { if (z > this.far) this.put(20, x + 0.04, 0, z, 0.74); this.cat(c, x, 0, z, yaw, a, w); };
    // 輪の猫は、のりばへ向かって前へ詰める。空きは列の間に残さず、最後尾にまとめる（dl=前へ詰めた数）
    { const at = RULE.gateU / RULE.sp - g.offset, k0 = Math.floor(at), fr = at - k0, first = !this.dl, dl = (this.dl ??= new Float32Array(N)), was = (this.was ??= new Float32Array(N)); let holes = 0, ahead = -0.94; const gate2 = (RULE.gateU - RULE.entry[1]) / RULE.sp + (RULE.entry[1] > RULE.gateU ? N : 0), gate1 = ((RULE.gateU - RULE.entry[0]) / RULE.sp + N) % N, room = g.ringCount() < g.hold, soon = room && g.may(1), soon1 = room && g.may(0); // これから列が入る時は、入口より後ろの空きを、その猫たちのためにとっておく
     
      for (let i = 0; i < N; i++) { const k = (((k0 - i) % N) + N) % N, d = i + fr; if (d > was[k] + N / 2) dl[k] = 0; was[k] = d; if (g.ring[k] < 0) { if ((!soon || d <= gate2) && (!soon1 || d <= gate1)) holes++; dl[k] = 0; continue; } const J = this.join[k]; if (first || (J && !J.t)) dl[k] = first || J.s ? holes : Math.min(holes, 1.5); /* 左から入る猫は、道にそって走って追いつく */ else if (dl[k] < holes) dl[k] = Math.min(holes, dl[k] + Math.min(9, (holes - dl[k]) * 5 + 0.6) * dt); else dl[k] += (holes - dl[k]) * Math.min(1, dt * 5); const over = ahead + 0.94 - (d - dl[k]); if (over > 0 && !first) dl[k] -= Math.min(over * Math.min(1, dt * 20), dt * 13); ahead = d - dl[k]; } }
    for (let k = 0; k < N; k++) { const c = g.ring[k], J = this.join[k]; if (J && (J.t += dt / (J.len ??= 0.3 + this.dl[k] * 0.05)) >= 1) delete this.join[k]; if (c < 0) continue; for (let l = 0; l < K; l++) { const p = loopPoint((k + g.offset + this.dl[k]) * sp + zig(l)), q = J && J.t < 1 ? lanePoint(J.s, START - zig(l) * (J.s ? -1 : 1)) : null, u = q ? ease(J.t) : 1, w = (l - 1.5) * laneW; let x = p.x - p.tz * w, z = p.z + p.tx * w, yaw = Math.atan2(p.tx, p.tz); if (q) { const y0 = Math.atan2(q.fx, q.fz), dy = yaw - y0; yaw = y0 + Math.atan2(Math.sin(dy), Math.cos(dy)) * u; const e = J.s ? -w : w; x = q.x + q.nx * e + (x - q.x - q.nx * e) * u; z = q.z + q.nz * e + (z - q.z - q.nz * e) * u; } show(c, x, z, yaw, t * 13 + k * 1.9 + l * 0.8, go); } }
    // 左右の行列。1列＝同じ色の4匹
    for (const s of [0, 1]) { this.shift[s] = Math.max(0, this.shift[s] - dt * Math.max(5, this.shift[s] * 7)); const Q = g.side[s], from = g.fed[s], n = Math.min(24, Q.length - from), walk = this.shift[s] > 0.02; for (let j = 0; j < n; j++) { for (let l = 0; l < K; l++) { const p = lanePoint(s, START + (j + this.shift[s]) * sp - zig(l)), w = (l - 1.5) * laneW; show(Q[from + j], p.x + p.nx * w, p.z + p.nz * w, Math.atan2(p.fx, p.fz), t * (walk ? 13 : 2.4) + j * 1.7 + l * 0.9, walk ? 1 : 0.16); } } }
    // こたつへ：手前へ跳ぶ → 着地して振り向く → ふとんの下へ歩いて入る
    for (const f of this.fly) {
      f.t += dt / 1.05; const o = this.v[f.id], P = o.G.position, C = Math.cos(REST), S = -Math.sin(REST), u = f.t, half = (o.v.len / 2) * BIG, lat = (f.lane - 1.5) * 0.27, back = f.lane & 1 ? 0.2 : 0, at = (d) => [P.x + C * d - S * lat, P.z + S * d + C * lat], [ax, az] = at(half + 0.34 + back), out = Math.atan2(C, S);
      if (u < 0.5) { const q = clamp(u / 0.5); this.cat(f.c, f.x + (ax - f.x) * q, Math.sin(q * Math.PI) * 1.95, f.z + (az - f.z) * q, Math.atan2(ax - f.x, az - f.z), q * 9, q ? 1 : 0.1, CAT, Math.sin(q * 6.28) * 0.16); if (q > 0) this.put(20, f.x + (ax - f.x) * q, 0, f.z + (az - f.z) * q, 0.5); }
      else { const turn = ease(clamp((u - 0.5) / 0.16)), go = clamp((u - 0.62) / 0.38), [x, z] = at(half + 0.34 + back - go * (0.95 + back)).map((v, i) => v - go * lat * 0.35 * (i ? C : -S)); this.put(20, x, 0, z, 0.7); this.cat(f.c, x, u < 0.58 ? -0.05 * Math.sin(((u - 0.5) / 0.08) * Math.PI) : 0, z, out + Math.PI * turn * (f.lane & 1 ? 1 : -1), u * 34, go ? 1.2 : 0.2, CAT * (1 - go * 0.14)); }
      if (f.t >= 1) { o.pop = Math.max(o.pop, 0.5); if (o.v.count % 2 === 0) play.pop(Math.min(8, o.v.count >> 1)); if (g.boarded(f.id)) this.leave(o); } }
    this.fly = this.fly.filter((f) => f.t < 1); this.bits = this.bits.filter((b) => (b.l += dt) < b.L); for (const b of this.bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.k === 19) b.vy -= 8 * dt; const u = b.l / b.L; this.put(b.k, b.x, b.y, b.z + 0.3, b.s * (b.k === 18 ? 0.5 + u * 0.6 - u * u * 0.8 : 1 - u * u), 1, b.k === 19 ? b.r + u * 4 : 0); }
    this.flush(); for (const p of this.pads) this.drawPad(p);
    if (!this.done && !this.fly.length) { const s = g.status(); if (s === 'clear' && this.v.every((o) => o.gone || o.up > 0.9)) { this.done = true; this.on.win(this.stage.rank, this.v.length); } else if (s === 'over') { this.done = true; this.on.lose(g.remaining); } }
    this.r.render(this.scene, this.cam);
  }
  leave(o) {
    const v = o.v, G = o.G; this.g.depart(v.id); o.up = 0; o.x0 = G.position.x; const g = (this.shapes.balloon ??= fuse([[-0.34, 2.5, '#ff6f9c'], [0.34, 2.55, '#ffd84a'], [0, 2.9, '#5fd3ee']].flatMap(([x, y, c]) => [[ball(0.38, 1, 1.14, 1), c, 0, y, x, 1], [cone(0.07, 0.1), c, 0, y - 0.45, x], [tube(0.014, y - 1.3, 5), '#fffaf3', 0, (y + 0.45) / 2, x * 0.5]]))), b = (o.balloon = new T.Group()); b.add(new T.Mesh(g, this.cel), new T.Mesh(g, this.thin)); G.add(b); b.scale.setScalar(0.2); play.full(); for (let i = 0; i < 9; i++) this.bit(19, G.position.x, 0.9, G.position.z, 0.6, 2.4); this.on.coin(...this.screen(G.position.x, 1.2, G.position.z));
  }
}
