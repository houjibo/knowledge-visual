const {test, expect} = require('@playwright/test');
const path = require('node:path');
const topic = 'chemistry/uni/kinetics.html';
const url = process.env.KV_PUBLISHED_BASE_URL
  ? new URL(topic, process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href : '/' + topic;

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  await page.goto(url);
});

async function range(page, selector, value) {
  await page.locator(selector).evaluate((element, value) => {
    element.value = String(value);
    element.dispatchEvent(new Event('input', {bubbles: true}));
  }, value);
}

test('催化路径保持端点并核对正逆势垒和平衡判断', async ({page}, info) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const tab = page.getByRole('button', {name: /催化机理/});
  await tab.press('Enter');
  await expect(tab).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /反应物 0，生成物 -40.*无催化峰值 80，催化峰值 50/);
  await expect(page.locator('#cat-readings')).toContainText('无催化正向 80，逆向 120');
  await expect(page.locator('#cat-readings')).toContainText('催化正向 50，逆向 90');
  const cat = page.getByRole('button', {name: '突出催化路径'});
  await cat.press('Space');
  await expect(cat).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#cat-reverse').fill('50');
  await page.getByRole('button', {name: '检查判断'}).press('Enter');
  await expect(page.locator('#cat-feedback')).toContainText('再用催化峰值');
  await page.locator('#cat-reverse').fill('90');
  await page.locator('input[name="equilibrium"][value="same"]').check();
  await page.locator('input[name="motion"][value="change"]').check();
  await page.getByRole('button', {name: '检查判断'}).press('Enter');
  await expect(page.locator('#cat-feedback')).toContainText('再用催化峰值');
  await page.locator('input[name="motion"][value="same"]').check();
  await page.getByRole('button', {name: '检查判断'}).press('Enter');
  await expect(page.locator('#cat-feedback')).toContainText('90 kJ/mol');
  await expect(page.locator('#cat-feedback')).toContainText('平均平动动能不变');
  expect(await page.evaluate(() => localStorage.getItem('kv-chemistry-uni-progress'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
  expect(errors).toEqual([]);
  if (process.env.KV_CAPTURE_CATALYSIS === '1') {
    const width = info.project.name === 'mobile' ? 320 : 1280;
    await page.locator('.stage').screenshot({path: path.join(process.cwd(), 'docs/assessments/evidence/catalysis-' + width + '.png')});
  }
});

test('能量页签调整端点和峰值时保持合法势垒并支持键盘', async ({page}) => {
  await page.getByRole('button', {name: /能量曲线/}).press('Enter');
  await expect(page.locator('#cat-readings')).toContainText('催化正向 50，逆向 90');
  await range(page, '#cat-delta', 40);
  await range(page, '#cat-forward', 50);
  await expect(page.locator('#cat-peak')).toHaveAttribute('min', '45');
  await expect(page.locator('#cat-peak')).toHaveAttribute('max', '45');
  await expect(page.locator('#cat-readings')).toContainText('生成物 40');
  await expect(page.locator('#cat-readings')).toContainText('催化正向 45，逆向 5');
  await page.locator('#cat-visible').uncheck();
  await expect(page.locator('#mainCanvas')).not.toHaveAttribute('aria-label', /催化峰值 45/);
  await page.locator('#cat-visible').check();
  await page.locator('#cat-delta').press('Home');
  await expect(page.locator('#cat-readings')).toContainText('生成物 -40');
  await page.getByRole('button', {name: /速率方程/}).press('Enter');
  await expect(page.locator('#panelArea')).toContainText('速率方程');
  await page.getByRole('button', {name: /碰撞理论/}).press('Enter');
  await expect(page.locator('#panelArea')).toContainText('碰撞理论');
});

test('模型加载失败时说明故障并保留其他页签', async ({page}) => {
  await page.route('**/catalysis-model.js', route => route.abort());
  await page.reload();
  await page.getByRole('button', {name: /催化机理/}).press('Enter');
  await expect(page.locator('#panelArea')).toContainText('催化模型未加载');
  await expect(page.locator('#mainCanvas')).toBeHidden();
  await page.getByRole('button', {name: /碰撞理论/}).press('Enter');
  await expect(page.locator('#collision-chart')).toBeVisible();
  await expect(page.locator('#mainCanvas')).toBeHidden();
});
