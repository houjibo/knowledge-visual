(function (root, factory) {
  const graphs = factory();
  if (typeof module === 'object' && module.exports) module.exports = graphs;
  if (root) root.MotionGraphs = graphs;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const position = (v, a, t) => (v + a * t / 2) * t;

  function signedAreas(points) {
    const pieces = [];
    function add(from, to) {
      const area = (from.v + to.v) * (to.t - from.t) / 2;
      pieces.push({from, to, area});
    }
    for (let i = 1; i < points.length; i++) {
      const from = points[i - 1], to = points[i];
      if (from.v * to.v < 0) {
        const zero = {t: from.t - from.v * (to.t - from.t) / (to.v - from.v), v: 0};
        add(from, zero);
        add(zero, to);
      } else {
        add(from, to);
      }
    }
    return pieces;
  }

  function axisRange(values) {
    const low = Math.min(0, ...values), high = Math.max(0, ...values);
    if (low === high) return {min: -1, max: 1, step: 0.5};
    const roughStep = (high - low) / 4;
    const power = 10 ** Math.floor(Math.log10(roughStep));
    const step = [1, 2, 5, 10].find(unit => unit * power >= roughStep) * power;
    return {min: Math.floor(low / step) * step, max: Math.ceil(high / step) * step, step};
  }

  function describe(kind, initialVelocity, acceleration, duration) {
    const fixed = kind === 'multi';
    const ordinary = kind === 'xt' || kind === 'vt';
    const end = fixed ? 9 : ordinary ? 8 : duration;
    if (!['xt', 'vt', 'area', 'multi'].includes(kind) || !Number.isFinite(end) || end <= 0) throw new RangeError('Invalid graph or duration');
    if (!fixed && ![initialVelocity, acceleration].every(Number.isFinite)) throw new TypeError('Motion parameters must be finite');
    const time = ordinary ? 5 : end;
    const velocities = fixed ? [{t: 0, v: 0}, {t: 3, v: 4.5}, {t: 6, v: 4.5}, {t: 9, v: 0}]
      : [{t: 0, v: initialVelocity}, {t: end, v: initialVelocity + acceleration * end}];
    const velocity = fixed ? velocities[velocities.length - 1].v : initialVelocity + acceleration * time;
    const pieces = signedAreas(fixed ? velocities : [velocities[0], {t: time, v: velocity}]);
    const positive = pieces.reduce((sum, part) => sum + Math.max(0, part.area), 0);
    const negative = pieces.reduce((sum, part) => sum + Math.min(0, part.area), 0);
    const displacement = positive + negative;
    let values = velocities.map(point => point.v), tangent = null;
    if (kind === 'xt') {
      values = [0, position(initialVelocity, acceleration, end)];
      const turningTime = acceleration === 0 ? null : -initialVelocity / acceleration;
      if (turningTime > 0 && turningTime < end) values.push(position(initialVelocity, acceleration, turningTime));
      tangent = [-0.8, 0.8].map(dt => ({t: time + dt, x: displacement + velocity * dt}));
    }
    return {kind, end, time, initialVelocity, acceleration, velocity, displacement, positive, negative,
      velocities, pieces, tangent, axis: axisRange(values)};
  }

  const formatter = new Intl.NumberFormat('zh-CN', {useGrouping: false, minimumFractionDigits: 1, maximumFractionDigits: 4});
  function number(value) {
    return formatter.format(Math.abs(value) < 1e-10 ? 0 : value);
  }

  function paint(canvas, graph) {
    const ctx = canvas.getContext('2d');
    const width = canvas.getBoundingClientRect().width;
    if (!width) return;
    const scale = canvas.width / width, height = canvas.height / scale;
    const left = 39, right = width - 12, top = 23, bottom = height - 32;
    const axis = graph.axis;
    const px = t => left + (right - left) * t / graph.end;
    const py = value => bottom - (bottom - top) * (value - axis.min) / (axis.max - axis.min);
    const zero = py(0), isPosition = graph.kind === 'xt';
    const ticks = graph.kind === 'multi' ? [0, 3, 6, 9] : [0, graph.end / 4, graph.end / 2, 3 * graph.end / 4, graph.end];
    function line(x1, y1, x2, y2) {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.save();
    ctx.scale(scale, scale);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, width, height);
    if (!isPosition) {
      for (const {from, to, area} of graph.pieces) {
        ctx.fillStyle = area < 0 ? '#55312c' : '#12443e';
        ctx.beginPath(); ctx.moveTo(px(from.t), zero); ctx.lineTo(px(from.t), py(from.v));
        ctx.lineTo(px(to.t), py(to.v)); ctx.lineTo(px(to.t), zero); ctx.closePath(); ctx.fill();
      }
    }
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 0.8;
    ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    const count = Math.round((axis.max - axis.min) / axis.step);
    for (let i = 0; i <= count; i++) {
      const value = axis.min + i * axis.step;
      line(left, py(value), right, py(value));
      ctx.fillText(String(Number(value.toFixed(4))), left - 6, py(value));
    }
    ctx.textBaseline = 'top';
    for (const t of ticks) {
      line(px(t), top, px(t), bottom);
      ctx.textAlign = t === graph.end ? 'right' : 'center';
      ctx.fillText(String(Number(t.toFixed(3))), px(t), bottom + 3);
    }
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
    line(left, top, left, bottom); line(left, zero, right, zero);
    ctx.textAlign = 'left'; ctx.fillText(isPosition ? 'x (m)' : 'v (m/s)', left - 2, 3);
    ctx.textAlign = 'right'; ctx.fillText('t (s)', right, bottom + 17);
    ctx.save(); ctx.beginPath(); ctx.rect(left - 1.5, top - 1.5, right - left + 3, bottom - top + 3); ctx.clip();
    ctx.lineWidth = 2.5; ctx.strokeStyle = isPosition ? '#10b981' : '#60a5fa';
    ctx.beginPath();
    if (isPosition) {
      ctx.moveTo(left, zero);
      // The midpoint control value fixes the initial derivative of this exact quadratic Bézier.
      ctx.quadraticCurveTo(px(graph.end / 2), py(graph.initialVelocity * graph.end / 2),
        right, py(position(graph.initialVelocity, graph.acceleration, graph.end)));
    } else {
      const [first, ...rest] = graph.velocities;
      ctx.moveTo(px(first.t), py(first.v));
      for (const point of rest) ctx.lineTo(px(point.t), py(point.v));
    }
    ctx.stroke();
    if (graph.tangent) {
      const [from, to] = graph.tangent;
      ctx.setLineDash([4, 3]); ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 1.6;
      line(px(from.t), py(from.x), px(to.t), py(to.x));
    }
    ctx.restore();
    ctx.fillStyle = '#fbbf24'; ctx.beginPath();
    ctx.arc(px(graph.time), py(isPosition ? graph.displacement : graph.velocity), 3, 0, 2 * Math.PI); ctx.fill();
    ctx.restore();
  }

  return {describe, paint, number};
});
