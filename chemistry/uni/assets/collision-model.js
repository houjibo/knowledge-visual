(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.CollisionModel = model;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const events = [
    {id:'A', energy:30, aligned:true}, {id:'B', energy:45, aligned:false},
    {id:'C', energy:55, aligned:true}, {id:'D', energy:60, aligned:true},
    {id:'E', energy:65, aligned:true}, {id:'F', energy:75, aligned:false},
    {id:'G', energy:90, aligned:true}
  ];
  const thresholds = [40,60,80];
  function classify(threshold) {
    if (!thresholds.includes(threshold)) return null;
    return events.filter(event => event.energy >= threshold && event.aligned).map(event => event.id);
  }
  function check(threshold, selected, reason) {
    const expected = classify(threshold);
    const valid = Array.isArray(selected) && Array.from(selected).every(id => events.some(e => e.id === id)) &&
      new Set(selected).size === selected.length;
    return !!expected && valid && selected.length === expected.length &&
      expected.every(id => selected.includes(id)) && reason === 'orientation';
  }
  return {events, thresholds, classify, check};
});
