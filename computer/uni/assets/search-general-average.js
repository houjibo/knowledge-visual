(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const model=window.SearchGeneralAverageModel,form=$('general-average-form'),status=$('general-average-status'),
    result=$('general-average-result');
  if(!model||typeof model.analyze!=='function'||typeof model.matches!=='function'){
    status.textContent='一般规模模型未加载。仍可阅读推导并使用上方有限实验。';return;
  }
  $('general-average-check').disabled=false;
  const fields=['general-size','general-probability','general-linear','general-binary','general-bound'].map($);
  const fmt=r=>r.denominator==='1'?r.numerator:r.numerator+'/'+r.denominator;
  function clear(){
    result.hidden=true;result.textContent='';
    fields.forEach(f=>f.removeAttribute('aria-invalid'));
    status.textContent='条件或答案已修改，请重新核对。';
  }
  form.addEventListener('input',clear);form.addEventListener('change',clear);
  form.addEventListener('submit',event=>{
    event.preventDefault();clear();
    const [size,p,linear,binary,bound]=fields;
    const report=model.analyze(size.valueAsNumber,Number(p.value));
    const invalid=[];
    if(!report||!size.validity.valid) invalid.push(size);
    if(!model.parseFraction(linear.value)) invalid.push(linear);
    if(!model.parseFraction(binary.value)) invalid.push(binary);
    if(!bound.value) invalid.push(bound);
    if(invalid.length){
      invalid.forEach(f=>f.setAttribute('aria-invalid','true'));
      status.textContent='请填写 1—1000000 的整数规模、非负整数或分数，以及增长界判断。分母须大于零。';
      invalid[0].focus();return;
    }
    const wrong=[];
    if(!model.matches(linear.value,report.linear)) wrong.push(linear);
    if(!model.matches(binary.value,report.binary)) wrong.push(binary);
    if(bound.value!=='linear-log') wrong.push(bound);
    if(wrong.length){
      wrong.forEach(f=>f.setAttribute('aria-invalid','true'));
      status.textContent='部分预测需要订正。先分别求成功和缺失的条件平均，再按概率加权。';
      wrong[0].focus();return;
    }
    status.textContent='预测正确。比较条件平均与总平均，可展开上方推导核对。';
    result.textContent='n='+report.size+'，成功概率 '+report.successQuarters+'/4。\n'+
      '二分成功次数总和 S='+report.foundSum+'，缺失次数总和 F='+report.missingSum+'。\n'+
      '成功组均匀均值'+(report.successQuarters===0?'（组概率为零，条件均值未定义，以下为假设值）':'')+'：顺序 '+fmt(report.found.linear)+'，二分 '+fmt(report.found.binary)+'。\n'+
      '缺失组均匀均值'+(report.successQuarters===4?'（组概率为零，条件均值未定义，以下为假设值）':'')+'：顺序 '+fmt(report.missing.linear)+'，二分 '+fmt(report.missing.binary)+'。\n'+
      '总平均：顺序 '+fmt(report.linear)+'，二分 '+fmt(report.binary)+'。';
    result.hidden=false;
  });
})();
