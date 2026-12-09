(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KVSpatialDiagram=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const NS='http://www.w3.org/2000/svg';
 function el(tag,attrs,text){const n=document.createElementNS(NS,tag);for(const [k,v]of Object.entries(attrs||{}))n.setAttribute(k,v);if(text!==undefined)n.textContent=text;return n;}
 function draw(svg,{prefix,points,planes,lines,view,camera}){
  svg.replaceChildren();const actual=svg.getBoundingClientRect().width||600,font=Math.max(14,13*600/Math.max(160,actual));
  const active=lines.filter(([,line])=>line),defs=el('defs');for(const [key,,color]of active){const marker=el('marker',{id:prefix+'-arrow-'+key,viewBox:'0 0 10 10',refX:5,refY:5,markerWidth:5,markerHeight:5,orient:'auto-start-reverse'});marker.append(el('path',{d:'M0 0L10 5L0 10Z',fill:color}));defs.append(marker);}svg.append(defs);
  const projectRaw=p=>camera?camera.map(row=>row.reduce((sum,v,i)=>sum+v*p[i],0)):view==='first'?[p[0]+.5*p[1],p[2]+.5*p[1]]:[-.7*p[0]+.7*p[1],p[2]+.3*(p[0]+p[1])];
  const ends=l=>[l.p.map((v,i)=>v-.4*(l.q[i]-v)),l.q.map((v,i)=>v+.4*(v-l.p[i]))];
  const all=Object.values(points).concat(planes.flatMap(([,f])=>f.patch),active.flatMap(([,l])=>ends(l))).map(projectRaw),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),scale=Math.min(440/Math.max(1,maxX-minX),280/Math.max(1,maxY-minY));
  const project=p=>{const q=projectRaw(p);return[300+(q[0]-(minX+maxX)/2)*scale,220-(q[1]-(minY+maxY)/2)*scale];};
  const segment=(id,p,q,attrs)=>{const [x1,y1]=project(p),[x2,y2]=project(q);svg.append(el('line',{id,x1,y1,x2,y2,...attrs}));};
  const names=['A','B','C','D','A1','B1','C1','D1'];for(const [i,j]of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]])segment('',points[names[i]],points[names[j]],{stroke:'#64748b','stroke-width':1.2,'stroke-dasharray':'3 4'});
  const labels=[];
  for(const [key,f,color,dash]of planes){svg.append(el('polygon',{id:prefix+'-plane-'+key,points:f.patch.map(p=>project(p).join(',')).join(' '),fill:color,'fill-opacity':.11,stroke:color,'stroke-width':2,'stroke-dasharray':dash}));labels.push({p:f.patch[0].map((_,i)=>f.patch.reduce((s,p)=>s+p[i],0)/f.patch.length),name:f.name,color});}
  for(const [key,line,color,width]of active){const [p,q]=ends(line);segment(prefix+'-line-'+key,p,q,{stroke:color,'stroke-width':width,'marker-start':'url(#'+prefix+'-arrow-'+key+')','marker-end':'url(#'+prefix+'-arrow-'+key+')'});labels.push({p:line.p.map((v,i)=>(v+line.q[i])/2),name:line.name,color});}
  for(const [name,p]of Object.entries(points)){const [x,y]=project(p);svg.append(el('circle',{cx:x,cy:y,r:3.5,fill:'#e2e8f0','data-point':name,'data-source':p.join(',')}));labels.push({p,name,color:'#e2e8f0'});}
  const occupied=[];for(const item of labels){const [x,y]=project(item.p),w=item.name.length*font*.65,h=font*1.2;let best=null;for(const [dx,dy]of [[9,-9],[9,h],[-w-9,-9],[-w-9,h],[9,-h-12],[-w/2,h+15]]){const b=[x+dx,y+dy-h,x+dx+w,y+dy+3],score=occupied.reduce((s,q)=>s+Math.max(0,Math.min(q[2],b[2])-Math.max(q[0],b[0]))*Math.max(0,Math.min(q[3],b[3])-Math.max(q[1],b[1])),0)+(b[0]<4||b[2]>596||b[1]<4||b[3]>436?1e6:0);if(!best||score<best.score)best={dx,dy,b,score};}occupied.push(best.b);svg.append(el('text',{x:x+best.dx,y:y+best.dy,fill:item.color,'font-size':font,stroke:'#0f172a','stroke-width':3,'paint-order':'stroke'},item.name));}
 }
 return Object.freeze({draw});
});
