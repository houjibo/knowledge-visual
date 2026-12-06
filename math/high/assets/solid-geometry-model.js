(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KVSolidGeometry=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const PI=Math.PI,N=32,LAT=16;
const edge={key:'a',name:'底边长 a',min:.5,max:2,value:1.2},height={key:'h',name:'垂直高 h',min:.5,max:3,value:1.8},radius={key:'r',name:'半径 r',min:.3,max:1.5,value:.8};
const definitions=Object.freeze({
 prism:{name:'正三棱柱',params:[edge,{...height,value:1.6}],areaFormula:'S = 2×(√3/4)a² + 3ah',volumeFormula:'V = (√3/4)a²h'},
 squareFrustum:{name:'正四棱台',params:[{key:'B',name:'下底边长 B',min:.5,max:2,value:2},{key:'q',name:'上/下底边比 q=b/B',min:.1,max:.9,value:.5},{...height,value:3}],areaFormula:'S = B²+b²+2(B+b)s；s²=h²+(B−b)²/4',volumeFormula:'V = h(B²+Bb+b²)/3，b=qB'},
 pyramid:{name:'正四棱锥',params:[edge,height],areaFormula:'S = a² + 2a√(h²+a²/4)',volumeFormula:'V = a²h/3'},
 cylinder:{name:'圆柱',params:[radius,height],areaFormula:'S = 2πr² + 2πrh',volumeFormula:'V = πr²h'},
 cone:{name:'圆锥',params:[{...radius,value:.9},height],areaFormula:'S = πr² + πr√(r²+h²)',volumeFormula:'V = πr²h/3'},
 sphere:{name:'球',params:[{...radius,value:1}],areaFormula:'S = 4πr²',volumeFormula:'V = 4πr³/3'},
});
function normalize(key,raw={}){if(!Object.prototype.hasOwnProperty.call(definitions,key))throw new RangeError('请选择本页支持的图体。');const p={};for(const item of definitions[key].params){const v=raw[item.key]===undefined?item.value:raw[item.key];if(typeof v!=='number'||!Number.isFinite(v)||v<item.min-1e-10||v>item.max+1e-10)throw new RangeError(item.name+'超出本页正参数窗口。');p[item.key]=v;}return p;}
function hull(points){const sorted=points.map(p=>p.slice()).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lower=[],upper=[];for(const p of sorted){while(lower.length>1&&cross(lower.at(-2),lower.at(-1),p)<=1e-12)lower.pop();lower.push(p);}for(const p of sorted.slice().reverse()){while(upper.length>1&&cross(upper.at(-2),upper.at(-1),p)<=1e-12)upper.pop();upper.push(p);}return lower.slice(0,-1).concat(upper.slice(0,-1));}
const polygon=(points,label)=>({kind:'polygon',points,label});const circle=(x,y,r,label)=>({kind:'circle',center:[x,y],r,label});
function bounds(part){let points=[];if(part.kind==='polygon')points=part.points;else if(part.kind==='circle')points=[[part.center[0]-part.r,part.center[1]-part.r],[part.center[0]+part.r,part.center[1]+part.r]];else{points=[part.center];for(const a of [part.start,part.start+part.angle,...Array.from({length:9},(_,i)=>(i-4)*PI/2).filter(a=>a>=part.start&&a<=part.start+part.angle)])points.push([part.center[0]+part.r*Math.cos(a),part.center[1]+part.r*Math.sin(a)]);}return{minX:Math.min(...points.map(p=>p[0])),maxX:Math.max(...points.map(p=>p[0])),minY:Math.min(...points.map(p=>p[1])),maxY:Math.max(...points.map(p=>p[1]))};}
function combinedBounds(parts){const boxes=parts.map(bounds);return{minX:Math.min(...boxes.map(b=>b.minX)),maxX:Math.max(...boxes.map(b=>b.maxX)),minY:Math.min(...boxes.map(b=>b.minY)),maxY:Math.max(...boxes.map(b=>b.maxY))};}
function compute(key,raw={}){
 const p=normalize(key,raw),a=p.a,r=p.r,h=p.h,vertices=[],faces=[];let area,volume,parts=[],slant=null,frustum=null;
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
 for(const [name,x,y,label]of descriptors){const part=(key==='sphere'||(name==='top'&&(key==='cylinder'||key==='cone')))?circle(0,0,r,label):polygon(hull(vertices.map(v=>[v[x],v[y]])),label);if(key==='pyramid'&&name==='top')part.diagonals=vertices.slice(0,4).map(v=>[[0,0],[v[0],v[1]]]);if(key==='squareFrustum'&&name==='top')part.segments=[...vertices.slice(0,4).map((v,i)=>[[v[0],v[1]],[vertices[i+4][0],vertices[i+4][1]]]),...vertices.slice(4).map((v,i)=>[[v[0],v[1]],[vertices[4+(i+1)%4][0],vertices[4+(i+1)%4][1]]])];views[name]={...part,bounds:bounds(part)};}
 return{key,name:definitions[key].name,params:p,vertices,faces,area,volume,slant,...(frustum?{frustum}:{}),views,net:{parts,bounds:parts.length?combinedBounds(parts):null},radius:Math.max(...vertices.map(v=>Math.hypot(...v)))};
}
const frustumFields=Object.freeze({largeHeight:'补全大锥高 H',smallHeight:'截去小锥高 H−h',slant:'侧面梯形高 s',volume:'棱台体积 V',lateral:'四侧面总面积',area:'封闭表面积 S'});
function checkFrustum(params,raw={}){
 const s=compute('squareFrustum',params),f=s.frustum,expected={largeHeight:f.largeHeight,smallHeight:f.smallHeight,slant:s.slant,volume:s.volume,lateral:f.lateral,area:s.area},values={},invalid=[];
 for(const key of Object.keys(frustumFields)){const value=raw[key];if(typeof value!=='string'||!/^\+?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim())||!Number.isFinite(Number(value))||Number(value)<=0)invalid.push(key);else values[key]=Number(value);}
 if(invalid.length||!['difference','prism','average'].includes(raw.method)||!['cubic','square'].includes(raw.unit))return{valid:false,invalid,message:'请填有效的正十进制数，并选择体积推导和单位。'};
 const parts=Object.fromEntries(Object.keys(frustumFields).map(k=>[k,Math.abs(values[k]-expected[k])<=.001+1e-10]));parts.method=raw.method==='difference';parts.unit=raw.unit==='cubic';
 return{valid:true,parts,passed:Object.values(parts).every(Boolean),expected};
}
return Object.freeze({definitions,normalize,compute,bounds,frustumFields,checkFrustum});
});
