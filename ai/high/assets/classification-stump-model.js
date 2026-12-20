(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports)module.exports=model;
  if(root)root.KVStump=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const sets={
    train:[
      [7,4,'steel'],[8,8,'steel'],[9,3,'steel'],[6,6,'steel'],
      [1,7,'plastic'],[2,2,'plastic'],[3,5,'plastic'],[4,9,'plastic']
    ],
    validation:[[5,4,'steel'],[8,7,'steel'],[2,8,'plastic'],[5,3,'plastic']],
    test:[[5,8,'steel'],[7,2,'steel'],[4,6,'plastic'],[6,1,'plastic']]
  };
  const features=['magnetic','brightness'];
  function value(row,feature){return row[feature==='magnetic'?0:1];}
  function predict(rule,row){return value(row,rule.feature)>=rule.threshold?rule.high:rule.low;}
  function evaluate(rule,rows){
    const predictions=rows.map(row=>predict(rule,row));
    const correct=predictions.filter((label,i)=>label===rows[i][2]).length;
    return {predictions,correct,total:rows.length};
  }
  function fit(feature,rows=sets.train){
    if(!features.includes(feature)||!rows.length)throw Error('Invalid training data');
    const values=[...new Set(rows.map(row=>value(row,feature)))].sort((a,b)=>a-b);
    const thresholds=[values[0]-1,...values.slice(1).map((v,i)=>(v+values[i])/2),values.at(-1)+1];
    let best=null;
    for(const threshold of thresholds)for(const high of ['steel','plastic']){
      const rule={feature,threshold,high,low:high==='steel'?'plastic':'steel'};
      const result=evaluate(rule,rows);
      if(!best||result.correct>best.trainingCorrect)best={...rule,trainingCorrect:result.correct};
    }
    return best;
  }
  return {sets,features,fit,predict,evaluate};
});
