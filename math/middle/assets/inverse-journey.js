(() => {
  'use strict';

  if (!window.KVInverseJourney) return;
  const {routes, checkExpression, checkTime} = window.KVInverseJourney;
  const byId = id => document.getElementById('journey-' + id);
  const routeSelect = byId('route');
  const speedSelect = byId('speed');
  const expression = byId('expression');
  const domain = byId('domain');
  const hours = byId('hours');
  const feedback = byId('feedback');
  const comparison = byId('comparison');
  const form = byId('form');
  const drafts = new Map();
  let currentRoute = routeSelect.value;

  function clearCheck() {
    feedback.textContent = '';
    comparison.hidden = true;
    for (const field of [expression, domain, hours]) field.removeAttribute('aria-invalid');
  }

  function showRoute(key) {
    currentRoute = key;
    const route = routes[key];
    const draft = drafts.get(key);
    byId('record').textContent = route.record + '，上次以 ' + route.speed + ' 千米/小时行驶了 ' + route.hours + ' 小时。';
    speedSelect.replaceChildren(...route.speeds.map(speed => new Option(speed + ' 千米/小时', String(speed))));
    speedSelect.value = draft?.speed ?? String(route.speeds[0]);
    expression.value = draft?.expression ?? '';
    domain.value = draft?.domain ?? '';
    hours.value = draft?.hours ?? '';
    clearCheck();
  }

  routeSelect.addEventListener('change', () => {
    drafts.set(currentRoute, {speed: speedSelect.value, expression: expression.value, domain: domain.value, hours: hours.value});
    showRoute(routeSelect.value);
  });
  speedSelect.addEventListener('change', () => {
    hours.value = '';
    clearCheck();
  });
  form.addEventListener('input', clearCheck);

  function describeTrip(key, speed, duration, longest) {
    const distance = speed * duration;
    byId(key + '-values').textContent = speed + ' 千米/小时，' + duration + ' 小时';
    byId(key + '-distance').textContent = speed + ' × ' + duration + ' = ' + distance + ' 千米';
    byId(key + '-bar').style.width = (100 * duration / longest) + '%';
  }

  function correctField(control, message) {
    control.setAttribute('aria-invalid', 'true');
    feedback.textContent = message;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    clearCheck();
    const route = routes[currentRoute];
    const speed = Number(speedSelect.value);
    const model = checkExpression(route, expression.value);
    if (model !== 'correct') {
      const messages = {
        empty: '先用 v 写出时间表达式。想想上次的速度与用时能确定哪个量。',
        format: '请用数、v、括号和乘除号写出 t 的表达式。相乘时请写 × 或 *。',
        incorrect: '这个式子要对每个正速度都成立。检查路程是否固定，以及速度变大后用时怎样变化。',
      };
      correctField(expression, messages[model]);
      return;
    }
    if (domain.value !== 'positive') {
      const messages = {
        '': '表达式已成立。请选择这次行程可以取的速度范围。',
        nonzero: '这个范围包含负速度。这里的 v 表示行驶快慢，方向已由路线确定。',
        nonnegative: '这个范围包含零。停在原地无法走完这条路线，式子在零处也没有定义。',
        all: '零速度无法完成行程，负速度也不表示这次行驶的快慢。请检查现实范围。',
      };
      correctField(domain, messages[domain.value]);
      return;
    }
    const time = checkTime(route, speed, hours.value);
    if (time !== 'correct') {
      const messages = {
        empty: '模型与范围已成立。请先预测新速度下需要多少小时。',
        format: '用时以小时为单位，请填写非负整数、小数或分数，分母须非零。',
        incorrect: '请重新预测用时。用新速度乘你的预测，能得到上次的路程吗？',
      };
      correctField(hours, messages[time]);
      return;
    }

    const distance = route.speed * route.hours;
    const duration = distance / speed;
    const longest = Math.max(route.hours, duration);
    describeTrip('old', route.speed, route.hours, longest);
    describeTrip('new', speed, duration, longest);
    byId('conclusion').textContent = '两次都是 ' + distance + ' 千米。在这条路线上，t = ' + distance + '/v，v > 0。';
    feedback.textContent = '模型、速度范围和预测相符。';
    comparison.hidden = false;
  });
  showRoute(currentRoute);
  form.dataset.ready = 'true';
})();
