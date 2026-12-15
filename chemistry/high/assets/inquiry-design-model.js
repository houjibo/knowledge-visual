(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.HighChemistryInquiry=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  // Synthetic observations from a common apparatus, measured to the same gas volume.
  const trials=[
    {id:'A',temperature:20,size:'整片',mass:1,water:50,stirring:'不搅拌',seconds:60},
    {id:'B',temperature:35,size:'整片',mass:1,water:50,stirring:'不搅拌',seconds:35},
    {id:'C',temperature:35,size:'碎片',mass:1,water:50,stirring:'不搅拌',seconds:18},
    {id:'D',temperature:20,size:'碎片',mass:1,water:50,stirring:'不搅拌',seconds:30}
  ];
  const methods=[
    {id:'filter',label:'过滤'},
    {id:'evaporate',label:'蒸发结晶'},
    {id:'distill',label:'蒸馏'},
    {id:'settle',label:'静置后只取上层液体'}
  ];
  const tasks={
    temperature:{
      name:'比较水温',prompt:'探究水温对产生 10 mL 二氧化碳所需时间的影响。各组使用相同装置和同种泡腾片。',
      fields:[
        {id:'pair',label:'选择用于比较的两组',options:['AB','AC','AD','BC'].map(id=>({id,label:id[0]+' 与 '+id[1]})),answer:'AB'},
        {id:'control',label:'应保持相同的条件',options:[
          {id:'size',label:'药片质量、形态、水量、搅拌条件和装置'},
          {id:'temperature',label:'水温，其余条件均可改变'},
          {id:'time',label:'收集气体所需时间'}
        ],answer:'size'},
        {id:'evidence',label:'根据记录可以得出什么结论',options:[
          {id:'shorter',label:'在这两组条件下，较高水温对应的收集时间更短'},
          {id:'longer',label:'较高水温对应的收集时间更长'},
          {id:'all',label:'任何反应升温都会使速率翻倍'}
        ],answer:'shorter'}
      ],
      explanation:'A、B 仅水温不同，达到相同气体体积分别用时 60 s 和 35 s。结论限于这组模拟条件。'
    },
    size:{
      name:'比较药片形态',prompt:'探究药片形态对产生 10 mL 二氧化碳所需时间的影响。各组使用相同装置和同种泡腾片。',
      fields:[
        {id:'pair',label:'选择用于比较的两组',options:['AB','AC','AD','BD'].map(id=>({id,label:id[0]+' 与 '+id[1]})),answer:'AD'},
        {id:'control',label:'应保持相同的条件',options:[
          {id:'size',label:'药片形态，其余条件均可改变'},
          {id:'mass',label:'药片质量、水温、水量、搅拌条件和装置'},
          {id:'time',label:'收集气体所需时间'}
        ],answer:'mass'},
        {id:'evidence',label:'根据记录可以得出什么结论',options:[
          {id:'shorter',label:'在这两组条件下，碎片达到目标气体体积更快'},
          {id:'longer',label:'整片达到目标气体体积更快'},
          {id:'all',label:'碎片产生的二氧化碳总量一定更多'}
        ],answer:'shorter'}
      ],
      explanation:'A、D 的水温、质量等相同，形态不同。达到 10 mL 分别用时 60 s 和 30 s，不能由此判断最终产气总量。'
    },
    salt:{
      name:'分离食盐与沙',prompt:'已知食盐可溶于水，沙不溶于水。现有食盐和沙的混合物，目标是分别回收固体食盐和沙。假定食盐已溶解于水。',
      fields:[
        {id:'first',label:'先选分离方法',options:methods,answer:'filter'},
        {id:'second',label:'从滤液中回收食盐',options:methods,answer:'evaporate'},
        {id:'reason',label:'选择依据',options:[
          {id:'solubility',label:'沙不溶于水，食盐溶在水中；蒸发水可得到盐晶体'},
          {id:'size',label:'滤纸能拦住溶解的盐离子'},
          {id:'density',label:'食盐和沙都不溶于水，只靠密度差即可得到纯盐'}
        ],answer:'solubility'}
      ],
      explanation:'过滤可将不溶的沙与盐溶液分开。对滤液采用蒸发结晶可回收食盐，普通过滤不能截留溶解的盐。'
    },
    water:{
      name:'从盐水回收水',prompt:'已知盐水中的食盐已溶解。目标是回收水，假定盐不挥发且无液滴夹带。',
      fields:[
        {id:'method',label:'选择分离方法',options:methods,answer:'distill'},
        {id:'reason',label:'选择依据',options:[
          {id:'volatile',label:'水可汽化并冷凝，盐主要留在原容器中'},
          {id:'filter',label:'滤纸可以除去溶解的食盐'},
          {id:'evaporate',label:'只让水蒸发就能收集到液态水'}
        ],answer:'volatile'}
      ],
      explanation:'蒸馏利用水与盐的挥发性差异并收集冷凝水。单独蒸发适合回收盐，不能收集逸出的水。'
    }
  };
  function check(id,answers){
    const task=Object.hasOwn(tasks,id)?tasks[id]:null;
    if(!task||!answers||typeof answers!=='object') return null;
    const fields=task.fields.map(f=>({
      id:f.id,correct:f.options.some(o=>o.id===answers[f.id])&&answers[f.id]===f.answer
    }));
    const correct=fields.every(f=>f.correct);
    return {correct,fields,explanation:correct?task.explanation:''};
  }
  return {trials,tasks,check};
});
