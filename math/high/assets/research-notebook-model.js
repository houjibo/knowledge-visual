(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.KVResearchNotebook = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  'use strict';
  const FORMAT = 'kv-math-research-notebook', VERSION = 1;
  const STORAGE_KEY = 'kv-high-research-notebook-v1';
  const MAX_FILE_BYTES = 512 * 1024, MAX_JSON_CHARS = 262144;
  const NOTICE = '研究草稿：结构齐全不代表事实、论证正确或已完成课题；真实参与、教师指导与答辩另需核查。';
  const fields = Object.freeze({
    title: {label:'课题名称', limit:160},
    question: {label:'我提出的研究问题', limit:2000},
    purpose: {label:'为什么研究这个问题', limit:1600},
    scope: {label:'对象、范围与条件', limit:2000},
    sources: {label:'资料来源、定位与使用方式', limit:4000},
    plan: {label:'研究步骤、时间与资源计划', limit:3000},
    expected: {label:'预期结果与核验方式', limit:2000},
    method: {label:'实施方法', limit:3000},
    evidence: {label:'原始证据与记录位置', limit:6000},
    formulation: {label:'数学表达与条件', limit:4000},
    work: {label:'计算或推理过程', limit:4000},
    validation: {label:'如何检验结果', limit:3000},
    limitations: {label:'局限、误差或尚未解决的问题', limit:2000},
    before: {label:'检验前的方案或结论', limit:2000},
    after: {label:'修订后的方案或结论', limit:2000},
    revisionReason: {label:'修订依据，或保留原方案的理由', limit:2000},
    summary: {label:'目前能回答什么，不能回答什么', limit:3000},
    report: {label:'成果提纲与引用说明', limit:3000},
    feedback: {label:'交流/教师反馈记录（选填、本人录入）', limit:2000},
    next: {label:'下一步与待请教的问题', limit:1200},
  });
  const steps = Object.freeze([
    {title:'问题与开题', keys:['title','question','purpose','scope','sources','plan','expected']},
    {title:'实施证据', keys:['method','evidence','formulation','work']},
    {title:'检验与修订', keys:['validation','limitations','before','after','revisionReason']},
    {title:'成果提纲', keys:['summary','report','feedback','next']},
  ]);
  const prompts = Object.freeze({
    modeling: {name:'数学建模', help:'现实问题 → 变量、单位与假设 → 模型求解 → 独立检验与改进。区分模型预测与实测值。', method:'采集/抽样方法与实施步骤', evidence:'原始数据、单位、采集时间与记录位置', formulation:'变量、单位、假设与模型表达式', work:'定参、计算与求解过程'},
    inquiry: {name:'数学探究', help:'数学问题 → 条件与猜想 → 探究方案 → 反例或证明。有限试算提供线索，一般结论需要论证。', method:'探究方案与论证思路', evidence:'试算、图形、反例或资料记录', formulation:'猜想、定义域与适用条件', work:'推理、反例或证明草稿'},
  });
  const keys = Object.keys(fields);
  function blank() { return {format:FORMAT, version:VERSION, kind:'modeling', step:0, fields:Object.fromEntries(keys.map(k=>[k,''])), notice:NOTICE}; }
  function validate(raw) {
    const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('备份须为本页导出的对象。');
    const allowed = ['format','version','kind','step','fields','notice'];
    if (Object.keys(raw).some(k=>!allowed.includes(k)) || allowed.some(k=>!own(raw,k))) throw new Error('备份字段不完整或含未知字段。');
    if (raw.format !== FORMAT || raw.version !== VERSION) throw new Error('备份格式或版本不支持，原草稿保持。');
    if (!own(prompts,raw.kind) || !Number.isInteger(raw.step) || raw.step<0 || raw.step>=steps.length || raw.notice!==NOTICE) throw new Error('课题类型、步骤或格式说明无效。');
    if (!raw.fields || typeof raw.fields !== 'object' || Array.isArray(raw.fields) || Object.keys(raw.fields).length!==keys.length || Object.keys(raw.fields).some(k=>!own(fields,k))) throw new Error('材料字段不完整或含未知字段。');
    const next = blank(); next.kind=raw.kind; next.step=raw.step;
    for (const k of keys) {
      if (!own(raw.fields,k) || typeof raw.fields[k]!=='string' || raw.fields[k].length>fields[k].limit) throw new Error(fields[k].label+'格式或长度不符合本页约定。');
      next.fields[k]=raw.fields[k];
    }
    return next;
  }
  function parse(text) {
    if (typeof text!=='string' || text.length>MAX_JSON_CHARS) throw new Error('备份文本过大或格式无效。');
    let raw; try { raw=JSON.parse(text.replace(/^\uFEFF/,'')); } catch { throw new Error('无法读取JSON，原草稿保持。'); }
    return validate(raw);
  }
  function serialize(draft) { return JSON.stringify(validate(draft),null,2); }
  function structure(draft, step=null) {
    const d=validate(draft);
    if (step!==null && (!Number.isInteger(step)||step<0||step>=steps.length)) throw new Error('无效步骤。');
    const required=(step===null?keys:steps[step].keys).filter(k=>k!=='feedback');
    const missing=required.filter(k=>!d.fields[k].trim());
    return {structureReady:missing.length===0, present:required.length-missing.length, total:required.length, missing};
  }
  function report(draft) {
    const d=validate(draft), lines=['数学课题研究草稿',NOTICE,'类型：'+prompts[d.kind].name,'当前步骤：'+steps[d.step].title,''];
    for (const step of steps) {
      lines.push('【'+step.title+'】');
      for(const k of step.keys) lines.push((prompts[d.kind][k]||fields[k].label)+'：\n'+(d.fields[k]||'（未填写）')+'\n');
    }
    lines.push('反馈为本人录入，未核验反馈者身份或实际答辩；本页不写入知识点掌握记录。');
    return lines.join('\n');
  }
  return Object.freeze({FORMAT,VERSION,STORAGE_KEY,MAX_FILE_BYTES,MAX_JSON_CHARS,NOTICE,fields,steps,prompts,blank,validate,parse,serialize,structure,report});
});
