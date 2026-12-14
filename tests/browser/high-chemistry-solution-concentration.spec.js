const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const PreparationModel = require('../../chemistry/high/assets/solution-preparation-model.js');
const url = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('chemistry/high/mole-concept.html', process.env.KV_PUBLISHED_BASE_URL).href
  : '/chemistry/high/mole-concept.html';

async function openActivity(page) {
  await page.goto(url);
  await page.getByRole('button', {name: '溶液浓度', exact: true}).press('Enter');
}

async function fillAnswers(page, amount, volume, concentration) {
  await page.locator('#concentration-meaning').selectOption('solution');
  await page.locator('#concentration-amount').fill(amount);
  await page.locator('#concentration-volume').fill(volume);
  await page.locator('#concentration-concentration').fill(concentration);
}

async function openPreparation(page) {
  await openActivity(page);
  await page.locator('#preparation-section').scrollIntoViewIfNeeded();
}

async function fillPreparation(page, routeId) {
  const route = PreparationModel.getRoute(routeId);
  await page.locator('#preparation-route').selectOption(routeId);
  await page.locator('#preparation-flask').selectOption('volumetric-100ml');
  await page.locator('#preparation-quantity').fill(String(route.quantity));
  await page.locator('#preparation-volume-meaning').selectOption('final-solution-volume');
  for (let position = 0; position < route.steps.length; position++) {
    await page.locator('#preparation-order-' + (position + 1)).selectOption(route.steps[position].id);
  }
  for (const operation of route.operations) {
    await page.locator('#preparation-operation-' + operation.id).selectOption(operation.expected);
  }
  for (const deviation of route.deviations) {
    await page.locator('#preparation-deviation-' + deviation.id).selectOption(deviation.expected);
  }
  await page.locator('#preparation-amount').fill(String(route.amount));
  await page.locator('#preparation-concentration').fill(String(route.targetConcentration));
}

test('从原始记录独立换算且先判断总体积含义', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await openActivity(page);
  await expect(page.locator('#concentration-observation')).toContainText('5.85 g NaCl');
  await expect(page.locator('#concentration-observation')).toContainText('250 mL');
  for (const id of ['amount', 'volume', 'concentration']) await expect(page.locator('#concentration-' + id)).toHaveValue('');
  await expect(page.locator('#concentration-result')).toBeHidden();
  await fillAnswers(page, '0.1', '0.25', '0.4');
  await page.locator('#concentration-meaning').selectOption('water');
  await page.getByRole('button', {name: '核对浓度'}).press('Enter');
  await expect(page.locator('#concentration-meaning')).toBeFocused();
  await expect(page.locator('#concentration-feedback')).toContainText('总体积');
  await expect(page.locator('#concentration-result')).toBeHidden();
  await page.locator('#concentration-meaning').selectOption('solution');
  await page.getByRole('button', {name: '核对浓度'}).click();
  await expect(page.locator('#concentration-concentration-calculation')).toContainText('0.4 mol/L');
  await expect(page.locator('#concentration-interpretation')).toContainText('1 L');
  expect(await page.evaluate(() => PageProgress.isDone('mole-concept'))).toBe(false);
  expect(errors).toEqual([]);
});

test('先核毫升转升再算浓度，非法数值可订正', async ({page}) => {
  await openActivity(page);
  await fillAnswers(page, '1/0', '250', '400');
  await page.getByRole('button', {name: '核对浓度'}).press('Enter');
  await expect(page.locator('#concentration-feedback')).toContainText('分母须非零');
  await page.locator('#concentration-amount').fill('１／１０');
  await page.getByRole('button', {name: '核对浓度'}).press('Enter');
  await expect(page.locator('#concentration-volume')).toBeFocused();
  await expect(page.locator('#concentration-feedback')).toContainText('1000');
  await page.locator('#concentration-volume').fill('1/4');
  await page.getByRole('button', {name: '核对浓度'}).press('Enter');
  await expect(page.locator('#concentration-concentration')).toBeFocused();
  await expect(page.locator('#concentration-result')).toBeHidden();
  await page.locator('#concentration-concentration').fill('2/5');
  await page.locator('#concentration-concentration').press('Enter');
  await expect(page.locator('#concentration-result')).toBeVisible();
  await expect(page.locator('#concentration-result')).toContainText('0.25 L');
});

