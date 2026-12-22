(function() {
  const state={kind:'uniform',v0:3,a:.5,fraction:0,playing:false};
  const color={point:'#3b82f6',velocity:'#ef4444',acceleration:'#10b981',axis:'#94a3b8',text:'#e2e8f0'};
  let active=null,frame=null,previous=null,observer=null,missionRoot=null;
  const number=(value,digits=2)=>(Math.abs(value)<.5*10**(-digits)?0:value).toFixed(digits).replace('-','−');
  const tick=(value,step)=>number(value,Math.max(0,-Math.floor(Math.log10(step))));

  function pause() {
    state.playing=false;
    if(frame!==null) cancelAnimationFrame(frame);
    frame=null;previous=null;
  }
  function stop() {
    pause();
    if(observer) observer.disconnect();
    observer=null;
    if(active) {
      active.canvas.width=600;active.canvas.height=450;active.canvas.style.removeProperty('height');
      active.canvas.removeAttribute('role');active.canvas.removeAttribute('aria-label');
    }
    active=null;
  }
  function update(id,value) {
    const el=active.panel.querySelector('#'+id);
    if(el.textContent!==value) el.textContent=value;
  }
  function paint() {
    if(!active) return;
    const m=KinematicsModel.describe(state.kind,state.v0,state.a,state.fraction),p=active.panel;
    p.querySelectorAll('[data-type]').forEach(button=>{
      const selected=button.dataset.type===state.kind;
      button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));
    });
    p.querySelector('#kinAccelRow').hidden=state.kind!=='accel';
    p.querySelector('#kinYCell').hidden=p.querySelector('#kinVyCell').hidden=state.kind!=='projectile';
    p.querySelector('#v0Slider').value=String(state.v0);p.querySelector('#aSlider').value=String(state.a);
    p.querySelector('#kinTime').value=String(Math.round(state.fraction*100));
    p.querySelector('#kinTime').setAttribute('aria-valuetext',number(m.time,3)+' 秒');
    update('v0Val',number(state.v0,1));update('aVal',number(state.a,1));update('kinTimeVal',number(m.time,3)+' s');update('kinTimeLimit',number(m.duration,3)+' s');
    update('kinT',number(m.time)+' s');update('kinX',number(m.x)+' m');update('kinVx',number(m.vx)+' m/s');
    update('kinY',number(m.y)+' m');update('kinVy',number(m.vy)+' m/s');
    update('kinA',state.kind==='projectile'?'(0, −9.80) m/s²':number(m.ax)+' m/s²');
    const sign=state.a<0?'−':'+';
    const equation=state.kind==='uniform'?'x = '+number(state.v0,1)+'t；vₓ = '+number(state.v0,1)+' m/s'
      :state.kind==='accel'?'x = '+number(state.v0,1)+'t '+sign+' '+number(Math.abs(state.a)/2)+'t²\nvₓ = '+number(state.v0,1)+' '+sign+' '+number(Math.abs(state.a),1)+'t'
      :'x = v₀ cos45°·t；y = v₀ sin45°·t − ½gt²\nx ≈ '+number(m.vx)+'t；y ≈ '+number(m.vx)+'t − 4.90t²';
    update('kinEq',equation);
    update('kinNote',state.kind==='projectile'?'从 (0, 0) 以 45° 抛出，向右为 +x，向上为 +y。忽略空气阻力，g = 9.8 m/s²，首次回到地面结束。'
      :'从 x(0) = 0 出发，向右为正。'+(state.kind==='uniform'?'加速度为 0。':'加速度保持不变，速度可由正变负。')+'位置 x 也等于从起点算起的位移。');
    update('kinStatus',m.atEnd?(state.kind==='projectile'?'已落地，可重新播放或定位时间':'演示结束，可重新播放或定位时间'):state.playing?'运动播放中':'运动已暂停，可定位时间');
    update('kinPlay',state.playing?'暂停运动':m.atEnd?'重新播放':state.fraction>0?'继续运动':'播放运动');
    p.querySelector('#kinPlay').setAttribute('aria-pressed',String(state.playing));
    active.canvas.setAttribute('aria-label',state.kind==='projectile'?'抛体位置图，x、y 轴等比例。当前 x '+number(m.x)+' 米，y '+number(m.y)+' 米。'
      :'一维位置与速度时间图。当前 x '+number(m.x)+' 米，速度 '+number(m.vx)+' 米每秒。');
    draw(m);
  }

  function draw(m) {
    const canvas=active.canvas,w=canvas.getBoundingClientRect().width;
    if(!w) return;
    const h=m.kind==='projectile'?Math.max(220,Math.round(w/2+70)):380,ratio=window.devicePixelRatio||1;
    const pw=Math.round(w*ratio),ph=Math.round(h*ratio);
    if(canvas.width!==pw||canvas.height!==ph) {canvas.width=pw;canvas.height=ph;}
    canvas.style.height=h+'px';
    const ctx=canvas.getContext('2d');ctx.setTransform(pw/w,0,0,ph/h,0,0);ctx.clearRect(0,0,w,h);
    ctx.font='12px system-ui, sans-serif';ctx.textBaseline='middle';
    function line(x1,y1,x2,y2,ink=color.axis,width=1) {ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
    function text(value,x,y,align='left',ink=color.text) {ctx.fillStyle=ink;ctx.textAlign=align;ctx.fillText(value,x,y);}
    function dot(x,y,r,ink) {ctx.fillStyle=ink;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();}
    function arrow(x,y,dx,dy,ink) {
      if(Math.abs(dx)+Math.abs(dy)<1e-10) return;
      const angle=Math.atan2(dy,dx),x2=x+dx,y2=y+dy;
      line(x,y,x2,y2,ink,2);line(x2,y2,x2-6*Math.cos(angle-.5),y2-6*Math.sin(angle-.5),ink,2);line(x2,y2,x2-6*Math.cos(angle+.5),y2-6*Math.sin(angle+.5),ink,2);
    }
    function ticks(axis,fn,minimumSpacing) {
      const count=Math.round((axis.max-axis.min)/axis.step),stride=Math.max(1,Math.ceil(minimumSpacing/Math.abs(fn(axis.min+axis.step)-fn(axis.min))));
      for(let i=0;i<=count;i++) if(i%stride===0||i===count) {
        const value=axis.min+i*axis.step;fn(value,true);
      }
    }
    const left=52,right=w-24;
    text(m.kind==='projectile'?'抛体位置图，x、y 等比例':'带符号的位置与速度',left,22);
    text('箭头示方向，大小见读数',left,43,'left','#cbd5e1');
    if(m.kind==='projectile') {
      const bottom=h-45,unit=Math.min((right-left)/(m.xAxis.max-m.xAxis.min),(h-95)/(m.yAxis.max-m.yAxis.min));
      const x=value=>left+(value-m.xAxis.min)*unit,y=value=>bottom-(value-m.yAxis.min)*unit;
      line(left,y(m.yAxis.max),left,bottom);line(left,bottom,x(m.xAxis.max),bottom);
      ticks(m.xAxis,(value,paint)=>{if(paint){line(x(value),bottom-4,x(value),bottom+4);text(tick(value,m.xAxis.step),x(value),h-16,'center');}return x(value);},35);
      ticks(m.yAxis,(value,paint)=>{if(paint){line(left-4,y(value),left+4,y(value));text(tick(value,m.yAxis.step),left-8,y(value),'right');}return y(value);},23);
      text('y (m)',left-4,y(m.yAxis.max)-17);text('x (m)',right,h-33,'right');
      ctx.strokeStyle='#49657e';ctx.lineWidth=2;ctx.beginPath();m.path.forEach((point,i)=>i?ctx.lineTo(x(point.x),y(point.y)):ctx.moveTo(x(point.x),y(point.y)));ctx.stroke();
      ctx.strokeStyle='#76a6c6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x(0),y(0));m.path.filter(point=>point.t<m.time).forEach(point=>ctx.lineTo(x(point.x),y(point.y)));ctx.lineTo(x(m.x),y(m.y));ctx.stroke();
      const px=x(m.x),py=y(m.y),factor=22/m.v0;
      arrow(px,py,m.vx*factor,0,color.velocity);arrow(px,py,0,-m.vy*factor,color.acceleration);dot(px,py,7,color.point);
    } else {
      const positionY=116,x=value=>left+(right-left)*(value-m.xAxis.min)/(m.xAxis.max-m.xAxis.min);
      line(left,positionY,right,positionY);text('x (m)',right,positionY-25,'right');
      ticks(m.xAxis,(value,paint)=>{if(paint){line(x(value),positionY-5,x(value),positionY+5);text(tick(value,m.xAxis.step),x(value),positionY+23,'center');}return x(value);},30);
      line(x(0),positionY-14,x(0),positionY+8,'#e2e8f0');
      for(const point of m.path.filter(point=>point.t<m.time)) dot(x(point.x),positionY,2,'#547795');
      const px=x(m.x);arrow(px,positionY-23,Math.sign(m.vx)*22,0,color.velocity);
      if(m.kind==='accel') arrow(px,positionY-47,Math.sign(m.ax)*22,0,color.acceleration);
      dot(px,positionY,7,color.point);
      const top=214,bottom=h-45,t=value=>left+(right-left)*value/m.duration,v=value=>bottom-(bottom-top)*(value-m.velocityAxis.min)/(m.velocityAxis.max-m.velocityAxis.min);
      text('v–t 图，v (m/s)',left,187);line(left,top,left,bottom);line(left,v(0),right,v(0));
      ticks(m.velocityAxis,(value,paint)=>{if(paint){line(left-4,v(value),right,v(value),'#334155');text(tick(value,m.velocityAxis.step),left-8,v(value),'right');}return v(value);},24);
      for(let i=0;i<=5;i++) {line(t(i),bottom,t(i),bottom+4);text(String(i),t(i),h-26,'center');}
      text('t (s)',right,h-7,'right');
      line(t(0),v(m.path[0].vx),t(m.duration),v(m.path.at(-1).vx),'#b56570',2);dot(t(m.time),v(m.vx),6,color.velocity);
    }
  }

  function advance(timestamp) {
    if(!active||!state.playing) return;
    if(previous!==null) state.fraction=Math.min(1,state.fraction+(timestamp-previous)/1000/KinematicsModel.describe(state.kind,state.v0,state.a,0).duration);
    previous=timestamp;
    if(state.fraction===1) {state.playing=false;frame=null;previous=null;}
    paint();if(state.playing) frame=requestAnimationFrame(advance);
  }
  function mount(elements) {
    stop();active=elements;const p=active.panel;
    missionRoot=p.querySelector('#kin-reversal-mission')||missionRoot;
    active.legend.innerHTML='<span class="l-motion">位置</span><span class="l-force">速度</span><span class="l-energy">加速度 / 竖直速度</span>';
    p.innerHTML=`<h3>📐 质点运动学</h3>
      <div class="mode-switch" id="kinSwitch" aria-label="运动模型"><button type="button" class="mode-btn" data-type="uniform" aria-pressed="false">匀速运动</button><button type="button" class="mode-btn" data-type="accel" aria-pressed="false">匀加速</button><button type="button" class="mode-btn" data-type="projectile" aria-pressed="false">抛体运动</button></div>
      <details id="kin-explanation" class="kin-explanation"><summary>查看运动方程与假设</summary><p id="kinNote" class="kin-note"></p><div class="equation" id="kinEq"></div></details>
      <div class="slider-row"><label for="v0Slider">初速度 v₀ (m/s)</label><input type="range" id="v0Slider" min="1" max="10" step="0.5" value="3"><output class="val" id="v0Val" for="v0Slider"></output></div>
      <div class="slider-row" id="kinAccelRow"><label for="aSlider">加速度 a (m/s²)</label><input type="range" id="aSlider" min="-2" max="2" step="0.1" value="0.5"><output class="val" id="aVal" for="aSlider"></output></div>
      <div class="slider-row"><label for="kinTime">观察时刻 t</label><input type="range" id="kinTime" min="0" max="100" step="1" value="0"><output class="val" id="kinTimeVal" for="kinTime"></output></div>
      <p class="kin-note">本次时间范围 0–<span id="kinTimeLimit"></span></p>
      <div class="mode-switch"><button type="button" class="mode-btn" id="kinPlay" aria-pressed="false">播放运动</button><button type="button" class="mode-btn" id="kinReset">回到起点</button></div>
      <p id="kinStatus" class="kin-note" role="status"></p>
      <div class="info-grid" id="kinInfo"><div>时间 <b id="kinT"></b></div><div>位置 x <b id="kinX"></b></div><div>速度 vₓ <b id="kinVx"></b></div><div>加速度 <b id="kinA"></b></div><div id="kinYCell">位置 y <b id="kinY"></b></div><div id="kinVyCell">速度 vᵧ <b id="kinVy"></b></div></div>`;
    if(missionRoot) { p.insertBefore(missionRoot,p.firstChild);p.querySelector('#kinmission-check').disabled=false;p.querySelector('#kinmission-check').textContent='检查挑战'; }
    active.canvas.setAttribute('role','img');
    const clearMissionFeedback=()=>{p.querySelector('#kinmission-feedback').textContent='';};
    p.querySelectorAll('[data-type]').forEach(button=>button.addEventListener('click',()=>{if(state.kind!==button.dataset.type){pause();state.kind=button.dataset.type;state.fraction=0;clearMissionFeedback();}paint();}));
    for(const [id,key] of [['v0Slider','v0'],['aSlider','a'],['kinTime','fraction']]) p.querySelector('#'+id).addEventListener('input',event=>{pause();state[key]=Number(event.target.value)/(key==='fraction'?100:1);clearMissionFeedback();paint();});
    p.querySelector('#kinmission-check').addEventListener('click',()=>{
      const feedback=p.querySelector('#kinmission-feedback');
      const current=KinematicsModel.describe(state.kind,state.v0,state.a,state.fraction);
      if(state.kind!=='accel') feedback.textContent='试试匀加速，再把加速度调成负值。';
      else if(state.a>=0) feedback.textContent='加速度还没有指向左边，向左调一调。';
      else if(current.vx>=0) feedback.textContent='还没掉头，继续把时刻往后调。';
      else if(current.x<=0) feedback.textContent='小车已经越过起点。把时刻调回掉头后、起点右侧的位置。';
      else feedback.textContent='观察到了反向。小车在 '+number(state.v0/(-state.a))+' s 时速度为零，现在仍在起点右侧。';
    });
    p.querySelector('#kinPlay').addEventListener('click',()=>{if(state.playing) pause();else {if(state.fraction===1) state.fraction=0;state.playing=true;previous=null;frame=requestAnimationFrame(advance);}paint();});
    p.querySelector('#kinReset').addEventListener('click',()=>{pause();state.fraction=0;paint();});
    observer=new ResizeObserver(()=>paint());observer.observe(active.canvas.parentElement);paint();
  }
  window.MechanicsKinematics=Object.freeze({mount,stop});
})();
