const assert = require('node:assert/strict');
const model = require('../ai/uni/assets/turing-test-model');
const answers = {
  text:['limited','single'],
  voice:['text','confound'],
  repeated:['rate','sample'],
  room:['debate','system'],
  scope:['task','different']
};
assert.deepEqual(model.cases.map(c=>c.id),Object.keys(answers));
let combinations=0;
for(const c of model.cases){
  assert.deepEqual(c.questions.map(q=>q.answer),answers[c.id]);
  for(const q of c.questions){
    assert.equal(new Set(q.options.map(o=>o.id)).size,3);
    assert.ok(q.options.some(o=>o.id===q.answer));
  }
  const choices=c.questions.map(q=>[...q.options.map(o=>o.id),'','unknown']);
  for(const claim of choices[0]) for(const reason of choices[1]){
    const result=model.evaluate(c.id,{claim,reason});
    const correct=[claim===answers[c.id][0],reason===answers[c.id][1]];
    assert.deepEqual(result.results.map(r=>r.correct),correct);
    assert.equal(result.correct,correct.every(Boolean));
    assert.equal(Boolean(result.explanation),result.correct);
    combinations++;
  }
}
assert.equal(combinations,125);
assert.equal(model.evaluate('missing',{}),null);
assert.equal(model.evaluate('text',null),null);
assert.equal(32/40,0.8);
console.log('Turing test: 125 answer combinations checked.');
