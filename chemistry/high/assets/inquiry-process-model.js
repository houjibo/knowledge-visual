(function (root) {
  'use strict';
  const conditions = {
    concentration: { a: '0.5 mol/L 醋酸', b: '1.0 mol/L 醋酸', times: [[42,44,43],[23,24,22]],
      controls: '碳酸钙质量、颗粒大小、溶液体积、温度和搅拌条件相同' },
    area: { a: '较大颗粒碳酸钙', b: '较小颗粒碳酸钙', times: [[41,43,42],[21,22,20]],
      controls: '碳酸钙质量、醋酸浓度、溶液体积、温度和搅拌条件相同' }
  };
  function run(variable) {
    if (!Object.prototype.hasOwnProperty.call(conditions, variable)) throw new RangeError('Unknown variable');
    const c = conditions[variable];
    return {a:c.a,b:c.b,controls:c.controls,times:c.times.map(row=>row.slice()),
      means:c.times.map(row=>row.reduce((a,b)=>a+b,0)/row.length)};
  }
  const api={run};
  if (typeof module !== 'undefined' && module.exports) module.exports=api;
  else root.InquiryProcessModel=api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
