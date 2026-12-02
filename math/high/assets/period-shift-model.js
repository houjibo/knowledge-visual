(function (root, factory) {
    const model = factory();
    if (typeof module === 'object' && module.exports) module.exports = model;
    else root.PeriodShiftModel = model;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    const functions = {
        sin: {label: 'sin x', leastPi: 2, value: x => Math.sin(x)},
        cos: {label: 'cos x', leastPi: 2, value: x => Math.cos(x)},
        tan: {label: 'tan x', leastPi: 1, value: x => Math.abs(Math.cos(x)) < 1e-9 ? null : Math.tan(x)},
        sin2: {label: 'sin(2x)', leastPi: 1, value: x => Math.sin(2 * x)},
        linear: {label: 'x', leastPi: null, value: x => x}
    };
    const shifts = [0.5, 1, 2, 4];
    const probes = [0, Math.PI / 4, Math.PI / 2, -Math.PI / 4, 3 * Math.PI / 4];
    function same(a, b) {
        return a !== null && b !== null && Math.abs(a - b) < 1e-8;
    }
    function inspect(key, shiftPi) {
        const fn = functions[key];
        if (!fn || !shifts.includes(shiftPi)) throw new Error('不支持的函数或平移量');
        const period = fn.leastPi !== null && Math.abs(shiftPi / fn.leastPi - Math.round(shiftPi / fn.leastPi)) < 1e-9;
        const witness = period ? null : probes.map(x => ({x, before: fn.value(x), after: fn.value(x + shiftPi * Math.PI)}))
            .find(({before, after}) => !same(before, after));
        return {period, least: period && shiftPi === fn.leastPi, leastPi: fn.leastPi, witness};
    }
    return {functions, shifts, inspect};
});
