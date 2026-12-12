(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.ThermodynamicsQuiz=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  const valid=v=>Number.isInteger(v)&&v>=0&&v<4;
  function freeze(state){Object.freeze(state.key);Object.freeze(state.first);Object.freeze(state.choices);return Object.freeze(state);}
  function create(key){
    if(!Array.isArray(key)||key.length!==6||!key.every(valid))throw new TypeError('Six four-choice answers required');
    return freeze({key:key.slice(),first:Array(6).fill(null),choices:Array(6).fill(null)});
  }
  function choose(state,index,choice){
    if(!Number.isInteger(index)||index<0||index>=6||!valid(choice))throw new RangeError('Invalid question or choice');
    const first=state.first.slice(),choices=state.choices.slice();
    if(first[index]===null)first[index]=choice;
    choices[index]=choice;return freeze({key:state.key,first,choices});
  }
  function summarize(state){
    const answered=state.first.filter(v=>v!==null).length;
    const firstCorrect=state.key.filter((v,i)=>v===state.first[i]).length;
    const currentCorrect=state.key.filter((v,i)=>v===state.choices[i]).length;
    return Object.freeze({answered,firstCorrect,currentCorrect,canSubmit:answered===6,qualified:answered===6&&currentCorrect===6});
  }
  return Object.freeze({create,choose,summarize});
});
