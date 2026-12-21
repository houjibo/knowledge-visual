(function(root){
  'use strict';
  const cases=[
    {name:'水箱排水',input:'排水时间（分）',output:'剩余水量（升）',constant:'每分钟排水 2 升',
      rule:'12 − 2x',max:6,continuous:true,step:-2,start:12,trend:'decrease'},
    {name:'储物柜计费',input:'存放物品件数',output:'当天总费用（元）',constant:'每天固定 5 元，每件物品另收 3 元',
      rule:'5 + 3x',max:5,continuous:false,step:3,start:5,trend:'increase'}
  ];
  function solve(index,x) {
    if(!Number.isInteger(index)||index<0||index>=cases.length) throw new RangeError('Unknown case');
    const c=cases[index];
    if(!Number.isFinite(x)||x<0||x>c.max||(!c.continuous&&!Number.isInteger(x))) throw new RangeError('Outside domain');
    return {...c,value:c.start+c.step*x,points:Array.from({length:c.max+1},(_,i)=>[i,c.start+c.step*i])};
  }
  const api={solve,caseCount:cases.length};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  else root.FunctionConceptsModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
