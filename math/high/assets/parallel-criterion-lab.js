(function(){
  'use strict';
  const root=document.getElementById('line-plane-parallel-criterion'),controls=document.getElementById('g1-controls'),ready=document.getElementById('g1-readiness');
  if(!root||!controls||!ready)return;
  const M=window.KVParallelCriterion,D=window.KVSpatialDiagram;
  if(!M||!D||getComputedStyle(root).getPropertyValue('--g1-ready').trim()!=='1'){
    ready.textContent='线面平行判定的模型、图形或样式未就绪，请重新加载。本任务不可提交；其他任务按各自的就绪提示使用。';return;
  }
  const $=id=>document.getElementById('g1-'+id),keys=[...Object.keys(M.conditionLabels),'canApply','relation'],ruleKeys=Object.keys(M.ruleChoices);
  const options=rows=>rows.map(([key,text])=>'<option value="'+key+'">'+text+'</option>').join('');
  const choice=(id,label,rows,blank=true)=>'<label for="g1-'+id+'">'+label+'</label><select id="g1-'+id+'" aria-describedby="g1-'+id+'-selected">'+(blank?'<option value="">请选择</option>':'')+options(rows)+'</select><span class="g1-selected" id="g1-'+id+'-selected"></span>';
  controls.innerHTML='<p>目标：找出足以判定a∥α的位置条件。先比较实际对象，再核一般陈述，最后以基本事实组织一般反证。坐标只用于有限实例，不代替一般证明。</p>'+
    '<div class="g1-grid"><div>'+choice('case','实例与去前提对照',M.cases,false)+'</div><div>'+choice('orientation','空间构型',M.orientations,false)+'</div><div>'+choice('view','平行投影视向',[['first','视向一'],['second','视向二']],false)+'</div></div>'+
    '<fieldset><legend>尺寸草稿 · 应用后改变几何对象</legend><div class="g1-grid">'+['l','w','h'].map((key,i)=>'<div><label for="g1-'+key+'">'+['底长L','底宽W','高度H'][i]+'（2至4的整数）</label><input id="g1-'+key+'" type="number" min="2" max="4" step="1" value="'+[4,3,2][i]+'"></div>').join('')+'</div><button type="button" class="toggle-btn" id="g1-apply">应用尺寸</button><button type="button" class="toggle-btn" id="g1-cancel">取消草稿</button><p role="status" id="g1-draft"></p></fieldset>'+
    '<div class="g1-scene"><section><h3>实际空间对象</h3><svg id="g1-diagram" viewBox="0 0 600 440" role="img" aria-label="实际直线a、b、平面α、可构造时的β及实际交线"></svg><p id="g1-object-note"></p><p>α蓝色，β绿色；a黄色、b青色、实际交线c紫色。重合对象同位叠绘；线两端的箭头表示无限延伸，多边形只是无限平面的显示片。片外仍可能相交，不能只看显示边界或投影判定。</p><p>反证中的P只是假设，不赋坐标、不画成真实交点。若某反例实际相交，另标真实交点X。</p></section><section><h3>分别核前提与实际关系</h3><div class="g1-grid">'+Object.entries(M.conditionLabels).map(([k,text])=>'<div>'+choice('answer-'+k,text+'？',[['yes','是'],['no','否']])+'</div>').join('')+'<div>'+choice('answer-canApply','能否按这三项前提直接套用本判定？',[['yes','可以'],['no','不可以']])+'</div><div>'+choice('answer-relation','a与α的实际关系',Object.entries(M.relations))+'</div></div><button type="button" class="toggle-btn" id="g1-check">核对前提与实际关系</button><button type="button" class="toggle-btn" id="g1-scene-reference">查看本例解释（不作答）</button><p role="status" id="g1-feedback"></p><p id="g1-explanation" hidden></p></section></div>'+
    '<fieldset><legend>主动归纳一般判定</legend><p>设a、b为有效直线，α为有效平面。选择足以使用本判定的三项条件及结论。不要把待证的无公共点先当前提；重合不算两条平行线。</p><div class="g1-grid">'+ruleKeys.map((k,i)=>'<div>'+choice('rule-'+k,['a与α的位置条件','b与α的位置条件','a、b之间的位置条件','推出的结论'][i],M.ruleChoices[k])+'</div>').join('')+'</div><button type="button" class="toggle-btn" id="g1-rule-check">核对一般陈述</button><button type="button" class="toggle-btn" id="g1-rule-reference">查看判定陈述（不作答）</button><p role="status" id="g1-rule-feedback"></p><p id="g1-rule-help" hidden></p></fieldset>'+
    '<fieldset id="g1-proof-controls" disabled><legend>组织一般反证 · 论断与依据分别选择</legend><p>先主动核对当前合法例子和一般判定。假设步骤可在构造β之前或之后记录；其他步骤按真实依赖连接。这里只限制本练习的表达工具，不代表自由证明评定。</p><div class="g1-grid"><div>'+choice('step','下一条论断',Object.entries(M.steps).map(([k,s])=>[k,s.text]))+'</div><div>'+choice('reason','支持该论断的依据',Object.entries(M.reasons))+'</div></div><button type="button" class="toggle-btn" id="g1-proof-submit">提交本步</button><button type="button" class="toggle-btn" id="g1-proof-reset">重作证明</button><ol class="g1-proof" id="g1-proof-list"></ol></fieldset><p role="status" id="g1-proof-feedback"></p>'+
    '<button type="button" class="toggle-btn" id="g1-proof-reference">查看一般论证（不作答）</button><div id="g1-proof-help" hidden><p>已知a并非整条在α内，b在α内，且a、b是不同的平行线。</p><ol>'+Object.values(M.steps).map(s=>'<li>'+s.text+'依据：'+M.reasons[s.reason]+'。</li>').join('')+'</ol><p>这里的P是假设；矛盾排除了它。不能倒用线面平行性质，不能用有限坐标代替一般论证。</p></div>'+
    '<p role="status" id="g1-overall"></p><button type="button" class="toggle-btn" id="g1-reset">重置整个判定任务</button><details id="g1-coordinates"><summary>回看实际坐标和对象（不提交）</summary><table><caption>当前构型的实际数据</caption><thead><tr><th scope="col">对象</th><th scope="col">坐标或关系</th></tr></thead><tbody id="g1-objects"></tbody></table></details>';
  let scene,judged=false,ruleJudged=false,state=null,dirty=false;
  const readAnswers=()=>Object.fromEntries(keys.map(k=>[k,$('answer-'+k).value]));
  const readRule=()=>Object.fromEntries(ruleKeys.map(k=>[k,$('rule-'+k).value]));
  const selected=()=>{for(const el of controls.querySelectorAll('select'))$(el.id.slice(3)+'-selected').textContent='当前选择：'+el.selectedOptions[0].textContent;};
  const coords=p=>'('+p.map(v=>Number(v.toFixed(6))).join(', ')+')';
  function camera(){
    // Orthographic cameras: keep the actual coordinates and choose a view where both plane patches have area.
    const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=p=>Math.hypot(...p),active=[scene.alpha,scene.beta].filter(Boolean),pts=Object.values(scene.points);
    let best=null;
    for(const yaw of ($('view').value==='first'?[25,65,115,155]:[205,245,295,335]))for(const elevation of [20,35,50]){
      const y=yaw*Math.PI/180,e=elevation*Math.PI/180,n=[Math.cos(e)*Math.cos(y),Math.cos(e)*Math.sin(y),Math.sin(e)],u=[-Math.sin(y),Math.cos(y),0],v=[-Math.sin(e)*Math.cos(y),-Math.sin(e)*Math.sin(y),Math.cos(e)];
      const facing=active.length?Math.min(...active.map(f=>Math.abs(dot(f.math.n,n))/norm(f.math.n))):1;
      const projected=pts.map(p=>[dot(u,p),dot(v,p)]),span=Math.max(...projected.map(p=>p[0]))-Math.min(...projected.map(p=>p[0]));let separation=1;
      for(let i=0;i<pts.length;i++)for(let j=0;j<i;j++)if(norm(pts[i].map((x,k)=>x-pts[j][k]))>0)separation=Math.min(separation,Math.hypot(projected[i][0]-projected[j][0],projected[i][1]-projected[j][1])/Math.max(1,span));
      const score=facing+Math.min(.12,separation);if(!best||score>best.score)best={score,matrix:[u,v]};
    }
    return best.matrix;
  }
  function draw(){
    if(!scene)return;
    const points={...scene.points};if(scene.X)points.X=scene.X;
    const c=scene.intersection?{...scene.intersection,name:scene.intersectionIsB?'c=b':'c'}:null;
    const projection=camera();
    D.draw($('diagram'),{prefix:'g1',points,planes:[...(scene.alpha?[['alpha',scene.alpha,'#60a5fa','']]:[]),...(scene.beta?[['beta',scene.beta,'#34d399','5 3']]:[])],lines:[['c',c,'#c084fc',9],['a',scene.a,'#fbbf24',5],['b',scene.b,'#22d3ee',3]],view:$('view').value,camera:projection});
    $('diagram').dataset.camera=JSON.stringify(projection);
    for(const [k,line]of [['a',scene.a],['b',scene.b],['c',c]])if(line){const el=$('line-'+k);el.dataset.sourceP=line.p.join(',');el.dataset.sourceQ=line.q.join(',');}
    for(const [k,f]of [['alpha',scene.alpha],['beta',scene.beta]])if(f)$('plane-'+k).dataset.source=JSON.stringify(f.patch);
    $('diagram').dataset.signature=scene.signature;
  }
  function objects(){
    const planeNotes={intersect:scene.intersectionIsB?'α与β相交，实际唯一交线c=b。':'α与β相交，实际交线c不是b。',coincident:'α与β重合，公共部分是整面，不存在唯一交线。',parallel:'α与β平行，没有公共交线。',undefined:'α未定义，不能指定α与β的关系。',notConstructed:'a、b不是两条不同的平行线，未按本构造确定β。'};
    $('object-note').textContent='a：'+scene.selection.a.join('、')+(scene.a?'确定的无限直线':'重复端点，未定义')+'；b：'+scene.selection.b.join('、')+(scene.b?'确定的无限直线':'重复端点，未定义')+'；α：'+scene.selection.alpha.join('、')+(scene.alpha?'确定的无限平面':'共线，未定义')+'。'+planeNotes[scene.planes]+(scene.X?' 真实交点X='+coords(scene.X)+'。':' 没有真实唯一交点X。');
    const rows=Object.entries(scene.points).map(([k,p])=>[k,coords(p)]);
    rows.push(['a',scene.a?scene.selection.a.join('、')+'确定':'未定义'],['b',scene.b?scene.selection.b.join('、')+'确定':'未定义'],['α',scene.alpha?'由'+scene.selection.alpha.join('、')+'确定':'共线三点，不定义唯一平面'],['β与α',planeNotes[scene.planes]],['真实交点X',scene.X?coords(scene.X):'没有唯一真实交点'],['假设P','仅在逻辑反证中暂设，无实际坐标'],['边界','坐标最多显示6位小数；图是平行投影，不保持一般空间角或长度；有限实例不是一般证明。']);
    $('objects').replaceChildren();for(const values of rows){const tr=document.createElement('tr');for(const text of values){const td=document.createElement('td');td.textContent=text;tr.append(td);}$('objects').append(tr);}
  }
  function renderProof(){
    $('proof-list').replaceChildren();for(const row of state?.accepted||[]){const li=document.createElement('li'),p=document.createElement('p'),button=document.createElement('button');p.textContent=M.steps[row.key].text+' 依据：'+M.reasons[row.reason]+'。';button.type='button';button.className='toggle-btn';button.dataset.undo=row.key;button.textContent='撤销此步及依赖它的后续步骤';button.addEventListener('click',()=>{state=M.undo(scene,readAnswers(),readRule(),state,row.key);$('proof-feedback').textContent='已撤销所选步骤及依赖项；独立步骤保留。';renderProof();overall();$('step').focus();});li.append(p,button);$('proof-list').append(li);}
  }
  function overall(){
    const can=judged&&ruleJudged&&scene.canApply&&!dirty;
    if(can&&!state)state=M.start(scene,readAnswers(),readRule());
    $('proof-controls').disabled=!can;
    for(const id of ['check','rule-check'])$(id).disabled=dirty;
    $('overall').textContent=dirty?'有尺寸草稿，先应用或取消；当前图形与已确认记录仍属原尺寸。':state?.complete?'当前例子、一般陈述与七步反证均已核对。只完成本片结构化任务，不记录主题完成，也不代表自由证明或迁移达成。':judged&&ruleJudged?(scene.canApply?'判断和一般陈述已核对，可组织一般反证。':'判断和一般陈述已核对；本例缺充分前提，不能用此链证明。缺前提不等于实际结论必假。'):'分别主动核对当前例子与一般陈述；查看参考和换视向均不作答。';
  }
  function invalidateProof(message){state=null;$('proof-feedback').textContent=message;renderProof();}
  function rebuild(message){
    scene=M.build({caseKey:$('case').value,orientation:$('orientation').value,...Object.fromEntries(['l','w','h'].map(k=>[k,Number($(k).value)]))});
    dirty=false;judged=false;ruleJudged=false;invalidateProof('几何对象改变后须重新核对前提、一般陈述与证明。');
    for(const k of keys){$('answer-'+k).value='';$('answer-'+k).removeAttribute('aria-invalid');}for(const k of ruleKeys){$('rule-'+k).value='';$('rule-'+k).removeAttribute('aria-invalid');}
    $('step').value='';$('reason').value='';$('feedback').textContent=message;$('rule-feedback').textContent='';$('draft').textContent='当前图形尺寸：L='+scene.config.l+'，W='+scene.config.w+'，H='+scene.config.h+'。';
    for(const id of ['explanation','rule-help','proof-help'])$(id).hidden=true;
    selected();draw();objects();overall();
  }
  function restoreDimensions(){for(const k of ['l','w','h'])$(k).value=scene.config[k];dirty=false;}
  $('check').addEventListener('click',()=>{
    if(dirty)return;const answer=readAnswers(),r=M.judge(scene,answer);judged=r.passed;invalidateProof('本例重新核对，证明需重新组织。');
    for(const [k,pass]of Object.entries(r.parts))$('answer-'+k).setAttribute('aria-invalid',String(!pass));
    $('feedback').textContent=!r.valid?'请完整选择三项前提、能否套用和实际关系。':r.passed?'五项判断均相符。实际关系与是否满足充分前提须分别判断。':'请核对标出的项；特别区分不整条包含、面内、两线平行与实际线面关系。';$('explanation').hidden=true;overall();if(!r.valid)$('answer-'+keys.find(k=>!answer[k])).focus();
  });
  $('rule-check').addEventListener('click',()=>{
    if(dirty)return;const rule=readRule(),r=M.judgeRule(rule);ruleJudged=r.passed;invalidateProof('一般陈述重新核对，证明需重新组织。');for(const [k,pass]of Object.entries(r.parts))$('rule-'+k).setAttribute('aria-invalid',String(!pass));
    $('rule-feedback').textContent=!r.valid?'请补全三项条件和结论。':r.passed?'一般判定陈述相符；还须以定义和基本事实论证。':'请核标出的条件：不可预先假定a与α无公共点，b须整条在α内，a、b须不同且平行。';$('rule-help').hidden=true;overall();if(!r.valid)$('rule-'+ruleKeys.find(k=>!rule[k])).focus();
  });
  for(const k of keys)$('answer-'+k).addEventListener('change',()=>{judged=false;$('answer-'+k).removeAttribute('aria-invalid');invalidateProof('作答已修改，旧证明失效。');$('feedback').textContent='作答已修改，请重新核对。';overall();});
  for(const k of ruleKeys)$('rule-'+k).addEventListener('change',()=>{ruleJudged=false;$('rule-'+k).removeAttribute('aria-invalid');invalidateProof('一般陈述已修改，旧证明失效。');$('rule-feedback').textContent='一般陈述已修改，请重新核对。';overall();});
  $('proof-submit').addEventListener('click',()=>{if(dirty||!judged||!ruleJudged)return;const r=M.submit(scene,readAnswers(),readRule(),state,$('step').value,$('reason').value);state=r.state;$('proof-feedback').textContent=r.message;renderProof();overall();});
  $('proof-reset').addEventListener('click',()=>{state=M.start(scene,readAnswers(),readRule());$('proof-feedback').textContent='证明步骤已清空；前提和一般陈述的确认保留。';renderProof();overall();});
  $('scene-reference').addEventListener('click',()=>{$('explanation').textContent=Object.entries(scene.conditions).map(([k,v])=>M.conditionLabels[k]+'：'+(v?'满足':'不满足')).join('；')+'。'+scene.explanation+' 实际关系：'+M.relations[scene.relation]+'。';$('explanation').hidden=!$('explanation').hidden;});
  $('rule-reference').addEventListener('click',()=>{$('rule-help').textContent=M.ruleText;$('rule-help').hidden=!$('rule-help').hidden;});
  $('proof-reference').addEventListener('click',()=>{$('proof-help').hidden=!$('proof-help').hidden;});
  for(const id of ['case','orientation'])$(id).addEventListener('change',()=>{restoreDimensions();rebuild('几何对象已改变，旧判断、一般陈述和证明失效。');});
  $('view').addEventListener('change',draw);
  for(const k of ['l','w','h'])$(k).addEventListener('input',()=>{dirty=['l','w','h'].some(id=>$(id).value.trim()===''||Number($(id).value)!==scene.config[id]);$('draft').textContent=dirty?'尺寸草稿尚未应用；图和已确认步骤仍属原构型，请应用或取消。':'尺寸与当前图形一致。';overall();});
  $('apply').addEventListener('click',()=>{const invalid=['l','w','h'].find(k=>!$(k).checkValidity()||!Number.isInteger(Number($(k).value))||$(k).value.trim()==='');if(invalid){$('draft').textContent='尺寸须为2至4的整数；草稿未应用，原图与记录保留。';$(invalid).focus();return;}if(!dirty){$('draft').textContent='尺寸未变化，原判断和证明保留。';return;}rebuild('已应用新尺寸；请重新判断。');});
  $('cancel').addEventListener('click',()=>{restoreDimensions();$('draft').textContent='已取消草稿；原图、判断和证明保留。';overall();});
  $('reset').addEventListener('click',()=>{$('case').value='standard';$('orientation').value='xy';$('view').value='first';for(const [k,v]of Object.entries({l:4,w:3,h:2}))$(k).value=v;rebuild('已重置默认构型，请主动判断。');});
  controls.addEventListener('change',selected);
  controls.disabled=false;ready.textContent='线面平行判定任务已就绪；当前页内独立作答，不写主题完成。';
  new ResizeObserver(draw).observe($('diagram'));rebuild('先比较前提与实际关系，再归纳并组织一般反证。');
})();
