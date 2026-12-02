(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVExpPowerExtensionModel = model;
})(typeof window !== 'undefined' ? window : null, function () {
  const bases = Object.freeze({four: Object.freeze({value: 4, label: '4', notation: '4'}),
    quarter: Object.freeze({value: 0.25, label: '1/4', notation: '(1/4)'})});
  const levels = Object.freeze([
    Object.freeze({lowerInt: 1, upperInt: 2, scale: 1, digits: 0}),
    Object.freeze({lowerInt: 14, upperInt: 15, scale: 10, digits: 1}),
    Object.freeze({lowerInt: 141, upperInt: 142, scale: 100, digits: 2}),
    Object.freeze({lowerInt: 1414, upperInt: 1415, scale: 1000, digits: 3})
  ]);

  function getBase(id) {
    const base = bases[id];
    if (!base) throw new RangeError('请选择 4 或 1/4 作为正底数。');
    return base;
  }

  function rational(id, rawM, rawN) {
    const base = getBase(id);
    if (String(rawM).trim() === '' || String(rawN).trim() === '') {
      throw new RangeError('请填写整数分子和非零整数分母。');
    }
    const m = Number(rawM), n = Number(rawN);
    if (!Number.isInteger(m) || !Number.isInteger(n) || Math.abs(m) > 3 || n === 0 || Math.abs(n) > 4) {
      throw new RangeError('分子须为 −3～3 的整数，分母须为绝对值不超过 4 的非零整数。');
    }
    const numerator = n < 0 ? -m : m;
    const denominator = Math.abs(n);
    const positiveRoot = Math.pow(base.value, 1 / denominator);
    const value = Math.pow(positiveRoot, numerator);
    const relation = numerator === 0 ? 'equal'
      : (base.value > 1) === (numerator > 0) ? 'greater' : 'less';
    return {id, base, rawM: m, rawN: n, numerator, denominator, positiveRoot, value, relation,
      laws: {product: numerator + 1, quotient: numerator - 1, power: numerator}};
  }

  function checkRational(id, m, n, answer) {
    let state;
    try { state = rational(id, m, n); }
    catch (error) { return {status: 'invalid', feedback: error.message}; }
    if (!answer || !answer.relation || ['product', 'quotient', 'power'].some(key => answer[key] === null || answer[key] === undefined || String(answer[key]).trim() === '')) {
      return {...state, status: 'incomplete', feedback: '请先判断幂值与 1 的关系，并填写三条法则的指数。'};
    }
    const wrong = [];
    if (answer.relation !== state.relation) wrong.push('与 1 的关系');
    for (const [key, label] of [['product', '乘法'], ['quotient', '除法'], ['power', '乘方']]) {
      if (!Number.isInteger(Number(answer[key])) || Number(answer[key]) !== state.laws[key]) wrong.push(label);
    }
    const reason = state.numerator < 0 ? '负指数取相应正指数幂的倒数。' : state.numerator === 0 ? '零指数幂等于 1。' : '正指数幂由正根的乘方得到。';
    return {...state, wrong, status: wrong.length ? 'wrong' : 'correct',
      feedback: `${wrong.length ? `请核对${wrong.join('、')}。` : '判断正确。'}令 u 为 ${state.base.label} 的正 ${state.denominator} 次方根，u^${state.denominator}=${state.base.label}；${state.base.notation}^(${state.numerator}/${state.denominator})=u^${state.numerator}。${reason}同底数相乘指数相加、相除指数相减、幂的乘方指数相乘。`};
  }

  function realBounds(id, index) {
    const base = getBase(id);
    const level = levels[index];
    if (!level) throw new RangeError('精度级别超出当前四组有理界。');
    const lower = level.lowerInt / level.scale;
    const upper = level.upperInt / level.scale;
    const squareProof = {
      lower: level.lowerInt ** 2, target: 2 * level.scale ** 2, upper: level.upperInt ** 2
    };
    const atLower = Math.pow(base.value, lower);
    const atUpper = Math.pow(base.value, upper);
    return {id, base, index, lower, upper, lowerLabel: lower.toFixed(level.digits), upperLabel: upper.toFixed(level.digits),
      squareProof, atLower, atUpper, smallerPower: base.value > 1 ? 'lower' : 'upper',
      minValue: Math.min(atLower, atUpper), maxValue: Math.max(atLower, atUpper),
      width: Math.abs(atUpper - atLower), last: index === levels.length - 1};
  }

  function checkReal(id, index, choice) {
    let state;
    try { state = realBounds(id, index); }
    catch (error) { return {status: 'invalid', feedback: error.message}; }
    if (!choice) return {...state, status: 'incomplete', feedback: '请先判断哪一个端点的幂值更小。'};
    const correct = choice === state.smallerPower;
    const direction = state.base.value > 1 ? '底数大于 1，指数越大幂值越大。' : '底数介于 0 与 1，指数越大幂值越小。';
    return {...state, status: correct ? 'correct' : 'wrong',
      feedback: `${correct ? '判断正确。' : '请再核对大小方向。'}${direction}${state.lowerLabel}<√2<${state.upperLabel}，因此约有 ${state.minValue.toFixed(6)}<${state.base.notation}^√2<${state.maxValue.toFixed(6)}。有限四级只展示有理界收紧，并未证明极限存在。`};
  }

  return Object.freeze({bases, levels, getBase, rational, checkRational, realBounds, checkReal});
});
