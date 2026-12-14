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

const readyEvidence = require('../scripts/check_inverse_journey_ready_evidence.cjs');
const actual = readyEvidence.check(undefined, false);
const mutations = [
  [d => { d.prior_review.sha256 = '0'.repeat(64); }, /prior binding/],
  [d => { d.changed_prior_materials['math/middle/inverse-function.html'].prior_sha256 = '0'.repeat(64); }, /runtime transition/],
  [d => { d.loaded_sha256['math/middle/assets/inverse-journey.js'] = '0'.repeat(64); }, /current resources/],
  [d => { d.source_statuses_unchanged.content_material_summary.partial = 16; }, /source status/],
  [d => { d.flows[0].faultInjection = true; }, /normal identity/],
  [d => { d.flows[0].observed.coach.second = '45 × 3 = 90 千米'; }, /45 × 2/],
  [d => { d.flows[0].observed.newSpeed.visible = true; }, /comparison is current/],
  [d => { d.image_reviews[0].actually_viewed = false; }, /actual image review/],
  [d => { d.local_readiness_diagnostic.report.flows[0].normalNative = true; }, /local diagnostic/],
  [d => { d.local_readiness_diagnostic.report.flows[0].loading.tabs[4].disabled = false; }, /early modes/],
  [d => { d.local_readiness_diagnostic.report.flows[0].missing.tabs[0].disabled = true; }, /preserves other modes/],
  [d => { d.original_public_failure.public_normal_stats.unexpected = 0; }, /0 !== 6/],
  [d => { d.validation.related_stats.skipped = 1; }, /failed\/skipped evidence/],
  [d => { d.boundaries.actual_public_repaired_flow_already_accepted = true; }, /bounded repair/],
  [d => { d.flows[0].observed.constant = 'invented feedback'; d.observation_fingerprint_sha256 = readyEvidence.fingerprint(d); }, /original actual observation/],
];
for (const [change, error] of mutations) {
  const changed = structuredClone(actual);
  change(changed);
  assert.throws(() => readyEvidence.check(changed, false), error);
}
console.log('OK frozen inverse journey evidence and 15 independent false-claim refusals');
