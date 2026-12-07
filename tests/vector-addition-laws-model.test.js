const assert=require('node:assert/strict');const M=require('../math/high/assets/vector-addition-laws-model');
const base={task:'commutative',origin:'zero',ax:2,ay:1,bx:-1,by:2,cx:1,cy:-2};
const vectors=[];for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++)vectors.push([x,y]);
let counts={commutative:0,associative:0,subtractOrder:0,subtractGrouping:0};
function test(raw){
 const s=M.snapshot(raw);assert.equal(s.ok,true);const {ax,ay,bx,by,cx,cy}=raw,o=raw.origin==='zero'?[0,0]:[1.5,-.5];
 // Independent coordinate expansions; do not derive expectations from the product paths or answers.
 const expected={commutative:[[ax+bx,ay+by],[bx+ax,by+ay]],associative:[[(ax+bx)+cx,(ay+by)+cy],[ax+(bx+cx),ay+(by+cy)]],subtractOrder:[[ax-bx,ay-by],[bx-ax,by-ay]],subtractGrouping:[[(ax-bx)-cx,(ay-by)-cy],[ax-(bx-cx),ay-(by-cy)]]}[raw.task];
 const waypoints={commutative:[[[o[0]+ax,o[1]+ay]],[[o[0]+bx,o[1]+by]]],associative:[[[o[0]+ax+bx,o[1]+ay+by]],[[o[0]+ax,o[1]+ay]]],subtractOrder:[[[o[0]+ax,o[1]+ay]],[[o[0]+bx,o[1]+by]]],subtractGrouping:[[[o[0]+ax-bx,o[1]+ay-by]],[[o[0]+ax,o[1]+ay]]]}[raw.task];
 for(const [i,side]of ['left','right'].entries()){
  const path=s[side],p=path[0].a;assert.deepEqual([p.x,p.y],o);assert.deepEqual([path[0].b.x,path[0].b.y],waypoints[i][0]);
  assert.deepEqual([path[1].a.x,path[1].a.y],waypoints[i][0]);assert.deepEqual([path.at(-1).b.x,path.at(-1).b.y],[o[0]+expected[i][0],o[1]+expected[i][1]]);
  assert.deepEqual([s[i?'r':'l'].x,s[i?'r':'l'].y],expected[i]);
  for(const seg of path){assert.equal(seg.b.x-seg.a.x,seg.v.x);assert.equal(seg.b.y-seg.a.y,seg.v.y);assert.equal(seg.zero,seg.v.x===0&&seg.v.y===0);}
 }
 const endpointPoints=[o,[0,0],...waypoints.flat(),...expected.map(e=>[o[0]+e[0],o[1]+e[1]])];
 if(raw.task==='associative'||raw.task==='subtractGrouping'){const signs=raw.task==='associative'?1:-1;endpointPoints.push([o[0]+ax,o[1]+ay],[o[0]+ax+signs*bx,o[1]+ay+signs*by]);}
 const xs=endpointPoints.map(p=>p[0]),ys=endpointPoints.map(p=>p[1]),minX=Math.min(...xs)-1,maxX=Math.max(...xs)+1,minY=Math.min(...ys)-1,maxY=Math.max(...ys)+1;
 assert.deepEqual([s.bounds.minX,s.bounds.maxX,s.bounds.minY,s.bounds.maxY],[minX,maxX,minY,maxY]);assert.equal(s.bounds.scale,Math.min(280/(maxX-minX),220/(maxY-minY)));
 const equality=raw.task==='subtractOrder'?ax===bx&&ay===by:raw.task==='subtractGrouping'?cx===0&&cy===0:true;assert.equal(s.equal,equality);assert.equal(s.task.law,['commutative','associative'].includes(raw.task));
 if(raw.task==='associative'){const points=[[o[0],o[1]],[o[0]+ax,o[1]+ay],[o[0]+ax+bx,o[1]+ay+by],[o[0]+ax+bx+cx,o[1]+ay+by+cy]];s.skeleton.forEach((seg,i)=>{assert.deepEqual([seg.a.x,seg.a.y],points[i]);assert.deepEqual([seg.b.x,seg.b.y],points[i+1]);});}
 // Both diagrams use this one union fit, with equal horizontal/vertical unit.
 const b=s.bounds;assert.ok(Number.isFinite(b.scale)&&b.scale>0);for(const p of [...s.left,...s.right,...s.skeleton].flatMap(seg=>[seg.a,seg.b])){const x=180+(p.x-b.center.x)*b.scale,y=150-(p.y-b.center.y)*b.scale;assert.ok(x>=40&&x<=320&&y>=40&&y<=260);}
 counts[raw.task]++;
}
for(const origin of ['zero','shift'])for(const [ax,ay]of vectors)for(const [bx,by]of vectors){for(const task of ['commutative','subtractOrder'])test({...base,origin,task,ax,ay,bx,by});for(const [cx,cy]of vectors)for(const task of ['associative','subtractGrouping'])test({task,origin,ax,ay,bx,by,cx,cy});}
for(const field of ['ax','ay','bx','by','cx','cy'])for(const value of ['', ' ',null,undefined,NaN,Infinity,true,{},[],3.1,-4,4,'abc']){const input={...base,[field]:value},before=structuredClone(input);assert.equal(M.snapshot(input).ok,false);assert.deepEqual(input,before);}
for(const v of ['__proto__','constructor','bogus','',null]){assert.equal(M.snapshot({...base,task:v}).ok,false);assert.equal(M.snapshot({...base,origin:v}).ok,false);}
assert.equal(M.snapshot({...base,ax:'0'}).a.x,0);
for(const task of Object.keys(M.tasks))for(const special of [false,true]){
 const raw={...base,task,...(special?{bx:2,by:1,cx:0,cy:0}:{})},scene=M.snapshot(raw),before=structuredClone(scene),answers={lx:scene.l.x,ly:scene.l.y,rx:scene.r.x,ry:scene.r.y,equal:scene.equal?'yes':'no',law:scene.task.law?'yes':'no',reason:scene.task.reason};
 assert.equal(M.grade(scene,answers).ok,true);
 for(const field of ['lx','ly','rx','ry'])for(const value of ['', ' ',null,undefined,NaN,Infinity,{},true,Number(answers[field])+1])assert.equal(M.grade(scene,{...answers,[field]:value}).ok,false);
 for(const field of ['equal','law'])for(const value of ['',null,'maybe',answers[field]==='yes'?'no':'yes'])assert.equal(M.grade(scene,{...answers,[field]:value}).ok,false);
 for(const reason of [...Object.keys(M.reasons),'',null,'__proto__'])if(reason!==answers.reason)assert.equal(M.grade(scene,{...answers,reason}).ok,false);
 assert.deepEqual(scene,before);assert.equal(M.grade({ok:false},answers).ok,false);
}
console.log('Vector addition laws independent product-model paths/expansions/zero/scale counts:',counts,'; invalid windows, active answers, special equalities and no-mutation checks passed.');
