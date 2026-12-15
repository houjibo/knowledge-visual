(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVRollingKinematics = model;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Ground is stationary, +x points right, and positive angular speed is clockwise.
  function calculate({radius, angularSpeed, speed, time, mode}) {
    if (![radius, angularSpeed, speed, time].every(Number.isFinite) ||
        radius < .5 || radius > 1.5 || angularSpeed < 0 || angularSpeed > 4 ||
        speed < 0 || speed > 6 || time < 0 || time > 2 ||
        !['rolling','independent'].includes(mode)) return null;
    const velocity = mode === 'rolling' ? radius * angularSpeed : speed;
    const angle = angularSpeed * time;
    const displacement = velocity * time;
    const arc = radius * angle;
    const contactVelocity = velocity - radius * angularSpeed;
    const topVelocity = velocity + radius * angularSpeed;
    return {velocity, angle, displacement, arc, contactVelocity, topVelocity,
      slips: Math.abs(contactVelocity) > 1e-9,
      markedX: displacement - radius * Math.sin(angle),
      markedY: radius * (1 - Math.cos(angle))};
  }
  return {calculate};
});
