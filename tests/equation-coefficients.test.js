const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const model=require('../chemistry/middle/assets/equation-coefficients.js');
const html=fs.readFileSync(require('node:path').join(__dirname,'../chemistry/middle/06-equation.html'),'utf8');
const block=html.match(/const balanceProblems=\[([\s\S]*?)\n\];/);assert.ok(block);
const problems=vm.runInNewContext('('+block[0].replace('const balanceProblems=','').replace(/;$/,'')+')');
const specifications=[
 {answer:[2,1,2],atoms:[[2,0,-2],[0,2,-1]]},
 {answer:[3,2,1],atoms:[[1,0,-3],[0,2,-4]]},
 {answer:[2,1,1,1],atoms:[[1,-2,0,0],[1,-1,-1,0],[4,-4,-2,-2]]},
 {answer:[2,2,1],atoms:[[2,-2,0],[2,-1,-2]]},
 {answer:[1,3,2,3],atoms:[[2,0,-1,0],[6,0,0,-2],[1,2,-2,-1]]},
 {answer:[2,3,4,3],atoms:[[2,0,-1,0],[3,0,0,-2],[0,1,0,-1]]},
 {answer:[2,6,2,3],atoms:[[1,0,-1,0],[0,1,0,-2],[0,1,-3,0]]},
 {answer:[2,1,1,1],atoms:[[1,0,0,-2],[0,1,-1,0],[0,1,0,-1],[1,4,-2,-4],[1,0,-2,0]]}
];
assert.equal(problems.length,specifications.length);
const gcd=(a,b)=>b?gcd(b,a%b):a;
let checked=0,primitive=0,reducible=0;
for(const [i,spec]of specifications.entries()){
 assert.deepEqual(Array.from(problems[i].answer),spec.answer);
 function enumerate(values){
  if(values.length<spec.answer.length){for(let n=1;n<=8;n++)enumerate([...values,n]);return;}
  const balanced=spec.atoms.every(row=>row.reduce((sum,n,j)=>sum+n*values[j],0)===0);
  const minimal=values.reduce(gcd)===1;
  const raw=values.map(String),before=JSON.stringify(raw),answerBefore=JSON.stringify(spec.answer);
  const out=model.evaluate(raw,spec.answer);
  assert.equal(out.status,balanced?(minimal?'correct':'reduce'):'unbalanced',JSON.stringify({i,values}));
  assert.equal(JSON.stringify(raw),before);assert.equal(JSON.stringify(spec.answer),answerBefore);assert.ok(Object.isFrozen(out));
  if(out.values)assert.ok(Object.isFrozen(out.values));
  checked++;if(balanced){if(minimal)primitive++;else reducible++;}
 }
 enumerate([]);
 for(const raw of [spec.answer.map(v=>String(v)+'.9'),spec.answer.map(v=>String(v)+'e0'),spec.answer.map(v=>'-'+v)])assert.equal(model.evaluate(raw,spec.answer).status,'format');
 for(const value of ['', ' ', '0', '21', '2.5', '2e0', '+2', '-1', 'NaN', 'Infinity', '2g','9'.repeat(400)]){
  for(let j=0;j<spec.answer.length;j++){const raw=spec.answer.map(String);raw[j]=value;assert.notEqual(model.evaluate(raw,spec.answer).status,'correct');}
 }
 assert.equal(model.evaluate(spec.answer.map(v=>' 0'+v+' '),spec.answer).status,'correct');
}
assert.equal(primitive,8);
assert.equal(model.evaluate(null,[2,1,2]).status,'invalid-problem');
assert.equal(model.evaluate(['2','1'],[2,1,2]).status,'invalid-problem');
assert.equal(model.evaluate(['4','2','4'],[4,2,4]).status,'invalid-problem');
console.log(`Equation coefficients: ${checked} independent atom-count configurations, ${primitive} minimum solutions, ${reducible} reducible balances; raw invalid entries, range and immutability passed.`);
