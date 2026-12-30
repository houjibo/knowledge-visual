const {test, expect} = require('@playwright/test');

const topic = '/computer/high/information-system.html';

async function correctElements(page) {
  for (const [id, value] of [['input', 'request'], ['rule', 'policy'], ['data', 'inventory'], ['output', 'decision']])
    await page.locator(`#element-${id}`).selectOption(value);
  await page.locator('#check-elements').click();
  await expect(page.locator('#elements-status')).toContainText('四项要素判断正确');
}

async function run(page, prediction, actor = 'S-01', action = 'borrow') {
  await page.locator('#request-actor').selectOption(actor);
  await page.locator('#request-action').selectOption(action);
  await page.locator('#outcome-prediction').selectOption(prediction);
  await page.locator('#run-request').click();
}

test('challenge route and model notes open by keyboard when requested', async ({page}) => {
  await page.setViewportSize({width: 320, height: 720});
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto(topic);

  await expect(page.locator('#challenge-progress')).toHaveAttribute('max', '7');
  await expect(page.locator('#challenge-progress')).toHaveJSProperty('value', 0);
  await expect(page.locator('#challenge-count')).toHaveText('0/7');
  await expect(page.locator('#configure-stage')).toBeHidden();
  await expect(page.locator('#observation-stage')).toBeHidden();
  await expect(page.locator('#risk-stage')).toBeHidden();
  await expect(page.locator('#completion-guide')).not.toHaveAttribute('open', '');
  await expect(page.locator('#challenge-evidence')).not.toHaveAttribute('open', '');
  await expect(page.locator('#model-details')).not.toHaveAttribute('open', '');

  const guideSummary = page.locator('#completion-guide summary');
  await guideSummary.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#completion-guide')).toHaveAttribute('open', '');
  await expect(page.locator('#completion-guide .guide-list')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.locator('#completion-guide')).not.toHaveAttribute('open', '');

  await page.locator('#model-details summary').click();
  await expect(page.locator('#model-details')).toHaveAttribute('open', '');
  await expect(page.getByRole('link', {name: 'NIST 访问控制术语'})).toBeVisible();
  const evidenceSummary = page.locator('#challenge-evidence summary');
  await evidenceSummary.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#challenge-evidence')).toHaveAttribute('open', '');
  await expect(page.locator('#challenge-list li')).toHaveCount(7);
  await page.keyboard.press('Space');
  await expect(page.locator('#challenge-evidence')).not.toHaveAttribute('open', '');
  const sizes = await page.evaluate(() => ({content: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth}));
  expect(sizes.content).toBeLessThanOrEqual(sizes.viewport);
});

test('错答保留第一站，正确辨析后按顺序开放后续阶段', async ({page}) => {
  await page.goto(topic);
  await page.locator('#element-input').selectOption('request');
  await page.locator('#element-rule').selectOption('inventory');
  await page.locator('#element-data').selectOption('policy');
  await page.locator('#element-output').selectOption('decision');
  await page.locator('#check-elements').click();
  await expect(page.locator('#elements-status')).toContainText('尚未放对');
  await expect(page.locator('#configure-stage')).toBeHidden();

  await correctElements(page);
  await expect(page.locator('#configure-stage')).toBeVisible();
  await expect(page.locator('#observation-stage')).toBeHidden();
  await expect(page.locator('#risk-stage')).toBeHidden();
  await expect(page.locator('#journey-status')).toContainText('第二站已开启');
});

test('首个请求开放观察台，权限绕过开放修复题且重置保留已解锁阶段', async ({page}) => {
  await page.goto(topic);
  await correctElements(page);
  await page.locator('#connection').selectOption('offline');
  await run(page, 'borrowed', 'S-01', 'borrow');
  await expect(page.locator('#prediction-status')).toContainText('预测未通过');
  await expect(page.locator('#observation-stage')).toBeVisible();
  await expect(page.locator('#risk-stage')).toBeHidden();

  await page.locator('#connection').selectOption('online');
  await page.locator('#access-check').selectOption('off');
  await run(page, 'restocked', 'S-01', 'restock');
  await expect(page.locator('#risk-stage')).toBeVisible();
  await expect(page.locator('#risk-decision')).toBeEnabled();
  await page.locator('#reset-state').click();
  await expect(page.locator('#configure-stage')).toBeVisible();
  await expect(page.locator('#observation-stage')).toBeVisible();
  await expect(page.locator('#risk-stage')).toBeVisible();
  await expect(page.locator('#stock-count')).toHaveText('2 本');
});

test('脚本未加载时各阶段学习材料仍在静态页面中', async ({page}) => {
  await page.route('**/*.js', route => route.abort());
  await page.goto(topic);
  await expect(page.locator('#configure-stage')).toBeVisible();
  await expect(page.locator('#observation-stage')).toBeVisible();
  await expect(page.locator('#risk-stage')).toBeVisible();
  await expect(page.locator('#challenge-progress')).toBeVisible();
});

test('challenge meter advances only for correctly completed evidence', async ({page}) => {
  await page.goto(topic);
  await page.locator('#element-input').selectOption('request');
  await page.locator('#element-rule').selectOption('inventory');
  await page.locator('#element-data').selectOption('policy');
  await page.locator('#element-output').selectOption('decision');
  await page.locator('#check-elements').click();
  await expect(page.locator('#challenge-count')).toHaveText('0/7');

  await correctElements(page);
  await expect(page.locator('#challenge-progress')).toHaveJSProperty('value', 1);
  await expect(page.locator('#challenge-count')).toHaveText('1/7');

  await run(page, 'borrowed');
  await expect(page.locator('#challenge-progress')).toHaveJSProperty('value', 2);
  await expect(page.locator('#challenge-count')).toHaveText('2/7');
  await run(page, 'borrowed');
  await expect(page.locator('#prediction-status')).toContainText('预测未通过');
  await expect(page.locator('#challenge-count')).toHaveText('2/7');
  await run(page, 'limit');
  await expect(page.locator('#challenge-progress')).toHaveJSProperty('value', 3);
  await expect(page.locator('#challenge-count')).toHaveText('3/7');
});

test('all seven verified challenges fill the meter and retain the existing save gate', async ({page}) => {
  await page.goto(topic);
  await correctElements(page);
  await run(page, 'borrowed');
  await run(page, 'limit');
  await run(page, 'forbidden', 'S-01', 'restock');
  await page.locator('#access-check').selectOption('off');
  await run(page, 'restocked', 'S-01', 'restock');
  await page.locator('#risk-decision').selectOption('server-control');
  await page.locator('#check-risk').click();
  await page.locator('#connection').selectOption('offline');
  await run(page, 'offline', 'S-02', 'borrow');

  await expect(page.locator('#challenge-progress')).toHaveJSProperty('value', 7);
  await expect(page.locator('#challenge-count')).toHaveText('7/7');
  await expect(page.locator('#progress-status')).toContainText('已保存');
});
