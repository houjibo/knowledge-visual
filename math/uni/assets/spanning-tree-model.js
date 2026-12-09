(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SpanningTreeModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const invalid = code => ({valid: false, isSpanningTree: false, code});
  const key = (a, b) => a < b ? `${a}:${b}` : `${b}:${a}`;

  function analyze(nodes, edges, selected) {
    if (![nodes, edges, selected].every(Array.isArray)) return invalid('not-arrays');
    const ids = nodes.map(node => node && node.id);
    if (!ids.every(id => Number.isSafeInteger(id) && id >= 0) || new Set(ids).size !== ids.length) return invalid('node-ids');
    const parent = new Map(ids.map(id => [id, id]));
    const available = new Map();
    for (const edge of edges) {
      if (!edge || !parent.has(edge.a) || !parent.has(edge.b) || edge.a === edge.b) return invalid('graph-edge');
      const id = key(edge.a, edge.b), weight = edge.w === undefined ? 1 : edge.w;
      if (available.has(id) || typeof weight !== 'number' || !Number.isFinite(weight)) return invalid('graph-edge');
      available.set(id, weight);
    }
    function find(id) {
      while (parent.get(id) !== id) id = parent.get(id);
      return id;
    }
    const seen = new Set();
    let hasCycle = false, totalWeight = 0;
    for (const edge of selected) {
      if (!edge || !parent.has(edge.a) || !parent.has(edge.b) || edge.a === edge.b) return invalid('selected-edge');
      const id = key(edge.a, edge.b);
      if (!available.has(id) || seen.has(id)) return invalid('selected-edge');
      seen.add(id);
      totalWeight += available.get(id);
      if (!Number.isFinite(totalWeight)) return invalid('weight-overflow');
      const a = find(edge.a), b = find(edge.b);
      if (a === b) hasCycle = true;
      else parent.set(a, b);
    }
    const groups = new Map();
    for (const id of ids) {
      const root = find(id);
      if (!groups.has(root)) groups.set(root, []);
      groups.get(root).push(id);
    }
    const components = [...groups.values()];
    const connected = ids.length > 0 && components.length === 1;
    const expectedEdges = Math.max(0, ids.length - 1);
    return {valid: true, nodeCount: ids.length, edgeCount: selected.length, expectedEdges,
      components, componentCount: components.length, connected, hasCycle, totalWeight,
      isSpanningTree: connected && !hasCycle && selected.length === expectedEdges};
  }

  return {analyze};
});
