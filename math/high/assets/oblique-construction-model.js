(function (root,factory) {
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;else root.KVObliqueConstruction=api;
})(typeof globalThis!=='undefined'?globalThis:this,function () {
  'use strict';
  const edgeDefinitions=[
    ['AB',0,1,['y-','z-']],['BC',1,2,['x+','z-']],['CD',2,3,['y+','z-']],['AD',0,3,['x-','z-']],
    ['AA1',0,4,['x-','y-']],['BB1',1,5,['x+','y-']],['CC1',2,6,['x+','y+']],['DD1',3,7,['x-','y+']],
    ['A1B1',4,5,['y-','z+']],['B1C1',5,6,['x+','z+']],['C1D1',6,7,['y+','z+']],['A1D1',4,7,['x-','z+']]
  ];
  function scenario(raw={}) {
    const result={kind:raw.kind===undefined?'box':raw.kind};
    if(!['box','rectangle'].includes(result.kind))throw new RangeError('请选择矩形或长方体。');
    for(const [key,value]of Object.entries({a:4,b:3,c:2})){
      const n=raw[key]===undefined?value:raw[key];
      if(typeof n!=='number'||!Number.isFinite(n)||n<1||n>4)throw new RangeError('尺寸须在1至4单位内。');
      result[key]=n;
    }
    return result;
  }
  function rules(raw={}) {
    const choices={angle:['45','135','90'],yScale:['0.5','1','0.25'],xzScale:['1','0.5']};
    const invalid=Object.keys(choices).filter(key=>!choices[key].includes(raw[key]));
    const parts={angle:['45','135'].includes(raw.angle),yScale:raw.yScale==='0.5',xzScale:raw.xzScale==='1'};
    return {valid:invalid.length===0,invalid,parts,passed:invalid.length===0&&Object.values(parts).every(Boolean)};
  }
  function angleRadians(theta) {
    if(theta!==45&&theta!==135)throw new RangeError('本作图区只采用45°或135°。');
    return theta*Math.PI/180;
  }
  function compose(draw,theta) {
    const t=angleRadians(theta);
    if(!Array.isArray(draw)||draw.length!==3||!draw.every(Number.isFinite))throw new RangeError('请给三个有限绘图轴长度。');
    const p=[draw[0]+draw[1]*Math.cos(t),draw[2]+draw[1]*Math.sin(t)];if(!p.every(Number.isFinite))throw new RangeError('绘图坐标须有限。');return p;
  }
  function points(raw) {
    const s=scenario(raw),base=[[0,0,0],[s.a,0,0],[s.a,s.b,0],[0,s.b,0]];
    return (s.kind==='box'?base.concat(base.map(([x,y])=>[x,y,s.c])):base).map((source,index)=>({name:['A','B','C','D','A1','B1','C1','D1'][index],source,draw:[source[0],source[1]/2,source[2]]}));
  }
  function start(raw,theta) {
    const s=scenario(raw);angleRadians(theta);
    return {scenario:s,theta,accepted:[{...points(s)[0],raw:['0','0','0'],point:[0,0]}],cursor:1,complete:false};
  }
  function signed(value) {
    if(typeof value!=='string'||value.length>32||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim()))return null;
    const n=Number(value);return Number.isFinite(n)&&Math.abs(n)<=8?n:null;
  }
  function inspect(state,raw={}) {
    if(!state||state.complete)return {valid:false,invalid:[],passed:false,message:state?'本有限构造已完成，可回看或重新作图。':'请先核对轴规则。'};
    const keys=['dx','dy','dz'],values=keys.map(key=>signed(raw[key])),invalid=keys.filter((key,i)=>values[i]===null);
    if(invalid.length)return {valid:false,invalid,passed:false,message:'请填−8至8内的有限十进制有向长度，可为0或负数；不接受空白和指数写法。'};
    const target=points(state.scenario)[state.cursor],parts=Object.fromEntries(keys.map((key,i)=>[key,Math.abs(values[i]-target.draw[i])<=.001+1e-10]));
    return {valid:true,invalid:[],target,values,point:compose(values,state.theta),parts,passed:Object.values(parts).every(Boolean)};
  }
  function submit(state,raw) {
    const result=inspect(state,raw);
    if(!result.passed)return {state,result};
    const accepted=state.accepted.concat({...result.target,draw:result.values.slice(),raw:['dx','dy','dz'].map(key=>raw[key]),point:result.point.slice()}),cursor=state.cursor+1;
    return {state:{...state,accepted,cursor,complete:cursor===points(state.scenario).length},result};
  }
  function reference(raw,theta) {return points(raw).map(p=>({...p,point:compose(p.draw,theta)}));}
  function edges(state) {
    if(!state)return [];
    const normals={'x-':[-1,0,0],'x+':[1,0,0],'y-':[0,-1,0],'y+':[0,1,0],'z-':[0,0,-1],'z+':[0,0,1]},t=angleRadians(state.theta),direction=[-Math.cos(t)/2,1,-Math.sin(t)/2];
    const back=new Set(Object.keys(normals).filter(key=>normals[key].reduce((sum,n,i)=>sum+n*direction[i],0)>0));
    return edgeDefinitions.slice(0,state.scenario.kind==='box'?12:4).filter(([,a,b])=>a<state.accepted.length&&b<state.accepted.length).map(([key,a,b,faces])=>({key,a,b,hidden:state.complete&&state.scenario.kind==='box'&&faces.every(face=>back.has(face))}));
  }
  function layout(raw,theta,extra=[]) {
    if(!Array.isArray(extra)||!extra.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))throw new RangeError('附加点须为有限平面坐标。');
    const s=scenario(raw),left=points(s).map(p=>p.source.slice(0,2)).concat([[0,0],[s.a+.6,0],[0,s.b+.6]]),right=reference(s,theta).map(p=>p.point).concat([[0,0],compose([s.a+.6,0,0],theta),compose([0,(s.b+.6)/2,0],theta)],s.kind==='box'?[compose([0,0,s.c+.6],theta)]:[],extra);
    const bounds=values=>({minX:Math.min(...values.map(p=>p[0])),maxX:Math.max(...values.map(p=>p[0])),minY:Math.min(...values.map(p=>p[1])),maxY:Math.max(...values.map(p=>p[1]))}),l=bounds(left),r=bounds(right);
    const scale=Math.min(490/(l.maxX-l.minX),310/(l.maxY-l.minY),490/(r.maxX-r.minX),310/(r.maxY-r.minY));
    const frame=b=>({x:300-(b.minX+b.maxX)*scale/2,y:210+(b.minY+b.maxY)*scale/2,bounds:b});
    return {scale,left:frame(l),right:frame(r)};
  }
  function diagonal(raw,theta) {
    const s=scenario(raw),p=compose([s.a,s.b/2,0],theta);
    return {original:Math.hypot(s.a,s.b),projected:Math.hypot(...p),area:s.a*s.b*Math.abs(Math.sin(angleRadians(theta)))/2};
  }
  return Object.freeze({scenario,rules,compose,points,start,inspect,submit,reference,edges,layout,diagonal,signed});
});
