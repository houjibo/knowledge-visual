(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVExpLogPlotModel = model;
})(typeof window !== 'undefined' ? window : null, function () {
  const bases = Object.freeze({two: Object.freeze({value: 2, label: '2'}),
    half: Object.freeze({value: 0.5, label: '1/2'})});
  const families = Object.freeze({exp: Object.freeze({label: '指数函数', specialX: 0, specialReason: 'exp-zero'}),
    log: Object.freeze({label: '对数函数', specialX: 1, specialReason: 'log-one'})});
  const tolerance = 0.05;
  const minSpacing = 0.5;

  function format(value) { return Number(value.toPrecision(8)).toString(); }
  function axisFormat(value) { return Number(value.toPrecision(4)).toString(); }

  function resolveBase(rawBase) {
    if (Object.prototype.hasOwnProperty.call(bases, rawBase)) return bases[rawBase];
    if (rawBase === null || rawBase === undefined || String(rawBase).trim() === '') {
      throw new RangeError('请填写底数 a；要求 a>0 且 a≠1。');
    }
    const value = Number(rawBase);
    if (!Number.isFinite(value)) throw new RangeError('底数须为有限实数；要求 a>0 且 a≠1。');
    if (value <= 0) throw new RangeError('底数必须大于 0，才能用于本页的指数与对数函数。');
    if (value === 1) throw new RangeError('底数不能等于 1；指数函数要求 a>0 且 a≠1，对数底数也如此。');
    return {value, label: String(value)};
  }

  function setup(familyId, rawBase) {
    const family = families[familyId];
    if (!family) throw new RangeError('请选择指数或对数函数。');
    const base = resolveBase(rawBase);
    const logBase = Math.log(base.value);
    const viewport = familyId === 'exp'
      ? (() => {
          const halfWidth = Math.log(4) / Math.abs(logBase);
          return {xMin: -halfWidth, xMax: halfWidth, yMin: 0, yMax: 5,
            xTicks: [-halfWidth, -halfWidth / 2, 0, halfWidth / 2, halfWidth],
            yTicks: [0, 1, 2, 3, 4, 5]};
        })()
      : (() => {
          const halfHeight = 1.25 * Math.abs(Math.log(4) / logBase);
          return {xMin: 0.25, xMax: 4, yMin: -halfHeight, yMax: halfHeight,
            xTicks: [0.25, 0.5, 1, 2, 4],
            yTicks: [-halfHeight, -halfHeight / 2, 0, halfHeight / 2, halfHeight]};
        })();
    const spacing = familyId === 'exp' ? viewport.xMax / 4 : minSpacing;
    return {family, base, familyId, direction: base.value > 1 ? 'increasing' : 'decreasing',
      logBase, viewport, spacing};
  }

  function expectedY(familyId, rawBase, x) {
    const config = setup(familyId, rawBase);
    if (!Number.isFinite(x) || (familyId === 'log' && x <= 0) ||
        x < config.viewport.xMin || x > config.viewport.xMax) {
      throw new RangeError('横坐标超出函数定义域或当前描点窗口。');
    }
    return familyId === 'exp' ? Math.pow(config.base.value, x) : Math.log(x) / config.logBase;
  }

  function pointTolerance(config, expected) {
    const visual = Math.min(tolerance, 0.02 * (config.viewport.yMax - config.viewport.yMin));
    return Math.max(visual, 1e-6 * Math.abs(expected));
  }

  function checkPoint(familyId, rawBase, rawX, rawY, points = []) {
    let config;
    try { config = setup(familyId, rawBase); }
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
    if (x < config.viewport.xMin || x > config.viewport.xMax) {
      return {status: 'invalid', feedback: `当前描点窗口只接收 ${familyId === 'exp'
        ? `${axisFormat(config.viewport.xMin)}≤x≤${axisFormat(config.viewport.xMax)}` : '1/4≤x≤4'}；这不是函数的全局定义域。`};
    }
    if (points.some(point => Math.abs(point.x - x) < config.spacing * (1 - 1e-9))) {
      return {status: 'duplicate', feedback: `横坐标与已有点相距不足 ${axisFormat(config.spacing)}；请选一个不同位置。`};
    }
    const expected = familyId === 'exp' ? Math.pow(config.base.value, x) : Math.log(x) / config.logBase;
    if (!Number.isFinite(expected)) return {status: 'invalid', feedback: '此坐标的数值超出计算范围，请在当前窗口内换一个横坐标。'};
    const difference = Math.abs(y - expected);
    const allowed = pointTolerance(config, expected);
    if (difference > allowed + allowed * 1e-10) {
      return {status: 'wrong', expected, tolerance: allowed,
        feedback: `预测值与 ${familyId === 'exp' ? `${config.base.label}^${format(x)}` : `log_${config.base.label}(${format(x)})`} 不符；计算值约为 ${format(expected)}，当前允许绝对误差不超过 ${format(allowed)}。`};
    }
    return {status: 'correct', point: {x, y, expected}, expected, tolerance: allowed,
      feedback: `坐标 (${format(x)}, ${format(y)}) 已加入采样图；核对值约为 ${format(expected)}，当前容差 ${format(allowed)}，误差 ${format(difference)}。`};
  }

  function checkTrend(familyId, rawBase, points, answer) {
    let config;
    try { config = setup(familyId, rawBase); }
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

  return Object.freeze({bases, families, tolerance, minSpacing, resolveBase, setup, expectedY,
    pointTolerance, checkPoint, checkTrend, format, axisFormat});
});
