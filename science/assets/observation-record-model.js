(function(root){
  'use strict';
  function lengthBetween(start,end){
    if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end>30||end<=start) return null;
    if(!Number.isInteger(start)||!Number.isInteger(end)) return null;
    return end-start;
  }
  const api={lengthBetween};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  root.KVObservationRecord=api;
})(typeof globalThis!=='undefined'?globalThis:this);
