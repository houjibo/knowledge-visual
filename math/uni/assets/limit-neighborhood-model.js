(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.KVLimitNeighborhood = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function freeze(value) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
      Object.values(value).forEach(freeze);
      Object.freeze(value);
    }
    return value;
  }
  const definitions = freeze({
    'sin(x)/x': {x0: 0, limit: 1, domain: 'x≠0；角度以弧度计', condition: 'δ≤1 且 δ²/2≤ε',
      proof: ['0<|x|<δ≤1<π/2。单位圆给正侧cos(x)≤sin(x)/x≤1；比值与cos都是偶函数，负侧相同。',
        '|sin(x)/x−1|≤1−cos(x)=2sin²(x/2)≤x²/2<δ²/2≤ε。'],
      automatic: '取δ=min(1,√ε)，因此δ²/2≤ε/2。'},
    'x²': {x0: 2, limit: 4, domain: '所有实数', condition: 'δ(4+δ)≤ε',
      proof: ['设h=x−2，0<|h|<δ。', '|x²−4|=|h||4+h|≤|h|(4+|h|)<δ(4+δ)≤ε。'],
      automatic: '取δ=min(1,ε/5)。这是保守的充分选择。'},
    '(x²-1)/(x-1)': {x0: 1, limit: 2, domain: 'x≠1；约去后仍保留原孔点', condition: 'δ≤ε',
      proof: ['x≠1时f(x)=x+1，原函数在1处仍无定义。', '|f(x)−2|=|x−1|<δ≤ε。δ=ε也满足严格开邻域条件，两个端点不取。'],
      automatic: '取δ=ε。'},
    '√x': {x0: 1, limit: 1, domain: 'x≥0；负数不属于原函数定义域', condition: 'δ≤ε',
      proof: ['只取定义域内x≥0、0<|x−1|<δ的点。', '|√x−1|=|x−1|/(√x+1)≤|x−1|<δ≤ε。'],
      automatic: '取δ=min(1,ε)。'},
    'x·sin(1/x)': {x0: 0, limit: 0, domain: '所有实数；沿用原页f(0)=0的分段延拓', condition: 'δ≤ε',
      proof: ['0<|x|<δ时|sin(1/x)|≤1。', '|x sin(1/x)|≤|x|<δ≤ε；条件仍排除x=0。'],
      automatic: '取δ=ε。'},
  });

  function definition(key) {
    if (!Object.hasOwn(definitions, key)) throw new RangeError('未知的给定函数');
    return definitions[key];
  }
  function epsilon(eps) {
    if (typeof eps !== 'number' || !Number.isFinite(eps) || eps < 0.01 || eps > 2) throw new RangeError('ε须在0.01到2之间');
  }
  function deltaValue(delta) {
    if (typeof delta !== 'number' || !Number.isFinite(delta) || delta < 0.001 || delta > 2) throw new RangeError('δ须在0.001到2之间');
  }
  function value(key, x) {
    definition(key);
    if (typeof x !== 'number' || !Number.isFinite(x)) return NaN;
    switch (key) {
      case 'sin(x)/x': return x === 0 ? NaN : Math.sin(x) / x;
      case 'x²': return x * x;
      case '(x²-1)/(x-1)': return x === 1 ? NaN : x + 1;
      case '√x': return x < 0 ? NaN : Math.sqrt(x);
      case 'x·sin(1/x)': return x === 0 ? 0 : x * Math.sin(1 / x);
    }
  }
  function automaticDelta(key, eps) {
    definition(key); epsilon(eps);
    if (key === 'sin(x)/x') return Math.min(1, Math.sqrt(eps));
    if (key === 'x²') return Math.min(1, eps / 5);
    if (key === '√x') return Math.min(1, eps);
    return eps;
  }
  // These bounded inputs use ordinary decimal strings. Compare the displayed
  // parameter values exactly, so a rounded product cannot decide a boundary.
  function decimal(value) {
    const [whole, fraction = ''] = value.toString().split('.');
    return {n: BigInt(whole + fraction), d: 10n ** BigInt(fraction.length)};
  }
  function analyze(key, eps, delta) {
    const rule = definition(key); epsilon(eps); deltaValue(delta);
    const e = decimal(eps), d = decimal(delta);
    let certified;
    if (key === 'sin(x)/x') certified = delta <= 1 && d.n * d.n * e.d <= 2n * e.n * d.d * d.d;
    else if (key === 'x²') certified = d.n * (4n * d.d + d.n) * e.d <= e.n * d.d * d.d;
    else certified = delta <= eps;
    const segments = 512;
    const observation = {checked: 0, excludedDomain: 0, excludedRounding: 0, witness: null};
    for (let i = 1; i < segments; i++) {
      for (const side of [-1, 1]) {
        const x = rule.x0 + side * delta * i / segments;
        const distance = Math.abs(x - rule.x0);
        if (!(distance > 0 && distance < delta)) { observation.excludedRounding++; continue; }
        const y = value(key, x);
        if (!Number.isFinite(y)) { observation.excludedDomain++; continue; }
        observation.checked++;
        const error = Math.abs(y - rule.limit);
        if (error >= eps && observation.witness === null) observation.witness = {x, value: y, distance, error};
      }
    }
    if (certified && observation.witness !== null) throw new Error('数值观察与解析充分界不一致');
    return freeze({key, x0: rule.x0, limit: rule.limit, epsilon: eps, delta, rule, certified, observation,
      status: certified ? 'certified' : observation.witness ? 'counterexample' : 'unresolved'});
  }
  return freeze({definitions, value, automaticDelta, analyze});
});
