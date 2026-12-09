(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./spatial-diagram.js'));
  else root.KVPlanePerpendicularCriterionView=factory(root.KVSpatialDiagram);
})(typeof globalThis!=='undefined'?globalThis:this,function(D){
  'use strict';
  if(!D||typeof D.draw!=='function')return null;
  function camera(scene,view){
    const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0),norm=p=>Math.hypot(...p),active=[scene.alpha,scene.beta].filter(Boolean),points=Object.values(scene.points);
    const center=f=>f.patch[0].map((_,i)=>f.patch.reduce((sum,p)=>sum+p[i],0)/f.patch.length);
    let best=null;
    for(const yaw of (view==='first'?[25,65,115,155]:[205,245,295,335]))for(const elevation of [20,35,50]){
      const y=yaw*Math.PI/180,e=elevation*Math.PI/180,n=[Math.cos(e)*Math.cos(y),Math.cos(e)*Math.sin(y),Math.sin(e)],u=[-Math.sin(y),Math.cos(y),0],v=[-Math.sin(e)*Math.cos(y),-Math.sin(e)*Math.sin(y),Math.cos(e)];
      const project=p=>[dot(u,p),dot(v,p)],projected=points.map(project),span=Math.max(1,Math.max(...projected.map(p=>p[0]))-Math.min(...projected.map(p=>p[0])));
      const facing=active.length?Math.min(...active.map(f=>Math.abs(dot(f.math.n,n))/norm(f.math.n))):1;
      let separation=1;for(let i=0;i<points.length;i++)for(let j=0;j<i;j++)if(norm(points[i].map((x,k)=>x-points[j][k]))>0)separation=Math.min(separation,Math.hypot(projected[i][0]-projected[j][0],projected[i][1]-projected[j][1])/span);
      let gap=0;if(scene.relation==='parallel'){const a=project(center(scene.alpha)),b=project(center(scene.beta));gap=Math.hypot(a[0]-b[0],a[1]-b[1])/span;}
      const score=Math.min(.65,facing)+Math.min(.35,gap)+Math.min(.1,separation);
      if(!best||score>best.score)best={score,matrix:[u,v]};
    }
    return best.matrix;
  }
  function draw(svg,scene,view,observation){
    if(!scene)return;
    const points={...scene.points};if(scene.O)points.O=scene.O;
    const projection=camera(scene,view);
    D.draw(svg,{prefix:'g4',points,planes:[...(scene.alpha?[['alpha',scene.alpha,'#60a5fa','']]:[]),...(scene.beta?[['beta',scene.beta,'#34d399','5 3']]:[])],lines:[['c',scene.c,'#c084fc',4],['a',scene.a,'#fbbf24',5],['m',scene.m,'#22d3ee',3]],view,camera:projection});
    svg.dataset.camera=JSON.stringify(projection);svg.dataset.signature=scene.signature;
    for(const[k,line]of [['a',scene.a],['c',scene.c],['m',scene.m]])if(line){const e=svg.querySelector('#g4-line-'+k);e.dataset.sourceP=line.p.join(',');e.dataset.sourceQ=line.q.join(',');}
    for(const[k,f]of [['alpha',scene.alpha],['beta',scene.beta]])if(f)svg.querySelector('#g4-plane-'+k).dataset.source=JSON.stringify(f.patch);
    const marker=svg.querySelector('circle[data-point="O"]');if(marker){marker.setAttribute('fill','#fb7185');marker.setAttribute('r','4.5');}
    for(const text of svg.querySelectorAll('text'))if(text.textContent==='O')text.setAttribute('fill','#fb7185');
    if(observation){
      const raw=p=>projection.map(row=>row.reduce((sum,v,i)=>sum+v*p[i],0)),A=svg.querySelector('circle[data-point="A"]'),origin=raw(scene.points.A),xy=[+A.getAttribute('cx'),+A.getAttribute('cy')];let scale;
      for(const name of ['B','D','A1']){const diff=raw(scene.points[name])[0]-origin[0];if(Math.abs(diff)>1e-8){scale=(+svg.querySelector('circle[data-point="'+name+'"]').getAttribute('cx')-xy[0])/diff;break;}}
      const project=p=>{const q=raw(p);return[xy[0]+scale*(q[0]-origin[0]),xy[1]-scale*(q[1]-origin[1])];};
      const length=.35*Math.min(scene.config.l,scene.config.w,scene.config.h),O=observation.anchor;
      svg.querySelector('defs').append(el('marker',{id:'g4-ray-arrow',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:4,markerHeight:4,orient:'auto'},el('path',{d:'M0 0L10 5L0 10Z',fill:'#f8fafc'})));
      for(const[name,d]of [['a',observation.first],['m',observation.second]]){
        const q=O.map((v,i)=>v+length*d[i]),p0=project(O),p1=project(q);
        svg.append(el('line',{id:'g4-ray-'+name,x1:p0[0],y1:p0[1],x2:p1[0],y2:p1[1],stroke:'#f8fafc','stroke-width':2.5,'marker-end':'url(#g4-ray-arrow)','data-ray':name,'data-source-p':O.join(','),'data-source-q':q.join(',')}));
      }
      const theta=observation.angle*Math.PI/180,cos=Math.cos(theta),sin=Math.sin(theta),normal=observation.second.map((v,i)=>(v-cos*observation.first[i])/sin),radius=length*.5;
      const samples=Array.from({length:25},(_,j)=>O.map((v,i)=>v+radius*(Math.cos(theta*j/24)*observation.first[i]+Math.sin(theta*j/24)*normal[i])));
      svg.append(el('polyline',{id:'g4-angle-arc',points:samples.map(p=>project(p).join(',')).join(' '),fill:'none',stroke:'#f8fafc','stroke-width':2,'data-source':JSON.stringify(samples),'data-dihedral':String(observation.validFrame)}));
    }
    layoutLabels(svg);
  }
  function el(tag,attributes,child){
    const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const[k,v]of Object.entries(attributes))e.setAttribute(k,v);if(child)e.append(child);return e;
  }
  function drawAngle(svg,observation){
    svg.replaceChildren();svg.removeAttribute('data-angle');svg.removeAttribute('data-dihedral');if(!observation)return;
    const t=observation.angle*Math.PI/180,O=[125,140],radius=100,end=[O[0]+radius*Math.cos(t),O[1]-radius*Math.sin(t)];
    svg.dataset.angle=String(observation.angle);svg.dataset.dihedral=String(observation.validFrame);
    for(const[name,q,color]of [['a',[O[0]+radius,O[1]],'#fbbf24'],['m',end,'#22d3ee']]){
      svg.append(el('line',{id:'g4-inset-'+name,x1:O[0],y1:O[1],x2:q[0],y2:q[1],stroke:color,'stroke-width':3}));
      const dx=q[0]-O[0],dy=q[1]-O[1],size=8;svg.append(el('path',{d:'M'+(q[0]-size*dx/radius-size*.4*dy/radius)+' '+(q[1]-size*dy/radius+size*.4*dx/radius)+'L'+q.join(' ')+'L'+(q[0]-size*dx/radius+size*.4*dy/radius)+' '+(q[1]-size*dy/radius-size*.4*dx/radius),stroke:color,'stroke-width':2,fill:'none'}));
    }
    svg.append(el('polyline',{points:Array.from({length:25},(_,j)=>[O[0]+40*Math.cos(t*j/24),O[1]-40*Math.sin(t*j/24)].join(',')).join(' '),stroke:'#f8fafc','stroke-width':2,fill:'none'}));
  }
  function layoutLabels(svg){
    if(!svg.getBoundingClientRect().width)return;
    const labels=Array.from(svg.querySelectorAll('text')),anchors=new Map();
    for(const e of svg.querySelectorAll('circle[data-point]'))anchors.set(e.dataset.point,[+e.getAttribute('cx'),+e.getAttribute('cy')]);
    for(const key of ['a','c','m']){
      const line=svg.querySelector('#g4-line-'+key);
      if(line)anchors.set(key,[(+line.getAttribute('x1')+(+line.getAttribute('x2')))/2,(+line.getAttribute('y1')+(+line.getAttribute('y2')))/2]);
    }
    for(const [key,name]of [['alpha','α'],['beta','β']]){
      const plane=svg.querySelector('#g4-plane-'+key);
      if(plane){const ps=Array.from(plane.points);anchors.set(name,[ps.reduce((s,p)=>s+p.x,0)/ps.length,ps.reduce((s,p)=>s+p.y,0)/ps.length]);}
    }
    const occupied=[],leaders=[],margin=4;
    const area=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
    const pointBoxes=Array.from(svg.querySelectorAll('circle[data-point]'),e=>{const x=+e.getAttribute('cx'),y=+e.getAttribute('cy');return[x-5,y-5,x+5,y+5];});
    for(const text of labels){
      const anchor=anchors.get(text.textContent);if(!anchor)continue;
      const [ax,ay]=anchor,box=text.getBBox(),offsetX=box.x-(+text.getAttribute('x')),offsetY=box.y-(+text.getAttribute('y')),w=box.width,h=box.height,font=+text.getAttribute('font-size');
      if(!w||!h)continue;
      let best=null;
      function consider(x,y){
        const outer=[x-margin,y-margin,x+w+margin,y+h+margin];
        if(outer[0]<5||outer[1]<5||outer[2]>595||outer[3]>435)return;
        const overlap=occupied.reduce((s,b)=>s+area(outer,b),0),pointOverlap=pointBoxes.reduce((s,b)=>s+area(outer,b),0),distance=(x+w/2-ax)**2+(y+h/2-ay)**2,score=overlap*1e9+pointOverlap*1e4+distance;
        if(!best||score<best.score)best={x,y,outer,overlap,score};
      }
      for(const r of [10,.7*font,1.2*font,1.8*font,2.5*font,3.3*font])for(const [x,y]of [[ax+r,ay-r-h],[ax-r-w,ay-r-h],[ax+r,ay+r],[ax-r-w,ay+r],[ax-w/2,ay-r-h],[ax-w/2,ay+r],[ax+r,ay-h/2],[ax-r-w,ay-h/2]])consider(x,y);
      if(!best||best.overlap>0)for(let y=10;y+h<430;y+=Math.max(12,h+8))for(let x=10;x+w<590;x+=Math.max(12,w+8))consider(x,y);
      if(!best)continue;
      text.setAttribute('x',best.x-offsetX);text.setAttribute('y',best.y-offsetY);occupied.push(best.outer);
      // SVG stores text positions at its own precision; attach to the final glyph box.
      const displayed=text.getBBox(),end=[Math.max(displayed.x,Math.min(ax,displayed.x+displayed.width)),Math.max(displayed.y,Math.min(ay,displayed.y+displayed.height))];
      if(Math.hypot(end[0]-ax,end[1]-ay)>15){
        const line=document.createElementNS('http://www.w3.org/2000/svg','line');
        for(const[k,v]of Object.entries({x1:ax,y1:ay,x2:end[0],y2:end[1],stroke:'#94a3b8','stroke-width':1.2,'stroke-dasharray':'2 3','pointer-events':'none','data-label-leader':text.textContent}))line.setAttribute(k,v);
        leaders.push(line);
      }
    }
    for(const line of leaders)svg.insertBefore(line,labels[0]);
    svg.dataset.labelLayout='measured';
  }
  return Object.freeze({camera,draw,drawAngle});
});
