(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports)module.exports=model;
  if(root)root.KVPeriodicWheelModel=model;
})(typeof window!=='undefined'?window:null,function(){
  const scenarios=Object.freeze({
    bottom:Object.freeze({label:'从最低点出发',radius:12,center:15,period:48,phase:-.5,direction:1,probe:7,start:'从最低点出发，逆时针匀速转动'}),
    right:Object.freeze({label:'从右侧上升',radius:8,center:10,period:40,phase:0,direction:1,probe:9,start:'从右侧与圆心同高处出发，逆时针上升'}),
    slanted:Object.freeze({label:'斜侧起点顺时针',radius:10,center:13,period:60,phase:1/6,direction:-1,probe:11,start:'从向右水平线逆时针 30° 处出发，顺时针匀速转动'})
  });
  const format=n=>Number(n.toPrecision(8)).toString();
  function scenario(id){if(!Object.hasOwn(scenarios,id))throw new RangeError('请选择题设情境。');return scenarios[id];}
  function physical(id,time){
    const s=scenario(id);
    if(!Number.isFinite(time)||time<0||time>2*s.period)throw new RangeError('观察时间为 0 到两个周期。');
    const angle=s.phase*Math.PI+s.direction*2*Math.PI*time/s.period;
    return {angle,x:s.radius*Math.cos(angle),height:s.center+s.radius*Math.sin(angle)};
  }
  function samples(id){const s=scenario(id);return [0,.25,.5,.75,1].map(f=>({time:f*s.period,height:physical(id,f*s.period).height}));}
  function numeric(raw,label,limit){
    if(raw===undefined||raw===null||String(raw).trim()==='')throw new RangeError(`请填写${label}。`);
    const value=Number(raw);
    if(!Number.isFinite(value))throw new RangeError(`${label}须为有限实数。`);
    if(Math.abs(value)>limit)throw new RangeError(`${label}超出本实验输入范围 ±${limit}。`);
    return value;
  }
  function formula(answer){
    if(!answer||!['sin','cos'].includes(answer.family))throw new RangeError('请选择正弦或余弦模型。');
    const A=numeric(answer.A,'系数 A',1000),D=numeric(answer.D,'中线 D',1000);
    const k=numeric(answer.k,'角频率系数 k',2),q=numeric(answer.q,'相位系数 q',8);
    if(A===0||k===0)throw new RangeError('周期模型要求 A≠0 且 k≠0（ω=kπ）。');
    return {family:answer.family,A,D,k,q};
  }
  function evaluate(f,time){return f.D+f.A*Math[f.family](Math.PI*(f.k*time+f.q));}
  function check(id,answer){
    let s,f,prediction;
    try{s=scenario(id);f=formula(answer);prediction=numeric(answer.prediction,'表外预测高度',1000);}
    catch(error){return {status:'invalid',feedback:error.message};}
    const phi=f.q*Math.PI,sign=Math.sign(f.k);
    const C=f.family==='sin'?f.A*sign*Math.cos(phi):-f.A*sign*Math.sin(phi);
    const E=f.family==='sin'?f.A*Math.sin(phi):f.A*Math.cos(phi);
    const targetC=s.radius*s.direction*Math.cos(s.phase*Math.PI),targetE=s.radius*Math.sin(s.phase*Math.PI);
    const wrong=[];
    if(Math.abs(f.D-s.center)>1e-4)wrong.push('中线 D（轮心高度）');
    if(Math.abs(Math.abs(f.k)-2/s.period)>1e-6*2/s.period)wrong.push('周期 T=2/|k|（秒），kπ 的单位为 rad/s');
    if(Math.abs(C-targetC)>1e-4||Math.abs(E-targetE)>1e-4)wrong.push('起始位置与转动方向（A 的符号及相位 qπ）');
    if(wrong.length)return {status:'wrong',wrong,feedback:`请核对${wrong.join('、')}。参数匹配依据周期及正余弦系数，不能仅凭五个样本点重合判断模型相同。`};
    const target=physical(id,s.probe).height;
    if(Math.abs(prediction-target)>.01)return {status:'wrong',feedback:`模型参数已匹配。请代入表外时间 t=${s.probe} s，预测高度允许绝对误差 0.01 m；不要用角度值直接代替弧度。`};
    if(answer.assumption!=='uniform')return {status:'wrong',feedback:'这个模型仅描述本段匀速转动，座舱近似为轮缘点的高度。停转、变速或忽略的座舱偏移会改变模型，不能照用同一组参数。'};
    return {status:'correct',formula:f,prediction:target,feedback:`模型、预测及适用条件正确。|A|=${format(s.radius)} m 表示半径，D=${format(s.center)} m 为轮心高度，T=${s.period} s，|ω|=2π/T；相位和系数符号共同决定起点及高度变化方向。h(${s.probe})≈${format(target)} m。题设是自编理想情境，表格由模型生成，不是实测数据。`};
  }
  return Object.freeze({scenarios,scenario,physical,samples,formula,evaluate,check,format});
});
