(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KVSpatialPerpendicular=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],zero=v=>v.every(x=>x===0);
 const valid=l=>!!l&&!zero(l.d);
 const perpendicularLines=(l,m)=>valid(l)&&valid(m)&&dot(l.d,m.d)===0;
 const perpendicularToPlane=(l,f)=>!!l&&!!f&&!zero(l.d)&&!zero(f.n)&&zero(cross(l.d,f.n));
 function lineAngle(l,m){if(!l||!m||zero(l.d)||zero(m.d))return null;return Math.atan2(Math.hypot(...cross(l.d,m.d)),Math.abs(dot(l.d,m.d)))*180/Math.PI;}
 // Exact predicates on the existing bounded half-grid inputs; the derived point may be fractional.
 function uniqueIntersection(l,m){if(!valid(l)||!valid(m))return null;const normal=cross(l.d,m.d),offset=sub(m.a,l.a);if(zero(normal)||dot(offset,normal)!==0)return null;for(const [i,j]of [[0,1],[0,2],[1,2]]){const det=l.d[j]*m.d[i]-l.d[i]*m.d[j];if(det!==0){const t=(-offset[i]*m.d[j]+offset[j]*m.d[i])/det;return l.a.map((v,k)=>v+t*l.d[k]);}}return null;}
 return Object.freeze({perpendicularLines,perpendicularToPlane,lineAngle,uniqueIntersection});
});
