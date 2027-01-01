const {test, expect} = require('@playwright/test');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('simulation-world/warehouse-sort.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/simulation-world/warehouse-sort.html';

 test('默认先呈现短挑战，条件和模型细节按需展开', async ({page}) => {
  await page.goto(topic);
  await expect(page.getByRole('heading', {name:'先猜，再验证'})).toBeVisible();
  await expect(page.locator('#challenge-condition')).toContainText('A 口 3 秒，B 口 1 秒');
  await expect(page.locator('#step-button')).toBeEnabled();
  await expect(page.locator('#settings-details')).not.toHaveAttribute('open', '');
  await expect(page.locator('#model-details')).not.toHaveAttribute('open', '');
  await expect(page.locator('#arrival-interval')).toBeHidden();
  await expect(page.locator('#comparison-result')).toContainText('完成两轮后可比较整批时间');
});

test('条件摘要支持键盘展开和收起，触控高度至少44px', async ({page}) => {
  await page.goto(topic);
  const summary = page.locator('#settings-details summary');
  const height = await summary.evaluate(element => element.getBoundingClientRect().height);
  expect(height).toBeGreaterThanOrEqual(44);
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#service-a')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.locator('#service-a')).toBeHidden();
});

test('猜测后单步可看到先排队的一口', async ({page}) => {
  await page.goto(topic);
  await page.locator('#prediction-select').selectOption('A');
  await page.locator('#step-button').click();
  await expect(page.locator('#clock')).toHaveText('0 秒');
  await page.locator('#step-button').click();
  await expect(page.locator('#first-queue')).toHaveText('A 口');
  await expect(page.locator('#a-queue .parcel')).toContainText('P2 · A');
  await expect(page.locator('#b-active')).toHaveText('空闲');
  await expect(page.locator('#prediction-status')).toContainText('预测正确');
});

test('更换示例后首屏条件同步更新并重新开始预测', async ({page}) => {
  await page.goto(topic);
  await page.locator('#settings-details summary').click();
  await page.locator('#preset-b').click();
  await expect(page.locator('#challenge-condition')).toContainText('A 口 1 秒，B 口 4 秒');
  await expect(page.locator('#clock')).toHaveText('未开始');
  await page.locator('#prediction-select').selectOption('B');
  for (let index = 0; index < 6; index++) await page.locator('#step-button').click();
  await expect(page.locator('#first-queue')).toHaveText('B 口');
  await expect(page.locator('#prediction-status')).toContainText('预测正确');
});

test('模型边界和参考可用原生详情查看', async ({page}) => {
  await page.goto(topic);
  const summary = page.locator('#model-details summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText(/不能直接预测真实仓库的产能/)).toBeVisible();
  await expect(page.getByRole('link', {name:'MIT OpenCourseWare 排队术语'})).toBeVisible();
});
