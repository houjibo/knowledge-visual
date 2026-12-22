(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  else root.TitrationModel=model;
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';

  const KW=1e-14;
  const WEAK_ACID_PKA=4.76;
  const WEAK_BASE_CONJUGATE_ACID_PKA=9.25;
  const INITIAL_VOLUME_ML=25;
  const weakAcidKa=10**(-WEAK_ACID_PKA);
  const weakBaseConjugateKa=10**(-WEAK_BASE_CONJUGATE_ACID_PKA);

  function validConcentrations(titrantM,analyteM,analyteVolumeMl){
    return Number.isFinite(titrantM)&&titrantM>0&&
      Number.isFinite(analyteM)&&analyteM>0&&
      Number.isFinite(analyteVolumeMl)&&analyteVolumeMl>=0;
  }

  function equivalentVolume(titrantM,analyteM,analyteVolumeMl=INITIAL_VOLUME_ML){
    if(!validConcentrations(titrantM,analyteM,analyteVolumeMl)) return null;
    const result=analyteM*analyteVolumeMl/titrantM;
    return Number.isFinite(result)&&result>=0?result:null;
  }

  function solveHydrogenConcentration(chargeBalance,upper){
    let low=1e-16;
    let high=Math.max(1,upper);
    let lowValue=chargeBalance(low);
    let highValue=chargeBalance(high);
    for(let expand=0;highValue<0&&expand<20;expand++){
      high*=2;
      highValue=chargeBalance(high);
    }
    if(!Number.isFinite(lowValue)||!Number.isFinite(highValue)||lowValue>0||highValue<0) return null;
    for(let iteration=0;iteration<120;iteration++){
      const mid=(low+high)/2;
      const value=chargeBalance(mid);
      if(!Number.isFinite(value)) return null;
      if(value>0) high=mid;
      else low=mid;
    }
    const hydrogen=(low+high)/2;
    return Number.isFinite(hydrogen)&&hydrogen>0?hydrogen:null;
  }

  function calcPH(volumeMl,type,titrantM,analyteM,analyteVolumeMl=INITIAL_VOLUME_ML){
    if(!validConcentrations(titrantM,analyteM,analyteVolumeMl)||
       analyteVolumeMl<=0||
       !Number.isFinite(volumeMl)||volumeMl<0||
       !['strong-strong','weak-strong','strong-weak'].includes(type)) return null;

    const totalVolume=analyteVolumeMl+volumeMl;
    const analyteMoles=analyteM*analyteVolumeMl;
    const titrantMoles=titrantM*volumeMl;
    if(!Number.isFinite(totalVolume)||totalVolume<=0||
       !Number.isFinite(analyteMoles)||!Number.isFinite(titrantMoles)) return null;

    if(type==='strong-strong'){
      const excessHydroxide=(analyteMoles-titrantMoles)/totalVolume;
      const root=Math.sqrt(excessHydroxide**2+4*KW);
      if(excessHydroxide>=0){
        const hydroxide=(excessHydroxide+root)/2;
        return hydroxide>0?14+Math.log10(hydroxide):null;
      }
      const hydrogen=(-excessHydroxide+root)/2;
      return hydrogen>0?-Math.log10(hydrogen):null;
    }

    const analyteConcentration=analyteMoles/totalVolume;
    const titrantConcentration=titrantMoles/totalVolume;
    let hydrogen;
    if(type==='weak-strong'){
      hydrogen=solveHydrogenConcentration(h=>
        h+titrantConcentration-KW/h-
        analyteConcentration*weakAcidKa/(weakAcidKa+h),
      analyteConcentration+titrantConcentration+1);
    }else{
      hydrogen=solveHydrogenConcentration(h=>
        h+analyteConcentration*h/(h+weakBaseConjugateKa)-KW/h-titrantConcentration,
      analyteConcentration+titrantConcentration+1);
    }
    return hydrogen===null?null:-Math.log10(hydrogen);
  }

  return {
    INITIAL_VOLUME_ML,
    WEAK_ACID_PKA,
    WEAK_BASE_CONJUGATE_ACID_PKA,
    equivalentVolume,
    calcPH
  };
});
