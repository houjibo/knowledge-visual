(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVInverseJourney = model;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const routes = {
    coach: {name: '校外观察车', record: '观察车从学校开到观测点', speed: 30, hours: 3, speeds: [45, 60, 36]},
    boat: {name: '河道测量船', record: '测量船从码头开到采样点', speed: 12, hours: 2, speeds: [8, 16, 6]},
  };

  function normalize(value) {
    return String(value).normalize('NFKC').trim().toLowerCase()
      .replace(/[×·]/g, '*').replace(/[÷⁄]/g, '/').replace(/−/g, '-');
  }

  // A product of numbers and v is exactly a rational coefficient times v to an integer power.
  // Comparing these parts tests every allowed speed, including speeds absent from the table.
  function parseProduct(source) {
    if (!source || source.length > 80) return null;
    const tokens = source.match(/\d+(?:\.\d*)?|\.\d+|\S/g) || [];
    let cursor = 0;

    function factor() {
      const token = tokens[cursor++];
      if (token === '+' || token === '-') {
        const value = factor();
        if (value && token === '-') value.top = -value.top;
        return value;
      }
      if (token === '(') {
        const inside = product();
        return tokens[cursor++] === ')' ? inside : null;
      }
      if (token === 'v') return {top: 1n, bottom: 1n, power: 1};
      if (!token || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) return null;
      const [whole, decimals = ''] = token.split('.');
      return {top: BigInt(whole + decimals), bottom: 10n ** BigInt(decimals.length), power: 0};
    }

    function product() {
      const value = factor();
      while (value && (tokens[cursor] === '*' || tokens[cursor] === '/')) {
        const divide = tokens[cursor++] === '/';
        const next = factor();
        if (!next || (divide && next.top === 0n)) return null;
        value.top *= divide ? next.bottom : next.top;
        value.bottom *= divide ? next.top : next.bottom;
        value.power += divide ? -next.power : next.power;
      }
      return value;
    }

    const result = product();
    return cursor === tokens.length ? result : null;
  }

  function checkExpression(route, raw) {
    const source = normalize(raw);
    if (!source) return 'empty';
    const value = parseProduct(source.replace(/^t\s*=\s*/, ''));
    if (!value) return 'format';
    const distance = BigInt(route.speed * route.hours);
    return value.power === -1 && value.top === distance * value.bottom ? 'correct' : 'incorrect';
  }

  function checkTime(route, speed, raw) {
    const source = normalize(raw);
    if (!source) return 'empty';
    if (!route.speeds.includes(speed) || !/^(?:\d+(?:\.\d*)?|\.\d+)(?:\s*\/\s*(?:\d+(?:\.\d*)?|\.\d+))?$/.test(source)) return 'format';
    const value = parseProduct(source);
    if (!value) return 'format';
    return value.top * BigInt(speed) === BigInt(route.speed * route.hours) * value.bottom ? 'correct' : 'incorrect';
  }

  return {routes, checkExpression, checkTime};
});
