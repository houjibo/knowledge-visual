(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.TuringTestModel=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const option=(id,label)=>({id,label});
  const cases=[
    {
      id:'text',title:'文字对话',
      description:'询问者知道两位对话者中一位是人、一位是程序。两者身份用 X、Y 隐去，询问者只能通过文字提问。',
      record:['一位询问者交谈后把程序判为人。','这是一轮模拟记录，双方回答均为文字。'],
      questions:[
        {key:'claim',label:'这次记录支持什么？',answer:'limited',options:[
          option('mind','程序已经被证明有意识'),option('limited','这位询问者在这轮中未正确识别程序'),option('all','所有询问者都会被程序误导')]},
        {key:'reason',label:'判断依据',answer:'single',options:[
          option('single','一轮文字对话只提供本轮行为证据'),option('voice','文字能直接测量声音特征'),option('proof','身份误判足以证明所有能力')]}
      ],explanation:'文字模仿游戏考察给定条件下的对话表现。一次误判无法推及其他询问者或证明意识。'
    },
    {
      id:'voice',title:'声音暴露身份',
      description:'研究者声称在比较对话表现。询问者直接听到一方的原声，另一方的合成音有明显提示音。',
      record:['询问者仅凭提示音就识别了程序。','文字回答内容未单独记录。'],
      questions:[
        {key:'claim',label:'如何改进比较？',answer:'text',options:[
          option('more','保留提示音并增加同一询问者的次数'),option('text','隐藏身份线索，使用同样的文字通道'),option('loud','提高双方音量')]},
        {key:'reason',label:'判断依据',answer:'confound',options:[
          option('proof','识别正确证明程序没有推理能力'),option('confound','声音提示干扰了对文字对话表现的判断'),option('identity','只要匿名，任何通道都没有干扰')]}
      ],explanation:'提示音提供了身份线索。统一文字通道有助于控制这项干扰，仍需记录提问和判断条件。'
    },
    {
      id:'repeated',title:'比较多轮记录',
      description:'同一模拟程序在两种评估中接受文字询问。第二组使用随机身份分配和独立询问者，时长相同。',
      record:['第一组：1 轮，询问者正确识别 1 次。','第二组：40 轮，询问者正确识别 32 次。'],
      questions:[
        {key:'claim',label:'怎样概括第二组？',answer:'rate',options:[
          option('rate','这组正确识别率为 80%，结论限于该设置'),option('pass','程序已在任何测试中通过图灵测试'),option('none','两组都无法计算正确识别率')]},
        {key:'reason',label:'判断依据',answer:'sample',options:[
          option('universal','80% 是图灵规定的普遍通过线'),option('sample','32 ÷ 40 = 80%；比较还需考虑样本与设置'),option('small','第一组一次正确足以证明总体正确率为 100%')]}
      ],explanation:'32/40 为 80%。重复、随机分配和独立询问有助于评估结果；样本和任务范围仍限制推断。图灵的预测条件并非统一通过标准。'
    },
    {
      id:'room',title:'中文房间思想实验',
      description:'思想实验设想一位不懂中文的人按照规则处理中文符号，输出看似恰当的回答。讨论者对理解发生在哪里有不同看法。',
      record:['观察者只看到符号输入和输出。','有人质疑个人理解，也有人认为应考察包含规则和过程的整个系统。'],
      questions:[
        {key:'claim',label:'记录能支持什么？',answer:'debate',options:[
          option('no','逻辑上证明任何机器都不可能理解'),option('debate','行为表现与理解之间的关系仍有争论'),option('yes','恰当输出必然证明操作者理解中文')]},
        {key:'reason',label:'判断依据',answer:'system',options:[
          option('system','个人与整个系统的理解主张需要分别论证'),option('score','输出正确率直接测量意识'),option('voice','思想实验要求记录声音')]}
      ],explanation:'中文房间提出对符号处理与理解关系的质疑。系统回应等反驳讨论整个系统是否理解。思想实验本身没有解决争论。'
    },
    {
      id:'scope',title:'对话之外的能力',
      description:'一个虚构系统能为网格路线找到最短路径，但不能参加文字对话。研究者想评价其路线规划表现。',
      record:['在给定网格中，路径长度与最短路径基准一致。','系统没有文字对话接口。'],
      questions:[
        {key:'claim',label:'应如何评价？',answer:'task',options:[
          option('fail','无法对话说明系统不具备任何智能行为'),option('task','可用路径基准评价规划任务，无法由此判断对话表现'),option('pass','最短路径证明系统通过文字模仿游戏')]},
        {key:'reason',label:'判断依据',answer:'different',options:[
          option('different','任务表现和模仿对话检验不同能力'),option('human','所有智能系统都必须像人一样交谈'),option('single','一次规划成功证明所有场景都最优')]}
      ],explanation:'图灵测试关注特定形式的行为。规划可以用路径质量等任务指标检验，结果不能自动推广到对话或所有环境。'
    }
  ];
  function evaluate(id,answers){
    const c=cases.find(x=>x.id===id);
    if(!c||!answers||typeof answers!=='object') return null;
    const results=c.questions.map(q=>({key:q.key,correct:answers[q.key]===q.answer}));
    const correct=results.every(x=>x.correct);
    return {correct,results,explanation:correct?c.explanation:''};
  }
  return {cases,evaluate};
});
