(function(){
  'use strict';
  const model=window.HighChemistryInquiry;
  function mount(container){
    if(!container) return;
    if(!model){container.textContent='练习模型未加载，请阅读题目后稍后重试。';return;}
    const entries=Object.entries(model.tasks);
    container.innerHTML=`
      <h4>变量控制与物质分离</h4>
      <p>根据屏幕中的模拟记录选择比较条件或分离方法。真实实验须由教师依照学校规程安排。</p>
      <label for="ci-task">选择探究任务</label>
      <select id="ci-task">${entries.map(([id,t])=>`<option value="${id}">${t.name}</option>`).join('')}</select>
      <div id="ci-content"></div>`;
    const selector=container.querySelector('#ci-task'),content=container.querySelector('#ci-content');
    function render(){
      const id=selector.value,task=model.tasks[id];
      const table=(id==='temperature'||id==='size')?`
        <div class="ci-table-wrap" tabindex="0" role="region" aria-label="模拟记录表，可横向滚动"><table><caption>模拟记录 · 达到 10 mL 二氧化碳</caption>
        <thead><tr><th scope="col">组别</th><th scope="col">水温</th><th scope="col">形态</th><th scope="col">质量</th><th scope="col">水量</th><th scope="col">搅拌</th><th scope="col">用时</th></tr></thead>
        <tbody>${model.trials.map(t=>`<tr><th scope="row">${t.id}</th><td data-label="水温">${t.temperature} °C</td><td data-label="形态">${t.size}</td><td data-label="质量">${t.mass} g</td><td data-label="水量">${t.water} mL</td><td data-label="搅拌">${t.stirring}</td><td data-label="用时">${t.seconds} s</td></tr>`).join('')}</tbody></table></div>`:'';
      content.innerHTML=`
        <p>${task.prompt}</p>${table}
        <form id="ci-form">
          ${task.fields.map(f=>`<div class="ci-field"><label for="ci-${f.id}">${f.label}</label>
          <select id="ci-${f.id}" name="${f.id}"><option value="">请选择</option>
          ${f.options.map(o=>`<option value="${o.id}">${o.label}</option>`).join('')}</select></div>`).join('')}
          <button type="submit" class="btn">核对探究方案</button>
        </form>
        <p id="ci-status" role="status" aria-live="polite"></p>`;
      const form=content.querySelector('form'),status=content.querySelector('#ci-status');
      form.addEventListener('change',()=>{
        status.textContent='方案已修改，请重新核对。';
        form.querySelectorAll('select').forEach(s=>s.removeAttribute('aria-invalid'));
      });
      form.addEventListener('submit',event=>{
        event.preventDefault();
        const answers=Object.fromEntries(new FormData(form).entries());
        const result=model.check(id,answers);
        result.fields.forEach(f=>{
          const select=form.elements.namedItem(f.id);
          if(f.correct) select.removeAttribute('aria-invalid');
          else select.setAttribute('aria-invalid','true');
        });
        if(!result.correct){
          status.textContent='部分选择需要订正，请检查比较条件或分离目标。';
          form.elements.namedItem(result.fields.find(f=>!f.correct).id).focus();
          return;
        }
        status.textContent='方案正确。'+result.explanation;
      });
    }
    selector.addEventListener('change',render);
    render();
  }
  window.mountHighChemistryInquiry=mount;
})();
