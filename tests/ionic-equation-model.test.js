const assert=require('node:assert/strict');
const {cases,check}=require('../chemistry/high/assets/ionic-equation-model');
for(let i=0;i<cases.length;i++){
 assert.equal(check(i,String(i),String(i),'unchanged'),'correct');
 assert.equal(check(i,String((i+1)%3),String(i),'unchanged'),'net');
 assert.equal(check(i,String(i),String((i+1)%3),'unchanged'),'spectators');
 assert.equal(check(i,String(i),String(i),'all'),'reason');
}
assert.equal(check(0,'','',''),'input');
assert.equal(check(4,'0','0','unchanged'),'input');
console.log('Ionic equation model passed.');

// Independently tabulate atom counts and charge for the species displayed in the task.
const species={
 'Ag⁺':[{Ag:1},1], 'NO₃⁻':[{N:1,O:3},-1], 'Na⁺':[{Na:1},1], 'Cl⁻':[{Cl:1},-1],
 'AgCl↓':[{Ag:1,Cl:1},0], 'H⁺':[{H:1},1], 'OH⁻':[{O:1,H:1},-1],
 'H₂O':[{H:2,O:1},0], 'Ca²⁺':[{Ca:1},2], 'CO₃²⁻':[{C:1,O:3},-2],
 'CaCO₃↓':[{Ca:1,C:1,O:3},0]
};
function side(text){
 const counts=new Map();
 for(const term of text.split(' + ')){
   const match=term.match(/^(\d+)?(.+)$/); assert.ok(match);
   const name=match[2], n=Number(match[1]||1);
   assert.ok(species[name], 'unknown species: '+name);
   counts.set(name,(counts.get(name)||0)+n);
 }
 return counts;
}
function totals(counts){
 const result={charge:0};
 for(const [name,n] of counts){
   const [atoms,charge]=species[name]; result.charge+=n*charge;
   for(const [atom,count] of Object.entries(atoms)) result[atom]=(result[atom]||0)+n*count;
 }
 return Object.fromEntries(Object.entries(result).sort(([a],[b])=>a.localeCompare(b)));
}
for(const c of cases){
 const [left,right]=c.full.split(' → ').map(side);
 const [netLeft,netRight]=c.net.split(' → ').map(side);
 assert.deepEqual(totals(left),totals(right));
 assert.deepEqual(totals(netLeft),totals(netRight));
 const common=[...left].filter(([name,n])=>right.has(name)).map(([name,n])=>[name,Math.min(n,right.get(name))]);
 assert.deepEqual(common.map(([name])=>name).sort(),c.spectators.split('、').sort());
 for(const [name,n] of common){
   left.set(name,left.get(name)-n); right.set(name,right.get(name)-n);
 }
 const nonzero=map=>[...map].filter(([,n])=>n>0).sort(([a],[b])=>a.localeCompare(b));
 assert.deepEqual(nonzero(left),nonzero(netLeft));
 assert.deepEqual(nonzero(right),nonzero(netRight));
}
console.log('Displayed ionic equations conserve atoms and charge and cancel the listed spectators.');
