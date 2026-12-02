(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVLogChangeBaseModel = model;
})(typeof window !== 'undefined' ? window : null, function () {
  const references = Object.freeze({ln: Object.freeze({name: 'ln', base: 'e'}),
    lg: Object.freeze({name: 'lg', base: '10'})});

  function inspect(rawBase, rawArgument) {
    if (String(rawBase).trim() === '' || String(rawArgument).trim() === '') {
      return {status: 'incomplete', feedback: '请填写底数 a 和真数 N。'};
    }
    const base = Number(rawBase), argument = Number(rawArgument);
    if (!Number.isFinite(base) || base <= 0) {
      return {status: 'invalid', feedback: '底数 a 必须是有限的正数。'};
    }
    if (base === 1) {
      return {status: 'invalid', feedback: '底数 a 不能等于 1；log₁ N 无定义。'};
    }
    if (!Number.isFinite(argument) || argument <= 0) {
      return {status: 'invalid', feedback: '真数 N 必须是有限的正数。'};
    }
    const lnBase = Math.log(base), lnArgument = Math.log(argument);
    const lgBase = Math.log10(base), lgArgument = Math.log10(argument);
    const value = lnArgument / lnBase;
    const lgValue = lgArgument / lgBase;
    if (!Number.isFinite(value) || !Number.isFinite(lgValue)) {
      return {status: 'invalid', feedback: '当前数字超出可可靠显示的计算范围，请换一组有限正数。'};
    }
    const sign = argument === 1 ? 'zero' : ((base > 1) === (argument > 1) ? 'positive' : 'negative');
    return {status: 'ready', base, argument, sign, value, lnBase, lnArgument, lgBase, lgArgument, lgValue};
  }

  function check(rawBase, rawArgument, answer) {
    const state = inspect(rawBase, rawArgument);
    if (state.status !== 'ready') return state;
    if (!answer || !references[answer.reference] || !answer.sign || !answer.numerator || !answer.denominator) {
      return {...state, status: 'incomplete', feedback: '请先选 ln 或 lg，并判断符号、换底分子与分母。'};
    }
    const wrong = [];
    if (answer.sign !== state.sign) wrong.push('对数值符号');
    if (answer.numerator !== 'argument') wrong.push('换底分子');
    if (answer.denominator !== 'base') wrong.push('换底分母');
    const direction = state.argument === 1 ? 'N=1 时 a⁰=1，故对数值为 0。'
      : state.base > 1 ? 'a>1 时指数函数递增，N 与 1 的关系决定指数符号。'
        : '0<a<1 时指数函数递减，N 与 1 的关系和指数符号相反。';
    return {...state, reference: references[answer.reference], wrong,
      status: wrong.length ? 'wrong' : 'correct',
      feedback: `${wrong.length ? `请核对${wrong.join('、')}。` : '判断正确。'}${direction}设 x=logₐN，则 a^x=N；对两边取同一合法底数 c 的对数，得到 x·log_c(a)=log_c(N)。因 a≠1，log_c(a)≠0，所以 x=log_c(N)/log_c(a)。`};
  }

  function format(value) {
    return Math.abs(value) >= 1e6 || (value !== 0 && Math.abs(value) < 1e-5)
      ? value.toExponential(6) : value.toFixed(6);
  }

  return Object.freeze({references, inspect, check, format});
});
