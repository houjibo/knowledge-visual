const assert=require('node:assert/strict');
const M=require('../math/high/assets/oblique-construction-model');
const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);
const area=points=>Math.abs(points.reduce((sum,p,i)=>{const q=points[(i+1)%points.length];return sum+p[0]*q[1]-q[0]*p[1];},0))/2;
let configurations=0,submissions=0;
for(const kind of ['rectangle','box'])for(const a of [1,2.5,4])for(const b of [1,2.5,4])for(const c of kind==='box'?[1,2.5,4]:[2])for(const theta of [45,135]){
  configurations++;const rawScenario={kind,a,b,c},before=JSON.stringify(rawScenario),expected=M.points(rawScenario),sign=theta===45?1:-1,root2=Math.SQRT2;
  let state=M.start(rawScenario,theta);assert.equal(JSON.stringify(rawScenario),before);assert.equal(state.accepted.length,1);assert.equal(M.edges(state).length,0);
  const negative=M.inspect(state,{dx:'-1',dy:'0',dz:'0'});assert.equal(negative.valid,true);assert.equal(negative.passed,false);near(negative.point[0],-1);near(negative.point[1],0);
  for(const point of expected.slice(1)){
    const old=JSON.stringify(state),wrong=M.submit(state,{dx:'-1',dy:'0',dz:'0'});assert.equal(wrong.state,state);assert.equal(wrong.result.passed,false);assert.equal(JSON.stringify(state),old);
    const lengths=point.draw.slice();if(point.name==='B')lengths[0]+=.0007;
    const raw=Object.fromEntries(['dx','dy','dz'].map((key,i)=>[key,' '+lengths[i]+' ']));const result=M.submit(state,raw);assert.equal(result.result.passed,true);assert.equal(JSON.stringify(state),old);state=result.state;submissions++;
    const actual=state.accepted.at(-1);assert.deepEqual(actual.raw,['dx','dy','dz'].map(key=>raw[key]));near(actual.point[0],lengths[0]+sign*lengths[1]/root2);near(actual.point[1],lengths[2]+lengths[1]/root2);
    if(!state.complete)assert.ok(M.edges(state).every(edge=>!edge.hidden));
    for(const edge of M.edges(state)){assert.ok(edge.a<state.accepted.length&&edge.b<state.accepted.length);}
  }
  assert.equal(state.complete,true);assert.equal(state.accepted.length,kind==='box'?8:4);assert.equal(M.edges(state).length,kind==='box'?12:4);
  assert.deepEqual(M.edges(state).filter(edge=>edge.hidden).map(edge=>edge.key).sort(),kind==='box'?(theta===45?['AD','CD','DD1']:['BC','CC1','CD']):[]);
  assert.equal(M.submit(state,{dx:'0',dy:'0',dz:'0'}).state,state);
  const refs=M.reference(rawScenario,theta),other=M.reference(rawScenario,theta===45?135:45);assert.equal(state.accepted.length,kind==='box'?8:4);
  for(let i=0;i<refs.length;i++){near(refs[i].point[0],refs[i].source[0]+sign*refs[i].source[1]/(2*root2));near(refs[i].point[1],refs[i].source[2]+refs[i].source[1]/(2*root2));near(refs[i].point[0]+other[i].point[0],2*refs[i].source[0]);near(refs[i].point[1],other[i].point[1]);}
  near(area(refs.slice(0,4).map(p=>p.point)),a*b*root2/4);
  for(const extra of [[],[[0,0]],[[8+8*sign/root2,8+8/root2]],negative.point?[negative.point]:[]]){
    const layout=M.layout(rawScenario,theta,extra),all={left:refs.map(p=>p.source.slice(0,2)).concat([[a+.6,0],[0,b+.6]]),right:refs.map(p=>p.point).concat(extra,[M.compose([a+.6,0,0],theta),M.compose([0,(b+.6)/2,0],theta)],kind==='box'?[M.compose([0,0,c+.6],theta)]:[])};
    assert.ok(Number.isFinite(layout.scale)&&layout.scale>0);
    for(const frame of ['left','right'])for(const p of all[frame]){const x=layout[frame].x+p[0]*layout.scale,y=layout[frame].y-p[1]*layout.scale;assert.ok(x>=54.999&&x<=545.001&&y>=54.999&&y<=365.001);}
    const x=M.compose([1,0,0],theta),y=M.compose([0,.5,0],theta),z=M.compose([0,0,1],theta);near(Math.hypot(...x),1);near(Math.hypot(...y),.5);near(Math.hypot(...z),1);near((x[0]*y[0]+x[1]*y[1])/.5,sign/root2);near(x[0]*z[0]+x[1]*z[1],0);
  }
}
for(const angle of ['45','135','90'])for(const yScale of ['0.5','1','0.25'])for(const xzScale of ['1','0.5']){const result=M.rules({angle,yScale,xzScale});assert.equal(result.valid,true);assert.equal(result.passed,angle!=='90'&&yScale==='0.5'&&xzScale==='1');}
for(const key of ['angle','yScale','xzScale'])assert.equal(M.rules({angle:'45',yScale:'0.5',xzScale:'1',[key]:''}).passed,false);
for(const value of ['0','-0',' 0 ','-.5','+1.25','-8','8','.0'])assert.equal(typeof M.signed(value),'number');
for(const value of ['', ' ', '1e0','NaN','Infinity','8.001','-8.001','2abc','0'.repeat(33),0,null])assert.equal(M.signed(value),null);
let state=M.start({},45);for(const key of ['dx','dy','dz']){const raw={dx:'4',dy:'0',dz:'0',[key]:''},result=M.submit(state,raw);assert.equal(result.state,state);assert.equal(result.result.valid,false);assert.ok(result.result.invalid.includes(key));}
const d45=M.diagonal({},45),d135=M.diagonal({},135);near(d45.original,5);near(d45.projected,Math.sqrt(18.25+6*Math.SQRT2));near(d135.projected,Math.sqrt(18.25-6*Math.SQRT2));assert.ok(Math.abs(d45.projected-5)>.1);assert.ok(Math.abs(d135.projected-5)>1);
for(const key of ['a','b','c'])for(const value of [0,4.1,NaN,Infinity])assert.throws(()=>M.scenario({[key]:value}),RangeError);
assert.throws(()=>M.scenario({kind:'sphere'}),RangeError);assert.throws(()=>M.start({},90),RangeError);assert.throws(()=>M.compose([0,Infinity,0],45),RangeError);assert.throws(()=>M.layout({},45,[[0,NaN]]),RangeError);
console.log(`Oblique construction: ${configurations} configurations and ${submissions} actual submissions; independent radicals/axis lengths/area, mirrored views/hidden edges, state immutability, zero/signed/error inputs, reference and common-scale bounds passed.`);
