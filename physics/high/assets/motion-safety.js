(() => {
  'use strict';
  if(!window.KVMotionSafety) return;
  const {scenes,calculate}=window.KVMotionSafety;
  const byId=id=>document.getElementById('ms-'+id);
  const scene=byId('scene'),speed=byId('speed'),plan=byId('plan'),reason=byId('reason'),form=byId('form');
  const result=byId('result'),feedback=byId('feedback');
  function clear(){
    result.hidden=true;feedback.textContent='';
    for(const field of [plan,reason]) field.removeAttribute('aria-invalid');
  }
  function show(){
    const s=scenes[scene.value];
    byId('record').textContent='虚构小车距终点标线 '+s.available+' m。反应时间 '+s.reaction+' s，随后以大小 '+s.deceleration+' m/s² 的恒定加速度减速。';
    plan.value='';reason.value='';clear();
  }
  scene.addEventListener('change',show);
  speed.addEventListener('input',()=>{plan.value='';reason.value='';clear();});
  form.addEventListener('input',clear);
  byId('reset').addEventListener('click',()=>{speed.value='4';show();plan.focus();});
  form.addEventListener('submit',event=>{
    event.preventDefault();clear();
    const state=calculate(scenes[scene.value],Number(speed.value));
    if(plan.value!==state.plan){
      plan.setAttribute('aria-invalid','true');
      feedback.textContent='比较反应距离与制动距离之和和可用距离，再选择计划。';return;
    }
    if(reason.value!=='both'){
      reason.setAttribute('aria-invalid','true');
      feedback.textContent='说明时要同时考虑反应阶段和制动阶段，并留出余量。';return;
    }
    byId('working').textContent='反应距离 v×t = '+state.reactionDistance+' m，制动距离 v²/(2a) = '+state.brakingDistance+' m，总计 '+state.stoppingDistance+' m。';
    byId('conclusion').textContent='标线前剩余距离 '+state.margin+' m。'
      +(state.margin>0?'模型中有正余量，真实条件仍需教师核查。':'模型中没有正余量，需先调整计划并重新核查。');
    feedback.textContent='计划与依据符合此模型。';result.hidden=false;
  });
  show();byId('submit').disabled=false;byId('reset').disabled=false;byId('load').hidden=true;
})();
