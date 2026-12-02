const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/high/exponential-log.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/high/exponential-log.html';

const cases = {
  ideal: {kind: 'exponential', initial: '80', change: '1.5', domain: 'real', reason: 'ratio', prediction: '97.98'},
  rounds: {kind: 'exponential', initial: '160', change: '0.5', domain: 'integer', reason: 'ratio', prediction: '10'},
  additive: {kind: 'linear', initial: '60', change: '30', domain: 'integer', reason: 'difference', prediction: '180'}
};

async function openLab(page, url = topic) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await expect(page.locator('#rate-data tr')).toHaveCount(4);
  await expect(page.locator('#rate-data')).toContainText('270');
  await expect(page.locator('#rate-feedback')).toBeHidden();
  expect(errors).toEqual([]);
}

async function answer(page, values) {
  for (const [name, value] of Object.entries(values)) {
    const field = page.locator(`#rate-${name}`);
    if (['kind', 'domain', 'reason'].includes(name)) await field.selectOption(value);
    else await field.fill(value);
  }
  await page.locator('#rate-check').click();
}

test('三份数据先辨认倍率或差额，再建立模型并预测', async ({page}) => {
  await openLab(page);
  for (const id of ['ideal', 'rounds', 'additive']) {
    await page.locator('#rate-scenario').selectOption(id);
    await expect(page.locator('#rate-kind')).toHaveValue('');
    await expect(page.locator('#rate-feedback')).toBeHidden();
    await answer(page, cases[id]);
    await expect(page.locator('#rate-feedback')).toHaveClass(/correct/);
    await expect(page.locator('#rate-feedback')).toContainText('模型与预测正确');
  }
  await expect(page.locator('#rate-feedback')).toContainText('比值依次为');
  await page.getByRole('button', {name: '函数图像'}).click();
  await expect(page.locator('#self-plot-count')).toHaveText('尚未描点');
});

test('错误模型、时间域、预测与缺项分别反馈', async ({page}) => {
  await openLab(page);
  await page.locator('#rate-check').click();
  await expect(page.locator('#rate-feedback')).toHaveClass(/incomplete/);
  await answer(page, {...cases.ideal, domain: 'integer', prediction: '120'});
  await expect(page.locator('#rate-feedback')).toHaveClass(/wrong/);
  await expect(page.locator('#rate-feedback')).toContainText('时间取值');
  await expect(page.locator('#rate-feedback')).toContainText('表外预测');
  await expect(page.locator('#rate-feedback')).toContainText('额外假设');
  await page.locator('#rate-scenario').selectOption('additive');
  await expect(page.locator('#rate-initial')).toHaveValue('');
  await answer(page, {...cases.additive, kind: 'exponential', change: '1.5', reason: 'ratio'});
  await expect(page.locator('#rate-feedback')).toHaveClass(/wrong/);
  await expect(page.locator('#rate-feedback')).toContainText('比值依次为');
  await page.locator('#rate-scenario').selectOption('rounds');
  await answer(page, {...cases.rounds, domain: 'real'});
  await expect(page.locator('#rate-feedback')).toContainText('半轮没有实际结算值');
});

test('320px 键盘操作、表格和反馈不溢出', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await openLab(page);
  await page.locator('#rate-scenario').selectOption('ideal');
  for (const [name, value] of Object.entries(cases.ideal)) {
    const field = page.locator(`#rate-${name}`);
    if (['kind', 'domain', 'reason'].includes(name)) await field.selectOption(value);
    else await field.fill(value);
  }
  await page.locator('#rate-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#rate-feedback')).toHaveClass(/correct/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.evaluate(() => {
    const box = document.querySelector('#exponential-rate-lab').getBoundingClientRect();
    return [...document.querySelectorAll('#exponential-rate-lab input, #exponential-rate-lab select, #exponential-rate-lab button, #exponential-rate-lab table')]
      .every(element => { const rect = element.getBoundingClientRect(); return rect.left >= box.left - 1 && rect.right <= box.right + 1; });
  })).toBe(true);
});

test('文件直开和发布子路径均可建模', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '公网由交互情境测试验证');
  const release = await startReleaseServer();
  try {
    for (const url of [
      pathToFileURL(resolve(__dirname, '../../math/high/exponential-log.html')).href,
      new URL('math/high/exponential-log.html', release.base).href
    ]) {
      await openLab(page, url);
      await answer(page, cases.ideal);
      await expect(page.locator('#rate-feedback')).toHaveClass(/correct/);
    }
  } finally { await release.close(); }
});
