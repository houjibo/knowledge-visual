(function (root, factory) {
  const graphs = typeof module === 'object' && module.exports
    ? require('./spanning-tree-model.js') : root.SpanningTreeModel;
  const api = factory(graphs);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BFSQueueModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (graphs) {
  'use strict';

  const invalid = reason => ({valid: false, reason});
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  function normalize(nodes, edges) {
    if (!graphs || typeof graphs.analyze !== 'function') return invalid('missing-validator');
    if (!Array.isArray(nodes) || !Array.isArray(edges) || !nodes.every(record) || !edges.every(record)) return invalid('not-graph-records');
    const unweighted = edges.map(({a, b}) => ({a, b}));
    const checked = graphs.analyze(nodes, unweighted, []);
    if (!checked.valid) return invalid('invalid-graph:' + checked.code);
    const ids = nodes.map(({id}) => id + 0).sort((a, b) => a - b);
    const pairs = unweighted.map(({a, b}) => a < b ? [a, b] : [b, a]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const adjacency = new Map(ids.map(id => [id, []]));
    for (const [a, b] of pairs) { adjacency.get(a).push(b); adjacency.get(b).push(a); }
    for (const neighbors of adjacency.values()) neighbors.sort((a, b) => a - b);
    return {valid: true, ids, adjacency, graphKey: JSON.stringify([ids, pairs])};
  }
  function inspect(nodes, edges) {
    const graph = normalize(nodes, edges);
    return graph.valid ? {valid: true, ids: [...graph.ids], graphKey: graph.graphKey} : graph;
  }
  function initial(graph, start) {
    return {valid: true, graphKey: graph.graphKey, start, queue: [start], discovered: [start], processed: [], current: null, complete: false,
      vertices: graph.ids.map(id => ({id, distance: id === start ? 0 : null, parent: null})),
      last: {before: [], neighbors: [], added: [start]}};
  }
  // Mutates only a freshly constructed/replayed local state, never a caller's.
  function transition(graph, state) {
    if (state.complete) return state;
    const before = [...state.queue], current = state.queue.shift();
    const neighbors = graph.adjacency.get(current), added = [];
    const level = state.vertices.find(vertex => vertex.id === current).distance;
    for (const id of neighbors) {
      if (state.discovered.includes(id)) continue;
      state.discovered.push(id); state.queue.push(id); added.push(id);
      const vertex = state.vertices.find(vertex => vertex.id === id);
      vertex.distance = level + 1; vertex.parent = current;
    }
    state.processed.push(current); state.current = current;
    state.complete = state.queue.length === 0;
    state.last = {before, neighbors: [...neighbors], added};
    return state;
  }
  function create(nodes, edges, start) {
    const graph = normalize(nodes, edges);
    if (!graph.valid) return graph;
    if (!graph.ids.length) return invalid('empty-graph');
    if (!graph.adjacency.has(start)) return invalid('invalid-start');
    return initial(graph, start + 0);
  }
  // Compare against the bounded expected shape. Unexpected nested values cannot
  // cause unbounded recursion; scalar equality also rejects NaN masquerading as null.
  function equal(actual, expected) {
    if (expected === null || typeof expected !== 'object') return actual === expected;
    if (Array.isArray(expected)) return Array.isArray(actual) && actual.length === expected.length && expected.every((value, index) => equal(actual[index], value));
    if (!record(actual)) return false;
    const keys = Object.keys(expected);
    return Object.keys(actual).length === keys.length && keys.every(key => Object.hasOwn(actual, key) && equal(actual[key], expected[key]));
  }
  function replay(graph, state) {
    try {
      if (!record(state) || !graph.adjacency.has(state.start) || !Array.isArray(state.processed) || state.processed.length > graph.ids.length) return invalid('invalid-state');
      if (state.graphKey !== graph.graphKey) return invalid('stale-graph');
      const expected = initial(graph, state.start);
      for (let index = 0; index < state.processed.length; index++) transition(graph, expected);
      return equal(state, expected) ? expected : invalid('invalid-state');
    } catch { return invalid('invalid-state'); }
  }
  function verify(nodes, edges, state) {
    const graph = normalize(nodes, edges);
    return graph.valid ? replay(graph, state) : graph;
  }
  function advance(nodes, edges, state) {
    const graph = normalize(nodes, edges);
    if (!graph.valid) return graph;
    const checked = replay(graph, state);
    return checked.valid ? transition(graph, checked) : checked;
  }

  return {inspect, create, verify, advance};
});
