(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.DataCheckModel = model;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const rounds = [
    {original: '2477', received: '2977', explanation: '第二位从 4 变成 9，求和规则发现了变化。'},
    {original: '0361', received: '0631', explanation: '第二、三位交换后总和不变，这条规则发现不了这次交换。'},
    {original: '5087', received: '5088', explanation: '前三位相同，收到的校验位从 7 变成 8。'}
  ];

  function checkDigit(payload) {
    if (typeof payload !== 'string' || !/^\d{3}$/.test(payload)) return null;
    const sum = [...payload].reduce((total, digit) => total + Number(digit), 0);
    return String((10 - sum % 10) % 10);
  }

  function inspect(packet) {
    if (typeof packet !== 'string' || !/^\d{4}$/.test(packet)) return null;
    const expected = checkDigit(packet.slice(0, 3));
    return {expected, valid: packet[3] === expected};
  }

  function checkAnswer(packet, digit, validity) {
    const result = inspect(packet);
    if (!result || typeof digit !== 'string' || !/^\d$/.test(digit) ||
        !['valid', 'invalid'].includes(validity)) return false;
    return digit === result.expected && (validity === 'valid') === result.valid;
  }

  return {rounds, checkDigit, inspect, checkAnswer};
});
