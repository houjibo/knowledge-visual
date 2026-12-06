const assert=require('node:assert/strict');
const M=require('../math/high/assets/research-notebook-model');
const draft=M.blank();assert.equal(Object.keys(draft.fields).length,20);assert.deepEqual(M.structure(draft),{structureReady:false,present:0,total:19,missing:Object.keys(M.fields).filter(k=>k!=='feedback')});
const text='  我的课题\n中文、π、😀、<script>不是HTML</script>  ';
draft.fields.title=text;draft.kind='inquiry';draft.step=2;
const serialized=M.serialize(draft);const restored=M.parse('\ufeff'+serialized);assert.deepEqual(restored,draft);restored.fields.title='改';assert.equal(draft.fields.title,text);
assert.equal(M.structure(draft,0).present,1);assert.ok(M.report(draft).includes(text));assert.ok(M.report(draft).includes('数学探究'));assert.ok(M.report(draft).includes('结构齐全不代表'));
let cases=0;
for(const kind of ['modeling','inquiry'])for(let step=0;step<4;step++){
 const d=M.blank();d.kind=kind;d.step=step;
 for(const key of M.steps[step].keys)if(key!=='feedback')d.fields[key]='自己的记录';
 assert.equal(M.structure(d,step).structureReady,true);assert.equal(M.structure(d).structureReady,false);assert.deepEqual(M.parse(M.serialize(d)),d);cases++;
 for(const key of M.steps[step].keys){const copy=M.validate(d);copy.fields[key]=' \n\t';assert.equal(M.structure(copy,step).structureReady,key==='feedback');cases++;}
}
const full=M.blank();for(const key of Object.keys(M.fields))full.fields[key]=key==='feedback'?'':'自己的材料';assert.equal(M.structure(full).structureReady,true);assert.ok(M.report(full).includes('（未填写）'));
for(const [key,def]of Object.entries(M.fields)){
 const d=M.blank();d.fields[key]='文'.repeat(def.limit);assert.deepEqual(M.parse(M.serialize(d)),d);d.fields[key]+='文';assert.throws(()=>M.serialize(d));cases++;
}
for(const mutate of [d=>d.version=2,d=>d.kind='__proto__',d=>d.step=-1,d=>d.step=4,d=>d.step=.5,d=>d.fields.title=7,d=>delete d.fields.question,d=>d.fields.extra='x',d=>d.extra='x',d=>d.notice='研究已通过']){const d=M.blank();mutate(d);assert.throws(()=>M.validate(d));}
assert.throws(()=>M.parse('not json'));assert.throws(()=>M.parse(' '.repeat(M.MAX_JSON_CHARS+1)));
const malicious=JSON.parse(M.serialize(M.blank()));malicious.fields=JSON.parse('{"__proto__":{"polluted":true}}');assert.throws(()=>M.validate(malicious));assert.equal({}.polluted,undefined);
const all=M.blank();for(const [k,v]of Object.entries(M.fields))all.fields[k]='文'.repeat(v.limit);assert.ok(Buffer.byteLength(M.serialize(all),'utf8')<M.MAX_FILE_BYTES);assert.ok(M.serialize(all).length<M.MAX_JSON_CHARS);
assert.throws(()=>M.structure(draft,4));assert.deepEqual(M.blank().fields.title,'');
console.log(`Research notebook: ${cases} type/step/required/length cases, exact Unicode round trips, structural-only feedback, strict import and report boundaries passed.`);
