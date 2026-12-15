const assert=require('node:assert/strict');
const {evaluate}=require('../science/assets/design-brief-model');
let cases=0;
for(let length=3;length<=12;length++) for(let width=2;width<=8;width++)
  for(const wall of [1,2,3]) for(const budget of [96,140]){
    const actual=evaluate(length,width,wall,budget);
    const expected=[];
    for(const [l,w] of [[12,8],[14,10]]) for(let cut=1;cut<=3;cut++){
      const x=l-2*cut,y=w-2*cut;
      const fits=(x>=length&&y>=width)||(x>=width&&y>=length);
      if(x>0&&y>0&&cut>=wall&&l*w<=budget&&fits)
        expected.push({length:l,width:w,cut,floorLength:x,floorWidth:y});
    }
    assert.deepEqual(actual,expected);cases++;
  }
for(const args of [[NaN,4,2,96],[3.5,4,2,96],[2,4,2,96],[13,4,2,96],
  [4,1,2,96],[4,9,2,96],[4,4,0,96],[4,4,2,100]]) assert.equal(evaluate(...args),null);
assert.ok(evaluate(8,4,2,96).some(x=>x.floorLength===8&&x.floorWidth===4));
assert.deepEqual(evaluate(12,8,3,140),[]);
console.log('Design brief: '+cases+' dimension and constraint combinations and invalid boundaries passed.');
