(function(){
  const model=window.KVAngleRadianModel;
  const get=name=>document.getElementById(`angle-lab-${name}`);
  const fields=['value','unit','radius','answer','reason'];
  const svgNS='http://www.w3.org/2000/svg';
  function element(tag,attrs,text){const el=document.createElementNS(svgNS,tag);for(const [k,v]of Object.entries(attrs))el.setAttribute(k,String(v));if(text!==undefined)el.textContent=text;return el;}
  function configuration(){return model.setup(get('value').value,get('unit').value,get('radius').value);}
  function update(){
    get('answer').value='';get('reason').value='';get('feedback').hidden=true;get('result').hidden=true;get('layer').replaceChildren();
    let c;try{c=configuration();}catch(error){get('prompt').textContent=error.message;get('motion').textContent='输入无效，图形已清空。';get('svg').setAttribute('hidden','');return;}
    get('svg').removeAttribute('hidden');
    get('prompt').textContent=c.target==='rad'?'将完整转角换成 rad 的数值（填写小数，不填 π 符号）；保留正负与整圈数。':'将完整转角换成度的数值；保留正负与整圈数。输入单位为 π rad 的倍数时，例如 2.5 表示 2.5π rad。';
    get('motion').textContent=`${c.direction}；已转 ${c.turns} 个完整圈，再沿同一方向转不足一圈的余角。${c.radians===0?'当前为零角。':''}`;
    const layer=get('layer');
    layer.appendChild(element('line',{x1:45,y1:200,x2:350,y2:200,stroke:'#777','marker-end':'url(#angle-arrow)'}));
    layer.appendChild(element('text',{x:300,y:222,fill:'#333','font-size':14},'始边'));
    for(const [factor,color,dash]of [[1,'#1565c0',''],[2,'#c44c00','6 4']]){
      const radius=20*c.radius*factor;
      layer.appendChild(element('circle',{cx:200,cy:200,r:radius,fill:'none',stroke:'#999','stroke-dasharray':dash,'data-radius':factor}));
      if(c.remainder>0){
        const a=c.sign*c.remainder,x=200+radius*Math.cos(a),y=200-radius*Math.sin(a);
        layer.appendChild(element('path',{d:`M ${200+radius} 200 A ${radius} ${radius} 0 ${c.remainder>Math.PI?1:0} ${c.sign>0?0:1} ${x} ${y}`,fill:'none',stroke:color,'stroke-width':4,'stroke-dasharray':dash,'marker-end':'url(#angle-arrow)','data-arc':factor}));
      }
    }
    const terminal=c.radians;
    layer.appendChild(element('line',{x1:200,y1:200,x2:200+40*c.radius*Math.cos(terminal),y2:200-40*c.radius*Math.sin(terminal),stroke:'#333','stroke-width':2,'data-terminal':''}));
    layer.appendChild(element('text',{x:30,y:35,fill:'#1565c0','font-size':15},`内圆 r=${model.format(c.radius)} cm`));
    layer.appendChild(element('text',{x:30,y:58,fill:'#c44c00','font-size':15},`外圆 2r=${model.format(2*c.radius)} cm`));
    get('desc').textContent=`始边向右；${c.direction}，${c.turns} 个完整圈及不足一圈的余转。内圆半径 ${model.format(c.radius)} cm，外圆半径 ${model.format(2*c.radius)} cm；两圆同一终边，完整圈不在弧线上重复画。`;
  }
  for(const name of ['value','unit','radius'])get(name).addEventListener('input',update);
  for(const name of ['answer','reason'])get(name).addEventListener('input',()=>{get('feedback').hidden=true;get('result').hidden=true;});
  get('form').addEventListener('submit',event=>{
    event.preventDefault();const result=model.check(get('value').value,get('unit').value,get('radius').value,get('answer').value,get('reason').value);
    get('feedback').hidden=false;get('feedback').className=`info-box ${result.status}`;get('feedback').textContent=result.feedback;get('result').hidden=result.status!=='correct';
    if(result.status!=='correct')return;
    const c=result.config;
    get('result').textContent=`累计路径长度：内圆 L₁=${model.format(c.length)} cm，外圆 L₂=${model.format(c.outerLength)} cm。L₁/r=L₂/(2r)=${model.format(Math.abs(c.radians))}。本次转角为 ${model.format(c.radians)} rad（${c.direction}），终边在 [0°,360°) 内的代表角为 ${model.format(c.terminal)}°；后者不记录整圈和原转向。`;
  });
  get('reset').addEventListener('click',()=>{get('value').value='450';get('unit').value='deg';get('radius').value='2';update();});
  update();
})();
