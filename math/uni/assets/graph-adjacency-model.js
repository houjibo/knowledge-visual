(function (root, factory) {
  const graphs = typeof module === 'object' && module.exports
    ? require('./spanning-tree-model.js') : root.SpanningTreeModel;
  const api = factory(graphs);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GraphAdjacencyModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (graphs) {
  'use strict';

  const invalid = reason => ({valid: false, reason});
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  function normalize(nodes, edges) {
    if (!graphs || typeof graphs.analyze !== 'function') return invalid('missing-validator');
    if (!Array.isArray(nodes) || !Array.isArray(edges) || !Array.from(nodes).every(record) || !Array.from(edges).every(record)) return invalid('not-graph-records');
    const plain = edges.map(({a, b}) => ({a, b}));
    const checked = graphs.analyze(nodes, plain, []);
    if (!checked.valid) return invalid('invalid-graph:' + checked.code);
    const ids = nodes.map(({id}) => id + 0).sort((a, b) => a - b);
    const pairs = plain.map(({a, b}) => a < b ? [a + 0, b + 0] : [b + 0, a + 0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return {valid: true, ids, pairs, graphKey: JSON.stringify([ids, pairs])};
  }
  function representation(graph) {
    const {ids, pairs, graphKey} = graph;
    const positions = new Map(ids.map((id, index) => [id, index]));
    const matrix = ids.map(() => ids.map(() => 0));
    for (const [a, b] of pairs) {
      matrix[positions.get(a)][positions.get(b)] = 1;
      matrix[positions.get(b)][positions.get(a)] = 1;
    }
    const lists = ids.map((id, index) => ({id, neighbors: ids.filter((_, column) => matrix[index][column] === 1)}));
    return {valid: true, ids: [...ids], graphKey, edges: pairs.map(pair => [...pair]), matrix, lists,
      edgeCount: pairs.length, adjacencyEntries: pairs.length * 2};
  }
  function represent(nodes, edges) {
    const graph = normalize(nodes, edges);
    return graph.valid ? representation(graph) : graph;
  }
  function answerGraph(nodes, edges, answer) {
    const graph = represent(nodes, edges);
    if (!graph.valid) return graph;
    if (!graph.ids.length) return invalid('empty-graph');
    if (!record(answer)) return invalid('answer-shape');
    if (answer.graphKey !== graph.graphKey) return invalid('stale-answer');
    return graph;
  }
  function checkMatrix(nodes, edges, answer) {
    const graph = answerGraph(nodes, edges, answer);
    if (!graph.valid) return graph;
    const {ids} = graph, values = answer.values;
    if (!Array.isArray(values) || values.length !== ids.length || !Array.from(values).every(row => Array.isArray(row) && row.length === ids.length)) return invalid('answer-shape');
    const unanswered = [], mismatches = [];
    for (let row = 0; row < ids.length; row++) for (let column = 0; column < ids.length; column++) {
      const actual = values[row][column], position = {rowId: ids[row], columnId: ids[column]};
      if (actual === null) unanswered.push(position);
      else if (actual !== 0 && actual !== 1) return invalid('matrix-entry');
      else if (actual !== graph.matrix[row][column]) mismatches.push({...position, actual, expected: graph.matrix[row][column]});
    }
    return {valid: true, complete: unanswered.length === 0, correct: unanswered.length === 0 && mismatches.length === 0, unanswered, mismatches};
  }
  function checkLists(nodes, edges, answer) {
    const graph = answerGraph(nodes, edges, answer);
    if (!graph.valid) return graph;
    const {ids} = graph, rows = answer.rows;
    if (!Array.isArray(rows) || rows.length !== ids.length || !Array.from(rows).every(row => record(row) && ids.includes(row.id)) || new Set(rows.map(row => row.id)).size !== ids.length) return invalid('answer-shape');
    const unanswered = [], mismatches = [];
    for (const expected of graph.lists) {
      const actual = rows.find(row => row.id === expected.id).neighbors;
      if (actual === null) { unanswered.push(expected.id); continue; }
      if (!Array.isArray(actual) || !Array.from(actual).every(id => ids.includes(id))) return invalid('list-entry');
      if (new Set(actual).size !== actual.length) return invalid('duplicate-neighbor');
      const missing = expected.neighbors.filter(id => !actual.includes(id));
      const extra = actual.filter(id => !expected.neighbors.includes(id)).sort((a, b) => a - b);
      if (missing.length || extra.length) mismatches.push({id: expected.id, missing, extra});
    }
    return {valid: true, complete: unanswered.length === 0, correct: unanswered.length === 0 && mismatches.length === 0, unanswered, mismatches};
  }
  function toggle(nodes, edges, a, b) {
    const graph = normalize(nodes, edges);
    if (!graph.valid) return graph;
    if (!graph.ids.includes(a) || !graph.ids.includes(b) || a === b) return invalid('edge-endpoints');
    const pair = a < b ? [a + 0, b + 0] : [b + 0, a + 0];
    const present = graph.pairs.some(([u, v]) => u === pair[0] && v === pair[1]);
    const next = present ? graph.pairs.filter(([u, v]) => u !== pair[0] || v !== pair[1]) : [...graph.pairs, pair];
    const nextGraph = normalize(graph.ids.map(id => ({id})), next.map(([u, v]) => ({a: u, b: v})));
    return {valid: true, operation: present ? 'remove' : 'add', pair, before: representation(graph), after: representation(nextGraph),
      changedCells: [{rowId: pair[0], columnId: pair[1], before: present ? 1 : 0, after: present ? 0 : 1},
        {rowId: pair[1], columnId: pair[0], before: present ? 1 : 0, after: present ? 0 : 1}], changedRows: [...pair]};
  }

  return {represent, checkMatrix, checkLists, toggle};
});