test('三份记录分别计算并保留各自草稿与核对结果', async ({page}) => {
  await openActivity(page);
  for (const [id, amount, volume, concentration] of [
    ['salt-250', '0.1', '0.25', '0.4'],
    ['salt-500', '0.1', '0.5', '0.2'],
    ['sugar-500', '0.05', '0.5', '0.1'],
  ]) {
    await page.locator('#concentration-record').selectOption(id);
    await expect(page.locator('#concentration-amount')).toHaveValue('');
    await expect(page.locator('#concentration-result')).toBeHidden();
    await fillAnswers(page, amount, volume, concentration);
    await page.getByRole('button', {name: '核对浓度'}).press('Enter');
    await expect(page.locator('#concentration-concentration-calculation')).toContainText(concentration + ' mol/L');
  }
  await page.locator('#concentration-record').selectOption('salt-250');
  await expect(page.locator('#concentration-amount')).toHaveValue('0.1');
  await expect(page.locator('#concentration-result')).toBeVisible();
  await page.locator('#concentration-concentration').fill('4');
  await expect(page.locator('#concentration-result')).toBeHidden();
  await page.locator('#concentration-record').selectOption('sugar-500');
  await expect(page.locator('#concentration-concentration')).toHaveValue('0.1');
  await expect(page.locator('#concentration-result')).toBeVisible();
  await page.locator('#concentration-record').selectOption('salt-250');
  await expect(page.locator('#concentration-concentration')).toHaveValue('4');
  await expect(page.locator('#concentration-result')).toBeHidden();
});

test('320像素键盘完成浓度记录并用同一刻度表示体积', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await openActivity(page);
  await fillAnswers(page, '0.1', '0.25', '0.4');
  await page.locator('#concentration-concentration').press('Enter');
  const first = await page.locator('#concentration-volume-fill').boundingBox();
  await page.locator('#concentration-record').selectOption('salt-500');
  await fillAnswers(page, '0.1', '0.5', '0.2');
  await page.locator('#concentration-concentration').press('Enter');
  const second = await page.locator('#concentration-volume-fill').boundingBox();
  expect(second.width / first.width).toBeCloseTo(2, 1);
  expect(await page.evaluate(() => ({viewport: innerWidth, content: document.documentElement.scrollWidth}))).toEqual({viewport: 320, content: 320});
  await page.getByRole('button', {name: /计算/, exact: false}).first().press('Enter');
  await expect(page.locator('#p1')).toBeVisible();
  await page.getByRole('button', {name: '溶液浓度', exact: true}).press('Enter');
  await expect(page.locator('#concentration-result')).toBeVisible();
});

test('按目标浓度反求最终体积和溶质用量，错误字段可订正', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await openActivity(page);
  await expect(page.locator('#target-observation')).toContainText('0.2 mol/L');
  await expect(page.locator('#target-observation')).toContainText('500 mL');
  await expect(page.locator('#target-result')).toBeHidden();

  await page.locator('#target-volume').fill('500');
  await page.locator('#target-amount').fill('0.1');
  await page.locator('#target-mass').fill('5.85');
  await page.getByRole('button', {name: '核对用量'}).press('Enter');
  await expect(page.locator('#target-volume')).toBeFocused();
  await expect(page.locator('#target-feedback')).toContainText('毫升换算为升');
  await expect(page.locator('#target-result')).toBeHidden();

  await page.locator('#target-volume').fill('1/2');
  await page.locator('#target-mass').fill('58.5');
  await page.getByRole('button', {name: '核对用量'}).click();
  await expect(page.locator('#target-mass')).toBeFocused();
  await expect(page.locator('#target-feedback')).toContainText('m = n × M');
  await expect(page.locator('#target-result')).toBeHidden();

  await page.locator('#target-mass').fill('117/20');
  await page.locator('#target-mass').press('Enter');
  await expect(page.locator('#target-result')).toBeVisible();
  await expect(page.locator('#target-volume-calculation')).toContainText('500 mL ÷ 1000 = 0.5 L');
  await expect(page.locator('#target-amount-calculation')).toContainText('0.2 × 0.5 = 0.1 mol');
  await expect(page.locator('#target-mass-calculation')).toContainText('0.1 × 58.5 = 5.85 g NaCl');
  await expect(page.locator('#target-section')).toContainText('不是加入水的体积');
  await expect(page.locator('#target-section')).toContainText('不包含真实称量');
  if (process.env.KV_CAPTURE_TARGET) await page.screenshot({path: process.env.KV_CAPTURE_TARGET, fullPage: true});
  expect(errors).toEqual([]);
});

