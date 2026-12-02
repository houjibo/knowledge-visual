(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVDomainEqualityModel = model;
})(typeof window !== 'undefined' ? window : null, function () {
  const families = Object.freeze(['radical', 'reciprocal', 'combined']);
  const comparisons = Object.freeze(['same', 'hole', 'rule']);
  const parameters = Object.freeze([-3, -2, -1, 0, 1, 2, 3]);

  function validateParameter(value) {
    if (!parameters.includes(value)) throw new RangeError('参数须为 −3 至 3 的整数');
  }
  function shifted(variable, offset) {
    return offset === 0 ? variable : `${variable}${offset > 0 ? '+' : '−'}${Math.abs(offset)}`;
  }
  function expression(family, a, b) {
    if (family === 'radical') return `√(${shifted('x', -a)})`;
    if (family === 'reciprocal') return `1/(${shifted('x', -b)})`;
    return `√(${shifted('x', -a)})/(${shifted('x', -b)})`;
  }
  function domainAllows(family, a, b, x) {
    if (!families.includes(family)) throw new RangeError('未知表达式类型');
    validateParameter(a); validateParameter(b);
    if (!Number.isFinite(x)) return false;
    return (family === 'reciprocal' || x >= a) &&
      (family === 'radical' || x !== b);
  }
  function domainInfo(family, a, b) {
    if (!families.includes(family)) throw new RangeError('未知表达式类型');
    validateParameter(a); validateParameter(b);
    let domainText, segments, explanation;
    if (family === 'radical') {
      domainText = `x≥${a}`;
      segments = [{from: a, to: 5, fromClosed: true, toClosed: false, rightArrow: true}];
      explanation = `根号内 ${shifted('x', -a)}≥0，所以 x≥${a}。`;
    } else if (family === 'reciprocal') {
      domainText = `x≠${b}`;
      segments = [
        {from: -5, to: b, fromClosed: false, toClosed: false, leftArrow: true},
        {from: b, to: 5, fromClosed: false, toClosed: false, rightArrow: true}
      ];
      explanation = `分母 ${shifted('x', -b)} 不能为 0，所以 x≠${b}。`;
    } else {
      explanation = `根号内 ${shifted('x', -a)}≥0，且分母 ${shifted('x', -b)}≠0；定义域取两条件的交集。`;
      if (b < a) {
        domainText = `x≥${a}`;
        segments = [{from: a, to: 5, fromClosed: true, toClosed: false, rightArrow: true}];
        explanation += `因为 ${b}<${a}，被排除的 x=${b} 原本已不满足根号条件。`;
      } else if (b === a) {
        domainText = `x>${a}`;
        segments = [{from: a, to: 5, fromClosed: false, toClosed: false, rightArrow: true}];
        explanation += `x=${a} 使分母为 0，所以边界为空心点。`;
      } else {
        domainText = `x≥${a} 且 x≠${b}`;
        segments = [
          {from: a, to: b, fromClosed: true, toClosed: false},
          {from: b, to: 5, fromClosed: false, toClosed: false, rightArrow: true}
        ];
        explanation += `x=${a} 可取，x=${b} 在允许范围内但须挖去。`;
      }
    }
    return {family, a, b, formula: expression(family, a, b), domainText, segments, explanation,
      aIncluded: domainAllows(family, a, b, a), bIncluded: domainAllows(family, a, b, b)};
  }
  function candidateAllows(lower, excludeB, a, b, x) {
    return (lower === 'all' || (lower === 'ge' && x >= a) || (lower === 'gt' && x > a))
      && (!excludeB || x !== b);
  }
  function domainCheck(family, a, b, lower, excludeB) {
    const info = domainInfo(family, a, b);
    if (!['all', 'ge', 'gt'].includes(lower) || typeof excludeB !== 'boolean') {
      return {...info, status: 'incomplete', feedback: '先选择下界条件，再决定是否排除分母零点。'};
    }
    const probes = [...new Set([a, b, a - 0.5, a + 0.5, b - 0.5, b + 0.5,
      Math.min(a, b) - 1, Math.max(a, b) + 1])].sort((x, y) => x - y);
    const witness = probes.find(x => domainAllows(family, a, b, x) !== candidateAllows(lower, excludeB, a, b, x));
    if (witness !== undefined) {
      const actual = domainAllows(family, a, b, witness) ? '可取' : '不可取';
      const predicted = candidateAllows(lower, excludeB, a, b, witness) ? '可取' : '不可取';
      return {...info, status: 'wrong', witness,
        feedback: `请重新检查：x=${witness} 实际${actual}，你的条件认为${predicted}。${info.explanation}实际定义域：${info.domainText}。`};
    }
    return {...info, status: 'correct', feedback: `条件正确。${info.explanation}定义域：${info.domainText}。`};
  }

  function equalityInfo(a, comparison) {
    validateParameter(a);
    if (!comparisons.includes(comparison)) throw new RangeError('未知比较情境');
    const square = a * a;
    const numerator = square === 0 ? 'x²' : `x²−${square}`;
    const fFormula = `(${numerator})/(${shifted('x', -a)})`;
    const gFormula = shifted('x', comparison === 'rule' ? a + 1 : a);
    const fDomain = `R∖{${a}}`;
    const gDomain = comparison === 'hole' ? 'R' : fDomain;
    const same = comparison === 'same';
    const reason = same ? 'same' : comparison === 'hole' ? 'domain' : 'rule';
    const table = [a - 1, a, a + 1].map(x => ({x,
      f: x === a ? null : x + a,
      g: comparison === 'hole' || x !== a ? x + a + (comparison === 'rule' ? 1 : 0) : null
    }));
    const explanation = comparison === 'same'
      ? `仅在 x≠${a} 时可约去 ${shifted('x', -a)}；两者定义域同为 ${fDomain}，对应法则同为 ${shifted('x', a)}，所以是同一函数。`
      : comparison === 'hole'
        ? `约分只在 x≠${a} 时成立；f(${a}) 未定义，而 g(${a})=${2 * a}，定义域不同，所以不是同一函数。`
        : `两者定义域同为 ${fDomain}，但在 x=${a + 1} 时 f(x)=${2 * a + 1}、g(x)=${2 * a + 2}，对应法则不同。`;
    return {a, comparison, fFormula, gFormula, fDomain, gDomain, same, reason, table, explanation};
  }
  function equalityCheck(a, comparison, predictedSame, predictedReason) {
    const info = equalityInfo(a, comparison);
    if (!['yes', 'no'].includes(predictedSame) || !['same', 'domain', 'rule'].includes(predictedReason)) {
      return {...info, status: 'incomplete', feedback: '先判断是否为同一函数，并选择判断依据。'};
    }
    const correct = (predictedSame === 'yes') === info.same && predictedReason === info.reason;
    return {...info, status: correct ? 'correct' : 'wrong',
      feedback: `${correct ? '判断正确。' : '请重新检查。'}${info.explanation}`};
  }
  return Object.freeze({families, comparisons, parameters, domainAllows, domainInfo, domainCheck,
    equalityInfo, equalityCheck});
});
