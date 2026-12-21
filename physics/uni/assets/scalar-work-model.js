(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.KVScalarWork=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const force=[3,4];
  const displacements=[[2,0],[4,-3],[-2,1],[0,2]];
  function calculate(index,scale=1){
    const d=displacements[index];
    if(!d || !Number.isFinite(scale)) return null;
    const components=force.map((f,i)=>f*scale*d[i]);
    return {components,work:components[0]+components[1]};
  }
  function number(raw,expected){
    const s=String(raw).trim().replace(/−/g,'-');
    return /^[+-]?\d{1,8}$/.test(s)&&Number(s)===expected;
  }
  function check(index,values,sign,scaled){
    const r=calculate(index);
    if(!r || !Array.isArray(values) || values.length!==3 || values.some(v=>String(v).trim()==='')) return 'input';
    if(!number(values[0],r.components[0]) || !number(values[1],r.components[1])) return 'components';
    if(!number(values[2],r.work)) return 'work';
    if(sign!==(r.work>0?'positive':r.work<0?'negative':'zero')) return 'sign';
    if(!number(scaled,2*r.work)) return 'scale';
    return 'correct';
  }
  return {force,displacements,calculate,check};
});
