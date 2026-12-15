const {test, expect} = require('@playwright/test');
const path = require('node:path');
const lesson = 'chemistry/uni/equilibrium.html';
const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL(lesson, process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href : '/' + lesson;

async function setRange(page, id, value) {
  await page.locator('#' + id).evaluate((element, value) => {
    element.value = String(value);
    element.dispatchEvent(new Event('input', {bubbles: true}));
  }, value);
}
test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  await page.goto(topic);
});

test('比较 Q 与 K 判断三个方向并清除旧反馈', async ({page}) => {
  const submit = page.getByRole('button', {name: '核对方向'});
  await setRange(page, 's0t', 500);
  await setRange(page, 's0h', 25);
  await expect(page.locator('#info0k')).toHaveText('1.000');
  await expect(page.locator('#info0g')).toHaveText('0.0 kJ/mol');
  await submit.press('Enter');
  await expect(page.locator('#direction-feedback')).toContainText('请先选择');
  await page.getByLabel('正向', {exact: true}).check();
  await submit.press('Enter');
  await expect(page.locator('#direction-feedback')).toContainText('Q < K');
  await setRange(page, 's0c', 100);
  await expect(page.locator('#direction-feedback')).toBeEmpty();
  await expect(page.locator('#info0q')).toHaveText('∞');
  await page.getByLabel('正向', {exact: true}).check();
  await submit.press('Enter');
  await expect(page.locator('#direction-feedback')).toContainText('请再比较');
  await page.getByLabel('逆向', {exact: true}).check();
  await submit.press('Enter');
  await expect(page.locator('#direction-feedback')).toContainText('Q > K');
  await setRange(page, 's0c', 50);
  await page.getByLabel('已平衡', {exact: true}).check();
  await submit.press('Enter');
  await expect(page.locator('#direction-feedback')).toContainText('Q = K');
});

test('三种图线可用键盘切换，参数读数一致且不写原进度', async ({page}, info) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await setRange(page, 's0t', 500);
  await setRange(page, 's0h', 25);
  await setRange(page, 's0c', 50);
  await expect(page.locator('#info0f')).toHaveText('0.250');
  await expect(page.locator('#info0r')).toHaveText('0.250');
  for (const [name, legend] of [['浓度-时间', 'A 浓度'], ['焓变示意', '焓变示意'], ['速率-时间', '正反应速率']]) {
    const button = page.getByRole('button', {name, exact: true});
    await button.press('Enter');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#curve-legend-a')).toHaveText(legend);
    await expect(page.locator('#info0f')).toHaveText('0.250');
  }
  await page.locator('#s0c').press('Home');
  await expect(page.locator('#info0q')).toHaveText('0.000');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
  expect(await page.evaluate(() => localStorage.getItem('kv-chemistry-uni-progress'))).toBeNull();
  expect(errors).toEqual([]);
  if (process.env.KV_CAPTURE_IDEAL_EQUILIBRIUM === '1') {
    const width = info.project.name === 'mobile' ? 320 : 1280;
    await page.locator('.stage').screenshot({path: path.join(process.cwd(), 'docs/assessments/evidence/ideal-equilibrium-' + width + '.png')});
  }
});

test('模型加载失败时禁用方向判断，其他主题仍可使用', async ({page}) => {
  await page.route('**/ideal-equilibrium-model.js', route => route.abort());
  await page.reload();
  await expect(page.locator('#model-load-status')).toContainText('未加载');
  await expect(page.getByRole('button', {name: '核对方向'})).toBeDisabled();
  await page.locator('.tab[data-tab="3"]').click();
  await expect(page.locator('#q3opts button')).toHaveCount(4);
});
