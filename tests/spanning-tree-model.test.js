const assert = require('node:assert/strict');
const {analyze} = require('../math/uni/assets/spanning-tree-model');

const nodes = n => Array.from({length:n}, (_,id)=>({id}));
function complete(n) {
  const edges=[];
  for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)edges.push({a,b,w:a+b+1});
  return edges;
}
// Independent traversal over every vertex, including isolated vertices. For a
// simple undirected graph the cycle space has dimension m - n + components.
function oracle(vertices, edges) {
  const unseen=new Set(vertices.map(n=>n.id));let components=0;
  while(unseen.size){
    components++;const queue=[unseen.values().next().value];unseen.delete(queue[0]);
    while(queue.length){
      const id=queue.shift();
      for(const edge of edges){
        const other=edge.a===id?edge.b:edge.b===id?edge.a:null;
        if(other!==null&&unseen.delete(other))queue.push(other);
      }
    }
  }
  return {components,cycle:edges.length-vertices.length+components>0,
    spanning:vertices.length>0&&components===1&&edges.length===vertices.length-1};
}
// Kirchhoff cofactor, exact fraction-free determinant. This checks the total
// number of accepted subsets independently of both traversal and union-find.
function treeCount(n, edges) {
  if(n===1)return 1n;
  const matrix=Array.from({length:n},()=>Array(n).fill(0n));
  for(const {a,b} of edges){matrix[a][a]++;matrix[b][b]++;matrix[a][b]--;matrix[b][a]--;}
  const a=matrix.slice(1).map(r=>r.slice(1));let previous=1n,sign=1n;
  for(let k=0;k<a.length-1;k++){
    if(a[k][k]===0n){const row=a.findIndex((r,i)=>i>k&&r[k]!==0n);if(row<0)return 0n;[a[k],a[row]]=[a[row],a[k]];sign=-sign;}
    const pivot=a[k][k];
    for(let i=k+1;i<a.length;i++)for(let j=k+1;j<a.length;j++)a[i][j]=(a[i][j]*pivot-a[i][k]*a[k][j])/previous;
    for(let i=k+1;i<a.length;i++)a[i][k]=0n;
    previous=pivot;
  }
  return sign*a.at(-1).at(-1);
}
function freeze(value){if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
let configurations=0;
function enumerate(vertices,edges){
  freeze(vertices);freeze(edges);let accepted=0;
  for(let mask=0;mask<2**edges.length;mask++){
    const selected=freeze(edges.filter((_,i)=>mask&2**i).map(({a,b})=>({a,b})));
    const expected=oracle(vertices,selected),actual=analyze(vertices,edges,selected);
    assert.equal(actual.valid,true);assert.equal(actual.componentCount,expected.components);
    assert.equal(actual.hasCycle,expected.cycle);assert.equal(actual.isSpanningTree,expected.spanning);
    assert.equal(actual.totalWeight,edges.filter((_,i)=>mask&2**i).reduce((s,e)=>s+e.w,0));
    assert.deepEqual(actual.components.flat().sort((a,b)=>a-b),vertices.map(n=>n.id));
    if(actual.isSpanningTree)accepted++;configurations++;
  }
  assert.equal(BigInt(accepted),treeCount(vertices.length,edges));
  return accepted;
}
for(let n=1;n<=5;n++){
  const count=enumerate(nodes(n),complete(n));
  assert.equal(count,n===1?1:n**(n-2)); // independent Cayley counts for K_n
}
const preset=[[0,1,4],[0,2,3],[0,3,5],[1,3,2],[1,4,6],[2,3,4],[2,5,3],[3,4,3],[3,5,5],[3,6,4],[4,6,2],[5,6,3]].map(([a,b,w])=>({a,b,w}));
const presetCount=enumerate(nodes(7),preset);
const wrong=[[0,1],[0,2],[1,3],[2,3],[3,4],[4,6]].map(([a,b])=>({a,b}));
const bad=analyze(nodes(7),preset,wrong);
assert.equal(bad.edgeCount,bad.expectedEdges);assert.equal(bad.componentCount,2);
assert.equal(bad.hasCycle,true);assert.equal(bad.isSpanningTree,false);
assert(bad.components.some(group=>group.length===1&&group[0]===5));
const fixed=wrong.slice(0,3).concat(wrong.slice(4),[{a:2,b:5}]);
assert.equal(analyze(nodes(7),preset,fixed).isSpanningTree,true);
assert.equal(analyze([],[],[]).isSpanningTree,false);
assert.equal(analyze(nodes(1),[],[]).isSpanningTree,true);
assert.equal(analyze(nodes(2),[],[]).componentCount,2);
assert.equal(analyze([{id:9},{id:2}],[{a:2,b:9,w:-2}],[{a:9,b:2}]).isSpanningTree,true);
const invalidCases=[
 [null,[],[]],[[{id:0},{id:0}],[],[]],[[{id:'0'}],[],[]],[[{id:NaN}],[],[]],
 [nodes(2),[{a:0,b:0}],[]],[nodes(2),[{a:0,b:2}],[]],
 [nodes(2),[{a:0,b:1},{a:1,b:0}],[]],[nodes(2),[{a:0,b:1,w:Infinity}],[]],
 [nodes(2),[{a:0,b:1,w:'2'}],[]],[nodes(2),[{a:0,b:1}],[{a:0,b:1},{a:1,b:0}]],
 [nodes(2),[],[{a:0,b:1}]],[nodes(2),[{a:0,b:1}],[{a:1,b:8}]],
 [nodes(3),[{a:0,b:1,w:Number.MAX_VALUE},{a:1,b:2,w:Number.MAX_VALUE}],[{a:0,b:1},{a:1,b:2}]],
];
for(const args of invalidCases){const result=analyze(...freeze(args));assert.equal(result.valid,false);assert.equal(result.isSpanningTree,false);}
console.log(`Spanning tree: ${configurations} exhaustive simple-graph selections; all 4096 weighted-preset subsets/${presetCount} trees independently checked by traversal, cycle rank and exact Matrix-Tree/Cayley counts; actual 7-node counterexample, repair, isolates, empty/singleton, reversed/noncontiguous IDs, invalid edges and caller immutability passed.`);
