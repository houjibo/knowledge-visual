const assert = require('node:assert/strict');
const m = require('../computer/primary/assets/data-story-model.js');
assert.deepEqual(m.days, ['周一','周二','周三','周四','周五']);
assert.equal(m.records.length, 15);
const independent = Array(5).fill(0);
for (const day of m.records) independent[day]++;
assert.deepEqual(independent, [2,4,5,3,1]);
assert.deepEqual(m.tally(m.records), independent);
assert.deepEqual(m.tally([...m.records].reverse()), independent);
assert.equal(m.tally([]).reduce((a,b)=>a+b,0), 0);
for (const bad of [null, {}, Array(2), [-1], [5], ['2'], [1.5], [undefined]]) assert.equal(m.tally(bad), null);
let cases=0;
for (let code=0; code<6**5; code++) {
  let n=code;
  const counts=Array.from({length:5},()=>{const digit=n%6;n=Math.floor(n/6);return digit;});
  assert.equal(m.checkCounts(counts.map(String)), counts.every((v,i)=>v===independent[i]));
  for (let a=0;a<5;a++) for (let b=0;b<5;b++) assert.equal(m.difference(counts,a,b),counts[a]-counts[b]);
  cases++;
}
for (const bad of ['', ' ', '-1', '01', '1.0', '1e2', '0x10', 'Infinity', null, [], {}, '9007199254740992']) assert.equal(m.integer(bad),null);
assert.equal(m.checkCounts(['2','4','5','3']),false);
assert.equal(m.checkCounts(Array(5)),false);
assert.equal(m.difference(independent,-1,2),null);
assert.equal(m.difference(independent,2,5),null);
assert.equal(m.difference([1,2,3,4,-1],2,4),null);
assert.equal(m.checkStory('4','observed-only'),true);
for (const claim of ['', 'cause', 'always']) assert.equal(m.checkStory('4',claim),false);
assert.equal(m.checkStory('3','observed-only'),false);
console.log('Data story: 15 records, '+cases+' count vectors and '+(cases*25)+' comparisons checked.');
