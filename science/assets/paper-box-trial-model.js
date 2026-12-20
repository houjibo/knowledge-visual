(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports)module.exports=model;
  if(root)root.KVPaperBoxTrial=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const items={short:[7,4],long:[9,5]};
  function measurement(raw){
    const s=String(raw??'').trim();
    if(!/^(?:\d+)(?:\.\d)?$/.test(s))return null;
    const n=Number(s);
    return n>0&&n<=100?n:null;
  }
  function text(raw){return typeof raw==='string'&&raw.trim().length>0&&raw.trim().length<=120;}
  function check(record){
    const r=record||{},errors=[];
    if(!Object.hasOwn(items,r.item))errors.push('item');
    const measurements={};
    for(const version of ['first','revised']){
      measurements[version]={};
      for(const dimension of ['length','width','height']){
        const key=version+'-'+dimension,n=measurement(r[key]);
        if(n===null)errors.push(key);
        measurements[version][dimension]=n;
      }
    }
    for(const key of ['observation','change','reflection'])if(!text(r[key]))errors.push(key);
    for(const key of ['first-fit','revised-fit'])if(!['yes','no','unsure'].includes(r[key]))errors.push(key);
    if(errors.length)return {ok:false,errors};
    const [length,width]=items[r.item];
    const compare=m=>({length:m.length-length,width:m.width-width,height:m.height-2});
    return {ok:true,errors:[],first:compare(measurements.first),revised:compare(measurements.revised)};
  }
  return {items,measurement,check};
});
