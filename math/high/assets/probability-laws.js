(function () {
  'use strict';
  const el=id=>document.getElementById('law'+id);
  const groups=['Union','Intersection','Complement'];
  const numbers=[1,2,3,4,5,6];
  if(typeof ProbabilityLawsModel==='undefined') {
    el('Feedback').textContent='模型未加载，请刷新页面重试。'; return;
  }
  let current;
  function reset() {
    current=ProbabilityLawsModel.solve(Number(el('Case').value));
    el('Definition').textContent=current.a+'，'+current.b+'。';
    el('Feedback').textContent='选择每组事件包含的点，再填写各概率的分子。';
    el('Explanation').hidden=true;
    for(const group of groups) {
      const grid=el(group); grid.replaceChildren();
      el(group+'Count').value='';
      for(const n of numbers) {
        const button=document.createElement('button');
        button.type='button'; button.textContent=String(n);
        button.setAttribute('aria-label',({Union:'并集',Intersection:'交集',Complement:'A 的对立事件'})[group]+'中的 '+n);
        button.setAttribute('aria-pressed','false');
        button.addEventListener('click',()=>{
          button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
          el('Explanation').hidden=true;
        });
        grid.append(button);
      }
    }
    el('Overlap').value='';
  }
  el('Case').addEventListener('change',reset);
  el('Fields').addEventListener('input',()=>{el('Explanation').hidden=true;});
  el('Check').addEventListener('click',()=>{
    const key={Union:'union',Intersection:'intersection',Complement:'complement'};
    for(const group of groups) {
      const chosen=[...el(group).children].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>Number(b.textContent));
      if(chosen.join(',')!==current[key[group]].join(',')) {
        el('Feedback').textContent='检查样本点。并集至少满足一个事件，交集同时满足两个事件，对立事件不属于 A。'; return;
      }
    }
    if(groups.some(group=>el(group+'Count').value==='' || Number(el(group+'Count').value)!==current[key[group]].length)
        || el('Overlap').value==='' || Number(el('Overlap').value)!==current.intersection.length) {
      el('Feedback').textContent='样本点选择正确。每点等可能，概率分子是对应点数；相加时要减去重复计数的交集。'; return;
    }
    const a=current.A.length,b=current.B.length,i=current.intersection.length,u=current.union.length;
    el('Explanation').textContent='P(A∪B) = P(A) + P(B) − P(A∩B) = '+a+'/6 + '+b+'/6 − '+i+'/6 = '+u+'/6。 '+
      'P(A 的对立事件) = 1 − P(A) = '+(6-a)+'/6。 '+
      (i===0?'两事件互斥，可以直接相加。':'两事件有公共样本点，直接相加会重复计算。');
    el('Explanation').hidden=false;
    el('Feedback').textContent='计数与概率一致。所有概率均在 0 到 1 之间。';
  });
  reset(); el('Fields').disabled=false; el('Case').disabled=false;
})();
