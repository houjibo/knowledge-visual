(function(root,factory) {
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.MechanicsQuiz=model;
})(typeof globalThis!=='undefined'?globalThis:this,function() {
  const valid=choice=>Number.isInteger(choice)&&choice>=0&&choice<4;
  function freeze(state) {
    Object.freeze(state.key);Object.freeze(state.first);Object.freeze(state.choices);
    return Object.freeze(state);
  }
  function create(key) {
    if(!Array.isArray(key)||key.length!==5||!key.every(valid)) throw new TypeError('Five four-choice answers required');
    return freeze({key:key.slice(),first:Array(5).fill(null),choices:Array(5).fill(null)});
  }
  function choose(state,index,choice) {
    if(!Number.isInteger(index)||index<0||index>=5||!valid(choice)) throw new RangeError('Invalid question or choice');
    const first=state.first.slice(),choices=state.choices.slice();
    if(first[index]===null) first[index]=choice;
    choices[index]=choice;
    return freeze({key:state.key,first,choices});
  }
  function summarize(state) {
    const answered=state.first.filter(choice=>choice!==null).length;
    const correct=state.key.reduce((sum,answer,index)=>sum+Number(state.first[index]===answer),0);
    return {answered,correct,canSubmit:answered===5,qualified:answered===5&&correct>=3};
  }
  return Object.freeze({create,choose,summarize});
});
