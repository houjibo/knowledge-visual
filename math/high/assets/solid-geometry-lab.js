(function(){
'use strict';
const M=window.KVSolidGeometry,cv=document.getElementById('cv'),ctx=cv.getContext('2d'),W=cv.width,H=cv.height,panel=document.getElementById('panel');
const display={prism:{icon:'🔺',color:'#a78bfa'},pyramid:{icon:'🔺',color:'#f472b6'},cylinder:{icon:'🥫',color:'#22d3ee'},cone:{icon:'🍦',color:'#fbbf24'},sphere:{icon:'🌍',color:'#34d399'}};
let currentShape='prism',currentMode='explore',paramValues=M.normalize('prism'),state=M.compute('prism',paramValues);
let rotX=-.8,rotY=.55,zoom=1,autoRotate=false,wireframeMode=false,unfoldProgress=1,unfoldPlaying=false,dragging=false,lastPointer=null,scheduled=null,lastTime=null;
const $=id=>document.getElementById(id),number=n=>Number(n.toFixed(3));
function transformed(v){const c=Math.cos(rotY),s=Math.sin(rotY),x=v[0]*c+v[2]*s,z=-v[0]*s+v[2]*c;return[x,v[1]*Math.cos(rotX)-z*Math.sin(rotX),v[1]*Math.sin(rotX)+z*Math.cos(rotX)];}
function paintSolid(rect={x:0,y:0,w:W,h:H},focal=600){
 const t=state.vertices.map(transformed),points=t.map(v=>[rect.x+rect.w/2+v[0]*focal*zoom/(v[2]+6),rect.y+rect.h/2-v[1]*focal*zoom/(v[2]+6)]);
 ctx.save();ctx.beginPath();ctx.rect(rect.x,rect.y,rect.w,rect.h);ctx.clip();
 const faces=state.faces.map((face,i)=>({face,i,z:face.reduce((sum,k)=>sum+t[k][2],0)/face.length})).sort((a,b)=>b.z-a.z);
 for(const {face,i}of faces){ctx.beginPath();face.forEach((k,j)=>j?ctx.lineTo(...points[k]):ctx.moveTo(...points[k]));ctx.closePath();
  if(!wireframeMode){const [a,b,c]=face.slice(0,3).map(k=>t[k]),u=b.map((x,k)=>x-a[k]),v=c.map((x,k)=>x-a[k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],light=.4+.6*Math.abs(n[2])/(Math.hypot(...n)||1),color=display[currentShape].color;const rgb=[1,3,5].map(k=>Math.round(parseInt(color.slice(k,k+2),16)*light));ctx.fillStyle='rgb('+rgb.join(',')+')';ctx.fill();}
  ctx.strokeStyle=wireframeMode?display[currentShape].color:'rgba(226,232,240,.28)';ctx.lineWidth=wireframeMode?1.2:.7;ctx.stroke();
 }
 ctx.restore();
}
function pathPart(part,map){ctx.beginPath();if(part.kind==='polygon'){part.points.forEach((p,i)=>i?ctx.lineTo(...map(p)):ctx.moveTo(...map(p)));ctx.closePath();}else if(part.kind==='circle'){const center=map(part.center);ctx.arc(center[0],center[1],part.r*map.scale,0,2*Math.PI);}else{const center=map(part.center);ctx.moveTo(...center);ctx.arc(center[0],center[1],part.r*map.scale,part.start,part.start+part.angle);ctx.closePath();}}
function viewCell(rect,part){
 const scale=72,map=p=>[rect.x+rect.w/2+p[0]*scale,rect.y+rect.h/2-p[1]*scale];map.scale=scale;
 ctx.strokeStyle='#64748b';ctx.lineWidth=1;ctx.strokeRect(rect.x,rect.y,rect.w,rect.h);pathPart(part,map);ctx.fillStyle=display[currentShape].color+'33';ctx.fill();ctx.strokeStyle=display[currentShape].color;ctx.lineWidth=2;ctx.stroke();
 if(part.diagonals){ctx.setLineDash([4,4]);for(const line of part.diagonals){ctx.beginPath();ctx.moveTo(...map(line[0]));ctx.lineTo(...map(line[1]));ctx.stroke();}ctx.setLineDash([]);}
 ctx.textAlign='center';ctx.font='13px sans-serif';ctx.fillStyle='#e2e8f0';ctx.fillText(part.label,rect.x+rect.w/2,rect.y+18);ctx.font='12px sans-serif';const b=part.bounds;ctx.fillText('宽 '+number(b.maxX-b.minX)+' / 高 '+number(b.maxY-b.minY)+' 单位',rect.x+rect.w/2,rect.y+rect.h-12);
}
function paintViews(){const w=336,h=276;viewCell({x:16,y:16,w,h},state.views.front);viewCell({x:368,y:16,w,h},state.views.side);viewCell({x:16,y:308,w,h},state.views.top);const preview={x:368,y:308,w,h};paintSolid(preview,250);ctx.strokeStyle='#64748b';ctx.strokeRect(preview.x,preview.y,w,h);ctx.fillStyle='#e2e8f0';ctx.font='13px sans-serif';ctx.textAlign='center';ctx.fillText('透视观察（与正投影区分）',preview.x+w/2,preview.y+18);}
function labelPart(part,map){let p;if(part.kind==='circle')p=part.center;else if(part.kind==='sector')p=[part.center[0],part.center[1]-part.r/2];else p=[part.points.reduce((s,p)=>s+p[0],0)/part.points.length,part.points.reduce((s,p)=>s+p[1],0)/part.points.length];ctx.fillStyle='#e2e8f0';ctx.font='11px sans-serif';ctx.textAlign='center';ctx.fillText(part.label,...map(p));}
function paintNet(){
 if(currentShape==='sphere'){const r=paramValues.r,scale=90;ctx.beginPath();ctx.arc(W/2,H/2,r*scale,0,2*Math.PI);ctx.fillStyle=display.sphere.color+'22';ctx.fill();ctx.strokeStyle=display.sphere.color;ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.moveTo(W/2,H/2);ctx.lineTo(W/2+r*scale,H/2);ctx.strokeStyle='#fbbf24';ctx.stroke();ctx.fillStyle='#e2e8f0';ctx.font='16px sans-serif';ctx.textAlign='center';ctx.fillText('r = '+r,W/2+r*scale/2,H/2-14);ctx.fillText('球面不能无失真展开；此圆仅示意半径',W/2,H/2+r*scale+32);return;}
 const b=state.net.bounds,scale=Math.min((W-120)/(b.maxX-b.minX),(H-120)/(b.maxY-b.minY)),cx=(b.minX+b.maxX)/2,cy=(b.minY+b.maxY)/2,map=p=>[W/2+(p[0]-cx)*scale,H/2+(p[1]-cy)*scale];map.scale=scale;
 const n=state.net.parts.length;state.net.parts.forEach((part,i)=>{const alpha=i===0?1:Math.max(0,Math.min(1,unfoldProgress*(n-1)-(i-1)));if(alpha<=0)return;ctx.save();ctx.globalAlpha=alpha;pathPart(part,map);ctx.fillStyle=display[currentShape].color+'33';ctx.fill();ctx.strokeStyle=display[currentShape].color;ctx.lineWidth=2;ctx.stroke();labelPart(part,map);ctx.restore();});
 ctx.fillStyle='#cbd5e1';ctx.textAlign='center';ctx.font='13px sans-serif';ctx.fillText('按比例平面布局；进度只逐面呈现，不拉伸面片',W/2,H-16);
}
function draw(){ctx.clearRect(0,0,W,H);if(currentMode==='threeview')paintViews();else if(currentMode==='unfold')paintNet();else paintSolid();}
function requestDraw(){if(scheduled===null)scheduled=requestAnimationFrame(frame);}
function frame(time){scheduled=null;const dt=lastTime===null?0:Math.min(.05,(time-lastTime)/1000);lastTime=time;if(autoRotate)rotY+=.35*dt;if(unfoldPlaying){unfoldProgress=Math.min(1,unfoldProgress+dt*.5);if(unfoldProgress>=1)unfoldPlaying=false;updateAnimationControls();}draw();if(autoRotate||unfoldPlaying)requestDraw();else lastTime=null;}
function updateAnimationControls(){const rotation=$('btnAutoRot');if(rotation){rotation.textContent=autoRotate?'暂停旋转':'开始旋转';rotation.setAttribute('aria-pressed',String(autoRotate));}const unfold=$('btnUnfold');if(unfold){unfold.textContent=unfoldPlaying?'暂停逐面展示':'播放逐面展示';unfold.setAttribute('aria-pressed',String(unfoldPlaying));}if($('solid-net-progress'))$('solid-net-progress').value=String(Math.round(unfoldProgress*100));if($('solid-net-value'))$('solid-net-value').textContent=Math.round(unfoldProgress*100)+'%';}
function stopAnimations(){autoRotate=false;unfoldPlaying=false;lastTime=null;updateAnimationControls();}
function syncModel(){state=M.compute(currentShape,paramValues);updateNumbers();requestDraw();}
function updateNumbers(){if($('solid-zoom'))$('solid-zoom').value=String(zoom);if($('solid-zoom-value'))$('solid-zoom-value').textContent=zoom.toFixed(1)+'×';if($('solid-area'))$('solid-area').textContent=state.area.toFixed(3);if($('solid-volume'))$('solid-volume').textContent=state.volume.toFixed(3);const dims=Object.entries(paramValues).map(([k,v])=>k+'='+v).join('，');$('solid-summary').textContent=state.name+'：'+dims+'；表面积约 '+state.area.toFixed(3)+' 平方单位，体积约 '+state.volume.toFixed(3)+' 立方单位。';
 const info=currentMode==='threeview'?'三视图同一单位比例，主视横x纵z、左视横y纵z、俯视横x纵y；右下为透视观察。':currentMode==='unfold'?(currentShape==='sphere'?'球面无法无失真铺平；半径示意不是展开图。':'完整布局按比例适配；进度只改变可见面，不改变尺寸。'):('透视观察；所有长度同一单位，曲面显示为近似，面积与体积使用解析公式。'+(zoom>1?' 已放大，可复位观察全体。':''));$('solid-chart-note').textContent=info;
 if($('solid-net-detail'))$('solid-net-detail').textContent=currentShape==='cone'?'母线 ℓ='+number(state.slant)+'；扇形半径为ℓ，弧长=2πr='+number(2*Math.PI*paramValues.r)+'，圆心角约 '+number(state.net.parts[0].angle*180/Math.PI)+'°。':currentShape==='cylinder'?'侧面矩形宽2πr='+number(2*Math.PI*paramValues.r)+'，高h='+paramValues.h+'。两底圆各有同长的圆周。':currentShape==='pyramid'?'每个侧面三角形的高为斜高 '+number(state.slant)+'，不是垂直高h。':currentShape==='prism'?'三个a×h矩形与两个等边三角形，面片共享对应边长。':'球的面积和体积由解析公式计算。';
}
function shapeButtons(){return '<div class="shape-grid">'+Object.entries(M.definitions).map(([key,d])=>'<button type="button" class="shape-btn '+(key===currentShape?'active':'')+'" data-shape="'+key+'" aria-pressed="'+(key===currentShape)+'"><span class="icon" aria-hidden="true">'+display[key].icon+'</span>'+d.name+'</button>').join('')+'</div>';}
function parameterFields(){return M.definitions[currentShape].params.map(p=>'<div class="slider-row"><label for="solid-param-'+p.key+'">'+p.name+'</label><input id="solid-param-'+p.key+'" data-param="'+p.key+'" type="range" min="'+p.min+'" max="'+p.max+'" step="0.1" value="'+paramValues[p.key]+'"><span class="val">'+paramValues[p.key].toFixed(1)+'</span></div>').join('');}
function metricFields(){const d=M.definitions[currentShape];return '<div class="formula-box"><div class="label">表面积（平方单位）</div>'+d.areaFormula+'</div><div class="formula-box"><div class="label">体积（立方单位）</div>'+d.volumeFormula+'</div><div class="info-grid"><div>表面积 ≈ <b id="solid-area"></b></div><div>体积 ≈ <b id="solid-volume"></b></div></div>';}
function buildPanel(){
 if(currentMode==='quiz'){buildQuizPanel();return;}
 const name={explore:'几何体探索',threeview:'三视图',unfold:'展开图'}[currentMode];
 panel.innerHTML='<h3>'+name+' · '+state.name+'</h3>'+shapeButtons()+parameterFields()+'<p class="solid-note">a为底边长，r为半径，h为垂直高；本页三棱柱采用等边三角形底的直棱柱，四棱锥为正四棱锥。</p>'+(currentMode==='unfold'?'<div class="slider-row"><label for="solid-net-progress">展示进度</label><input id="solid-net-progress" type="range" min="0" max="100" step="1" value="'+unfoldProgress*100+'" '+(currentShape==='sphere'?'disabled':'')+'><span class="val" id="solid-net-value"></span></div><div class="toggle-row"><button type="button" class="toggle-btn" id="btnUnfold" aria-pressed="false" '+(currentShape==='sphere'?'disabled':'')+'>播放逐面展示</button><button type="button" class="toggle-btn" id="btnResetUnfold">查看完整图</button></div><p id="solid-net-detail" class="solid-note"></p><p class="solid-note">圆形底面与侧面按边界长度配对，切点只用于平面定位；这里不模拟连续折叠。</p>':'<div class="toggle-row"><button type="button" class="toggle-btn" id="btnAutoRot" aria-pressed="false">开始旋转</button><button type="button" class="toggle-btn" id="solid-reset-view">复位视角</button><button type="button" class="toggle-btn" id="btnWireframe" aria-pressed="'+wireframeMode+'">线框观察</button></div><div class="slider-row"><label for="solid-zoom">透视图放大</label><input id="solid-zoom" type="range" min="0.4" max="2.5" step="0.1" value="'+zoom+'"><span class="val" id="solid-zoom-value"></span></div><p class="solid-note">可拖动透视图、滚轮放大；复位视角不改变尺寸。正投影视图不随镜头转动。</p>')+metricFields()+'<p class="solid-note">数值显示到三位小数。<a href="https://openstax.org/books/contemporary-mathematics/pages/10-7-volume-and-surface-area" target="_blank" rel="noopener noreferrer">直棱柱与圆柱依据</a> · <a href="https://amsi.org.au/teacher_modules/Cones_Pyramids_and_Spheres.html" target="_blank" rel="noopener noreferrer">锥与球依据</a></p>';
 for(const button of panel.querySelectorAll('[data-shape]'))button.addEventListener('click',()=>{if(button.dataset.shape===currentShape)return;stopAnimations();currentShape=button.dataset.shape;paramValues=M.normalize(currentShape);state=M.compute(currentShape,paramValues);unfoldProgress=1;buildPanel();panel.querySelector('[data-shape="'+currentShape+'"]').focus();requestDraw();});
 for(const input of panel.querySelectorAll('[data-param]'))input.addEventListener('input',()=>{stopAnimations();paramValues[input.dataset.param]=Number(input.value);input.nextElementSibling.textContent=Number(input.value).toFixed(1);syncModel();});
 if($('btnAutoRot'))$('btnAutoRot').addEventListener('click',()=>{autoRotate=!autoRotate;unfoldPlaying=false;updateAnimationControls();requestDraw();});
 if($('solid-reset-view'))$('solid-reset-view').addEventListener('click',()=>{stopAnimations();rotX=-.8;rotY=.55;zoom=1;updateNumbers();requestDraw();});
 if($('solid-zoom'))$('solid-zoom').addEventListener('input',e=>{stopAnimations();zoom=Number(e.target.value);updateNumbers();requestDraw();});
 if($('btnWireframe'))$('btnWireframe').addEventListener('click',()=>{wireframeMode=!wireframeMode;$('btnWireframe').setAttribute('aria-pressed',String(wireframeMode));requestDraw();});
 if($('solid-net-progress'))$('solid-net-progress').addEventListener('input',e=>{const value=Number(e.target.value)/100;stopAnimations();unfoldProgress=value;updateAnimationControls();requestDraw();});
 if($('btnUnfold'))$('btnUnfold').addEventListener('click',()=>{if(unfoldPlaying)unfoldPlaying=false;else{if(unfoldProgress>=1)unfoldProgress=0;unfoldPlaying=true;}updateAnimationControls();requestDraw();});
 if($('btnResetUnfold'))$('btnResetUnfold').addEventListener('click',()=>{stopAnimations();unfoldProgress=1;updateAnimationControls();requestDraw();});
 updateNumbers();updateAnimationControls();
}
const quizBank = [
  { q: '一个正方体的棱长为 2，则其表面积为？', opts: ['8', '16', '24', '32'], ans: 2, explain: 'S = 6a² = 6×4 = 24' },
  { q: '圆柱的底面半径为 3，高为 5，其体积为？', opts: ['15π', '30π', '45π', '9π'], ans: 2, explain: 'V = πr²h = π×9×5 = 45π' },
  { q: '圆锥的侧面展开图是什么形状？', opts: ['矩形', '三角形', '扇形', '圆形'], ans: 2, explain: '圆锥侧面展开为扇形，半径为母线长，弧长为底面周长' },
  { q: '球的体积公式是？', opts: ['4πr²', '4πr³/3', 'πr³', '2πr³/3'], ans: 1, explain: 'V = 4πr³/3' },
  { q: '正三棱柱的底面边长为 a，高为 h，侧面积为？', opts: ['ah', '2ah', '3ah', 'a²h'], ans: 2, explain: '侧面积 = 底面周长 × 高 = 3a × h = 3ah' },
  { q: '按本页轴向观察，主视图和左视图都是三角形、俯视图是圆，该图体是？', opts: ['圆柱', '圆锥', '棱锥', '棱柱'], ans: 1, explain: '正视图三角形+俯视图圆 = 圆锥' },
  { q: '一个长方体的长宽高分别为 3、4、5，其对角线长为？', opts: ['√32', '√50', '√12', '12'], ans: 1, explain: 'd = √(3²+4²+5²) = √50 = 5√2' },
  { q: '棱锥的体积是同底同高棱柱体积的？', opts: ['1/2', '1/3', '2/3', '1/4'], ans: 1, explain: 'V锥 = Sh/3' },
  { q: '圆柱的侧面展开图是？', opts: ['圆', '矩形', '梯形', '扇形'], ans: 1, explain: '圆柱侧面展开为矩形，长为2πr，宽为h' },
  { q: '半径为 R 的球的表面积为？', opts: ['2πR²', 'πR²', '4πR²', '4πR³'], ans: 2, explain: 'S = 4πR²，恰好是最大截面面积的4倍' },
];
let quizIndex=0,quizRound=1,quizAnswers=Array(quizBank.length).fill(null),roundFinished=false,lastResult=null;
function roundCorrect(){return quizAnswers.reduce((sum,answer,i)=>sum+(answer===quizBank[i].ans?1:0),0);}
function saveCompletion(){try{return typeof PageProgress!=='undefined'&&PageProgress.markDone('solid-geometry')===true;}catch{return false;}}
function finishRound(){if(roundFinished)return;roundFinished=true;const correct=roundCorrect(),passed=correct>=Math.ceil(quizBank.length*.6);lastResult={round:quizRound,correct,passed,saved:passed?saveCompletion():false};}
function resultText(){if(!lastResult)return'';return '第'+lastResult.round+'轮 '+lastResult.correct+'/'+quizBank.length+'：'+(lastResult.passed?(lastResult.saved?'达到6题门槛，已记录完成。':'达到6题门槛，保存失败，请重试。'):'未达到6题门槛，继续练习。');}
function buildQuizPanel(){
 const q=quizBank[quizIndex],answer=quizAnswers[quizIndex],answered=answer!==null;
 panel.innerHTML='<h3>立体几何练习</h3><div class="quiz-score">第'+quizRound+'轮 · 第 '+(quizIndex+1)+'/'+quizBank.length+' 题 · 本轮已答对 '+roundCorrect()+'/'+quizBank.length+'</div><div class="quiz"><p class="quiz-q" id="solid-question" tabindex="-1">'+q.q+'</p><div class="quiz-opts" role="group" aria-labelledby="solid-question">'+q.opts.map((o,i)=>'<button type="button" class="quiz-opt '+(answered?(i===q.ans?'correct':i===answer?'wrong':''):'')+'" data-idx="'+i+'" aria-pressed="'+(i===answer)+'" '+(answered?'disabled':'')+'>'+String.fromCharCode(65+i)+'. '+o+'</button>').join('')+'</div><div class="quiz-feedback" id="feedback" role="status" tabindex="-1">'+(answered?(answer===q.ans?'✅ 正确！':'❌ 错误。')+q.explain:'')+'</div></div><div class="toggle-row"><button type="button" class="toggle-btn" id="btnNextQ">'+(quizIndex===quizBank.length-1?'开始新一轮':'下一题 →')+'</button></div><p class="solid-note">每轮10题，答对至少6题记录完成；跳过计未答对，回看不重复计分。</p><p id="solid-round-result" class="solid-note" role="status" tabindex="-1">'+resultText()+'</p>'+(lastResult&&lastResult.passed&&!lastResult.saved?'<button type="button" class="toggle-btn" id="solid-save-retry">重试保存完成</button>':'');
 for(const button of panel.querySelectorAll('.quiz-opt'))button.addEventListener('click',()=>{if(quizAnswers[quizIndex]!==null)return;quizAnswers[quizIndex]=Number(button.dataset.idx);if(quizIndex===quizBank.length-1)finishRound();buildQuizPanel();$('feedback').focus();});
 $('btnNextQ').addEventListener('click',()=>{if(quizIndex===quizBank.length-1){finishRound();quizRound++;quizIndex=0;quizAnswers=Array(quizBank.length).fill(null);roundFinished=false;}else quizIndex++;buildQuizPanel();$('solid-question').focus();});
 if($('solid-save-retry'))$('solid-save-retry').addEventListener('click',()=>{lastResult.saved=saveCompletion();buildQuizPanel();$('solid-round-result').focus();});
}
function changeMode(mode){stopAnimations();currentMode=mode;for(const tab of document.querySelectorAll('.tab')){const active=tab.dataset.mode===mode;tab.classList.toggle('active',active);tab.setAttribute('aria-pressed',String(active));}if(mode==='unfold')unfoldProgress=1;cv.style.touchAction=(mode==='explore'||mode==='threeview')?'none':'auto';buildPanel();requestDraw();}
for(const tab of document.querySelectorAll('.tab'))tab.addEventListener('click',()=>changeMode(tab.dataset.mode));
cv.addEventListener('pointerdown',e=>{if(!['explore','threeview'].includes(currentMode))return;stopAnimations();dragging=true;lastPointer=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);});
cv.addEventListener('pointermove',e=>{if(!dragging)return;rotY+=(e.clientX-lastPointer[0])*.01;rotX=Math.max(-Math.PI/2,Math.min(Math.PI/2,rotX+(e.clientY-lastPointer[1])*.01));lastPointer=[e.clientX,e.clientY];requestDraw();});
for(const event of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(event,()=>{dragging=false;lastPointer=null;});
cv.addEventListener('wheel',e=>{if(!['explore','threeview'].includes(currentMode))return;e.preventDefault();stopAnimations();zoom=Math.max(.4,Math.min(2.5,zoom-e.deltaY*.001));updateNumbers();requestDraw();},{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAnimations();});window.addEventListener('pagehide',stopAnimations);
cv.style.touchAction='none';buildPanel();requestDraw();
})();
