const assert = require('node:assert/strict');
const M = require('../math/high/assets/statistics-data-model');
const near = (a, b) => assert.ok(Math.abs(a-b) < 1e-8, `${a} != ${b}`);
assert.deepEqual(M.allocate([14,14,12],8),{ideal:[2.8,2.8,2.4],counts:[3,3,2],total:40,n:8});
assert.deepEqual(M.allocate([20,10,10],8).counts,[4,2,2]);
assert.deepEqual(M.allocate([1,1,1],2).counts,[1,1,0]);
let allocations=0;
for(let a=0;a<=6;a++)for(let b=0;b<=6;b++)for(let c=0;c<=6;c++)for(let n=0;n<=a+b+c;n++){
  const sizes=[a,b,c],before=sizes.slice(),r=M.allocate(sizes,n);allocations++;
  assert.deepEqual(sizes,before);assert.equal(r.counts.reduce((s,x)=>s+x,0),n);
  r.counts.forEach((v,i)=>{assert.ok(Number.isInteger(v)&&v>=0&&v<=sizes[i]);assert.ok(Math.abs(v-(a+b+c?sizes[i]*n/(a+b+c):0))<1+1e-12);});
  // If a layer receives its ceiling, its remainder cannot be smaller than an unrounded-up layer.
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(r.counts[i]>Math.floor(r.ideal[i])&&r.counts[j]===Math.floor(r.ideal[j]))assert.ok(r.ideal[i]%1>=r.ideal[j]%1-1e-12);
}
const subsets=new Map();
for(let j=0;j<3;j++)for(let k=0;k<2;k++){const values=[(j+.5)/3,(k+.5)/2];const x=M.sample(3,2,()=>values.shift());const key=x.join(',');subsets.set(key,(subsets.get(key)||0)+1);}
assert.deepEqual([...subsets.values()].sort(),[2,2,2]);
for(const random of [()=>0,()=>.5,()=>1-Number.EPSILON]){const sample=M.sample(40,8,random);assert.equal(new Set(sample).size,8);assert.ok(sample.every(x=>x>=0&&x<40));}
const data=[0,1,2,3,4,5,6,7];const before=data.slice();const s=M.summarize(data,4);
assert.deepEqual(s.counts,[2,2,2,2]);near(s.mean,3.5);near(s.median,3.5);near(s.variance,5.25);assert.deepEqual(data,before);
let histograms=0;
for(let n=1;n<=50;n++)for(let bins=1;bins<=16;bins++){
 const values=Array.from({length:n},(_,i)=>(i*17%31)-15),r=M.summarize(values,bins);histograms++;
 const reference=Array(bins).fill(0);for(const x of values){let index=r.intervals.findIndex((v,i)=>x>=v.lower&&(x<v.upper||i===bins-1&&x<=v.upper));assert.ok(index>=0);reference[index]++;}
 assert.deepEqual(r.counts,reference);near(r.frequencies.reduce((a,b)=>a+b,0),1);near(r.density.reduce((a,b)=>a+b*r.width,0),1);near(r.mean,values.reduce((s,x)=>s+x,0)/n);
 const alt=M.summarize(values,bins===16?1:bins+1);near(alt.mean,r.mean);near(alt.variance,r.variance);near(alt.median,r.median);
}
const constant=M.summarize([50,50,50],8);assert.equal(constant.constant,true);near(constant.width,.125);near(constant.variance,0);assert.ok(constant.density.every(Number.isFinite));assert.equal(constant.counts.reduce((a,b)=>a+b,0),3);
assert.deepEqual(M.summarize([0,1,2,3,4],4).counts,[1,1,1,2]);
for(const bad of [[],[NaN],[Infinity],[1000001],['2']])assert.throws(()=>M.summarize(bad,8),RangeError);
assert.throws(()=>M.allocate([14,14,12],41),RangeError);assert.throws(()=>M.allocate([-1],0),RangeError);assert.throws(()=>M.sample(3,2,()=>1),RangeError);
console.log(`Statistics data: ${allocations} independent allocation cases, 6 equiprobable shuffle paths, ${histograms} independent histograms, density normalization and fixed-data statistics passed.`);
