const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const material = 'docs/assessments/middle-inverse-journey-ready-materials-2026-12-13.json';
const prior = 'docs/assessments/middle-inverse-journey-model-materials-2026-12-12.json';
const priorSha = '9c1b8f7352ca198a50c339921c30a33bc7d9b60d9968066d3d12f0dafe76fddb';
const read = name => JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
const hash = raw => createHash('sha256').update(raw).digest('hex');
function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(k => [k, stable(value[k])]));
  return value;
}
function fingerprint(data) {
  const keys = ['flows','image_reviews','local_readiness_diagnostic','original_public_failure'];
  return hash(JSON.stringify(stable(Object.fromEntries(keys.map(k => [k, data[k]])))));
}
const resources = {
  'math/assets/js/common.js': '298d43d1358142a82d41f1c40f52ef154cc39de022cc72ed4c56b8a2c15cfbb9',
  'math/assets/js/stage-directory-progress.js': 'e8abf61be68f73869fe36660bf97b118b68605e7c942199e0e7092ed6951e149',
  'math/middle/assets/inverse-journey-model.js': '4591bc7450a928d3ebcf568c620dfb5bc1bd370d54d651775d09baa89183f2ef',
  'math/middle/assets/inverse-journey.js': '38c2354c447a1cb8487ecfd8854d4c6b67c814843afcd99d9d0a12ea439f6710',
  'math/middle/assets/nav.js': '124874240a0f9c811de5a7cc4e6d66edd5147040f1bf62775e08f5d934758cfb',
  'math/middle/index.html': '880216818f7fed5c5be4d7cae7fb19ade93b9289f35cd800bf7572a27a8e8518',
  'math/middle/inverse-function.html': 'ced3b2e58d4043fe7bd403686493ce427a764bafdaae36426879acd2a79f1d9d',
};
function cleanStats(s, expected) {
  assert.equal(s.expected, expected, 'executed scope');
  for (const key of ['unexpected','flaky','skipped']) assert.equal(s[key], 0, 'failed/skipped evidence');
}
function images(items, labels) {
  assert.equal(items.length, labels.length * 2, 'image scope');
  assert.deepEqual(items.map(i => i.width + ':' + i.state).sort(), [320,1280].flatMap(w => labels.map(s => w + ':' + s)).sort(), 'image states');
  for (const i of items) assert(i.actually_viewed === true && i.review.trim() && i.review_method === 'direct inspection of this candidate image' && /^[0-9a-f]{64}$/.test(i.sha256), 'actual image review');
}
function check(data = read(material), bindBytes = true) {
  assert.equal(hash(fs.readFileSync(path.join(root, prior))), priorSha, 'original dated material body');
  const old = read(prior);
  assert.equal(data.kind, 'inverse-journey-ready-current-material-review');
  assert.deepEqual(data.prior_review, {path: prior, sha256: priorSha}, 'prior binding');
  assert.equal(data.scope, 'readiness repair for the existing two fixed-route tasks; no mathematical or curriculum status upgrade');
  assert.deepEqual(data.loaded_sha256, resources, 'current resources');
  assert.deepEqual(data.changed_prior_materials, Object.fromEntries(['math/middle/inverse-function.html','math/middle/assets/inverse-journey.js'].map(name => [name, {prior_sha256: old.loaded_sha256[name], current_sha256: resources[name]}])), 'explicit runtime transition');
  if (bindBytes) for (const [name, digest] of Object.entries(resources)) assert.equal(hash(fs.readFileSync(path.join(root, name))), digest, 'new material review required: ' + name);
  for (const key of ['content_material_summary','changed_requirements','academic_groups','academic_gap','student_attainment']) assert.deepEqual(data.source_statuses_unchanged[key], old[key], 'source status/semantics');
  assert.deepEqual(data.errors, []);
  assert.equal(data.flows.length, 2);
  assert.deepEqual(data.flows.map(f => f.width).sort(), [1280,320]);
  for (const f of data.flows) {
    assert(f.before === data.candidate_revision && f.after === f.before && f.normalNative === true && f.faultInjection === false, 'normal identity');
    assert.deepEqual(Object.fromEntries(f.loaded.map(r => [r.path, r.sha256])), resources, 'actual loaded body');
    assert.equal(f.lessonGeometry.viewport, f.width); assert.equal(f.lessonGeometry.rootScroll, f.width);
    const o = f.observed;
    assert.equal(o.initial.model, ''); assert.equal(o.initial.time, ''); assert.equal(o.initial.comparison, false);
    assert.equal(o.coach.first, '30 × 3 = 90 千米'); assert.equal(o.coach.second, '45 × 2 = 90 千米');
    assert.equal(o.fraction.second, '60 × 1.5 = 90 千米'); assert.equal(o.boat.first, '12 × 2 = 24 千米'); assert.equal(o.boat.second, '8 × 3 = 24 千米');
    assert(o.coach.visible && o.fraction.visible && o.boat.visible && !o.newSpeed.visible, 'comparison is current');
    assert.equal(o.recalled.time, '3/2'); assert.equal(o.recalled.domain, 'positive'); assert.equal(o.defaultK, '6');
  }
  images(data.image_reviews, ['journey-record','journey-range','journey-coach','journey-revise','journey-boat','journey-recalled']);
  const diagnostic = data.local_readiness_diagnostic;
  assert.equal(diagnostic.report.revision, data.candidate_revision);
  assert.equal(diagnostic.report.normalNative, false); assert.equal(diagnostic.report.faultInjection, true);
  assert.deepEqual(diagnostic.report.errors, []); assert.equal(diagnostic.report.flows.length, 2);
  for (const f of diagnostic.report.flows) {
    assert(f.normalNative === false && f.faultInjection === true, 'local diagnostic is not ordinary operation');
    assert(f.loading.tabs.length === 5 && f.loading.tabs.every(t => t.disabled) && f.loading.status.includes('正在准备'), 'early modes must wait');
    assert(f.ready.tabs.length === 5 && f.ready.tabs.every(t => !t.disabled) && f.ready.statusHidden, 'initialized modes available');
    assert(f.missing.tabs.find(t => t.id === 'journey').disabled && f.missing.tabs.filter(t => t.id !== 'journey').every(t => !t.disabled) && f.missing.status.includes('尚未载入') && f.other_mode_usable, 'missing dependency preserves other modes');
  }
  images(diagnostic.image_reviews, ['loading','missing']);
  const failure = data.original_public_failure;
  assert.equal(failure.revision, '4220a51ef7edbbdbbe6f12084ff6b08093fd90d2');
  assert.equal(failure.seven_ci_jobs_and_public_bytes_accepted, true);
  assert.equal(failure.public_normal_collected, 6); assert.equal(failure.public_normal_stats.expected, 0); assert.equal(failure.public_normal_stats.unexpected, 6);
  assert.equal(failure.initial_activation.before.ready, 'loading'); assert.equal(failure.initial_activation.before.journeyModel, 'undefined');
  assert.equal(failure.initial_activation.after.panels.find(p => p.id === 'journey').display, 'none');
  assert.equal(failure.after_full_load_activation.before.ready, 'complete'); assert.equal(failure.after_full_load_activation.after.panels.find(p => p.id === 'journey').display, 'block');
  assert.equal(data.observation_fingerprint_sha256, fingerprint(data), 'observation fingerprint');
  assert.equal(data.observation_fingerprint_sha256, 'a0158d8ec15339f4213faa2c3847d81010de55bcbe50ef2e0bade4133f2fcc1c', 'original actual observation retained even with a recomputed fingerprint');
  cleanStats(data.validation.related_stats, 8); assert.equal(data.validation.default_full_reexecuted, false);
  assert.deepEqual(data.rules, {all_mode_buttons_disabled_before_handlers:true,journey_requires_initialized_form:true,missing_model_leaves_other_four_modes_usable:true,early_activation_silently_lost:false,original_answers_and_storage_changed:false});
  assert.deepEqual(data.boundaries, {coverage_percentage:null,student_attainment:null,source_status_upgrade:false,actual_public_repaired_flow_already_accepted:false}, 'bounded repair');
  return data;
}
module.exports = {check, read, material, resources, fingerprint};
if (require.main === module) { check(); console.log('Inverse journey readiness: dated body preserved, delayed/missing model diagnosed, ordinary finite tasks unchanged.'); }
