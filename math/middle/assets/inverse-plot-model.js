(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVInversePlot = model;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const BRANCHES = ['left', 'right'];
  const REQUIRED_POINTS_PER_BRANCH = 3;

  function decimal(value) {
    const source = String(value ?? '').normalize('NFKC').replace(/−/g, '-').trim();
    if (!source) return {reason: 'empty'};
    if (!/^[+-]?(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(source)) return {reason: 'format'};
    const number = Number(source);
    return Number.isFinite(number) ? {value: number} : {reason: 'format'};
  }

  function field(row, key, branch, index) {
    return row && row[key + 'Field'] || `plot-${branch}-${key}-${index + 1}`;
  }

  function checkPoints(coefficient, rows) {
    if (coefficient !== 6 && coefficient !== -6) {
      return {ok: false, reason: 'coefficient', field: 'plot-coefficient'};
    }
    if (!Array.isArray(rows)) return {ok: false, reason: 'count', field: 'plot-left-x-1'};

    const grouped = Object.fromEntries(BRANCHES.map(branch => [branch, []]));
    for (const row of rows) {
      if (!row || !Object.prototype.hasOwnProperty.call(grouped, row.branch)) {
        return {ok: false, reason: 'format', field: row && row.xField || 'plot-left-x-1'};
      }
      grouped[row.branch].push(row);
    }
    for (const branch of BRANCHES) {
      if (grouped[branch].length !== REQUIRED_POINTS_PER_BRANCH) {
        const index = Math.min(grouped[branch].length, REQUIRED_POINTS_PER_BRANCH - 1);
        return {
          ok: false,
          reason: 'count',
          field: field(grouped[branch][index], 'y', branch, index),
        };
      }
    }

    const points = [];
    for (const branch of BRANCHES) {
      const seen = new Set();
      for (let index = 0; index < grouped[branch].length; index++) {
        const row = grouped[branch][index];
        const xField = field(row, 'x', branch, index);
        const yField = field(row, 'y', branch, index);
        const xResult = decimal(row.x);
        if (xResult.reason) return {ok: false, reason: xResult.reason, field: xField};
        const x = xResult.value;
        if (branch === 'left' ? x < -6 || x > -1 : x < 1 || x > 6) {
          return {ok: false, reason: 'range', field: xField};
        }
        if (seen.has(x)) return {ok: false, reason: 'duplicate', field: xField};
        seen.add(x);

        const yResult = decimal(row.y);
        if (yResult.reason) return {ok: false, reason: yResult.reason, field: yField};
        const exactY = coefficient / x;
        const displayY = Number(exactY.toFixed(2));
        if (yResult.value !== displayY) return {ok: false, reason: 'incorrect', field: yField};
        points.push({branch, x, y: exactY, displayY});
      }
    }
    return {ok: true, coefficient, points};
  }

  function branchTrend(points, branch) {
    const values = points.filter(point => point.branch === branch).slice().sort((a, b) => a.x - b.x);
    if (values.length < 2) return null;
    let direction = 0;
    for (let index = 1; index < values.length; index++) {
      const difference = values[index].y - values[index - 1].y;
      if (Math.abs(difference) < 1e-10) return 'constant';
      const currentDirection = difference > 0 ? 1 : -1;
      if (direction && currentDirection !== direction) return 'non-monotonic';
      direction = currentDirection;
    }
    return direction > 0 ? 'increasing' : 'decreasing';
  }

  function checkTrends(points, answers = {}) {
    if (!Array.isArray(points) || !BRANCHES.every(branch => points.some(point => point.branch === branch))) {
      return {ok: false, reason: 'points', field: 'plot-left-trend'};
    }
    const trends = {};
    for (const branch of BRANCHES) {
      const fieldName = answers[branch + 'Field'] || `plot-${branch}-trend`;
      const answer = answers[branch];
      if (!answer) return {ok: false, reason: 'empty', field: fieldName};
      if (answer !== 'increasing' && answer !== 'decreasing') {
        return {ok: false, reason: 'format', field: fieldName};
      }
      const expected = branchTrend(points, branch);
      if (!expected || expected === 'constant' || expected === 'non-monotonic') {
        return {ok: false, reason: 'points', field: fieldName};
      }
      if (answer !== expected) return {ok: false, reason: 'incorrect', field: fieldName, expected};
      trends[branch] = expected;
    }
    return {ok: true, trends};
  }

  return {checkPoints, checkTrends};
});
