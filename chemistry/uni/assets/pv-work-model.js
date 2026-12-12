(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ChemicalPVModel = factory();
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const kinds = Object.freeze(['isothermal', 'adiabatic', 'isobaric', 'isochoric']);
  const gamma = 1.4, initialPressure = 100, initialVolume = 10;
  const names = Object.freeze({isothermal: '等温过程', adiabatic: '可逆绝热过程', isobaric: '等压过程', isochoric: '等容过程'});
  function bounded(value, low, high, name) {
    if (!Number.isFinite(value) || value < low || value > high) throw new RangeError(name + ' outside the example range');
    return value;
  }
  function clean(value) { return Math.abs(value) < 1e-9 ? 0 : value; }
  function calculate(kind, finalVolumeL = 30, finalPressureKPa = 150) {
    if (!kinds.includes(kind)) throw new TypeError('Unknown process');
    bounded(finalVolumeL, 5, 40, 'volume');
    bounded(finalPressureKPa, 50, 200, 'pressure');
    const endVolume = kind === 'isochoric' ? initialVolume : finalVolumeL;
    const pressureAt = volume => kind === 'isothermal' ? initialPressure * initialVolume / volume
      : kind === 'adiabatic' ? initialPressure * (initialVolume / volume) ** gamma : initialPressure;
    const endPressure = kind === 'isochoric' ? finalPressureKPa : pressureAt(endVolume);
    // kPa × L is J. W is work BY the gas, positive during expansion.
    const workJ = clean(kind === 'isothermal' ? initialPressure * initialVolume * Math.log(endVolume / initialVolume)
      : kind === 'adiabatic' ? (initialPressure * initialVolume - endPressure * endVolume) / (gamma - 1)
      : kind === 'isobaric' ? initialPressure * (endVolume - initialVolume) : 0);
    // Fixed-composition ideal gas, constant heat capacities: n Cv ΔT = Δ(PV)/(gamma−1).
    const deltaUJ = clean((endPressure * endVolume - initialPressure * initialVolume) / (gamma - 1));
    const heatJ = clean(deltaUJ + workJ);
    const points = Array.from({length: 101}, (_, i) => {
      const volumeL = initialVolume + (endVolume - initialVolume) * i / 100;
      const pressureKPa = kind === 'isochoric' ? initialPressure + (endPressure - initialPressure) * i / 100 : pressureAt(volumeL);
      return Object.freeze({volumeL, pressureKPa});
    });
    return Object.freeze({kind, name: names[kind], gamma, initialPressure, initialVolume, endVolume, endPressure,
      workJ, deltaUJ, heatJ, points: Object.freeze(points)});
  }
  function formatEnergy(joules) {
    if (!Number.isFinite(joules)) throw new TypeError('Energy must be finite');
    const value = Math.abs(joules) < 0.5 ? 0 : joules / 1000;
    return (value > 0 ? '+' : '') + value.toFixed(3) + ' kJ';
  }
  return Object.freeze({calculate, formatEnergy, kinds});
});
