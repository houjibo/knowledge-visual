const assert=require('node:assert/strict'),M=require('../math/high/assets/statistics-sources-model');
// Independently transcribed factual expectations and original protocol cases, not schema answers.
const official={channel:'internet',issuer:'nbs'},yearbook={...official,source:'yearbook',document:'yearbook',publicationYear:'2025',scope:'yearbookScope',rawUnit:'tenThousand'};
const records={yearbook2024:{...yearbook,time:'end2024',locator:'row2024',generation:'annualEstimate',rawValue:'140828'},yearbook2020:{...yearbook,time:'end2020',locator:'row2020',generation:'censusEstimate',rawValue:'141212'},census2020:{...official,source:'census',document:'bulletin',publicationYear:'2021',releaseDate:'2021-05-11',time:'censusMoment',locator:'censusMainland',scope:'censusScope',generation:'censusRegistration',rawUnit:'person',rawValue:'1411778724'},events:{source:'observe',object:'events',variable:'events',unit:'events',window:'twenty',protocol:'perEvent'},preference:{source:'survey',object:'members',variable:'preference',unit:'category',size:'24',protocol:'neutralInterview'},boats:{source:'experiment',object:'boats',variable:'capacity',unit:'washers',paper:'same',washers:'same',water:'same',boat:'fresh',repetitions:'10',protocol:'randomOrder'}};
const commonOfficial={nationalFits:'yes',evidence:'officialRecord',limitation:'historical'},uses={yearbook2024:{...commonOfficial,value:'1408280000'},yearbook2020:{...commonOfficial,value:'1412120000',substitution:'no'},census2020:{...commonOfficial,value:'1411778724'},events:{value:'5',nationalFits:'no',evidence:'fictionalLog',limitation:'window'},preference:{nationalFits:'no',evidence:'planOnly',limitation:'selfReport'},boats:{nationalFits:'no',evidence:'planOnly',limitation:'controlled'}};
const alternatives={events:[{source:'eventLog',protocol:'completeTimeLog'}],preference:[{protocol:'anonymousForm'}],boats:[{protocol:'balancedOrder'}]};let checked=0,rejected=0;
for(const id of Object.keys(records)){
 const s=M.snapshot({task:id}),record=records[id],use=uses[id],before=JSON.stringify(s),input=JSON.stringify(record),answer=JSON.stringify(use);assert.equal(s.ok,true);
 assert.equal(M.gradeRecord(s,record).ok,true,id);assert.equal(M.gradeUse(s,record,use).ok,true,id);checked++;
 for(const alt of alternatives[id]||[]){const r={...record,...alt};assert.equal(M.gradeRecord(s,r).ok,true);assert.equal(M.gradeUse(s,r,use).ok,true);checked++;}
 for(const phase of ['record','use'])for(const f of M.fields(s,phase)){
  const original=phase==='record'?record:use,grade=a=>phase==='record'?M.gradeRecord(s,a):M.gradeUse(s,record,a);
  if(f.choices){
   const valid=new Set([original[f.id],...(alternatives[id]||[]).map(a=>a[f.id]).filter(Boolean)]);
   for(const bad of ['',...Object.keys(f.choices).filter(k=>!valid.has(k))]){const changed={...original,[f.id]:bad},copy=JSON.stringify(changed),r=grade(changed);assert.equal(r.ok,false,id+'/'+phase+'/'+f.id+'/'+bad);assert.equal(r.field,f.id);assert.equal(JSON.stringify(changed),copy);rejected++;}
  }else{
   for(const bad of ['',f.literal?'2023-02-06':String(BigInt(original[f.id])+1n),'1e0','NaN','Infinity','-1','2000000001','0x10']){const a={...original,[f.id]:bad},r=grade(a);assert.equal(r.ok,false,id+'/'+phase+'/'+f.id+'/'+bad);assert.equal(r.field,f.id);rejected++;}
  }
 }
 // Correct downstream answers cannot rescue even a single wrong source/model field.
 for(const f of M.fields(s,'record')){const a={...record,[f.id]:''},r=M.gradeUse(s,a,use);assert.equal(r.ok,false);assert.equal(r.phase,'record');assert.equal(r.field,f.id);rejected++;}
 assert.equal(JSON.stringify(s),before);assert.equal(JSON.stringify(record),input);assert.equal(JSON.stringify(use),answer);
 assert.match(M.reference(s),/不填答/);
}
// Both valid event acquisition paths need their matching steps; neither is universally forbidden.
for(const a of [{...records.events,protocol:'completeTimeLog'},{...records.events,source:'eventLog'}]){assert.equal(M.gradeRecord(M.snapshot({task:'events'}),a).field,'protocol');}
for(const [wrong,expectedField]of [[{rawUnit:'person'},'rawUnit'],[{source:'census'},'source'],[{publicationYear:'2024'},'publicationYear'],[{generation:'everyYearCensus'},'generation']]){const s=M.snapshot({task:'yearbook2024'});assert.equal(M.gradeUse(s,{...records.yearbook2024,...wrong},uses.yearbook2024).field,expectedField);}
// Year-end 2020 and the Nov1 census differ even in the same year; a URL year is not a date.
assert.equal(M.gradeRecord(M.snapshot({task:'yearbook2020'}),{...records.yearbook2020,rawValue:'141177.8724'}).ok,false);
assert.equal(M.gradeRecord(M.snapshot({task:'census2020'}),{...records.census2020,releaseDate:'2023-02-06'}).ok,false);
assert.equal(M.gradeRecord(M.snapshot({task:'census2020'}),{...records.census2020,scope:'allRegions'}).ok,false);
assert.equal(M.gradeUse(M.snapshot({task:'yearbook2024'}),records.yearbook2024,{...uses.yearbook2024,value:'1408280000.0001'}).ok,false);
for(const [raw,unit,people]of [['140828','tenThousand','1408280000'],['141212','tenThousand','1412120000'],['141177.8724','tenThousand','1411778724'],['1411778724','person','1411778724'],['0','person','0']])assert.equal(M.equals(M.population(raw,unit),people),true);
for(const x of ['',null,undefined,[],{},'NaN','Infinity','1e9','1/2','-1','−1','1,408,280,000','1.00001','2000000000.0001','00000000000','0x10','+'])assert.equal(M.parse(x),null,String(x));
for(const [v,n]of [['+140828.0000','140828'],[' 2025 ','2025'],['2000000000','2000000000'],['0.0000','0']])assert.equal(M.equals(M.parse(v),n),true);
assert.equal(M.population('1','percent'),null);assert.equal(M.population('','person'),null);
for(const task of ['',null,'constructor','__proto__','toString'])assert.equal(M.snapshot({task}).ok,false);
assert.equal(M.gradeRecord(null,{}).ok,false);assert.equal(M.gradeUse(null,{},{}).ok,false);
assert.ok(Object.isFrozen(M.sources.yearbook.rows[0]));assert.ok(Object.isFrozen(M.questions.yearbook2024));
// Independent event count: exact time-window membership, simultaneous and repeated IDs remain events.
const minutes=t=>+t.slice(0,2)*60+ +t.slice(3),rows=M.eventLog;
assert.deepEqual(rows.map(r=>r[0]),['08:59','09:00','09:03','09:05','09:05','09:19','09:20']);
const selected=rows.filter(r=>minutes(r[0])>=540&&minutes(r[0])<560);assert.equal(selected.length,5);assert.equal(new Set(selected.map(r=>r[1])).size,3);assert.notEqual(selected.length,3);
console.log(`Sources product: ${checked} independently specified valid records/protocols; ${rejected} individual semantic/numeric/revalidation rejections. Exact billion-scale unit conversion, source/time/scope vs coincident correct values, both event/survey/experiment alternatives, fictional window counts and immutable inputs passed. Not real acquisition or open-design evidence.`);