test('目标练习按记录独立保存且计算不同摩尔质量', async ({page}) => {
  await openActivity(page);
  for (const [id, volume, amount, mass] of [
    ['target-glucose-250', '0.25', '0.025', '9/2'],
    ['target-sugar-400', '0.4', '1/50', '171/25'],
  ]) {
    await page.locator('#target-record').selectOption(id);
    for (const field of ['volume', 'amount', 'mass']) await expect(page.locator('#target-' + field)).toHaveValue('');
    await page.locator('#target-volume').fill(volume);
    await page.locator('#target-amount').fill(amount);
    await page.locator('#target-mass').fill(mass);
    await page.getByRole('button', {name: '核对用量'}).press('Enter');
    await expect(page.locator('#target-result')).toBeVisible();
  }
  await page.locator('#target-record').selectOption('target-glucose-250');
  await expect(page.locator('#target-mass')).toHaveValue('9/2');
  await expect(page.locator('#target-mass-calculation')).toContainText('0.025 × 180 = 4.5 g');
  await page.locator('#target-mass').fill('4.4');
  await expect(page.locator('#target-result')).toBeHidden();
  await page.locator('#target-record').selectOption('target-sugar-400');
  await expect(page.locator('#target-mass')).toHaveValue('171/25');
  await expect(page.locator('#target-mass-calculation')).toContainText('0.02 × 342 = 6.84 g');
  await page.locator('#target-record').selectOption('target-glucose-250');
  await expect(page.locator('#target-mass')).toHaveValue('4.4');
  await expect(page.locator('#target-result')).toBeHidden();
});

test('320像素下可用键盘完成目标浓度计算', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await openActivity(page);
  await page.locator('#target-volume').fill('0.5');
  await page.locator('#target-amount').fill('1/10');
  await page.locator('#target-mass').fill('5.85');
  await page.locator('#target-mass').press('Enter');
  await expect(page.locator('#target-result')).toBeVisible();
  expect(await page.evaluate(() => ({viewport: innerWidth, content: document.documentElement.scrollWidth}))).toEqual({viewport: 320, content: 320});
  for (const field of ['volume', 'amount', 'mass']) {
    const box = await page.locator('#target-' + field).boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  }
  if (process.env.KV_CAPTURE_TARGET) await page.screenshot({path: process.env.KV_CAPTURE_TARGET, fullPage: true});
});

test('固定物质的量时独立判断三种终体积并订正答案', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await openActivity(page);
  await expect(page.locator('#endpoint-observation')).toContainText('实际最终总体积 400 mL');
  await expect(page.locator('#endpoint-result')).toBeHidden();

  await page.locator('#endpoint-relation').selectOption('lower');
  await page.locator('#endpoint-concentration').fill('0.25');
  await page.getByRole('button', {name: '核对体积偏差'}).press('Enter');
  await expect(page.locator('#endpoint-relation')).toBeFocused();
  await expect(page.locator('#endpoint-result')).toBeHidden();

  await page.locator('#endpoint-relation').selectOption('higher');
  await page.locator('#endpoint-concentration').fill('0.24');
  await page.getByRole('button', {name: '核对体积偏差'}).press('Enter');
  await expect(page.locator('#endpoint-concentration')).toBeFocused();
  await expect(page.locator('#endpoint-result')).toBeHidden();

  await page.locator('#endpoint-concentration').fill('1/4');
  await page.locator('#endpoint-concentration').press('Enter');
  await expect(page.locator('#endpoint-calculation')).toContainText('0.1 ÷ 0.4 = 0.25 mol/L');
  await expect(page.locator('#endpoint-comparison')).toContainText('高于目标浓度 0.2 mol/L');
  if (process.env.KV_CAPTURE_ENDPOINT_DESKTOP) await page.screenshot({path: process.env.KV_CAPTURE_ENDPOINT_DESKTOP, fullPage: true});

  for (const [id, relation, concentration, result, comparison] of [
    ['endpoint-target', 'equal', '1/5', '0.5 = 0.2 mol/L', '等于目标浓度'],
    ['endpoint-over', 'lower', '4/25', '0.625 = 0.16 mol/L', '低于目标浓度'],
  ]) {
    await page.locator('#endpoint-record').selectOption(id);
    await page.locator('#endpoint-relation').selectOption(relation);
    await page.locator('#endpoint-concentration').fill(concentration);
    await page.getByRole('button', {name: '核对体积偏差'}).press('Enter');
    await expect(page.locator('#endpoint-result')).toBeVisible();
    await expect(page.locator('#endpoint-calculation')).toContainText(result);
    await expect(page.locator('#endpoint-comparison')).toContainText(comparison);
  }

  await page.locator('#endpoint-record').selectOption('endpoint-under');
  await expect(page.locator('#endpoint-concentration')).toHaveValue('1/4');
  await expect(page.locator('#endpoint-result')).toBeVisible();
  await page.locator('#endpoint-concentration').fill('0.2');
  await expect(page.locator('#endpoint-result')).toBeHidden();
  await page.locator('#endpoint-record').selectOption('endpoint-over');
  await page.locator('#endpoint-record').selectOption('endpoint-under');
  await expect(page.locator('#endpoint-concentration')).toHaveValue('0.2');
  await expect(page.locator('#endpoint-result')).toBeHidden();
  expect(errors).toEqual([]);
});

