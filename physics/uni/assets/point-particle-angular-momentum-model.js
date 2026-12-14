(function(root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.PointParticleAngularMomentum = model;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  function finiteNumber(value) {
    return typeof value === 'number' && Number.isFinite(value);
  }

  function compute({mass, speed, x, impactParameter} = {}) {
    if (![mass, speed, x, impactParameter].every(finiteNumber)) {
      throw new TypeError('Finite mass, speed, position and impact parameter are required');
    }
    if (mass <= 0 || speed < 0) throw new RangeError('Mass must be positive and speed cannot be negative');

    const momentumMagnitude = mass * speed;
    const rawAngularMomentumZ = -impactParameter * momentumMagnitude;
    if (!Number.isFinite(momentumMagnitude) || !Number.isFinite(rawAngularMomentumZ)) {
      throw new RangeError('Momentum and angular momentum must remain finite');
    }
    const angularMomentumZ = Object.is(rawAngularMomentumZ, -0) ? 0 : rawAngularMomentumZ;
    const direction = angularMomentumZ < 0 ? 'into-plane'
      : angularMomentumZ > 0 ? 'out-of-plane' : 'zero';

    return Object.freeze({
      x,
      y: impactParameter,
      momentumX: momentumMagnitude,
      momentumY: 0,
      momentumMagnitude,
      momentArm: Math.abs(impactParameter),
      angularMomentumZ,
      angularMomentumMagnitude: Math.abs(angularMomentumZ),
      direction
    });
  }

  return Object.freeze({compute});
});
