(function(root,factory){const model=factory();if(typeof module==='object'&&module.exports)module.exports=model;if(root)root.KVAngleRadianModel=model;})(typeof window!=='undefined'?window:null,function(){
  const tau=2*Math.PI;
  const format=value=>Number(value.toPrecision(8)).toString();
  function number(raw,label){if(raw===null||raw===undefined||String(raw).trim()==='')throw new RangeError(`请填写${label}。`);const n=Number(raw);if(!Number.isFinite(n))throw new RangeError(`${label}须为有限实数。`);return n;}
  function setup(raw,unit,rawRadius){
    const value=number(raw,'转角'),radius=number(rawRadius,'半径');
    if(!['deg','rad','pi'].includes(unit))throw new RangeError('请选择转角单位。');
    if(radius<1||radius>3)throw new RangeError('本实验半径 r 限于 1—3 cm。');
    const radians=unit==='deg'?value*Math.PI/180:unit==='pi'?value*Math.PI:value;
    if(Math.abs(radians)>3*tau+1e-12)throw new RangeError('本实验转角限于 −1080° 到 1080°（−6π 到 6π rad），不是角的全体范围。');
    const degrees=radians*180/Math.PI;
    let turns=Math.floor(Math.abs(radians)/tau+1e-12),remainder=Math.max(0,Math.abs(radians)-turns*tau);
    if(remainder<1e-12)remainder=0;
    let terminal=((degrees%360)+360)%360;if(Math.abs(terminal-360)<1e-9||terminal<1e-9)terminal=0;
    return {value,unit,radius,radians,degrees,turns,remainder,terminal,direction:radians===0?'不转动':radians>0?'逆时针':'顺时针',sign:Math.sign(radians),length:radius*Math.abs(radians),outerLength:2*radius*Math.abs(radians),target:unit==='deg'?'rad':'deg',expected:unit==='deg'?radians:degrees};
  }
  function check(raw,unit,radius,answer,reason){
    let config;try{config=setup(raw,unit,radius);}catch(error){return {status:'invalid',feedback:error.message};}
    if(String(answer).trim()===''||!reason)return {status:'incomplete',feedback:'请先填写换算结果，再判断半径加倍时的变化。'};
    let n;try{n=number(answer,'换算结果');}catch(error){return {status:'invalid',feedback:error.message};}
    const allowed=Math.max(.001,Math.abs(config.expected)*1e-6);
    if((config.expected!==0 && Math.sign(n)!==Math.sign(config.expected)) || Math.abs(n-config.expected)>allowed)return {status:'wrong',feedback:`换算时保持转动方向和完整圈数，不能只写同终边角。180°=π rad；度转弧度乘 π/180，弧度转度乘 180/π。允许绝对误差 ${format(allowed)} ${config.target==='deg'?'°':'rad'}。`};
    if(reason!=='same')return {status:'wrong',feedback:'同一转角下半径加倍，累计路径长度也加倍；长度与半径的比值保持不变，因此可以用它度量转角。零角的两条路径长度均为零。'};
    return {status:'correct',config,feedback:`换算与理由正确：${format(config.degrees)}° = ${format(config.radians)} rad = ${format(config.radians/Math.PI)}π rad。同终边角只描述终边，不能代替原转角；相差整圈的角可以有不同累计路径长度。`};
  }
  return Object.freeze({setup,check,format,tau});
});
