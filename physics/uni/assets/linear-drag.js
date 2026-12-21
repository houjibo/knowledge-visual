(function(){
  'use strict';
  const el=id=>document.getElementById('drag'+id);
  if(typeof LinearDragModel==='undefined'){
    el('Feedback').textContent='模型未加载，请刷新页面重试。';return;
  }
  const ns='http://www.w3.org/2000/svg';
  function current(){return LinearDragModel.solve(Number(el('Mass').value),Number(el('Time').value));}
  function draw(c){
    const svg=el('Graph');svg.replaceChildren();
    function shape(tag,attrs,label){
      const n=document.createElementNS(ns,tag);
      for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
      if(label!==undefined)n.textContent=label;svg.append(n);
    }
    const X=t=>40+t*67,Y=v=>168-v*15.2;
    for(let v=0;v<=10;v+=2){
      shape('line',{x1:40,y1:Y(v),x2:318,y2:Y(v),stroke:'#48647f'});
      shape('text',{x:32,y:Y(v)+4,'text-anchor':'end',fill:'#e2e8f0','font-size':13},v);
    }
    for(let t=0;t<=4;t++)shape('text',{x:X(t),y:188,'text-anchor':'middle',fill:'#e2e8f0','font-size':13},t);
    for(const [key,color] of [['vx','#5ee0f1'],['vy','#fbbf24']]){
      const points=Array.from({length:81},(_,i)=>{
        const t=i/20,e=Math.exp(-t),v=key==='vx'?c.u*e:c.g*c.tau*(1-e);
        return X(t)+','+Y(v);
      }).join(' ');
      shape('polyline',{points,fill:'none',stroke:color,'stroke-width':2.5});
      shape('circle',{cx:X(c.t/c.tau),cy:Y(c[key]),r:5,fill:color,stroke:'#fff'});
    }
    svg.setAttribute('aria-label','速度分量随时间变化图，青色为水平速度，黄色为向下速度，圆点为所选时刻。');
  }
  function reset(){
    const c=current();draw(c);
    el('TimeText').textContent='时间 '+c.t.toFixed(2)+' s，时间常量 τ = '+c.tau.toFixed(2)+' s。';
    for(const id of ['Force','Vx','Vy','Terminal'])el(id).value='';
    el('Explanation').hidden=true;el('Feedback').textContent='根据阻力方向和曲线填写速度，再判断终端速度。';
  }
  for(const id of ['Mass','Time'])el(id).addEventListener('change',reset);
  el('Fields').addEventListener('input',()=>{el('Explanation').hidden=true;});
  el('Check').addEventListener('click',()=>{
    const c=current();
    if(el('Force').value!=='negative'){el('Feedback').textContent='阻力与速度方向相反。所选时刻的两个速度分量均为正。';return;}
    if(['Vx','Vy'].some((id,i)=>el(id).value===''||Math.abs(Number(el(id).value)-[c.vx,c.vy][i])>0.0051)){
      el('Feedback').textContent='按指数关系计算两个分量，保留两位小数。';return;
    }
    if(el('Terminal').value!==String(c.terminalY)){el('Feedback').textContent='终端时合力趋于零，水平速度趋于零，竖直阻力与重力平衡。';return;}
    el('Explanation').textContent='取向下为 y 正方向，aₓ = −Cvₓ/m，aᵧ = g − Cvᵧ/m。'+
      'vₓ = u exp(−t/τ)，vᵧ = gτ[1 − exp(−t/τ)]。所选时刻 aₓ = '+c.ax.toFixed(2)+
      ' m/s²，aᵧ = '+c.ay.toFixed(2)+' m/s²。终端速度为 (0, '+c.terminalY.toFixed(1)+') m/s。';
    el('Explanation').hidden=false;el('Feedback').textContent='方向、速度与终端条件一致。';
  });
  reset();el('Fields').disabled=false;el('Mass').disabled=false;el('Time').disabled=false;
})();
