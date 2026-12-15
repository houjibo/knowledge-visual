const {test, expect} = require('@playwright/test');
const path = require('node:path');
const topic = 'computer/primary/encoding-rules.html';
const key = 'kv-computer-primary-progress';
function url(file) {
  return process.env.KV_PUBLISHED_BASE_URL
    ? new URL(file, process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href : '/' + file;
}
async function fillCodes(page, scheme = 'letters', digits = ['1','2','3','3','1','2']) {
  await page.locator('#scheme').selectOption(scheme);
  for (let i = 0; i < digits.length; i++) await page.locator('#suffix-' + i).selectOption(digits[i]);
}
async function checkCodes(page) {
  await page.getByRole('button', {name: '检查编码'}).press('Enter');
}
test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  await page.goto(url(topic));
});

test('编码与解码通过后记录进度，目录显示完成', async ({page}, info) => {
  await checkCodes(page);
  await expect(page.locator('#encode-feedback')).toContainText('请先选择组码');
  await fillCodes(page);
  await checkCodes(page);
  await expect(page.locator('#encode-feedback')).toContainText('A1、A2、A3、B3、B1、B2');
  await expect(page.locator('#decode-prompt')).toContainText('B1');
  await page.getByRole('button', {name: '检查解码'}).press('Enter');
  await expect(page.locator('#decode-feedback')).toContainText('先选择');
  await page.locator('#decoded-book').selectOption('昆虫观察站');
  await page.getByRole('button', {name: '检查解码'}).press('Enter');
  await expect(page.locator('#decode-feedback')).toContainText('再看一看');
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
  await page.locator('#decoded-book').selectOption('火山的秘密');
  await page.getByRole('button', {name: '检查解码'}).press('Enter');
  await expect(page.locator('#decode-feedback')).toContainText('B1 对应《火山的秘密》');
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key)).toEqual({'encoding-rules': true});
  if (process.env.KV_CAPTURE_ENCODING === '1') {
    const width = info.project.name === 'mobile' ? 320 : 1280;
    await page.locator('main').screenshot({path: path.join(process.cwd(), 'docs/assessments/evidence/encoding-rules-' + width + '.png')});
  }
  await page.getByRole('link', {name: '返回小学计算机'}).press('Enter');
  await expect(page.locator('[data-topic-slug="encoding-rules"] [data-completion]')).toContainText('已完成');
});

test('重复序号可订正，改动方案或序号清除旧解码', async ({page}) => {
  await fillCodes(page, 'numbers', ['1','1','3','3','1','2']);
  await checkCodes(page);
  await expect(page.locator('#encode-feedback')).toContainText('故事书有重复');
  await expect(page.locator('#decode-section')).toBeHidden();
  await page.locator('#suffix-1').selectOption('2');
  await checkCodes(page);
  await expect(page.locator('#decode-prompt')).toContainText('21');
  await page.locator('#decoded-book').selectOption('火山的秘密');
  await page.locator('#scheme').selectOption('letters');
  await expect(page.locator('#decode-section')).toBeHidden();
  await expect(page.locator('#encode-feedback')).toBeEmpty();
  await checkCodes(page);
  await expect(page.locator('#decoded-book')).toHaveValue('');
  await page.locator('#suffix-0').selectOption('2');
  await expect(page.locator('#decode-section')).toBeHidden();
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
});

test('键盘和窄屏可用，存储失败时仍能完成练习', async ({page}, info) => {
  await page.evaluate(() => { Storage.prototype.setItem = function () { throw new Error('blocked'); }; });
  await fillCodes(page, 'numbers');
  await checkCodes(page);
  await page.locator('#decoded-book').selectOption('火山的秘密');
  await page.getByRole('button', {name: '检查解码'}).press('Enter');
  await expect(page.locator('#progress')).toContainText('无法保存');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
});
