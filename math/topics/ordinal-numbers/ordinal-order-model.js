(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OrdinalOrderModel = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const rows = {
    original: ['苹果', '梨', '桃', '橘子', '香蕉'],
    front: ['葡萄', '苹果', '梨', '桃', '橘子', '香蕉'],
    removed: ['苹果', '梨', '桃', '橘子']
  };
  function describe({row, direction}) {
    if (!Object.hasOwn(rows, row) || !['left', 'right'].includes(direction)) {
      throw new RangeError('invalid queue');
    }
    const items = rows[row].slice();
    const index = items.indexOf('梨');
    return {items, total: items.length, position: direction === 'left' ? index + 1 : items.length - index};
  }
  function check(scenario, total, position) {
    const answer = describe(scenario);
    const parse = value => typeof value === 'string' && /^\d+$/.test(value.trim()) ? Number(value.trim()) : NaN;
    return {totalCorrect: parse(total) === answer.total, positionCorrect: parse(position) === answer.position, answer};
  }
  return {describe, check};
});
