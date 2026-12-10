(function (root, factory) {
  const graphs = typeof module === 'object' && module.exports
    ? require('./spanning-tree-model.js') : root.SpanningTreeModel;
  const api = factory(graphs);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HamiltonRouteModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (graphs) {
  'use strict';
  const invalid = code => ({valid: false, code, isHamiltonCycle: false});
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const edgeKey = (a, b) => a < b ? `${a}:${b}` : `${b}:${a}`;
  function normalize(nodes, edges) {
    if (!graphs || typeof graphs.analyze !== 'function') return invalid('missing-validator');
    if (!Array.isArray(nodes) || !Array.isArray(edges) || !Array.from(nodes).every(record) || !Array.from(edges).every(record)) return invalid('graph-shape');
    const plain = edges.map(({a, b}) => ({a, b}));
    if (!graphs.analyze(nodes, plain, []).valid) return invalid('invalid-graph');
    const ids = nodes.map(node => node.id + 0).sort((a, b) => a - b);
    const pairs = plain.map(({a, b}) => a < b ? [a + 0, b + 0] : [b + 0, a + 0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return {valid: true, ids, pairs, graphKey: JSON.stringify([ids, pairs]), available: new Set(pairs.map(([a,b]) => edgeKey(a,b)))};
  }
  function create(nodes, edges) {
    const graph = normalize(nodes, edges);
    return graph.valid ? {valid: true, state: {graphKey: graph.graphKey, path: []}} : graph;
  }
  function analyze(nodes, edges, state) {
    const graph = normalize(nodes, edges);
    if (!graph.valid) return graph;
    if (!record(state) || !Array.isArray(state.path)) return invalid('state-shape');
    if (state.graphKey !== graph.graphKey) return invalid('stale-graph');
    const path = Array.from(state.path);
    if (!path.every(id => Number.isSafeInteger(id) && graph.ids.includes(id))) return invalid('unknown-vertex');
    if (new Set(path).size !== path.length) return invalid('repeated-vertex');
    const pathEdges = [];
    for (let i = 1; i < path.length; i++) {
      if (!graph.available.has(edgeKey(path[i - 1], path[i]))) return invalid('non-edge');
      pathEdges.push([path[i - 1], path[i]]);
    }
    const allVisited = graph.ids.length > 0 && path.length === graph.ids.length;
    const isHamiltonCycle = allVisited && path.length >= 3 && graph.available.has(edgeKey(path[0], path[path.length - 1]));
    return {valid: true, graphKey: graph.graphKey, ids: [...graph.ids], path: [...path], pathEdges,
      nodeCount: graph.ids.length, visitedCount: path.length, allVisited, isHamiltonPath: allVisited, isHamiltonCycle,
      closingEdge: isHamiltonCycle ? [path[path.length - 1], path[0]] : null,
      displayRoute: isHamiltonCycle ? [...path, path[0]] : [...path]};
  }
  function append(nodes, edges, state, id) {
    const checked = analyze(nodes, edges, state);
    if (!checked.valid) return checked;
    if (!Number.isSafeInteger(id) || !checked.ids.includes(id)) return invalid('unknown-vertex');
    if (checked.path.includes(id)) return invalid('repeated-vertex');
    const next = {graphKey: checked.graphKey, path: [...checked.path, id]};
    const analysis = analyze(nodes, edges, next);
    return analysis.valid ? {valid: true, state: next, analysis} : analysis;
  }
  function undo(nodes, edges, state) {
    const checked = analyze(nodes, edges, state);
    if (!checked.valid) return checked;
    if (!checked.path.length) return invalid('empty-route');
    const next = {graphKey: checked.graphKey, path: checked.path.slice(0, -1)};
    return {valid: true, state: next, analysis: analyze(nodes, edges, next)};
  }
  return {create, analyze, append, undo};
});
