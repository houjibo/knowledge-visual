(function(root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.TwoParticleCenterOfMass = model;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  const LIMITS = Object.freeze({
    massMin: 1,
    massMax: 4,
    forceMin: -1,
    forceMax: 1,
    timeMin: 0,
    timeMax: 1
  });

  function finiteNumber(value, name) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new TypeError(`${name} must be a finite number`);
    }
  }

  function inRange(value, min, max, name) {
    if (value < min || value > max) {
      throw new RangeError(`${name} must be between ${min} and ${max}`);
    }
  }

  function compute({mass1, mass2, externalForce, internalForce, time} = {}) {
    for (const [name, value] of Object.entries({mass1, mass2, externalForce, internalForce, time})) {
      finiteNumber(value, name);
    }
    inRange(mass1, LIMITS.massMin, LIMITS.massMax, 'mass1');
    inRange(mass2, LIMITS.massMin, LIMITS.massMax, 'mass2');
    inRange(externalForce, LIMITS.forceMin, LIMITS.forceMax, 'externalForce');
    inRange(internalForce, LIMITS.forceMin, LIMITS.forceMax, 'internalForce');
    inRange(time, LIMITS.timeMin, LIMITS.timeMax, 'time');

    const totalMass = mass1 + mass2;
    const acceleration1 = (externalForce + internalForce) / mass1;
    const acceleration2 = -internalForce / mass2;
    const position1 = -2 + time + 0.5 * acceleration1 * time * time;
    const position2 = 2 - time + 0.5 * acceleration2 * time * time;
    const velocity1 = 1 + acceleration1 * time;
    const velocity2 = -1 + acceleration2 * time;
    const momentum1 = mass1 * velocity1;
    const momentum2 = mass2 * velocity2;
    const totalMomentum = momentum1 + momentum2;
    const centerPosition = (mass1 * position1 + mass2 * position2) / totalMass;
    const centerVelocity = totalMomentum / totalMass;
    const centerAcceleration = (mass1 * acceleration1 + mass2 * acceleration2) / totalMass;

    const result = {
      mass1,
      mass2,
      totalMass,
      position1,
      position2,
      velocity1,
      velocity2,
      acceleration1,
      acceleration2,
      momentum1,
      momentum2,
      totalMomentum,
      centerPosition,
      centerVelocity,
      centerAcceleration,
      externalForce,
      internalForceOn1: internalForce,
      internalForceOn2: -internalForce,
      time
    };
    if (Object.values(result).some(value => !Number.isFinite(value))) {
      throw new RangeError('The computed system state must remain finite');
    }
    return Object.freeze(result);
  }

  return Object.freeze({LIMITS, compute});
});
