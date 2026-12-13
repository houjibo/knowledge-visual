const assert=require('node:assert/strict'),m=require('../chemistry/middle/assets/equation-mass-examples.js');
const expected=[
 {coefficients:[2,1,2],relative:[2,32,18],weights:[4,32,36]},
 {coefficients:[1,1,1],relative:[100,56,44],weights:[100,56,44]},
 {coefficients:[1,1,1,1],relative:[56,160,152,64],weights:[56,160,152,64]},
 {coefficients:[2,1,2],relative:[24,32,40],weights:[48,32,80]},
 {coefficients:[1,1,1,1],relative:[65,98,161,2],weights:[65,98,161,2]}
];
let cases=0;
for(const[i,p]of m.problems.entries()){
 const e=expected[i];assert.deepEqual(p.species.map(s=>s.coefficient),e.coefficients);assert.deepEqual(p.species.map(s=>s.relativeMass),e.relative);assert.deepEqual(p.species.map(s=>s.weight),e.weights);
 assert.ok(Object.isFrozen(p)&&Object.isFrozen(p.species));
 for(let a=0;a<e.weights.length;a++)for(let b=0;b<e.weights.length;b++){
  if(a===b){assert.equal(m.solve(i,a,b,'2').status,'same');continue;}
  for(let k=1;k<=8000;k++){
   const raw=String(k/8),out=m.solve(i,a,b,raw);
   const independentlyDerived=Number(BigInt(k)*BigInt(e.weights[b]))/Number(8n*BigInt(e.weights[a]));
   assert.equal(out.status,'ok');assert.ok(Math.abs(out.answer-independentlyDerived)<=Math.max(1,independentlyDerived)*1e-12);
   assert.ok(Number.isFinite(Number(out.display))&&Number(out.display)>0);assert.ok(Object.isFrozen(out));cases++;
  }
 }
 for(const raw of['',' ','0','0.0','-1','2g','Infinity','NaN','0x10','1e309','1e-400','2 3','1,2','9'.repeat(400)])assert.notEqual(m.solve(i,0,p.target,raw).status,'ok');
}
assert.equal(cases,336000);
assert.equal(m.solve(0,0,2,'2').display,'18.00');assert.equal(m.solve(1,0,1,'100').display,'56.00');
assert.equal(m.solve(0,0,2,'0.000001').display,'9.00e-6');assert.equal(m.solve(0,0,2,'1e308').status,'range');
assert.equal(m.solve(0,0,2,'1e309').status,'range');assert.equal(m.solve(0,0,2,'1e-400').status,'range');
assert.equal(m.solve(0,0,2,'+2.0e0').display,'18.00');assert.equal(m.solve(0,0,2,'.5').display,'4.50');
for(const x of[Number.MIN_VALUE,1e-310,0.001,0.01,1e6,1e307,Number.MAX_VALUE]){const d=m.formatMass(x);assert.ok(Number.isFinite(Number(d))&&Number(d)>0);}
for(const x of[0,-1,NaN,Infinity])assert.equal(m.formatMass(x),null);
for(const args of[[-1,0,1,'2'],[0,-1,2,'2'],[0,0,99,'2'],['0',0,2,'2']])assert.equal(m.solve(...args).status,'selection');
assert.equal(m.problems[0].species[0].relativeMass,2);assert.equal(m.problems[0].species[2].relativeMass,18);
console.log(`Mass examples: ${cases} independently derived ratio cases, five separate coefficient/relative-mass/weight tables, raw grammar, finite range, nonzero display and immutable data passed.`);
