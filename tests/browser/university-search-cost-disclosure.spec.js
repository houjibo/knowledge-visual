const {test, expect} = require('@playwright/test');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('computer/uni/search-cost.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/computer/uni/search-cost.html';

async function predictAndTrace(page) {
  await page.locator('#predict-linear').fill('4');
  await page.locator('#predict-binary').fill('1');
  await page.locator('#submit-prediction').click();
  for (let i = 0; i < 4; i++) await page.locator('#step').click();
}

test('optional algorithm text starts collapsed and its native summary opens by keyboard at 320px', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto(topic);

  const rules = page.locator('#search-cost-rules-disclosure');
  const growth = page.locator('#search-cost-growth-disclosure');
  await expect(rules).toBeAttached();
  await expect(growth).toBeAttached();
  await expect(rules).not.toHaveAttribute('open', '');
  await expect(page.locator('#search-cost-analysis-disclosure')).not.toHaveAttribute('open', '');
  await expect(growth).not.toHaveAttribute('open', '');
  await expect(page.locator('#search-cost-practice-rule-disclosure')).not.toHaveAttribute('open', '');
  await expect(page.locator('#case-middle')).toBeVisible();
  await expect(page.locator('#predict-linear')).toBeVisible();
  await expect(page.locator('#step')).toBeDisabled();
  await expect(page.locator('#analysis-title')).toBeHidden();
  await expect(page.locator('#rules-title')).toBeHidden();
  await expect(page.locator('#growth-title')).toBeHidden();
  await expect(page.locator('#progress-status')).toBeVisible();
  await expect(page.locator('#search-cost-practice-conditions')).toBeHidden();

  const summary = rules.locator('summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(rules).toHaveAttribute('open', '');
  await expect(page.locator('#rules-title')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(rules).not.toHaveAttribute('open', '');
  await expect(page.locator('#rules-title')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.evaluate(() => localStorage.getItem('kv-computer-uni-progress'))).toBeNull();
});

test('correct finite case analysis opens growth guidance without changing focus or page scroll', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto(topic);
  const growth = page.locator('#search-cost-growth-disclosure');
  const analysis = page.locator('#search-cost-analysis-disclosure');
  await expect(analysis).not.toHaveAttribute('open', '');
  await predictAndTrace(page);
  await expect(analysis).toHaveAttribute('open', '');
  await expect(growth).not.toHaveAttribute('open', '');

  for (const [id, value] of [['linear-best', 1], ['linear-worst', 7], ['binary-best', 1], ['binary-worst', 2]]) {
    await page.locator('#' + id).fill(String(value));
  }
  const submit = page.locator('#check-analysis');
  await submit.scrollIntoViewIfNeeded();
  await submit.click();

  await expect(page.locator('#analysis-status')).toContainText('尚未全对');
  await expect(growth).not.toHaveAttribute('open', '');
  await page.locator('#binary-worst').fill('3');
  const corrected = page.locator('#check-analysis');
  const before = await page.evaluate(() => scrollY);
  await corrected.click();
  await expect(page.locator('#analysis-status')).toContainText('四项情形成本均正确');
  await expect(growth).toHaveAttribute('open', '');
  await expect(page.locator('#growth-title')).toBeVisible();
  expect(await page.evaluate(() => document.activeElement.id)).toBe('check-analysis');
  expect(await page.evaluate(() => scrollY)).toBe(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.locator('#case-missing').click();
  await expect(analysis).not.toHaveAttribute('open', '');
  await expect(growth).not.toHaveAttribute('open', '');
});

test('missing model keeps all static algorithm explanations visible', async ({page}, info) => {
  test.skip(info.project.name !== 'desktop', '静态资源故障仅由桌面项目验证一次');
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '资源故障注入仅在本地执行');
  await page.route('**/assets/search-cost-model.js', route => route.abort());
  await page.goto(topic);
  await expect(page.locator('#config-status')).toContainText('模型不可用');
  await expect(page.locator('#rules-title')).toBeVisible();
  await expect(page.locator('#growth-title')).toBeVisible();
  await expect(page.locator('#search-cost-rules-disclosure')).toHaveCount(0);
  await expect(page.locator('#search-cost-growth-disclosure')).toHaveCount(0);
  await expect(page.locator('#submit-prediction')).toBeDisabled();
});
