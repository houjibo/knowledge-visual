(function(){
  'use strict';
  const model=window.HighChemistryApparatus;
  const previousMount=window.mountHighChemistryInquiry;
  window.mountHighChemistryInquiry=function(container){
    if(previousMount) previousMount(container);
    if(!container) return;
    const section=document.createElement('section');
    section.id='apparatus-choice';
    section.setAttribute('aria-label','制取装置选择');
    container.append(section);
    if(!model){section.textContent='装置选择模型未加载，请刷新后重试。';return;}
    const states=Object.fromEntries(Object.keys(model.tasks).map(id=>[id,{generator:'',collector:'',reason:'',done:false}]));
    section.innerHTML='<h4>制取装置选择</h4><p>根据反应条件与气体性质选择模拟装置。真实实验须由教师依据学校规程组织。</p><label for="ac-task">选择任务</label><select id="ac-task"></select><div id="ac-content"></div><p id="ac-count" role="status" aria-live="polite"></p>';
    const selector=section.querySelector('#ac-task'),content=section.querySelector('#ac-content');
    for(const [id,t] of Object.entries(model.tasks)) selector.add(new Option(t.name,id));
    function group(key,label,options,value){
      return '<fieldset id="ac-'+key+'"><legend>'+label+'</legend>'+options.map(o=>
        '<label class="ac-option"><input type="radio" name="'+key+'" value="'+o.id+'" '+(value===o.id?'checked':'')+'><span>'+o.label+'</span></label>').join('')+'</fieldset>';
    }
    function diagram(t){
      const vessel=t.generator==='heated'
        ? '<path d="M28 25 L28 76 Q28 91 43 91 Q58 91 58 76 L58 25" fill="#334155" stroke="#cbd5e1" stroke-width="2"/><path d="M32 75 L54 75" stroke="#fbbf24" stroke-width="7"/><path d="M30 109 Q28 102 39 94 Q39 100 45 103 Q48 100 48 96 Q60 107 52 116 Q40 123 30 109" fill="#fb923c"/><path d="M38 113 Q37 108 44 104 Q51 112 45 117 Q40 118 38 113" fill="#fde68a"/>'
        : '<path d="M32 24 L32 48 L15 86 Q12 99 28 101 L68 101 Q84 99 80 86 L63 48 L63 24" fill="#334155" stroke="#cbd5e1" stroke-width="2"/><path d="M23 84 L72 84 L77 95 L18 95 Z" fill="#38bdf8" opacity=".7"/>';
      const collection=t.collector==='water'
        ? '<path d="M228 101 L228 126 L340 126 L340 101" fill="#0e7490" stroke="#7dd3fc" stroke-width="2"/><path d="M253 110 L253 38 Q253 28 264 28 L302 28 Q313 28 313 38 L313 110" fill="#334155" stroke="#cbd5e1" stroke-width="2"/><path d="M255 72 L311 72 L311 109 L255 109 Z" fill="#38bdf8" opacity=".5"/>'
        : '<path d="M253 42 L253 119 L313 119 L313 42" fill="#334155" stroke="#cbd5e1" stroke-width="2"/><path d="M300 56 L300 32" stroke="#fbbf24" stroke-width="3" fill="none"/><path d="M295 39 L300 32 L305 39" stroke="#fbbf24" stroke-width="2" fill="none"/>';
      return '<figure class="ac-figure"><svg viewBox="0 0 360 132" role="img" aria-label="发生装置经导气管连接到'+(t.collector==='water'?'排水收集装置':'向上排空气收集装置')+'">'+
        vessel+collection+'<path d="M58 25 L96 25 L96 55 L220 55" fill="none" stroke="#fbbf24" stroke-width="3"/>'+
        (t.collector==='water'?'<path d="M220 55 L220 122 L276 122 L276 71" fill="none" stroke="#fbbf24" stroke-width="3"/>':'<path d="M220 55 L276 55 L276 110" fill="none" stroke="#fbbf24" stroke-width="3"/>')+'</svg><figcaption>发生装置 → 导气管 → '+(t.collector==='water'?'排水收集装置':'向上排空气收集装置')+'。示意图仅表示装置关系。</figcaption></figure>';
    }
    function count(){
      section.querySelector('#ac-count').textContent='已完成 '+Object.values(states).filter(s=>s.done).length+' / '+Object.keys(states).length+' 项任务。';
    }
    function render(){
      const id=selector.value,t=model.tasks[id],s=states[id];
      content.innerHTML='<p>'+t.prompt+'</p><form id="ac-form">'+
        group('generator','选择发生装置',model.generators,s.generator)+
        group('collector','选择收集装置',model.collectors,s.collector)+
        group('reason','选择理由',t.reasons,s.reason)+
        '<button class="btn" type="submit">核对装置方案</button></form><p id="ac-status" role="status" aria-live="polite"></p><div id="ac-diagram"></div>';
      const form=content.querySelector('form'),status=content.querySelector('#ac-status'),diagramBox=content.querySelector('#ac-diagram');
      function show(){
        status.textContent=s.done?'方案正确。'+t.explanation:'';
        diagramBox.innerHTML=s.done?diagram(t):'';
        count();
      }
      form.addEventListener('change',e=>{
        s[e.target.name]=e.target.value;s.done=false;
        form.querySelectorAll('fieldset').forEach(el=>el.removeAttribute('aria-invalid'));
        show();status.textContent='方案已修改，请重新核对。';
      });
      form.addEventListener('submit',e=>{
        e.preventDefault();const result=model.check(id,s);
        result.fields.forEach(f=>{
          const el=form.querySelector('#ac-'+f.key);
          if(f.correct) el.removeAttribute('aria-invalid');else el.setAttribute('aria-invalid','true');
        });
        s.done=result.correct;show();
        if(!result.correct){
          status.textContent='请检查反应条件、气体性质和所选理由。';
          form.querySelector('input[name="'+result.fields.find(f=>!f.correct).key+'"]').focus();
        }
      });
      show();
    }
    selector.addEventListener('change',render);render();
  };
})();
