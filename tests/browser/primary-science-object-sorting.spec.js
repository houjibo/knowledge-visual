const {test, expect} = require('@playwright/test');

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  const base = process.env.KV_PUBLISHED_BASE_URL;
  await page.goto(base ? new URL('science/materials.html', base).href : '/science/materials.html');
  await page.getByRole('button', {name: '分一分', exact: true}).press('Enter');
});

async function group(page, sample, value) {
  const option = page.getByRole('group', {name: sample, exact: true}).getByRole('radio', {name: value, exact: true});
  await option.press('Space');
  await expect(option).toBeChecked();
}

async function colour(page) {
  await page.getByRole('radio', {name: '按颜色'}).check();
  await group(page, '木片', '红色');
  await group(page, '纸片', '蓝色');
  await group(page, '布片', '红色');
  await group(page, '塑料片', '蓝色');
  await page.getByRole('button', {name: '核对分组'}).press('Enter');
}

async function shape(page) {
  await page.getByRole('radio', {name: '按形状'}).check();
  await group(page, '木片', '圆形');
  await group(page, '纸片', '圆形');
  await group(page, '布片', '正方形');
  await group(page, '塑料片', '正方形');
  await page.getByRole('button', {name: '核对分组'}).press('Enter');
}

test('自己选择标准，补上遗漏，纠正一件错分的样品', async ({page}) => {
  const feedback = page.locator('#sortFeedback');
  await expect(page.getByRole('button', {name: '核对分组'})).toBeDisabled();
  await page.getByRole('radio', {name: '按颜色'}).press('Space');
  await group(page, '木片', '蓝色');
  await page.getByRole('button', {name: '核对分组'}).click();
  await expect(feedback).toContainText('纸片');
  await expect(feedback).toContainText('没有分组');
  await group(page, '纸片', '蓝色');
  await group(page, '布片', '红色');
  await group(page, '塑料片', '蓝色');
  await page.getByRole('button', {name: '核对分组'}).click();
  await expect(feedback).toContainText(/木片.*蓝色.*红色/);
  await expect(page.locator('#sortRecords')).not.toContainText('红色组');
  await group(page, '木片', '红色');
  await page.getByRole('button', {name: '核对分组'}).click();
  await expect(page.locator('#sortRecords')).toContainText('红色组：木片、布片');
  await expect(page.locator('#sortRecords')).toContainText('蓝色组：纸片、塑料片');
  await expect(page.locator('#done-mark')).toHaveText('');
});

test('换一个标准时独立归组，两份记录可以比较也可单独重做', async ({page}) => {
  await shape(page);
  await expect(page.locator('#sortRecords')).toContainText('圆形组：木片、纸片');
  await page.getByRole('radio', {name: '按颜色'}).press('Space');
  await expect(page.getByRole('group', {name: '木片', exact: true}).getByRole('radio', {checked: true})).toHaveCount(0);
  await colour(page);
  await expect(page.locator('#sortComparison')).toContainText(/木片.*红色组.*圆形组/);
  await group(page, '木片', '蓝色');
  await expect(page.locator('#sortRecords')).not.toContainText('红色组');
  await expect(page.locator('#sortRecords')).toContainText('圆形组：木片、纸片');
  await expect(page.locator('#sortComparison')).toBeHidden();
  await page.getByRole('radio', {name: '按形状'}).press('Space');
  await expect(page.getByRole('group', {name: '木片', exact: true}).getByRole('radio', {name: '圆形'})).toBeChecked();
  await page.getByRole('button', {name: '重做这一种'}).click();
  await expect(page.locator('#sortRecords')).not.toContainText('圆形组');
  await expect(page.getByRole('group', {name: '木片', exact: true}).getByRole('radio', {checked: true})).toHaveCount(0);
  await page.getByRole('radio', {name: '按颜色'}).press('Space');
  await expect(page.getByRole('group', {name: '木片', exact: true}).getByRole('radio', {name: '蓝色'})).toBeChecked();
});

test('图示有可读的形色说明，返回活动保留答案，原有测验仍记录进度', async ({page}) => {
  await colour(page);
  await page.getByRole('button', {name: /探究/}).click();
  await page.getByRole('button', {name: /塑料/}).press('Enter');
  await expect(page.locator('#materialDetails')).toContainText('绝缘层');
  await page.getByRole('button', {name: '分一分', exact: true}).click();
  await expect(page.getByRole('img', {name: '红色，正面是圆形'})).toHaveCount(1);
  await expect(page.getByRole('img', {name: '蓝色，正面是正方形'})).toHaveCount(1);
  await expect(page.locator('#sortRecords')).toContainText('蓝色组：纸片、塑料片');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
  expect(await page.evaluate(() => PageProgress.isDone('materials'))).toBe(false);
  await page.getByRole('button', {name: /测验/}).click();
  await page.locator('#quizStart').click();
  for (const answer of [1, 1, 2, 0]) {
    await page.locator('#quizOpts button').nth(answer).click();
    await page.locator('#quizNext').click();
  }
  await page.locator('#quizNext').click();
  await expect(page.locator('#quizResult')).toContainText('4 / 5');
  await page.reload();
  await expect(page.locator('#done-mark')).toContainText('已完成');
});
