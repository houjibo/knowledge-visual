(function(){
'use strict';
const root=document.getElementById('statistics-data-sources');if(!root)return;const $=id=>document.getElementById('sources-'+id),M=window.KVStatisticsSources;
if(!M){$('status').textContent='来源模型未能加载，本区不能核对；原抽样/分组及其他入口仍独立可用。';return;}
let scene=null,dirty=false,recordConfirmed=false;
const values=phase=>Object.fromEntries(M.fields(scene,phase).map(f=>[f.id,$(phase+'-'+f.id).value]));
function feedback(phase,message,confirmed=false){$(phase+'-feedback').textContent=message;$(phase+'-feedback').dataset.confirmed=String(confirmed);}
function withdraw(){recordConfirmed=false;$('use').disabled=true;$('use-check').disabled=true;feedback('record','记录已修改，请重新核对；解释确认已撤销。');feedback('use','先核当前记录；保留已有解释输入，但不能核对旧记录。');}
function draft(){dirty=true;$('record-check').disabled=true;withdraw();$('status').textContent='问题草稿尚未应用：问题、材料标记、关系图和参考仍对应上次已应用的问题，暂不能核对。';if(scene)render();}
function el(tag,text,parent,attrs={}){const e=document.createElement(tag);if(text!==null)e.textContent=text;for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e;}
function materials(){
 for(const[id,s]of Object.entries(M.sources)){const card=el('section',null,$('cards'),{class:'sources-card',id:'sources-card-'+id});el('h4',s.title,card);el('p','发布/整理：'+s.issuer+'；'+s.publication+'。获取渠道：'+s.channel+'；核查：'+s.checked+'。',card);el('p',s.note,card);const links=el('div',null,card,{class:'sources-links'});for(const[label,url]of s.links)el('a',label,links,{href:url,target:'_blank',rel:'noopener noreferrer'});
  for(const row of s.rows){const table=el('table',null,card,{class:'sources-table'});el('caption',row[0],table);const body=el('tbody',null,table);for(const[k,v]of [['数据时点',row[1]],['原列数值/单位',row[2]],['产生方法',row[3]]]){const tr=el('tr',null,body);el('th',k,tr,{scope:'row'});el('td',v,tr);}}
 }
 for(const row of M.eventLog){const tr=el('tr',null,$('event-rows'));for(const value of row)el('td',value,tr);}
}
function makeFields(phase){
 $(phase+'-fields').replaceChildren();for(const f of M.fields(scene,phase)){const wrap=el('div',null,$(phase+'-fields'),{class:'sources-field'}),id='sources-'+phase+'-'+f.id;el('label',f.label,wrap,{for:id});const input=el(f.choices?'select':'input',null,wrap,{id});
  if(f.choices){el('option','请选择',input,{value:''});for(const[k,v]of Object.entries(f.choices))el('option',v,input,{value:k});const p=el('p','请选择',wrap,{id:id+'-choice',class:'sources-choice'});input.setAttribute('aria-describedby',p.id);}
  else{input.type='text';input.inputMode=f.literal?'text':'decimal';input.autocomplete='off';input.maxLength=24;if(f.literal)input.placeholder='YYYY-MM-DD';}
 }
}
function label(phase,key,a){const f=M.fields(scene,phase).find(f=>f.id===key),v=a[key];return v?(f?.choices?.[v]||v):'未填写';}
function render(){
 const a=values('record'),b=values('use'),metadata=scene.kind==='official'?'数据时点：'+label('record','time',a)+'；原值：'+label('record','rawValue',a)+'；原单位：'+label('record','rawUnit',a)+'；范围：'+label('record','scope',a):'对象：'+label('record','object',a)+'；变量：'+label('record','variable',a)+'；格式：'+label('record','unit',a),use=(b.value?'我的填值：'+b.value+'；':'')+'证据：'+label('use','evidence',b);
 $('flow').replaceChildren();for(const[key,title,text]of [['question','问题',scene.name],['source','我的候选来源 / 途径',label('record','source',a)],['record','我的主要记录',metadata],['use','我的用途解释',use]]){const li=el('li',null,$('flow'),{'data-source-node':key});el('strong',title,li);el('span',text,li);}
 $('flow-status').textContent=dirty?'未应用的问题草稿：上图仍对应上次问题，不能核对。':recordConfirmed?($('use-feedback').dataset.confirmed==='true'?'本次记录和用途解释已分别核对；关系图只回显，不自动作答。':'来源/条件记录已核；用途解释仍须独立核对，关系图不会自动作答。'):'当前记录尚未核对；图只回显输入，不代表正确。';
 const show=$('highlight').checked;for(const id of Object.keys(M.sources))document.getElementById('sources-card-'+id).dataset.relevant=String(show&&scene.kind==='official'&&scene.source===id);
 $('event-material').hidden=scene.kind!=='events';$('plan-material').hidden=!['preference','boats'].includes(scene.kind);$('plan-material').textContent=scene.kind==='preference'?'虚构资源：24名成员，尚无回答。可逐人访谈或匿名填写同一中性分类问题；目前只有计划，不显示伪造调查结果。':scene.kind==='boats'?'虚构资源：两种折法、每法10艘新船；同规格纸/垫片、固定水深与同一加载规则。这里没有实测承载结果，不把计划画成真实试验图。':'';
}
function apply(){const next=M.snapshot({task:$('task').value});if(!next.ok){draft();$('status').textContent=next.message;$('task').focus();return;}scene=next;dirty=false;recordConfirmed=false;makeFields('record');makeFields('use');$('question-title').textContent=scene.name;$('question').textContent=scene.prompt;$('record').disabled=false;$('record-check').disabled=false;$('use').disabled=true;$('use-check').disabled=true;$('observation').hidden=false;$('reference-text').textContent=M.reference(scene);$('use-note').textContent=scene.kind==='official'?'从已核原列数值换单位，不增加原表精度；再解释对象和时间边界。':scene.kind==='events'?'核给定虚构对照记录的事件数，区分每次事件、不同书号和时间窗；这不是现场采集结果。':'解释这份计划能做什么、尚未做什么；不把计划或随机数当真实回答/测量。';feedback('record','请从材料或题设主动记录，所有答案均为空白。');feedback('use','先核来源/条件，再解释；不写主题完成。');render();$('status').textContent='问题已应用；记录、用途与解释分开核对，参考不填答。本任务不保存作答。';root.dataset.ready='true';}
function edit(phase,e){const f=M.fields(scene,phase).find(f=>'sources-'+phase+'-'+f.id===e.target.id);if(!f)return;if(f.choices)$(phase+'-'+f.id+'-choice').textContent=e.target.selectedOptions[0]?.textContent||'请选择';for(const field of M.fields(scene,phase))$(phase+'-'+field.id).removeAttribute('aria-invalid');if(phase==='record')withdraw();else feedback('use','用途/解释已修改，请重新核对。');render();}
function showResult(r){feedback(r.phase,r.message,r.ok);if(!r.ok){const input=$(r.phase+'-'+r.field);input.setAttribute('aria-invalid','true');input.focus();input.scrollIntoView({block:'center'});}}
for(const[k,q]of Object.entries(M.questions))el('option',q.name,$('task'),{value:k});
for(const phase of ['record','use'])for(const event of ['input','change'])$(phase+'-fields').addEventListener(event,e=>edit(phase,e));
$('task').addEventListener('change',draft);$('apply').addEventListener('click',apply);$('highlight').addEventListener('change',render);
$('record-check').addEventListener('click',()=>{if(dirty||!scene)return;const r=M.gradeRecord(scene,values('record'));recordConfirmed=r.ok;$('use').disabled=!r.ok;$('use-check').disabled=!r.ok;showResult(r);render();});
$('use-check').addEventListener('click',()=>{if(dirty||!recordConfirmed||!scene)return;const r=M.gradeUse(scene,values('record'),values('use'));if(r.phase==='record'&&!r.ok){withdraw();}showResult(r);render();});
materials();$('config').disabled=false;$('task').value='yearbook2024';apply();
})();
