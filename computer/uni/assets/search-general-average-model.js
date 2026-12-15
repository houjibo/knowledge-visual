(function(root,factory){
  'use strict';
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.SearchGeneralAverageModel=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const MAX_SIZE=1000000;
  function gcd(a,b){while(b){const r=a%b;a=b;b=r;}return a;}
  function ratio(a,b){
    const g=gcd(a,b);
    return {numerator:String(a/g),denominator:String(b/g)};
  }
  function analyze(size,successQuarters){
    if(!Number.isInteger(size)||size<1||size>MAX_SIZE||!Number.isInteger(successQuarters)||
      successQuarters<0||successQuarters>4) return null;
    const n=BigInt(size),p=BigInt(successQuarters),h=Math.floor(Math.log2(size));
    // The balanced midpoint tree has full levels 0..h-1 and a final level h.
    const foundSum=BigInt(h+1)*n-2n**BigInt(h+1)+BigInt(h+2);
    const missingSum=foundSum+n;
    const linear=ratio(p*(n+1n)+(4n-p)*2n*n,8n);
    const binary=ratio(p*foundSum*(n+1n)+(4n-p)*missingSum*n,4n*n*(n+1n));
    return {size,successQuarters,h,foundSum:String(foundSum),missingSum:String(missingSum),
      found:{linear:ratio(n+1n,2n),binary:ratio(foundSum,n)},
      missing:{linear:ratio(n,1n),binary:ratio(missingSum,n+1n)},linear,binary};
  }
  function parseFraction(text){
    if(typeof text!=='string'||!/^\d{1,18}(\/\d{1,18})?$/.test(text.trim())) return null;
    const [a,b='1']=text.trim().split('/'),numerator=BigInt(a),denominator=BigInt(b);
    return denominator>0n?{numerator,denominator}:null;
  }
  function matches(text,expected){
    const value=parseFraction(text);
    return !!value&&!!expected&&value.numerator*BigInt(expected.denominator)===BigInt(expected.numerator)*value.denominator;
  }
  return {MAX_SIZE,analyze,parseFraction,matches};
});
