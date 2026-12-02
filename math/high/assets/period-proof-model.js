(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVPeriodProofModel = model;
})(typeof window !== 'undefined' ? window : null, function () {
  const families = ['sin', 'cos', 'tan'];
  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) [a, b] = [b, a % b];
    return a || 1;
  }
  function reduce(numerator, denominator) {
    const divisor = gcd(numerator, denominator);
    return {numerator: numerator / divisor, denominator: denominator / divisor};
  }
  function piLabel(fraction) {
    const {numerator: n, denominator: d} = fraction;
    if (n === 0) return '0';
    const sign = n < 0 ? '−' : '';
    const magnitude = Math.abs(n);
    return sign + (d === 1 ? (magnitude === 1 ? 'π' : `${magnitude}π`) :
      `${magnitude === 1 ? '' : magnitude}π/${d}`);
  }
  function parse(input) {
    const values = {};
    for (const key of ['amplitude', 'omega', 'phaseQuarter', 'shiftNumerator', 'shiftDenominator']) {
      const raw = String(input?.[key] ?? '').trim();
      if (!/^-?\d+$/.test(raw)) throw new RangeError('参数须填写指定范围内的整数。');
      values[key] = Number(raw);
    }
    if (!families.includes(input?.family) || ![0, 1, 2].includes(values.amplitude) ||
      ![1, 2, 3, 4].includes(values.omega) ||
      ![-2, -1, 0, 1, 2].includes(values.phaseQuarter) ||
      !Number.isInteger(values.shiftNumerator) || values.shiftNumerator < 1 || values.shiftNumerator > 12 ||
      !Number.isInteger(values.shiftDenominator) || values.shiftDenominator < 1 || values.shiftDenominator > 12) {
      throw new RangeError('参数须在页面给定的函数族、振幅、角频率、初相和 1～12 的正整数范围内。');
    }
    return {family: input.family, ...values};
  }
  function inspect(input) {
    const config = parse(input);
    const {family, amplitude: A, omega, phaseQuarter: q, shiftNumerator: n, shiftDenominator: d} = config;
    const phase = reduce(omega * n, d);
    const basePi = family === 'tan' ? 1 : 2;
    const zeroEverywhere = A === 0 && family !== 'tan';
    const period = zeroEverywhere || (omega * n) % (basePi * d) === 0;
    const leastPi = zeroEverywhere ? null : reduce(basePi, omega);
    const least = zeroEverywhere ? 'none' : period && omega * n === basePi * d ? 'yes' : 'no';
    const reason = zeroEverywhere ? 'zero' : period ? family === 'tan' ? 'tan-identity' : 'full-turn' :
      family === 'tan' ? 'pole' : 'peak';
    const remainderNumerator = (omega * n) % (basePi * d);
    const remainder = remainderNumerator / (basePi * d);
    const remainderPi = reduce(remainderNumerator, d);
    let witness = null;
    let proof;
    if (zeroEverywhere) {
      proof = '对任意实数 x，f(x+T)=0=f(x)。任取 T>0，T/2 也为正周期，所以没有最小正周期；相位不必回到原位。';
    } else if (period) {
      const k = omega * n / (basePi * d);
      proof = family === 'tan'
        ? `令 θ=ωx+φ，则 ωT=${piLabel(phase)}=${k}π。原式的定义域要求 θ≠π/2+jπ；加 ${k}π 后仍不在极点，且 tan(θ+${k}π)=tan θ。因此每个有效 x 都满足 f(x+T)=f(x)。${A === 0 ? '即使振幅为 0，原式在极点仍未定义。' : ''}`
        : `令 θ=ωx+φ，则 ωT=${piLabel(phase)}=${2 * k}π。对任意实数 x，${family}(θ+${2 * k}π)=${family} θ，因此 f(x+T)=f(x)。`;
      proof += family === 'tan'
        ? `若 0<S<${piLabel(leastPi)}，则 0<ωS<π；可取平移后恰好落在极点、平移前有定义的输入，故 S 不是周期。`
        : `若 0<S<${piLabel(leastPi)}，则 0<ωS<2π；取波峰输入有 f(x)=A、f(x+S)=Acos(ωS)≠A，故 S 不是周期。`;
      proof += `最小正周期是 ${piLabel(leastPi)}；当前 T${least === 'yes' ? '正好等于它' : '是它的整数倍'}。`;
    } else if (family === 'tan') {
      const xPi = reduce((2 - q) * d - 4 * omega * n, 4 * omega * d);
      witness = {kind: 'domain', xPi, beforeDefined: true, afterDefined: false};
      proof = `取 x=${piLabel(xPi)}，原式在 x 有定义；平移后 ω(x+T)+φ=π/2，是正切极点，f(x+T) 未定义。定义域不能保持不变，故 T 不是周期。即使 A=0，原式极点也不能被约去。`;
    } else {
      const xPi = reduce((family === 'sin' ? 2 : 0) - q, 4 * omega);
      const after = A * Math.cos(Math.PI * omega * n / d);
      witness = {kind: 'value', xPi, before: A, after};
      proof = `取 x=${piLabel(xPi)}，此时 ${family === 'sin' ? 'ωx+φ=π/2' : 'ωx+φ=0'}，f(x)=${A}，而 f(x+T)=${A}cos(${piLabel(phase)})≈${Number(after.toFixed(3))}≠${A}。故 T 不是周期。`;
    }
    return {config, phase, basePi, remainder, remainderPi, period, least, leastPi, reason, witness, proof};
  }
  function check(input, answer) {
    let result;
    try { result = inspect(input); }
    catch (error) { return {status: 'invalid', feedback: error.message}; }
    const rawNumerator = String(answer?.phaseNumerator ?? '').trim();
    const rawDenominator = String(answer?.phaseDenominator ?? '').trim();
    if (!rawNumerator || !rawDenominator || !answer?.period || !answer?.least || !answer?.reason) {
      return {status: 'incomplete', feedback: '请填写最简相位分数，并完成周期、最小性和论证类型的判断。'};
    }
    if (!/^\d+$/.test(rawNumerator) || !/^\d+$/.test(rawDenominator) ||
      Number(rawNumerator) > 100 || Number(rawDenominator) < 1 || Number(rawDenominator) > 100) {
      return {status: 'invalid', feedback: '相位分数请填写 0～100 范围内的整数分子与 1～100 范围内的整数分母。'};
    }
    const wrong = [];
    if (Number(rawNumerator) !== result.phase.numerator || Number(rawDenominator) !== result.phase.denominator) wrong.push('最简相位分数');
    if (answer.period !== (result.period ? 'yes' : 'no')) wrong.push('周期判断');
    if (answer.least !== result.least) wrong.push('最小正周期判断');
    if (answer.reason !== result.reason) wrong.push('论证类型');
    return {...result, status: wrong.length ? 'wrong' : 'correct', wrong,
      feedback: `${wrong.length ? `请核对${wrong.join('、')}。` : '判断正确。'}ωT=${piLabel(result.phase)}。${result.proof}自由文字草稿只供自检，不自动评分。`};
  }
  return Object.freeze({families, gcd, reduce, piLabel, parse, inspect, check});
});
