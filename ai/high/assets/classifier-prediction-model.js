(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.ClassifierPredictionModel=factory();})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const clone=value=>JSON.parse(JSON.stringify(value));
  function freeze(value){if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
  const questions=freeze([{id:'q1',x:4,y:5,threshold:10},{id:'q2',x:5,y:5,threshold:10},{id:'q3',x:8,y:5,threshold:12}]);
  const keys=['sum','relation','category'];
  function classify(x,y,threshold){
    if(![x,y,threshold].every(Number.isInteger)||x<0||x>10||y<0||y>10||threshold<3||threshold>18)throw new RangeError('Given coordinates or threshold are outside the teaching window.');
    const sum=x+y;return {sum,relation:sum<threshold?'lt':sum===threshold?'eq':'gt',category:sum>=threshold?'B':'A'};
  }
  function decimal(text){
    if(typeof text!=='string'||text.trim().length>64)return null;
    const m=text.trim().match(/^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))$/);if(!m)return null;
    const fraction=m[3]??m[4]??'',denominator=10n**BigInt(fraction.length),numerator=BigInt((m[2]||'0')+fraction)*(m[1]==='-'?-1n:1n);return {numerator,denominator};
  }
  function grade(question,draft){
    const expected=classify(question.x,question.y,question.threshold),number=decimal(draft.sum);
    const validSum=number!==null,validRelation=['lt','eq','gt'].includes(draft.relation),validCategory=['A','B'].includes(draft.category);
    const complete=validSum&&validRelation&&validCategory;
    const fields={sum:validSum&&number.numerator===BigInt(expected.sum)*number.denominator,relation:validRelation&&draft.relation===expected.relation,category:validCategory&&draft.category===expected.category};
    return {complete,correct:complete&&Object.values(fields).every(Boolean),fields,expected};
  }
  function create(){return freeze({records:questions.map(q=>({id:q.id,draft:{sum:'',relation:'',category:''},first:null,checkedDraft:null})),verified:false});}
  function record(state,id){const index=questions.findIndex(q=>q.id===id);if(index<0||!state||!Array.isArray(state.records)||state.records.length!==3||state.records.some((r,i)=>r.id!==questions[i].id))throw new RangeError('Unknown or stale practice record.');return [index,state.records[index]];}
  function edit(state,id,key,value){record(state,id);if(!keys.includes(key)||typeof value!=='string')throw new TypeError('Use a named native answer field.');if(state.records.find(r=>r.id===id).draft[key]===value)return state;const next=clone(state),row=next.records.find(r=>r.id===id);row.draft[key]=value;row.checkedDraft=null;next.verified=false;return freeze(next);}
  function check(state,id){const [i]=record(state,id),next=clone(state),row=next.records[i],result=grade(questions[i],row.draft);if(result.complete&&row.first===null)row.first=clone(row.draft);row.checkedDraft=clone(row.draft);next.verified=summary(state).verified;return freeze(next);}
  function result(state,id){const [i,row]=record(state,id),checked=row.checkedDraft!==null&&JSON.stringify(row.checkedDraft)===JSON.stringify(row.draft);return {...grade(questions[i],row.draft),checked};}
  function summary(state){record(state,'q1');const firstCorrect=state.records.filter((r,i)=>r.first!==null&&grade(questions[i],r.first).correct).length,currentCorrect=state.records.filter(r=>{const a=result(state,r.id);return a.checked&&a.correct;}).length,eligible=currentCorrect===3;return {firstCorrect,currentCorrect,eligible,verified:state.verified&&eligible};}
  function verify(state){const next=clone(state);next.verified=summary(state).eligible;return freeze(next);}
  function resetQuestion(state,id){record(state,id);const next=clone(state),row=next.records.find(r=>r.id===id);row.draft={sum:'',relation:'',category:''};row.checkedDraft=null;next.verified=false;return freeze(next);}
  return freeze({questions,classify,grade,create,edit,check,result,summary,verify,resetQuestion});
});
