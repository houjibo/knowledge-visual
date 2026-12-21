(function (root) {
  'use strict';
  const cases = [
    {label:'偶数与大于 3',a:'A 为偶数',b:'B 大于 3',A:[2,4,6],B:[4,5,6]},
    {label:'奇数与偶数',a:'A 为奇数',b:'B 为偶数',A:[1,3,5],B:[2,4,6]},
    {label:'不大于 4 与不小于 3',a:'A 不大于 4',b:'B 不小于 3',A:[1,2,3,4],B:[3,4,5,6]},
    {label:'3 的倍数与 6',a:'A 是 3 的倍数',b:'B 是 6',A:[3,6],B:[6]},
    {label:'不可能事件与偶数',a:'A 大于 6',b:'B 为偶数',A:[],B:[2,4,6]}
  ];
  const space=[1,2,3,4,5,6];
  function solve(index) {
    if (!Number.isInteger(index) || index<0 || index>=cases.length) throw new RangeError('Unknown case');
    const c=cases[index];
    return {label:c.label,a:c.a,b:c.b,A:c.A.slice(),B:c.B.slice(),
      union:space.filter(n=>c.A.includes(n)||c.B.includes(n)),
      intersection:space.filter(n=>c.A.includes(n)&&c.B.includes(n)),
      complement:space.filter(n=>!c.A.includes(n))};
  }
  const api={solve,caseCount:cases.length};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  else root.ProbabilityLawsModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
