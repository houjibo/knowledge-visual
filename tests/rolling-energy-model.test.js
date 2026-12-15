const assert=require('node:assert/strict');
const model=require('../physics/uni/assets/rolling-energy-model.js');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9*Math.max(1,Math.abs(b)),a+' != '+b);
let count=0;
for(const shape of ['cylinder','hoop']) for(const radius of [.5,1]) for(const omega of [0,2,4,6])
  for(const [mode,speed] of [['rolling',0],...([0,1,2,3,4,6].map(v=>['independent',v]))]){
    const r=model.analyze(shape,radius,omega,mode,speed);
    // Eight equal point masses reproduce the moment of inertia of each shape.
    const particleRadius=shape==='cylinder'?radius/Math.sqrt(2):radius;
    const v=mode==='rolling'?radius*omega:speed;
    let energy=0,center=0,contact=0;
    for(let i=0;i<8;i++){
      const theta=2*Math.PI*i/8,x=particleRadius*Math.cos(theta),y=particleRadius*Math.sin(theta);
      const vx=v+omega*y,vy=-omega*x,m=2/8;
      energy+=.5*m*(vx*vx+vy*vy);
      // Clockwise angular momentum is positive. The ground contact is at (0,-R).
      center+=m*(y*vx-x*vy);
      contact+=m*((y+radius)*vx-x*vy);
    }
    close(r.total,energy);close(r.center,center);close(r.contact,contact);
    close(r.translation+r.rotation,r.total);close(r.center+r.orbital,r.contact);
    close(r.slip,v-radius*omega);
    assert.equal(r.direction,r.slip>0?'right':r.slip<0?'left':'zero');
    const answer={total:String(r.total),center:String(r.center),contact:String(r.contact),direction:r.direction};
    assert.deepEqual(model.check(r,answer),{total:true,center:true,contact:true,direction:true});
    assert.equal(model.check(r,{...answer,center:'99999'}).center,false);
    count++;
  }
for(const raw of ['','-1','1e2','1,2','NaN','Infinity']) assert.equal(model.numberMatches(raw,1),false);
assert.equal(model.analyze('toString',.5,4,'rolling',0),null);
assert.equal(model.analyze('cylinder',0,4,'rolling',0),null);
assert.equal(model.analyze('cylinder',.5,4,'independent',9),null);
assert.equal(model.check(null,{}),null);
console.log('Rolling energy: '+count+' states checked against independent particle sums.');
