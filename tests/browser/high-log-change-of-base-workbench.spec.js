const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/high/exponential-log.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/high/exponential-log.html';

async function openLab(page, url = topic) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await page.locator('#log-change-details summary').click();
  await expect(page.locator('#log-change-prompt')).toContainText('log_4(8)');
  expect(errors).toEqual([]);
}

async function predict(page, reference, sign, numerator, denominator) {
  await page.locator('#log-change-reference').selectOption(reference);
  await page.locator('#log-change-sign').selectOption(sign);
  await page.locator('#log-change-numerator').selectOption(numerator);
  await page.locator('#log-change-denominator').selectOption(denominator);
  await page.locator('#log-change-check').click();
}

test('正底数换到 ln 和 lg，先选分子分母再看精确推导', async ({page}) => {
  await openLab(page);
  await expect(page.locator('#log-change-evidence')).toBeHidden();
  await page.locator('#log-change-check').click();
  await expect(page.locator('#log-change-feedback')).toContainText('请先选 ln 或 lg');
  await predict(page, 'ln', 'positive', 'base', 'argument');
  await expect(page.locator('#log-change-feedback')).toContainText('请核对换底分子、换底分母');
  await expect(page.locator('#log-change-evidence')).toContainText('精确换底式');
  await page.locator('#log-change-numerator').selectOption('argument');
  await expect(page.locator('#log-change-feedback')).toBeHidden();
  await page.locator('#log-change-denominator').selectOption('base');
  await page.locator('#log-change-check').click();
  await expect(page.locator('#log-change-feedback')).toContainText('判断正确');
  await expect(page.locator('#log-change-feedback')).toContainText('a^x=N');
  await expect(page.locator('#log-change-evidence')).toContainText('≈ 1.500000');
  await expect(page.locator('#log-change-evidence')).toContainText('小数仅用于核对');
  await page.locator('#log-change-reference').selectOption('lg');
  await expect(page.locator('#log-change-feedback')).toBeHidden();
  await expect(page.locator('#log-change-numerator option[value="argument"]')).toHaveText('lg(8)');
  await page.locator('#log-change-check').click();
  await expect(page.locator('#log-change-feedback')).toContainText('判断正确');
});

test('小于一底数方向反转，N=1 的零值说明与参数重置', async ({page}) => {
  await openLab(page);
  await page.locator('#log-change-base').fill('0.5');
  await page.locator('#log-change-argument').fill('8');
  await predict(page, 'lg', 'negative', 'argument', 'base');
  await expect(page.locator('#log-change-feedback')).toContainText('判断正确');
  await expect(page.locator('#log-change-feedback')).toContainText('指数函数递减');
  await expect(page.locator('#log-change-evidence')).toContainText('≈ -3.000000');
  await page.locator('#log-change-base').fill('10');
  await page.locator('#log-change-argument').fill('1');
  await expect(page.locator('#log-change-feedback')).toBeHidden();
  await expect(page.locator('#log-change-reference')).toHaveValue('');
  await predict(page, 'ln', 'zero', 'argument', 'base');
  await expect(page.locator('#log-change-feedback')).toContainText('a⁰=1');
  await expect(page.locator('#log-change-evidence')).toContainText('≈ 0.000000');
});

test('无效底数、非正真数和缺项不显示旧结果', async ({page}) => {
  await openLab(page);
  await predict(page, 'ln', 'positive', 'argument', 'base');
  await page.locator('#log-change-base').fill('0');
  await page.locator('#log-change-check').click();
  await expect(page.locator('#log-change-feedback')).toContainText('底数 a 必须是有限的正数');
  await expect(page.locator('#log-change-evidence')).toBeHidden();
  await page.locator('#log-change-base').fill('1');
  await page.locator('#log-change-check').click();
  await expect(page.locator('#log-change-feedback')).toContainText('底数 a 不能等于 1');
  await page.locator('#log-change-base').fill('4');
  await page.locator('#log-change-argument').fill('-2');
  await page.locator('#log-change-check').click();
  await expect(page.locator('#log-change-feedback')).toContainText('真数 N 必须是有限的正数');
  await page.locator('#log-change-argument').fill('');
  await page.locator('#log-change-check').click();
  await expect(page.locator('#log-change-feedback')).toContainText('请填写底数 a 和真数 N');
});

test('静态对数法则显示合法条件且旧图像和反函数页签仍可用', async ({page}) => {
  await openLab(page);
  await page.locator('#exp-rules-details summary').click();
  await page.locator('#special-log-details summary').click();
  await expect(page.locator('.rules-grid')).toContainText('logₐ(MN) = logₐ M + logₐ N');
  await expect(page.locator('.rules-grid')).toContainText('M、N>0');
  await expect(page.locator('#concept .info-box .property-list')).toContainText('logₐ(1) = 0（a>0 且 a≠1）');
  await page.getByRole('tab', {name: '函数图像'}).click();
  await expect(page.locator('#logBaseStatus')).toContainText('a=2.0');
  await page.getByRole('tab', {name: '反函数', exact: true}).click();
  await expect(page.locator('#inverse')).toBeVisible();
});

test('320px 无横向溢出，键盘可提交并读取反馈', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await openLab(page);
  await page.locator('#log-change-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#log-change-feedback')).toContainText('请先选 ln 或 lg');
  await page.locator('#log-change-reference').selectOption('lg');
  await page.locator('#log-change-sign').selectOption('positive');
  await page.locator('#log-change-numerator').selectOption('argument');
  await page.locator('#log-change-denominator').selectOption('base');
  await page.locator('#log-change-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#log-change-feedback')).toContainText('判断正确');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.evaluate(() => {
    const box = document.querySelector('#log-change-base-lab').getBoundingClientRect();
    return [...document.querySelectorAll('#log-change-base-lab input, #log-change-base-lab select, #log-change-base-lab button')]
      .every(field => {
        const rect = field.getBoundingClientRect();
        return rect.left >= box.left - 1 && rect.right <= box.right + 1;
      });
  })).toBe(true);
});

test('文件直开与发布子路径加载换底模型', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '公网由交互情境测试验证');
  const release = await startReleaseServer();
  try {
    for (const url of [
      pathToFileURL(resolve(__dirname, '../../math/high/exponential-log.html')).href,
      new URL('math/high/exponential-log.html', release.base).href
    ]) {
      await openLab(page, url);
      await predict(page, 'ln', 'positive', 'argument', 'base');
      await expect(page.locator('#log-change-feedback')).toContainText('判断正确');
    }
  } finally { await release.close(); }
});
