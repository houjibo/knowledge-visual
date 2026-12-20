(()=>{
  'use strict';
  const model=window.KVContact,id=k=>document.getElementById('contact-'+k);
  const angle=id('angle'),motion=id('motion'),button=id('check'),feedback=id('feedback');
  if(!model){feedback.textContent='接触力模型暂不可用。';return;}
  const fields=['normal','maximum','friction','acceleration','direction','accel-direction'];
  const names={up:'沿斜面向上',down:'沿斜面向下',none:'无摩擦力',zero:'零加速度'};
  let current;
  function draw(){
    const t=current.theta,dx=Math.cos(t),dy=Math.sin(t),nx=dy,ny=-dx;
    const a=[50,75],b=[365,75+315*Math.tan(t)],cx=210+nx*18,cy=75+160*Math.tan(t)+ny*18;
    const vector=(x,y,color,label)=>'<line x1="'+cx+'" y1="'+cy+'" x2="'+(cx+x)+'" y2="'+(cy+y)+'" stroke="'+color+'" stroke-width="3" marker-end="url(#contact-arrow)"/><text x="'+(cx+x+(x<0?-12:5))+'" y="'+(cy+y-4)+'" fill="'+color+'" font-size="15">'+label+'</text>';
    id('drawing').innerHTML='<path d="M'+a.join(' ')+' L'+b.join(' ')+'" stroke="#43566b" stroke-width="5"/>'+
      '<rect x="'+(cx-20)+'" y="'+(cy-18)+'" width="40" height="36" rx="3" transform="rotate('+(t*180/Math.PI)+' '+cx+' '+cy+')" fill="#b6d8ef" stroke="#205b80" stroke-width="2"/>'+
      vector(nx*current.normal*3,ny*current.normal*3,'#14705a','N')+
      vector(0,60,'#a13e37','mg')+
      (current.friction>1e-10?vector(-dx*current.friction*3,-dy*current.friction*3,'#6546a1','f'):'');
  }
  function update(){
    const a=angle.value==='limit'?'limit':Number(angle.value);
    current=model.solve(a,motion.value);draw();
    id('scenario').textContent='当前角度 '+(a==='limit'?'约 '+(current.theta*180/Math.PI).toFixed(2)+'°':a+'°')+'，'+
      (motion.value==='rest'?'由静止释放。':'物块此刻向下滑动。');
    for(const k of fields){id(k).value='';id(k).removeAttribute('aria-invalid');}
    feedback.textContent='数值可保留两位小数。';
  }
  angle.addEventListener('change',update);motion.addEventListener('change',update);
  for(const k of fields)id(k).addEventListener('change',()=>{id(k).removeAttribute('aria-invalid');});
  button.disabled=false;
  button.addEventListener('click',()=>{
    const numeric={normal:current.normal,maximum:current.maximum,friction:current.friction,acceleration:Math.abs(current.acceleration)};
    const wrong=[];
    for(const k of fields){
      const value=id(k).value;
      const ok=k in numeric?value!==''&&Math.abs(Number(value)-numeric[k])<=.02:
        value===(k==='direction'?current.direction:current.accelerationDirection);
      id(k).setAttribute('aria-invalid',String(!ok));if(!ok)wrong.push(k);
    }
    if(wrong.length){feedback.textContent='请订正标记的预测。';return;}
    const state={static:'静摩擦维持平衡',starts:'超过最大静摩擦力，开始向下滑动',kinetic:'已滑动，使用动摩擦力'};
    feedback.textContent='判断正确。'+state[current.state]+'。N = '+current.normal.toFixed(2)+' N，f = '+current.friction.toFixed(2)+' N，摩擦方向'+names[current.direction]+'，加速度 '+Math.abs(current.acceleration).toFixed(2)+' m/s²，'+names[current.accelerationDirection]+'。';
  });
  update();
})();
