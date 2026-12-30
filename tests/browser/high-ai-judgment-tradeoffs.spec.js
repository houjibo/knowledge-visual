const {test, expect} = require('@playwright/test');
const path = require('node:path');

const lesson = 'ai/high/threshold-errors.html';
const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL(lesson, process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href : '/' + lesson;
const progressKey = 'kv-ai-high-progress';

async function fill(page) {
  await page.locator('[name="capacity"][value="three-over"]').check();
  await page.locator('[name="deployment"][value="local-control"]').check();
  await page.locator('[name="risk"][value="misses-remain"]').check();
  await page.locator('[name="pilot"][value="local-review"]').check();
}

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  await page.goto(topic);
});

test('试点挑战和模型边界默认折叠并可用键盘展开', async ({page}) => {
  const challenge = page.locator('#judgment-panel');
  const boundary = page.locator('#model-boundaries-panel');
  await expect(page.locator('#fp-prediction')).toBeVisible();
  await expect(page.locator('#reveal-button')).toBeVisible();
  await expect(challenge).toBeVisible();
  await expect(challenge).not.toHaveAttribute('open', '');
  await expect(page.locator('#judgment-form')).toBeHidden();
  await expect(boundary).toBeVisible();
  await expect(boundary).not.toHaveAttribute('open', '');
  for (const summary of ['#judgment-summary', '#model-boundaries-summary']) {
    expect(await page.locator(summary).evaluate(node => node.tabIndex)).toBe(0);
  }

  await page.locator('#judgment-summary').focus();
  await page.keyboard.press('Enter');
  await expect(challenge).toHaveAttribute('open', '');
  await expect(page.locator('#judgment-form')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(challenge).not.toHaveAttribute('open', '');

  await page.locator('#model-boundaries-summary').focus();
  await page.keyboard.press('Enter');
  await expect(boundary).toHaveAttribute('open', '');
  await expect(boundary.locator('.threshold-caution')).toBeVisible();
  await expect(boundary).toContainText('分值不表示概率');
  await page.keyboard.press('Space');
  await expect(boundary).not.toHaveAttribute('open', '');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
});

async function openJudgment(page) {
  const panel = page.locator('#judgment-panel');
  if (!await panel.evaluate(node => node.open)) await page.locator('#judgment-summary').click();
}

test('核对容量、数据流、风险与试点并订正', async ({page}, info) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await openJudgment(page);
  const submit = page.getByRole('button', {name: '核对试点判断'});
  await submit.press('Enter');
  await expect(page.locator('#judgment-form [aria-invalid="true"]')).toHaveCount(4);
  await fill(page);
  await page.locator('[name="pilot"][value="all-low"]').check();
  await submit.press('Enter');
  await expect(page.locator('#judgment-form [aria-invalid="true"]')).toHaveCount(1);
  await expect(page.locator('#judgment-feedback')).toContainText('复核 4 件标记件并抽查 2 件');
  await page.locator('[name="pilot"][value="local-review"]').check();
  await expect(page.locator('#judgment-feedback')).toBeEmpty();
  await submit.press('Enter');
  await expect(page.locator('#judgment-feedback')).toContainText('全部判断正确');
  expect(await page.evaluate(key => localStorage.getItem(key), progressKey)).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
  expect(errors).toEqual([]);
  if (process.env.KV_CAPTURE_HIGH_AI_JUDGMENT === '1') {
    const width = info.project.name === 'mobile' ? 320 : 1280;
    await page.locator('section[aria-labelledby="judgment-heading"]').screenshot({
      path: path.join(process.cwd(), `docs/assessments/evidence/high-ai-judgment-${width}.png`)
    });
  }
});

test('重置不改原有主题进度', async ({page}) => {
  await page.evaluate(key => localStorage.setItem(key, JSON.stringify({'threshold-errors': true})), progressKey);
  await openJudgment(page);
  await fill(page);
  await page.getByRole('button', {name: '核对试点判断'}).click();
  await page.getByRole('button', {name: '重做试点判断'}).click();
  await expect(page.locator('#judgment-feedback')).toBeEmpty();
  await expect(page.locator('[name="capacity"]:checked')).toHaveCount(0);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), progressKey)).toEqual({'threshold-errors': true});
  await page.locator('#fp-prediction').selectOption('up');
  await page.locator('#fn-prediction').selectOption('down');
  await page.getByRole('button', {name: '核对预测并揭晓'}).click();
  await expect(page.locator('#results-panel')).toBeVisible();
});

test('模型未加载时保持判断按钮禁用，原阈值练习仍可用', async ({page}) => {
  await page.route('**/judgment-tradeoffs-model.js', route => route.abort());
  await page.reload();
  await openJudgment(page);
  await expect(page.getByRole('button', {name: '核对试点判断'})).toBeDisabled();
  await expect(page.locator('#judgment-load')).toBeVisible();
  await page.locator('#fp-prediction').selectOption('up');
  await page.locator('#fn-prediction').selectOption('down');
  await page.getByRole('button', {name: '核对预测并揭晓'}).click();
  await expect(page.locator('#results-panel')).toBeVisible();
});
