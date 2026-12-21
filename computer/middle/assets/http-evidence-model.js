(function (root) {
  'use strict';
  const cases = Object.freeze({
    normal: { status: 200, charset: 'utf-8', text: '你好', missing: false, answer: 'complete' },
    charset: { status: 200, charset: 'windows-1252', text: '你好', missing: false, answer: 'encoding' },
    missing: { status: 200, charset: 'utf-8', text: '你好', missing: true, answer: 'transport' },
    notfound: { status: 404, charset: 'utf-8', text: '未找到', missing: false, answer: 'application' }
  });
  const hex = bytes => Array.from(bytes, b => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
  function response(name, retransmitted = false) {
    const c = cases[name];
    if (!Object.prototype.hasOwnProperty.call(cases, name)) throw new RangeError('Unknown case');
    const body = new TextEncoder().encode('<p>' + c.text + '</p>');
    const ready = !c.missing || retransmitted;
    const header = 'HTTP/1.1 ' + c.status + (c.status === 200 ? ' OK' : ' Not Found') +
      '\r\nContent-Type: text/html; charset=' + c.charset + '\r\nContent-Length: ' + body.length + '\r\n\r\n';
    return { status: c.status, charset: c.charset, length: body.length, header,
      received: ready ? body : body.slice(0, 4), ready, answer: c.answer,
      decoded: ready ? new TextDecoder(c.charset).decode(body) : null };
  }
  const api = { response, hex };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HttpEvidenceModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
