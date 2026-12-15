const assert=require('node:assert/strict');
const model=require('../computer/uni/assets/search-general-average-model.js');
const search=require('../computer/uni/assets/search-cost-model.js');
const finite=require('../computer/uni/assets/search-average-model.js');
function equalRatio(a,b){assert.equal(BigInt(a.numerator)*BigInt(b.denominator),BigInt(b.numerator)*BigInt(a.denominator));}
function fraction(n,d=1){return {numerator:String(n),denominator:String(d)};}
let sizes=0;
for(let n=1;n<=1024;n++){
  const found=Array(n).fill(0),missing=Array(n+1).fill(0);
  function visit(lo,hi,depth){
    if(lo>hi){missing[lo-1]=depth;return;}
    const mid=Math.floor((lo+hi)/2);
    found[mid-1]=depth+1;
    visit(lo,mid-1,depth+1);visit(mid+1,hi,depth+1);
  }
  visit(1,n,0);
  const s=found.reduce((a,b)=>a+b,0),f=missing.reduce((a,b)=>a+b,0);
  for(let q=0;q<=4;q++){
    const r=model.analyze(n,q);
    assert.equal(r.foundSum,String(s));assert.equal(r.missingSum,String(f));
    equalRatio(r.linear,fraction(q*n*(n+1)/2+(4-q)*n*n,4*n));
    equalRatio(r.binary,fraction(q*s*(n+1)+(4-q)*f*n,4*n*(n+1)));
    equalRatio(r.found.binary,fraction(s,n));equalRatio(r.missing.binary,fraction(f,n+1));
  }
  if(n<=8){
    const r=model.analyze(n,2);
    const foundWeights=Array.from({length:2*n+1},(_,i)=>(i+1)%2===0?1:0);
    const missingWeights=foundWeights.map(x=>1-x);
    const a=finite.inspect(n,foundWeights),b=finite.inspect(n,missingWeights);
    equalRatio(r.found.binary,a.groups.all.expected.binary);
    equalRatio(r.missing.binary,b.groups.all.expected.binary);
    assert.equal(found.reduce((a,b)=>a+b,0),Array.from({length:n},(_,i)=>search.inspect(n,2*(i+1)).binary.visits).reduce((a,b)=>a+b,0));
  }
  sizes++;
}
for(const n of [1025,65535,65536,65537,999999,1000000]){
  // Memoize repeated subtree sizes for large inputs.
  const cache=new Map([[0,[0,0]]]);
  function memo(k){if(cache.has(k))return cache.get(k);const l=Math.floor((k-1)/2),r=k-1-l,
    [a,b]=memo(l),[c,d]=memo(r),v=[a+c+k,b+d+k+1];cache.set(k,v);return v;}
  const [s,f]=memo(n),r=model.analyze(n,3);
  assert.equal(r.foundSum,String(s));assert.equal(r.missingSum,String(f));
}
for(const args of [[0,0],[-1,1],[1.1,2],[1000001,2],[1,-1],[1,5],[1,1.5],[NaN,2]]) assert.equal(model.analyze(...args),null);
assert.ok(model.matches(' 50/8 ',model.analyze(8,2).linear));
assert.ok(model.matches('421/144',model.analyze(8,2).binary));
for(const raw of ['','0/0','-1','1.5','1/','1e3','1234567890123456789']) assert.equal(model.parseFraction(raw),null);
console.log('General average: '+sizes+' independent trees, five mixtures each, six large recurrences and finite search checks passed.');
