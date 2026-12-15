const assert = require('node:assert/strict');
const m = require('../computer/primary/assets/data-safety-model.js');
let sharing = 0, platform = 0;
for (let bits=0; bits<16; bits++) {
  const fields = m.fields.filter((_,i) => bits & (1<<i));
  for (const audience of ['teacher','public',null]) for (const response of ['restrict-and-tell','ignore',null]) {
    const expected = bits === 3 && audience === 'teacher' && response === 'restrict-and-tell';
    assert.equal(m.passed(m.sharing(fields,audience,response)),expected);
    sharing++;
  }
}
for (const evidence of ['permissions-export-restore','brand',null]) for (const conclusion of ['limited-control','absolute',null]) {
  assert.equal(m.passed(m.platform(evidence,conclusion)),evidence === 'permissions-export-restore' && conclusion === 'limited-control');
  platform++;
}
for (const fields of [null,{},['group','count','count'],['group','count','unknown'],Array(2)]) {
  assert.equal(m.passed(m.sharing(fields,'teacher','restrict-and-tell')),false);
}
assert.equal(m.passed({}),false);
console.log('Data safety: '+sharing+' sharing and '+platform+' platform combinations checked.');
