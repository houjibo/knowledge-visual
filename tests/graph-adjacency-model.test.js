'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const model = require('../math/uni/assets/graph-adjacency-model.js');
const copy = value => structuredClone(value);
function freeze(value) {
  if (value && typeof value === 'object') { Object.freeze(value); for (const item of Object.values(value)) freeze(item); }
  return value;
}
function oracle(ids, edges) {
  const adjacent = (a, b) => edges.some(edge => edge.a === a && edge.b === b || edge.a === b && edge.b === a);
  return {matrix: ids.map(a => ids.map(b => Number(adjacent(a, b)))),
    lists: ids.map(id => ({id, neighbors: ids.filter(other => adjacent(id, other))}))};
}
function matrixAnswer(graph, values) { return {graphKey: graph.graphKey, values}; }
function listAnswer(graph, rows) { return {graphKey: graph.graphKey, rows}; }

let graphCount = 0, cellChecks = 0, rowChecks = 0, edgeChanges = 0;
for (let n = 1; n <= 5; n++) {
  const ids = [0, 2, 7, 11, 23].slice(0, n), possible = [];
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) possible.push([ids[a], ids[b]]);
  for (let mask = 0; mask < 2 ** possible.length; mask++) {
    const edges = possible.filter((_, index) => mask & 2 ** index).map(([a, b]) => ({a, b}));
    const nodes = ids.map((id, index) => ({id, x: index * 17, y: 100, label: String(id)}));
    freeze(nodes); freeze(edges);
    const expected = oracle(ids, edges), actual = model.represent(nodes, edges);
    assert.equal(actual.valid, true); assert.deepEqual(actual.ids, ids);
    assert.deepEqual(actual.matrix, expected.matrix); assert.deepEqual(actual.lists, expected.lists);
    assert.equal(actual.edgeCount, edges.length); assert.equal(actual.adjacencyEntries, 2 * edges.length);
    assert.equal(actual.matrix.flat().reduce((a, b) => a + b, 0), 2 * edges.length);
    assert.equal(actual.lists.reduce((sum, row) => sum + row.neighbors.length, 0), 2 * edges.length);
    const matrix = freeze(matrixAnswer(actual, copy(expected.matrix)));
    const lists = freeze(listAnswer(actual, expected.lists.map(row => ({id: row.id, neighbors: [...row.neighbors].reverse()})).reverse()));
    assert.equal(model.checkMatrix(nodes, edges, matrix).correct, true);
    assert.equal(model.checkLists(nodes, edges, lists).correct, true);
    const permuted = model.represent([...nodes].reverse().map(node => ({...node, x: -55, y: 8})), [...edges].reverse().map(edge => ({a: edge.b, b: edge.a, w: NaN})));
    assert.deepEqual(permuted, actual); // Neither coordinate, input order nor ignored weight changes the representation.
    for (let row = 0; row < n; row++) for (let column = 0; column < n; column++) {
      const wrong = copy(matrix); wrong.values[row][column] = 1 - wrong.values[row][column];
      const result = model.checkMatrix(nodes, edges, wrong);
      assert.deepEqual(result, {valid: true, complete: true, correct: false, unanswered: [],
        mismatches: [{rowId: ids[row], columnId: ids[column], actual: wrong.values[row][column], expected: expected.matrix[row][column]}]});
      wrong.values[row][column] = null;
      assert.deepEqual(model.checkMatrix(nodes, edges, wrong), {valid: true, complete: false, correct: false,
        unanswered: [{rowId: ids[row], columnId: ids[column]}], mismatches: []});
      cellChecks++;
    }
    for (let row = 0; row < n; row++) {
      const wrong = listAnswer(actual, copy(expected.lists)), entry = wrong.rows[row];
      const missing = entry.neighbors.length ? [entry.neighbors.pop()] : [];
      const extra = missing.length ? [] : [entry.id];
      entry.neighbors.push(...extra);
      assert.deepEqual(model.checkLists(nodes, edges, wrong), {valid: true, complete: true, correct: false, unanswered: [],
        mismatches: [{id: entry.id, missing, extra}]});
      entry.neighbors = null;
      assert.deepEqual(model.checkLists(nodes, edges, wrong), {valid: true, complete: false, correct: false, unanswered: [entry.id], mismatches: []});
      rowChecks++;
    }
    for (const [a, b] of possible) {
      const present = edges.some(edge => edge.a === a && edge.b === b);
      const changedEdges = present ? edges.filter(edge => edge.a !== a || edge.b !== b) : [...edges, {a, b}];
      const changed = model.toggle(nodes, edges, b, a), next = oracle(ids, changedEdges);
      assert.equal(changed.valid, true); assert.equal(changed.operation, present ? 'remove' : 'add');
      assert.deepEqual(changed.pair, [a, b]); assert.deepEqual(changed.changedRows, [a, b]);
      assert.deepEqual(changed.before, actual); assert.deepEqual(changed.after.matrix, next.matrix); assert.deepEqual(changed.after.lists, next.lists);
      assert.deepEqual(changed.changedCells, [{rowId: a, columnId: b, before: Number(present), after: Number(!present)},
        {rowId: b, columnId: a, before: Number(present), after: Number(!present)}]);
      assert.equal(changed.after.adjacencyEntries - actual.adjacencyEntries, present ? -2 : 2);
      assert.notEqual(changed.after.graphKey, actual.graphKey);
      assert.equal(model.checkMatrix(nodes, changedEdges, matrix).reason, 'stale-answer');
      assert.equal(model.checkLists(nodes, changedEdges, lists).reason, 'stale-answer');
      assert.deepEqual(model.toggle(nodes, changedEdges, a, b).after, actual);
      edgeChanges++;
    }
    graphCount++;
  }
}
assert.equal(graphCount, 1099); assert.equal(cellChecks, 26705); assert.equal(rowChecks, 5405); assert.equal(edgeChanges, 10650);

