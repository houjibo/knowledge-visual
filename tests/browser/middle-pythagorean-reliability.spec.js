const {test, expect} = require('@playwright/test');

const pagePath = '/math/middle/pythagorean-theorem.html';

async function openPage(page) {
  await page.goto(pagePath);
  await expect(page.locator('.tab.active')).toHaveAttribute('data-panel', 'proof');
}

test('初始加载和显示提示不记录完成', async ({page}) => {
  await openPage(page);
  expect(await page.evaluate(() => PageProgress.isDone('pythagorean-theorem'))).toBe(false);
  expect(await page.evaluate(() => localStorage.getItem('kv-math-progress-v2'))).toBeNull();
  await page.locator('.tab[data-panel="apply"]').click();
  await expect(page.locator('#appAnswerInput')).toBeVisible();
  await page.locator('#appHintToggle summary').click();
  expect(await page.evaluate(() => PageProgress.isDone('pythagorean-theorem'))).toBe(false);
  expect(await page.evaluate(() => localStorage.getItem('kv-math-progress-v2'))).toBeNull();
});

test('应用题必须先作答，错答可订正，提示不会直接揭晓答案', async ({page}) => {
  await openPage(page);
  await page.locator('.tab[data-panel="apply"]').click();
  await page.locator('#appAnswerInput').fill('3');
  await page.locator('#appCheck').click();
  await expect(page.locator('#appFeedback')).toContainText('再试');
  expect(await page.evaluate(() => PageProgress.isDone('pythagorean-theorem'))).toBe(false);
  await page.locator('#appHintToggle summary').click();
  await expect(page.locator('#appHint')).toBeVisible();
  await expect(page.locator('#appHint')).not.toContainText('= 4 米');
  await page.locator('#appAnswerInput').fill('4');
  await page.locator('#appCheck').click();
  await expect(page.locator('#appFeedback')).toContainText('答对了');
  await expect(page.locator('#appExplanation')).toBeVisible();
  expect(await page.evaluate(() => PageProgress.isDone('pythagorean-theorem'))).toBe(false);
  await page.locator('#appNext').click();
  await expect(page.locator('#appAnswerInput')).toHaveValue('');
  await expect(page.locator('#appFeedback')).toBeEmpty();
});

test('存储被拒时明确提示未保存', async ({page}) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'kv-math-progress-v2') throw new DOMException('blocked', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await openPage(page);
  await page.locator('.tab[data-panel="explore"]').click();
  await page.locator('#sliderA').focus();
  await page.keyboard.press('ArrowRight');
  await page.locator('#invA').fill('3');
  await page.locator('#invB').fill('4');
  await page.locator('#invC').fill('5');
  await page.locator('#checkInverse').click();
  await page.locator('.tab[data-panel="apply"]').click();
  await page.locator('#appAnswerInput').fill('4');
  await page.locator('#appCheck').click();
  await expect(page.locator('#math-progress-save-notice')).toContainText('暂未保存');
  await expect(page.locator('#math-progress-save-notice')).not.toContainText('已保存');
});

test('五个生活情境按显示精度接受正确答案', async ({page}) => {
  await openPage(page);
  await page.locator('.tab[data-panel="apply"]').click();
  for (const answer of ['4', '26.9', '10', '13', '42.4']) {
    await page.locator('#appAnswerInput').fill(answer);
    await page.locator('#appCheck').click();
    await expect(page.locator('#appFeedback')).toContainText('答对了');
    await page.locator('#appNext').click();
  }
  expect(await page.evaluate(() => PageProgress.isDone('pythagorean-theorem'))).toBe(false);
});

test('只有三类主动任务完成后才保存，并在刷新后保留', async ({page}) => {
  await openPage(page);
  expect(await page.evaluate(() => localStorage.getItem('kv-math-progress-v2'))).toBeNull();

  await page.locator('.tab[data-panel="explore"]').click();
  await page.locator('#sliderA').focus();
  await page.keyboard.press('ArrowRight');
  expect(await page.evaluate(() => PageProgress.isDone('pythagorean-theorem'))).toBe(false);

  await page.locator('#invA').fill('3');
  await page.locator('#invB').fill('4');
  await page.locator('#invC').fill('5');
  await page.locator('#checkInverse').click();
  await expect(page.locator('#invResult')).toContainText('是直角三角形');
  expect(await page.evaluate(() => PageProgress.isDone('pythagorean-theorem'))).toBe(false);

  await page.locator('.tab[data-panel="apply"]').click();
  await page.locator('#appAnswerInput').fill('4');
  await page.locator('#appCheck').click();
  expect(await page.evaluate(() => PageProgress.isDone('pythagorean-theorem'))).toBe(true);
  expect(JSON.parse(await page.evaluate(() => localStorage.getItem('kv-math-progress-v2')))['middle:pythagorean-theorem']).toBeTruthy();
  await page.reload();
  expect(await page.evaluate(() => PageProgress.isDone('pythagorean-theorem'))).toBe(true);
});

test('空值、三角形无效输入和重复操作不虚增进度', async ({page}) => {
  await openPage(page);
  await page.locator('.tab[data-panel="explore"]').click();
  await page.locator('#invA').fill('1');
  await page.locator('#invB').fill('2');
  await page.locator('#invC').fill('8');
  await page.locator('#checkInverse').click();
  await expect(page.locator('#invResult')).toContainText('不能组成三角形');
  expect(await page.evaluate(() => PageProgress.isDone('pythagorean-theorem'))).toBe(false);

  await page.locator('#invA').fill('3');
  await page.locator('#invB').fill('4');
  await page.locator('#invC').fill('5');
  await page.locator('#checkInverse').click();
  await page.locator('#checkInverse').click();
  await page.locator('.tab[data-panel="apply"]').click();
  await page.locator('#calcV1').fill('3');
  await page.locator('#calcV2').fill('4');
  await page.locator('#doCalc').click();
  expect(await page.evaluate(() => PageProgress.isDone('pythagorean-theorem'))).toBe(false);
  await page.locator('.tab[data-panel="explore"]').click();
  await page.locator('#sliderB').focus();
  await page.keyboard.press('ArrowRight');
  expect(await page.evaluate(() => PageProgress.isDone('pythagorean-theorem'))).toBe(true);
});

test('标签可键盘切换，移动窄屏无横向溢出', async ({page}) => {
  await page.setViewportSize({width: 320, height: 700});
  await openPage(page);
  expect(await page.evaluate(() => {
    const nav = document.querySelector('.kv-nav').getBoundingClientRect();
    const title = document.querySelector('.header h1').getBoundingClientRect();
    return nav.bottom <= title.top;
  })).toBe(true);
  await page.locator('.tab[data-panel="proof"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.tab[data-panel="explore"]')).toBeFocused();
  await expect(page.locator('.tab[data-panel="explore"]')).toHaveAttribute('aria-selected', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('.tab[data-panel="apply"]').click();
  expect(await page.locator('#appAnswerInput').evaluate(el => Math.max(el.scrollWidth, el.getBoundingClientRect().width))).toBeLessThanOrEqual(288);
});

test('直接打开本地文件可以切换面板并作答', async ({page}) => {
  const path = require('node:path');
  const {pathToFileURL} = require('node:url');
  await page.goto(pathToFileURL(path.resolve('math/middle/pythagorean-theorem.html')).href);
  await expect(page.locator('.tab.active')).toHaveAttribute('data-panel', 'proof');
  await page.locator('.tab[data-panel="apply"]').click();
  await page.locator('#appAnswerInput').fill('4');
  await page.locator('#appCheck').click();
  await expect(page.locator('#appFeedback')).toContainText('答对了');
});
