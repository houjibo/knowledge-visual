(function(){
  'use strict';
  const model=window.KVRollingEnergy,root=document.getElementById('re-lab');
  if(!root||!model) return;
  const $=id=>root.querySelector('#re-'+id);
  const shape=$('shape'),radius=$('radius'),omega=$('omega'),mode=$('mode'),speed=$('speed');
  const fields=['total','center','contact','direction'].map($),status=$('status'),result=$('result');
  const fmt=n=>Number(n.toFixed(3)).toString();
  function current(){return model.analyze(shape.value,Number(radius.value),Number(omega.value),mode.value,Number(speed.value));}
  function draw(){
    const r=current();if(!r)return;
    speed.disabled=mode.value==='rolling';
    $('speed-control').hidden=speed.disabled;
    $('motion').textContent='轮心速度 V = '+fmt(r.v)+' m/s，角速度 ω = '+omega.value+' rad/s。';
  }
  function clear(){
    fields.forEach(f=>{f.value='';f.removeAttribute('aria-invalid');});
    result.hidden=true;status.textContent='条件已更新，请重新计算。';draw();
  }
  for(const el of [shape,radius,omega,mode,speed]) el.addEventListener('change',clear);
  $('form').addEventListener('input',()=>{
    result.hidden=true;status.textContent='答案已修改，请重新核对。';
    fields.forEach(f=>f.removeAttribute('aria-invalid'));
  });
  $('form').addEventListener('submit',event=>{
    event.preventDefault();
    const r=current(),checks=model.check(r,Object.fromEntries(['total','center','contact','direction'].map(id=>[id,$(id).value])));
    if(!checks)return;
    const names=['total','center','contact','direction'];
    fields.forEach((f,i)=>{if(checks[names[i]])f.removeAttribute('aria-invalid');else f.setAttribute('aria-invalid','true');});
    if(Object.values(checks).includes(false)){
      status.textContent='部分结果需要订正。分别计算平动、转动和关于接触点的角动量。';
      fields[names.findIndex(n=>!checks[n])].focus();return;
    }
    status.textContent='计算正确。';
    $('breakdown').textContent='平动动能 '+fmt(r.translation)+' J，转动动能 '+fmt(r.rotation)+' J，总动能 '+fmt(r.total)+' J。';
    $('momenta').textContent='质心角动量 '+fmt(r.center)+' kg·m²/s，接触点处的轨道项 '+fmt(r.orbital)+
      ' kg·m²/s，关于接触点合计 '+fmt(r.contact)+' kg·m²/s。';
    const percent=r.total?100*r.translation/r.total:0;
    $('trans-bar').style.width=percent+'%';$('rot-bar').style.width=(r.total?100-percent:0)+'%';
    $('bar').setAttribute('aria-label','平动动能 '+fmt(r.translation)+' 焦耳，转动动能 '+fmt(r.rotation)+' 焦耳');
    $('slip').textContent='接触处轮缘相对地面速度 V − Rω = '+fmt(r.slip)+' m/s。'+
      (r.direction==='zero'?'接触处瞬时静止。':r.direction==='right'?'轮缘相对地面向右滑动。':'轮缘相对地面向左滑动。');
    result.hidden=false;
  });
  $('check').disabled=false;draw();
})();
