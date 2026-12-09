(function(){
'use strict';
const root=document.getElementById('statistics-percentile-estimation'),controls=document.getElementById('pe-controls'),status=document.getElementById('pe-status');if(!root||!controls||!status)return;
const M=window.KVPercentileEstimation;
if(!M||getComputedStyle(root).getPropertyValue('--pe-ready').trim()!=='1'){status.textContent='百分位模型或样式未就绪，本区不能抽样或核对；原四入口、同批分组、来源和抽样方案仍可按各自状态使用。';return;}
const $=id=>document.getElementById('pe-'+id),layers=['sort','position','threshold','interpretation'];
function el(tag,text,parent,attrs={}){const e=document.createElement(tag);if(text!==null)e.textContent=text;for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e;}
function svgEl(tag,attrs,parent,text){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;if(parent)parent.append(e);return e;}
const fields={
 sort:[['ids','当前样本按页数从小到大的编号（空格分隔，重复页数仍逐本列出）']],
 position:[['position','精确位置 np/100（小数或分数）'],['kind','位置类型',{integer:'整数k，取第k与第k+1项的平均数',noninteger:'非整数，取不小于该位置的最小整数项'}],['indices','实际取用的排序项号（不是编号；两项用空格分隔）']],
 threshold:[['threshold','按本页算法得到的样本阈值（页）'],['le','样本中页数≤该阈值的本数'],['ge','样本中页数≥该阈值的本数']],
 interpretation:[['populationThreshold','同一p、同一算法的虚构总体阈值（页）'],['populationLe','总体8本中，页数≤本次样本阈值的本数'],['populationGe','总体8本中，页数≥本次样本阈值的本数'],['totalSamples','当前样本量下，全部等可能无序编号样本的种数'],...Object.entries(M.interpretationChoices).map(([k,v],i)=>[k,['我们用样本阈值估计什么？','本次样本阈值与同约定总体阈值的比较','同一总体其他等大小样本会怎样？','样本计数可否保证总体恰好指定比例？','本例枚举能否证明分位估计普遍无偏？','虚构全总体参照的边界'][i],v])]
};
controls.innerHTML='<p>固定虚构总体：8本读物，编号1—8，变量为每本页数。重复页数属于不同读物。本区与原直方图、原抽样的数据分别保存，不保存作答或写主题完成。</p><p>先分清计数性质：阈值使至少p%的观测值≤它、至少(100−p)%的观测值≥它，满足性质的数可能不唯一。“至少”不等于“恰好”，阈值仍以页为单位。本页再采用人教A版必修第二册印刷203—204页的原始数据算法选定一个阈值：先排序，计算np/100；若为整数k，取第k、k+1项均值；否则取上整项。只开放0&lt;p&lt;100，不混用分组插值或软件默认口径。<a href="https://book.pep.com.cn/1421001122191/mobile/index.html" target="_blank" rel="noopener noreferrer">出版社电子版（2026-12-10核查）</a></p>'+
 '<fieldset><legend>1 · 问题与百分比草稿</legend><div class="pe-grid"><div><label for="pe-case">有限案例或实际随机抽样</label><select id="pe-case"></select><span id="pe-case-selected" class="pe-selected"></span></div><div><label for="pe-p">百分比p（0至100之间，单位%）</label><input id="pe-p" type="text" inputmode="text" autocomplete="off" maxlength="40"></div></div><p>p接受至多6位小数或分母不超过100万的分数。选择案例会在草稿中显示建议p，应用才生效；只改p沿用当前样本，绝不重新抽样。位置答案可用至多8位小数或分母不超过1亿的分数保持精确。</p><button type="button" class="btn btn-primary" id="pe-apply">应用问题与p</button><button type="button" class="btn btn-secondary" id="pe-cancel">取消草稿</button><p id="pe-draft" role="status"></p></fieldset>'+
 '<fieldset id="pe-execution"><legend>2 · 样本从哪里来</legend><p id="pe-source"></p><button type="button" class="btn btn-primary" id="pe-run">开始一轮完整洗牌</button><button type="button" class="btn btn-secondary" id="pe-pause">暂停</button><button type="button" class="btn btn-secondary" id="pe-continue">继续本轮</button><button type="button" class="btn btn-secondary" id="pe-reset">重置本题样本与作答</button></fieldset><p id="pe-run-status" role="status"></p>'+
 '<label class="pe-observe"><input id="pe-population" type="checkbox">观察全部虚构总体页数（不填答）</label><div class="pe-population" id="pe-population-grid"></div><table><caption>当前实际样本，保留原顺序与不同编号</caption><thead><tr><th scope="col">顺序</th><th scope="col">编号</th><th scope="col">页数</th></tr></thead><tbody id="pe-sample-rows"></tbody></table><details id="pe-trace"><summary>回看本轮完整洗牌轨迹（观察）</summary><div class="pe-scroll" role="region" aria-label="洗牌各步完整编号序列" tabindex="0"><ol id="pe-trace-rows"></ol></div></details>'+
 layers.map((layer,i)=>'<fieldset id="pe-'+layer+'" data-pe-layer="'+layer+'" disabled><legend>'+[ '3 · 主动排序','4 · 精确位置与取项','5 · 阈值与实际计数','6 · 用样本估计总体'][i]+'</legend><div id="pe-'+layer+'-fields" class="pe-grid"></div><button type="button" class="btn btn-primary" id="pe-'+layer+'-check">核对'+['排序','位置与规则','阈值与计数','总体估计解释'][i]+'</button></fieldset><p id="pe-'+layer+'-feedback" class="pe-feedback" data-confirmed="false" role="status">尚未主动核对。</p>').join('')+
 '<details id="pe-comparison"><summary>观察同一虚构总体与全部等可能样本（不填答）</summary><p>已知全总体只是教学参照，真实调查通常不能直接看到它。下图完全枚举相同n和p的无序编号样本；理想独立均匀洗牌使它们等可能，不是运行几次动画就证明概率，也不证明随机数质量。</p><p id="pe-comparison-note"></p><table><caption>用于教学对照的已知虚构全总体</caption><thead><tr><th scope="col">编号</th><th scope="col">页数</th></tr></thead><tbody id="pe-full-population"></tbody></table><svg id="pe-distribution" role="img" aria-label="同一总体相同n和p的样本百分位阈值概率分布"></svg><p id="pe-current-marker"></p><table><caption>全部样本阈值的精确频数与概率</caption><thead><tr><th scope="col">阈值/页</th><th scope="col">样本种数</th><th scope="col">概率</th></tr></thead><tbody id="pe-frequency-rows"></tbody></table><details><summary>回看全部无序编号样本与阈值</summary><div class="pe-scroll" role="region" aria-label="所有样本编号和对应阈值" tabindex="0"><table><caption id="pe-all-caption"></caption><thead><tr><th scope="col">编号组合</th><th scope="col">阈值/页</th></tr></thead><tbody id="pe-all-sample-rows"></tbody></table></div></details></details>'+
 '<details id="pe-reference"><summary>本次计算与解释参考（只观察，不填答）</summary><p id="pe-reference-text"></p></details><p id="pe-overall" class="pe-feedback" role="status"></p>';
let scene=null,execution=null,dirty=false,timer=null,generation=0,runSerial=0,confirmed=layers.map(()=>false),space=null;
function feedback(layer,text,ok=false){$(layer+'-feedback').textContent=text;$(layer+'-feedback').dataset.confirmed=String(ok);}
function createFields(){for(const layer of layers)for(const[key,label,options]of fields[layer]){const box=el('div',null,$(layer+'-fields')),id='pe-'+layer+'-'+key;el('label',label,box,{for:id});const input=el(options?'select':'input',null,box,{id});if(options){el('option','请选择',input,{value:''});for(const[k,v]of Object.entries(options))el('option',v,input,{value:k});el('span','当前选择：请选择',box,{id:id+'-selected',class:'pe-selected'});input.setAttribute('aria-describedby',id+'-selected');}else{input.type='text';input.inputMode='text';input.autocomplete='off';input.maxLength=80;}}}
const read=layer=>Object.fromEntries(fields[layer].map(([k])=>[k,$(layer+'-'+k).value]));
function updateSelects(){for(const select of controls.querySelectorAll('select')){const label=document.getElementById(select.id+'-selected');if(label)label.textContent='当前选择：'+(select.selectedOptions[0]?.textContent||'请选择');}}
function stop(){generation++;if(timer!==null)clearTimeout(timer);timer=null;}
function invalidate(from,message){for(let i=from;i<layers.length;i++){confirmed[i]=false;feedback(layers[i],message);}}
function clearAnswers(){confirmed=layers.map(()=>false);for(const layer of layers){for(const[key]of fields[layer]){$(layer+'-'+key).value='';$(layer+'-'+key).removeAttribute('aria-invalid');}feedback(layer,'本次尚未主动核对；参考不填答。');}updateSelects();}
function sync(){
 const actual=M.sample(scene,execution);for(let i=0;i<layers.length;i++)$(layers[i]).disabled=dirty||!actual||(i>0&&!confirmed[i-1]);
 $('execution').disabled=dirty;$('run').disabled=dirty||!scene?.random||execution?.phase==='running';$('pause').disabled=dirty||execution?.phase!=='running';$('continue').disabled=dirty||execution?.phase!=='paused';
 $('overall').textContent=dirty?'有未应用草稿，图表/样本/输入仍属上次配置；先应用或取消。':confirmed.every(Boolean)?'本次排序、位置、阈值/计数及总体估计解释均已核；只完成有限练习，不代表真实调查、开放推断或迁移，不写主题完成。':!actual?'先完成本轮实际样本，不用未完成的洗牌确认答案。':'按排序→位置/取项→阈值/计数→总体估计逐层主动核对；观察不作答。';
 root.dataset.signature=scene?.signature||'';root.dataset.sampleSignature=actual?.signature||'';
}
function tableRows(id,rows){$(id).replaceChildren();for(const row of rows){const tr=el('tr',null,$(id));for(const item of row)el('td',String(item),tr);}}
function draw(){
 if(!space)return;const svg=$('distribution'),w=Math.max(200,Math.floor(svg.clientWidth)),left=43,right=w-15,top=27,bottom=235;svg.setAttribute('viewBox','0 0 '+w+' 300');svg.replaceChildren();
 svgEl('title',{},svg,'同一虚构总体，n='+scene.n+'、p='+M.format(scene.p)+'%的样本阈值概率分布');svgEl('desc',{},svg,'绿柱对应所有等可能编号样本的精确频率；黄色虚线标记当前实际样本阈值。精确数据见表。');
 for(const q of [0,.5,1]){const y=bottom-q*(bottom-top);svgEl('line',{x1:left,x2:right,y1:y,y2:y,stroke:'#7894a8'},svg);svgEl('text',{x:left-7,y:y+5,'text-anchor':'end',fill:'#e7f3ff','font-size':14},svg,q===.5?'1/2':String(q));}
 svgEl('text',{x:4,y:17,fill:'#e7f3ff','font-size':14},svg,'概率');const x=v=>left+(v-20)/70*(right-left),bw=Math.max(2,Math.min(20,(right-left)/20));
 for(const point of space.points){const height=point.count/space.total*(bottom-top),bar=svgEl('rect',{x:x(point.value)-bw/2,y:bottom-height,width:bw,height,fill:'#63dbba','data-threshold':point.threshold,'data-count':point.count,'data-total':space.total},svg);svgEl('title',{},bar,point.threshold+'页：'+point.count+'/'+space.total);}
 for(const tick of [20,55,90])svgEl('text',{x:x(tick),y:259,'text-anchor':'middle',fill:'#e7f3ff','font-size':14},svg,String(tick));
 svgEl('text',{x:w/2,y:285,'text-anchor':'middle',fill:'#e7f3ff','font-size':14},svg,'样本百分位阈值 / 页');const want=M.expected(scene,execution);if(want){const value=M.numeric(want.threshold);svgEl('line',{x1:x(value),x2:x(value),y1:top,y2:bottom,stroke:'#ffd363','stroke-width':2,'stroke-dasharray':'5 3','data-current-threshold':M.format(want.threshold)},svg);}
}
function comparison(){
 space=M.distribution(scene);$('comparison-note').textContent='当前n='+scene.n+'，p='+M.format(scene.p)+'%；全部'+space.total+'种等可能样本。同约定总体阈值='+space.populationThreshold+'页；样本阈值设计均值='+space.designMean+'页；低于/等于/高于总体阈值分别'+space.relationCounts.lower+'/'+space.relationCounts.equal+'/'+space.relationCounts.higher+'种。设计均值不是当前样本阈值，也不保证普遍无偏。';
 tableRows('full-population',M.population.map(b=>['#'+b.id,b.pages]));tableRows('frequency-rows',space.points.map(p=>[p.threshold,p.count,p.count+'/'+space.total]));tableRows('all-sample-rows',space.samples.map(s=>[s.ids.join('、'),s.threshold]));$('all-caption').textContent='当前全部'+space.total+'种无序编号样本，每种概率1/'+space.total;draw();
}
function render(){
 const actual=M.sample(scene,execution);$('population-grid').replaceChildren();for(const b of M.population){const selected=actual?.ids.includes(b.id)||false,card=el('div',null,$('population-grid'),{class:'pe-book','data-id':b.id,'data-selected':String(selected)});el('strong','#'+b.id,card);el('span',selected||$('population').checked?b.pages+'页':'未入样 / 测值未展',card);}
 tableRows('sample-rows',actual?actual.rows.map((b,i)=>[i+1,'#'+b.id,b.pages]):[]);$('trace-rows').replaceChildren();for(const t of execution?.trace||[])el('li','交换位置'+(t.i+1)+'与'+(t.j+1)+'；完整编号序列 '+t.order.join('、')+'。',$('trace-rows'));
 $('source').textContent=scene.random?'每轮对全部8编号作完整7步Fisher–Yates洗牌，再取前'+scene.n+'本。理想各步独立等可能时，每种同大小编号样本等可能；计算机模拟不证明随机数质量或真实调查。':'这是明确给定的固定原创样本，用于练习规则；不声称它是刚刚随机抽得。';
 $('run-status').textContent=dirty?'配置草稿未应用，以下样本与轨迹仍属上次配置。':actual?actual.source+'；实际编号 '+actual.ids.join('、')+'，共'+actual.n+'本。':execution?.ok?'本轮'+(execution.phase==='paused'?'已暂停':'进行中')+'，已完成'+execution.trace.length+'/7步；完整洗牌前不接受任何样本。':execution?.message||'尚未开始完整洗牌，实际样本0本。';
 const want=M.expected(scene,execution);$('current-marker').textContent=want?'黄虚线：本次样本阈值 '+M.format(want.threshold)+'页；它来自当前实际编号，不保证等于总体阈值。':'本轮未完成，无当前样本阈值，不造标记。';$('reference-text').textContent=M.reference(scene,execution);draw();sync();
}
function pauseRun(reason){stop();if(execution?.phase==='running')execution=M.pause(execution);if(scene){render();if(execution?.phase==='paused')$('run-status').textContent=reason+' '+$('run-status').textContent;}}
function draft(){dirty=true;pauseRun('已因草稿暂停。');$('draft').textContent='草稿尚未应用；旧样本、图表、输入与确认保留，暂禁核对和继续。';}
function apply(){
 const next=M.snapshot({caseKey:$('case').value,p:$('p').value});if(!next.ok){draft();$('draft').textContent=next.message;$(next.field==='case'?'case':'p').setAttribute('aria-invalid','true');$(next.field==='case'?'case':'p').focus();return;}
 stop();const sameSample=scene?.samplingSignature===next.samplingSignature;scene=next;dirty=false;
 if(!sameSample)execution=scene.random?null:M.fixedSample(scene);else if(execution?.phase==='running')execution=M.pause(execution);
 clearAnswers();for(const id of ['case','p'])$(id).removeAttribute('aria-invalid');$('draft').textContent='已应用 '+M.cases[scene.caseKey].name+'，p='+scene.pInput+'%。'+(sameSample?'保留同一实际样本，旧作答确认已清空；未重新抽样。':'问题来源/样本量改变，旧样本已撤。');comparison();render();status.textContent='模型与样式已就绪；逐层主动核对，参考和总体观察均不填答。';root.dataset.ready='true';
}
function tick(){
 const token=generation;if(dirty||execution?.phase!=='running')return;
 timer=setTimeout(()=>{timer=null;if(token!==generation||dirty||execution?.phase!=='running')return;if(document.hidden||!root.open||!document.getElementById('panel1').classList.contains('active')){pauseRun('已离开或隐藏，暂停本轮。');return;}execution=M.advance(execution,Math.random());render();if(execution.phase==='running')tick();},150);
}
function check(layer){
 if(dirty||!M.sample(scene,execution))return;const s=read('sort').ids,p=read('position'),t=read('threshold'),i=read('interpretation'),r=layer==='sort'?M.gradeSort(scene,execution,s):layer==='position'?M.gradePosition(scene,execution,s,p):layer==='threshold'?M.gradeThreshold(scene,execution,s,p,t):M.gradeInterpretation(scene,execution,s,p,t,i);
 const index=layers.indexOf(layer);if(r.ok){confirmed[index]=true;for(let k=index+1;k<layers.length;k++){confirmed[k]=false;feedback(layers[k],'前层重新核对，请重新确认本层；原输入保留。');}feedback(layer,r.message,true);}else{const key=r.field==='sort'?'ids':r.field,owner=layers.find(l=>fields[l].some(([f])=>f===key))||layer;invalidate(Math.min(index,layers.indexOf(owner)),r.message);const input=$(owner+'-'+key);if(input){input.setAttribute('aria-invalid','true');input.focus();input.scrollIntoView({block:'center'});}}
 sync();
}
createFields();for(const[k,v]of Object.entries(M.cases))el('option',v.name,$('case'),{value:k});
for(const layer of layers){$(layer+'-check').addEventListener('click',()=>check(layer));for(const event of ['input','change'])$(layer+'-fields').addEventListener(event,e=>{if(!['INPUT','SELECT'].includes(e.target.tagName))return;invalidate(layers.indexOf(layer),'本层输入已修改，本层及后续确认撤销；原输入保留。');e.target.removeAttribute('aria-invalid');updateSelects();sync();});}
$('case').addEventListener('change',()=>{$('p').value=M.cases[$('case').value]?.p||'';updateSelects();draft();});$('p').addEventListener('input',draft);$('p').addEventListener('change',draft);$('apply').addEventListener('click',apply);
$('cancel').addEventListener('click',()=>{if(!scene)return;$('case').value=scene.caseKey;$('p').value=scene.pInput;dirty=false;for(const id of ['case','p'])$(id).removeAttribute('aria-invalid');updateSelects();$('draft').textContent='已取消草稿；恢复原配置/样本和原确认，暂停的执行需显式继续。';render();});
$('run').addEventListener('click',()=>{if(dirty||!scene.random)return;stop();clearAnswers();execution=M.begin(scene,++runSerial);render();tick();});$('pause').addEventListener('click',()=>pauseRun('已手动暂停。'));
$('continue').addEventListener('click',()=>{if(dirty||execution?.phase!=='paused')return;stop();execution=M.resume(execution);render();tick();});$('reset').addEventListener('click',()=>{if(dirty)return;stop();execution=scene.random?null:M.fixedSample(scene);clearAnswers();render();});$('population').addEventListener('change',render);
root.addEventListener('toggle',e=>{if(e.target===root&&!root.open)pauseRun('已折叠任务。');else if(e.target===root)requestAnimationFrame(draw);});$('comparison').addEventListener('toggle',()=>requestAnimationFrame(draw));
new MutationObserver(()=>{if(!document.getElementById('panel1').classList.contains('active'))pauseRun('已离开数据描述入口。');}).observe(document.getElementById('panel1'),{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseRun('页面已隐藏。');});window.addEventListener('pagehide',()=>pauseRun('页面已退出。'));
if(typeof ResizeObserver==='function')new ResizeObserver(draw).observe($('distribution'));else window.addEventListener('resize',draw);
controls.disabled=false;$('case').value='integer';$('p').value='50';updateSelects();apply();
})();
