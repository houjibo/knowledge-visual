(function(root,factory){
  const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KVRationalBehavior=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const cases=Object.freeze([
    {text:'配送规划的目标是最短用时。示例中的人选了熟悉的路线。',actions:[['熟悉路线',12],['另一条路线',8]],human:0},
    {text:'排班规划按给定分数越高越好。示例中的人选择第一项。',actions:[['第一项',9],['第二项',7]],human:0},
    {text:'设备调度按预计总耗时越少越好。示例中的人选择第二项。',actions:[['第一项',6],['第二项',10],['第三项',8]],human:1},
    {text:'检索按给定相关性分数越高越好。示例中的人选择第三项。',actions:[['第一项',5],['第二项',9],['第三项',7]],human:2},
    {text:'路线按预计耗时越少越好，两条路线同为最短。示例中的人选择第一条。',actions:[['第一条',5],['第二条',5]],human:0}
  ].map((c,i)=>Object.freeze({...c,lower:[0,2,4].includes(i),actions:Object.freeze(c.actions.map(Object.freeze))})));
  function item(i){if(!Number.isInteger(i)||!cases[i])throw new RangeError('请选择案例。');return cases[i];}
  function best(i){const c=item(i),v=c.actions.map(a=>a[1]),target=c.lower?Math.min(...v):Math.max(...v);return v.flatMap((x,j)=>x===target?[j]:[]);}
  function classify(i,j){
    const c=item(i);if(!Number.isInteger(j)||j<0||j>=c.actions.length)throw new RangeError('请选择动作。');
    const human=j===c.human,optimal=best(i).includes(j);
    return human?(optimal?'both':'human'):(optimal?'optimal':'neither');
  }
  return Object.freeze({cases,item,best,classify});
});
