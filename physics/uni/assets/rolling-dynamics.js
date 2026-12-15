(function(){
  'use strict';
  const model=window.KVRollingDynamics,root=document.getElementById('rd-lab');
  if(!root||!model) return;
  const $=id=>root.querySelector('#rd-'+id);
  const shape=$('shape'),angle=$('angle'),mu=$('mu'),direction=$('direction'),condition=$('condition');
  const status=$('status'),result=$('result'),svg=$('diagram');
  const fmt=n=>n.toFixed(2);
  function current(){return model.analyze(shape.value,Number(angle.value),Number(mu.value));}
  function draw(){
    const degrees=Number(angle.value);
    $('slope').setAttribute('transform','translate(245 78) rotate('+degrees+')');
    $('gravity').setAttribute('transform','rotate('+(-degrees)+' 0 0)');
    svg.setAttribute('aria-label','斜面倾角 '+degrees+' 度，重力竖直向下，支持力垂直斜面，静摩擦沿斜面向上。');
    $('force-note').textContent='假定物体从静止释放，斜面固定，忽略空气阻力和滚动阻力。';
  }
  function clear(){
    direction.value='';condition.value='';result.hidden=true;result.textContent='';
    direction.removeAttribute('aria-invalid');condition.removeAttribute('aria-invalid');
    status.textContent='条件已更新，请重新预测。';draw();
  }
  for(const control of [shape,angle,mu]) control.addEventListener('change',clear);
  $('form').addEventListener('change',()=>{
    result.hidden=true;status.textContent='预测已修改，请重新核对。';
    direction.removeAttribute('aria-invalid');condition.removeAttribute('aria-invalid');
  });
  $('form').addEventListener('submit',event=>{
    event.preventDefault();const r=current(),checks=model.check(r,direction.value,condition.value);
    for(const [el,ok] of [[direction,checks.direction],[condition,checks.condition]]){
      if(ok) el.removeAttribute('aria-invalid');else el.setAttribute('aria-invalid','true');
    }
    if(!checks.direction||!checks.condition){
      status.textContent='请订正预测。静摩擦提供使物体转动的力矩，比较所需摩擦与最大静摩擦。';
      (!checks.direction?direction:condition).focus();return;
    }
    status.textContent='预测正确。';
    result.textContent='所需静摩擦 '+fmt(r.required)+' N，最大静摩擦 '+fmt(r.limit)+' N。'+
      (r.canRoll?'可无滑动滚动，质心加速度 '+fmt(r.acceleration)+' m/s²，角加速度 '+fmt(r.angularAcceleration)+' rad/s²。':
      '静摩擦不足，不能保持无滑动。滑动后的加速度还需要动摩擦条件。');
    result.hidden=false;
  });
  $('check').disabled=false;draw();
})();
