const assert = require('node:assert/strict');
const m = require('../chemistry/uni/assets/collision-model.js');
const expected = {40:['C','D','E','G'],60:['D','E','G'],80:['G']};
let cases=0;
for (const threshold of [40,60,80]) {
  assert.deepEqual(m.classify(threshold),expected[threshold]);
  for (let mask=0;mask<128;mask++) {
    const selected = ['A','B','C','D','E','F','G'].filter((_,i)=>mask & (1<<i));
    for (const reason of ['orientation','energy',null]) {
      assert.equal(m.check(threshold,selected,reason),
        selected.join('')===expected[threshold].join('') && reason==='orientation');
      cases++;
    }
  }
}
for (const value of [0,50,100,NaN,'60',null]) assert.equal(m.classify(value),null);
assert.equal(m.check(60,['D','E','G','G'],'orientation'),false);
assert.equal(m.check(60,['D','E','X'],'orientation'),false);
assert.equal(m.check(60,Array(3),'orientation'),false);
console.log('Collision theory: '+cases+' independent selections, threshold equality and invalid input checked.');
