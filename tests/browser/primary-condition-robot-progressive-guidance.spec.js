const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');

const publishedBase = process.env.KV_PUBLISHED_BASE_URL;
const topic = publishedBase
  ? new URL('computer/primary/conditional-robot.html', publishedBase.replace(/\/?$/, '/')).href
  : '/computer/primary/conditional-robot.html';

test('首态只露出挑战目标，路线提示按需查看', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto(topic);

  await expect(page.getByText('挑战：无碰撞到达 🏁，且 if 与 else 各执行至少一次。')).toBeVisible();
  await expect(page.locator('#step-button')).toBeVisible();
  await expect(page.locator('#route-hints')).not.toHaveAttribute('open', '');
  await expect(page.locator('#route-hints-summary')).toContainText('查看规则提示与重置说明');
  await expect(page.locator('#route-hints-body')).toBeHidden();
  expect(await page.locator('#route-hints-summary').evaluate(element => element.getBoundingClientRect().height))
    .toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
});

test('键盘可打开和关闭提示，说明内容仍可读取', async ({page}) => {
  await page.goto(topic);
  const summary = page.locator('#route-hints-summary');
  await summary.focus();
  await page.keyboard.press('Enter');

  await expect(page.locator('#route-hints')).toHaveAttribute('open', '');
  await expect(page.locator('#route-hints-body')).toContainText('检查上方，成立时向右，否则向上');
  await expect(page.locator('#route-hints-body')).toContainText('修改规则会回到起点');
  await page.keyboard.press('Space');
  await expect(page.locator('#route-hints')).not.toHaveAttribute('open', '');
});

test('展开和收起说明不改变机器人探索，单步操作照常', async ({page}) => {
  await page.goto(topic);
  await page.locator('#route-hints-summary').click();
  await expect(page.locator('#judgement-count')).toHaveText('0');
  await page.locator('#step-button').click();

  await expect(page.locator('#judgement-count')).toHaveText('1');
  await expect(page.locator('#position-status')).toContainText('第 2 列，第 3 行');
  await expect(page.locator('#route-hints')).toHaveAttribute('open', '');
  await expect(page.locator('#run-status')).toContainText('第 1 次');
});

test('本地文件打开后可查看路线提示并继续完成挑战', async ({page}) => {
  const fileUrl = pathToFileURL(resolve(__dirname, '../../computer/primary/conditional-robot.html')).href;
  await page.goto(fileUrl);
  await page.locator('#route-hints-summary').click();
  await expect(page.locator('#route-hints')).toHaveAttribute('open', '');
  for (let i = 0; i < 6; i++) await page.locator('#step-button').click();
  await expect(page.locator('#run-status')).toHaveClass(/success/);
  await expect(page.locator('#position-status')).toContainText('第 5 列，第 1 行');
});
