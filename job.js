// アルバイト「おむかえ係」の画面。ルールは jam.js。
// キャリーバッグ・小物・お客さんの猫は、3Dの形にセル画ふうの色を塗る。猫もバッグも、同じ形を1回でまとめて描くので軽い。地面は1枚の絵
import * as T from './lib/three.js';
import { MAX_SLOTS, Game, LOT, LOOP as RULE, VIP, SIZES, GRID, TURN, spin, unspin, getJob, DIRS } from './jam.js';
import { play } from './sound.js';
export const HUE = ['#ff5fae', '#ffd02b', '#3fcf4a', '#2f86ff', '#9b55f5', '#ff8f2a', '#f0403c', '#35d5ea', '#a5643a'];
// 見せる時の輪。ルールの輪（jam.js）より曲がり角を大きくして、内側の猫どうしがぶつからないようにする
const LOOP = { ...RULE, hx: 1.25, r: 1.55, cz: -12.95, laneW: 0.42 };
const loopPoint = (u) => { // のりばを基準に、1周を同じ割合でうつす。だから角でも直線でも間隔が同じ
  const { hx, r, cz, P } = LOOP, a = 2 * hx, b = Math.PI * r, H = a + b; u = ((u - RULE.gateU) / P) * 2 * H + hx; u = ((u % (2 * H)) + 2 * H) % (2 * H); const far = u >= H, k = far ? 1 : -1; if (far) u -= H; // u=0 は下の直線の右はし
  if (u < a) return { x: k * (-hx + u), z: cz - k * r, tx: k, tz: 0 }; const t = (u - a) / r; return { x: k * (hx + Math.sin(t) * r), z: cz - k * Math.cos(t) * r, tx: k * Math.cos(t), tz: k * Math.sin(t) };
};
const ROWS = [['m0', 0], ['m1', 1], ['m2', 2]], zig = (l) => (l & 1 ? 0.165 : -0.165); // となりの列とは互い違いに並べる
const INK = '#4a3340', ROAD = -LOT.Z - 1.25, PARK = ROAD - 2.35, EDGE = PARK - 1.7, REST = -Math.PI / 2, DEEP = { S: 1.72, M: 2, L: 2.3 }, CAT = 1.25; // CAT=お客さんの大きさ DEEP=止まっている時の奥行き
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, ease = (t) => t * t * (3 - 2 * t), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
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
// ---- キャリーバッグ。+x が前（入口）。やわらかい布の箱に、あみの窓・まいた日よけ・のびる持ち手・車輪。S・M・L は長さちがい ----
// kind: 0=決まった色 1=バッグの色 2=うすい色 3=こい色 / part: 0本体 1入口のふた 2矢印
const W = 0.84, HINGE = 0.2, plate = (w, h, dir = 1, n = 5) => { // 上が丸い板。x の向きに立てる
  const P = [], N = [], r = w * 0.42, pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h - r]]; for (let i = 1; i <= n; i++) { const a = (i / n) * Math.PI / 2; pts.push([w / 2 - r + Math.cos(a) * r, h - r + Math.sin(a) * r]); } for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + (i / n) * Math.PI / 2; pts.push([-w / 2 + r + Math.cos(a) * r, h - r + Math.sin(a) * r]); }
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], T3 = [[0, h / 2], a, b]; if (dir > 0) T3.reverse(); for (const [z, y] of T3) P.push(0, y, z), N.push(dir, 0, 0); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g;
};
const arrowTop = (l, w, e) => { const h = l * 0.42, x0 = -l / 2 - e, x1 = l / 2 - h, x2 = l / 2 + e * 1.7, a = w * 0.2 + e, b = w / 2 + e * 1.5, xm = x1 - e, P = [x0, 0, -a, x0, 0, a, xm, 0, a, x0, 0, -a, xm, 0, a, xm, 0, -a, xm, 0, -b, xm, 0, b, x2, 0, 0], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); return g; };
const bagShape = (size) => {
  const len = SIZES[size].len * GRID.cell - 0.07, h = len / 2, P = [], Q = [], WH = '#ffffff', CR = '#fff6e6', add = (g, kind, x, y, z, col = WH, gloss = 0, part = 0) => P.push([g, col, x, y, z, gloss, kind, part]), big = (...a) => { add(...a); Q.push(P.at(-1)); }, box = (a, b, c) => new T.BoxGeometry(a, b, c);
  big(round(len, 0.7, W, 0.17, { n: FINE > 1 ? 3 : 2 }), 1, 0, 0.48, 0, WH, 0.35); big(round(len + 0.02, 0.1, W + 0.02, 0.045, { n: 1 }), 0, 0, 0.17, 0, CR);
  for (const k of [-1, 1]) {
    const z = k * W / 2; add(box(len * 0.66, 0.36, 0.024), 0, -0.02, 0.45, z, '#c9d2da'); add(box(len * 0.62, 0.32, 0.03), 0, -0.02, 0.45, z, '#eef2f5'); for (let i = 1; i < 4; i++) add(box(len * 0.62, 0.012, 0.034), 0, -0.02, 0.29 + i * 0.08, z, '#c3ccd5'); // あみの窓
    for (const x of [-0.2, 0.2]) add(box(0.06, 0.6, 0.04), 0, len * x, 0.47, z, CR); big(tube(0.05, len * 0.7, 8).rotateZ(Math.PI / 2), 0, -0.02, 0.665, z + k * 0.012, '#4b4257', 0.5); for (const e of [-1, 1]) add(tube(0.054, 0.05, 8).rotateZ(Math.PI / 2), 0, -0.02 + e * len * 0.34, 0.665, z + k * 0.012, CR); // ベルトと、まいた日よけ
    for (const x of [h - 0.17, 0.17 - h]) big(tube(0.075, 0.07, 10).rotateX(Math.PI / 2), 0, x, 0.075, k * 0.31, '#3b3444'); add(tube(0.018, 0.3, 6), 0, 0.07 - h, 0.96, k * 0.16, '#b9c1cc', 0.6);
  }
  big(round(0.07, 0.07, 0.44, 0.03, { n: 1 }), 0, 0.07 - h, 1.13, 0, '#ffffff', 0.5); add(box(0.06, 0.02, W * 0.62), 0, 0.17 - h, 0.832, 0, CR);
  // 入口。中は暗く、床にクッション
  add(plate(0.68, 0.6), 0, h + 0.008, 0.17, 0, CR); add(plate(0.58, 0.5), 0, h + 0.016, 0.21, 0, '#54424f'); add(plate(0.58, 0.16, 1, 2), 0, h + 0.022, 0.21, 0, '#f0cfa0');
  // 入口のふた。下を支点に、手前へたおれる
  for (const d of [1, -1]) { add(plate(0.6, 0.53, d), 0, h + 0.03 + d * 0.006, HINGE, 0, CR, 0, 1); add(plate(0.5, 0.43, d), 0, h + 0.03 + d * 0.012, HINGE + 0.05, 0, '#dbe3ea', 0, 1); }
  for (const [z, y, r] of [[0, 0.2, 0.075], [-0.1, 0.31, 0.036], [-0.035, 0.345, 0.036], [0.035, 0.345, 0.036], [0.1, 0.31, 0.036]]) for (const d of [1, -1]) add(new T.CircleGeometry(r, 8).rotateY(d * Math.PI / 2), 0, h + 0.03 + d * 0.018, HINGE + y, z, '#ff9fb4', 0, 1); // 肉球
  const al = size === 'S' ? 0.78 : size === 'M' ? 1.02 : 1.3; add(arrowTop(al, 0.44, 0.045), 0, 0.03, 0.838, 0, INK, 0, 2); add(arrowTop(al, 0.44, 0), 0, 0.03, 0.846, 0, WH, 0, 2);
  const g = fuse(P), o = smooth(fuse(Q)); return { g: tags(g, P), o: tags(o, Q), len };
};
const tags = (g, L) => { const K = [], R = []; for (const [q, , , , , , kind, part] of L) { const n = q.index ? q.index.count : q.attributes.position.count; for (let i = 0; i < n; i++) K.push(kind), R.push(part); } g.setAttribute('kind', new T.Float32BufferAttribute(K, 1)); g.setAttribute('part', new T.Float32BufferAttribute(R, 1)); return g; };
const TINT = 'kind<.5?tint:kind<1.5?hue:kind<2.5?mix(hue,vec3(1.),.74):mix(hue,vec3(.29,.12,.24),.34)';
const BAG = `attribute float kind,part;attribute vec4 m0,m1,m2;attribute vec3 hue;attribute vec2 opt;uniform float hx;
vec3 pose(vec3 p,float o){if(part>1.5)p=mix(vec3(.03,.8,0.),p,opt.y);else if(part>.5){vec3 v=vec3(hx,${HINGE.toFixed(2)},0.)*o;float a=-opt.x*1.86,c=cos(a),s=sin(a);p-=v;p=vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z)+v;}vec4 q=vec4(p,o);return vec3(dot(m0,q),dot(m1,q),dot(m2,q));}`;
const BAGV = BAG + `attribute vec3 tint;attribute float gloss;varying vec3 vC,vN,vV;varying float vG;void main(){vC=${TINT};vG=gloss;vec3 w=pose(position,1.);vec3 n=part>1.5?vec3(0.,1.,0.):pose(normal,0.);vN=normalize(n);vV=normalize(cameraPosition-w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const BAGL = BAG + 'uniform float w;void main(){vec3 p=pose(position,1.)+normalize(pose(normal,0.))*w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}';
// 影。1匹・1つにつき四角1枚を地面に置く
const SHADE = 'varying vec2 u;uniform float a;void main(){float d=length(u);gl_FragColor=vec4(.24,.15,.33,a*(1.-smoothstep(.62,1.,d)));}';
// 同じ形をまとめて描くための、1つずつの値の入れもの
const lots = (max, spec) => { const D = { max, n: 0 }; for (const k in spec) { const a = new T.Float32BufferAttribute(new Float32Array(max * spec[k]), spec[k]); a.isInstancedBufferAttribute = true; a.meshPerAttribute = 1; D[k] = a; } D.on = (g) => { g.isInstancedBufferGeometry = true; g.instanceCount = 0; for (const k in spec) g.setAttribute(k, D[k]); (D.G ??= []).push(g); return g; }; D.send = () => { for (const g of D.G) g.instanceCount = D.n; for (const k in spec) D[k].needsUpdate = true; D.n = 0; }; return D; };
// 「？」。道があくまで、色も向きも分からないバッグの上に出す
const mark = () => texture(canvas(128, 128, (g) => { g.font = '900 112px "Zen Maru Gothic",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = '#2b2233'; g.strokeText('?', 64, 70); g.fillStyle = '#fff'; g.fillText('?', 64, 70); }));

// ---- お客さんの猫。2本足で歩く3Dの形を1つだけ作り、場所・向き・毛色・足の動きを1匹ずつ渡して、まとめて描く ----
// kind: 0=決まった色 1=毛色 2=うすい毛色 3=こい毛色 / part: 0体 1,2足 3,4手 5頭 6しっぽ。+z が前
const catShape = (back = false) => {
  const P = [], Q = [], WH = '#ffffff', add = (g, kind, part, x, y, z, col = WH, gloss = 0) => P.push([g, col, x, y, z, gloss, kind, part]), big = (...a) => { add(...a); Q.push(P.at(-1)); };
  const pill = (r, sx, sy, sz) => new T.SphereGeometry(r, 7, 5).scale(sx, sy, sz); // 小さい所は、面の少ない玉
  big(ball(0.15, 1, 1.12, 0.86, 1), 1, 0, 0, 0.225, 0); if (!back) add(pill(0.115, 1, 1.05, 0.6), 2, 0, 0, 0.21, 0.066);
  for (const k of [-1, 1]) {
    const L = k < 0 ? 1 : 2, A = k < 0 ? 3 : 4; if (!back) big(pill(0.062, 0.95, 1.25, 1.2), 2, L, k * 0.07, 0.07, 0.012); if (!back) big(pill(0.05, 0.9, 1.65, 0.95), 1, A, k * 0.142, 0.235, 0.03);
    big(new T.ConeGeometry(0.078, 0.15, 6, 1, true).scale(1, 1, 0.62).rotateZ(-k * 0.3), 1, 5, k * 0.118, 0.625, -0.005); add(new T.ConeGeometry(0.046, 0.1, 4, 1, true).scale(1, 1, 0.4).rotateZ(-k * 0.3), 0, 5, k * 0.114, 0.612, 0.034, '#ffb9c8');
    const face = (g, x, y, z) => g.rotateX(-y * 1.6).rotateY(x * 4.4).translate(x, 0.475 + y, z); // 顔の丸みにそわせる
    add(face(new T.CircleGeometry(0.036, 9).scale(0.86, 1.12, 1), k * 0.083, -0.008, 0.168), 0, 5, 0, 0, 0, '#3a2830'); add(face(new T.CircleGeometry(0.0135, 5), k * 0.083 + 0.01, 0.008, 0.173), 0, 5, 0, 0, 0, WH); add(face(new T.CircleGeometry(0.03, 7).scale(1.2, 0.7, 1), k * 0.132, -0.058, 0.139), 0, 5, 0, 0, 0, '#ff9fb4');
  }
  big(ball(0.195, 1.02, 0.87, 0.88), 1, 5, 0, 0.475, 0); add(ball(0.135, 1.12, 0.68, 0.8, 1), 2, 5, 0, 0.42, 0.07); add(new T.CircleGeometry(0.017, 5).scale(1.25, 0.8, 1), 0, 5, 0, 0.44, 0.181, '#e8687e');
  add(new T.PlaneGeometry(0.014, 0.026), 0, 5, 0, 0.422, 0.181, '#5a3a40'); for (const k of [-1, 0, 1]) add(new T.SphereGeometry(0.03, 5, 3).scale(0.55, 0.5, 1.9), 3, 5, k * 0.052, 0.628 - Math.abs(k) * 0.012, 0.045); // 口とおでこのしま
  if (!back) [[0.15, -0.165, 0.05], [0.27, -0.205, 0.046]].forEach(([y, z, r], i) => big(pill(r, 1, 1.6, 1), i ? 2 : 1, 6, 0, y, z));
  return { g: tags(fuse(P), P), o: tags(smooth(fuse(Q)), Q) };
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
  // 明るいタイルの床
  g.fillStyle = '#dfeaf0'; g.strokeStyle = '#fffaf3'; g.lineWidth = 0.13; g.beginPath(); g.roundRect(-8.9, -LOT.Z - 0.5, 17.8, 20, 0.6); g.fill(); g.stroke(); g.save(); g.clip(); g.rotate(TURN);
  for (let j = -9; j < 9; j++) for (let i = -9; i < 9; i++) { const x = i * 1.7, z = j * 1.7; g.fillStyle = (i + j) & 1 ? '#e9f1f5' : '#d6e4ec'; g.fillRect(x, z, 1.7, 1.7); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x, z, 1.7, 0.035); g.fillRect(x, z, 0.035, 1.7); } g.restore(); g.restore();
  // 肉球もよう
  for (const [x, z, s] of [[-2.6, -19, 1.1], [2.2, -17.4, 0.8], [0.3, -21, 1.3], [-0.6, -16.3, 0.6]]) { g.fillStyle = 'rgba(255,158,146,.4)'; g.beginPath(); g.ellipse(x, z + 0.25 * s, 0.42 * s, 0.34 * s, 0, 0, 7); for (const [a, b] of [[-0.46, -0.12], [-0.17, -0.38], [0.17, -0.38], [0.46, -0.12]]) { g.moveTo(x + a * s, z + b * s); g.ellipse(x + a * s, z + b * s, 0.14 * s, 0.19 * s, 0, 0, 7); } g.fill(); }
  // 行列の道と輪
  const lanes = (w, c) => { g.strokeStyle = c; g.lineWidth = w; for (const { P } of LANE) { g.beginPath(); P.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](x, z)); g.stroke(); } loopPath(g, 0); g.stroke(); }; g.save(); g.translate(0.1, 0.16); lanes(2.55, 'rgba(120,70,90,.28)'); g.restore(); lanes(2.46, INK); lanes(2.32, '#fffaf3'); lanes(2.04, '#e79a86'); lanes(1.92, '#ffc9a8');
  loopPath(g, -0.98); g.fillStyle = '#8ed06f'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.2; g.stroke(); g.strokeStyle = '#fffaf3'; g.lineWidth = 0.13; g.stroke(); g.save(); g.clip(); g.fillStyle = '#76bd5f'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(-3 + R() * 6, LOOP.cz - 0.6 + R() * 1.2, 0.16, 0.05, 0, 0, 7); g.fill(); } g.restore();
});
const sideMark = { slot: (g) => { g.fillStyle = '#7d779c'; g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.roundRect(24, 14, 40, 60, 10); g.fill(); g.stroke(); g.strokeStyle = '#8df07a'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(44, 30); g.lineTo(44, 58); g.moveTo(30, 44); g.lineTo(58, 44); g.stroke(); },
  lift: (g) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(44, 6); g.lineTo(44, 26); g.moveTo(44, 26); g.lineTo(20, 44); g.moveTo(44, 26); g.lineTo(68, 44); g.stroke(); g.fillStyle = '#ff6fae'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(16, 38, 56, 36, 11); g.fill(); g.stroke(); g.fillStyle = '#fff6e6'; g.beginPath(); g.roundRect(26, 48, 24, 17, 5); g.fill(); g.stroke(); g.fillStyle = INK; for (const x of [28, 60]) { g.beginPath(); g.arc(x, 77, 5, 0, 7); g.fill(); } },
  mix: (g) => { g.lineCap = g.lineJoin = 'round'; for (const [c, a] of [['#ffd02b', 0], ['#4fe0f0', Math.PI]]) { g.save(); g.translate(44, 44); g.rotate(a); for (const [w, s] of [[15, INK], [9, c]]) { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 25, -2.7, -0.4); g.stroke(); } g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.moveTo(34, 2); g.lineTo(11, -7); g.lineTo(31, -24); g.closePath(); g.fill(); g.stroke(); g.restore(); } } };
export const jobIcon = (k) => canvas(88, 88, sideMark[k]);

export class Job {
  // on: { coin(x,y), win(rank,cars), lose(left), tip(text), hud(), used(k), more() }
  constructor(cv, on, lite = 0) {
    this.lite = lite; FINE = lite ? 1 : 2; PX = lite > 1 ? 48 : lite ? 64 : 96;
    this.cv = cv; this.on = on; const r = (this.r = new T.WebGLRenderer({ canvas: cv, antialias: lite < 2, powerPreference: 'high-performance' })); r.setClearColor(0xf7e3c6, 1); r.debug.checkShaderErrors = false;
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(22, 1, 4, 120); this.cel = cel(); this.ink = line(0.034); this.thin = line(0.035); this.shapes = {}; this.time = 0; this.g = null;
    const G = texture(ground()); G.anisotropy = 4; const fl = new T.Mesh(new T.PlaneGeometry(GX, GZ1 - GZ0).rotateX(-Math.PI / 2), paint(G, { transparent: false, depthWrite: true })); fl.position.z = (GZ0 + GZ1) / 2; fl.renderOrder = -9; this.scene.add(fl);
    document.fonts?.load('900 42px "Zen Maru Gothic"').then(() => { G.image = ground(); G.needsUpdate = true; }).catch(() => 0);
    this.props(); this.what = paint(mark()); this.sheet = texture(atlas()); this.crowd(80); this.cats(340); this.bags(64); this.world = new T.Group(); this.scene.add(this.world);
    this.sq = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); this.ro = [0, 0]; const pop = (this.puff = this.balloon()); pop.position.y = -60; pop.children.forEach((m) => (m.frustumCulled = false)); this.scene.add(pop); // 風船は先に1度描いておき、はじめて使う時の引っかかりをなくす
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
    const spec = { at: 4, act: 4, hue: 3, roll: 1 }, S = catShape(), D = (this.D = lots(max, spec)), S2 = catShape(true), D2 = (this.D2 = lots(220, spec)); this.tone = HUE.map(rgb); this.grey = rgb('#5b5468');
    const add = (g, vertexShader, fragmentShader, o, order = 0, to = D) => { const m = new T.Mesh(to.on(g), new T.ShaderMaterial({ vertexShader, fragmentShader, ...o })); m.frustumCulled = false; m.renderOrder = order; this.scene.add(m); };
    add(S.g, CATV, FRAG, { uniforms: { lit: { value: 0 } } }); add(S.o, CATL, this.ink.fragmentShader, { uniforms: { w: { value: 0.017 } }, side: 1 });
    add(S2.g, CATV, FRAG, { uniforms: { lit: { value: 0 } } }, 0, D2); add(S2.o, CATL, this.ink.fragmentShader, { uniforms: { w: { value: 0.017 } }, side: 1 }, 0, D2);
    for (const to of [D, D2]) add(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), 'attribute vec4 at,act;varying vec2 u;void main(){u=position.xz;float s=.21*act.w*max(0.,1.-at.y*.4);gl_Position=projectionMatrix*viewMatrix*vec4(at.x+.04+position.x*s,.045,at.z+position.z*s*.85,1.);}', SHADE, { uniforms: { a: { value: 0.4 } }, transparent: true, depthWrite: false }, -2, to);
  }
  // c=色 yaw=体の向き walk=足ぶみの大きさ。顔は少しだけこちらへ向ける
  cat(c, x, y, z, yaw, step, walk, s = CAT, roll = 0, D = this.D) {
    const i = D.n; if (i >= D.max || z < this.far) return; D.n++; const r = Math.atan2(Math.sin(-yaw), Math.cos(-yaw)), q = Math.abs(r), A = D.at.array, B = D.act.array, H = D.hue.array, T3 = this.tone[c], a = i * 4, h = i * 3;
    A[a] = x; A[a + 1] = y; A[a + 2] = z; A[a + 3] = yaw; B[a] = step; B[a + 1] = walk; B[a + 2] = Math.sign(r) * Math.min(q, 1.05) * clamp((3 - q) / 0.9); B[a + 3] = s; H[h] = T3[0]; H[h + 1] = T3[1]; H[h + 2] = T3[2]; D.roll.array[i] = roll;
  }
  // キャリーバッグの群れ。大きさごとに1つの形を、まとめて描く
  bags(max) {
    this.B = {}; const spec = { m0: 4, m1: 4, m2: 4, hue: 3, opt: 2 }; for (const k of ['S', 'M', 'L']) { const s = bagShape(k), D = (this.B[k] = lots(max, spec)), hx = { value: s.len / 2 + 0.03 }; for (const [g, m] of [[s.g, { vertexShader: BAGV, fragmentShader: FRAG, uniforms: { lit: { value: 0 }, hx } }], [s.o, { vertexShader: BAGL, fragmentShader: this.ink.fragmentShader, uniforms: { w: { value: 0.032 }, hx }, side: 1 }]]) { const o = new T.Mesh(D.on(g), new T.ShaderMaterial(m)); o.frustumCulled = false; this.scene.add(o); } }
    const D = (this.Z = lots(max, { at: 4, act: 2 })), m = new T.Mesh(D.on(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)), new T.ShaderMaterial({ vertexShader: 'attribute vec4 at;attribute vec2 act;varying vec2 u;void main(){u=position.xz;vec2 p=position.xz*act;float c=cos(at.w),s=sin(at.w);gl_Position=projectionMatrix*viewMatrix*vec4(at.x+c*p.x+s*p.y,.04,at.z-s*p.x+c*p.y,1.);}', fragmentShader: SHADE, uniforms: { a: { value: 0.5 } }, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = -2; this.scene.add(m);
  }
  pack() { // 今の場所と向きを、まとめて送る
    this.world.updateMatrixWorld(); for (const o of this.v) { if (o.gone) continue; const D = this.B[o.v.size], i = D.n++, e = o.body.matrixWorld.elements, a = i * 4; for (const [k, r] of ROWS) { const A = D[k].array; A[a] = e[r]; A[a + 1] = e[r + 4]; A[a + 2] = e[r + 8]; A[a + 3] = e[r + 12]; } const c = o.v.hidden ? this.grey : this.tone[o.v.color], H = D.hue.array; H[i * 3] = c[0]; H[i * 3 + 1] = c[1]; H[i * 3 + 2] = c[2]; D.opt.array[i * 2] = o.open; D.opt.array[i * 2 + 1] = o.v.hidden ? 0 : o.arrow;
      const Z = this.Z, p = o.G.position, f = Math.max(0, 1 - p.y * 0.25); if (f > 0) { const q = Z.n++, A = Z.at.array, b = q * 4; A[b] = p.x + 0.06; A[b + 1] = 0; A[b + 2] = p.z + 0.08; A[b + 3] = o.G.rotation.y; Z.act.array[q * 2] = o.v.len * 0.66 * o.G.scale.x * f; Z.act.array[q * 2 + 1] = 0.62 * o.G.scale.z * f; } }
    for (const k in this.B) this.B[k].send(); this.Z.send();
  }
  put(i, x, y, z, s = 1, sx = 1, a = 0) { this.list.push([i, x, y, z, s, sx, a]); }
  flush() {
    const L = this.list, P = this.cp, U = this.cu, c = this.cam, sn = Math.sin(this.pitch), cs = Math.cos(this.pitch); L.sort((a, b) => a[3] - b[3]); const n = Math.min(L.length, this.cmax); void c;
    for (let i = 0; i < n; i++) { const [k, x, y, z, s, q, rot] = L[i], flat = k === 20, w = (flat ? 0.33 : 0.54) * s * q, h = (flat ? 0.33 : 0.97) * s, uy = flat ? 0 : cs, uz = flat ? 1 : -sn, C = Math.cos(rot), S = Math.sin(rot), V = (a, b, o) => { const A = a * C - (b - h / 2) * S * (flat ? 0 : 1), B = flat ? b - h / 2 : (a * S + (b - h / 2) * C) + h / 2; P[o] = x + A; P[o + 1] = y + B * uy + (flat ? 0.02 : 0); P[o + 2] = z + (flat ? -B * 1.4 : B * uz); }, u0 = (k - SMOKE) / COLS + 0.002, u1 = u0 + 1 / COLS - 0.004, v1 = 1 - 0.002, v0 = 0.002, o = i * 18, e = i * 12; V(-w, 0, o); V(w, 0, o + 3); V(w, h, o + 6); V(-w, 0, o + 9); V(w, h, o + 12); V(-w, h, o + 15); U.set([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], e); }
    this.cg.setDrawRange(0, n * 6); this.cg.attributes.position.needsUpdate = this.cg.attributes.uv.needsUpdate = true; this.list = []; this.D.send(); this.D2.send();
  }
  fit() {
    const b = this.cv.getBoundingClientRect(); if (!b.width || !b.height) return; this.r.setPixelRatio(Math.min([2, 1.6, 1.5][this.lite] * (this.res ??= 1), devicePixelRatio || 1)); this.r.setSize(b.width, b.height, false); const c = this.cam; c.aspect = b.width / b.height; this.pitch = 0.98;
    // 下はボタンの上に駐車場の手前のはし、横は駐車場の幅。はみ出す分は行列の奥が見える
    const t = Math.tan((c.fov * Math.PI) / 360), low = LOT.Z + 0.35, high = -16.4, pad = (b.height < 600 ? 70 : 98) / b.height; let d = 5.75 / (t * c.aspect), z = 0; const set = () => { c.position.set(0, Math.sin(this.pitch) * d, z + Math.cos(this.pitch) * d); c.lookAt(0, 0, z); c.updateProjectionMatrix(); c.updateMatrixWorld(); }, Y = (w) => (1 - new T.Vector3(0, 0, w).project(c).y) / 2;
    for (let k = 0; k < 6; k++) { for (let i = 0; i < 12; i++) { set(); z += (Y(low) - (1 - pad)) * d * 0.42; } set(); if (Y(high) < (b.height < 600 ? 40 : 62) / b.height) d *= 1.05; else break; }
    this.far = -12; while (this.far > -29 && Y(this.far) > -0.02) this.far -= 0.5; // これより奥の猫は見えないので描かない
  }
  level(n) { this.lite = n; this.fit(); }
  start(n) {
    this.n = n; this.stage = getJob(n); const g = (this.g = new Game(this.stage)); Object.assign(this, { done: false, tool: null, fast: 1, fly: [], bits: [], shift: [0, 0], join: {}, train: null, idle: 0, late: 0, saved: false }); this.world.clear();
    // バッグの少ない面では、画面いっぱいまで近づける
    let a = 9, b = -9, c = 9, d = -9; for (const v of g.vehicles) { const [x, z] = spin(v.x, v.z), q = v.ang + TURN, C = Math.abs(Math.cos(q)), S = Math.abs(Math.sin(q)), X = (v.len / 2) * C + 0.43 * S, Z = (v.len / 2) * S + 0.43 * C; a = Math.min(a, x - X); b = Math.max(b, x + X); c = Math.min(c, z - Z); d = Math.max(d, z + Z); }
    this.zo = { k: Math.min(1.75, 11 / (b - a), 9.8 / (d - c)), x: (a + b) / 2, z: (c + d) / 2, at: 0.02 }; this.gap = 0; this.sx = null; this.v = g.vehicles.map((v) => this.car(v)); this.pads = Array.from({ length: 8 }, (_, s) => this.pad(s)); this.lay(1); this.fit(); this.on.hud();
  }
  car(v) {
    const G = new T.Group(), body = new T.Group(), [x0, z0] = spin(v.x, v.z), { k } = this.zo, x = (x0 - this.zo.x) * k, z = (z0 - this.zo.z) * k + this.zo.at; this.world.add(G); G.add(body); G.position.set(x, 0, z); G.scale.setScalar(k); G.rotation.y = -v.ang - TURN; const o = { v, G, body, x, z, yaw: -v.ang - TURN, bump: 0, pop: 0, shake: 0, open: 0, arrow: 1 };
    if (v.hidden) { o.q = new T.Mesh(this.sq, this.what); o.q.scale.set(0.66, 1, 0.66); o.q.position.y = 0.87; o.q.rotation.y = -o.yaw; o.q.renderOrder = 2; body.add(o.q); } return o;
  }
  dye(o) { if (o.q) { o.body.remove(o.q); o.q = null; } o.v.hidden = false; o.pop = 1; }
  // 待つ場所。使える所は広く、まだ使えない所は細い「＋」の枠にして、右に並べる
  lay(u) {
    const g = this.g, L = []; if (g.slots[VIP] >= 0) L.push(VIP); for (let s = 0; s < MAX_SLOTS; s++) L.push(s); const more = MAX_SLOTS - g.open, PLUS = 1.08, gap = Math.min(1.78, (11.1 - more * PLUS) / (L.length - more)), first = !this.sx; this.sx ??= Array(8).fill(null); this.tx ??= []; this.tx.length = 0; this.gap += (gap - this.gap) * (first ? 1 : u);
    let x = -((L.length - more) * gap + more * PLUS) / 2; for (const s of L) { const w = s === VIP || s < g.open ? gap : PLUS; this.tx[s] = x + w / 2; x += w; }
    for (let s = 0; s < 8; s++) this.sx[s] = this.tx[s] === undefined ? null : this.sx[s] === null ? this.tx[s] : this.sx[s] + (this.tx[s] - this.sx[s]) * u;
  }
  size(o) { const w = (this.gap - 0.34) / 0.86, d = DEEP[o.v.size] * Math.min(1, w / 1.9); return (o.sz = { x: d / o.v.len, y: Math.min(w, 1.8), z: w, d }); } // 止まっている時の大きさ
  pad(s) {
    const vip = s === VIP, face = (plus) => (this.shapes[plus ? 'plus' : vip ? 'vip' : 'pad'] ??= paint(texture(canvas(plus ? 96 : 128, 224, (g, w) => { g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.roundRect(7, 7, w - 14, 210, 20); g.fillStyle = plus ? 'rgba(92,54,48,.34)' : vip ? '#d9a514' : '#7b5163'; g.fill(); g.lineWidth = 7; if (plus) g.setLineDash([20, 16]); g.strokeStyle = plus ? '#fff0d8' : vip ? '#ffe45e' : '#fffaf3'; g.stroke(); g.setLineDash([]); if (plus) for (const [l, k] of [[27, '#3c5a34'], [16, '#86ee6c']]) { g.strokeStyle = k; g.lineWidth = l; g.beginPath(); g.moveTo(48, 86); g.lineTo(48, 138); g.moveTo(24, 112); g.lineTo(72, 112); g.stroke(); } })))), m = new T.Mesh(this.sq, face(false)); m.renderOrder = -3; m.visible = false; const lc = canvas(256, 128), lt = texture(lc), label = new T.Mesh(new T.PlaneGeometry(1.5, 0.75), paint(lt, { depthTest: false })); label.renderOrder = 9; label.visible = false; this.world.add(m, label); return { s, face, lc, lt, m, label, num: '' };
  }
  drawPad(p) {
    const g = this.g, x = this.sx[p.s]; p.m.visible = x !== null; if (x === null) { p.label.visible = false; return; } p.m.position.set(x, 0.035, PARK + 0.12); const plus = p.s !== VIP && p.s >= g.open; p.m.material = p.face(plus); p.m.scale.set((plus ? 1.08 : this.gap) - 0.1, 1, 2.95); if (plus) { p.label.visible = false; return; }
    const id = g.slots[p.s], v = id >= 0 ? g.vehicles[id] : null, n = v && v.state === 'parked' ? Math.max(0, v.cap - v.count - v.incoming) : 0; p.label.visible = n > 0; if (!n) return; if (n !== p.num) { p.num = n; const c = p.lc.getContext('2d'); c.setTransform(1.6, 0, 0, 1.6, 0, 0); c.clearRect(0, 0, 160, 80); c.fillStyle = '#fffaf3'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.roundRect(32, 9, 96, 60, 29); c.fill(); c.stroke(); c.fillStyle = INK; c.font = '400 45px "Mochiy Pop One","Zen Maru Gothic",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 80, 42); p.lt.needsUpdate = true; }
    const o = this.v[id], s = o.sz || this.size(o); p.label.position.set(x, s.y * 0.95, o.G.position.z - s.d * 0.36); p.label.scale.setScalar(Math.min(1, this.gap / 2)); p.label.quaternion.copy(this.cam.quaternion);
  }
  screen(x, y, z) { const v = new T.Vector3(x, y, z).project(this.cam), b = this.cv.getBoundingClientRect(); return [b.left + ((v.x + 1) / 2) * b.width, b.top + ((1 - v.y) / 2) * b.height]; }
  press(cx, cy) {
    if (!this.g || this.done || this.lock) return; const b = this.cv.getBoundingClientRect(), rc = (this.rc ??= new T.Raycaster()); rc.setFromCamera(new T.Vector2(((cx - b.left) / b.width) * 2 - 1, -((cy - b.top) / b.height) * 2 + 1), this.cam); const P = (h) => { const o = rc.ray.origin, d = rc.ray.direction, t = (h - o.y) / d.y; return [o.x + d.x * t, o.z + d.z * t]; };
    const [x, z] = P(0.5 * this.zo.k); if (z < ROAD + 0.5) { const [px, pz] = P(0); if (Math.abs(pz - PARK) < 1.8 && this.g.open < MAX_SLOTS && px > this.sx[this.g.open] - 0.54) this.on.more(); return; } const { k, x: X, z: Z, at } = this.zo, v = this.g.vehicleAt(...unspin(x / k + X, (z - at) / k + Z)); if (v) this.tap(v.id);
  }
  tap(id) {
    this.idle = 0; const g = this.g, o = this.v[id]; if (this.tool === 'lift') { this.tool = null; if (!g.canLift()) return this.on.tip('待つ場所が、いっぱいだよ'); if (o.v.hidden) this.dye(o); const r = g.lift(id); this.drive(o, r.slot, true); this.on.used('lift'); return; }
    const r = g.tap(id);
    if (r.type === 'blocked') { o.bump = 0.42; o.far = (Math.min(r.dist, 1.4) + 0.07) * this.zo.k; if (this.v[r.blocker]) this.v[r.blocker].shake = 0.35; play.no(); if (o.v.hidden) this.on.tip('道があくと、色が分かるよ'); }
    else if (r.type === 'noslot') { o.shake = 0.35; play.no(); this.on.tip('待つ場所が、いっぱいだよ'); }
    else if (r.type === 'go') { this.drive(o, r.slot); play.go(); for (let i = 0; i < 4; i++) this.bit(18, o.x, 0.1, o.z, 0.9); }
  }
  drive(o, s, lift) {
    this.lay(0); const v = o.v, X = this.tx[s], PZ = PARK + 1.1 - this.size(o).d / 2, p = [o.x, o.z], [dx, dz] = spin(...DIRS[v.dir]); if (lift) { o.lift = 0; o.from = p; o.to = [X, PZ]; play.make(); return; }
    // 向いている方へまっすぐ出て、駐車場の外をまわり、上の道から待つ場所へ
    const BX = 5.55, BZ = LOT.Z + 0.75, tx = dx > 0 ? (BX - p[0]) / dx : (-BX - p[0]) / dx, tz = dz > 0 ? (BZ - p[1]) / dz : (ROAD + 0.1 - p[1]) / dz, t = Math.min(tx, tz), E = [p[0] + dx * t, p[1] + dz * t], path = [p, E];
    if (tz <= tx && dz < 0) { /* 上の道へ直接 */ } else if (tx < tz) path.push([Math.sign(dx) * BX, ROAD]); else { const k = E[0] < 0 ? -1 : 1; path.push([k * BX, BZ], [k * BX, ROAD]); }
    path.push([X, ROAD], [X, PZ]);
    const q = [path[0]]; for (let i = 1; i < path.length - 1; i++) { const [a, b, c] = [path[i - 1], path[i], path[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), M = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(0.85, L / 2, M / 2); if (r < 0.03) continue; const A = [b[0] - ((b[0] - a[0]) / L) * r, b[1] - ((b[1] - a[1]) / L) * r], C = [b[0] + ((c[0] - b[0]) / M) * r, b[1] + ((c[1] - b[1]) / M) * r]; for (let k = 0; k <= 7; k++) { const t = k / 7; q.push([(1 - t) ** 2 * A[0] + 2 * t * (1 - t) * b[0] + t * t * C[0], (1 - t) ** 2 * A[1] + 2 * t * (1 - t) * b[1] + t * t * C[1]]); } } q.push(path.at(-1));
    const d = [0]; for (let i = 1; i < q.length; i++) d.push(d[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); Object.assign(o, { path: q, d, run: 0, vel: 3, clearAt: t + v.len * 0.5 * this.zo.k });
  }
  use(k) {
    if (this.done) return false; const g = this.g; if (k === 'slot') { if (!g.addSlot()) return this.on.tip('これ以上は、ふやせないよ'), false; play.make(); return true; }
    if (k === 'mix') { const c = g.shuffleColors(); if (!c.length) return this.on.tip('まぜられるバッグがないよ'), false; for (const id of c) { const o = this.v[id]; if (o.v.hidden) o.pop = 1; else this.dye(o); } play.ring(); return true; }
    this.tool = this.tool === 'lift' ? null : 'lift'; if (this.tool) this.on.tip('つり上げるバッグをタップ'); return null;
  }
  resume() { this.done = false; }
  bit(k, x, y, z, s = 1, v = 1.4) { if (this.bits.length > (this.lite ? 28 : 70) || (calm && this.bits.length > 6)) return; const a = Math.random() * 6.28, q = Math.random() * v; this.bits.push({ k, x: x + Math.cos(a) * 0.3, y, z: z + Math.sin(a) * 0.3, vx: Math.cos(a) * q, vy: k === 19 ? 2.4 + Math.random() * 2.4 : 0.7, vz: Math.sin(a) * q, l: 0, L: 0.45 + Math.random() * 0.35, s, r: Math.random() * 6 }); }
  // 描くのが追いつかない時は、画面の細かさを少しずつ下げる
  watch(dt) { if (this.lock || this.done || dt <= 0) return; this.late = dt > 0.0235 ? this.late + dt : Math.max(0, this.late - dt * 0.7); if (this.late > 1.2 && this.res > 0.6) { this.late = -1; this.res *= 0.84; this.fit(); } }
  frame(dt) {
    const g = this.g; if (!g) return; this.watch(dt); this.lay(1 - Math.exp(-dt * 9)); if (!this.done && !this.lock) dt *= this.fast || 1; this.time += dt; this.idle += dt; const t = this.time;
    if (!this.done && !this.lock) for (const e of g.update(dt)) { if (e.type === 'feed') { this.shift[e.side]++; this.join[e.k] = { s: e.side, t: 0 }; continue; } const p = loopPoint(e.u + (this.train ? this.train.dl[e.k] : 0) * RULE.sp + zig(e.lane)), w = (e.lane - 1.5) * LOOP.laneW; this.fly.push({ c: e.color, id: e.id, x: p.x - p.tz * w, z: p.z + p.tx * w, lane: e.lane, t: -0.07 * e.lane }); }
    for (const o of this.v) {
      const v = o.v; if (o.gone) continue; const G = o.G; let hop = 0, sx = 1, sy = 1, tilt = 0;
      if (v.hidden && v.state === 'board' && g.canExit(v.id)) { this.dye(o); play.pop(3); for (let i = 0; i < 5; i++) this.bit(19, o.x, 0.7, o.z, 0.5); }
      if (o.path) { const L = o.d.at(-1); o.vel = Math.min(15, o.vel + 28 * dt, 3 + Math.sqrt(Math.max(0, L - o.run)) * 6); o.run += o.vel * dt; if (o.run > o.clearAt) g.leftBoard(v.id); let i = 1; while (i < o.d.length - 1 && o.d[i] < o.run) i++; const u = clamp((o.run - o.d[i - 1]) / (o.d[i] - o.d[i - 1] || 1)), a = o.path[i - 1], b = o.path[i]; G.position.set(a[0] + (b[0] - a[0]) * u, 0, a[1] + (b[1] - a[1]) * u); const want = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); let q = want - G.rotation.y; q = Math.atan2(Math.sin(q), Math.cos(q)); G.rotation.y += q * Math.min(1, dt * 20); tilt = clamp(q, -1, 1) * 0.2; hop = Math.abs(Math.sin(o.run * 2.2)) * 0.13; if (Math.random() < dt * 22) this.bit(18, G.position.x - Math.cos(G.rotation.y) * v.len * 0.5, 0.05, G.position.z + Math.sin(G.rotation.y) * v.len * 0.5, 0.55, 0.4); if (o.run >= L) { o.path = null; o.spin = 0; g.arrived(v.id); } else this.grow(o, ease(clamp((o.run / L - 0.55) / 0.45))); }
      else if (o.spin !== undefined) { o.spin += dt / 0.4; const u = ease(clamp(o.spin)); G.rotation.y = REST + Math.PI * (1 + u); G.position.y = Math.sin(clamp(o.spin) * Math.PI) * 0.9; if (o.spin >= 1) { o.spin = undefined; G.rotation.y = REST; G.position.y = 0; o.pop = 0.8; play.land(); for (let i = 0; i < 4; i++) this.bit(18, G.position.x, 0.05, PARK + 1.1, 0.9, 1.4); } }
      else if (o.lift !== undefined) { o.lift += dt / 0.9; const u = ease(clamp(o.lift)); G.position.set(o.from[0] + (o.to[0] - o.from[0]) * u, Math.sin(clamp(o.lift) * Math.PI) * 3, o.from[1] + (o.to[1] - o.from[1]) * u); this.grow(o, u); let q = REST - o.yaw; q = Math.atan2(Math.sin(q), Math.cos(q)); G.rotation.y = o.yaw + q * u; if (o.lift >= 1) { o.lift = undefined; G.position.y = 0; g.arrived(v.id); o.pop = 1; play.land(); } }
      else if (o.up !== undefined) { o.up += dt; const u = clamp((o.up - 0.4) / 1.1); o.balloon.scale.setScalar(0.2 + ease(clamp(o.up / 0.4)) * 0.8); G.position.y = u * u * 15; G.position.x = o.x0 + Math.sin(u * 4) * 0.5 * u; tilt = Math.sin(o.up * 5) * 0.07; if (u > 0.2 && v.state !== 'gone') g.departed(v.id); if (u >= 1) { o.gone = true; G.visible = false; } } // 満員。風船で空へ
      if (v.slot >= 0 && !o.path && o.lift === undefined && o.up === undefined && this.sx[v.slot] !== null) { this.grow(o, 1); G.position.x = this.sx[v.slot]; G.position.z = PARK + 1.1 - o.sz.d / 2; }
      if (o.bump > 0) { o.bump -= dt; const k = o.bump > 0 ? Math.sin(clamp(1 - o.bump / 0.42) * Math.PI) * o.far : 0, [dx, dz] = spin(...DIRS[v.dir]); if (v.state === 'board') G.position.set(o.x + dx * k, 0, o.z + dz * k); }
      if (o.pop > 0) { o.pop = Math.max(0, o.pop - dt * 3.2); const k = Math.sin((1 - o.pop) * 9) * o.pop * 0.16; sx = 1 + k; sy = 1 - k; } if (o.shake > 0) o.shake -= dt; const parked = v.state !== 'board' && v.state !== 'exiting', wide = v.state === 'parked' && o.spin === undefined && v.count < v.cap ? 1 : 0; o.open += (wide - o.open) * Math.min(1, dt * (wide ? 8 : 14)); o.arrow += ((parked ? 0 : 1) - o.arrow) * Math.min(1, dt * 12);
      o.body.scale.set(sx, sy, sx); o.body.rotation.x = tilt; o.body.position.set(o.shake > 0 ? Math.sin(o.shake * 60) * 0.05 : 0, hop, 0);
      if (v.count) { const n = Math.floor(v.count / 4), ry = G.rotation.y, C = Math.cos(ry), S = Math.sin(ry), B = G.scale; for (let i = 0; i < n; i++) { const door = i < 2, m = i - 2, lx = door ? (v.len / 2) * B.x + 0.15 : (m & 2 ? -0.32 : 0.28) + 0.05, lz = (i & 1 ? 0.27 : -0.27) * Math.min(1, B.z / 1.9), bob = Math.sin(t * 2.4 + i * 1.7 + v.id) * 0.02; this.cat(v.color, G.position.x + C * lx + S * lz, G.position.y + (door ? 0.2 * B.y : 0.83 * B.y - 0.42) * sy + bob, G.position.z - S * lx + C * lz, ry + Math.PI / 2, t * 2 + i, 0.05, 1.3); } } // 4匹入るごとに1匹が顔を出す。入口に2匹、あとは屋根から
      if (this.tool === 'lift' && v.state === 'board') o.body.position.y += Math.abs(Math.sin(t * 6 + v.id)) * 0.1; else if (this.idle > 7 && !this.done && v.state === 'board' && g.canExit(v.id) && g.ring.includes(v.color)) o.body.position.y += Math.abs(Math.sin(t * 6)) * 0.16;
    }
    // お客さん：輪と、左右の行列
    const { lanes: K, N, sp, laneW } = LOOP, go = this.done ? 0 : 1, START = 1.78, show = (c, x, z, yaw, a, w, D) => this.cat(c, x, 0, z, yaw, a, w, CAT, 0, D);
    // 輪の猫は、1本の列につめて歩く。空きは先頭の前に1つにまとめる（dl=ルール上の場所からのずれ）。先頭を決めて、そこから後ろへ順に詰めるので、歩く速さがそろう
    { const R = g.ring, M = (k) => ((k % N) + N) % N, first = !this.train, tr = (this.train ??= { dl: new Float32Array(N), head: 0, base: 0 }), dl = tr.dl; if (first) { let run = 0, best = -1; for (let i = 0; i < N * 2; i++) { const k = M(-i); if (R[k] < 0) run++; else { if (run > best) { best = run; tr.head = k; } run = 0; } } }
      if (R[tr.head] < 0) for (let i = 1; i < N; i++) { const k = M(tr.head - i); if (R[k] >= 0) { tr.head = k; tr.base = dl[k]; break; } }
      let holes = 0, sum = 0, n = 0, ahead = 99; for (let i = 0; i < N; i++) { const k = M(tr.head - i); if (R[k] < 0) { holes++; dl[k] = 0; continue; } const J = this.join[k], to = tr.base + holes; sum += holes; n++; if (first || (J && !J.t)) dl[k] = to; else { const e = (to - dl[k]) * Math.min(1, dt * 4.5); dl[k] += clamp(e, -7 * dt, 7 * dt); } const over = dl[k] - i - (ahead - 0.9); if (over > 0 && !first) dl[k] -= Math.min(over * Math.min(1, dt * 14), dt * 8); ahead = dl[k] - i; }
      if (n) { const to = -sum / n; if (first) { for (let k = 0; k < N; k++) if (R[k] >= 0) dl[k] += to - tr.base; tr.base = to; } else tr.base += clamp(to - tr.base, -0.7, 0.7) * dt; } }
    for (let k = 0; k < N; k++) { const c = g.ring[k], J = this.join[k]; if (J && (J.t += dt / (J.len ??= 0.34 + Math.abs(this.train.dl[k]) * 0.06)) >= 1) delete this.join[k]; if (c < 0) continue; for (let l = 0; l < K; l++) { const p = loopPoint((k + g.offset + this.train.dl[k]) * sp + zig(l)), q = J && J.t < 1 ? lanePoint(J.s, START - zig(l) * (J.s ? -1 : 1)) : null, u = q ? ease(J.t) : 1, w = (l - 1.5) * laneW; let x = p.x - p.tz * w, z = p.z + p.tx * w, yaw = Math.atan2(p.tx, p.tz); if (q) { const y0 = Math.atan2(q.fx, q.fz), dy = yaw - y0; yaw = y0 + Math.atan2(Math.sin(dy), Math.cos(dy)) * u; const e = J.s ? -w : w; x = q.x + q.nx * e + (x - q.x - q.nx * e) * u; z = q.z + q.nz * e + (z - q.z - q.nz * e) * u; } show(c, x, z, yaw, t * 13 + k * 1.9 + l * 0.8, go); } }
    // 左右の行列。1列＝同じ色の4匹
    for (const s of [0, 1]) { this.shift[s] = Math.max(0, this.shift[s] - dt * Math.max(5, this.shift[s] * 7)); const Q = g.side[s], from = g.fed[s], n = Math.min(24, Q.length - from), walk = this.shift[s] > 0.02; for (let j = 0; j < n; j++) { for (let l = 0; l < K; l++) { const p = lanePoint(s, START + (j + this.shift[s]) * sp - zig(l)), w = (l - 1.5) * laneW; show(Q[from + j], p.x + p.nx * w, p.z + p.nz * w, Math.atan2(p.fx, p.fz), t * (walk ? 13 : 2.4) + j * 1.7 + l * 0.9, walk ? 1 : 0.16, j > 2 ? this.D2 : this.D); } } }
    // バッグへ：手前へ跳ぶ → 着地して振り向く → たおれたふたを上って、入口から入る
    for (const f of this.fly) {
      f.t += dt / 1.05; const o = this.v[f.id], P = o.G.position, u = f.t, s = o.sz, lat = (f.lane - 1.5) * 0.36, back = f.lane & 1 ? 0.24 : 0, z0 = P.z + s.d / 2 + 0.62 + back, ax = P.x + lat;
      if (u < 0.5) { const q = clamp(u / 0.5), dx = ax - f.x, dz = z0 - f.z; this.cat(f.c, f.x + dx * q, Math.sin(q * Math.PI) * 2.5, f.z + dz * q, Math.atan2(dx, dz), q * 9, q ? 1 : 0.1, CAT, Math.sin(q * 6.28) * 0.16); }
      else { const turn = ease(clamp((u - 0.5) / 0.14)), go = clamp((u - 0.6) / 0.4); this.cat(f.c, ax - lat * 0.45 * go, u < 0.58 ? -0.05 * Math.sin(((u - 0.5) / 0.08) * Math.PI) : clamp(go * 1.5) * 0.2 * s.y, z0 - go * (0.95 + back), Math.PI * turn * (f.lane & 1 ? 1 : -1), u * 34, go ? 1.2 : 0.2); }
      if (f.t >= 1) { o.pop = Math.max(o.pop, 0.5); if (o.v.count % 2 === 0) play.pop(Math.min(8, o.v.count >> 1)); if (g.boarded(f.id)) this.leave(o); } }
    this.fly = this.fly.filter((f) => f.t < 1); this.bits = this.bits.filter((b) => (b.l += dt) < b.L); for (const b of this.bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.k === 19) b.vy -= 8 * dt; const u = b.l / b.L; this.put(b.k, b.x, b.y, b.z + 0.3, b.s * (b.k === 18 ? 0.5 + u * 0.6 - u * u * 0.8 : 1 - u * u), 1, b.k === 19 ? b.r + u * 4 : 0); }
    for (const p of this.pads) this.drawPad(p); this.flush(); this.pack(); if (this.puff && t > 0.3) { this.scene.remove(this.puff); this.puff = null; }
    if (!this.done && !this.fly.length) { const s = g.status(); if (s === 'clear' && this.v.every((o) => o.gone || o.up > 0.9)) { this.done = true; this.on.win(this.stage.rank, this.v.length); } else if (s === 'over') { this.done = true; this.on.lose(g.remaining); } }
    this.r.render(this.scene, this.cam);
  }
  grow(o, u) { const s = this.size(o), k = this.zo.k; o.G.scale.set(k + (s.x - k) * u, k + (s.y - k) * u, k + (s.z - k) * u); }
  balloon() { const g = (this.shapes.balloon ??= fuse([[-0.34, 2.5, '#ff6f9c'], [0.34, 2.55, '#ffd84a'], [0, 2.9, '#5fd3ee']].flatMap(([x, y, c]) => [[ball(0.38, 1, 1.14, 1), c, 0, y, x, 1], [cone(0.07, 0.1, 6), c, 0, y - 0.45, x], [tube(0.014, y - 1.3, 5), '#fffaf3', 0, (y + 0.45) / 2, x * 0.5]]))), b = new T.Group(); b.add(new T.Mesh(g, this.cel), new T.Mesh(g, this.thin)); return b; }
  leave(o) {
    const v = o.v, G = o.G; this.g.depart(v.id); o.up = 0; o.x0 = G.position.x; const b = (o.balloon = this.balloon()); G.add(b); b.scale.setScalar(0.2); play.full(); for (let i = 0; i < 9; i++) this.bit(19, G.position.x, 1.4, G.position.z, 0.8, 2.6); this.on.coin(...this.screen(G.position.x, 1.2, G.position.z));
  }
}
