const assert=require('node:assert/strict');
const m=require('../math/middle/assets/quadratic-plot-model.js');
const expected=[
 {ys:[4,1,0,1,4],h:0,opening:'up'},
 {ys:[-15,-5,1,3,1],h:1,opening:'down'},
 {ys:[1,-1,1,7,17],h:-1,opening:'up'}
];
for(const [i,{ys,h,opening}] of expected.entries()){
 const c=m.cases[i];assert.deepEqual(m.xs.map(x=>m.value(c,x)),ys);assert.equal(m.axis(c),h);
 assert.equal(m.check(i,ys,h,opening),'correct');
 assert.equal(m.check(i,ys.map((v,j)=>j===0?v+1:v),h,opening),'points');
 assert.equal(m.check(i,ys,h+1,opening),'axis');
 assert.equal(m.check(i,ys,h,opening==='up'?'down':'up'),'opening');
}
assert.equal(m.check(0,['',1,0,1,4],0,'up'),'input');
