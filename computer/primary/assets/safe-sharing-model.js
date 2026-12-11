(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.SafeSharingModel = model;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const audiences = {classroom: '本班师生', family: '家人', public: '所有人'};
  const tasks = [
    {
      title: '班级墙上的豆苗',
      prompt: '老师想把你和小禾的两条观察一起放到班级墙。问问小禾，再做一张给本班看的卡。',
      own: '今天，豆苗冒出了两片新叶。',
      friend: '豆苗的根像细细的白线。',
      private: '家人的电话卡',
      unapproved: '几位同学的合照',
      unapprovedNote: '照片里的同学还没答应分享。',
      reply: '“可以给本班老师和同学看。请在这句话旁边写上我的名字。”',
      audience: 'classroom',
      friendRequired: true
    },
    {
      title: '给家人的花坛记录',
      prompt: '想给家人看你在花坛里的发现。小禾也写了一句话，问问她，再决定这张卡可以带上哪些材料。',
      own: '一只蝴蝶停在花瓣上。',
      friend: '风一来，小花像在点头。',
      private: '写着家庭住址的纸条',
      unapproved: '同桌的语音留言',
      unapprovedNote: '同桌还没答应分享这段留言。',
      reply: '“这句话只给本班看，请别放进给家人的卡片。”',
      audience: 'family',
      friendRequired: false
    }
  ];

  function checkDraft(task, draft) {
    const feedback = [];
    if (draft.private) feedback.push('拿掉' + task.private + '。观察卡用不到家里的私人信息。');
    if (draft.unapproved) feedback.push('先拿掉' + task.unapproved + '。' + task.unapprovedNote);
    if (!draft.own) feedback.push('选上你自己写的那条观察，收卡的人才知道你发现了什么。');
    if (draft.audience !== task.audience) {
      feedback.push('这张卡要给' + audiences[task.audience] + '看，请再选一次谁能看。');
    }
    if (!draft.asked) {
      feedback.push('点“问问小禾”，听听她同意谁看自己的话。');
    } else if (draft.friend && draft.audience !== 'classroom') {
      feedback.push('小禾只同意本班看。写上她的名字也不能把她的话给其他人看。');
    }
    if (task.friendRequired && !draft.friend) feedback.push('班级墙想收两个人的观察，还缺小禾的那一句。');
    if (draft.friend && !draft.credit) feedback.push('用到小禾写的话时，要在那句话旁写上“小禾记录”。');
    return feedback;
  }

  return {audiences, tasks, checkDraft};
});
