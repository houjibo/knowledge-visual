const assert=require('node:assert/strict');const M=require('../math/high/assets/real-model-reading-model');
// Expected values independently calculated from the two cited models and SI conversion.
for(const [id,x,y]of [['atmosphere',0,15.04],['atmosphere',1000,8.55],['atmosphere',10000,-49.86],['wire',10,.168],['wire',.5,.0084],['wire',100,1.68]])assert.ok(Math.abs(M.evaluate(id,x).y-y)<1e-12);
for(const [id,x]of [['atmosphere',-1],['atmosphere',11000],['wire',0],['wire',100.1],['wire',-5],['bad',1],['wire',''],['atmosphere','  '],['wire',Infinity],['wire','NaN']])assert.equal(M.evaluate(id,x).ok,false);
assert.equal(M.evaluate('atmosphere',10999.99).ok,true);assert.ok(Math.abs(M.evaluate('wire','1e1').y-.168)<1e-12);
const correct={variable:'height',parameter:'slope',condition:'layer'};assert.deepEqual(M.check('atmosphere',1000,8.55,correct).parts,{variable:true,parameter:true,condition:true,value:true});
assert.deepEqual(M.check('atmosphere',1000,'',{}).parts,{variable:false,parameter:false,condition:false,value:false});
assert.equal(M.check('wire',10,.172,{variable:'length',parameter:'resistivity',condition:'fixed'}).parts.value,false); // other textbook value is not this source
assert.equal(M.check('wire',10,'1.68e-1',{variable:'length',parameter:'resistivity',condition:'fixed'}).parts.value,true);
const card={source:'自己找的模型',url:'https://example.org/model?q=1#eq',locator:'式2',variables:'x年，y元',parameters:'a元/年',conditions:'假设单价不变',example:'第2年按公式计算，并对原文核对'};
assert.equal(M.validateCard(card).ok,true);
for(const key of Object.keys(M.fields))assert.equal(M.validateCard({...card,[key]:' '}).ok,false);
for(const url of ['javascript:alert(1)','data:text/plain,hi','file:///tmp/a','/relative','https://user:password@example.org/'])assert.equal(M.validateCard({...card,url}).ok,false);
// Structural completeness deliberately does not claim factual understanding.
const short=Object.fromEntries(Object.keys(M.fields).map(k=>[k,k==='url'?'http://example.com':'x']));assert.equal(M.validateCard(short).ok,true);
const before=JSON.stringify(card);const out=M.exportCards([card,{...card,source:'<img src=x onerror=alert(1)>'}]);for(const value of Object.values(card))assert.ok(out.includes(value));assert.ok(out.includes('资料卡 2'));assert.ok(out.includes('结构齐全不代表内容正确'));assert.equal(JSON.stringify(card),before);
console.log('Real model reading: independent model values, SI units, source distinction, domains, explanation parts, structural validation and export passed.');
