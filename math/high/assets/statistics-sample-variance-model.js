(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.KVSampleVariance = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  'use strict';
  const population = Object.freeze([2,4,4,6,6,8,3,7,5,5]);
  const cases = Object.freeze([
    Object.freeze({name:'样本甲', ids:Object.freeze([2,3,4,5])}),
    Object.freeze({name:'样本乙', ids:Object.freeze([1,2,4,6])}),
    Object.freeze({name:'样本丙', ids:Object.freeze([7,8,9,10])})
  ]);
  function snapshot(index) {
    if (!Number.isInteger(index) || !cases[index]) throw new RangeError('请选择一个给定样本。');
    const item=cases[index], values=item.ids.map(id=>population[id-1]), n=values.length;
    const mean=values.reduce((a,b)=>a+b,0)/n;
    const deviations=values.map(x=>x-mean), squares=deviations.map(x=>x*x);
    const sumSquares=squares.reduce((a,b)=>a+b,0);
    return {name:item.name,ids:[...item.ids],values,n,mean,deviations,squares,sumSquares,variance:sumSquares/n};
  }
  function checkMean(index, value) {
    const s=snapshot(index);
    return typeof value==='number' && Number.isFinite(value) && value===s.mean;
  }
  function checkVariance(index, mean, sumSquares, variance) {
    const s=snapshot(index);
    return checkMean(index,mean) && typeof sumSquares==='number' && Number.isFinite(sumSquares) &&
      typeof variance==='number' && Number.isFinite(variance) && sumSquares===s.sumSquares && variance===s.variance;
  }
  return Object.freeze({population,cases,snapshot,checkMean,checkVariance});
});
