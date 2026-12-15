(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.DataStoryModel = model;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const days = ['周一', '周二', '周三', '周四', '周五'];
  // Each entry represents one fictional loan, with no borrower information.
  const records = [2, 0, 3, 1, 2, 4, 1, 2, 0, 3, 2, 1, 3, 2, 1];
  function tally(entries) {
    if (!Array.isArray(entries) || !Array.from(entries).every(day => Number.isInteger(day) && day >= 0 && day < days.length)) return null;
    return days.map((_, day) => entries.filter(value => value === day).length);
  }
  function integer(value) {
    if (typeof value !== 'string' && typeof value !== 'number') return null;
    const s = String(value).trim();
    return /^(0|[1-9][0-9]*)$/.test(s) && Number.isSafeInteger(Number(s)) ? Number(s) : null;
  }
  function checkCounts(values) {
    if (!Array.isArray(values) || values.length !== days.length) return false;
    const expected = tally(records);
    return Array.from(values).every((value, i) => integer(value) === expected[i]);
  }
  function difference(counts, first, second) {
    if (!Array.isArray(counts) || counts.length !== days.length ||
        !Array.from(counts).every(n => Number.isSafeInteger(n) && n >= 0) ||
        !Number.isInteger(first) || !Number.isInteger(second) ||
        first < 0 || second < 0 || first >= days.length || second >= days.length) return null;
    return counts[first] - counts[second];
  }
  function checkStory(amount, claim) {
    return integer(amount) === difference(tally(records), 2, 4) && claim === 'observed-only';
  }
  return {days, records, tally, integer, checkCounts, difference, checkStory};
});
