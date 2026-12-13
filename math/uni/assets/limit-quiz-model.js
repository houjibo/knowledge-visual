(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.KVLimitQuiz = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function freeze(value) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
      Object.values(value).forEach(freeze);
      Object.freeze(value);
    }
    return value;
  }

  const questions = freeze([
    {id: 'l1', q: 'lim(x→0) sin(3x)/x = ?（角度以弧度计）', opts: ['1', '3', '0', '不存在'], ans: 1,
      explain: 'x≠0时，sin(3x)/x = 3·sin(3x)/(3x)。由弧度制下的基本极限，结果为3。'},
    {id: 'l2', q: 'lim(x→∞) (3x²+2x)/(x²+1) = ?', opts: ['0', '2', '3', '∞'], ans: 2,
      explain: '分子分母同除以x²，得到(3+2/x)/(1+1/x²)，极限为3。'},
    {id: 'l3', q: 'lim(x→0) (e^x−1)/x = ?', opts: ['0', '1', 'e', '不存在'], ans: 1,
      explain: '这个差商给出自然指数函数在0处的导数，等于e⁰，即1。'},
    {id: 'l4', q: 'f(x)=|x|/x在x=0处是什么间断点？', opts: ['可去间断点', '跳跃间断点', '无穷间断点', '振荡间断点'], ans: 1,
      explain: '左极限为−1，右极限为1。两侧都是有限数但不相等，因此是跳跃间断点。'},
    {id: 'l5', q: 'lim(x→0) x·sin(1/x) = ?', opts: ['0', '1', '不存在', '∞'], ans: 0,
      explain: 'x≠0时，|x·sin(1/x)|≤|x|。两侧的界都趋向0，夹逼得到极限0。'},
    {id: 'l6', q: 'lim(x→1) ln(x)/(x−1) = ?', opts: ['0', '1', 'e', '∞'], ans: 1,
      explain: '在x>0、x≠1的邻域内，这是[ln(x)−ln(1)]/(x−1)，极限等于ln在1处的导数1。'},
    {id: 'l7', q: '设f在0连续，且lim(x→0) f(x)/x=2，则f(0)=？', opts: ['0', '1', '2', '不确定'], ans: 0,
      explain: '当x≠0时，f(x)=x·[f(x)/x]，极限为0·2=0；再用0处连续，得到f(0)=0。'},
    {id: 'l8', q: 'lim(n→∞) (1+1/n)^n = ?（n为正整数）', opts: ['1', '2', 'e', '∞'], ans: 2,
      explain: '正整数n递增时，这个经典数列的极限是自然常数e，约为2.71828。'},
  ]);
  const requiredCorrect = 5;
  const issued = new WeakSet();
  let latest;

  function issue(state) {
    latest = freeze(state);
    issued.add(latest);
    return latest;
  }

  function validate(state, writable = false) {
    if (!state || typeof state !== 'object' || !issued.has(state) || (writable && state !== latest)) {
      throw new TypeError('不是本次练习的当前状态');
    }
  }

  function create() {
    return issue({index: 0, rows: questions.map(() => ({first: null, current: null, explanationSeen: false}))});
  }

  function goTo(state, index) {
    validate(state, true);
    if (!Number.isInteger(index) || index < 0 || index >= questions.length) throw new RangeError('题号无效');
    return index === state.index ? state : issue({...state, index});
  }

  function answer(state, choice) {
    validate(state, true);
    if (!Number.isInteger(choice) || choice < 0 || choice >= 4) throw new RangeError('选项无效');
    const row = state.rows[state.index];
    if (row.current === choice && row.first !== null) return state;
    const first = row.first === null ? {choice, correct: choice === questions[state.index].ans} : row.first;
    const rows = state.rows.slice();
    rows[state.index] = {first, current: choice, explanationSeen: true};
    return issue({...state, rows});
  }

  function clear(state) {
    validate(state, true);
    const row = state.rows[state.index];
    if (row.current === null) return state;
    const rows = state.rows.slice();
    rows[state.index] = {...row, current: null};
    return issue({...state, rows});
  }

  function summarize(state) {
    validate(state);
    let currentCorrect = 0, firstAnswered = 0, firstCorrect = 0, corrected = 0;
    state.rows.forEach((row, index) => {
      const correct = row.current === questions[index].ans;
      if (correct) currentCorrect++;
      if (row.first !== null) {
        firstAnswered++;
        if (row.first.correct) firstCorrect++;
        else if (correct) corrected++;
      }
    });
    return Object.freeze({total: questions.length, currentCorrect, firstAnswered, firstCorrect, corrected,
      canRecord: currentCorrect >= requiredCorrect});
  }

  return Object.freeze({questions, requiredCorrect, create, goTo, answer, clear, summarize});
});
