(function (root) {
    'use strict';
    const laws = [
        '加法交换律和结合律',
        '乘法交换律和结合律',
        '乘法分配律',
        '减法结合律'
    ];
    const cases = [
        {
            id: 'addition', reason: '交换加数并重新分组，先算 −17 与 17 的和。', expression: '−17 + 28 + 17', value: 28, law: laws[0],
            rewrites: [
                { text: '(−17 + 17) + 28', value: 28 },
                { text: '(−17 + 17) − 28', value: -28 },
                { text: '(−17 − 17) + 28', value: -6 }
            ]
        },
        {
            id: 'multiplication', reason: '交换因数并重新分组，先算 25 与 4 的积。', expression: '25 × (−7) × 4', value: -700, law: laws[1],
            rewrites: [
                { text: '(25 + 4) × (−7)', value: -203 },
                { text: '(25 × 4) − 7', value: 93 },
                { text: '(25 × 4) × (−7)', value: -700 }
            ]
        },
        {
            id: 'distribution', reason: '把两个乘积中的共同因数 19 提出来，先算括号内的和。', expression: '19 × (−3) + 19 × 13', value: 190, law: laws[2],
            rewrites: [
                { text: '19 × (−3 × 13)', value: -741 },
                { text: '19 × (−3 + 13)', value: 190 },
                { text: '19 + (−3 + 13)', value: 29 }
            ]
        },
        {
            id: 'fraction', reason: '提出共同因数 −1/2，先算 7 与 3 的和。',
            expression: '(−1/2) × 7 + (−1/2) × 3', value: -5, law: laws[2],
            rewrites: [
                { text: '(−1/2) × (7 × 3)', value: -10.5 },
                { text: '(−1/2) + (7 + 3)', value: 9.5 },
                { text: '(−1/2) × (7 + 3)', value: -5 }
            ]
        }
    ];
    function getCase(id) {
        const item = cases.find(entry => entry.id === id);
        if (!item) throw new Error('未知的运算律案例');
        return item;
    }
    function check(id, rewrite, law, result) {
        const item = getCase(id);
        const option = item.rewrites[rewrite];
        return {
            rewrite: Boolean(option && option.value === item.value),
            law: law === item.law,
            result: result === String(item.value)
        };
    }
    const api = { laws: [...laws], cases: cases.map(item => ({ ...item, rewrites: item.rewrites.map(option => ({ ...option })) })), getCase, check };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    root.RationalLawsModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
