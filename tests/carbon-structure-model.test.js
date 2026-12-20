const a=require('node:assert/strict'),m=require('../chemistry/middle/assets/carbon-structure-model.js');
const correct={composition:'insufficient',method:'diffraction',graphite:'layers',diamond:'network',hardness:'diamond',conductivity:'graphite',use:'electrode'};
a.equal(m.check(correct).ok,true);
for(const key of Object.keys(correct)){
 const r=m.check({...correct,[key]:''});
 a.equal(r.ok,false);a.equal(r.items.filter(i=>!i.correct).length,1);
}
a.equal(m.materials.graphite.neighbors,3);a.equal(m.materials.diamond.neighbors,4);
console.log('Carbon structure comparison checked.');
