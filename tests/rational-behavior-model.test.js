const assert=require('node:assert/strict'),M=require('../ai/uni/assets/rational-behavior-model');
const expected=[['human','optimal'],['both','neither'],['optimal','human','neither'],['neither','optimal','human'],['both','optimal']];
let count=0;
for(let i=0;i<expected.length;i++)for(let j=0;j<expected[i].length;j++){assert.equal(M.classify(i,j),expected[i][j]);count++;}
assert.deepEqual(M.best(4),[0,1]);
for(const [i,j] of [[-1,0],[5,0],[0,-1],[0,2],[0,.5]])assert.throws(()=>M.classify(i,j),RangeError);
console.log('Rational behavior: '+count+' independent action classifications checked.');
