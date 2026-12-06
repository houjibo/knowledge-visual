const assert=require('node:assert/strict');const M=require('../math/high/assets/complex-coordinate-model');
for(const [a,b,wanted]of [[1.5,.5,'1.5+0.5i'],[-1.5,-.5,'-1.5−0.5i'],[2,1,'2+1i'],[-0,-0,'0+0i'],[0,-.5,'0−0.5i']])assert.equal(M.format(a,b),wanted);
assert.equal(M.format(-2,4,1),'-2.0+4.0i');assert.equal(M.format(-.001,-.001,1),'0.0+0.0i');assert.equal(M.format(1,Infinity),'未定义');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
function inside(view,point){const x=350+point.a*view.scale,y=250-point.b*view.scale;assert.ok(x>=39.999999&&x<=660.000001&&y>=39.999999&&y<=460.000001,JSON.stringify({point,x,y,view}));}
let points=0;
for(const a of [-5,-4.5,-.5,0,.5,4.5,5])for(const b of [-5,-4.5,-.5,0,.5,4.5,5]){
 const z={a,b};const plane=M.view('plane',z,{a:0,b:0});inside(plane,z);inside(plane,{a,b:-b});assert.ok(plane.scale<=50&&plane.scale>0);assert.ok(plane.gridStep*plane.scale>=30-1e-9);
 for(const w of [{a:5,b:5},{a:-5,b:-5},{a:5,b:-5},{a:-5,b:5},{a:.5,b:-.5}]){const view=M.view('ops',z,w);for(const p of [z,w,{a:a+w.a,b:b+w.b}]){inside(view,p);points++;}}
 for(const factor of [.5,1,1.5,3]){const view=M.view('rotate',z,{a:0,b:0},factor);for(const angle of [-Math.PI,-Math.PI/2,0,Math.PI/2,Math.PI])for(const t of [0,.1,.5,.9,1]){const k=1+(factor-1)*t,c=Math.cos(angle*t),s=Math.sin(angle*t);inside(view,{a:(a*c-b*s)*k,b:(a*s+b*c)*k});points++;}}
}
near(M.view('plane',{a:2,b:1},{a:0,b:0}).scale,50);near(M.view('rotate',{a:1,b:0},{a:0,b:0},2).scale,50);
const large=M.view('ops',{a:5,b:5},{a:5,b:5});near(large.scale,21);assert.equal(large.gridStep,2);
for(const args of [['bad',{a:0,b:0},{a:0,b:0}],['plane',{a:5.5,b:0},{a:0,b:0}],['rotate',{a:1,b:0},{a:0,b:0},0],['plane',{a:NaN,b:0},{a:0,b:0}]])assert.throws(()=>M.view(...args),RangeError);
console.log(`Complex coordinates: exact half-step/default and explicit formatting, ${points} independently transformed endpoints, common windows, nice grids and zero/invalid boundaries passed.`);
