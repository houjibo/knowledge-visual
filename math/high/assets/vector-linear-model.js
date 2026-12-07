(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KVVectorLinear=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],scale=(a,k)=>a.map(x=>Object.is(x*k,-0)?0:x*k),modes=['add','sub','para','scale'];
function numeric(v){if(typeof v!=='number'&&(typeof v!=='string'||!/^[-+]?\d+(?:\.\d+)?$/.test(v.trim())))return null;const n=Number(v);return Number.isFinite(n)?n:null;}
function polar(degrees,length){const cardinal={0:[1,0],90:[0,1],180:[-1,0],270:[0,-1]},a=degrees%360;return scale(cardinal[a]||[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)],length);}
function snapshot(raw){
 if(!raw||typeof raw!=='object')return null;const angleA=numeric(raw.angleA),angleB=numeric(raw.angleB),tick=numeric(raw.tick),p=numeric(raw.progress===undefined?1:raw.progress),mode=raw.mode;
 if(!modes.includes(mode)||![angleA,angleB,tick].every(Number.isInteger)||angleA<0||angleA>360||angleB<0||angleB>360||tick< -30||tick>30||p===null||p<0||p>1)return null;
 const a=polar(angleA,Math.sqrt(13)),b=polar(angleB,Math.sqrt(10)),k=tick/10,scaled=scale(a,k),minusB=scale(b,-1),result=mode==='scale'?scaled:add(a,mode==='sub'?minusB:b),O=[0,0];
 const segment=(name,start,v,color,kind='path',dashed=false)=>({name,a:start,b:add(start,v),v,color,kind,dashed});
 const originals=[segment('a',O,a,'#185bb1','given',true),...(mode==='scale'?[]:[segment('b',O,b,'#b32b50','given',true)])];
 const path=[];
 if(mode==='scale')path.push(segment(p===1?'λa':'λa（演示阶段）',O,scale(scaled,p),'#7038a6'));
 else if(mode==='para'){
  path.push(segment('a',O,a,'#185bb1'),segment('b',O,b,'#b32b50'));
  if(p>=.5)path.push(segment('平移b',a,b,'#b32b50','edge',true),segment('平移a',b,a,'#185bb1','edge',true));
 }else{
  path.push(segment('a',O,scale(a,Math.min(1,p*2)),'#185bb1'));
  if(p>.5)path.push(segment(mode==='sub'?'−b':'b',a,scale(mode==='sub'?minusB:b,(p-.5)*2),'#b32b50'));
 }
 if(p===1)path.push(segment(mode==='scale'?'λa':mode==='sub'?'a−b':'a+b',O,result,'#207344','result',true));
 const points=[O,a,...(mode==='scale'?[scaled]:[b,minusB,result,a,add(a,b),add(b,a)])];
 const minX=Math.min(...points.map(v=>v[0])),maxX=Math.max(...points.map(v=>v[0])),minY=Math.min(...points.map(v=>v[1])),maxY=Math.max(...points.map(v=>v[1]));
 const fit={cx:(minX+maxX)/2,cy:(minY+maxY)/2,unit:Math.min(320/Math.max(6,maxX-minX),300/Math.max(6,maxY-minY))};
 return{angleA,angleB,tick,k,progress:p,mode,a,b,scaled,result,normA:Math.sqrt(13),normB:Math.sqrt(10),normScaled:Math.abs(k)*Math.sqrt(13),direction:k===0?'zero':k>0?'same':'opposite',segments:[...originals,...path],fit};
}
return Object.freeze({snapshot,polar,add,scale});
});
