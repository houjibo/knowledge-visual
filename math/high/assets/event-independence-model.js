/* Ordered draws of distinct, equally likely balls. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EventIndependenceModel = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const balls = ['红1', '红2', '蓝1', '蓝2'];
  const events = {
    firstRed: (a, b) => a.startsWith('红'),
    secondRed: (a, b) => b.startsWith('红'),
    firstBlue: (a, b) => a.startsWith('蓝'),
    secondBlue: (a, b) => b.startsWith('蓝')
  };
  const cases = [
    {name:'放回 · 第一次红与第二次红', replace:true, a:'firstRed', b:'secondRed'},
    {name:'不放回 · 第一次红与第二次红', replace:false, a:'firstRed', b:'secondRed'},
    {name:'不放回 · 第一次红与第二次蓝', replace:false, a:'firstRed', b:'secondBlue'},
    {name:'放回 · 第一次红与第一次蓝', replace:true, a:'firstRed', b:'firstBlue'}
  ];
  const labels = {firstRed:'第一次摸到红球', secondRed:'第二次摸到红球',
    firstBlue:'第一次摸到蓝球', secondBlue:'第二次摸到蓝球'};
  function calculate(index) {
    if (!Number.isInteger(index) || index < 0 || index >= cases.length) return null;
    const c = cases[index], cells = [];
    let total = 0, a = 0, b = 0, both = 0;
    for (const first of balls) {
      const row = [];
      for (const second of balls) {
        if (!c.replace && first === second) { row.push(null); continue; }
        const inA = events[c.a](first, second), inB = events[c.b](first, second);
        row.push({first, second, inA, inB});
        total++; if (inA) a++; if (inB) b++; if (inA && inB) both++;
      }
      cells.push(row);
    }
    return {...c, labelA:labels[c.a], labelB:labels[c.b], balls:[...balls], cells, total, aCount:a, bCount:b,
      bothCount:both, independent:both * total === a * b, exclusive:both === 0};
  }
  function matchesFraction(value, numerator, denominator) {
    if (typeof value !== 'string' || !Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator) || denominator <= 0) return false;
    const match = /^(\d{1,6})(?:\/(\d{1,6})|\.(\d{1,6}))?$/.exec(value.trim());
    if (!match) return false;
    const n = Number(match[1]), d = match[2] ? Number(match[2]) : 10 ** (match[3] || '').length;
    const scaled = match[3] ? n * d + Number(match[3]) : n;
    return d > 0 && scaled * denominator === numerator * d;
  }
  return {count:cases.length, calculate, matchesFraction};
});
