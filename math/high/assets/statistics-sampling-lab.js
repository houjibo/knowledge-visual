(function(){
'use strict';
const root=document.getElementById('statistics-sampling-design');if(!root)return;
const $=id=>document.getElementById('sampling-'+id),M=window.KVSamplingDesign;
if(!M){$('status').textContent='抽样设计模型未能加载，本区不能核对/执行；原抽样、来源任务、分组和习题仍独立可用。';return;}
let scene=null,dirty=false,planConfirmed=false,execution=null,timer=null,generation=0,graphs=[];
function el(tag,text,parent,attrs={}){const e=document.createElement(tag);if(text!==null)e.textContent=text;for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e;}
function svgEl(tag,attrs,parent,text){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;if(parent)parent.append(e);return e;}
const values=phase=>Object.fromEntries(M.fields(scene,phase,execution).map(f=>[f.id,$(phase+'-'+f.id).value]));
function feedback(phase,message,ok=false){$(phase+'-feedback').textContent=message;$(phase+'-feedback').dataset.confirmed=String(ok);}
function stopTimer(){generation++;if(timer!==null)clearTimeout(timer);timer=null;}
function reference(){if(scene)$('reference-text').textContent=M.reference(scene,planConfirmed&&!dirty?execution:null);}
function fields(phase){
 $(phase+'-fields').replaceChildren();for(const f of M.fields(scene,phase,execution)){
  const wrap=el('div',null,$(phase+'-fields'),{class:'sampling-field'}),id='sampling-'+phase+'-'+f.id;el('label',f.label,wrap,{for:id});const input=el(f.choices?'select':'input',null,wrap,{id});
  if(f.choices){el('option','请选择',input,{value:''});for(const[k,v]of Object.entries(f.choices))el('option',v,input,{value:k});const p=el('p','请选择',wrap,{id:id+'-choice',class:'sampling-choice'});input.setAttribute('aria-describedby',p.id);}
  else{input.type='text';input.inputMode='text';input.autocomplete='off';input.maxLength=f.ids?80:32;}
 }
}
function controls(){
 const locked=dirty||!planConfirmed;
 $('plan-check').disabled=dirty||!scene;$('execution').disabled=locked;$('run').disabled=locked;
 $('reset').disabled=locked;$('pause').disabled=locked||execution?.phase!=='running';$('continue').disabled=locked||!execution||!['paused','exhausted'].includes(execution.phase);
 const ready=!locked&&execution?.phase==='complete';$('use').disabled=!ready;$('use-check').disabled=!ready;
}
function population(){
 $('population-grid').replaceChildren();for(const b of scene.books){const chosen=execution?.selected.includes(b.id)||false,card=el('div',null,$('population-grid'),{class:'sampling-book','data-id':b.id,'data-selected':String(chosen)});el('strong','#'+b.id+(b.layer?' · '+b.layer:''),card);el('span',chosen?'已接受':'未接受',card);el('span',chosen||$('population').checked?b.pages+'页':'尚未抽中 / 测值未展',card);}
}
function traceText(t){
 if(t.kind==='swap')return'洗牌：交换位置'+t.i+'与'+t.j+'，当前完整编号顺序 '+t.order.join('、')+'。';
 if(t.kind==='start')return'完整洗牌后，在1—5等机会选得起点位置'+t.start+'。';
 const prefix=t.layer?t.layer+'层：':'';
 if(t.kind==='outside')return prefix+'候选'+t.id+'不属于当前总体/层，排除。';
 if(t.kind==='duplicate')return prefix+'候选'+t.id+'已接受过，排除重复。';
 return prefix+(t.candidateRange?'候选':'抽取')+t.id+'，接受为第'+(execution.trace.filter(x=>x.kind==='accepted').indexOf(t)+1)+'本'+(t.position?'（打乱名单的位置'+t.position+'）':'')+'。';
}
function renderExecution(){
 population();$('sample-rows').replaceChildren();$('trace-rows').replaceChildren();$('result').hidden=!execution;
 if(execution){
  execution.selected.forEach((id,i)=>{const b=scene.books.find(b=>b.id===id),tr=el('tr',null,$('sample-rows'));for(const x of [i+1,'#'+id+(b.layer?' / '+b.layer:''),b.pages])el('td',String(x),tr);});
  for(const t of execution.trace)el('li',traceText(t),$('trace-rows'));
  $('order').textContent=execution.plan.method==='shuffleSystematic'?'本轮完整名单顺序：'+execution.permutation.join('、')+'；'+(execution.start===null?'尚未确定随机起点。':'实际随机起点位置'+execution.start+'，间隔5。'):'实际接受顺序：'+(execution.selected.join('、')||'尚无')+'。';
  const stale=dirty||!planConfirmed;
  $('result').querySelector('h3').textContent=stale?'上次方案的实际样本（当前已失效）':'本轮实际抽取';
  const message=stale?'当前方案已修改/问题为草稿；下方仍是上次方案的样本，当前不能核对或执行。上次样本'+(execution.phase==='complete'?'已取满。':'尚未取满。'):execution.message;
  $('run-status').textContent=message+' 实际已接受'+execution.selected.length+'/'+scene.n+'本。'+(execution.plan.method==='numbers'?' 当前第'+execution.batch+'批已用'+execution.batchUsed+'/20个候选；本轮累计'+execution.totalCandidates+'/200。':'');
 }else{$('run-status').textContent='尚未执行，实际已接受0/'+scene.n+'本；核方案不自动抽样。';$('order').textContent='';}
 controls();reference();
}
function showResult(r){feedback(r.phase,r.message,r.ok);if(!r.ok){const input=$(r.phase+'-'+r.field);if(input){input.setAttribute('aria-invalid','true');input.focus();input.scrollIntoView({block:'center'});}}}
function pauseRun(reason){if(execution?.phase!=='running')return;stopTimer();execution=M.pause(execution);renderExecution();$('run-status').textContent=reason+' '+$('run-status').textContent;}
function draft(){dirty=true;stopTimer();execution=M.pause(execution);planConfirmed=false;feedback('plan','问题草稿尚未应用；下方问题、方案、样本与对照仍对应上次已应用的问题。');feedback('use','当前是问题草稿，不能核对旧样本；输入保留。');$('status').textContent='问题草稿尚未应用；保留旧问题/图表/原输入，暂禁核对和执行。';if(scene)renderExecution();}
function changed(phase,e){
 const f=M.fields(scene,phase,execution).find(f=>'sampling-'+phase+'-'+f.id===e.target.id);if(!f)return;
 if(f.choices)$(phase+'-'+f.id+'-choice').textContent=e.target.selectedOptions[0]?.textContent||'请选择';for(const field of M.fields(scene,phase,execution))$(phase+'-'+field.id).removeAttribute('aria-invalid');
 if(phase==='plan'){stopTimer();execution=M.pause(execution);planConfirmed=false;feedback('plan','方案已修改，请重新核；原样本保留为旧方案观察，不再用于核对。');feedback('use','前置方案已变，解释确认已撤销，保留输入但禁核对。');}
 else feedback('use','本次计算/解释已修改，请重新核对。');
 renderExecution();
}
function table(parent,caption,head,rows){const t=el('table',null,parent,{class:'sampling-table'});el('caption',caption,t);const tr=el('tr',null,el('thead',null,t));for(const h of head)el('th',h,tr,{scope:'col'});const body=el('tbody',null,t);for(const row of rows){const r=el('tr',null,body);for(const x of row)el('td',String(x),r);}return t;}
function drawDistribution(svg,space){
 const w=Math.max(120,Math.floor(svg.clientWidth)),h=270,left=42,right=w-20,top=24,bottom=207;svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.replaceChildren();
 svgEl('title',{},svg,'此固定虚构总体中样本均值的完整概率分布');
 for(const p of [0,.5,1]){const y=bottom-p*(bottom-top);svgEl('line',{x1:left,x2:right,y1:y,y2:y,stroke:'#6c8e9e','stroke-width':1},svg);svgEl('text',{x:left-8,y:y+5,'text-anchor':'end',fill:'#e6f5ff','font-size':14},svg,p===.5?'1/2':String(p));}
 svgEl('text',{x:8,y:15,fill:'#e6f5ff','font-size':14},svg,'概率');
 for(const mean of [100,350,600]){
  const point=space.points.find(p=>p.value===mean),count=point?.count||0,p=count/space.total,x=left+14+(mean-100)/500*(right-left-28),bw=Math.min(24,(right-left)/7),height=p*(bottom-top);
  svgEl('rect',{x:x-bw/2,y:bottom-height,width:bw,height,fill:'#60d6bd','data-mean':mean,'data-count':count,'data-total':space.total},svg);
  svgEl('text',{x,y:bottom-height-8,'text-anchor':'middle',fill:'#f0fbff','font-size':14},svg,count+'/'+space.total);
  svgEl('text',{x,y:230,'text-anchor':'middle',fill:'#e6f5ff','font-size':14},svg,String(mean));
 }
 svgEl('text',{x:w/2,y:259,'text-anchor':'middle',fill:'#e6f5ff','font-size':14},svg,'样本均值 / 页');
}
const resize=typeof ResizeObserver==='function'?new ResizeObserver(()=>{for(const g of graphs)drawDistribution(g.svg,g.space);}):null;
function sampleSpace(parent,caption,space){const detail=el('details',null,parent);el('summary',caption+'（'+space.total+'种等可能样本）',detail);table(detail,caption,['序号','编号组合','均值/页'],space.samples.map((r,i)=>[i+1,r.ids.join('、'),r.mean]));}
function comparisons(){
 if(resize)resize.disconnect();graphs=[];$('comparison-body').replaceChildren();$('comparison').hidden=false;const parent=$('comparison-body'),data=M.mechanisms(scene);
 if(scene.id==='srs'){
  el('p','本题6本取2本：任意二元样本有15种，理想SRS下各1/15，每本入样概率1/3。下例另用4本说明“个体等机会”还不够，不能把它与本题6本混成同一个总体。',parent);
  table(parent,'另一个4本配对反例：只等机会选{1,2}或{3,4}',['所有二元组合','在配对规则下'],data.toy.all.map(pair=>[pair.join('、'),data.toy.admitted.some(p=>p.join(',')===pair.join(','))?'可出现（1/2）':'不可出现（0）']));
  el('p','四本中每本入样概率都为1/2，却只允许2/6种组合；SRS须让所有同样大小样本等可能。',parent);sampleSpace(parent,'本题6本SRS全部样本',data.simple);
 }else if(scene.id==='stratified'){
  el('p','本题理想配额1.2/1.2/1.6，依明示取整规则为1/1/2；A/B同余数按层序处理。本例不等抽取率，合成均值须分清样本等权和总体层权重。',parent);
  table(parent,'本题容量、配额和理想层内随机入样率',['层','容量/配额','总体层权重','个体入样率'],[['A','3 / 1','3/10','1/3'],['B','3 / 1','3/10','1/3'],['C','4 / 2','4/10','1/2']]);
  el('p','理想层内随机且独立抽取的54种样本完全枚举：总体均值'+data.populationMean+'页，合并样本均值的设计期望'+data.raw.expectation+'页；用总体层权重合成的期望'+data.weighted.expectation+'页。不是某次样本结果，也不据此完成一般分层方差推断。',parent);sampleSpace(parent,'分层全部样本与合并均值',data.raw);sampleSpace(parent,'同一分层样本的层权重合成均值',data.weighted);
 }else{
  el('p','此处是已知虚构全总体的机制对照，不是运行几次随机动画证明概率。原序随机起点仅有5种样本，每本入样概率1/5；SRS有45种二元组合。均匀打乱全名单后取系统位置对，在理想假设下也有与SRS相同的二元样本分布。',parent);
  const label=el('label','观察原序基准的某个起点（不改当前方案/样本）',parent,{for:'sampling-baseline-start'}),select=el('select',null,parent,{id:'sampling-baseline-start'});for(let r=1;r<=5;r++)el('option',String(r),select,{value:r});
  const baseline=el('p','',parent,{id:'sampling-baseline-observation'});const update=()=>{const r=Number(select.value);baseline.textContent='原序起点'+r+' → 编号'+r+'、'+(r+5)+' → 页数'+scene.books[r-1].pages+'、'+scene.books[r+4].pages+'，样本均值'+scene.books[r-1].pages+'页。';};select.addEventListener('change',update);update();
  const grid=el('div',null,parent,{class:'sampling-comparisons'});
  for(const[key,title]of [['systematic','原序随机起点系统'],['simple','SRS / 均匀打乱后系统']]){const box=el('section',null,grid,{class:'sampling-comparison'});el('h4',title,box);const svg=svgEl('svg',{class:'sampling-distribution',role:'img','aria-label':title+'的样本均值概率分布','data-distribution':key},box);graphs.push({svg,space:data[key]});}
  table(parent,'同一固定总体的完整分布对照',['设计','均值期望/页','设计方差/页²'],[['原序系统',data.systematic.expectation,data.systematic.variance],['SRS/打乱后系统',data.simple.expectation,data.simple.variance]]);
  el('p','总体均值为200页。设计方差是所有可能样本均值围绕设计期望的加权平方偏离，单位页²；不是本轮两本读物的描述方差。本例原序系统精度较差，但期望仍等于总体，不是“必有偏”。任何一次SRS或打乱后系统也不保证更接近200页。',parent);sampleSpace(parent,'原序系统全部起点',data.systematic);sampleSpace(parent,'SRS全部二元样本',data.simple);
 }
 for(const g of graphs){drawDistribution(g.svg,g.space);if(resize)resize.observe(g.svg);}
}
function apply(){
 const next=M.snapshot($('task').value);if(!next.ok){draft();$('status').textContent=next.message;$('task').focus();return;}
 stopTimer();scene=next;dirty=false;planConfirmed=false;execution=null;fields('plan');fields('use');$('plan').disabled=false;$('observation').hidden=false;$('question-title').textContent=scene.name;$('question').textContent=scene.prompt;
 $('execution-note').textContent='先核当前方案。随机编号候选范围为0至N+3（含），每批最多20个、本轮最多200个；耗尽保未完成。抽签不放回逐本取出；打乱后系统展示完整重排及随机起点。';
 feedback('plan','请主动构造方案，所有答案均为空白。');feedback('use','先按当前已核方案完成实际样本，再主动计算和解释。');comparisons();renderExecution();$('status').textContent='问题已应用；方案、实际样本、计算与解释分开核对。参考不填答，不保存作答或写主题完成。';root.dataset.ready='true';
}
function step(){
 if(dirty||!planConfirmed||execution?.phase!=='running')return;
 const token=generation;timer=setTimeout(()=>{timer=null;if(token!==generation||dirty||!planConfirmed||execution?.phase!=='running')return;execution=M.advance(execution,Math.random());renderExecution();if(execution.phase==='running')step();},120);
}
function run(){
 const check=M.gradePlan(scene,values('plan'));if(!check.ok){planConfirmed=false;showResult(check);controls();return;}
 stopTimer();execution=M.begin(scene,values('plan'));fields('use');feedback('use','新一轮已开始，旧样本答案和确认已清空；未取满不能核对。');renderExecution();step();
}
$('plan-check').addEventListener('click',()=>{
 if(dirty||!scene)return;stopTimer();const r=M.gradePlan(scene,values('plan'));planConfirmed=r.ok;if(r.ok){execution=null;fields('use');feedback('use','方案已核但尚未执行；请开始一轮，再主动计算解释。');$('execution-note').textContent='已核协议：'+M.fields(scene,'plan').find(f=>f.id==='method').choices[r.plan.method]+'。候选编号范围0至'+(scene.N+3)+'；随机编号每批20个、本轮最多200个，耗尽不会自动补号。';}else execution=M.pause(execution);showResult(r);renderExecution();
});
$('run').addEventListener('click',()=>{if(!dirty&&planConfirmed)run();});
$('pause').addEventListener('click',()=>pauseRun('已手动暂停本轮。'));
$('continue').addEventListener('click',()=>{
 if(dirty||!planConfirmed||!execution)return;const r=M.gradePlan(scene,values('plan'));if(!r.ok||r.signature!==execution.signature){planConfirmed=false;feedback('plan','方案与本轮不符，请重新核方案并开始新一轮。');controls();return;}
 stopTimer();execution=M.resume(execution);renderExecution();step();
});
$('reset').addEventListener('click',()=>{stopTimer();execution=null;fields('use');feedback('use','本轮样本已重置，实际接受0本；方案输入保留，旧回调不再加入。');renderExecution();});
$('use-check').addEventListener('click',()=>{if(dirty||!planConfirmed||!scene)return;const r=M.gradeUse(scene,values('plan'),execution,values('use'));if(r.phase==='plan'&&!r.ok){stopTimer();planConfirmed=false;execution=M.pause(execution);feedback('use','前置方案未通过，解释确认已撤销。');}showResult(r);renderExecution();});
for(const phase of ['plan','use'])for(const event of ['input','change'])$(phase+'-fields').addEventListener(event,e=>changed(phase,e));
for(const[id,s]of Object.entries(M.scenes))el('option',s.name,$('task'),{value:id});
$('task').addEventListener('change',draft);$('apply').addEventListener('click',apply);$('population').addEventListener('change',population);
root.addEventListener('toggle',e=>{if(e.target===root&&!root.open)pauseRun('已折叠本任务。');});
new MutationObserver(()=>{if(!document.getElementById('panel0').classList.contains('active'))pauseRun('已离开抽样入口。');}).observe(document.getElementById('panel0'),{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseRun('页面已隐藏。');});window.addEventListener('pagehide',()=>pauseRun('页面已退出。'));
if(!resize)window.addEventListener('resize',()=>{for(const g of graphs)drawDistribution(g.svg,g.space);});
$('config').disabled=false;$('task').value='srs';apply();
})();