test('320像素下键盘完成终体积偏差练习且无横向溢出', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await openActivity(page);
  for (const [id, relation, concentration] of [
    ['endpoint-under', 'higher', '0.25'],
    ['endpoint-target', 'equal', '0.2'],
    ['endpoint-over', 'lower', '0.16'],
  ]) {
    await page.locator('#endpoint-record').selectOption(id);
    await page.locator('#endpoint-relation').selectOption(relation);
    await page.locator('#endpoint-concentration').fill(concentration);
    await page.locator('#endpoint-concentration').press('Enter');
    await expect(page.locator('#endpoint-result')).toBeVisible();
    for (const field of ['record', 'relation', 'concentration']) {
      const box = await page.locator('#endpoint-' + field).boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
    }
  }
  expect(await page.evaluate(() => ({viewport: innerWidth, content: document.documentElement.scrollWidth}))).toEqual({viewport: 320, content: 320});
  if (process.env.KV_CAPTURE_ENDPOINT) await page.screenshot({path: process.env.KV_CAPTURE_ENDPOINT, fullPage: true});
});

test('固体与储备液两条配液路线均可完成并生成分开的模拟记录', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await openPreparation(page);
  await expect(page.locator('#preparation-boundary')).toContainText('不能代替教师指导下的必做实验');

  for (const routeId of ['solid', 'stock']) {
    const route = PreparationModel.getRoute(routeId);
    await fillPreparation(page, routeId);
    await page.getByRole('button', {name: '核对配液记录'}).click();
    await expect(page.locator('#preparation-result')).toBeVisible();
    await expect(page.locator('#preparation-result')).toContainText(route.title);
    await expect(page.locator('#preparation-result')).toContainText(route.targetConcentration.toFixed(2) + ' mol/L');
    await expect(page.locator('#preparation-result')).toContainText(route.id === 'solid' ? '5.85 g ÷ 58.5 g/mol = 0.100 mol' : '1.00 mol/L × 0.0500 L = 0.0500 mol');
    await expect(page.locator('#preparation-result')).toContainText('不是实际实验测量');
    expect(await page.evaluate(() => PageProgress.isDone('mole-concept'))).toBe(false);
  }
  expect(errors).toEqual([]);
  if (process.env.KV_CAPTURE_PREPARATION_DESKTOP) await page.screenshot({path: process.env.KV_CAPTURE_PREPARATION_DESKTOP, fullPage: true});
});

test('储备液路线要求先用储备液润洗吸量管并能判断浓度偏差', async ({page}) => {
  await openPreparation(page);
  const route = PreparationModel.getRoute('stock');
  await fillPreparation(page, 'stock');
  await expect(page.locator('#preparation-order-list label')).toHaveCount(10);
  await expect(page.locator('#preparation-order-2')).toContainText('另取储备液至烧杯');
  await expect(page.locator('#preparation-order-3')).toContainText('润洗吸量管并弃液');
  await expect(page.locator('#preparation-operations-list .prep-question-hint').first()).toContainText('水洗后先从原液瓶另取少量');

  await page.locator('#preparation-operation-condition-pipette').selectOption('water-only');
  await page.getByRole('button', {name: '核对配液记录'}).click();
  await expect(page.locator('#preparation-operation-condition-pipette')).toBeFocused();
  await expect(page.locator('#preparation-feedback')).toContainText('管内残水会稀释吸入的储备液');
  await expect(page.locator('#preparation-result')).toBeHidden();

  await page.locator('#preparation-operation-condition-pipette').selectOption('rinse-with-stock');
  await page.locator('#preparation-deviation-pipette-not-conditioned').selectOption('higher');
  await page.getByRole('button', {name: '核对配液记录'}).press('Enter');
  await expect(page.locator('#preparation-deviation-pipette-not-conditioned')).toBeFocused();
  await expect(page.locator('#preparation-feedback')).toContainText('浓度偏低');
  await expect(page.locator('#preparation-result')).toBeHidden();

  await page.locator('#preparation-deviation-pipette-not-conditioned').selectOption(route.deviations.find(item => item.id === 'pipette-not-conditioned').expected);
  await page.getByRole('button', {name: '核对配液记录'}).click();
  await expect(page.locator('#preparation-result')).toBeVisible();
});

