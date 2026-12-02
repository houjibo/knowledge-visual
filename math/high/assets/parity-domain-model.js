(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVParityDomainModel = model;
})(typeof window !== 'undefined' ? window : null, function () {
  const families = Object.freeze([
    {id: 'square', label: 'f(x)=x²', formula: x => x * x, scale: 16},
    {id: 'cube', label: 'f(x)=x³', formula: x => x * x * x, scale: 4},
    {id: 'mixed', label: 'f(x)=x²+x', formula: x => x * x + x, scale: 14}
  ]);
  const parameters = Object.freeze([1, 2, 3]);
  const holes = Object.freeze([{id: 'none', label: '不删点'}, {id: 'zero', label: '删去 x=0'},
    {id: 'one', label: '删去 x=1'}]);
  function config(family, left, right, hole) {
    if (!families.some(item => item.id === family) || !parameters.includes(left) ||
      !parameters.includes(right) || !holes.some(item => item.id === hole))
      throw new RangeError('未知奇偶性参数');
    return {family, left, right, hole};
  }
  function familyInfo(id) { return families.find(item => item.id === id); }
  function holeValue(hole) { return hole === 'zero' ? 0 : hole === 'one' ? 1 : null; }
  function contains(settings, x) {
    const c = config(settings.family, settings.left, settings.right, settings.hole);
    const excluded = holeValue(c.hole);
    return Number.isFinite(x) && x >= -c.left && x <= c.right &&
      (excluded === null || Math.abs(x - excluded) > 1e-9);
  }
  function valueAt(settings, x) {
    if (!contains(settings, x)) return null;
    return familyInfo(settings.family).formula(x);
  }
  function info(settings) {
    const c = config(settings.family, settings.left, settings.right, settings.hole);
    const excluded = holeValue(c.hole);
    const symmetric = c.left === c.right && c.hole !== 'one';
    const parity = !symmetric ? 'neither' : c.family === 'square' ? 'even'
      : c.family === 'cube' ? 'odd' : 'neither';
    const reason = !symmetric ? 'domain' : c.family === 'square' ? 'even'
      : c.family === 'cube' ? 'odd' : 'values';
    const domain = `[−${c.left},${c.right}]${excluded === null ? '' : `∖{${excluded}}`}`;
    const segments = excluded === null
      ? [{from: -c.left, to: c.right, fromClosed: true, toClosed: true}]
      : [{from: -c.left, to: excluded, fromClosed: true, toClosed: false},
        ...(excluded < c.right ? [{from: excluded, to: c.right, fromClosed: false, toClosed: true}] : [])];
    const witness = symmetric ? null : c.left > c.right ? {defined: -c.left, missing: c.left}
      : c.right > c.left ? {defined: c.right, missing: -c.right}
      : {defined: -1, missing: 1};
    const explanation = !symmetric
      ? `定义域 ${domain} 不关于原点对称：${witness.defined} 有定义，${witness.missing} 无定义。即使代数式看起来是奇式或偶式，完整函数仍非奇非偶。`
      : c.family === 'square'
        ? `定义域 ${domain} 关于原点对称，f(−x)=(−x)²=x²=f(x)，图像关于 y 轴对称，故为偶函数。`
        : c.family === 'cube'
          ? `定义域 ${domain} 关于原点对称，f(−x)=(−x)³=−x³=−f(x)，图像关于原点中心对称，故为奇函数。`
          : `定义域 ${domain} 关于原点对称，但 f(1)=2、f(−1)=0，既不相等也不互为相反数；图像既不关于 y 轴对称，也不关于原点对称。`;
    return {family: familyInfo(c.family), domain, symmetric, parity, reason, segments,
      hole: excluded, witness, explanation};
  }
  function probe(settings, positiveX) {
    if (!parameters.includes(positiveX)) throw new RangeError('未知镜像探针');
    const positive = valueAt(settings, positiveX);
    const negative = valueAt(settings, -positiveX);
    const pairText = `x=${positiveX}：f(${positiveX})${positive === null ? '未定义' : `=${positive}`}，` +
      `f(−${positiveX})${negative === null ? '未定义' : `=${negative}`}。`;
    const text = positive === null && negative === null
      ? `${pairText}这一对都不在定义域中，不能作为定义域不对称的证据。`
      : positive === null || negative === null
        ? `${pairText}只有一侧有定义，镜像点缺失，定义域不对称。`
        : `${pairText}这一对点只能提供局部证据；奇偶性须检查整个定义域与所有对应点。`;
    return {positive, negative, text};
  }
  function check(settings, answer) {
    const result = info(settings);
    const fields = [{id: 'symmetric', label: '定义域是否对称', expected: result.symmetric ? 'yes' : 'no'},
      {id: 'parity', label: '奇偶性', expected: result.parity},
      {id: 'reason', label: '判定依据', expected: result.reason}];
    for (const field of fields) {
      if (!answer?.[field.id]) return {status: 'incomplete', feedback: `请先选择${field.label}。`};
    }
    const wrong = fields.find(field => answer[field.id] !== field.expected);
    return {status: wrong ? 'wrong' : 'correct', wrongField: wrong?.id || null,
      feedback: `${wrong ? `请核对${wrong.label}。` : '判断正确。'}${result.explanation}`,
      ...result};
  }
  return Object.freeze({families, parameters, holes, contains, valueAt, info, probe, check});
});
