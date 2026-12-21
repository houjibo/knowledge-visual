/* One slot is 0.1 m. Compare integer tenths of N·m, never rounded labels. */
(function (root) {
  'use strict';
  const start = () => ({ left: 4, right: 2, forceL: 4, forceR: 6 });
  const playground = () => ({ left: 2, right: 3, forceL: 3, forceR: 3 });
  const transfer = () => ({ left: 3, right: 3, forceL: 6, forceR: 4 });
  const directions = { left: '左端下沉', right: '右端下沉', even: '保持平衡' };
  function measure({ left, right, forceL, forceR }) {
    if (![left, right].every(i => Number.isInteger(i) && i >= 1 && i <= 5) ||
        ![forceL, forceR].every(n => Number.isInteger(n) && n >= 1 && n <= 8)) {
      throw new RangeError('格数须为 1 至 5，力须为 1 至 8 N。');
    }
    const L = forceL * left, R = forceR * right;
    const direction = L === R ? 'even' : L > R ? 'left' : 'right';
    return { L, R, direction, label: directions[direction] };
  }
  function grade(position, reason) {
    if (!['moments', 'distance', 'force'].includes(reason)) return 'incomplete';
    const {direction} = measure({ ...transfer(), left: position });
    if (direction !== 'even') return direction;
    return reason === 'moments' ? 'correct' : 'reason';
  }
  const api = { start, playground, transfer, measure, grade, directions };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LeverModel = api;
})(globalThis);
