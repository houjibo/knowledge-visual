(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.KVComplexArithmetic = api;
})(typeof globalThis === 'undefined' ? this : globalThis, function () {
  'use strict';

  function fraction(numerator, denominator) {
    let n = BigInt(numerator);
    let d = BigInt(denominator);
    if (d === 0n) throw new RangeError('分母为零');
    if (d < 0n) { n = -n; d = -d; }
    let a = n < 0n ? -n : n;
    let b = d;
    while (b !== 0n) [a, b] = [b, a % b];
    return {n: n / a, d: d / a};
  }

  function parse(text) {
    const s = String(text).trim().replaceAll('−', '-');
    if (!s || s.length > 32) return null;
    const ratio = /^([+-]?\d+)\s*\/\s*([+-]?\d+)$/.exec(s);
    if (ratio) return BigInt(ratio[2]) === 0n ? null : fraction(ratio[1], ratio[2]);
    const decimal = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(s);
    if (!decimal || !(decimal[2] || decimal[3])) return null;
    const places = decimal[3] || '';
    const digits = BigInt((decimal[2] || '0') + places);
    return fraction(decimal[1] === '-' ? -digits : digits, 10n ** BigInt(places.length));
  }

  function calculate(operation, first, second) {
    // Twice a slider component is an integer. The common factor cancels in division.
    const [a, b, c, d] = [first.a, first.b, second.a, second.b].map(value => 2 * value);
    if (![a, b, c, d].every(n => Number.isInteger(n) && Math.abs(n) <= 10)) {
      throw new RangeError('操作数的分量限于 −5 至 5，步长为 0.5');
    }
    if (operation === 'difference') {
      return {real: fraction(a - c, 2), imaginary: fraction(b - d, 2)};
    }
    if (operation !== 'quotient') throw new RangeError('未知运算');
    const denominator = c * c + d * d;
    if (denominator === 0) return null;
    return {
      real: fraction(a * c + b * d, denominator),
      imaginary: fraction(b * c - a * d, denominator),
    };
  }

  function componentText(value) {
    const n = value.n.toString().replace('-', '−');
    return value.d === 1n ? n : n + '/' + value.d;
  }

  function resultText(value) {
    const sign = value.imaginary.n < 0n ? '' : '+';
    return componentText(value.real) + sign + componentText(value.imaginary) + 'i';
  }

  function check(operation, first, second, realText, imaginaryText, claimUndefined) {
    const value = calculate(operation, first, second);
    if (value === null) {
      const reason = first.a === 0 && first.b === 0
        ? '任何复数乘以 0 都等于 0，不能确定唯一的商。'
        : '任何复数乘以 0 都等于 0，不能得到非零的 z₁。';
      return {ok: claimUndefined, message: (claimUndefined ? '判断正确。' : '这里的商无定义。') + reason};
    }
    if (claimUndefined) return {ok: false, message: '除数非零。只要它的两个分量不同时为零，就有唯一的商。请填写两个分量。'};
    const real = parse(realText);
    const imaginary = parse(imaginaryText);
    if (!real || !imaginary) {
      return {ok: false, message: '请检查' + (!real ? '实部' : '虚部') + '。可以输入整数、有限小数或分数，分数的分母须非零。'};
    }
    const realOK = real.n === value.real.n && real.d === value.real.d;
    const imaginaryOK = imaginary.n === value.imaginary.n && imaginary.d === value.imaginary.d;
    if (realOK && imaginaryOK) return {ok: true, value};
    if (operation === 'difference' && real.d === value.real.d && imaginary.d === value.imaginary.d
        && real.n === -value.real.n && imaginary.n === -value.imaginary.n) {
      return {ok: false, message: '方向相反。请从 z₂ 指向 z₁，用终点的分量减去起点的分量。'};
    }
    const progress = realOK ? '实部已对，请再算虚部。' : imaginaryOK ? '虚部已对，请再算实部。' : '请重新检查两个分量。';
    const hint = operation === 'difference'
      ? '实部与实部相减，虚部与虚部相减，留意减去负数时的符号。'
      : '设 z₁ = a+bi，z₂ = c+di。分子分母同乘 c−di 后，实部的分子是 ac+bd，虚部的是 bc−ad，公分母是 c²+d²。';
    return {ok: false, message: progress + hint};
  }

  return Object.freeze({calculate, check, resultText});
});
