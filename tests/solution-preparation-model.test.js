const assert = require('node:assert/strict');
const Model = require('../chemistry/high/assets/solution-preparation-model.js');

const routes = Model.getRoutes();
assert.deepEqual(routes.map(route => route.id), ['solid', 'stock']);
assert.ok(Object.isFrozen(routes) && routes.every(Object.isFrozen));
assert.equal(Model.getRoute('unknown'), null);

function validAnswers(route) {
  return {
    flask: 'volumetric-100ml',
    quantity: String(route.quantity),
    volumeMeaning: 'final-solution-volume',
    order: route.steps.map(step => step.id),
    operations: Object.fromEntries(route.operations.map(item => [item.id, item.expected])),
    deviations: Object.fromEntries(route.deviations.map(item => [item.id, item.expected])),
    record: {
      amount: String(route.amount),
      concentration: String(route.targetConcentration),
    },
  };
}

for (const route of routes) {
  assert.equal(route.steps.length, route.id === 'solid' ? 8 : 10, route.id + ' has the expected ordered operations');
  const original = validAnswers(route);
  const before = JSON.stringify(original);
  const result = Model.checkPreparation(route.id, original);
  assert.equal(result.ok, true, route.id);
  assert.equal(result.record.amount, route.amount);
  assert.equal(result.record.concentration, route.targetConcentration);
  assert.equal(result.record.finalVolumeLitres, 0.1);
  assert.equal(JSON.stringify(original), before, route.id + ' inputs are not mutated');
  assert.ok(Object.isFrozen(result) && Object.isFrozen(result.record));

  assert.equal(Model.checkPlan(route.id, {flask: 'cylinder-100ml', quantity: route.quantity, volumeMeaning: 'final-solution-volume'}).field, 'flask');
  assert.deepEqual(Model.checkPlan(route.id, {flask: '', quantity: route.quantity, volumeMeaning: 'final-solution-volume'}).error, 'empty');
  assert.deepEqual(Model.checkPlan(route.id, {flask: 'volumetric-100ml', quantity: '', volumeMeaning: 'final-solution-volume'}), {ok: false, field: 'quantity', error: 'empty'});
  assert.deepEqual(Model.checkPlan(route.id, {flask: 'volumetric-100ml', quantity: 'NaN', volumeMeaning: 'final-solution-volume'}), {ok: false, field: 'quantity', error: 'format'});
  assert.deepEqual(Model.checkPlan(route.id, {flask: 'volumetric-100ml', quantity: String(route.quantity * 10), volumeMeaning: 'final-solution-volume'}), {ok: false, field: 'quantity', error: 'incorrect'});
  assert.equal(Model.checkPlan(route.id, {flask: 'volumetric-100ml', quantity: String(route.quantity), volumeMeaning: 'added-water-volume'}).field, 'volumeMeaning');

  assert.deepEqual(Model.checkProcedureOrder(route.id, original.order).ok, true);
  assert.equal(Model.checkProcedureOrder(route.id, null).error, 'format');
  assert.equal(Model.checkProcedureOrder(route.id, []).error, 'missing');
  assert.equal(Model.checkProcedureOrder(route.id, [...original.order, 'extra']).error, 'extra');
  const duplicateOrder = [...original.order];
  duplicateOrder[1] = duplicateOrder[0];
  assert.equal(Model.checkProcedureOrder(route.id, duplicateOrder).error, 'duplicate');
  const wrongOrder = [...original.order];
  [wrongOrder[0], wrongOrder[1]] = [wrongOrder[1], wrongOrder[0]];
  assert.equal(Model.checkProcedureOrder(route.id, wrongOrder).error, 'incorrect');
  const unknownOrder = [...original.order];
  unknownOrder[0] = 'unknown';
  assert.equal(Model.checkProcedureOrder(route.id, unknownOrder).error, 'format');

  assert.equal(Model.checkOperations(route.id, original.operations).ok, true);
  assert.equal(Model.checkOperations(route.id, null).error, 'format');
  const wrongOperations = {...original.operations, [route.operations[0].id]: 'unlisted'};
  assert.equal(Model.checkOperations(route.id, wrongOperations).error, 'format');
  const incorrectOperations = {...original.operations, [route.operations[0].id]: route.operations[0].options.find(option => option.value !== route.operations[0].expected).value};
  assert.equal(Model.checkOperations(route.id, incorrectOperations).error, 'incorrect');
  const missingOperation = {...original.operations};
  delete missingOperation[route.operations[0].id];
  assert.equal(Model.checkOperations(route.id, missingOperation).error, 'missing');

  assert.equal(Model.checkDeviations(route.id, original.deviations).ok, true);
  const wrongDeviation = {...original.deviations, [route.deviations[0].id]: route.deviations[0].expected === 'lower' ? 'higher' : 'lower'};
  assert.equal(Model.checkDeviations(route.id, wrongDeviation).error, 'incorrect');
  assert.equal(Model.checkDeviations(route.id, {}).error, 'missing');
  assert.equal(Model.checkDeviations(route.id, {...original.deviations, [route.deviations[0].id]: 'sideways'}).error, 'format');

  assert.equal(Model.checkRecord(route.id, original.record).ok, true);
  assert.deepEqual(Model.checkRecord(route.id, {amount: '', concentration: String(route.targetConcentration)}), {ok: false, field: 'amount', error: 'empty'});
  assert.deepEqual(Model.checkRecord(route.id, {amount: 'Infinity', concentration: String(route.targetConcentration)}), {ok: false, field: 'amount', error: 'format'});
  assert.deepEqual(Model.checkRecord(route.id, {amount: String(route.amount * 2), concentration: String(route.targetConcentration)}), {ok: false, field: 'amount', error: 'incorrect'});
  assert.deepEqual(Model.checkRecord(route.id, {amount: String(route.amount), concentration: ''}), {ok: false, field: 'concentration', error: 'empty'});
  assert.deepEqual(Model.checkRecord(route.id, {amount: String(route.amount), concentration: '1/0'}), {ok: false, field: 'concentration', error: 'format'});
  assert.deepEqual(Model.checkRecord(route.id, {amount: String(route.amount), concentration: String(route.targetConcentration + 1)}), {ok: false, field: 'concentration', error: 'incorrect'});

  const partial = validAnswers(route);
  partial.deviations[route.deviations[0].id] = '';
  assert.equal(Model.checkPreparation(route.id, partial).field, 'deviation-' + route.deviations[0].id);
}

