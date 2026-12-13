(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.NeuronPrediction=factory();})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const states=new WeakSet(),keys=['z','relation','effect'];let latest;
  const clone=value=>JSON.parse(JSON.stringify(value));
  function freeze(value){if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
  const questions=freeze([
    {id:'p1',parameters:{x1:6,w1:15,x2:4,w2:-10,b:2},change:{parameter:'w2',to:-15}},
    {id:'p2',parameters:{x1:2,w1:-15,x2:8,w2:5,b:-4},change:{parameter:'b',to:1}},
    {id:'p3',parameters:{x1:0,w1:12,x2:5,w2:-8,b:4},change:{parameter:'w1',to:17}}
  ]);
  function units(value){return(value/10).toFixed(1);}
  function forward(p){
    if(!p||Object.keys(p).sort().join(',')!=='b,w1,w2,x1,x2'||!['x1','w1','x2','w2','b'].every(k=>Number.isInteger(p[k])&&p[k]>=(k[0]==='x'?0:-20)&&p[k]<=(k[0]==='x'?10:20)))throw new RangeError('Use the five given tenth-unit parameters within their original ranges.');
    const zHundredths=p.w1*p.x1+p.w2*p.x2+p.b*10,z=zHundredths/100;
    return freeze({zHundredths,z,activation:1/(1+Math.exp(-z)),relation:zHundredths<0?'lt':zHundredths>0?'gt':'eq'});
  }
  function expected(q){
    const before=forward(q.parameters),after=forward({...q.parameters,[q.change.parameter]:q.change.to});
    return freeze({...before,effect:after.zHundredths<before.zHundredths?'dec':after.zHundredths>before.zHundredths?'inc':'same',changedZ:after.zHundredths});
  }
  function decimal(raw){
    if(typeof raw!=='string'||raw.trim().length>64)return null;
    const m=raw.trim().match(/^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))$/);if(!m)return null;
    const digits=m[3]??m[4]??'';return{n:BigInt((m[2]||'0')+digits)*(m[1]==='-'?-1n:1n),d:10n**BigInt(digits.length)};
  }
  function grade(q,draft){
    const e=expected(q),n=decimal(draft.z),complete=n!==null&&['lt','eq','gt'].includes(draft.relation)&&['dec','same','inc'].includes(draft.effect);
    const fields={z:n!==null&&n.n*100n===BigInt(e.zHundredths)*n.d,relation:draft.relation===e.relation,effect:draft.effect===e.effect};
    return freeze({complete,fields,correct:complete&&Object.values(fields).every(Boolean),expected:e});
  }
  function keep(value){freeze(value);states.add(value);latest=value;return value;}
  function row(state,id){if(!states.has(state)||state!==latest)throw new TypeError('Use the current unmodified state from this practice session.');const i=questions.findIndex(q=>q.id===id);if(i<0)throw new RangeError('Unknown question.');return[i,state.records[i]];}
  function create(){return keep({records:questions.map(q=>({id:q.id,draft:{z:'',relation:'',effect:''},first:null,assisted:false,checkedDraft:null})),verified:false});}
  function edit(state,id,key,value){const[i,r]=row(state,id);if(!keys.includes(key)||typeof value!=='string')throw new TypeError('Use a named raw answer field.');if(r.draft[key]===value)return state;const next=clone(state);next.records[i].draft[key]=value;next.records[i].checkedDraft=null;next.verified=false;return keep(next);}
  function assist(state,id){const[i,r]=row(state,id);if(r.first!==null||r.assisted)return state;const next=clone(state);next.records[i].assisted=true;return keep(next);}
  function check(state,id){const[i]=row(state,id),next=clone(state),r=next.records[i],g=grade(questions[i],r.draft);if(g.complete&&r.first===null)r.first={answer:clone(r.draft),assisted:r.assisted};r.checkedDraft=clone(r.draft);next.verified=false;return keep(next);}
  function result(state,id){const[i,r]=row(state,id);return freeze({...grade(questions[i],r.draft),checked:r.checkedDraft!==null&&JSON.stringify(r.checkedDraft)===JSON.stringify(r.draft)});}
  function summary(state){row(state,'p1');const first=state.records.filter(r=>r.first!==null),currentCorrect=state.records.filter(r=>{const g=result(state,r.id);return g.checked&&g.correct;}).length;return freeze({firstSubmitted:first.length,firstCorrect:first.filter(r=>grade(questions.find(q=>q.id===r.id),r.first.answer).correct).length,independentFirstCorrect:first.filter(r=>!r.first.assisted&&grade(questions.find(q=>q.id===r.id),r.first.answer).correct).length,assistedFirst:first.filter(r=>r.first.assisted).length,currentCorrect,eligible:currentCorrect===3,verified:state.verified&&currentCorrect===3});}
  function verify(state){row(state,'p1');const next=clone(state);next.verified=summary(state).eligible;return keep(next);}
  function resetQuestion(state,id){const[i]=row(state,id),next=clone(state);next.records[i].draft={z:'',relation:'',effect:''};next.records[i].checkedDraft=null;next.verified=false;return keep(next);}
  return freeze({questions,units,forward,expected,grade,create,edit,assist,check,result,summary,verify,resetQuestion});
});
