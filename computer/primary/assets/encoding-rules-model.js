(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.EncodingRulesModel = model;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const groups = [
    {name: '故事书', books: ['月亮邮局', '小熊探路', '云朵船']},
    {name: '科普书', books: ['昆虫观察站', '火山的秘密', '星空地图']}
  ];
  const schemes = {letters: ['A', 'B'], numbers: ['1', '2']};
  const digits = ['1', '2', '3'];

  function makeCodes(scheme, suffixes) {
    const prefixes = Object.prototype.hasOwnProperty.call(schemes, scheme) && schemes[scheme];
    if (!prefixes || !Array.isArray(suffixes) || suffixes.length !== groups.length * digits.length) {
      return {error: '请先选择组码，并为六本书选择序号。'};
    }
    if (suffixes.some(value => !digits.includes(value))) return {error: '请为每本书选择 1、2 或 3。'};
    for (let group = 0; group < groups.length; group++) {
      const values = suffixes.slice(group * digits.length, (group + 1) * digits.length);
      if (new Set(values).size !== digits.length) {
        return {error: groups[group].name + '有重复序号。请让同组的三本书各用一个序号。'};
      }
    }
    return {codes: suffixes.map((digit, index) => prefixes[Math.floor(index / digits.length)] + digit)};
  }

  function decode(codes, code) {
    if (!Array.isArray(codes) || codes.length !== groups.length * digits.length ||
        new Set(codes).size !== codes.length) return null;
    const index = codes.indexOf(code);
    if (index < 0) return null;
    return groups[Math.floor(index / digits.length)].books[index % digits.length];
  }

  return {groups, schemes, digits, makeCodes, decode};
});
