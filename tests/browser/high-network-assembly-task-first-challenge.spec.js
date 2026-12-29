const {test, expect} = require('@playwright/test');

const PAGE = '/computer/high/network-assembly.html';

async function connect(page) {
  await page.locator('#link-wan').check();
  await page.locator('#check-network').click();
  await expect(page.locator('#network-status')).toContainText('两台终端都存在');
}

async function reachComparison(page) {
  await connect(page);
  await expect(page.locator('#prediction-panel')).toBeVisible();
  await page.locator('#bottleneck-prediction').selectOption('wifi');
  await page.locator('#check-prediction').click();
  await expect(page.locator('#experiment-panel')).toBeVisible();
  await page.locator('#run-wifi').click();
  await expect(page.locator('#link-pill-wifi')).toHaveClass(/bottleneck/);
  await page.locator('#laptop-access').selectOption('wired');
  await page.locator('#run-wired').click();
  await expect(page.locator('#comparison-panel')).toBeVisible();
}

test.describe('高中网络组装任务式学习与即时可视反馈', () => {
  test.beforeEach(async ({page}) => page.goto(PAGE));

  test('初始只显示组网任务，解释可按需展开', async ({page}) => {
    await expect(page.locator('#prediction-panel')).toBeHidden();
    await expect(page.locator('#experiment-panel')).toBeHidden();
    await expect(page.locator('#comparison-panel')).toBeHidden();
    await expect(page.locator('#learning-steps')).toBeVisible();
    await expect(page.locator('#model-details')).toBeVisible();
    await expect(page.locator('#model-details')).not.toHaveAttribute('open', '');
    const visibleCharacters = await page.locator('main').evaluate(el => el.innerText.trim().replace(/\s+/g, ' ').length);
    expect(visibleCharacters).toBeLessThanOrEqual(1200);
  });

  test('完成每个挑战才展开下一步，瓶颈链路即时高亮', async ({page}) => {
    await reachComparison(page);
    await expect(page.locator('#learning-steps [data-step="network"]')).toContainText('已完成');
    await expect(page.locator('#learning-steps [data-step="prediction"]')).toContainText('已完成');
    await expect(page.locator('#learning-steps [data-step="wifi"]')).toContainText('已完成');
    await expect(page.locator('#learning-steps [data-step="wired"]')).toContainText('已完成');
    await page.locator('#faster-access').selectOption('wired');
    await page.locator('#check-comparison').click();
    await expect(page.locator('#progress-status')).toContainText('已保存');
  });

  test('调整速率会收起后续步骤并清除旧瓶颈提示', async ({page}) => {
    await reachComparison(page);
    await page.locator('#rate-wifi').selectOption('2');
    await expect(page.locator('#prediction-panel')).toBeVisible();
    await expect(page.locator('#experiment-panel')).toBeHidden();
    await expect(page.locator('#comparison-panel')).toBeHidden();
    await expect(page.locator('#link-pill-wifi')).not.toHaveClass(/bottleneck/);
    await expect(page.locator('#wifi-bottleneck')).toHaveText('—');
  });

  test('模型说明可通过原生详情控件用键盘展开', async ({page}) => {
    const details = page.locator('#model-details');
    await details.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(details).toHaveAttribute('open', '');
    await expect(details).toContainText('不会模拟协议开销');
  });
});
