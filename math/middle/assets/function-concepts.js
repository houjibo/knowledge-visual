(function(){
  'use strict';
  const el=id=>document.getElementById('fc'+id);
  if(typeof FunctionConceptsModel==='undefined') {
    el('Feedback').textContent='模型未加载，请刷新页面重试。'; return;
  }
  const rules=['12 − 2x','5 + 3x'];
  const svgNS='http://www.w3.org/2000/svg';
  function draw(c){
    const svg=el('Graph'); svg.replaceChildren();
    function shape(tag,attrs,label){
      const n=document.createElementNS(svgNS,tag);
      for(const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
      if(label!==undefined) n.textContent=label;
      svg.append(n); return n;
    }
    const top=c.continuous?14:22;
    const X=x=>44+x*44,Y=y=>180-y*160/top;
    shape('line',{x1:44,y1:180,x2:330,y2:180,stroke:'#42566f','stroke-width':2});
    shape('line',{x1:44,y1:180,x2:44,y2:20,stroke:'#42566f','stroke-width':2});
    for(let y=0;y<=top;y+=2) {
      shape('line',{x1:44,y1:Y(y),x2:330,y2:Y(y),stroke:'#d5e1eb'});
      shape('text',{x:36,y:Y(y)+4,'text-anchor':'end',fill:'#42566f','font-size':14},y);
    }
    for(let x=0;x<=c.max;x++) shape('text',{x:X(x),y:198,'text-anchor':'middle',fill:'#42566f','font-size':14},x);
    if(c.continuous) shape('line',{x1:X(0),y1:Y(c.start),x2:X(c.max),y2:Y(c.start+c.step*c.max),stroke:'#16758a','stroke-width':3});
    for(const [x,y] of c.points) shape('circle',{cx:X(x),cy:Y(y),r:x===Number(el('Point').value)?6:4,fill:x===Number(el('Point').value)?'#b45309':'#16758a'});
    svg.setAttribute('aria-label',c.name+'图像，横轴'+c.input+'，纵轴'+c.output+(c.continuous?'，连续线段':'，离散点'));
  }
  function current(){return FunctionConceptsModel.solve(Number(el('Case').value),Number(el('Point').value));}
  function reset(){
    const index=Number(el('Case').value), c=FunctionConceptsModel.solve(index,0);
    el('Point').replaceChildren();
    for(let x=0;x<=c.max;x++){
      const option=document.createElement('option');option.value=x;option.textContent=x;el('Point').append(option);
    }
    el('Situation').textContent=c.name+'。固定条件为'+c.constant+'。';
    for(const id of ['Input','Output','Constant']) {
      const select=el(id); select.replaceChildren();
      for(const [value,label] of [['','请选择'],['input',c.input],['output',c.output],['constant',c.constant]]) {
        const option=document.createElement('option'); option.value=value; option.textContent=label; select.append(option);
      }
    }
    for(const id of ['Input','Output','Constant','Rule','Trend','Value','Meaning']) el(id).value='';
    el('Feedback').textContent='识别变量和固定条件，再结合图像求值。';
    el('Explanation').hidden=true; draw(c);
  }
  el('Case').addEventListener('change',reset);
  el('Point').addEventListener('change',()=>{draw(current());el('Value').value='';el('Meaning').value='';el('Explanation').hidden=true;});
  el('Fields').addEventListener('input',()=>{el('Explanation').hidden=true;});
  el('Check').addEventListener('click',()=>{
    const c=current(), index=Number(el('Case').value);
    if(el('Input').value!=='input'||el('Output').value!=='output'||el('Constant').value!=='constant'||el('Rule').value!==String(index)||el('Trend').value!==c.trend) {
      el('Feedback').textContent='横轴是输入变量，纵轴是随输入变化的量。根据固定条件和图像核对变化方向。'; return;
    }
    if(el('Value').value===''||Number(el('Value').value)!==c.value||el('Meaning').value!=='output') {
      el('Feedback').textContent='读取所选横坐标对应的纵坐标，并核对数值的单位。'; return;
    }
    el('Explanation').textContent='x 表示'+c.input+'，y 表示'+c.output+'。关系为 y = '+rules[index]+'。x = '+el('Point').value+' 时，y = '+c.value+'。'+
      (c.continuous?'时间可取 0 到 6 之间的实数，水量随时间减少。':'物品件数取 0 到 5 的整数，图上各点表示件数及当天费用。')+' 每个允许的 x 对应唯一的 y。';
    el('Explanation').hidden=false;el('Feedback').textContent='变量、关系与函数值均符合情境。';
  });
  reset(); el('Fields').disabled=false;el('Case').disabled=false;
})();
