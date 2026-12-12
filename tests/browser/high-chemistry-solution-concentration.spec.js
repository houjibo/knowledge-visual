const {test, expect} = require('@playwright/test');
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
