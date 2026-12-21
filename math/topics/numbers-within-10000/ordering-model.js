/* Small fixed sets for comparing whole numbers by place value. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.NumberOrderingModel = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const sets = [
    [2304,2340,2304,2299], [99,100,999,1000],
    [4702,4790,4710,4702], [5006,5006,5060,5600]
  ];
  const places = ['千位','百位','十位','个位'];
  function get(index) {
    if (!Number.isInteger(index) || index < 0 || index >= sets.length) return null;
    const numbers = [...sets[index]], [a,b] = numbers;
    let reason = 'same';
    if (a !== b) {
      if (String(a).length !== String(b).length) reason = 'length';
      else {
        const left = String(a).padStart(4,'0'), right = String(b).padStart(4,'0');
        reason = places[[...left].findIndex((digit,i) => digit !== right[i])];
      }
    }
    return {numbers, pair:[a,b], sign:a < b ? '<' : a > b ? '>' : '=', reason};
  }
  function sorted(numbers, direction) {
    if (!Array.isArray(numbers) || numbers.length !== 4 ||
        !numbers.every(n => Number.isInteger(n) && n >= 0 && n <= 9999) ||
        !['asc','desc'].includes(direction)) return null;
    return [...numbers].sort((a,b) => direction === 'asc' ? a-b : b-a);
  }
  return {count:sets.length, get, sorted};
});
