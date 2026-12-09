(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./spatial-diagram.js'));
  else root.KVPlaneParallelCriterionView=factory(root.KVSpatialDiagram);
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
  function draw(svg,scene,view){
    if(!scene)return;
    const points={...scene.points};if(scene.R)points.R=scene.R;
    const projection=camera(scene,view);
    D.draw(svg,{prefix:'g2',points,planes:[...(scene.alpha?[['alpha',scene.alpha,'#60a5fa','']]:[]),...(scene.beta?[['beta',scene.beta,'#34d399','5 3']]:[])],lines:[['c',scene.actualLine,'#c084fc',5],['a',scene.a,'#fbbf24',5],['b',scene.b,'#22d3ee',3]],view:view,camera:projection});
    svg.dataset.camera=JSON.stringify(projection);svg.dataset.signature=scene.signature;
    for(const [k,line]of [['a',scene.a],['b',scene.b],['c',scene.actualLine]])if(line){const el=svg.querySelector('#g2-line-'+k);el.dataset.sourceP=line.p.join(',');el.dataset.sourceQ=line.q.join(',');}
    for(const [k,f]of [['alpha',scene.alpha],['beta',scene.beta]])if(f)svg.querySelector('#g2-plane-'+k).dataset.source=JSON.stringify(f.patch);
    const marker=svg.querySelector('circle[data-point="R"]');if(marker){marker.setAttribute('fill','#fb7185');marker.setAttribute('r','4.5');}
    for(const text of svg.querySelectorAll('text'))if(text.textContent==='R')text.setAttribute('fill','#fb7185');
    layoutLabels(svg);
  }
  function layoutLabels(svg){
    if(!svg.getBoundingClientRect().width)return;
    const labels=Array.from(svg.querySelectorAll('text')),anchors=new Map();
    for(const e of svg.querySelectorAll('circle[data-point]'))anchors.set(e.dataset.point,[+e.getAttribute('cx'),+e.getAttribute('cy')]);
    for(const key of ['a','b','c']){
      const line=svg.querySelector('#g2-line-'+key);
      if(line)anchors.set(key==='c'?'c实':key,[(+line.getAttribute('x1')+(+line.getAttribute('x2')))/2,(+line.getAttribute('y1')+(+line.getAttribute('y2')))/2]);
    }
    for(const [key,name]of [['alpha','α'],['beta','β']]){
      const plane=svg.querySelector('#g2-plane-'+key);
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
  return Object.freeze({camera,draw});
});
