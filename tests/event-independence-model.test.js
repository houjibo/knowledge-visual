const test = require('node:test');
const assert = require('node:assert/strict');
const model = require('../math/high/assets/event-independence-model.js');

test('ordered samples independently establish intersections and independence', () => {
  const expected = [[16,8,8,4,true,false], [12,6,6,2,false,false],
    [12,6,6,4,false,false], [16,8,8,0,false,true]];
  assert.equal(model.count, expected.length);
  expected.forEach(([total,a,b,both,independent,exclusive], i) => {
    const c = model.calculate(i), cells = c.cells.flat().filter(Boolean);
    assert.equal(cells.length, total);
    assert.equal(cells.filter(x => x.inA).length, a);
    assert.equal(cells.filter(x => x.inB).length, b);
    assert.equal(cells.filter(x => x.inA && x.inB).length, both);
    assert.deepEqual([c.total,c.aCount,c.bCount,c.bothCount,c.independent,c.exclusive],
      [total,a,b,both,independent,exclusive]);
    assert.equal(c.independent, both * total === a * b);
  });
  for (const i of [-1,4,.5,'1',null]) assert.equal(model.calculate(i), null);
});

test('fraction comparison uses exact ratios and rejects invalid input', () => {
  for (const value of ['1/4','2/8','0.25',' 0.250 ']) assert.equal(model.matchesFraction(value,4,16), true);
  assert.equal(model.matchesFraction('0',0,12), true);
  for (const value of ['', '1/0', '-0.25', '1e-2', '1/3/4', null]) assert.equal(model.matchesFraction(value,1,4), false);
  assert.equal(model.matchesFraction('0.166667',2,12), false);
});
