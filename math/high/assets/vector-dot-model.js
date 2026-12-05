(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KVVectorDotModel=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const TOL=1e-10;
function snapshot(angleA,angleB,magnitudeA,magnitudeB){
 const raw=[angleA,angleB,magnitudeA,magnitudeB];if(raw.some(x=>typeof x!=='number'||!Number.isFinite(x)))return{ok:false,message:'角度和模须为有限数。'};
 if(magnitudeA<=0||magnitudeB<=0)return{ok:false,message:'本面板只讨论非零向量，零向量没有方向或夹角。'};
 if(angleA<0||angleA>360||angleB<0||angleB>360||magnitudeA<.5||magnitudeA>4||magnitudeB<.5||magnitudeB>4)return{ok:false,message:'本面板角度窗为0°到360°，非零模窗为0.5到4。'};
 const a0=((angleA%360)+360)%360*Math.PI/180,b0=((angleB%360)+360)%360*Math.PI/180;
 const a={x:magnitudeA*Math.cos(a0),y:magnitudeA*Math.sin(a0)},b={x:magnitudeB*Math.cos(b0),y:magnitudeB*Math.sin(b0)};
 const rawDot=a.x*b.x+a.y*b.y,cross=a.x*b.y-a.y*b.x;
 let signedAngle=Math.atan2(cross,rawDot);const angle=Math.abs(signedAngle);
 const kind=angle<TOL?'same':Math.abs(angle-Math.PI)<TOL?'opposite':Math.abs(angle-Math.PI/2)<TOL?'perpendicular':angle<Math.PI/2?'acute':'obtuse';
 const dot=kind==='perpendicular'?0:rawDot;const scalarProjection=dot/magnitudeA;const projection={x:scalarProjection*Math.cos(a0),y:scalarProjection*Math.sin(a0)};
 if(kind==='same')signedAngle=0;
 return{ok:true,a,b,magnitudeA,magnitudeB,dot,angle:angle*180/Math.PI,signedAngle,arcStart:-a0,arcEnd:-a0-signedAngle,anticlockwise:signedAngle>0,kind,scalarProjection,projection};
}
function format(value){if(!Number.isFinite(value))return'未定义';const rounded=Number(value.toFixed(4));return String(Object.is(rounded,-0)?0:rounded);}
const meanings=Object.freeze({same:'同向：夹角0°，点积为正；0°不是锐角。',opposite:'反向：夹角180°，点积为负；180°不是钝角。',perpendicular:'垂直：夹角90°，点积为0。',acute:'锐角：0°<θ<90°，点积为正。',obtuse:'钝角：90°<θ<180°，点积为负。'});
return Object.freeze({snapshot,format,meanings});
});
