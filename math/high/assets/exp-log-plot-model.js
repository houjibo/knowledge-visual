(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVExpLogPlotModel = model;
})(typeof window !== 'undefined' ? window : null, function () {
  const bases = Object.freeze({two: Object.freeze({value: 2, label: '2'}),
    half: Object.freeze({value: 0.5, label: '1/2'})});
  const families = Object.freeze({exp: Object.freeze({label: '指数函数', specialX: 0, specialReason: 'exp-zero', xMin: -2, xMax: 2}),
    log: Object.freeze({label: '对数函数', specialX: 1, specialReason: 'log-one', xMin: 0.25, xMax: 4})});
  const tolerance = 0.05;
  const minSpacing = 0.5;

  function setup(familyId, baseId) {
    const family = families[familyId], base = bases[baseId];
    if (!family || !base) throw new RangeError('请选择指数或对数函数，以及合法底数。');
    return {family, base, familyId, baseId, direction: base.value > 1 ? 'increasing' : 'decreasing'};
  }

  function expectedY(familyId, baseId, x) {
    const config = setup(familyId, baseId);
    if (!Number.isFinite(x) || x < config.family.xMin || x > config.family.xMax || (familyId === 'log' && x <= 0)) {
      throw new RangeError('横坐标超出函数定义域或当前描点窗口。');
    }
    return familyId === 'exp' ? Math.pow(config.base.value, x) : Math.log(x) / Math.log(config.base.value);
  }

  function checkPoint(familyId, baseId, rawX, rawY, points = []) {
    let config;
    try { config = setup(familyId, baseId); }
    catch (error) { return {status: 'invalid', feedback: error.message}; }
    if (String(rawX).trim() === '' || String(rawY).trim() === '') {
      return {status: 'incomplete', feedback: '请填写横坐标 x 和预测纵坐标 y。'};
    }
    const x = Number(rawX), y = Number(rawY);
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      return {status: 'invalid', feedback: '坐标须是有限实数。'};
    }
    if (familyId === 'log' && x <= 0) {
      return {status: 'invalid', feedback: '对数函数只在 x>0 有定义，非正横坐标不能描点。'};
    }
    if (x < config.family.xMin || x > config.family.xMax) {
      return {status: 'invalid', feedback: `当前描点窗口只接收 ${familyId === 'exp' ? '−2≤x≤2' : '1/4≤x≤4'}；这不是函数的全局定义域。`};
    }
    if (points.some(point => Math.abs(point.x - x) < minSpacing - 1e-9)) {
      return {status: 'duplicate', feedback: '横坐标与已有点相距不足 0.5；请选一个不同位置。'};
    }
    const expected = expectedY(familyId, baseId, x);
    const difference = Math.abs(y - expected);
    if (difference > tolerance + 1e-12) {
      return {status: 'wrong', expected, feedback: `预测值与 ${familyId === 'exp' ? `${config.base.label}^${x}` : `log_${config.base.label}(${x})`} 不符；计算值约为 ${format(expected)}，允许绝对误差不超过 0.05。`};
    }
    return {status: 'correct', point: {x, y, expected}, expected,
      feedback: `坐标 (${format(x)}, ${format(y)}) 已加入采样图；核对值约为 ${format(expected)}，误差 ${format(difference)}。`};
  }

  function checkTrend(familyId, baseId, points, answer) {
    let config;
    try { config = setup(familyId, baseId); }
    catch (error) { return {status: 'invalid', feedback: error.message}; }
    const specialX = config.family.specialX;
    if (!Array.isArray(points) || points.length < 3 || !points.some(point => point.x < specialX) ||
        !points.some(point => point.x === specialX) || !points.some(point => point.x > specialX)) {
      return {status: 'incomplete', feedback: `请先添加至少三个已核点，包含特殊点 x=${specialX}，并在其左右各取一点。`};
    }
    if (!answer || !answer.direction || !answer.specialReason) {
      return {status: 'incomplete', feedback: '请先判断从左到右的变化方向和特殊点理由。'};
    }
    const wrong = [];
    if (answer.direction !== config.direction) wrong.push('单调方向');
    if (answer.specialReason !== config.family.specialReason) wrong.push('特殊点理由');
    const domain = familyId === 'exp' ? '指数函数在所有实数 x 上有定义，a⁰=1，所以经过 (0,1)。'
      : '对数函数只在 x>0 有定义，logₐ1=0，所以经过 (1,0)。';
    const direction = config.direction === 'increasing' ? 'a>1，输入增加时函数值增加。' : '0<a<1，输入增加时函数值减少。';
    return {status: wrong.length ? 'wrong' : 'correct', wrong, direction: config.direction,
      feedback: `${wrong.length ? `请核对${wrong.join('、')}。` : '判断正确。'}${domain}${direction}当前折线仅连接有限采样点，不证明相邻点之间或全局的单调性。`};
  }

  function format(value) {
    return Number(value.toPrecision(8)).toString();
  }

  return Object.freeze({bases, families, tolerance, minSpacing, setup, expectedY, checkPoint, checkTrend, format});
});
