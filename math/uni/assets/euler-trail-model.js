(function (root, factory) {
  const graphs = typeof module === 'object' && module.exports
    ? require('./spanning-tree-model.js') : root.SpanningTreeModel;
  const api = factory(graphs);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EulerTrailModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (graphs) {
  'use strict';

  const key = (a, b) => a < b ? `${a}:${b}` : `${b}:${a}`;
  const invalid = reason => ({valid: false, exists: false, reason});
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);

  function inspect(nodes, edges) {
    if (!graphs || typeof graphs.analyze !== 'function') return invalid('missing-validator');
    if (!Array.isArray(nodes) || !Array.isArray(edges) || !nodes.every(record) || !edges.every(record)) return invalid('not-graph-records');
    // Weights are unrelated to Euler edge traversal. Validate the unweighted
    // simple graph and include ALL edges when finding its components.
    const unweighted = edges.map(edge => ({a: edge.a, b: edge.b}));
    const base = graphs.analyze(nodes, unweighted, unweighted);
    if (!base.valid) return invalid('invalid-graph:' + base.code);
    const degrees = new Map(nodes.map(node => [node.id, 0]));
    for (const edge of unweighted) {
      degrees.set(edge.a, degrees.get(edge.a) + 1);
      degrees.set(edge.b, degrees.get(edge.b) + 1);
    }
    const odd = nodes.filter(node => degrees.get(node.id) % 2 === 1).map(node => node.id);
    const activeComponents = base.components.filter(group => group.some(id => degrees.get(id) > 0));
    const isolated = nodes.filter(node => degrees.get(node.id) === 0).map(node => node.id);
    const exists = nodes.length > 0 && (edges.length === 0 || (activeComponents.length === 1 && (odd.length === 0 || odd.length === 2)));
    const start = !exists ? null : odd.length ? odd[0] : nodes.find(node => degrees.get(node.id) > 0)?.id ?? nodes[0].id;
    return {valid: true, exists, nodeCount: nodes.length, edgeCount: edges.length,
      odd, degrees: nodes.map(node => ({id: node.id, degree: degrees.get(node.id)})),
      activeComponents, isolated, start,
      kind: !nodes.length ? 'no-vertices' : !exists ? 'none' : !edges.length ? 'trivial' : odd.length ? 'open-trail' : 'circuit'};
  }

  function verifyTrail(nodes, edges, vertices) {
    const info = inspect(nodes, edges);
    if (!info.valid) return {valid: false, reason: info.reason};
    if (!nodes.length) return {valid: false, reason: 'no-vertices'};
    if (!Array.isArray(vertices) || vertices.length !== edges.length + 1) return {valid: false, reason: 'edge-count'};
    const ids = new Set(nodes.map(node => node.id));
    if (!vertices.every(id => ids.has(id))) return {valid: false, reason: 'unknown-vertex'};
    const available = new Map(edges.map((edge, index) => [key(edge.a, edge.b), index]));
    const used = new Set(), edgeIds = [];
    for (let index = 1; index < vertices.length; index++) {
      const id = key(vertices[index - 1], vertices[index]);
      if (!available.has(id)) return {valid: false, reason: 'non-edge'};
      if (used.has(id)) return {valid: false, reason: 'repeated-edge'};
      used.add(id);
      edgeIds.push(available.get(id));
    }
    if (used.size !== edges.length) return {valid: false, reason: 'omitted-edge'};
    return {valid: true, edgeIds, kind: !edges.length ? 'trivial' : vertices[0] === vertices.at(-1) ? 'circuit' : 'open-trail'};
  }

  function solve(nodes, edges) {
    const info = inspect(nodes, edges);
    if (!info.valid || !info.exists) return {...info, vertices: [], edgeIds: []};
    const adjacency = new Map(nodes.map(node => [node.id, []]));
    edges.forEach((edge, index) => {
      adjacency.get(edge.a).push({to: edge.b, index});
      adjacency.get(edge.b).push({to: edge.a, index});
    });
    const cursor = new Map(nodes.map(node => [node.id, 0]));
    const used = new Set(), vertexStack = [info.start], edgeStack = [], vertices = [], edgeIds = [];
    while (vertexStack.length) {
      const current = vertexStack.at(-1), nextEdges = adjacency.get(current);
      let position = cursor.get(current);
      while (position < nextEdges.length && used.has(nextEdges[position].index)) position++;
      cursor.set(current, position);
      if (position < nextEdges.length) {
        const next = nextEdges[position];
        cursor.set(current, position + 1);
        used.add(next.index);
        vertexStack.push(next.to);
        edgeStack.push(next.index);
      } else {
        vertices.push(vertexStack.pop());
        if (edgeStack.length) edgeIds.push(edgeStack.pop());
      }
    }
    vertices.reverse();
    edgeIds.reverse();
    const checked = verifyTrail(nodes, edges, vertices);
    if (!checked.valid || edgeIds.length !== checked.edgeIds.length || edgeIds.some((id, index) => id !== checked.edgeIds[index])) return {...invalid('incomplete-route'), vertices: [], edgeIds: []};
    return {...info, vertices, edgeIds};
  }

  return {inspect, verifyTrail, solve};
});
