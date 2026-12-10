'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {inspect, solve, verifyTrail} = require('../math/uni/assets/euler-trail-model');
const vertices = n => Array.from({length:n}, (_,id)=>({id}));
const complete = n => {
  const edges=[];
  for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)edges.push({a,b});
  return edges;
};
const freeze = value => {
  if(value && typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}
  return value;
};
let backtrackingStates=0;
// Independent bounded edge-trail enumeration: try every possible start and
// branch on each remaining incident edge, without using parity/connectivity.
function bruteForce(nodes,edges){
  if(!nodes.length)return null;
  const done=(1<<edges.length)-1;
  function visit(vertex,mask,path){
    backtrackingStates++;
    if(mask===done)return path;
    for(let index=0;index<edges.length;index++){
      if(mask&(1<<index))continue;
      const {a,b}=edges[index];
      const other=a===vertex?b:b===vertex?a:null;
      if(other===null)continue;
      const route=visit(other,mask|(1<<index),[...path,other]);
      if(route)return route;
    }
    return null;
  }
  for(const {id}of nodes){const route=visit(id,0,[id]);if(route)return route;}
  return null;
}
// Check returned transitions directly against a copy of the original edge list.
// Neither the solver nor its own route verifier supplies these expectations.
function checkEdges(nodes,edges,path,edgeIds){
  assert.equal(path.length,edges.length+1);
  assert(path.every(id=>nodes.some(n=>n.id===id)));
  const remaining=edges.map((edge,id)=>({...edge,id}));
  for(let index=1;index<path.length;index++){
    const a=path[index-1],b=path[index];
    const found=remaining.findIndex(e=>(e.a===a&&e.b===b)||(e.a===b&&e.b===a));
    assert(found>=0,`Unknown or repeated edge ${a}-${b}`);
    assert.equal(edgeIds[index-1],remaining[found].id);
    remaining.splice(found,1);
  }
  assert.equal(remaining.length,0);
}
let graphs=0,existent=0;
for(let n=1;n<=5;n++){
  const all=complete(n),nodes=freeze(vertices(n));
  for(let mask=0;mask<2**all.length;mask++){
    const edges=freeze(all.filter((_,index)=>mask&(1<<index)).map(e=>({...e})));
    const expected=bruteForce(nodes,edges),actual=solve(nodes,edges),facts=inspect(nodes,edges);
    assert.equal(actual.valid,true);assert.equal(facts.exists,expected!==null);assert.equal(actual.exists,expected!==null);
    if(expected){
      existent++;
      checkEdges(nodes,edges,actual.vertices,actual.edgeIds);
      assert.equal(verifyTrail(nodes,edges,expected).valid,true);
      assert.equal(verifyTrail(nodes,edges,[...actual.vertices].reverse()).valid,true);
      assert.equal(actual.kind,edges.length===0?'trivial':actual.vertices[0]===actual.vertices.at(-1)?'circuit':'open-trail');
    }else{assert.deepEqual(actual.vertices,[]);assert.deepEqual(actual.edgeIds,[]);}
    // A different input order and orientation must preserve existence, while
    // the actual route may legitimately differ.
    const reorderedNodes=freeze([...nodes].reverse().map(e=>({...e})));
    const reversed=freeze([...edges].reverse().map(({a,b},i)=>({a:b,b:a,w:i%2?-Infinity:'ignored'})));
    const alternate=solve(reorderedNodes,reversed);assert.equal(alternate.exists,expected!==null);
    if(alternate.exists)checkEdges(reorderedNodes,reversed,alternate.vertices,alternate.edgeIds);
    graphs++;
  }
}
const triangles=freeze([[0,1],[1,2],[2,0],[3,4],[4,5],[5,3]].map(([a,b])=>({a,b})));
const separated=solve(vertices(6),triangles);
assert.equal(separated.exists,false);assert.equal(separated.odd.length,0);
assert.equal(separated.activeComponents.length,2);assert.deepEqual(separated.vertices,[]);
assert.equal(verifyTrail(vertices(6),triangles,[0,1,2,0]).valid,false);

const isolatedFirst=freeze([{a:1,b:2},{a:2,b:3},{a:3,b:1}]);
const withIsolate=solve(vertices(4),isolatedFirst);
assert.equal(withIsolate.exists,true);assert.equal(withIsolate.start,1);
assert.deepEqual(withIsolate.isolated,[0]);assert(!withIsolate.vertices.includes(0));
checkEdges(vertices(4),isolatedFirst,withIsolate.vertices,withIsolate.edgeIds);
assert.equal(inspect([],[]).kind,'no-vertices');assert.equal(solve([],[]).exists,false);
assert.equal(verifyTrail([],[],[]).valid,false);
for(const n of [1,2,5]){
  const result=solve(vertices(n),[]);assert.equal(result.kind,'trivial');assert.deepEqual(result.vertices,[0]);
  assert.equal(verifyTrail(vertices(n),[],[n-1]).valid,true);
}
const noncontiguous=freeze([{id:42},{id:0},{id:9}]),chain=freeze([{a:42,b:0},{a:9,b:0}]);
assert.equal(solve(noncontiguous,chain).kind,'open-trail');
checkEdges(noncontiguous,chain,solve(noncontiguous,chain).vertices,solve(noncontiguous,chain).edgeIds);

const triangle=freeze([{a:0,b:1},{a:1,b:2},{a:2,b:0}]);
for(const [path,reason]of [
 [[0,1,0,2],'repeated-edge'],[[0,1,2],'edge-count'],[[0,1,2,99],'unknown-vertex'],[[0,0,1,2],'non-edge'],
])assert.equal(verifyTrail(vertices(3),triangle,path).reason,reason);
const bad=[
 [null,[]],[[],null],[[null],[]],[[{id:0},{id:0}],[]],[[{id:-1}],[]],[[{id:NaN}],[]],
 [vertices(2),[null]],[vertices(2),[{a:0,b:0}]],[vertices(2),[{a:0,b:2}]],
 [vertices(2),[{a:0,b:1},{a:1,b:0}]],[vertices(2),[{a:'0',b:1}]],
];
for(const args of bad){
  freeze(args);assert.equal(inspect(...args).valid,false);assert.equal(solve(...args).exists,false);
  assert.equal(verifyTrail(...args,[]).valid,false);
}
const original=JSON.stringify(triangle),one=solve(vertices(3),triangle);one.vertices[0]=999;one.edgeIds.length=0;
assert.equal(JSON.stringify(triangle),original);assert.equal(solve(vertices(3),triangle).vertices[0],0);
const sandbox={};vm.runInNewContext(fs.readFileSync(require.resolve('../math/uni/assets/euler-trail-model'),'utf8'),sandbox);
assert.equal(sandbox.EulerTrailModel.inspect(vertices(2),[{a:0,b:1}]).reason,'missing-validator');
console.log(`Euler trail: ${graphs} complete small simple graphs/${existent} existent, ${backtrackingStates} independent edge-backtracking states; both edge orientations/orders, every original edge index exactly once, disconnected all-even triangles, isolated vertex0, noncontiguous IDs, empty/zero-edge conventions, malformed/repeated/partial paths, ignored weights, unavailable validator and caller immutability passed.`);
