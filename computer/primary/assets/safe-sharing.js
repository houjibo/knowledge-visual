(function () {
  'use strict';

  const {tasks, audiences, checkDraft} = window.SafeSharingModel;
  const byId = id => document.getElementById(id);
  const form = byId('share-form');
  const controls = form.elements;
  const feedback = byId('checks');
  const next = byId('next');
  const progress = byId('progress');
  const slug = 'safe-sharing';
  let taskIndex = 0;
  let asked = false;

  function updateProgress() {
    const record = window.SubjectProgress.read('computer', 'primary');
    if (record && record[slug] === true) {
      progress.textContent = '本机已记录两张观察卡完成。';
    } else {
      progress.textContent = record === null ? '本机进度暂不可用，仍可练习两张卡。' : '两张卡都检查通过后，本机会记录一次完成。';
    }
  }

  function readDraft() {
    return {
      own: controls.own.checked,
      friend: controls.friend.checked,
      private: controls.private.checked,
      unapproved: controls.unapproved.checked,
      credit: controls.credit.checked,
      audience: controls.audience.value,
      asked
    };
  }

  function previewLine(list, source, message) {
    const line = document.createElement('li');
    const label = document.createElement('strong');
    label.textContent = source;
    line.append(label, document.createTextNode(message));
    list.append(line);
  }

  function updatePreview() {
    const task = tasks[taskIndex];
    byId('credit-option').hidden = !controls.friend.checked;
    if (!controls.friend.checked) controls.credit.checked = false;
    const draft = readDraft();
    byId('preview-audience').textContent = draft.audience ? '给' + audiences[draft.audience] + '看' : '还没选谁能看';
    const list = byId('preview-items');
    list.replaceChildren();
    if (draft.own) previewLine(list, '我记录', task.own);
    if (draft.friend) previewLine(list, draft.credit ? '小禾记录' : '还没署名', task.friend);
    if (draft.private) previewLine(list, '私人材料', task.private);
    if (draft.unapproved) previewLine(list, '同伴材料', task.unapproved);
    byId('empty-preview').hidden = list.childElementCount > 0;
    feedback.hidden = true;
    next.hidden = true;
  }

  function showTask() {
    const task = tasks[taskIndex];
    form.reset();
    asked = false;
    byId('reply').textContent = '';
    byId('task-number').textContent = '第 ' + (taskIndex + 1) + ' 张，共 ' + tasks.length + ' 张';
    byId('task-title').textContent = task.title;
    byId('task-prompt').textContent = task.prompt;
    byId('own-text').textContent = task.own;
    byId('friend-text').textContent = task.friend;
    byId('private-text').textContent = task.private;
    byId('unapproved-text').textContent = task.unapproved;
    byId('unapproved-note').textContent = task.unapprovedNote;
    updatePreview();
  }

  form.addEventListener('change', updatePreview);
  byId('ask').addEventListener('click', () => {
    if (asked) return;
    asked = true;
    byId('reply').textContent = '小禾说' + tasks[taskIndex].reply;
    updatePreview();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const messages = checkDraft(tasks[taskIndex], readDraft());
    feedback.replaceChildren();
    feedback.hidden = false;
    const heading = document.createElement('p');
    feedback.append(heading);
    if (messages.length) {
      heading.textContent = '再改一改这张卡。';
      const list = document.createElement('ul');
      for (const message of messages) {
        const line = document.createElement('li');
        line.textContent = message;
        list.append(line);
      }
      feedback.append(list);
    } else if (taskIndex === 0) {
      heading.textContent = '这张卡可以给本班看。两条观察都有作者，小禾也答应了。';
      next.hidden = false;
    } else {
      heading.textContent = '两张卡都完成了！给家人的卡只留下自己的观察，尊重了小禾的心愿。';
      const saved = window.SubjectProgress.markComplete('computer', 'primary', slug);
      progress.textContent = saved ? '本机已记录两张观察卡完成。' : '本次练习已完成，本机暂时无法保存进度。';
    }
    feedback.focus();
  });

  next.addEventListener('click', () => {
    if (taskIndex !== 0 || checkDraft(tasks[0], readDraft()).length) return;
    taskIndex = 1;
    showTask();
    byId('task-title').focus();
  });

  updateProgress();
  showTask();
})();