const stockRoute = Model.getRoute('stock');
assert.deepEqual(stockRoute.steps.map(step => step.id), ['calculate', 'aliquot-stock', 'rinse-pipette', 'measure-first', 'transfer-first', 'measure-second', 'transfer-second', 'near-mark', 'to-mark', 'mix']);
assert.equal(stockRoute.operations.find(operation => operation.id === 'condition-pipette').expected, 'rinse-with-stock');
assert.equal(Model.checkOperations('stock', {...validAnswers(stockRoute).operations, 'condition-pipette': 'water-only'}).reason, stockRoute.operations.find(operation => operation.id === 'condition-pipette').reason);
assert.equal(Model.checkDeviations('stock', {...validAnswers(stockRoute).deviations, 'pipette-not-conditioned': 'higher'}).reason, stockRoute.deviations.find(deviation => deviation.id === 'pipette-not-conditioned').reason);

assert.deepEqual(Model.checkPreparation('unknown', {}), {ok: false, field: 'route', error: 'unknown'});
for (const invalid of ['', '0', '-1', '1/0', '0/0', 'Infinity', 'NaN', '0x10', '1e-1', '1/2/3', '1+2', '1 mol', '1,5']) {
  assert.equal(Model.readNumber(invalid), null, invalid);
}
assert.equal(Model.readNumber(' １ ／ １０ '), 0.1);
assert.equal(Model.readNumber('.25'), 0.25);
assert.equal(Model.checkPreparation('solid', {}).ok, false);

console.log('High chemistry solution preparation model: solid eight-step and stock ten-step order (including a separate rinse aliquot and pipette conditioning), critical operations, deviation direction, independent record calculations and invalid-input boundaries passed.');
