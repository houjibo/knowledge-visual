const assert = require('node:assert/strict');
const {describe, number} = require('../physics/high/assets/motion-graphs');

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} versus ${expected}`);
}

// Find forward/backward distances from the trajectory's extrema, independently of velocity polygons.
function checkAreas(graph, v, a) {
  const t = graph.time;
  const x = s => v * s + a * s * s / 2;
  const turn = -v / a;
  const positions = a && turn > 0 && turn < t ? [0, x(turn), x(t)] : [0, x(t)];
  let forward = 0, backward = 0;
  for (let i = 1; i < positions.length; i++) {
    const change = positions[i] - positions[i - 1];
    if (change >= 0) forward += change;
    else backward += change;
  }
  near(graph.positive, forward); near(graph.negative, backward);
  near(graph.displacement, x(t)); near(graph.velocity, v + a * t);
  for (const {from, to} of graph.pieces) {
    assert.ok(from.v * to.v >= -1e-12);
    assert.ok(to.t >= from.t && from.t >= 0 && to.t <= t);
  }
}

let ordinary = 0, adjustable = 0;
for (let iv = -10; iv <= 10; iv++) {
  for (let ia = -15; ia <= 15; ia++) {
    const v = iv / 2, a = ia / 10;
    for (const kind of ['xt', 'vt']) {
      const graph = describe(kind, v, a);
      checkAreas(graph, v, a);
      assert.ok(graph.axis.min <= 0 && graph.axis.max >= 0 && graph.axis.max > graph.axis.min);
      const times = Array.from({length: 17}, (_, i) => i / 2);
      if (a && -v/a > 0 && -v/a < 8) times.push(-v/a);
      for (const t of times) {
        const y = kind === 'xt' ? v*t + a*t*t/2 : v + a*t;
        assert.ok(y >= graph.axis.min - 1e-9 && y <= graph.axis.max + 1e-9);
      }
      if (kind === 'xt') {
        const [left, right] = graph.tangent;
        near((right.x-left.x)/(right.t-left.t), v+5*a);
        near((left.x+right.x)/2, 5*v+12.5*a);
      }
      ordinary++;
    }
  }
}
for (let iv = -16; iv <= 16; iv++) {
  for (let ia = -20; ia <= 20; ia++) {
    for (let it = 1; it <= 20; it++) {
      const v = iv/2, a = ia/10, graph = describe('area', v, a, it/2);
      checkAreas(graph, v, a);
      for (const point of graph.velocities) assert.ok(graph.axis.min <= point.v + 1e-9 && graph.axis.max >= point.v - 1e-9);
      adjustable++;
    }
  }
}
const fixed = describe('multi', -7, 2, 0.5);
assert.deepEqual(fixed.velocities.map(p => [p.t,p.v]), [[0,0],[3,4.5],[6,4.5],[9,0]]);
assert.deepEqual(fixed.pieces.map(part => part.area), [6.75,13.5,6.75]);
assert.deepEqual([fixed.end, fixed.time, fixed.velocity, fixed.displacement, fixed.negative], [9,9,0,27,0]);
assert.equal(number(-0), '0.0'); assert.equal(number(-0.0125), '-0.0125');
assert.throws(() => describe('unknown',0,0,5)); assert.throws(() => describe('area',0,1,0));
assert.throws(() => describe('xt',Infinity,0));
console.log(`Motion graphs: ${ordinary} ordinary plots and ${adjustable} adjustable trajectories checked against positions, extrema and terminal velocities; fixed 3-stage areas and formatting passed.`);
