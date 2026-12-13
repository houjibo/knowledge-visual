(function(root,factory) {
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.KinematicsModel=model;
})(typeof globalThis!=='undefined'?globalThis:this,function() {
  const gravity=9.8, angle=Math.PI/4;

  function axis(values) {
    const low=Math.min(0,...values), high=Math.max(0,...values);
    if(low===high) return {min:-1,max:1,step:.5};
    const rough=(high-low)/4, power=10**Math.floor(Math.log10(rough));
    const step=[1,2,5,10].find(unit=>unit*power>=rough)*power;
    return {min:Math.floor(low/step)*step,max:Math.ceil(high/step)*step,step};
  }

  function describe(kind,v0,acceleration,fraction) {
    if(!['uniform','accel','projectile'].includes(kind)) throw new RangeError('Unknown motion');
    if(![v0,acceleration,fraction].every(Number.isFinite)) throw new TypeError('Finite motion parameters required');
    if(v0<1||v0>10||acceleration< -2||acceleration>2||fraction<0||fraction>1) throw new RangeError('Motion parameters outside this activity');
    const projectile=kind==='projectile', a=kind==='accel'?acceleration:0;
    const vx0=projectile?v0*Math.cos(angle):v0, vy0=projectile?v0*Math.sin(angle):0;
    const duration=projectile?2*vy0/gravity:5, time=duration*fraction;
    const at=t=>({t,x:vx0*t+a*t*t/2,y:projectile?Math.max(0,vy0*t-gravity*t*t/2):0,
      vx:vx0+a*t,vy:projectile?vy0-gravity*t:0});
    const current=at(time), end=at(duration), turningTime=a===0?null:-v0/a;
    const extrema=[0,end.x];
    if(turningTime>0&&turningTime<duration) extrema.push(at(turningTime).x);
    const height=projectile?vy0*vy0/(2*gravity):0;
    return {...current,kind,v0,a,ax:a,ay:projectile?-gravity:0,duration,time,fraction,atEnd:fraction===1,
      xAxis:axis(extrema),yAxis:axis([0,height]),velocityAxis:axis([vx0,end.vx]),
      path:Array.from({length:101},(_,i)=>at(duration*i/100))};
  }
  return Object.freeze({describe,gravity,angle});
});
