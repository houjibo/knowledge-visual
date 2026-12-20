(function (root) {
  'use strict';
  const cases = {
    stations: {name:'两站间行驶', train:120, span:12000, kind:'stations'},
    platform: {name:'完全通过站台', train:120, span:180, kind:'passage'},
    tunnel: {name:'完全通过隧道', train:120, span:450, kind:'passage'}
  };
  function analyze(id) {
    const c=cases[id];
    if (!c) throw new Error('未知情境');
    const passage=c.kind==='passage';
    return {...c, model:passage?'extended':'point', evidence:passage?'both-lengths':'same-front',
      distance:passage?c.span+c.train:c.span, pointDistance:c.span,
      explanation:passage
        ? '从车头进入到车尾离开，车头还要走过列车长度。忽略车长会少算 '+c.train+' m。'
        : '以车头经过两站标记为起止，所求距离由两个标记确定。车长不影响这一段车头位移。'};
  }
  const api={cases,analyze};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  root.KVParticleArgument=api;
})(typeof globalThis!=='undefined'?globalThis:this);
