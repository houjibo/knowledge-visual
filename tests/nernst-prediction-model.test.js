'use strict';
const assert=require('node:assert/strict');
const m=require('../chemistry/uni/assets/nernst-prediction-model.js');
const close=(a,b,tolerance=1e-10)=>assert.ok(Math.abs(a-b)<tolerance,a+' != '+b);
let count=0;
for(const zinc of [0.001,0.01,0.1,1])for(const copper of [0.001,0.01,0.1,1]){
  const r=m.calculate(zinc,copper);
  const expected=1.1030-(8.314462618*298.15*Math.log(10)/(2*96485.33212))*Math.log10(zinc/copper);
  close(r.voltage,expected);close(r.freeEnergy,-2*96485.33212*expected/1000);
  assert.equal(r.comparison,zinc===copper?'equal':zinc>copper?'lower':'higher');
  assert.equal(r.direction,'forward');count++;
}
close(m.calculate(.10,.001).voltage,1.04384,.0001);
for(const x of [0,-1,NaN,Infinity,'1'])assert.throws(()=>m.calculate(x,1),RangeError);
assert.ok(Object.isFrozen(m.cases[0]));
console.log('Nernst prediction:',count,'concentration pairs and source example checked.');