test('按序修订首个错误字段，操作、偏差与记录不完整时不显示结果', async ({page}) => {
  await openPreparation(page);
  const route = PreparationModel.getRoute('solid');
  await fillPreparation(page, 'solid');

  await page.locator('#preparation-flask').selectOption('cylinder-100ml');
  await page.getByRole('button', {name: '核对配液记录'}).press('Enter');
  await expect(page.locator('#preparation-flask')).toBeFocused();
  await expect(page.locator('#preparation-feedback')).toContainText('100 mL 容量瓶');
  await expect(page.locator('#preparation-result')).toBeHidden();

  await page.locator('#preparation-flask').selectOption('volumetric-100ml');
  await page.locator('#preparation-order-1').selectOption(route.steps[1].id);
  await page.locator('#preparation-order-2').selectOption(route.steps[0].id);
  await page.getByRole('button', {name: '核对配液记录'}).press('Enter');
  await expect(page.locator('#preparation-order-1')).toBeFocused();
  await expect(page.locator('#preparation-feedback')).toContainText('应为“计算所需 NaCl 质量”');
  await expect(page.locator('#preparation-result')).toBeHidden();

  await page.locator('#preparation-order-1').selectOption(route.steps[0].id);
  await page.locator('#preparation-order-2').selectOption(route.steps[1].id);
  await page.locator('#preparation-operation-rinse').selectOption('discard-rinse');
  await page.getByRole('button', {name: '核对配液记录'}).press('Enter');
  await expect(page.locator('#preparation-operation-rinse')).toBeFocused();
  await expect(page.locator('#preparation-feedback')).toContainText('定量转移');
  await expect(page.locator('#preparation-result')).toBeHidden();

  await page.locator('#preparation-operation-rinse').selectOption('rinse-combine');
  await page.locator('#preparation-deviation-miss-rinse').selectOption('higher');
  await page.getByRole('button', {name: '核对配液记录'}).press('Enter');
  await expect(page.locator('#preparation-deviation-miss-rinse')).toBeFocused();
  await expect(page.locator('#preparation-feedback')).toContainText('浓度偏低');

  await page.locator('#preparation-deviation-miss-rinse').selectOption('lower');
  await page.locator('#preparation-amount').fill('0.2');
  await page.getByRole('button', {name: '核对配液记录'}).press('Enter');
  await expect(page.locator('#preparation-amount')).toBeFocused();
  await expect(page.locator('#preparation-feedback')).toContainText('5.85 g ÷ 58.5 g/mol = 0.100 mol');
  await expect(page.locator('#preparation-result')).toBeHidden();
});

test('320像素下配液表单支持键盘顺序填写与提交且无横向溢出', async ({page}) => {
  await page.setViewportSize({width: 320, height: 820});
  await openPreparation(page);
  await page.locator('#preparation-route').focus();
  await expect(page.locator('#preparation-route')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#preparation-flask')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#preparation-quantity')).toBeFocused();
  await fillPreparation(page, 'stock');
  await page.locator('#preparation-concentration').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#preparation-result')).toBeVisible();
  expect(await page.evaluate(() => ({viewport: innerWidth, content: document.documentElement.scrollWidth}))).toEqual({viewport: 320, content: 320});

  const controls = page.locator('#preparation-form select, #preparation-form input, #preparation-form button');
  for (let index = 0; index < await controls.count(); index++) {
    const control = controls.nth(index);
    await control.scrollIntoViewIfNeeded();
    const bounds = await control.boundingBox();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
  }
  if (process.env.KV_CAPTURE_PREPARATION) await page.screenshot({path: process.env.KV_CAPTURE_PREPARATION, fullPage: true});
});

test('直接打开本地文件仍可使用配液练习且不发起外网请求', async ({page}) => {
  const errors = [];
  const requests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => requests.push(request.url()));
  const fileUrl = pathToFileURL(resolve(__dirname, '../../chemistry/high/mole-concept.html')).href;
  await page.goto(fileUrl);
  await page.getByRole('button', {name: '溶液浓度', exact: true}).press('Enter');
  await expect(page.locator('#preparation-route-prompt')).toContainText('用固体 NaCl 配制');
  expect(requests.filter(url => /^https?:/i.test(url))).toEqual([]);
  expect(errors).toEqual([]);
});
