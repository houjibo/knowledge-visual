const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/high/function.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/high/function.html';

async function openLab(page, url = topic) {
  await page.goto(url);
  await page.getByRole('button', {name: '性质判定'}).click();
}
async function predict(page, symmetric, parity, reason) {
  await page.locator('#parity-domain-symmetric').selectOption(symmetric);
  await page.locator('#parity-domain-answer').selectOption(parity);
  await page.locator('#parity-domain-reason').selectOption(reason);
  await page.locator('#parity-domain-check').click();
}

test('同域平方：镜像值相等；左右范围改变后代数偶式不再是偶函数', async ({page}) => {
  await openLab(page);
  await expect(page.locator('#parity-domain-label')).toContainText('D=[−2,2]');
  await expect(page.locator('#parity-domain-probe-output')).toContainText('f(1)=1，f(−1)=1');
  await page.locator('#parity-domain-probe').focus();
  await page.keyboard.press('End');
  await expect(page.locator('#parity-domain-probe-output')).toContainText('这一对都不在定义域中，不能作为定义域不对称的证据');
  await page.keyboard.press('Home');
  await predict(page, 'yes', 'even', 'even');
  await expect(page.locator('#parity-domain-feedback')).toContainText('判断正确');
  await expect(page.locator('#parity-domain-feedback')).toContainText('关于 y 轴对称');
  await page.locator('#parity-domain-left').selectOption('1');
  await expect(page.locator('#parity-domain-feedback')).toBeHidden();
  await expect(page.locator('#parity-domain-symmetric')).toHaveValue('');
  await page.locator('#parity-domain-probe').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#parity-domain-probe-output')).toContainText('f(2)=4，f(−2)未定义');
  await expect(page.locator('#parity-domain-svg [data-probe-side="positive"]')).toHaveCount(1);
  await expect(page.locator('#parity-domain-svg [data-probe-side="negative"]')).toHaveCount(0);
  await predict(page, 'yes', 'even', 'even');
  await expect(page.locator('#parity-domain-feedback')).toContainText('请核对定义域是否对称');
  await expect(page.locator('#parity-domain-feedback')).toContainText('2 有定义，-2 无定义');
  await predict(page, 'no', 'neither', 'domain');
  await expect(page.locator('#parity-domain-feedback')).toContainText('判断正确');
});

test('删去 0 仍对称，三次式保持奇函数', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await openLab(page);
  await page.locator('#parity-domain-family').selectOption('cube');
  await page.locator('#parity-domain-hole').selectOption('zero');
  await expect(page.locator('#parity-domain-label')).toContainText('D=[−2,2]∖{0}');
  await expect(page.locator('#parity-domain-svg [data-domain-segment]')).toHaveCount(2);
  await expect(page.locator('#parity-domain-svg [data-domain-endpoint="0"][data-closed="false"]')).toHaveCount(1);
  await page.locator('#parity-domain-symmetric').selectOption('yes');
  await page.locator('#parity-domain-answer').selectOption('odd');
  await page.locator('#parity-domain-reason').selectOption('odd');
  await page.locator('#parity-domain-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#parity-domain-feedback')).toContainText('判断正确');
  await expect(page.locator('#parity-domain-feedback')).toContainText('关于原点中心对称');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('只删去 1 打破平方函数的定义域镜像', async ({page}) => {
  await openLab(page);
  await page.locator('#parity-domain-hole').selectOption('one');
  await expect(page.locator('#parity-domain-label')).toContainText('∖{1}');
  await expect(page.locator('#parity-domain-svg [data-domain-endpoint="1"][data-closed="false"]')).toHaveCount(1);
  await expect(page.locator('#parity-domain-probe-output')).toContainText('f(1)未定义，f(−1)=1');
  await predict(page, 'no', 'neither', 'domain');
  await expect(page.locator('#parity-domain-feedback')).toContainText('-1 有定义，1 无定义');
});

test('对称域上的混合式用一对函数值排除奇和偶', async ({page}) => {
  await openLab(page);
  await page.locator('#parity-domain-family').selectOption('mixed');
  await expect(page.locator('#parity-domain-probe-output')).toContainText('f(1)=2，f(−1)=0');
  await predict(page, 'yes', 'neither', 'values');
  await expect(page.locator('#parity-domain-feedback')).toContainText('判断正确');
  await expect(page.locator('#parity-domain-feedback')).toContainText('既不相等也不互为相反数');
});

test('文件直开与发布子路径保持奇偶性实验可用', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '公网由情境测试验证');
  const release = await startReleaseServer();
  try {
    for (const url of [
      pathToFileURL(resolve(__dirname, '../../math/high/function.html')).href,
      new URL('math/high/function.html', release.base).href
    ]) {
      await openLab(page, url);
      await predict(page, 'yes', 'even', 'even');
      await expect(page.locator('#parity-domain-feedback')).toContainText('判断正确');
    }
  } finally { await release.close(); }
});
