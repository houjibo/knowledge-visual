const assert = require('node:assert/strict');
const {routes, checkExpression, checkTime} = require('../math/middle/assets/inverse-journey-model.js');

for (const route of Object.values(routes)) {
  const distance = route.speed * route.hours;
  const v = route.speed;
  for (const expr of [
    distance + '/v', ' t = ' + distance + '.000 / V', '(' + route.speed + '*' + route.hours + ')/v',
    distance + '/(v/2)/2', '(' + distance + '×v)/(v*v)', '-(-' + distance + '/v)', distance + '/(v÷1)',
    '1/(v/' + distance + ')',
  ]) assert.equal(checkExpression(route, expr), 'correct', expr);
  for (const expr of [String(route.hours), 'v/' + distance, distance + '*v', v + '/v', '0/v', '-1/v', distance + '.0000000000000000000001/v']) {
    assert.equal(checkExpression(route, expr), 'incorrect', expr);
  }
  for (const expr of ['v/', '(1/v', '2 3/v', '1/0/v', 't=v+1', 'x', '3v', '()','1..0/v','v)']) {
    assert.equal(checkExpression(route, expr), 'format', expr);
  }
  assert.equal(checkExpression(route, '  '), 'empty');
  for (const speed of route.speeds) {
    assert.equal(checkTime(route, speed, String(distance / speed)), 'correct');
    assert.equal(checkTime(route, speed, distance + ' / ' + speed), 'correct');
    assert.equal(checkTime(route, speed, '0'), 'incorrect');
    assert.equal(checkTime(route, speed, (distance + 1) + '/' + speed), 'incorrect');
    assert.equal(checkTime(route, speed, '3/0'), 'format');
    assert.equal(checkTime(route, speed, ' '), 'empty');
  }
}
assert.equal(checkExpression(routes.coach, 'ｔ＝（３０×３）÷ｖ'), 'correct');
assert.equal(checkTime(routes.boat, 16, '３／２'), 'correct');
console.log('OK fixed-distance journey expressions and time predictions');
