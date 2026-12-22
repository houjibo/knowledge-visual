const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/high/function.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/high/function.html';

async function openFunctionConceptDetails(page) {
  const disclosure = page.locator('#function-concepts');
  if (await disclosure.count()) await disclosure.locator('summary').click();
}


test('组合式处理内点排除、边界重合及范围外排除', async ({page}) => {
  await page.goto(topic);
  await openFunctionConceptDetails(page);
  await page.locator('#real-domain-check').click();
  await expect(page.locator('#real-domain-feedback')).toContainText('先选择');
  await page.locator('input[name="real-domain-lower"][value="ge"]').check();
  await page.locator('#real-domain-check').click();
  await expect(page.locator('#real-domain-feedback')).toContainText('x=2 实际不可取');
  await expect(page.locator('#real-domain-axis-answer circle')).toHaveCount(3);
  await page.locator('#real-domain-exclude').check();
  await expect(page.locator('#real-domain-feedback')).toBeHidden();
  await expect(page.locator('#real-domain-results')).toBeHidden();
  await page.locator('#real-domain-check').click();
  await expect(page.locator('#real-domain-feedback')).toContainText('条件正确');
  await expect(page.locator('#real-domain-axis-description')).toContainText('x≥1 且 x≠2');
  await page.locator('#real-domain-b').selectOption('1');
  await page.locator('input[name="real-domain-lower"][value="gt"]').check();
  await page.locator('#real-domain-exclude').uncheck();
  await page.locator('#real-domain-check').click();
  await expect(page.locator('#real-domain-feedback')).toContainText('条件正确');
  await expect(page.locator('#real-domain-axis-description')).toContainText('x>1');
  await page.locator('input[name="real-domain-lower"][value="ge"]').check();
  await page.locator('#real-domain-exclude').check();
  await page.locator('#real-domain-check').click();
  await expect(page.locator('#real-domain-feedback')).toContainText('条件正确');
  await page.locator('#real-domain-b').selectOption('-1');
  await page.locator('#real-domain-exclude').uncheck();
  await page.locator('#real-domain-check').click();
  await expect(page.locator('#real-domain-feedback')).toContainText('被排除的 x=-1 原本已不满足');
});

test('根式与分式各自的边界约束和预测重置', async ({page}) => {
  await page.goto(topic);
  await openFunctionConceptDetails(page);
  await page.locator('#real-domain-family').selectOption('radical');
  await page.locator('#real-domain-a').selectOption('-2');
  await page.locator('input[name="real-domain-lower"][value="ge"]').check();
  await page.locator('#real-domain-check').click();
  await expect(page.locator('#real-domain-feedback')).toContainText('x≥-2');
  await page.locator('#real-domain-family').selectOption('reciprocal');
  await page.locator('#real-domain-b').selectOption('0');
  await page.locator('input[name="real-domain-lower"][value="all"]').check();
  await page.locator('#real-domain-exclude').check();
  await page.locator('#real-domain-check').click();
  await expect(page.locator('#real-domain-feedback')).toContainText('x≠0');
  await expect(page.locator('#real-domain-axis-description')).toContainText('x=0 不可取');
  await page.locator('#real-domain-b').selectOption('2');
  await expect(page.locator('#real-domain-feedback')).toBeHidden();
  await expect(page.locator('#real-domain-results')).toBeHidden();
});

test('同域同法则、同法则异域和同域异法则分别判定', async ({page}) => {
  await page.goto(topic);
  await openFunctionConceptDetails(page);
  await page.locator('#equal-function-check').click();
  await expect(page.locator('#equal-function-feedback')).toContainText('先判断');
  await page.locator('input[name="equal-function-answer"][value="yes"]').check();
  await page.locator('input[name="equal-function-reason"][value="same"]').check();
  await page.locator('#equal-function-check').click();
  await expect(page.locator('#equal-function-feedback')).toContainText('判断正确');
  await expect(page.locator('#equal-function-table')).toContainText('未定义');
  await page.locator('#equal-function-case').selectOption('hole');
  await expect(page.locator('#equal-function-feedback')).toBeHidden();
  await page.locator('#equal-function-check').click();
  await expect(page.locator('#equal-function-feedback')).toContainText('f(2) 未定义，而 g(2)=4');
  await page.locator('input[name="equal-function-answer"][value="no"]').check();
  await page.locator('input[name="equal-function-reason"][value="domain"]').check();
  await page.locator('#equal-function-check').click();
  await expect(page.locator('#equal-function-feedback')).toContainText('判断正确');
  await expect(page.locator('#equal-function-domains')).toContainText('g 的定义域：R');
  await page.locator('#equal-function-case').selectOption('rule');
  await page.locator('input[name="equal-function-reason"][value="rule"]').check();
  await page.locator('#equal-function-check').click();
  await expect(page.locator('#equal-function-feedback')).toContainText('对应法则不同');
  await page.locator('#equal-function-a').selectOption('-1');
  await expect(page.locator('#equal-function-feedback')).toBeHidden();
  await expect(page.locator('#equal-function-g')).toContainText('g(x)=x');
});

test('320px 键盘可核对定义域，无页面横向溢出', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto(topic);
  await openFunctionConceptDetails(page);
  await page.locator('input[name="real-domain-lower"][value="ge"]').focus();
  await page.keyboard.press('Space');
  await page.locator('#real-domain-exclude').focus();
  await page.keyboard.press('Space');
  await page.locator('#real-domain-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#real-domain-feedback')).toContainText('条件正确');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('文件直开与发布子路径均能加载模型并完成核对', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '公网由共用学习路径测试验证');
  const release = await startReleaseServer();
  try {
    for (const url of [
      pathToFileURL(resolve(__dirname, '../../math/high/function.html')).href,
      new URL('math/high/function.html', release.base).href
    ]) {
      await page.goto(url);
      await openFunctionConceptDetails(page);
      await page.locator('input[name="real-domain-lower"][value="ge"]').check();
      await page.locator('#real-domain-exclude').check();
      await page.locator('#real-domain-check').click();
      await expect(page.locator('#real-domain-feedback')).toContainText('条件正确');
      await page.locator('input[name="equal-function-answer"][value="yes"]').check();
      await page.locator('input[name="equal-function-reason"][value="same"]').check();
      await page.locator('#equal-function-check').click();
      await expect(page.locator('#equal-function-feedback')).toContainText('判断正确');
    }
  } finally { await release.close(); }
});
