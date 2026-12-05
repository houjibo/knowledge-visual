const assert=require('node:assert/strict');const m=require('../math/high/assets/angle-radian-model');
for(const degrees of [-1080,-810,-720,-450,-360,-180,-90,-1,0,1,90,180,360,450,720,810,1080]){
 for(const radius of [1,1.5,3]){
  const c=m.setup(String(degrees),'deg',String(radius));
  assert.ok(Math.abs(c.radians-degrees*Math.PI/180)<1e-12);
  assert.equal(c.turns,Math.floor(Math.abs(degrees)/360));
  assert.ok(Math.abs(c.remainder-(Math.abs(degrees)%360)*Math.PI/180)<1e-12);
  assert.ok(Math.abs(c.terminal-((degrees%360)+360)%360)<1e-9);
  assert.ok(c.length>=0);assert.equal(c.outerLength,2*c.length);
  assert.equal(m.check(degrees,'deg',radius,String(c.radians),'same').status,'correct');
  const backward=m.setup(String(c.radians),'rad',radius);assert.ok(Math.abs(backward.degrees-degrees)<1e-10);
 }
}
assert.equal(m.setup('-450','deg',2).direction,'顺时针');
assert.equal(m.check('-0.00001','deg',2,'0','same').status,'wrong');
assert.equal(m.check('450','deg',2,String(Math.PI/2),'same').status,'wrong');
assert.equal(m.check('2.5','pi',2,'90','same').status,'wrong');
assert.equal(m.check('2.5','pi',2,'450','same').status,'correct');
assert.equal(m.check('1','rad',2,String(180/Math.PI),'same').status,'correct');
for(const args of [['','deg',2],['Infinity','deg',2],['1081','deg',2],['1','other',2],['1','rad',''],['1','deg',0]])assert.throws(()=>m.setup(...args),RangeError);
assert.equal(m.check('90','deg',2,'','same').status,'incomplete');
assert.equal(m.check('90','deg',2,'1.57','radius').status,'wrong');
console.log('Angle/radian: signed multi-turn conversion, 51 angle-radius pairs, lengths, terminal, tolerance and invalid boundaries passed.');
