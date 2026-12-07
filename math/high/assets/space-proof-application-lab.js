(function(){
  'use strict';
  const root=document.getElementById('space-proof-application'),controls=document.getElementById('spa-controls'),ready=document.getElementById('spa-readiness');
  if(!root||!controls||!ready)return;
  const M=window.KVSpaceProofApplication,V=window.KVSpaceProofApplicationView;
  if(!M||!V||getComputedStyle(root).getPropertyValue('--spa-ready').trim()!=='1'){ready.textContent='应用证明模型、绘图或局部样式未就绪，请重新加载。本任务禁止确认；其他任务按各自资源状态独立使用。';return;}
  controls.innerHTML=`
    <fieldset class="spa-stage"><legend>1 · 选择有限问题与构型</legend><div class="spa-grid" id="spa-config"></div><div class="spa-actions"><button type="button" id="spa-apply">应用问题与构型</button><button type="button" id="spa-cancel-draft" disabled>取消参数草稿</button></div><p id="spa-config-status" role="status"></p></fieldset>
    <p id="spa-problem"></p><p id="spa-given"></p>
    <div class="spa-layout"><section><label>观察视向<select id="spa-view"><option value="first">第一视向</option><option value="second">第二视向</option></select></label><figure><svg id="spa-diagram" role="img" aria-label="当前构型与实际所选辅助线" aria-describedby="spa-diagram-note spa-line-note"></svg><figcaption id="spa-diagram-note">红色为待证线，绿色面片为当前目标平面的有限显示；黄色、蓝色分别为当前所选两条参考线。线与平面按无限对象理解，投影不是证明。</figcaption></figure><p id="spa-line-note"></p></section>
    <section><fieldset class="spa-stage" id="spa-plan"><legend>2 · 主动核目标、已知与辅助构造</legend><div class="spa-grid" id="spa-plan-fields"></div><div class="spa-actions"><button type="button" id="spa-plan-check">核对条件与构造</button></div></fieldset><p class="spa-feedback" id="spa-plan-feedback" role="status" data-confirmed="false">先读当前题目，所有作答初始为空；参考和观察不替你填答。</p></section></div>
    <fieldset class="spa-stage" id="spa-proof" disabled><legend>3 · 逐步组织有依据的应用证明</legend><div class="spa-grid"><label>本步论断<select id="spa-step"></select><span class="spa-full" id="spa-step-full"></span></label><label>本步依据<select id="spa-reason"></select><span class="spa-full" id="spa-reason-full"></span></label></div><div class="spa-actions"><button type="button" id="spa-proof-check">记录本步论证</button><button type="button" id="spa-proof-reset">重组本条证明</button></div><p id="spa-proof-feedback" class="spa-feedback" role="status" data-confirmed="false">确认可用条件与辅助构造后，才可组织本链。</p><ol id="spa-proof-list"></ol></fieldset>
    <details id="spa-reference"><summary>已学工具与标准构造参照（观察，不确认）</summary><p>工具箱：等腰三角形底边中线垂直底边，正方形对角线垂直，定面与两点落面，线面垂直定义，对应平行方向的直角关系，以及两条相交面内线的G3判定。有限工具箱不能评价任意开放证明。</p><p>AA1/CC1路线不要求先构造垂足；OO1路线按过O平行AA1构造。G3不要求两参考线交点就是待证线的垂足。</p><p id="spa-reference-text"></p></details>
    <p>本片只核有限构造和论证链，不保存作答、不写主题完成；自由证明质量、其他判定与陌生问题迁移仍需另核。</p>`;
  const $=id=>document.getElementById(id),configRoot=$('spa-config'),planRoot=$('spa-plan-fields');
  let scene=M.build(),draft=false,confirmed=false,state=null,failed=false,lastWidth=-1;
  const names={task:'应用问题',variant:'已知与实际对照',frame:'空间构型',orientation:'换轴观察',s:'BC的一半长',a:'A侧高度',h:'高度',shift:'D的侧移',w:'底面宽度'};
  function select(parent,id,label,items,placeholder){
    const box=document.createElement('label');box.append(document.createTextNode(label));const input=document.createElement('select');input.id=id;
    if(placeholder)input.add(new Option('请选择，尚未作答',''));
    items.forEach(([value,text])=>input.add(new Option(text,String(value))));
    box.append(input);const full=document.createElement('span');full.className='spa-full';full.id=id+'-full';box.append(full);parent.append(box);
    input.addEventListener('change',()=>{full.textContent=input.value?input.selectedOptions[0].textContent:'';});
    return input;
  }
  function updateFull(input){const out=$(input.id+'-full');if(out)out.textContent=input.value?input.selectedOptions[0].textContent:'';}
  function configFields(task,c){
    configRoot.replaceChildren();
    const data={task:[['tetra','等腰条件四面体及对照'],['box','正方形底面直长方体及对照']],variant:M.variants[task],frame:Object.entries(M.frames).map(([key,v])=>[key,v.label]),orientation:[[0,'原轴向'],[1,'换轴一'],[2,'换轴二']]};
    for(const key of task==='tetra'?['s','a','h','shift']:['w','h'])data[key]=key==='shift'?[-2,0,2].map(n=>[n,String(n)]):[2,3,4].map(n=>[n,String(n)]);
    for(const [key,items]of Object.entries(data)){
      const input=select(configRoot,'spa-config-'+key,names[key],items,false);input.value=String(c[key]===undefined?(key==='shift'?0:3):c[key]);updateFull(input);
      input.addEventListener('change',()=>{
        if(key==='task')configFields(input.value,{task:input.value,variant:'given',frame:'axial',orientation:0});
        draft=true;setFeedback('spa-plan-feedback',false,'问题参数已成草稿。旧图、原作答和证明只供回看；应用后进入新问题，取消草稿可返回。');
        renderProof();status();
      });
    }
  }
  function readConfig(){
    const result={};for(const input of configRoot.querySelectorAll('select')){const key=input.id.slice('spa-config-'.length);result[key]=['orientation','s','a','h','shift','w'].includes(key)?Number(input.value):input.value;}return result;
  }
  function readPlan(){return Object.fromEntries([...planRoot.querySelectorAll('select')].map(input=>[input.dataset.key,input.value]));}
  function planFields(){
    planRoot.replaceChildren();
    for(const [key,f]of Object.entries(M.fields(scene))){
      const input=select(planRoot,'spa-plan-'+key,f.label,f.options,true);input.dataset.key=key;
      input.addEventListener('change',()=>{confirmed=false;state=null;for(const e of planRoot.querySelectorAll('select'))e.removeAttribute('aria-invalid');setFeedback('spa-plan-feedback',false,'作答已修改，原条件确认与证明失效；保留当前输入，请重新核对。');renderProof();draw();status();});
    }
  }
  function setFeedback(id,ok,text){$(id).dataset.confirmed=String(ok);$(id).textContent=text;}
  function status(){
    $('spa-config-status').textContent=draft?'参数尚为草稿；应用前保留的是上一个问题。':'当前为已应用问题，选择辅助对象后查看实际尝试。';
    $('spa-plan').disabled=draft||failed;$('spa-proof').disabled=draft||failed||!confirmed||!state;
    $('spa-proof-check').disabled=!state||state.complete;$('spa-cancel-draft').disabled=!draft;$('spa-apply').disabled=!draft||failed;root.dataset.planCanProve=String(!draft&&confirmed&&!!state);root.dataset.draft=String(draft);
  }
  function draw(){
    if(failed)return;
    try{
      const p=readPlan(),v=M.preview(scene,p);V.draw($('spa-diagram'),scene,p,$('spa-view').value,$('spa-reference').open);
      const reference=v.references.map((l,i)=>l?'参考线'+(i+1)+'：'+l.name:'参考线'+(i+1)+'尚未定义').join('；');
      $('spa-line-note').textContent=reference+'。'+(v.planeDefined?'目标面片按当前构造生成。':'当前目标平面尚无定义，不绘伪面。');
    }catch(error){failed=true;ready.textContent='当前应用证明绘图未就绪，请重新加载；本任务禁止确认，其他任务按各自资源状态使用。';controls.disabled=true;}
  }
  function problem(){
    const t=scene.config.task==='tetra';$('spa-problem').textContent=scene.prompt;
    $('spa-given').textContent='当前明确条件：'+(scene.given.shape?'非退化构型；':'退化对照，不能当非退化图体；')+(t?(scene.given.first?'AB=AC；':'未给AB=AC；')+(scene.given.second?'DB=DC。':'未给DB=DC。'):(scene.given.first?'正方形底面；':'未给正方形底面；')+(scene.given.second?'竖棱垂直底面。':'未给竖棱垂直底面。'));
    const relation=scene.actual.relation==='undefined'?'标准目标平面未定义':scene.actual.perpendicular?'标准构造下待证线实际垂直于目标面':'标准构造下待证线与目标面相交但不垂直';
    $('spa-reference-text').textContent='以下为标准构造O（'+(t?'BC中点':'AC与BD交点')+'）的全局参照：'+relation+'。缺某项已知不表示结论必假；也不代表任何方法都不能证明，只表示本片所选链缺少依据。'+(t?'对非退化四面体，若A、D、O共线，则AD与BC交于O并确定同一平面，四顶点将共面，产生矛盾；这说明辅助线不同，不是从图上猜测。':'对非退化直长方体，AC在底面内，相应竖线不在底面内；结合构造中的公共点，才能说明是两条不同的相交线。')+'主图仍显示当前尝试，展开参照不填答、不确认；Q只在当前目标面确有垂足时作为观察标记。';
  }
  function renderProof(){
    const d=confirmed?M.definition(scene,readPlan()):null,list=$('spa-proof-list'),step=$('spa-step'),reason=$('spa-reason');list.replaceChildren();step.replaceChildren(new Option('请选择本步论断',''));reason.replaceChildren(new Option('请选择本步依据',''));
    if(d&&state){
      for(const [key,s]of Object.entries(d.steps)){const option=new Option(s.text,key);option.disabled=state.accepted.some(row=>row.key===key);step.add(option);}
      for(const [key,text]of Object.entries(d.reasons))reason.add(new Option(text,key));
      for(const row of state.accepted){
        const li=document.createElement('li');li.dataset.step=row.key;li.textContent=d.steps[row.key].text+'。依据：'+d.reasons[row.reason];
        const undo=document.createElement('button');undo.type='button';undo.textContent='撤销本步及后续依赖';undo.dataset.undo=row.key;
        undo.addEventListener('click',()=>{state=M.undo(scene,readPlan(),state,row.key);renderProof();setFeedback('spa-proof-feedback',false,'已撤销所选论断及依赖它的后续步骤，其他独立分支保留。');status();});li.append(undo);list.append(li);
      }
    }
    step.removeAttribute('aria-invalid');reason.removeAttribute('aria-invalid');updateFull(step);updateFull(reason);
    setFeedback('spa-proof-feedback',!!state?.complete,state?.complete?'已完成当前有限工具箱内的应用证明链；不写主题完成。':state?'请选择论断及依据。独立分支可交换，所需依据须先记录。':'确认可用条件与辅助构造后，才可组织本链。');
    if(draft)setFeedback('spa-proof-feedback',false,'这是上一个已应用问题的证明记录。参数仍为草稿，当前只供回看，不能提交或用于新问题。');
    status();
  }
  $('spa-apply').addEventListener('click',()=>{
    try{scene=M.build(readConfig());}catch(error){$('spa-config-status').textContent=error.message;return;}
    draft=false;confirmed=false;state=null;planFields();problem();renderProof();draw();setFeedback('spa-plan-feedback',false,'新问题已应用，旧作答与证明已清除。请主动核当前目标、条件与构造。');status();
  });
  $('spa-cancel-draft').addEventListener('click',()=>{if(!draft||failed)return;draft=false;configFields(scene.config.task,scene.config);renderProof();setFeedback('spa-plan-feedback',confirmed,'已取消参数草稿，原问题、作答与已有确认保留。');draw();status();});
  $('spa-plan-check').addEventListener('click',()=>{
    if(draft||failed)return;const p=readPlan(),g=M.gradePlan(scene,p),fresh=g.passed?M.start(scene,p):null;
    state=confirmed&&state&&fresh&&state.signature===fresh.signature?state:fresh;confirmed=g.passed;
    const wrong=Object.entries(g.parts).filter(([,ok])=>!ok).map(([key])=>M.fields(scene)[key].label);
    for(const [key,ok]of Object.entries(g.parts))$('spa-plan-'+key).setAttribute('aria-invalid',String(!ok));
    setFeedback('spa-plan-feedback',g.passed,g.passed?(g.canProve?'条件与构造已核对，可以逐步组织本路线。参考交点不必等于垂足。':'条件分析已核对；当前给定或对象不足，不能按本链开始证明。实际结论请与标准构造参照区分。'):'请核：'+wrong.join('；')+'。保留原输入；本片工具箱范围外的开放证明需另行核查。');
    renderProof();draw();status();
    if(!g.passed){const first=Object.keys(g.parts).find(key=>!g.parts[key]);if(first)$('spa-plan-'+first).focus();}
    else if(state&&!state.complete)$('spa-step').focus();
  });
  $('spa-proof-check').addEventListener('click',()=>{
    if(draft||failed||!confirmed||!state)return;
    const r=M.submit(scene,readPlan(),state,$('spa-step').value,$('spa-reason').value);state=r.state;
    if(r.passed)renderProof();setFeedback('spa-proof-feedback',!!state?.complete,r.message);status();
    if(!r.passed){const bad=r.type==='reason'?'spa-reason':'spa-step';$(bad).setAttribute('aria-invalid','true');$(bad).focus();}
  });
  $('spa-proof-reset').addEventListener('click',()=>{if(!confirmed||draft||failed)return;state=M.start(scene,readPlan());renderProof();});
  for(const input of [$('spa-step'),$('spa-reason')])input.addEventListener('change',()=>{input.removeAttribute('aria-invalid');updateFull(input);});
  $('spa-view').addEventListener('change',draw);$('spa-reference').addEventListener('toggle',draw);root.addEventListener('toggle',()=>{if(root.open)draw();});
  new ResizeObserver(entries=>{const w=entries[0].contentRect.width;if(w!==lastWidth){lastWidth=w;if(root.open)draw();}}).observe($('spa-diagram'));
  configFields('tetra',scene.config);planFields();problem();renderProof();controls.disabled=false;ready.textContent='任务已就绪：先核条件与辅助构造，再组织论证；观察不作答，所有新作答初始为空。';draw();status();
})();
