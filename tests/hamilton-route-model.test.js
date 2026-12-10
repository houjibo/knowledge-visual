const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const model = require('../math/uni/assets/hamilton-route-model');
const freeze = value => { if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); } return value; };
function permutations(ids) {
  const out = [[]];
  function visit(prefix, left) { for (let i=0;i<left.length;i++) { const next=[...prefix,left[i]];out.push(next);visit(next,left.filter((_,j)=>j!==i)); } }
  visit([], ids);return out;
}
let graphs=0, orders=0, prefixes=0, transitions=0, cycles=0;
for (let n=1;n<=5;n++) {
  const nodes = Array.from({length:n},(_,id)=>({id})), pairs=[];
  for (let a=0;a<n;a++)for(let b=a+1;b<n;b++)pairs.push([a,b]);
  const paths=permutations(nodes.map(node=>node.id));
  for(let mask=0;mask<2**pairs.length;mask++) {
    const edges=pairs.filter((_,i)=>mask&(1<<i)).map(([a,b])=>({a,b}));
    const adjacent=(a,b)=>edges.some(e=>e.a===a&&e.b===b||e.a===b&&e.b===a);
    const base=model.create(nodes,edges);assert.equal(base.valid,true);graphs++;
    for(const path of paths) {
      const expected=path.slice(1).every((id,i)=>adjacent(path[i],id));
      const expectedCycle=expected&&n>=3&&path.length===n&&adjacent(path[0],path.at(-1));
      const state={graphKey:base.state.graphKey,path:[...path]};
      const actual=model.analyze(nodes,edges,state);orders++;
      assert.equal(actual.valid,expected);
      if(!expected){assert.equal(actual.code,'non-edge');assert.equal(actual.isHamiltonCycle,false);continue;}
      prefixes++;assert.equal(actual.visitedCount,path.length);assert.equal(actual.nodeCount,n);
      assert.equal(actual.isHamiltonPath,path.length===n);assert.equal(actual.allVisited,path.length===n);
      assert.equal(actual.isHamiltonCycle,expectedCycle);if(expectedCycle)cycles++;
      assert.deepEqual(actual.pathEdges,path.slice(1).map((id,i)=>[path[i],id]));
      assert.deepEqual(actual.closingEdge,expectedCycle?[path.at(-1),path[0]]:null);
      assert.deepEqual(actual.displayRoute,expectedCycle?[...path,path[0]]:path);
      for(let id=0;id<n;id++) {
        const shouldAppend=!path.includes(id)&&(!path.length||adjacent(path.at(-1),id));
        const before=JSON.stringify(state),added=model.append(nodes,edges,state,id);transitions++;
        assert.equal(added.valid,shouldAppend);assert.equal(JSON.stringify(state),before);
        if(shouldAppend){assert.deepEqual(added.state.path,[...path,id]);assert.deepEqual(model.undo(nodes,edges,added.state).state.path,path);}
      }
      if(path.length)assert.deepEqual(model.undo(nodes,edges,state).state.path,path.slice(0,-1));
      else assert.equal(model.undo(nodes,edges,state).code,'empty-route');
    }
  }
}
const empty=model.create([],[]);assert.equal(empty.valid,true);const nothing=model.analyze([],[],empty.state);assert.equal(nothing.valid,true);assert.equal(nothing.allVisited,false);assert.equal(nothing.isHamiltonPath,false);assert.equal(nothing.isHamiltonCycle,false);
const nodes=freeze([{id:20,x:1},{id:2,x:9},{id:7,x:20}]),edges=freeze([{a:20,b:2,w:NaN},{a:7,b:20,w:Infinity},{a:2,b:7,w:'ignored'}]);
const base=model.create(nodes,edges);assert.equal(base.valid,true);const state=freeze({graphKey:base.state.graphKey,path:[20,2,7]});
const result=model.analyze(nodes,edges,state);assert.equal(result.isHamiltonCycle,true);assert.deepEqual(result.ids,[2,7,20]);
assert.deepEqual(result.closingEdge,[7,20]);assert.deepEqual(result.displayRoute,[20,2,7,20]);
assert.equal(model.analyze([...nodes].reverse(),edges.map(({a,b})=>({a:b,b:a})).reverse(),state).isHamiltonCycle,true);
assert.equal(model.analyze(nodes.map(n=>({...n,x:999})),edges,state).isHamiltonCycle,true);
assert.equal(model.analyze(nodes,edges.slice(1),state).code,'stale-graph');
assert.equal(model.analyze(nodes,edges,{...state,path:[20,2,7,20],isHamiltonCycle:true}).code,'repeated-vertex');
assert.equal(model.analyze(nodes,edges,{...state,path:[20,99]}).code,'unknown-vertex');
assert.equal(model.analyze(nodes,edges,{...state,path:new Array(1)}).code,'unknown-vertex');
for(const value of [undefined,null,[],{path:[]}])assert.equal(model.analyze(nodes,edges,value).valid,false);
for(const [ns,es]of [[new Array(1),[]],[[{id:0}],new Array(1)],[[{id:0},{id:0}],[]],[[{id:-1}],[]],[[{id:0}],[{a:0,b:0}]],[[{id:0},{id:1}],[{a:0,b:1},{a:1,b:0}]],[[{id:0}],[{a:0,b:2}]],[[{id:0.5}],[]]])assert.equal(model.create(ns,es).valid,false);
const original=JSON.stringify(base);result.path[0]=99;result.pathEdges[0][0]=99;result.closingEdge[0]=99;result.displayRoute[0]=99;assert.equal(JSON.stringify(base),original);assert.equal(model.analyze(nodes,edges,state).isHamiltonCycle,true);assert.deepEqual(state.path,[20,2,7]);
const sandbox={};vm.runInNewContext(fs.readFileSync(require.resolve('../math/uni/assets/hamilton-route-model'),'utf8'),sandbox);assert.equal(sandbox.HamiltonRouteModel.create([],[]).code,'missing-validator');
console.log(`Hamilton route: ${graphs} nonempty simple graphs, ${orders} independent ordered subsets, ${prefixes} valid prefixes, ${transitions} independently checked append transitions, ${cycles} oriented/rotated full cycles; real edges/closing edge, no empty or 1/2-node cycle, stale/sparse/malformed/noncontiguous/ignored-weight/immutable/output-isolation/missing-validator boundaries passed. Given-order verification only, not general Hamilton existence or NP/attainment proof.`);
