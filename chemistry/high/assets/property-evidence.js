(function(){
  'use strict';
  const model=window.HighChemistryProperties;
  const previousMount=window.mountHighChemistryInquiry;
  window.mountHighChemistryInquiry=function(container){
    if(previousMount) previousMount(container);
    if(!container) return;
    const section=document.createElement('section');
    section.id='property-evidence';
    section.setAttribute('aria-label','性质预测与检验');
    container.append(section);
    if(!model){section.textContent='性质预测模型未加载，请刷新后重试。';return;}
    const state=Object.fromEntries(Object.keys(model.tasks).map(id=>[id,{prediction:'',plan:'',conclusion:'',ready:false,complete:false}]));
    section.innerHTML='<h4>性质预测与检验</h4><p>使用屏幕模拟记录判断物质性质。真实实验由教师依照学校规程安排。各记录为教学用近似值，加酸记录使用足量稀酸，气体由模拟传感器识别。</p><label for="pe-task">选择任务</label><select id="pe-task"></select><div id="pe-content"></div><p id="pe-count" role="status" aria-live="polite"></p>';
    const selector=section.querySelector('#pe-task'),content=section.querySelector('#pe-content');
    for(const [id,t] of Object.entries(model.tasks)) selector.add(new Option(t.name,id));
    const field=(key,label,options,value)=>`<fieldset class="pe-field" id="pe-${key}"><legend>${label}</legend>${options.map(o=>`<label class="pe-option"><input type="radio" name="${key}" value="${o.id}" ${value===o.id?'checked':''}><span>${o.label}</span></label>`).join('')}</fieldset>`;
    function focusField(form,key){
      form.querySelector(`input[name="${key}"]`).focus();
    }
    function count(){
      const n=Object.values(state).filter(s=>s.complete).length;
      section.querySelector('#pe-count').textContent=`已完成 ${n} / ${Object.keys(state).length} 项模拟任务。`;
    }
    function render(){
      const id=selector.value,t=model.tasks[id],s=state[id];
      content.innerHTML=`<p>${t.prompt}</p><form id="pe-plan-form">
        ${field('prediction','预测性质',t.prediction,s.prediction)}
        ${field('plan','选择验证方案',model.plans,s.plan)}
        <button class="btn" type="submit">核对预测与方案</button></form>
        <p id="pe-plan-status" role="status" aria-live="polite"></p>
        <div id="pe-results" hidden>
        <table><caption>模拟记录</caption><thead><tr><th scope="col">样品</th><th scope="col">加酸前 pH</th><th scope="col">加酸后气体</th></tr></thead>
        <tbody>${t.records.map(r=>`<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>
        <form id="pe-conclusion-form">${field('conclusion','根据记录选择结论',t.conclusions,s.conclusion)}
        <button class="btn" type="submit">核对证据结论</button></form>
        <p id="pe-conclusion-status" role="status" aria-live="polite"></p></div>`;
      const planForm=content.querySelector('#pe-plan-form'),conForm=content.querySelector('#pe-conclusion-form');
      const ps=content.querySelector('#pe-plan-status'),cs=content.querySelector('#pe-conclusion-status'),results=content.querySelector('#pe-results');

      function refresh(){
        results.hidden=!s.ready;
        if(s.complete) cs.textContent='结论正确。'+t.explanation;
        count();
      }
      function mark(form,result){
        result.fields.forEach(f=>{
          const el=form.querySelector('#pe-'+f.key);
          if(f.correct) el.removeAttribute('aria-invalid'); else el.setAttribute('aria-invalid','true');
        });
        if(!result.correct) focusField(form,result.fields.find(f=>!f.correct).key);
      }
      planForm.addEventListener('change',e=>{
        s[e.target.name]=e.target.value;s.ready=false;s.complete=false;s.conclusion='';
        conForm.querySelectorAll('input').forEach(el=>el.checked=false);
        planForm.querySelectorAll('fieldset').forEach(el=>el.removeAttribute('aria-invalid'));
        ps.textContent='方案已修改，请重新核对。';cs.textContent='';refresh();
      });
      planForm.addEventListener('submit',e=>{
        e.preventDefault();const result=model.check(id,'plan',s);mark(planForm,result);
        s.ready=result.correct;s.complete=false;
        ps.textContent=result.correct?'预测与方案正确，请查看模拟记录。':'预测或方案需要订正。';
        cs.textContent='';refresh();
        if(result.correct) focusField(conForm,'conclusion');
      });
      conForm.addEventListener('change',e=>{
        s.conclusion=e.target.value;s.complete=false;conForm.querySelector('fieldset').removeAttribute('aria-invalid');
        cs.textContent='结论已修改，请重新核对。';refresh();
      });
      conForm.addEventListener('submit',e=>{
        e.preventDefault();if(!s.ready) return;
        const result=model.check(id,'conclusion',s);mark(conForm,result);s.complete=result.correct;
        cs.textContent=result.correct?'结论正确。'+t.explanation:'结论需要结合候选范围与记录订正。';refresh();
      });
      refresh();
    }
    selector.addEventListener('change',render);render();
  };
})();
