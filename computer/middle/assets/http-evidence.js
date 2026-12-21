(function () {
  'use strict';
  const el = id => document.getElementById('http' + id);
  if (typeof HttpEvidenceModel === 'undefined') {
    el('Feedback').textContent = '协议模型未加载，请刷新页面重试。'; return;
  }
  let retransmitted = false;
  function render() {
    const r = HttpEvidenceModel.response(el('Case').value, retransmitted);
    el('Header').textContent = r.header.replace(/\r/g, '');
    el('Bytes').textContent = HttpEvidenceModel.hex(r.received);
    el('Length').textContent = '正文应有 ' + r.length + ' 字节，当前收到 ' + r.received.length + ' 字节。';
    el('Source').textContent = r.decoded === null ? '示例等待完整正文' : r.decoded;
    el('Preview').textContent = r.decoded === null ? '等待正文' : r.decoded.slice(3, -4);
    el('Retry').hidden = r.ready;
    el('Retry').disabled = r.ready;
  }
  el('Case').addEventListener('change', () => {
    retransmitted = false; el('Diagnosis').value = ''; el('Feedback').textContent = ''; render();
  });
  el('Retry').addEventListener('click', () => {
    retransmitted = true; render(); el('Feedback').textContent = '示例中缺失的字节已重传，正文可以解码。';
  });
  el('Check').addEventListener('click', () => {
    const answer = HttpEvidenceModel.response(el('Case').value).answer;
    const feedback = {
      complete: '正确。正文完整，声明的字符集与编码一致。',
      encoding: '正确。字节完整，声明的字符集与正文编码不一致。',
      transport: '正确。示例中正文缺失，TCP 可重传缺失字节。连接失败时也可能无法完成。',
      application: '正确。404 是应用层响应状态，错误页面仍可通过网络完整送达。'
    };
    el('Feedback').textContent = el('Diagnosis').value === answer ? feedback[answer]
      : '比较响应状态、声明的字符集和收到的字节数，再判断原因。';
  });
  el('Fields').disabled = false; render();
})();
