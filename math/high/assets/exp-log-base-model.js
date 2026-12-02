(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVExpLogBaseModel = model;
})(typeof window !== 'undefined' ? window : null, function () {
  function inspect(family, rawBase) {
    if (!['exp', 'log'].includes(family)) throw new RangeError('请选择指数或对数函数。');
    const base = Number(rawBase);
    const tenths = Math.round(base * 10);
    if (!Number.isFinite(base) || tenths < 1 || tenths > 50 || Math.abs(base * 10 - tenths) > 1e-8) {
      throw new RangeError('底数须为 0.1～5.0，按 0.1 递增。');
    }
    const valid = tenths !== 10;
    const direction = valid ? tenths > 10 ? 'increasing' : 'decreasing' : 'invalid';
    const point = valid ? family === 'exp' ? 'zero-one' : 'one-zero' : 'none';
    const label = (tenths / 10).toFixed(1);
    const reason = !valid
      ? family === 'exp'
        ? 'a=1 时 1^x=1 是常数式；本页讨论的指数函数要求 a>0 且 a≠1，因此不绘制目标指数曲线。'
        : 'a=1 时 1^y 恒为 1，不能从 x>0 唯一确定 y；log₁(x) 无定义，因此不绘制目标对数曲线。'
      : family === 'exp'
        ? `a=${label}，a^0=1、a^1=${label}，图像恒过 (0,1)。` +
          (direction === 'increasing' ? '对 x₂>x₁，a^(x₂−x₁)>1，所以递增。' : '对 x₂>x₁，0<a^(x₂−x₁)<1，所以递减。')
        : `a=${label}，logₐ(1)=0、logₐ(a)=1，图像恒过 (1,0)。` +
          (direction === 'increasing' ? '它是同底数递增指数函数的反函数，所以递增。' : '它是同底数递减指数函数的反函数，所以递减。');
    return {family, base: tenths / 10, label, valid, direction, point, reason};
  }
  function check(family, base, answer) {
    let result;
    try { result = inspect(family, base); }
    catch (error) { return {status: 'invalid', feedback: error.message}; }
    if (!answer?.direction || !answer?.point) return {...result, status: 'incomplete', feedback: '请先预测单调方向和特殊点。'};
    const wrong = [];
    if (answer.direction !== result.direction) wrong.push('单调方向');
    if (answer.point !== result.point) wrong.push('特殊点');
    return {...result, status: wrong.length ? 'wrong' : 'correct', wrong,
      feedback: `${wrong.length ? `请核对${wrong.join('、')}。` : '判断正确。'}${result.reason}`};
  }
  return Object.freeze({inspect, check});
});
