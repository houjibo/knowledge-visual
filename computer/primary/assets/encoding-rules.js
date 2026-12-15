(function () {
  'use strict';
  const byId = id => document.getElementById(id);
  const model = window.EncodingRulesModel;
  if (!model || !window.SubjectProgress) {
    byId('model-status').textContent = '练习未能加载，请刷新页面后重试。';
    return;
  }
  const {groups, digits, makeCodes, decode} = model;
  const form = byId('encode-form');
  const decodeForm = byId('decode-form');
  const encodeFeedback = byId('encode-feedback');
  const decodeFeedback = byId('decode-feedback');
  const section = byId('decode-section');
  const progress = byId('progress');
  let checkedCodes = null;
  const targetCodeIndex = 4;
  const books = groups.flatMap(group => group.books);

  function option(value, label) {
    const item = document.createElement('option');
    item.value = value;
    item.textContent = label;
    return item;
  }

  groups.forEach((group, groupIndex) => {
    const container = document.createElement('div');
    container.className = 'encoding-group';
    const heading = document.createElement('h3');
    heading.textContent = group.name;
    container.append(heading);
    group.books.forEach((book, bookIndex) => {
      const index = groupIndex * digits.length + bookIndex;
      const row = document.createElement('div');
      row.className = 'book-row';
      const label = document.createElement('label');
      label.htmlFor = 'suffix-' + index;
      label.textContent = book;
      const select = document.createElement('select');
      select.id = 'suffix-' + index;
      select.append(option('', '选序号'));
      digits.forEach(digit => select.append(option(digit, digit)));
      row.append(label, select);
      container.append(row);
    });
    byId('groups').append(container);
  });
  books.forEach(book => byId('decoded-book').append(option(book, book)));

  function updateProgress() {
    const record = window.SubjectProgress.read('computer', 'primary');
    progress.textContent = record && record['encoding-rules'] === true
      ? '本机已记录图书编码与解码完成。'
      : record === null ? '本机进度暂不可用，仍可练习。' : '编码和解码都通过后，本机会记录完成。';
  }

  function invalidate() {
    checkedCodes = null;
    encodeFeedback.textContent = '';
    decodeFeedback.textContent = '';
    byId('decode-prompt').textContent = '';
    byId('code-list').replaceChildren();
    decodeForm.reset();
    section.hidden = true;
  }

  form.addEventListener('change', invalidate);
  form.addEventListener('submit', event => {
    event.preventDefault();
    invalidate();
    const suffixes = books.map((_, index) => byId('suffix-' + index).value);
    const result = makeCodes(byId('scheme').value, suffixes);
    if (result.error) {
      encodeFeedback.textContent = result.error;
    } else {
      checkedCodes = result.codes;
      encodeFeedback.textContent = '编码通过。六个代码分别是 ' + checkedCodes.join('、') + '。每本书都有唯一代码。';
      byId('decode-prompt').textContent = '借书记录上的代码是 ' + checkedCodes[targetCodeIndex] + '。查看代码对照，找出对应的书。';
      books.forEach((book, index) => {
        const line = document.createElement('li');
        line.textContent = checkedCodes[index] + '　《' + book + '》';
        byId('code-list').append(line);
      });
      section.hidden = false;
    }
    encodeFeedback.focus();
  });

  byId('decoded-book').addEventListener('change', () => { decodeFeedback.textContent = ''; });
  decodeForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!checkedCodes) return;
    const chosen = byId('decoded-book').value;
    const answer = decode(checkedCodes, checkedCodes[targetCodeIndex]);
    if (!chosen) decodeFeedback.textContent = '请先选择一本书。';
    else if (chosen !== answer) decodeFeedback.textContent = '再看一看代码对应的位置。';
    else {
      decodeFeedback.textContent = checkedCodes[targetCodeIndex] + ' 对应《' + answer + '》，解码正确。';
      const saved = window.SubjectProgress.markComplete('computer', 'primary', 'encoding-rules');
      progress.textContent = saved ? '本机已记录图书编码与解码完成。' : '本次练习已完成，本机暂时无法保存进度。';
    }
    decodeFeedback.focus();
  });

  updateProgress();
  byId('model-status').hidden = true;
  byId('check-codes').disabled = false;
})();
