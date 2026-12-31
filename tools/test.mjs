import assert from 'node:assert';
import { Game } from '../engine.js'; import { level } from '../levels.js'; import { smart, dumb, play } from './bots.mjs';
const mk=(map,o={})=>new Game({w:map[0].length,h:map.length,colors:3,map,goals:{},moves:30,...o},5);
const set=(g,rows)=>rows.forEach((r,y)=>[...r].forEach((c,x)=>{g.grid[y][x]=/\d/.test(c)?{k:'cat',c:+c}:c==='n'?{k:'mouse'}:c==='w'?{k:'web'}:null}));
let g=mk(['....','....','....','....'],{goals:{mouse:1}}); set(g,['0121','1210','000n','1212']);
g.tap(0,2);assert.equal(g.goals.mouse,0,'隣で捕まる');
g=mk(['....','....','....','....'],{goals:{mouse:1}}); set(g,['0121','12n0','1210','0002']); g.tap(0,3); g.settle(); let e=g.after(); assert.equal(e[0].e,'flee'); const[a,b]=e[0].to; assert.equal(g.at(a,b).k,'mouse'); assert.equal(g.after().length,0,'2度呼んでも動かない');
g=mk(['....','....','....','....'],{goals:{web:1}}); set(g,['w121','1210','1210','0002']); g.tap(0,3); g.settle(); e=g.after(); assert(e.some(v=>v.e==='grow')); assert.equal(g.goals.web,2);
g=mk(['....','....','....','....'],{goals:{web:2}}); set(g,['0121','1210','w21w','0002']); g.tap(0,3); assert.equal(g.goals.web,1); g.settle(); assert.equal(g.after().length,0,'ほどけば広がらない');
// 不変条件：目標の数と盤の数が一致、save/load
let N=0; const inv=(g)=>{N++;let m=0,w=0,b=0;g.grid.forEach((r,y)=>r.forEach((p,x)=>{if(g.hole[y][x])assert(!p);if(p?.k==='mouse')m++;if(p?.k==='web')w++;if(p?.k==='box')b++}));assert.equal(m,g.goals.mouse||0);assert.equal(w,g.goals.web||0);assert.equal(b,g.goals.box||0);const c=Game.load(g.lv,JSON.parse(JSON.stringify(g.save())));const z=(o)=>{const s=JSON.parse(JSON.stringify(o.save()));s.a|=0;return JSON.stringify(s)};assert(z(c)===z(g),"save")};
for(let i=0;i<40;i++){const map=['........','........','..n..n..','........','ww....ww','bb.oo.bb','mm.mm.mm','........'];const lv={w:8,h:8,colors:4,map,goals:{mouse:2,web:4,box:4,balloon:2,mat:6},moves:50};play(lv,i,dumb,50,inv);if(i<6)play(lv,i,smart,50,inv)}
for(let n=21;n<=50;n++)for(let i=0;i<8;i++)play(level(n),i,dumb,60,inv);
const t=Date.now();for(let i=0;i<20;i++)play(level(25),i,smart,60);console.log('ok',N,'手検査 / 賢いAI 20回',Date.now()-t,'ms');
