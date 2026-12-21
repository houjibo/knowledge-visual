const assert=require('node:assert/strict');
const m=require('../physics/uni/assets/scalar-work-model');
for(const [i,components,work,sign] of [[0,[6,0],6,'positive'],[1,[12,-12],0,'zero'],[2,[-6,4],-2,'negative'],[3,[0,8],8,'positive']]){
 assert.deepEqual(m.calculate(i),{components,work});
 assert.equal(m.calculate(i,2).work,2*work);
 assert.equal(m.check(i,[...components,work],sign,2*work),'correct');
 assert.equal(m.check(i,[99,0,0],sign,0),'components');
}
assert.equal(m.check(0,['','',''],'',''),'input');
assert.equal(m.check(0,[6,0,7],'positive',12),'work');
assert.equal(m.check(0,[6,0,6],'negative',12),'sign');
assert.equal(m.check(0,[6,0,6],'positive',6),'scale');
assert.equal(m.calculate(99),null);
console.log('Scalar work model passed.');
