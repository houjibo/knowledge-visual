'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {inspect, create, verify, advance} = require('../math/uni/assets/bfs-queue-model');
const vertices = n => Array.from({length:n}, (_,id)=>({id}));
const allEdges = n => {const out=[];for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)out.push({a,b});return out;};
const freeze = value => {if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
const copy = value => JSON.parse(JSON.stringify(value));
const sorted = values => [...values].sort((a,b)=>a-b);
function distances(n,edges){
  // Independent all-pairs dynamic programming, not another BFS implementation.
  const d=Array.from({length:n},(_,a)=>Array.from({length:n},(_,b)=>a===b?0:Infinity));
  for(const {a,b}of edges)d[a][b]=d[b][a]=1;
  for(let k=0;k<n;k++)for(let a=0;a<n;a++)for(let b=0;b<n;b++)d[a][b]=Math.min(d[a][b],d[a][k]+d[k][b]);
  return d;
}
let graphs=0,starts=0,transitions=0,checkedSnapshots=0;
for(let n=1;n<=5;n++){
  const possible=allEdges(n),nodes=freeze(vertices(n));
  for(let mask=0;mask<2**possible.length;mask++){
    const edges=freeze(possible.filter((_,index)=>mask&(1<<index)).map(edge=>({...edge}))),d=distances(n,edges);
    const reversed=freeze([...edges].reverse().map(({a,b},index)=>({a:b,b:a,w:index%2?-Infinity:'unused'})));
    assert.equal(inspect(nodes,edges).graphKey,inspect([...nodes].reverse(),reversed).graphKey);
    for(let start=0;start<n;start++){
      let state=create(nodes,edges,start);assert.equal(state.valid,true);
      assert.deepEqual(state.queue,[start]);assert.deepEqual(state.discovered,[start]);assert.deepEqual(state.processed,[]);
      assert.equal(state.complete,false);assert.equal(state.current,null);
      assert.deepEqual(create([...nodes].reverse(),reversed,start),state);
      const reachable=vertices(n).filter(({id})=>Number.isFinite(d[start][id])).map(({id})=>id);
      let count=0;
      while(true){
        freeze(state);assert.deepEqual(verify(nodes,edges,state),state);checkedSnapshots++;
        assert.equal(new Set(state.queue).size,state.queue.length);
        assert.equal(new Set(state.discovered).size,state.discovered.length);
        assert.equal(new Set(state.processed).size,state.processed.length);
        assert.deepEqual(sorted([...state.processed,...state.queue]),sorted(state.discovered));
        assert(!state.processed.some(id=>state.queue.includes(id)));
        for(const vertex of state.vertices){
          const {id,distance,parent}=vertex;
          if(!state.discovered.includes(id)){assert.equal(distance,null);assert.equal(parent,null);continue;}
          assert.equal(distance,d[start][id]);
          if(id===start){assert.equal(distance,0);assert.equal(parent,null);}
          else{assert(edges.some(e=>e.a===id&&e.b===parent||e.b===id&&e.a===parent));assert.equal(d[start][parent]+1,distance);}
        }
        for(let i=1;i<state.processed.length;i++)assert(d[start][state.processed[i-1]]<=d[start][state.processed[i]]);
        assert.equal(state.complete,state.queue.length===0);
        if(state.complete){assert.deepEqual(sorted(state.processed),reachable);assert.deepEqual(advance(nodes,edges,state),state);break;}
        const old=JSON.stringify(state),head=state.queue[0];
        const incident=edges.flatMap(({a,b})=>a===head?[b]:b===head?[a]:[]);
        const newlyFound=sorted(incident.filter(id=>!state.discovered.includes(id)));
        const next=advance(nodes,edges,state);
        assert.equal(next.valid,true);assert.equal(JSON.stringify(state),old);assert.notEqual(next,state);
        assert.equal(next.current,head);assert.deepEqual(next.last.before,state.queue);
        assert.deepEqual(next.last.neighbors,sorted(incident));assert.deepEqual(next.last.added,newlyFound);
        assert.deepEqual(next.queue,[...state.queue.slice(1),...newlyFound]);
        assert.deepEqual(next.processed,[...state.processed,head]);
        assert.deepEqual(next.discovered,[...state.discovered,...newlyFound]);
        // Equivalent edge orientation/order and unrelated weights do not alter any step.
        assert.deepEqual(advance([...nodes].reverse(),reversed,state),next);
        state=next;transitions++;assert(++count<=n);
      }
      starts++;
    }
    graphs++;
  }
}
const diamond=freeze([{a:0,b:1},{a:0,b:2},{a:1,b:3},{a:2,b:3},{a:3,b:0}]);
let diamondState=create(vertices(4),diamond,0);
assert.deepEqual(advance(vertices(4),diamond,diamondState).queue,[1,2,3]);
diamondState=advance(vertices(4),diamond,diamondState);
assert.deepEqual(advance(vertices(4),diamond,diamondState).last.added,[]);

const graph=freeze([{a:0,b:1},{a:1,b:2}]),nodes=freeze(vertices(4));
const initial=freeze(create(nodes,graph,0)),first=freeze(advance(nodes,graph,initial));
assert.equal(advance(nodes,[...graph,{a:2,b:3}],first).reason,'stale-graph');
assert.equal(advance(vertices(3),graph,first).reason,'stale-graph');
assert.equal(create(vertices(2),[{a:0,b:1}],4).reason,'invalid-start');
assert.equal(create([],[],0).reason,'empty-graph');
const isolated=advance(nodes,graph,create(nodes,graph,3));
assert.equal(isolated.complete,true);assert.deepEqual(isolated.processed,[3]);
assert.deepEqual(isolated.vertices.map(v=>v.distance),[null,null,null,0]);

const noncontiguous=freeze([{id:42},{id:0},{id:9}]),chain=freeze([{a:42,b:0},{a:9,b:0}]);
let unusual=create(noncontiguous,chain,42);while(!unusual.complete)unusual=advance(noncontiguous,chain,unusual);
assert.deepEqual(unusual.processed,[42,0,9]);assert.deepEqual(unusual.vertices.map(v=>[v.id,v.distance,v.parent]),[[0,1,42],[9,2,0],[42,0,null]]);
assert.equal(create([{id:-0}],[],-0).start,0);

const forgeries=[
  state=>{state.queue=[99];},state=>{state.start=99;},state=>{state.processed=[0,0];},
  state=>{state.current=2;},state=>{state.complete=true;},state=>{state.discovered.push(3);},
  state=>{state.vertices[0].distance=NaN;},state=>{state.vertices[1].parent=3;},
  state=>{state.last.added=[];},state=>{state.last.neighbors=[1,2];},state=>{state.last.before=[];},
  state=>{state.queue.push(1);},state=>{state.extra={self:state};},state=>{state.processed=Array(100).fill(0);}
];
for(const forge of forgeries){const state=copy(first);forge(state);assert.equal(verify(nodes,graph,state).valid,false);assert.equal(advance(nodes,graph,state).valid,false);}
const reordered=Object.fromEntries(Object.entries(first).reverse());assert.deepEqual(verify(nodes,graph,reordered),first);
for(const bad of [null,[],{},true,{start:0,processed:null}])assert.equal(advance(nodes,graph,bad).valid,false);
const badGraphs=[[null,[]],[[],null],[[null],[]],[[{id:0},{id:0}],[]],[[{id:-1}],[]],[vertices(2),[null]],
  [vertices(2),[{a:0,b:0}]],[vertices(2),[{a:0,b:2}]],[vertices(2),[{a:0,b:1},{a:1,b:0}]],[vertices(2),[{a:'0',b:1}]]];
for(const args of badGraphs){freeze(args);assert.equal(inspect(...args).valid,false);assert.equal(create(...args,0).valid,false);assert.equal(verify(...args,first).valid,false);assert.equal(advance(...args,first).valid,false);}
const snapshot=JSON.stringify(first),escaped=advance(nodes,graph,first);escaped.queue.push(999);escaped.vertices[0].distance=123;
assert.equal(JSON.stringify(first),snapshot);assert.deepEqual(advance(nodes,graph,first).queue,[2]);
const moved=nodes.map(node=>({...node,x:node.id*11+2,label:'cosmetic'}));assert.deepEqual(advance(moved,graph,first),advance(nodes,graph,first));
const sandbox={};vm.runInNewContext(fs.readFileSync(require.resolve('../math/uni/assets/bfs-queue-model'),'utf8'),sandbox);
assert.equal(sandbox.BFSQueueModel.create(vertices(2),[{a:0,b:1}],0).reason,'missing-validator');
console.log(`BFS queue: ${graphs} complete small simple graphs/${starts} valid starts/${transitions} actual FIFO transitions/${checkedSnapshots} snapshots independently checked by Floyd-Warshall reachability/hops and edge-derived queue changes; cyclic/isolated/empty/noncontiguous/stale/forged states, ignored weights, missing validator and immutable inputs passed. No general runtime-complexity or learning-attainment claim.`);
