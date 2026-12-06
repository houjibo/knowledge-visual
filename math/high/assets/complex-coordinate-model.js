(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KVComplexCoordinates=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
function format(a,b,decimals){
 if(!Number.isFinite(a)||!Number.isFinite(b))return'未定义';
 const round=n=>decimals===undefined?(Object.is(n,-0)?0:n):(Number(n.toFixed(decimals))||0);
 const real=round(a),imaginary=round(b),show=n=>decimals===undefined?String(n):n.toFixed(decimals);
 return show(real)+(imaginary<0?'−':'+')+show(Math.abs(imaginary))+'i';
}
function niceStep(minimum){const power=10**Math.floor(Math.log10(minimum));for(const n of [1,2,5,10])if(n*power>=minimum-1e-12)return Math.max(1,n*power);return 1;}
function view(mode,z1,z2,factor=1){
 if(!['plane','ops','rotate'].includes(mode))throw new RangeError('未知复数模式');
 if(![z1.a,z1.b,z2.a,z2.b,factor].every(Number.isFinite)||[z1.a,z1.b,z2.a,z2.b].some(n=>Math.abs(n)>5)||factor<.5||factor>3)throw new RangeError('坐标限[-5,5]，正缩放倍数限0.5到3。');
 let maxX=Math.abs(z1.a),maxY=Math.abs(z1.b);
 if(mode==='ops'){maxX=Math.max(maxX,Math.abs(z2.a),Math.abs(z1.a+z2.a));maxY=Math.max(maxY,Math.abs(z2.b),Math.abs(z1.b+z2.b));}
 if(mode==='rotate')maxX=maxY=Math.hypot(z1.a,z1.b)*Math.max(1,factor);
 const scale=Math.min(50,maxX===0?50:310/maxX,maxY===0?50:210/maxY);
 return{scale,gridStep:niceStep(30/scale),maxX,maxY};
}
return Object.freeze({format,view});
});
