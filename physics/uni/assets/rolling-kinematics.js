(() => {
  'use strict';
  if (!window.KVRollingKinematics) return;
  const {calculate} = window.KVRollingKinematics;
  const byId = id => document.getElementById('rw-' + id);
  const radius=byId('radius'), angular=byId('angular'), speed=byId('speed'), time=byId('time'), mode=byId('mode');
  const play=byId('play'), reset=byId('reset');
  let frame=0, previous=null, elapsed=0;
  const fixed = n => (Math.abs(n)<1e-9 ? 0 : n).toFixed(2);
  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame=0; previous=null; play.textContent='播放';
  }
  function render() {
    const inputs={radius:Number(radius.value),angularSpeed:Number(angular.value),speed:Number(speed.value),
      time:Number(time.value),mode:mode.value};
    const state=calculate(inputs);
    if (!state) {stop(); return;}
    byId('speed-control').hidden=mode.value==='rolling';
    byId('radius-value').textContent=fixed(inputs.radius)+' m';
    byId('angular-value').textContent=fixed(inputs.angularSpeed)+' rad/s';
    byId('speed-value').textContent=fixed(state.velocity)+' m/s';
    byId('time-value').textContent=fixed(inputs.time)+' s';
    byId('contact').textContent=fixed(state.contactVelocity)+' m/s';
    byId('top').textContent=fixed(state.topVelocity)+' m/s';
    byId('velocity').textContent=fixed(state.velocity)+' m/s';
    byId('travel').textContent=fixed(state.displacement)+' m';
    byId('arc').textContent=fixed(state.arc)+' m';
    byId('condition').textContent=state.slips?'接触处相对地面滑动':'接触处瞬时相对地面静止';
    const narrow=window.matchMedia('(max-width:480px)').matches;
    const width=narrow?320:560;
    const scale=narrow?Math.min(38,280/(2*state.velocity+2*inputs.radius)):32;
    const origin=narrow?12+scale*inputs.radius:80;
    const cx=origin+scale*state.displacement, cy=120-scale*inputs.radius, r=scale*inputs.radius;
    byId('diagram').setAttribute('viewBox','0 0 '+width+' 165');
    byId('ground').setAttribute('x2',width-12);
    const wheel=byId('wheel');
    wheel.setAttribute('transform','translate('+cx+' '+cy+') rotate('+(state.angle*180/Math.PI)+')');
    byId('circle').setAttribute('r',r);
    byId('spoke').setAttribute('y2',r);
    byId('mark').setAttribute('cy',r);
    byId('contact-dot').setAttribute('cx',cx);
    byId('center-dot').setAttribute('cx',cx);
    byId('center-dot').setAttribute('cy',cy);
  }
  function tick(stamp) {
    if (previous!==null) {
      elapsed=Math.min(2, elapsed+Math.min(.05,(stamp-previous)/1000));
      time.value=String(elapsed);
    }
    previous=stamp;
    render();
    if (elapsed>=2) {stop(); return;}
    frame=requestAnimationFrame(tick);
  }
  play.addEventListener('click',()=>{
    if (frame) {stop(); return;}
    if (Number(time.value)>=2) time.value='0';
    elapsed=Number(time.value);
    play.textContent='暂停'; previous=null; frame=requestAnimationFrame(tick);
  });
  reset.addEventListener('click',()=>{stop();time.value='0';render();});
  for (const control of [radius,angular,speed,time,mode]) {
    control.addEventListener('input',()=>{stop();render();});
  }
  window.addEventListener('resize',render);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop();});
  document.querySelectorAll('.tab-btn').forEach(button=>button.addEventListener('click',()=>{if(button!==byId('tab')) stop();}));
  const check=byId('check'), answer=byId('direction'), feedback=byId('feedback');
  function clearAnswer() {feedback.textContent=''; answer.removeAttribute('aria-invalid');}
  for (const control of [radius,angular,speed,time,mode,answer]) control.addEventListener('input',clearAnswer);
  check.addEventListener('click',()=>{
    clearAnswer();
    const state=calculate({radius:Number(radius.value),angularSpeed:Number(angular.value),
      speed:Number(speed.value),time:Number(time.value),mode:mode.value});
    const direction=state.slips?(state.contactVelocity>0?'right':'left'):'zero';
    if (answer.value!==direction) {
      answer.setAttribute('aria-invalid','true');
      feedback.textContent='比较向右的平动速度 V 与大小为 Rω 的轮缘转动速度。';
      return;
    }
    feedback.textContent='方向正确。接触处的水平速度为 V − Rω = '+fixed(state.contactVelocity)+' m/s。';
  });
  const tab=byId('tab');
  tab.disabled=false;
  byId('load').hidden=true;
  render();
})();