const empty = model.represent([], []);
assert.deepEqual(empty, {valid: true, ids: [], graphKey: '[[],[]]', edges: [], matrix: [], lists: [], edgeCount: 0, adjacencyEntries: 0});
assert.equal(model.checkMatrix([], [], matrixAnswer(empty, [])).reason, 'empty-graph');
assert.equal(model.checkLists([], [], listAnswer(empty, [])).reason, 'empty-graph');
assert.equal(model.toggle([], [], 0, 1).valid, false);
const nodes = freeze([{id: 0}, {id: 8}, {id: 19}]), edges = freeze([{a: 0, b: 8}]);
const graph = model.represent(nodes, edges), matrix = matrixAnswer(graph, graph.matrix), lists = listAnswer(graph, graph.lists);
for (const [badNodes, badEdges] of [[null, []], [[], null], [new Array(1), []], [nodes, new Array(1)], [[null], []], [[[]], []], [[0], []], [[{id: -1}], []], [[{id: NaN}], []], [[{id: 1.5}], []], [[{id: 0}, {id: -0}], []], [nodes, [null]], [nodes, [[]]], [nodes, [{a: 0, b: 0}]], [nodes, [{a: 0, b: 100}]], [nodes, [{a: 0, b: 8}, {a: 8, b: 0}]]]) {
  assert.equal(model.represent(badNodes, badEdges).valid, false);
  assert.equal(model.checkMatrix(badNodes, badEdges, matrix).valid, false);
  assert.equal(model.checkLists(badNodes, badEdges, lists).valid, false);
  assert.equal(model.toggle(badNodes, badEdges, 0, 8).valid, false);
}
for (const endpoints of [[0, 0], [0, 99], [false, 8], ['0', 8], [NaN, 8]]) assert.equal(model.toggle(nodes, edges, ...endpoints).reason, 'edge-endpoints');
for (const value of [undefined, false, '0', 2, NaN, Infinity, {}, []]) {
  const answer = copy(matrix); answer.values[0][1] = value;
  assert.equal(model.checkMatrix(nodes, edges, answer).reason, 'matrix-entry');
}
for (const values of [null, [], new Array(3), [[], [], []], [[0, 1, 0], [1, 0, 0]], [null, null, null]]) {
  assert.equal(model.checkMatrix(nodes, edges, {graphKey: graph.graphKey, values}).reason, 'answer-shape');
}
const sparseCell = copy(matrix); delete sparseCell.values[0][0];
assert.equal(model.checkMatrix(nodes, edges, sparseCell).reason, 'matrix-entry');
for (const rows of [null, [], new Array(3), [{id: 0, neighbors: []}, {id: 0, neighbors: []}, {id: 19, neighbors: []}]]) {
  assert.equal(model.checkLists(nodes, edges, {graphKey: graph.graphKey, rows}).reason, 'answer-shape');
}
for (const neighbors of [undefined, '8', [false], ['8'], [100], new Array(1)]) {
  const answer = copy(lists); answer.rows[0].neighbors = neighbors;
  assert.equal(model.checkLists(nodes, edges, answer).reason, 'list-entry');
}
const duplicate = copy(lists); duplicate.rows[0].neighbors = [8, 8];
assert.equal(model.checkLists(nodes, edges, duplicate).reason, 'duplicate-neighbor');
for (const answer of [null, [], false, {graphKey: 'old'}]) {
  assert.equal(model.checkMatrix(nodes, edges, answer).valid, false);
  assert.equal(model.checkLists(nodes, edges, answer).valid, false);
}
const zero = model.represent([{id: -0}], []);
assert.deepEqual(zero.ids, [0]); assert.equal(Object.is(zero.ids[0], -0), false);
assert.equal(model.checkMatrix([{id: 0}], [], matrixAnswer(zero, [[0]])).correct, true);
assert.equal(model.checkLists([{id: 0}], [], listAnswer(zero, [{id: 0, neighbors: []}])).correct, true);
assert.equal(model.checkLists([{id: 0}], [], listAnswer(zero, [{id: 0, neighbors: null}])).complete, false);
const leaked = model.represent(nodes, edges); leaked.ids.push(999); leaked.matrix[0][1] = 9; leaked.lists[0].neighbors.length = 0; leaked.edges[0][0] = 99;
assert.deepEqual(model.represent(nodes, edges), graph);
const changed = model.toggle(nodes, edges, 0, 19); changed.after.matrix[0][0] = 9;
assert.deepEqual(changed.before, graph); assert.deepEqual(model.represent(nodes, edges), graph);
const context = {}; vm.runInNewContext(fs.readFileSync(require.resolve('../math/uni/assets/graph-adjacency-model.js'), 'utf8'), context);
for (const method of ['represent', 'checkMatrix', 'checkLists', 'toggle']) assert.equal(context.GraphAdjacencyModel[method](nodes, edges).reason, 'missing-validator');
console.log(`Graph adjacency: ${graphCount} exhaustive nonempty simple graphs, ${cellChecks} individual matrix mistakes/unknowns, ${rowChecks} individual list mistakes/unknowns, ${edgeChanges} independently checked edge toggles and reverse roundtrips; sparse/malformed/stale/empty/singleton/ignored-weight/missing-validator/immutable boundaries passed. No general implementation-cost or learning-attainment claim.`);
