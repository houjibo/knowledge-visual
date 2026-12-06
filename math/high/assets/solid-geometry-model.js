(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KVSolidGeometry=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const PI=Math.PI,N=32,LAT=16;
const edge={key:'a',name:'底边长 a',min:.5,max:2,value:1.2},height={key:'h',name:'垂直高 h',min:.5,max:3,value:1.8},radius={key:'r',name:'半径 r',min:.3,max:1.5,value:.8};
const definitions=Object.freeze({
 prism:{name:'正三棱柱',params:[edge,{...height,value:1.6}],areaFormula:'S = 2×(√3/4)a² + 3ah',volumeFormula:'V = (√3/4)a²h'},
 compositeSilo:{name:'柱锥组合储仓',params:[{...radius,max:1.2,value:1},{key:'hc',name:'柱身高 hc',min:.5,max:1.5,value:1},{key:'hk',name:'锥顶高 hk',min:.5,max:1.5,value:1}],areaFormula:'S外=2πrhc+πrℓ+πr²；ℓ²=r²+hk²，不加接合圆',volumeFormula:'V=πr²hc+πr²hk/3；总高=hc+hk'},
 circularFrustum:{name:'直圆台',params:[{key:'R',name:'上底大半径 R',min:.5,max:1.5,value:1},{key:'q',name:'下/上半径比 q=r/R',min:.1,max:.9,value:.5},{...height,value:1.5}],areaFormula:'S侧=π(R+r)s；封闭加πR²+πr²，上开口只加πr²',volumeFormula:'V=πh(R²+Rr+r²)/3；r=qR，s²=h²+(R−r)²'},
 squareFrustum:{name:'正四棱台',params:[{key:'B',name:'下底边长 B',min:.5,max:2,value:2},{key:'q',name:'上/下底边比 q=b/B',min:.1,max:.9,value:.5},{...height,value:3}],areaFormula:'S = B²+b²+2(B+b)s；s²=h²+(B−b)²/4',volumeFormula:'V = h(B²+Bb+b²)/3，b=qB'},
 pyramid:{name:'正四棱锥',params:[edge,height],areaFormula:'S = a² + 2a√(h²+a²/4)',volumeFormula:'V = a²h/3'},
 cylinder:{name:'圆柱',params:[radius,height],areaFormula:'S = 2πr² + 2πrh',volumeFormula:'V = πr²h'},
 cone:{name:'圆锥',params:[{...radius,value:.9},height],areaFormula:'S = πr² + πr√(r²+h²)',volumeFormula:'V = πr²h/3'},
 sphere:{name:'球',params:[{...radius,value:1}],areaFormula:'S = 4πr²',volumeFormula:'V = 4πr³/3'},
});
function normalize(key,raw={}){if(!Object.prototype.hasOwnProperty.call(definitions,key))throw new RangeError('请选择本页支持的图体。');const p={};for(const item of definitions[key].params){const v=raw[item.key]===undefined?item.value:raw[item.key];if(typeof v!=='number'||!Number.isFinite(v)||v<item.min-1e-10||v>item.max+1e-10)throw new RangeError(item.name+'超出本页正参数窗口。');p[item.key]=v;}return p;}
function hull(points){const sorted=points.map(p=>p.slice()).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lower=[],upper=[];for(const p of sorted){while(lower.length>1&&cross(lower.at(-2),lower.at(-1),p)<=1e-12)lower.pop();lower.push(p);}for(const p of sorted.slice().reverse()){while(upper.length>1&&cross(upper.at(-2),upper.at(-1),p)<=1e-12)upper.pop();upper.push(p);}return lower.slice(0,-1).concat(upper.slice(0,-1));}
const polygon=(points,label)=>({kind:'polygon',points,label});const circle=(x,y,r,label)=>({kind:'circle',center:[x,y],r,label});
function bounds(part){let points=[];if(part.kind==='polygon')points=part.points;else if(part.kind==='circle')points=[[part.center[0]-part.r,part.center[1]-part.r],[part.center[0]+part.r,part.center[1]+part.r]];else if(part.kind==='annular-sector'){for(const radius of [part.innerR,part.r])for(const a of [part.start,part.start+part.angle,...Array.from({length:Math.floor((part.start+part.angle)/(PI/2))-Math.ceil(part.start/(PI/2))+1},(_,i)=>(Math.ceil(part.start/(PI/2))+i)*PI/2)])points.push([part.center[0]+radius*Math.cos(a),part.center[1]+radius*Math.sin(a)]);}else{points=[part.center];for(const a of [part.start,part.start+part.angle,...Array.from({length:9},(_,i)=>(i-4)*PI/2).filter(a=>a>=part.start&&a<=part.start+part.angle)])points.push([part.center[0]+part.r*Math.cos(a),part.center[1]+part.r*Math.sin(a)]);}return{minX:Math.min(...points.map(p=>p[0])),maxX:Math.max(...points.map(p=>p[0])),minY:Math.min(...points.map(p=>p[1])),maxY:Math.max(...points.map(p=>p[1]))};}
function combinedBounds(parts){const boxes=parts.map(bounds);return{minX:Math.min(...boxes.map(b=>b.minX)),maxX:Math.max(...boxes.map(b=>b.maxX)),minY:Math.min(...boxes.map(b=>b.minY)),maxY:Math.max(...boxes.map(b=>b.maxY))};}
function compute(key,raw={},options={}){
 const p=normalize(key,raw),a=p.a,r=p.r,h=p.h,vertices=[],faces=[];let area,volume,parts=[],slant=null,frustum=null,circular=null,composite=null;
 if(key==='prism'){
  const tri=[[0,a/Math.sqrt(3)],[-a/2,-a/(2*Math.sqrt(3))],[a/2,-a/(2*Math.sqrt(3))]];
  for(const z of [-h/2,h/2])for(const [x,y]of tri)vertices.push([x,y,z]);faces.push([2,1,0],[3,4,5],[0,1,4,3],[1,2,5,4],[2,0,3,5]);
  area=Math.sqrt(3)*a*a/2+3*a*h;volume=Math.sqrt(3)*a*a*h/4;
  for(let i=0;i<3;i++)parts.push(polygon([[i*a,0],[(i+1)*a,0],[(i+1)*a,h],[i*a,h]],'侧面'+(i+1)));
  const th=Math.sqrt(3)*a/2;parts.push(polygon([[a,0],[2*a,0],[1.5*a,-th]],'底面1'),polygon([[a,h],[2*a,h],[1.5*a,h+th]],'底面2'));
 }else if(key==='squareFrustum'){
  const B=p.B,b=B*p.q,d=(B-b)/2;
  for(const [side,z]of [[B,-h/2],[b,h/2]])vertices.push([-side/2,-side/2,z],[side/2,-side/2,z],[side/2,side/2,z],[-side/2,side/2,z]);
  faces.push([3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]);
  slant=Math.hypot(h,d);const lateral=2*(B+b)*slant,largeHeight=h/(1-p.q),smallHeight=p.q*largeHeight;
  area=B*B+b*b+lateral;volume=h*(B*B+B*b+b*b)/3;
  frustum={B,b,q:p.q,h,slant,lateral,largeHeight,smallHeight,largeVolume:B*B*largeHeight/3,smallVolume:b*b*smallHeight/3};
  parts=[polygon([[-B/2,-B/2],[B/2,-B/2],[B/2,B/2],[-B/2,B/2]],'下底面'),
   polygon([[-B/2,-B/2],[B/2,-B/2],[b/2,-B/2-slant],[-b/2,-B/2-slant]],'侧面1'),
   polygon([[B/2,-B/2],[B/2,B/2],[B/2+slant,b/2],[B/2+slant,-b/2]],'侧面2'),
   polygon([[-B/2,B/2],[B/2,B/2],[b/2,B/2+slant],[-b/2,B/2+slant]],'侧面3'),
   polygon([[-B/2,-B/2],[-B/2,B/2],[-B/2-slant,b/2],[-B/2-slant,-b/2]],'侧面4'),
   polygon([[-b/2,-B/2-slant],[b/2,-B/2-slant],[b/2,-B/2-slant-b],[-b/2,-B/2-slant-b]],'上底面')];
 }else if(key==='compositeSilo'){
  const hc=p.hc,hk=p.hk,totalHeight=hc+hk,jointZ=(hc-hk)/2;
  for(const z of [-totalHeight/2,jointZ])for(let i=0;i<N;i++)vertices.push([r*Math.cos(i*2*PI/N),r*Math.sin(i*2*PI/N),z]);
  const apex=vertices.push([0,0,totalHeight/2])-1;
  faces.push(Array.from({length:N},(_,i)=>N-1-i));
  for(let i=0;i<N;i++)faces.push([i,(i+1)%N,N+(i+1)%N,N+i]);
  for(let i=0;i<N;i++)faces.push([N+i,N+(i+1)%N,apex]);
  slant=Math.hypot(r,hk);const bodyArea=2*PI*r*hc,roofArea=PI*r*slant,bottomArea=PI*r*r,bodyVolume=PI*r*r*hc,roofVolume=PI*r*r*hk/3;
  area=bodyArea+roofArea+bottomArea;volume=bodyVolume+roofVolume;
  const body={...polygon([[0,0],[2*PI*r,0],[2*PI*r,hc],[0,hc]],'A 柱侧面'),component:'body'},roof={kind:'sector',center:[0,0],r:slant,start:-PI/2-PI*r/slant,angle:2*PI*r/slant,label:'B 锥侧面',component:'roof'};
  const box=bounds(roof);roof.center=[2*PI*r+.3-box.minX,hc/2-(box.minY+box.maxY)/2];
  parts=[body,roof,{...circle(PI*r,hc+r+.2,r,'C 柱下底'),component:'bottom'}];
  composite={r,hc,hk,totalHeight,jointZ,slant,bodyArea,roofArea,bottomArea,bodyVolume,roofVolume,capacityML:volume*1000,areaCM2:area*100,faceKinds:['bottom',...Array(N).fill('body'),...Array(N).fill('roof')]};
 }else if(key==='circularFrustum'){
  if(options.openTop!==undefined&&typeof options.openTop!=='boolean')throw new RangeError('上开口状态须为布尔值。');
  const R=p.R,r=R*p.q,openTop=options.openTop===true;
  for(const [radius,z]of [[r,-h/2],[R,h/2]])for(let i=0;i<N;i++)vertices.push([radius*Math.cos(i*2*PI/N),radius*Math.sin(i*2*PI/N),z]);
  faces.push(Array.from({length:N},(_,i)=>N-1-i));if(!openTop)faces.push(Array.from({length:N},(_,i)=>N+i));
  for(let i=0;i<N;i++)faces.push([i,(i+1)%N,N+(i+1)%N,N+i]);
  slant=Math.hypot(h,R-r);const lateral=PI*(R+r)*slant,closedArea=lateral+PI*(R*R+r*r),largeHeight=h/(1-p.q),smallHeight=p.q*largeHeight;
  area=lateral+PI*r*r+(openTop?0:PI*R*R);volume=PI*h*(R*R+R*r+r*r)/3;
  const L=slant/(1-p.q),l=p.q*L,angle=2*PI*(R-r)/slant,band={kind:'annular-sector',center:[0,0],r:L,innerR:l,start:-PI/2-angle/2,angle,label:'侧面环形扇形'};
  const box=bounds(band),gap=.2,x=box.maxX+R+gap;
  parts=[band,circle(x,box.minY+R,r,'下底圆')];if(!openTop)parts.push(circle(x,box.minY+3*R+gap,R,'上盖圆'));
  circular={R,r,q:p.q,h,openTop,slant,lateral,closedArea,largeHeight,smallHeight,largeVolume:PI*R*R*largeHeight/3,smallVolume:PI*r*r*smallHeight/3,lengthCM:10,capacityML:volume*1000,areaCM2:area*100};
 }else if(key==='pyramid'){
  vertices.push([-a/2,-a/2,-h/2],[a/2,-a/2,-h/2],[a/2,a/2,-h/2],[-a/2,a/2,-h/2],[0,0,h/2]);faces.push([3,2,1,0],[0,1,4],[1,2,4],[2,3,4],[3,0,4]);
  slant=Math.hypot(h,a/2);area=a*a+2*a*slant;volume=a*a*h/3;
  parts=[polygon([[-a/2,-a/2],[a/2,-a/2],[a/2,a/2],[-a/2,a/2]],'底面'),polygon([[-a/2,-a/2],[a/2,-a/2],[0,-a/2-slant]],'侧面1'),polygon([[-a/2,a/2],[a/2,a/2],[0,a/2+slant]],'侧面2'),polygon([[-a/2,-a/2],[-a/2,a/2],[-a/2-slant,0]],'侧面3'),polygon([[a/2,-a/2],[a/2,a/2],[a/2+slant,0]],'侧面4')];
 }else if(key==='cylinder'){
  for(const z of [-h/2,h/2])for(let i=0;i<N;i++)vertices.push([r*Math.cos(i*2*PI/N),r*Math.sin(i*2*PI/N),z]);
  faces.push(Array.from({length:N},(_,i)=>N-1-i),Array.from({length:N},(_,i)=>N+i));for(let i=0;i<N;i++)faces.push([i,(i+1)%N,N+(i+1)%N,N+i]);
  area=2*PI*r*(r+h);volume=PI*r*r*h;const length=2*PI*r;parts=[polygon([[0,0],[length,0],[length,h],[0,h]],'侧面'),circle(length/2,-r,r,'底面1'),circle(length/2,h+r,r,'底面2')];
 }else if(key==='cone'){
  vertices.push([0,0,h/2]);for(let i=0;i<N;i++)vertices.push([r*Math.cos(i*2*PI/N),r*Math.sin(i*2*PI/N),-h/2]);faces.push(Array.from({length:N},(_,i)=>N-i));for(let i=0;i<N;i++)faces.push([0,i+1,(i+1)%N+1]);
  slant=Math.hypot(r,h);area=PI*r*(r+slant);volume=PI*r*r*h/3;const angle=2*PI*r/slant;parts=[{kind:'sector',center:[0,0],r:slant,start:-PI/2-angle/2,angle,label:'侧面'},circle(0,-slant-r,r,'底面')];
 }else{
  vertices.push([0,0,r]);for(let i=1;i<LAT;i++)for(let j=0;j<N;j++){const phi=i*PI/LAT,t=j*2*PI/N;vertices.push([r*Math.sin(phi)*Math.cos(t),r*Math.sin(phi)*Math.sin(t),r*Math.cos(phi)]);}const bottom=vertices.push([0,0,-r])-1;
  for(let j=0;j<N;j++)faces.push([0,1+j,1+(j+1)%N]);for(let i=0;i<LAT-2;i++)for(let j=0;j<N;j++){const u=1+i*N+j,v=1+i*N+(j+1)%N;faces.push([u,u+N,v+N,v]);}const last=1+(LAT-2)*N;for(let j=0;j<N;j++)faces.push([last+j,bottom,last+(j+1)%N]);
  area=4*PI*r*r;volume=4*PI*r*r*r/3;
 }
 const descriptors=[['front',0,2,'主视图（横x / 纵z）'],['side',1,2,'左视图（横y / 纵z）'],['top',0,1,'俯视图（横x / 纵y）']];const views={};
 for(const [name,x,y,label]of descriptors){const part=(key==='sphere'||(name==='top'&&(key==='cylinder'||key==='cone'||key==='circularFrustum'||key==='compositeSilo')))?circle(0,0,key==='circularFrustum'?p.R:r,label):polygon(hull(vertices.map(v=>[v[x],v[y]])),label);if(key==='compositeSilo'&&name!=='top')part.segments=[[[-r,composite.jointZ],[r,composite.jointZ]]];if(key==='compositeSilo'&&name==='top')part.apexPoint=[0,0];if(key==='circularFrustum'&&name==='top'&&circular.openTop)part.referenceCircle={r:circular.r};if(key==='pyramid'&&name==='top')part.diagonals=vertices.slice(0,4).map(v=>[[0,0],[v[0],v[1]]]);if(key==='squareFrustum'&&name==='top')part.segments=[...vertices.slice(0,4).map((v,i)=>[[v[0],v[1]],[vertices[i+4][0],vertices[i+4][1]]]),...vertices.slice(4).map((v,i)=>[[v[0],v[1]],[vertices[4+(i+1)%4][0],vertices[4+(i+1)%4][1]]])];views[name]={...part,bounds:bounds(part)};}
 return{key,name:definitions[key].name,params:p,vertices,faces,area,volume,slant,...(frustum?{frustum}:{}),...(circular?{circular}:{}),...(composite?{composite}:{}),views,net:{parts,bounds:parts.length?combinedBounds(parts):null},radius:Math.max(...vertices.map(v=>Math.hypot(...v)))};
}
const frustumFields=Object.freeze({largeHeight:'补全大锥高 H',smallHeight:'截去小锥高 H−h',slant:'侧面梯形高 s',volume:'棱台体积 V',lateral:'四侧面总面积',area:'封闭表面积 S'});
function checkFrustum(params,raw={}){
 const s=compute('squareFrustum',params),f=s.frustum,expected={largeHeight:f.largeHeight,smallHeight:f.smallHeight,slant:s.slant,volume:s.volume,lateral:f.lateral,area:s.area},values={},invalid=[];
 for(const key of Object.keys(frustumFields)){const value=raw[key];if(typeof value!=='string'||!/^\+?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim())||!Number.isFinite(Number(value))||Number(value)<=0)invalid.push(key);else values[key]=Number(value);}
 if(invalid.length||!['difference','prism','average'].includes(raw.method)||!['cubic','square'].includes(raw.unit))return{valid:false,invalid,message:'请填有效的正十进制数，并选择体积推导和单位。'};
 const parts=Object.fromEntries(Object.keys(frustumFields).map(k=>[k,Math.abs(values[k]-expected[k])<=.001+1e-10]));parts.method=raw.method==='difference';parts.unit=raw.unit==='cubic';
 return{valid:true,parts,passed:Object.values(parts).every(Boolean),expected};
}
const circularFields=Object.freeze({capacity:'满口容量（mL）',area:'当前几何面积（cm²）',dimensions:'容量采用的尺寸',method:'容量的体积式',areaBasis:'面积保留的表面',volumeUnit:'容量单位',areaUnit:'面积单位',assumption:'面积估计的假设'});
const circularChoices=Object.freeze({dimensions:['inner','outer'],method:['difference','cylinder','average'],areaBasis:['lateral-small','lateral-both','lateral'],volumeUnit:['mL','cm2'],areaUnit:['cm2','cm3'],assumption:['thin-wall','exact']});
function checkCircular(params,openTop,raw={}){
 const s=compute('circularFrustum',params,{openTop}),f=s.circular,expected={capacity:f.capacityML,area:f.areaCM2},invalid=[];
 for(const key of ['capacity','area'])if(typeof raw[key]!=='string'||!/^\+?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw[key].trim())||!Number.isFinite(Number(raw[key]))||Number(raw[key])<=0)invalid.push(key);
 for(const [key,choices]of Object.entries(circularChoices))if(!choices.includes(raw[key]))invalid.push(key);
 if(invalid.length)return{valid:false,invalid,message:'请填有效的正十进制数，并完成尺寸、公式、表面、单位和假设选择。'};
 const parts={capacity:Math.abs(Number(raw.capacity)-expected.capacity)<=.001+1e-10,area:Math.abs(Number(raw.area)-expected.area)<=.001+1e-10,dimensions:raw.dimensions==='inner',method:raw.method==='difference',areaBasis:raw.areaBasis===(openTop?'lateral-small':'lateral-both'),volumeUnit:raw.volumeUnit==='mL',areaUnit:raw.areaUnit==='cm2',assumption:raw.assumption==='thin-wall'};
 return{valid:true,parts,passed:Object.values(parts).every(Boolean),expected};
}
const compositeFields=Object.freeze({capacity:'组合容量（mL）',area:'外露几何面积（cm²）',structure:'储仓的组成',radius:'两个部件的接合尺寸',volumeMethod:'体积叠加的依据',dimensions:'容量采用的尺寸',volumeUnit:'容量单位',areaUnit:'面积单位',assumption:'面积估计的假设'});
const compositeSurfaces=Object.freeze({body:'A 柱侧面',roof:'B 锥侧面',bottom:'C 柱下底',joint:'D 内部接合圆'});
const compositeChoices=Object.freeze({structure:['cylinder-cone','cylinder','cylinder-sphere'],radius:['shared','independent'],volumeMethod:['nonoverlap','total-cylinder','difference'],dimensions:['inner','outer'],volumeUnit:['mL','cm2'],areaUnit:['cm2','cm3'],assumption:['thin-wall','exact']});
function checkComposite(params,raw={}){
 const s=compute('compositeSilo',params),f=s.composite,expected={capacity:f.capacityML,area:f.areaCM2},invalid=[];
 for(const key of ['capacity','area'])if(typeof raw[key]!=='string'||!/^\+?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw[key].trim())||!Number.isFinite(Number(raw[key]))||Number(raw[key])<=0)invalid.push(key);
 for(const [key,choices]of Object.entries(compositeChoices))if(!choices.includes(raw[key]))invalid.push(key);
 for(const key of Object.keys(compositeSurfaces))if(typeof raw[key]!=='boolean')invalid.push(key);
 if(invalid.length)return{valid:false,invalid,message:'请填有效正十进制数并完成结构、尺寸、依据、单位和假设选择；外露面可多选。'};
 const parts={capacity:Math.abs(Number(raw.capacity)-expected.capacity)<=.001+1e-10,area:Math.abs(Number(raw.area)-expected.area)<=.001+1e-10,structure:raw.structure==='cylinder-cone',radius:raw.radius==='shared',volumeMethod:raw.volumeMethod==='nonoverlap',dimensions:raw.dimensions==='inner',volumeUnit:raw.volumeUnit==='mL',areaUnit:raw.areaUnit==='cm2',assumption:raw.assumption==='thin-wall',body:raw.body,roof:raw.roof,bottom:raw.bottom,joint:!raw.joint};
 return{valid:true,parts,passed:Object.values(parts).every(Boolean),expected};
}
return Object.freeze({definitions,normalize,compute,bounds,frustumFields,checkFrustum,circularFields,checkCircular,compositeFields,compositeSurfaces,checkComposite});
});
