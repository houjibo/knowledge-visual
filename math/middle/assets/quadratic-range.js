(()=>{
  'use strict';
  const $=id=>document.getElementById(id),model=window.KVQuadraticRange;
  const form=$('qr-form'),status=$('qr-status'),result=$('qr-result');
  if(!model){status.textContent='最值模型未加载。仍可阅读题目并在纸上计算。';return;}
  $('qr-check').disabled=false;
  const scene=$('qr-scene'),range=$('qr-range'),fields=['qr-min','qr-min-at','qr-max','qr-max-at','qr-reason'].map($);
  const svg=$('qr-graph'),ns='http://www.w3.org/2000/svg';
  function node(tag,attrs,text){
    const el=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,String(v));
    if(text!==undefined) el.textContent=text;
    return el;
  }
  function current(){return model.analyze(scene.value,Number(range.value));}
  function clear(){
    result.hidden=true;result.textContent='';
    fields.forEach(f=>{f.value='';f.removeAttribute('aria-invalid');});
    status.textContent='条件已更新，请重新填写最值及对应的 x。';
  }
  function draw(){
    const s=model.scenes[scene.value],r=current();
    if(!s||!r) return;
    const ys=r.points.map(p=>p.y),min=Math.min(...ys),max=Math.max(...ys),span=Math.max(1,max-min);
    const X=x=>65+(x-r.lo)/(r.hi-r.lo)*395,Y=y=>166-(y-min)/span*115;
    const points=Array.from({length:81},(_,i)=>{
      const x=r.lo+(r.hi-r.lo)*i/80;
      return X(x).toFixed(2)+','+Y(model.value(s.a,s.h,s.k,x)).toFixed(2);
    }).join(' ');
    svg.replaceChildren(node('title',{},'限定范围内的函数图像'),
      node('line',{x1:65,y1:180,x2:460,y2:180,stroke:'#607080','stroke-width':2}),
      node('text',{x:18,y:24,fill:'#273849','font-size':20},'y'),
      node('text',{x:493,y:205,fill:'#273849','font-size':20},'x'),
      node('polyline',{points,fill:'none',stroke:'#315db5','stroke-width':3}));
    for(const y of [...new Set([min,max])]){
      svg.append(node('line',{x1:65,y1:Y(y),x2:460,y2:Y(y),stroke:'#aab8cf','stroke-dasharray':'4 4'}),
        node('text',{x:58,y:Y(y)+5,'text-anchor':'end',fill:'#273849','font-size':20},String(y)));
    }
    for(const x of [r.lo,r.hi]){
      svg.append(node('circle',{cx:X(x),cy:Y(model.value(s.a,s.h,s.k,x)),r:4,fill:'#315db5'}),
        node('text',{x:X(x),y:205,'text-anchor':'middle',fill:'#273849','font-size':20},String(x)));
    }
    svg.setAttribute('aria-label',s.name+'，x 从 '+r.lo+' 到 '+r.hi+' 的曲线，横轴为 x。');
    $('qr-domain').textContent='本轮范围 '+r.lo+' ≤ x ≤ '+r.hi+'。';
    $('qr-formula').textContent=scene.value==='garden'
      ?'用 24 米围栏围长方形花坛，设一边长 x 米，面积 A=x(12−x) 平方米。'
      :'虚构成本模型以 x 小时表示运行时间，成本 C=(x−4)²+20 元。';
  }
  function ranges(){
    range.replaceChildren(...model.scenes[scene.value].intervals.map(([lo,hi],i)=>{
      const option=document.createElement('option');option.value=String(i);option.textContent=lo+' ≤ x ≤ '+hi;return option;
    }));
  }
  scene.addEventListener('change',()=>{ranges();clear();draw();});
  range.addEventListener('change',()=>{clear();draw();});
  form.addEventListener('input',()=>{result.hidden=true;status.textContent='答案已修改，请重新核对。';fields.forEach(f=>f.removeAttribute('aria-invalid'));});
  form.addEventListener('change',()=>{result.hidden=true;fields.forEach(f=>f.removeAttribute('aria-invalid'));});
  form.addEventListener('submit',event=>{
    event.preventDefault();const r=current();if(!r)return;
    const [min,minAt,max,maxAt,reason]=fields;
    const checks=[model.matches(min.value,[r.min]),model.matches(minAt.value,r.minAt),
      model.matches(max.value,[r.max]),model.matches(maxAt.value,r.maxAt),reason.value===r.relation];
    fields.forEach((f,i)=>{if(!checks[i])f.setAttribute('aria-invalid','true');else f.removeAttribute('aria-invalid');});
    if(checks.includes(false)){
      result.hidden=true;status.textContent='部分结果需要订正。比较端点和范围内的顶点；并列时写出所有 x。';
      fields[checks.indexOf(false)].focus();return;
    }
    status.textContent='最值和对应的 x 均正确。';
    result.textContent='比较点 '+r.points.map(p=>'('+p.x+', '+p.y+')').join('、')+
      '。最小值 '+r.min+'，对应 x='+r.minAt.join(' 或 ')+'。最大值 '+r.max+'，对应 x='+r.maxAt.join(' 或 ')+'。';
    result.hidden=false;
  });
  ranges();draw();
})();
