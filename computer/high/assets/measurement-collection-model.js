(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports)module.exports=model;
  if(root)root.KVMeasurementCollection=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const units={L:1,mL:0.001};
  function process(rows){
    if(!Array.isArray(rows)||rows.length<2||rows.length>20)return {ok:false,error:'row-count'};
    const seen=new Map(),out=[],errors=[];
    rows.forEach((r,index)=>{
      const id=String(r.id??'').trim(),raw=String(r.value??'').trim();
      if(!/^\d{1,3}$/.test(id)||Number(id)===0||!Object.hasOwn(units,r.unit)){
        errors.push({index,reason:'id-or-unit'});return;
      }
      const key=String(Number(id));
      if(raw!==''&&(!/^\d+(?:\.\d{1,3})?$/.test(raw)||Number(raw)>1000000)){
        errors.push({index,reason:'value'});return;
      }
      const litres=raw===''?null:Number(raw)*units[r.unit];
      const prior=seen.get(key);
      if(prior){
        if(prior.litres!==null&&litres!==null&&Math.abs(prior.litres-litres)>1e-9)
          errors.push({index,reason:'conflicting-id'});
        else if(prior.litres===null&&litres!==null)errors.push({index,reason:'conflicting-id'});
        else out.push({id:key,litres,kind:'duplicate',index});
        return;
      }
      const row={id:key,litres,kind:litres===null?'missing':'included',index};
      seen.set(key,row);out.push(row);
    });
    if(errors.length)return {ok:false,errors};
    const valid=out.filter(r=>r.kind==='included');
    if(!valid.length)return {ok:false,error:'no-readings'};
    return {ok:true,rows:out,count:valid.length,mean:valid.reduce((s,r)=>s+r.litres,0)/valid.length,
      missing:out.filter(r=>r.kind==='missing').length,duplicates:out.filter(r=>r.kind==='duplicate').length};
  }
  return {process};
});
