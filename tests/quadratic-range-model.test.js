const assert=require('node:assert/strict');
const model=require('../math/middle/assets/quadratic-range-model.js');
let count=0;
for(const a of [-2,-1,1,2]) for(let h=-3;h<=3;h++) for(let k=-2;k<=2;k++)
  for(let lo=-5;lo<=4;lo++) for(let hi=lo;hi<=5;hi++){
    const r=model.extrema(a,h,k,lo,hi);
    // Independent half-step sampling includes every integer vertex and both endpoints.
    const samples=Array.from({length:2*(hi-lo)+1},(_,i)=>{
      const x=lo+i/2;return {x,y:a*x*x-2*a*h*x+a*h*h+k};
    });
    const min=Math.min(...samples.map(p=>p.y)),max=Math.max(...samples.map(p=>p.y));
    assert.equal(r.min,min);assert.equal(r.max,max);
    assert.deepEqual(r.minAt,samples.filter(p=>p.y===min).map(p=>p.x));
    assert.deepEqual(r.maxAt,samples.filter(p=>p.y===max).map(p=>p.x));
    count++;
  }
assert.deepEqual(model.analyze('garden',1).minAt,[3,9]);
assert.deepEqual(model.analyze('garden',2).maxAt,[7]);
assert.deepEqual(model.analyze('cost',2).minAt,[4]);
assert.equal(model.extrema(0,1,2,0,2),null);
assert.equal(model.extrema(1,1,2,3,2),null);
assert.equal(model.extrema(1,NaN,2,0,2),null);
assert.equal(model.analyze('toString',0),null);
assert.equal(model.analyze('garden',3),null);
assert.ok(model.matches('9，3',[3,9]));
for(const raw of ['', '3,3','3,','3.5','3e0']) assert.equal(model.matches(raw,[3,9]),false);
console.log('Quadratic range: '+count+' independent continuous-domain extrema cases and input boundaries passed.');
