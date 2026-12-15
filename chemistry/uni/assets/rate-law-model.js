(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.RateLawModel = model;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const experiments = [
    {id:1, a:0.1, b:0.1, rate:0.02}, {id:2, a:0.2, b:0.1, rate:0.08},
    {id:3, a:0.1, b:0.2, rate:0.04}, {id:4, a:0.2, b:0.2, rate:0.16}
  ];
  const close = (a,b) => Math.abs(a-b) <= 1e-10 * Math.max(1,Math.abs(a),Math.abs(b));
  function candidate(m,n) {
    if (!Number.isInteger(m) || !Number.isInteger(n) || m<0 || n<0 || m>3 || n>3) return null;
    const ks = experiments.map(e => e.rate / (e.a**m * e.b**n));
    return {m,n,k:ks[0],order:m+n,consistent:ks.every(k => close(k,ks[0]))};
  }
  function predict(m,n,a,b) {
    const c = candidate(m,n);
    if (!c || !c.consistent || !Number.isFinite(a) || !Number.isFinite(b) || a<0 || b<0) return null;
    return c.k * a**m * b**n;
  }
  function numeric(value) {
    if (typeof value !== 'string' && typeof value !== 'number') return null;
    const text = String(value).trim();
    return /^(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)$/.test(text) && Number.isFinite(Number(text)) ? Number(text) : null;
  }
  function check(m,n,k,unit,rate) {
    const c = candidate(m,n);
    if (!c || !c.consistent) return 'orders';
    if (numeric(k) === null || !close(numeric(k),c.k)) return 'constant';
    if (unit !== 'L2-mol-2-s-1') return 'units';
    if (numeric(rate) === null || !close(numeric(rate),predict(m,n,0.3,0.1))) return 'prediction';
    return 'correct';
  }
  // Simple disappearance laws with [A]0 = 1 mol/L and order-specific k = 0.1.
  function integrated(order,t) {
    if (![0,1,2].includes(order) || !Number.isFinite(t) || t<0 || t>10) return null;
    if (order===0) return Math.max(0,1-0.1*t);
    if (order===1) return Math.exp(-0.1*t);
    return 1/(1+0.1*t);
  }
  return {experiments,close,candidate,predict,numeric,check,integrated};
});
