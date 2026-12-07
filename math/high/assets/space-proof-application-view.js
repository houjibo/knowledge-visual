(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./space-proof-application-model.js'));
  else root.KVSpaceProofApplicationView=factory(root.KVSpaceProofApplication);
})(typeof globalThis!=='undefined'?globalThis:this,function(M){
  'use strict';if(!M)return null;
  const NS='http://www.w3.org/2000/svg',S=M.SCALE;
  const dot=(p,q)=>p.reduce((s,v,i)=>s+v*q[i],0),sub=(p,q)=>p.map((v,i)=>v-q[i]);
  const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
  const length=p=>Math.sqrt(dot(p,p)),unit=p=>p.map(x=>x/length(p));
  function el(tag,attrs={},text){const node=document.createElementNS(NS,tag);for(const [k,v]of Object.entries(attrs))node.setAttribute(k,String(v));if(text!==undefined)node.textContent=text;return node;}
  function draw(svg,scene,raw,view='first',markFoot=false){
    const attempt=M.preview(scene,raw),points={...attempt.points};
    if(markFoot&&attempt.targetPerpendicular&&scene.actual.foot)points.Q=scene.actual.foot;
    const candidates=view==='second'?[[-7,-4,6],[-5,7,8],[7,-8,5],[4,7,-8]]:[[7,4,6],[5,-7,8],[8,6,-5],[-5,8,7]];
    const n=attempt.planeDefined?attempt.normal:null,d=attempt.target?.d;
    const score=c=>{
      const camera=unit(c),alignment=n?Math.abs(dot(unit(n),camera)):.5;
      const visible=d?Math.sqrt(Math.max(0,1-Math.pow(dot(unit(d),camera),2))):1;
      return Math.min(alignment,visible);
    };
    const camera=candidates.reduce((best,c)=>score(c)>score(best)?c:best,candidates[0]);
    const forward=unit(camera),right=unit(cross([0,0,1],forward)),up=cross(forward,right);
    const projectRaw=p=>[dot(p,right),-dot(p,up)];
    const extent=l=>{
      const p=l.p.map(x=>x/S),q=l.q.map(x=>x/S),d=sub(q,p);
      return [p.map((x,i)=>x-.18*d[i]),q.map((x,i)=>x+.18*d[i])];
    };
    const target=attempt.target,references=attempt.references;
    const all=Object.values(points).concat([target,...references].filter(Boolean).flatMap(extent)).map(projectRaw);
    const width=Math.max(180,Math.floor(svg.getBoundingClientRect().width||300)),height=width<500?350:390;
    const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
    const scale=Math.min((width-64)/Math.max(.1,maxX-minX),(height-68)/Math.max(.1,maxY-minY));
    const project=p=>{const q=projectRaw(p);return [width/2+(q[0]-(minX+maxX)/2)*scale,height/2+(q[1]-(minY+maxY)/2)*scale];};
    svg.replaceChildren();svg.setAttribute('viewBox',`0 0 ${width} ${height}`);svg.setAttribute('data-camera',camera.join(','));
    svg.setAttribute('data-plane-defined',String(attempt.planeDefined));svg.setAttribute('data-view',view);
    const defs=el('defs');
    for(const [id,color]of [['target','#fb7185'],['reference1','#facc15'],['reference2','#38bdf8']]){
      const marker=el('marker',{id:'spa-arrow-'+id,viewBox:'0 0 10 10',refX:5,refY:5,markerWidth:5,markerHeight:5,orient:'auto-start-reverse'});
      marker.append(el('path',{d:'M0 0L10 5L0 10Z',fill:color}));defs.append(marker);
    }
    svg.append(defs);
    if(attempt.planeDefined){
      const patch=scene.patchNames.map(n=>points[n]);
      if(patch.every(Boolean))svg.append(el('polygon',{'data-role':'target-plane',points:patch.map(p=>project(p).join(',')).join(' '),fill:'#2dd4bf','fill-opacity':.15,stroke:'#2dd4bf','stroke-width':1.8}));
    }
    for(const [a,b]of scene.edges){
      if(!points[a]||!points[b]||points[a].every((v,i)=>v===points[b][i]))continue;
      const [x1,y1]=project(points[a]),[x2,y2]=project(points[b]);
      svg.append(el('line',{'data-edge':a+'-'+b,x1,y1,x2,y2,stroke:'#94a3b8','stroke-width':1.25,'stroke-dasharray':'4 4'}));
    }
    for(const [id,line,color]of [['target',target,'#fb7185'],['reference1',references[0],'#facc15'],['reference2',references[1],'#38bdf8']]){
      if(!line)continue;
      const [p,q]=extent(line),[x1,y1]=project(p),[x2,y2]=project(q);
      svg.append(el('line',{'data-role':id,'data-name':line.name,'data-source-p':line.p.join(','),'data-source-q':line.q.join(','),x1,y1,x2,y2,stroke:color,'stroke-width':2.8,'marker-start':`url(#spa-arrow-${id})`,'marker-end':`url(#spa-arrow-${id})`}));
    }
    const groups=new Map();
    for(const [name,p]of Object.entries(points)){const key=p.join(',');if(!groups.has(key))groups.set(key,{p,names:[]});groups.get(key).names.push(name);}
    const occupied=[];
    for(const {p,names}of groups.values()){
      const name=names.join('='),[x,y]=project(p);
      svg.append(el('circle',{cx:x,cy:y,r:3.2,fill:'#f1f5f9','data-points':names.join(','),'data-source':p.join(',')}));
      const label=el('text',{'font-size':14,fill:'#f1f5f9',stroke:'#0f172a','stroke-width':3,'paint-order':'stroke','data-label':name},name);svg.append(label);
      const box=label.getBBox(),w=box.width,h=box.height;
      let best=null;
      for(const [dx,dy]of [[7,-8],[7,h],[-w-7,-8],[-w-7,h],[-w/2,-h-10],[-w/2,h+14],[12,4],[-w-12,4]]){
        const b=[x+dx,y+dy-h,x+dx+w,y+dy+3];
        const overlap=occupied.reduce((sum,q)=>sum+Math.max(0,Math.min(b[2],q[2])-Math.max(b[0],q[0]))*Math.max(0,Math.min(b[3],q[3])-Math.max(b[1],q[1])),0);
        const outside=Math.max(0,5-b[0])+Math.max(0,b[2]-width+5)+Math.max(0,5-b[1])+Math.max(0,b[3]-height+5);
        const penalty=overlap+outside*10000;
        if(!best||penalty<best.penalty)best={dx,dy,b,penalty};
      }
      occupied.push(best.b);label.setAttribute('x',String(x+best.dx));label.setAttribute('y',String(y+best.dy));
    }
    return {width,height,camera:camera.slice(),planeDefined:attempt.planeDefined};
  }
  return Object.freeze({draw});
});
