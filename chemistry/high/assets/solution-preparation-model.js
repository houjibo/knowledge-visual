(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.HighChemistrySolutionPreparation = model;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  function deepFreeze(value) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
      Object.freeze(value);
      for (const child of Object.values(value)) deepFreeze(child);
    }
    return value;
  }

  const ROUTES = deepFreeze([
    {
      id: 'solid',
      title: '称取固体 NaCl',
      targetConcentration: 1,
      targetMillilitres: 100,
      quantity: 5.85,
      quantityLabel: '目标称量质量（g）',
      simulatedQuantity: 5.85,
      amount: 0.1,
      quantityUnit: 'g',
      recordLabel: '模拟电子天平示值',
      apparatus: '电子天平；烧杯、玻璃棒；100 mL 容量瓶、洗瓶、胶头滴管',
      steps: [
        {id: 'calculate', label: '计算所需 NaCl 质量'},
        {id: 'weigh', label: '用天平称取 NaCl'},
        {id: 'dissolve', label: '加少量水搅拌至溶解'},
        {id: 'transfer', label: '沿玻璃棒转入容量瓶'},
        {id: 'rinse', label: '洗涤 2–3 次并合并洗液'},
        {id: 'near-mark', label: '加水至刻度线下 1–2 cm'},
        {id: 'to-mark', label: '滴至最低处对准刻度线'},
        {id: 'mix', label: '盖塞并上下颠倒混匀'},
      ],
      operations: [
        {id: 'transfer', label: '转移烧杯中的溶液', expected: 'guide-rod', options: [
          {value: 'guide-rod', label: '沿玻璃棒引流，避免洒出'},
          {value: 'direct-pour', label: '直接倾倒，不需要控制流向'},
        ], reason: '沿玻璃棒引流可减少洒失。'},
        {id: 'rinse', label: '处理烧杯和玻璃棒上的残留', expected: 'rinse-combine', options: [
          {value: 'rinse-combine', label: '用少量水洗涤 2–3 次，洗液全部转入容量瓶'},
          {value: 'discard-rinse', label: '冲洗后将洗液倒掉'},
        ], reason: '合并洗液可把附着的溶质定量转移到容量瓶。'},
        {id: 'volume', label: '“100 mL”表示', expected: 'final-solution-volume', options: [
          {value: 'final-solution-volume', label: '配好的溶液总体积'},
          {value: 'added-water-volume', label: '加入的蒸馏水体积'},
        ], reason: '容量瓶刻度表示最终溶液体积，不是加入水的体积。'},
        {id: 'meniscus', label: '最后对准刻度线', expected: 'bottom-on-mark', options: [
          {value: 'bottom-on-mark', label: '平视，使凹液面最低处与刻度线相切'},
          {value: 'top-on-mark', label: '使凹液面最高处与刻度线相切'},
        ], reason: '应以凹液面最低处对准刻度线。'},
      ],
      deviations: [
        {id: 'miss-rinse', label: '少量溶液留在烧杯和玻璃棒上，没有洗入容量瓶', expected: 'lower', reason: '部分溶质没有进入容量瓶，最终溶质的量偏少，浓度偏低。'},
        {id: 'below-mark', label: '定容后液面低于刻度线', expected: 'higher', reason: '溶质量不变而最终体积偏小，浓度偏高。'},
        {id: 'above-mark', label: '定容后液面超过刻度线', expected: 'lower', reason: '溶质量不变而最终体积偏大，浓度偏低。'},
        {id: 'water-as-volume', label: '先加入 100 mL 水，再把固体溶进去', expected: 'lower', reason: '加入 100 mL 水不等于配成 100 mL 溶液；最终溶液体积会超过目标。'},
      ],
    },
    {
      id: 'stock',
      title: '量取 NaCl 储备液',
      stockConcentration: 1,
      targetConcentration: 0.5,
      targetMillilitres: 100,
      quantity: 50,
      quantityLabel: '转入容量瓶的储备液体积（mL）',
      simulatedQuantity: 50,
      amount: 0.05,
      quantityUnit: 'mL',
      recordLabel: '模拟量取记录',
      apparatus: '洁净干燥烧杯（另取少量储备液润洗）；25 mL 单标线吸量管、吸耳球；100 mL 容量瓶、洗瓶、胶头滴管',
      steps: [
        {id: 'calculate', label: '计算需取储备液体积'},
        {id: 'aliquot-stock', label: '另取储备液至烧杯'},
        {id: 'rinse-pipette', label: '润洗吸量管并弃液'},
        {id: 'measure-first', label: '量取第一份 25 mL'},
        {id: 'transfer-first', label: '第一份转入容量瓶'},
        {id: 'measure-second', label: '量取第二份 25 mL'},
        {id: 'transfer-second', label: '第二份转入同一容量瓶'},
        {id: 'near-mark', label: '加水至刻度线下 1–2 cm'},
        {id: 'to-mark', label: '滴至最低处对准刻度线'},
        {id: 'mix', label: '盖塞并上下颠倒混匀'},
      ],
      operations: [
        {id: 'condition-pipette', label: '首次量取前如何准备吸量管', hint: '水洗后先从原液瓶另取少量至洁净干燥烧杯；用吸耳球以该液润洗内壁 2–3 次并弃液，不能倒回原液瓶。', expected: 'rinse-with-stock', options: [
          {value: 'rinse-with-stock', label: '储备液润洗并弃去'},
          {value: 'water-only', label: '只水洗或原瓶直接吸取'},
        ], reason: '管内残水会稀释吸入的储备液；润洗液应弃去，不能倒回原储备液瓶。'},
        {id: 'measure', label: '量取 50.0 mL 储备液', expected: 'two-25ml-aliquots', options: [
          {value: 'two-25ml-aliquots', label: '25 mL 吸量管取两次'},
          {value: 'one-25ml-aliquot', label: '只取一次 25 mL'},
          {value: 'estimate-by-beaker', label: '用烧杯目测到约 50 mL'},
        ], hint: '用 25 mL 单标线吸量管量取两次，共将 50.0 mL 储备液转入容量瓶；烧杯不可作准确定量器具。', reason: '两次 25 mL 合计为目标 50.0 mL；烧杯不能准确量取该体积。'},
        {id: 'transfer', label: '处理量取的储备液', expected: 'transfer-both', options: [
          {value: 'transfer-both', label: '两份都转入容量瓶'},
          {value: 'transfer-one', label: '只转入一份'},
        ], hint: '只把两份 25 mL 量取液转入容量瓶；额外的吸量管润洗液应弃去。', reason: '两份量取液合计提供目标物质的量。'},
        {id: 'volume', label: '“100 mL”表示', expected: 'final-solution-volume', options: [
          {value: 'final-solution-volume', label: '最终溶液总体积'},
          {value: 'added-water-volume', label: '加入的蒸馏水体积'},
        ], hint: '容量瓶刻度表示最后溶液总体积，不是加入水量。', reason: '容量瓶刻度表示最终溶液体积，不是加入水的体积。'},
        {id: 'meniscus', label: '最后对准刻度线', expected: 'bottom-on-mark', options: [
          {value: 'bottom-on-mark', label: '平视，最低处对准刻度'},
          {value: 'top-on-mark', label: '使凹液面最高处与刻度线相切'},
        ], hint: '平视，使凹液面最低处与容量瓶刻度线相切。', reason: '应以凹液面最低处对准刻度线。'},
      ],
      deviations: [
        {id: 'pipette-not-conditioned', label: '吸量管水洗后未用储备液润洗，直接量取', expected: 'lower', reason: '管内残水会稀释吸入的储备液，使带入容量瓶的 NaCl 物质的量偏少；定容体积不变，浓度偏低。'},
        {id: 'stock-under', label: '储备液实际量取少于 50.0 mL，最后仍定容到标线', expected: 'lower', reason: '进入容量瓶的溶质量偏少，最终体积不变，浓度偏低。'},
        {id: 'stock-over', label: '储备液实际量取多于 50.0 mL，最后仍定容到标线', expected: 'higher', reason: '进入容量瓶的溶质量偏多，最终体积不变，浓度偏高。'},
        {id: 'below-mark', label: '定容后液面低于刻度线', expected: 'higher', reason: '溶质量不变而最终体积偏小，浓度偏高。'},
        {id: 'above-mark', label: '定容后液面超过刻度线', expected: 'lower', reason: '溶质量不变而最终体积偏大，浓度偏低。'},
        {id: 'water-as-volume', label: '量取 50.0 mL 储备液后，再加入 100 mL 水', expected: 'lower', reason: '加入 100 mL 水后总体积超过 100 mL，浓度低于目标。'},
      ],
    },
  ]);

  const ROUTE_IDS = deepFreeze(ROUTES.map(route => route.id));

  function readNumber(input) {
    const text = String(input ?? '').normalize('NFKC').trim();
    const part = '(?:\\d+(?:\\.\\d*)?|\\.\\d+)';
    if (!new RegExp('^' + part + '(?:\\s*/\\s*' + part + ')?$').test(text)) return null;
    const [top, bottom = '1'] = text.split('/');
    const value = Number(top) / Number(bottom);
    return Number.isFinite(value) && value > 0 ? value : null;
  }

  function getRoute(id) {
    return ROUTES.find(route => route.id === id) || null;
  }

  function failure(field, error, extra = {}) {
    return deepFreeze({ok: false, field, error, ...extra});
  }

  function checkPlan(id, answers) {
    const route = getRoute(id);
    if (!route) return failure('route', 'unknown');
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return failure('answers', 'format');
    if (answers.flask !== 'volumetric-100ml') return failure('flask', answers.flask ? 'incorrect' : 'empty');
    const quantityText = String(answers.quantity ?? '').trim();
    if (!quantityText) return failure('quantity', 'empty');
    const quantity = readNumber(quantityText);
    if (quantity === null) return failure('quantity', 'format');
    if (Math.abs(quantity - route.quantity) > 1e-10) return failure('quantity', 'incorrect');
    if (answers.volumeMeaning !== 'final-solution-volume') return failure('volumeMeaning', answers.volumeMeaning ? 'incorrect' : 'empty');
    return deepFreeze({ok: true, routeId: id, quantity: route.quantity, flaskMillilitres: 100});
  }

  function checkProcedureOrder(id, order) {
    const route = getRoute(id);
    if (!route) return failure('route', 'unknown');
    if (!Array.isArray(order)) return failure('order-1', 'format', {position: 0});
    if (order.length !== route.steps.length) {
      const position = Math.min(order.length, route.steps.length - 1);
      return failure('order-' + (position + 1), order.length < route.steps.length ? 'missing' : 'extra', {position});
    }
    const known = new Set(route.steps.map(step => step.id));
    for (let position = 0; position < order.length; position++) {
      if (!order[position]) return failure('order-' + (position + 1), 'empty', {position});
      if (!known.has(order[position])) return failure('order-' + (position + 1), 'format', {position});
    }
    const firstPositions = new Map();
    for (let position = 0; position < order.length; position++) {
      if (firstPositions.has(order[position])) return failure('order-' + (position + 1), 'duplicate', {position, duplicateOf: firstPositions.get(order[position])});
      firstPositions.set(order[position], position);
    }
    for (let position = 0; position < route.steps.length; position++) {
      if (order[position] !== route.steps[position].id) {
        return failure('order-' + (position + 1), 'incorrect', {
          position,
          expected: route.steps[position].id,
          actual: order[position],
        });
      }
    }
    return deepFreeze({ok: true, order: [...order]});
  }

  function checkOperations(id, selection) {
    const route = getRoute(id);
    if (!route) return failure('route', 'unknown');
    if (!selection || typeof selection !== 'object' || Array.isArray(selection)) return failure('operations', 'format');
    const expectedIds = route.operations.map(operation => operation.id).sort();
    const givenIds = Object.keys(selection).sort();
    if (givenIds.length !== expectedIds.length || givenIds.some((key, index) => key !== expectedIds[index])) {
      const missing = expectedIds.find(key => !givenIds.includes(key));
      return failure('operation-' + (missing || expectedIds[0]), 'missing');
    }
    for (const operation of route.operations) {
      const value = selection[operation.id];
      if (!value) return failure('operation-' + operation.id, 'empty');
      if (!operation.options.some(option => option.value === value)) return failure('operation-' + operation.id, 'format');
      if (value !== operation.expected) return failure('operation-' + operation.id, 'incorrect', {reason: operation.reason});
    }
    return deepFreeze({ok: true, selection: {...selection}});
  }

  function checkDeviations(id, answers) {
    const route = getRoute(id);
    if (!route) return failure('route', 'unknown');
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return failure('deviations', 'format');
    const expectedIds = route.deviations.map(item => item.id).sort();
    const givenIds = Object.keys(answers).sort();
    if (givenIds.length !== expectedIds.length || givenIds.some((key, index) => key !== expectedIds[index])) {
      const missing = expectedIds.find(key => !givenIds.includes(key));
      return failure('deviation-' + (missing || expectedIds[0]), 'missing');
    }
    for (const item of route.deviations) {
      const value = answers[item.id];
      if (!value) return failure('deviation-' + item.id, 'empty');
      if (!['higher', 'lower'].includes(value)) return failure('deviation-' + item.id, 'format');
      if (value !== item.expected) return failure('deviation-' + item.id, 'incorrect', {reason: item.reason});
    }
    return deepFreeze({ok: true, answers: {...answers}});
  }

  function checkRecord(id, answers) {
    const route = getRoute(id);
    if (!route) return failure('route', 'unknown');
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return failure('record', 'format');
    const expectedAmount = route.amount;
    const expectedConcentration = route.targetConcentration;
    for (const [field, expected] of [['amount', expectedAmount], ['concentration', expectedConcentration]]) {
      const text = String(answers[field] ?? '').trim();
      if (!text) return failure(field, 'empty');
      const value = readNumber(text);
      if (value === null) return failure(field, 'format');
      if (Math.abs(value - expected) > 1e-10) return failure(field, 'incorrect');
    }
    return deepFreeze({
      ok: true,
      routeId: id,
      quantity: route.simulatedQuantity,
      quantityUnit: route.quantityUnit,
      amount: expectedAmount,
      finalVolumeLitres: route.targetMillilitres / 1000,
      concentration: expectedConcentration,
      recordLabel: route.recordLabel,
    });
  }

  function checkPreparation(id, answers) {
    const route = getRoute(id);
    if (!route) return failure('route', 'unknown');
    const plan = checkPlan(id, answers);
    if (!plan.ok) return plan;
    const order = checkProcedureOrder(id, answers.order);
    if (!order.ok) return order;
    const operations = checkOperations(id, answers.operations);
    if (!operations.ok) return operations;
    const deviations = checkDeviations(id, answers.deviations);
    if (!deviations.ok) return deviations;
    const record = checkRecord(id, answers.record);
    if (!record.ok) return record;
    return deepFreeze({
      ok: true,
      routeId: id,
      title: route.title,
      targetConcentration: route.targetConcentration,
      targetMillilitres: route.targetMillilitres,
      apparatus: route.apparatus,
      steps: route.steps,
      record,
      quantityCalculation: id === 'solid'
        ? 'n = 5.85 g ÷ 58.5 g/mol = 0.100 mol'
        : 'n = 1.00 mol/L × 0.0500 L = 0.0500 mol',
      concentrationCalculation: id === 'solid'
        ? 'c = 0.100 mol ÷ 0.100 L = 1.00 mol/L'
        : 'c = 0.0500 mol ÷ 0.100 L = 0.500 mol/L',
      boundary: '这是本地模拟记录和名义理论计算；假设 NaCl 符合指定浓度/纯度、溶质全部转移并准确到达容量瓶刻度，不是实际实验测量或完成证明。',
    });
  }

  return deepFreeze({
    getRoutes: () => ROUTES,
    getRoute,
    readNumber,
    checkPlan,
    checkProcedureOrder,
    checkOperations,
    checkDeviations,
    checkRecord,
    checkPreparation,
  });
});
