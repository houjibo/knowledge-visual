(function(){
  'use strict';
  const root=document.getElementById('plane-perpendicular-criterion'),controls=document.getElementById('g4-controls'),ready=document.getElementById('g4-readiness');
  if(!root||!controls||!ready)return;
  const M=window.KVPlanePerpendicularCriterion,V=window.KVPlanePerpendicularCriterionView;
  if(!M||!V||typeof V.draw!=='function'||typeof V.drawAngle!=='function'||getComputedStyle(root).getPropertyValue('--g4-ready').trim()!=='1'){
    ready.textContent='面面垂直判定的模型、图形或样式未就绪，请重新加载。本任务不可提交；其他任务按各自的就绪提示使用。';return;
  }
  const $=id=>document.getElementById('g4-'+id),keys=[...Object.keys(M.conditionLabels),'canApply','relation'],ruleKeys=Object.keys(M.ruleChoices);
  const options=rows=>rows.map(([key,text])=>'<option value="'+key+'">'+text+'</option>').join('');
  const choice=(id,label,rows,blank=true)=>'<label for="g4-'+id+'">'+label+'</label><select id="g4-'+id+'" aria-describedby="g4-'+id+'-selected">'+(blank?'<option value="">请选择</option>':'')+options(rows)+'</select><span class="g4-selected" id="g4-'+id+'-selected"></span>';
  controls.innerHTML='<p>目标：分别核整条a在α内、a垂直β，再归纳面面垂直判定并用定义组织一般证明。有限坐标只核实例，不代替一般证明。</p>'+
    '<div class="g4-grid"><div>'+choice('case','实例与去前提对照',M.cases,false)+'</div><div>'+choice('orientation','空间构型',M.orientations,false)+'</div><div>'+choice('view','平行投影视向',[['first','视向一'],['second','视向二']],false)+'</div><div>'+choice('flip','观察m射线方向',[['none','原方向'],['beta','反转m射线（夹角换补角）']],false)+'</div></div>'+
    '<fieldset><legend>尺寸草稿 · 应用后改变实际对象</legend><div class="g4-grid">'+['l','w','h'].map((key,i)=>'<div><label for="g4-'+key+'">'+['底长L','底宽W','高度H'][i]+'（2至4的整数）</label><input id="g4-'+key+'" type="number" min="2" max="4" step="1" value="'+[4,3,2][i]+'"></div>').join('')+'</div><button type="button" class="toggle-btn" id="g4-apply">应用尺寸</button><button type="button" class="toggle-btn" id="g4-cancel">取消草稿</button><p role="status" id="g4-draft"></p></fieldset>'+
    '<div class="g4-scene"><section><h3>包含垂线与真实辅助对象</h3><svg id="g4-diagram" viewBox="0 0 600 440" role="img" aria-label="真实直线a、两平面α和β、唯一交线c、实际交点O及可构造时的m和射线"></svg><p id="g4-object-note"></p><p>α蓝色，β绿色；a黄色，c紫色，m青色，O粉色。大箭头直线无限延伸；白色短箭头为观察的a、m射线，白弧只沿这两条真实射线的夹角画出。细灰引线连接标签与原位置，不表示空间直线。</p><p>多边形只是无限平面的显示片；O可能在片外。重合对象保持同位，不挪点制造交点或直角。屏幕投影不保持一般空间角度；a/m的90°只有满足同过棱上O、各在相应面内且都垂棱时，才能叫二面角的直平面角。</p><h3>两射线夹角与平面角条件</h3><p id="g4-angle-note"></p><div id="g4-angle-panel"><svg id="g4-angle-inset" viewBox="0 0 360 190" role="img" aria-label="a与m真实射线夹角的正面量角示意"></svg><p>黄色a射线、青色m射线。把两射线所在平面转到正面看，保留真实夹角；此示意不代替上图的空间位置与平面角条件判断。</p></div></section><section><h3>分别核前提、套用与实际关系</h3><div class="g4-grid">'+Object.entries(M.conditionLabels).map(([k,text])=>'<div>'+choice('answer-'+k,text+'？',[['yes','是'],['no','否']])+'</div>').join('')+'<div>'+choice('answer-canApply','能否按这两个前提直接套用本判定？',[['yes','可以'],['no','不可以']])+'</div><div>'+choice('answer-relation','α与β的实际关系',Object.entries(M.relations))+'</div></div><button type="button" class="toggle-btn" id="g4-check">核对前提与实际关系</button><button type="button" class="toggle-btn" id="g4-scene-reference">查看本例解释（不作答）</button><p role="status" id="g4-feedback"></p><p id="g4-explanation" hidden></p></section></div>'+
    '<fieldset><legend>主动归纳一般判定</legend><p>设α、β为有效平面，a为有效直线。选择a与α的位置、a与β的关系和面面结论；只过交点不等于包含整条垂线。</p><div class="g4-grid">'+ruleKeys.map((k,i)=>'<div>'+choice('rule-'+k,['a与α的位置条件','a与β的位置条件','由这些条件推出'][i],M.ruleChoices[k])+'</div>').join('')+'</div><button type="button" class="toggle-btn" id="g4-rule-check">核对一般陈述</button><button type="button" class="toggle-btn" id="g4-rule-reference">查看判定陈述（不作答）</button><p role="status" id="g4-rule-feedback"></p><p id="g4-rule-help" hidden></p></fieldset>'+
    '<fieldset id="g4-proof-controls" disabled><legend>组织八步一般证明 · 论断与依据分别选择</legend><p>先主动核当前合法例子和一般陈述。判两面不同与确定垂足可交换；在β内作m与证明a垂c也可交换，而证明a垂m须先作m。依赖允许六种合法顺序。这里只核本练习的表达工具，不代表自由证明评定。</p><div class="g4-grid"><div>'+choice('step','下一条论断',Object.entries(M.steps).map(([k,s])=>[k,s.text]))+'</div><div>'+choice('reason','支持该论断的依据',Object.entries(M.reasons))+'</div></div><button type="button" class="toggle-btn" id="g4-proof-submit">提交本步</button><button type="button" class="toggle-btn" id="g4-proof-reset">重作证明</button><ol class="g4-proof" id="g4-proof-list"></ol></fieldset><p role="status" id="g4-proof-feedback"></p>'+
    '<button type="button" class="toggle-btn" id="g4-proof-reference">查看一般论证（不作答）</button><div id="g4-proof-help" hidden><p>已知a在α内且a⊥β。证明只借线面垂直定义、基本事实、平面内作垂线和二面角定义；不倒用F4性质，也不把有限坐标当前提。</p><ol>'+Object.values(M.steps).map(s=>'<li>'+s.text+'依据：'+M.reasons[s.reason]+'。</li>').join('')+'</ol><p>平面角须核同点、同棱、相应平面和各自垂棱，不能只看任意两线成90°。</p></div>'+
    '<p role="status" id="g4-overall"></p><button type="button" class="toggle-btn" id="g4-reset">重置整个判定任务</button><details id="g4-coordinates"><summary>回看实际坐标和对象（不提交）</summary><table><caption>当前构型实际数据</caption><thead><tr><th scope="col">对象</th><th scope="col">坐标或关系</th></tr></thead><tbody id="g4-objects"></tbody></table></details>';
  let scene,judged=false,ruleJudged=false,state=null,dirty=false;
  const readAnswers=()=>Object.fromEntries(keys.map(k=>[k,$('answer-'+k).value]));
  const readRule=()=>Object.fromEntries(ruleKeys.map(k=>[k,$('rule-'+k).value]));
  const selected=()=>{for(const el of controls.querySelectorAll('select'))$(el.id.slice(3)+'-selected').textContent='当前选择：'+el.selectedOptions[0].textContent;};
  const coords=p=>'('+p.map(v=>Number(v.toFixed(6))).join(', ')+')';
  function draw(){
    if(!scene)return;const observation=M.observation(scene,$('flip').value);V.draw($('diagram'),scene,$('view').value,observation);V.drawAngle($('angle-inset'),observation);
    $('angle-panel').hidden=!observation;
    $('angle-note').textContent=!observation?'本构型不能在棱上实际O作本证明的m，未指定a/m夹角或二面角平面角，不能填成0°。':('当前a、m两射线夹角：'+observation.angle.toFixed(1)+'°。'+(observation.validFrame?'同过棱上O、分别在两面内且都垂棱，这是有效的二面角平面角。'+(scene.relation==='perpendicular'?'此角为90°，两面垂直。':'此角不是90°，两面不垂直。'):'a不垂棱c；这个夹角不是二面角的平面角，90°也不能代替构造条件。'));
  }
  function objects(){
    const position={on:'在α内',outside:'不在α内',undefined:'α未定义',noUniquePoint:'没有唯一交点'};
    const ref=scene.O?'O='+coords(scene.O)+'；'+(scene.pointKind==='foot'?'是a与β的真实垂足':'只是a与β的斜交点，不是垂足')+'；'+position[scene.OOnAlpha]+'。':'a与β没有唯一交点O。';
    const actual=scene.c?'两面有真实唯一交线c。':scene.relation==='coincident'?'两面重合，公共部分是整面，没有唯一交线。':scene.relation==='parallel'?'两面平行，没有交线c。':'至少一个平面未定义，不指定面面交线。';
    const auxiliary=scene.m?'m在β内，过棱上O且垂直c。':'没有棱上实际O或唯一c，不作本证明的m。';
    $('object-note').textContent='a由'+scene.selection.a.join('、')+(scene.a?'确定。':'重复端点，未定义。')+ref+actual+auxiliary;
    const rows=Object.entries(scene.points).map(([k,p])=>[k,coords(p)]);rows.push(['a',scene.a?'由'+scene.selection.a.join('、')+'确定的无限直线':'重复端点，直线未定义']);
    for(const[k,label]of [['alpha','α'],['beta','β']])rows.push([label,scene[k]?'由'+scene.selection[k].join('、')+'确定的无限平面':'共线定面点，平面未定义']);
    rows.push(['实际交点/垂足O',ref],['面面真实交线',actual],['辅助线m',auxiliary]);if(scene.c)rows.push(['c的两实际显示点',coords(scene.c.p)+'、'+coords(scene.c.q)]);if(scene.m)rows.push(['m的两实际显示点',coords(scene.m.p)+'、'+coords(scene.m.q)]);
    rows.push(['边界','坐标最多显示6位小数；屏幕投影不保持一般空间角或长度；有限实例不是一般证明。']);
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
    $('overall').textContent=dirty?'有尺寸草稿，先应用或取消；当前图形与已确认记录仍属原尺寸。':state?.complete?'当前例子、一般陈述与八步一般证明均已核对。只完成本片结构化任务，不记录主题完成，也不代表自由证明或迁移达成。':judged&&ruleJudged?(scene.canApply?'判断和一般陈述已核对，可组织一般证明。':'判断和一般陈述已核对；本例缺充分前提，不能用此链证明。缺前提不等于实际结论必假。'):'分别主动核对当前例子与一般陈述；查看参考和换视向均不作答。';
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
    $('feedback').textContent=!r.valid?'请完整选择两项前提、能否套用和实际关系。':r.passed?'四项判断均相符。实际关系与是否满足充分前提须分别判断。':'请核对标出的项；特别区分整条包含、线面垂直、斜交点与垂足以及实际面面关系。';$('explanation').hidden=true;overall();if(!r.valid)$('answer-'+keys.find(k=>!answer[k])).focus();
  });
  $('rule-check').addEventListener('click',()=>{
    if(dirty)return;const rule=readRule(),r=M.judgeRule(rule);ruleJudged=r.passed;invalidateProof('一般陈述重新核对，证明需重新组织。');for(const [k,pass]of Object.entries(r.parts))$('rule-'+k).setAttribute('aria-invalid',String(!pass));
    $('rule-feedback').textContent=!r.valid?'请补全两项条件和结论。':r.passed?'一般判定陈述相符；还须以定义和基本事实论证。':'请核标出的条件：α须包含整条a，a须垂直整个β。';$('rule-help').hidden=true;overall();if(!r.valid)$('rule-'+ruleKeys.find(k=>!rule[k])).focus();
  });
  for(const k of keys)$('answer-'+k).addEventListener('change',()=>{judged=false;$('answer-'+k).removeAttribute('aria-invalid');invalidateProof('作答已修改，旧证明失效。');$('feedback').textContent='作答已修改，请重新核对。';overall();});
  for(const k of ruleKeys)$('rule-'+k).addEventListener('change',()=>{ruleJudged=false;$('rule-'+k).removeAttribute('aria-invalid');invalidateProof('一般陈述已修改，旧证明失效。');$('rule-feedback').textContent='一般陈述已修改，请重新核对。';overall();});
  $('proof-submit').addEventListener('click',()=>{if(dirty||!judged||!ruleJudged)return;const r=M.submit(scene,readAnswers(),readRule(),state,$('step').value,$('reason').value);state=r.state;$('proof-feedback').textContent=r.message;renderProof();overall();});
  $('proof-reset').addEventListener('click',()=>{state=M.start(scene,readAnswers(),readRule());$('proof-feedback').textContent='证明步骤已清空；前提和一般陈述的确认保留。';renderProof();overall();});
  $('scene-reference').addEventListener('click',()=>{$('explanation').textContent=Object.entries(scene.conditions).map(([k,v])=>M.conditionLabels[k]+'：'+(v?'满足':'不满足')).join('；')+'。'+scene.explanation+' 实际关系：'+M.relations[scene.relation]+'。';$('explanation').hidden=!$('explanation').hidden;});
  $('rule-reference').addEventListener('click',()=>{$('rule-help').textContent=M.ruleText;$('rule-help').hidden=!$('rule-help').hidden;});
  $('proof-reference').addEventListener('click',()=>{$('proof-help').hidden=!$('proof-help').hidden;});
  for(const id of ['case','orientation'])$(id).addEventListener('change',()=>{restoreDimensions();rebuild('几何对象已改变，旧判断、一般陈述和证明失效。');});
  for(const id of ['view','flip'])$(id).addEventListener('change',draw);
  for(const k of ['l','w','h'])$(k).addEventListener('input',()=>{dirty=['l','w','h'].some(id=>$(id).value.trim()===''||Number($(id).value)!==scene.config[id]);$('draft').textContent=dirty?'尺寸草稿尚未应用；图和已确认步骤仍属原构型，请应用或取消。':'尺寸与当前图形一致。';overall();});
  $('apply').addEventListener('click',()=>{const invalid=['l','w','h'].find(k=>!$(k).checkValidity()||!Number.isInteger(Number($(k).value))||$(k).value.trim()==='');if(invalid){$('draft').textContent='尺寸须为2至4的整数；草稿未应用，原图与记录保留。';$(invalid).focus();return;}if(!dirty){$('draft').textContent='尺寸未变化，原判断和证明保留。';return;}rebuild('已应用新尺寸；请重新判断。');});
  $('cancel').addEventListener('click',()=>{restoreDimensions();$('draft').textContent='已取消草稿；原图、判断和证明保留。';overall();});
  $('reset').addEventListener('click',()=>{$('case').value='standard';$('orientation').value='xy';$('view').value='first';$('flip').value='none';for(const [k,v]of Object.entries({l:4,w:3,h:2}))$(k).value=v;rebuild('已重置默认构型，请主动判断。');});
  controls.addEventListener('change',selected);
  controls.disabled=false;ready.textContent='面面垂直判定任务已就绪；当前页内独立作答，不写主题完成。';
  new ResizeObserver(draw).observe($('diagram'));rebuild('先比较前提与实际关系，再归纳并组织一般证明。');
})();
