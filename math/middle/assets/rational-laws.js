(function () {
    'use strict';
    const lab = document.querySelector('#rational-laws');
    if (!lab) return;
    const select = lab.querySelector('#laws-case');
    const rewrite = lab.querySelector('#laws-rewrite');
    const law = lab.querySelector('#laws-law');
    const result = lab.querySelector('#laws-result');
    const submit = lab.querySelector('#laws-check');
    const feedback = lab.querySelector('#laws-feedback');
    const model = globalThis.RationalLawsModel;
    if (!model) {
        feedback.textContent = '运算模型加载失败，请刷新页面重试。';
        return;
    }
    function option(parent, value, text) {
        const item = document.createElement('option');
        item.value = value;
        item.textContent = text;
        parent.append(item);
    }
    function normalizedResult() {
        return result.value.trim().replace(/−/g, '-');
    }
    function ready() {
        submit.disabled = rewrite.value === '' || law.value === '' || !/^-?\d+$/.test(normalizedResult());
    }
    function render() {
        const item = model.getCase(select.value);
        lab.querySelector('#laws-expression').textContent = item.expression;
        rewrite.replaceChildren();
        option(rewrite, '', '请选择改写');
        item.rewrites.forEach((entry, index) => option(rewrite, String(index), entry.text));
        law.value = '';
        result.value = '';
        feedback.textContent = '先选择保持原值的简便改写，再说明运算律并计算。';
        ready();
    }
    model.cases.forEach(item => option(select, item.id, item.expression));
    option(law, '', '请选择运算律');
    model.laws.forEach(name => option(law, name, name));
    select.addEventListener('change', render);
    [rewrite, law, result].forEach(control => control.addEventListener('input', () => {
        feedback.textContent = '答案已修改，请重新检验。';
        ready();
    }));
    lab.querySelector('form').addEventListener('submit', event => {
        event.preventDefault();
        if (submit.disabled) return;
        const checked = model.check(select.value, Number(rewrite.value), law.value, normalizedResult());
        const errors = [];
        if (!checked.rewrite) errors.push('改写改变了原式的值，请检查符号和括号');
        if (!checked.law) errors.push('再判断使用了哪条运算律');
        if (!checked.result) errors.push('重新计算原式的结果');
        feedback.textContent = errors.length ? errors.join('。') + '。' : '完全正确。' + model.getCase(select.value).reason;
    });
    select.disabled = false;
    rewrite.disabled = false;
    law.disabled = false;
    result.disabled = false;
    render();
})();
