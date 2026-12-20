const assert=require('node:assert/strict');
const {process:collect}=require('../computer/high/assets/measurement-collection-model');
const row=(id,value,unit='L')=>({id,value,unit});
const result=collect([row('1','1'),row('2','500','mL'),row('03',''),row('1','1000','mL')]);
assert.equal(result.ok,true);
assert.equal(result.count,2);
assert.equal(result.mean,0.75);
assert.equal(result.missing,1);
assert.equal(result.duplicates,1);
assert.equal(collect([row('1','0'),row('2','0')]).mean,0);
assert.equal(collect([row('1','1'),row('1','2')]).errors[0].reason,'conflicting-id');
assert.equal(collect([row('1',''),row('1','2')]).errors[0].reason,'conflicting-id');
assert.equal(collect([row('1',''),row('2','')]).error,'no-readings');
for(const value of ['-1','NaN','1e3','0.0001','1000001','Infinity'])
  assert.equal(collect([row('1',value),row('2','2')]).ok,false,value);
for(const id of ['0','1000','abc',''])
  assert.equal(collect([row(id,'1'),row('2','2')]).ok,false,id);
assert.equal(collect([row('1','1','kg'),row('2','2')]).ok,false);
assert.equal(collect(Array.from({length:20},(_,i)=>row(String(i+1),'1'))).count,20);
assert.equal(collect(Array.from({length:21},(_,i)=>row(String(i+1),'1'))).error,'row-count');
assert.equal(collect([row('1','1')]).error,'row-count');
console.log('Measurement collection model checked.');
