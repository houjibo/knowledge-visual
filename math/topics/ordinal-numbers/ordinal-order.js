(function () {
  'use strict';
  const get = id => document.getElementById('ordinal-order-' + id);
  if (!get('row')) return;
  const fruits = {'苹果':'🍎', '梨':'🍐', '桃':'🍑', '橘子':'🍊', '香蕉':'🍌', '葡萄':'🍇'};
  const inputs = [get('total'), get('position')];
  const button = get('check');
  const feedback = get('feedback');
  const model = window.OrdinalOrderModel;
  const scenario = () => ({row:get('row').value, direction:get('direction').value});
  function update() {
    button.disabled = !model || !inputs.every(input => /^\d+$/.test(input.value) && Number(input.value) > 0);
  }
  function render() {
    inputs.forEach(input => { input.value = ''; });
    feedback.textContent = '先填写两个数。';
    const names = model.describe(scenario()).items;
    get('items').style.setProperty('--fruit-count', names.length);
    get('items').replaceChildren(...names.map(name => {
      const item = document.createElement('li');
      const icon = document.createElement('span');
      icon.className = 'fruit';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = fruits[name];
      item.append(icon, document.createTextNode(name));
      return item;
    }));
    update();
  }
  if (!model) {
    feedback.textContent = '队列模型加载失败，请刷新后重试。';
    return;
  }
  ['row','direction'].forEach(id => get(id).addEventListener('change', render));
  inputs.forEach(input => input.addEventListener('input', update));
  button.addEventListener('click', () => {
    const result = model.check(scenario(), inputs[0].value, inputs[1].value);
    const direction = get('direction').value === 'left' ? '左' : '右';
    const messages = [];
    if (!result.totalCorrect) messages.push('再数一数全部水果');
    if (!result.positionCorrect) messages.push('从' + direction + '边开始数梨的位置');
    feedback.textContent = messages.length ? messages.join('，') + '。' :
      '完全正确。一共 ' + result.answer.total + ' 个，从' + direction + '边数梨在第 ' + result.answer.position + ' 个。';
  });
  render();
})();
