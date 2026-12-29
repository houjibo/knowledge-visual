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
  await page.locator('#exp-power-details summary').click();
  await expect(page.locator('#exp-power-real-prompt')).toContainText('1<√2<2');
  expect(errors).toEqual([]);
}

async function answerRational(page, relation, product, quotient, power) {
  await page.locator('#exp-power-relation').selectOption(relation);
  await page.locator('#exp-power-product').fill(String(product));
  await page.locator('#exp-power-quotient').fill(String(quotient));
  await page.locator('#exp-power-power').fill(String(power));
  await page.locator('#exp-power-rational-check').click();
}

test('整数到有理数的正根构造、负指数和三条法则先答再解释', async ({page}) => {
  await openLab(page);
  await expect(page.locator('#exp-power-rational-evidence')).toBeHidden();
  await page.locator('#exp-power-rational-check').click();
  await expect(page.locator('#exp-power-rational-feedback')).toContainText('请先判断');
  await answerRational(page, 'greater', 0, -2, -1);
  await expect(page.locator('#exp-power-rational-feedback')).toContainText('请核对与 1 的关系');
  await expect(page.locator('#exp-power-rational-evidence')).toContainText('≈0.500000');
  await page.locator('#exp-power-relation').selectOption('less');
  await expect(page.locator('#exp-power-rational-feedback')).toBeHidden();
  await page.locator('#exp-power-rational-check').click();
  await expect(page.locator('#exp-power-rational-feedback')).toContainText('判断正确');
  await expect(page.locator('#exp-power-rational-feedback')).toContainText('负指数');
  await expect(page.locator('#exp-power-rational-evidence')).toContainText('小数仅作检查');
  await page.locator('#exp-power-base').selectOption('quarter');
  await expect(page.locator('#exp-power-rational-feedback')).toBeHidden();
  await expect(page.locator('#exp-power-relation')).toHaveValue('');
  await answerRational(page, 'greater', 0, -2, -1);
  await expect(page.locator('#exp-power-rational-feedback')).toContainText('判断正确');
  await expect(page.locator('#exp-power-rational-evidence')).toContainText('≈2.000000');
});

test('负分母规范化、缺项与无效分母有明确反馈', async ({page}) => {
  await openLab(page);
  await page.locator('#exp-power-m').fill('-1');
  await page.locator('#exp-power-n').fill('-2');
  await expect(page.locator('#exp-power-rational-prompt')).toContainText('-1/-2 同时变号为 1/2');
  await answerRational(page, 'greater', 2, 0, 1);
  await expect(page.locator('#exp-power-rational-feedback')).toContainText('判断正确');
  await expect(page.locator('#exp-power-rational-evidence')).toContainText('≈2.000000');
  await page.locator('#exp-power-n').fill('0');
  await page.locator('#exp-power-rational-check').click();
  await expect(page.locator('#exp-power-rational-feedback')).toContainText('分母须为');
  await expect(page.locator('#exp-power-rational-evidence')).toBeHidden();
  await page.locator('#exp-power-m').fill('');
  await page.locator('#exp-power-rational-check').click();
  await expect(page.locator('#exp-power-rational-feedback')).toContainText('请填写整数分子');
});

test('√2 四级平方界与正底数大于一时的幂值区间', async ({page}) => {
  await openLab(page);
  const proofs = ['1<2<4', '196<200<225', '19881<20000<20164', '1999396<2000000<2002225'];
  for (let level = 0; level < 4; level++) {
    await expect(page.locator('#exp-power-real-prompt')).toContainText(`第 ${level + 1}/4 级`);
    await expect(page.locator('#exp-power-real-prompt')).toContainText(proofs[level]);
    await page.locator('#exp-power-real-check').click();
    await expect(page.locator('#exp-power-real-feedback')).toContainText('请先判断');
    await page.locator('#exp-power-real-smaller').selectOption('upper');
    await page.locator('#exp-power-real-check').click();
    await expect(page.locator('#exp-power-real-feedback')).toContainText('请再核对大小方向');
    await page.locator('#exp-power-real-smaller').selectOption('lower');
    await page.locator('#exp-power-real-check').click();
    await expect(page.locator('#exp-power-real-feedback')).toContainText('判断正确');
    await expect(page.locator('#exp-power-real-feedback')).toContainText('并未证明极限存在');
    await expect(page.locator('#exp-power-real-evidence')).toContainText('区间宽约');
    if (level < 3) {
      await expect(page.locator('#exp-power-real-next')).toBeEnabled();
      await page.locator('#exp-power-real-next').click();
      await expect(page.locator('#exp-power-real-feedback')).toBeHidden();
    }
  }
  await expect(page.locator('#exp-power-real-next')).toBeDisabled();
});

test('底数小于一时端点幂值次序反转，换底重置精度', async ({page}) => {
  await openLab(page);
  await page.locator('#exp-power-base').selectOption('quarter');
  await expect(page.locator('#exp-power-real-prompt')).toContainText('(1/4)^1');
  await page.locator('#exp-power-real-smaller').selectOption('upper');
  await page.locator('#exp-power-real-check').click();
  await expect(page.locator('#exp-power-real-feedback')).toContainText('判断正确');
  await expect(page.locator('#exp-power-real-feedback')).toContainText('幂值越小');
  await page.locator('#exp-power-real-next').click();
  await expect(page.locator('#exp-power-real-prompt')).toContainText('第 2/4 级');
  await page.locator('#exp-power-base').selectOption('four');
  await expect(page.locator('#exp-power-real-prompt')).toContainText('第 1/4 级');
  await expect(page.locator('#exp-power-real-feedback')).toBeHidden();
  await expect(page.locator('#exp-power-real-smaller')).toHaveValue('');
});

test('320px 无横向溢出，按钮键盘提交可见反馈', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await openLab(page);
  await page.locator('#exp-power-rational-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#exp-power-rational-feedback')).toContainText('请先判断');
  await page.locator('#exp-power-real-smaller').selectOption('lower');
  await page.locator('#exp-power-real-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#exp-power-real-feedback')).toContainText('判断正确');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.evaluate(() => {
    const box = document.querySelector('#exp-power-extension').getBoundingClientRect();
    const fields = document.querySelectorAll('#exp-power-extension input, #exp-power-extension select, #exp-power-extension button');
    return [...fields].every(field => {
      const rect = field.getBoundingClientRect();
      return rect.left >= box.left - 1 && rect.right <= box.right + 1;
    });
  })).toBe(true);
});

test('静态文件直开和发布子路径能加载新模型', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '公网由交互情境测试验证');
  const release = await startReleaseServer();
  try {
    for (const url of [
      pathToFileURL(resolve(__dirname, '../../math/high/exponential-log.html')).href,
      new URL('math/high/exponential-log.html', release.base).href
    ]) {
      await openLab(page, url);
      await answerRational(page, 'less', 0, -2, -1);
      await expect(page.locator('#exp-power-rational-feedback')).toContainText('判断正确');
    }
  } finally { await release.close(); }
});
