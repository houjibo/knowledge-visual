(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.KVLearningTypes=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const cases=Object.freeze([
    Object.freeze({text:'路线规划器按人工写好的地图与搜索规则寻找路径，运行中不从数据学习。',type:'ai',reason:'search'}),
    Object.freeze({text:'房价模型从历史成交数据拟合线性回归系数，再预测新房价。',type:'ml',reason:'fit'}),
    Object.freeze({text:'图像分类器用标注照片训练多层神经网络，再识别新照片。',type:'deep',reason:'layers'}),
    Object.freeze({text:'电子表格按固定公式将两格数字相加，没有智能推理或学习任务。',type:'none',reason:'arithmetic'}),
    Object.freeze({text:'产品介绍只写着“智能助手”，没有说明任务、规则、训练或模型结构。',type:'unknown',reason:'missing'}),
    Object.freeze({text:'应用调用已用多层神经网络训练好的语音模型完成转写，当前只做推理。',type:'deep',reason:'pretrained'})
  ]);
  function item(index){
    if(!Number.isInteger(index)||!cases[index])throw new RangeError('请选择给定案例。');
    return cases[index];
  }
  function check(index,type,reason){
    const c=item(index);
    return {typeCorrect:type===c.type,reasonCorrect:reason===c.reason};
  }
  return Object.freeze({cases,item,check});
});
