const path = require('node:path');
const {test, expect} = require('@playwright/test');

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  const publishedBase = process.env.KV_PUBLISHED_BASE_URL?.replace(/\/?$/, '/') || '';
  const topic = publishedBase
    ? new URL('science/materials.html', publishedBase).href
    : '/science/materials.html';
  await page.goto(topic);
  await page.evaluate(() => localStorage.removeItem('kv-science-progress'));
  await page.reload();
  await page.getByRole('button', {name: '观察空气', exact: true}).press('Enter');
});

async function choose(page, group, value) {
  const option = page.getByRole('group', {name: group}).getByRole('radio', {name: value, exact: true});
  await option.press('Space');
  await expect(option).toBeChecked();
}

test('先留初步记录，再对照安全观察卡订正三项描述', async ({page}, info) => {
  const reveal = page.getByRole('button', {name: '保存初步记录并查看观察卡'});
  const check = page.getByRole('button', {name: '核对我的描述'});
  const status = page.locator('#airStatus');
  await reveal.press('Enter');
  await expect(status).toContainText('先为颜色、气味和状态各选一项');
  await expect(page.locator('#airObservationCard')).toBeHidden();

  await choose(page, '颜色：空气看起来……', '蓝色');
  await choose(page, '气味：教师记录的普通清洁室内空气……', '有明显香味');
  await choose(page, '状态：空气属于……', '固体');
  await reveal.press('Enter');
  await expect(page.locator('#airFirstValues')).toContainText('颜色：蓝色');
  await expect(page.locator('#airObservationCard')).toBeVisible();
  await expect(page.locator('#airObservationCard')).toContainText('不要闻未知物');

  await check.press('Enter');
  await expect(status).toContainText('还有描述需要核对');
  await expect(page.locator('fieldset[aria-invalid="true"]')).toHaveCount(3);
  await expect(page.locator('#airFinalRecord')).toBeHidden();

  await choose(page, '颜色：空气看起来……', '无明显颜色');
  await choose(page, '气味：教师记录的普通清洁室内空气……', '没有明显气味');
  await choose(page, '状态：空气属于……', '气体');
  await check.press('Enter');
  await expect(status).toContainText('屏幕记录不等于亲自观察');
  await expect(page.locator('#airFinalRecord')).toBeVisible();
  await expect(page.locator('#airInitialResult')).toContainText('颜色：蓝色');
  await expect(page.locator('#airCurrentResult')).toContainText('颜色：无明显颜色');
  await expect(page.locator('#airFinalRecord')).toContainText('真实课堂观察及独立表达仍需另行核验');
  expect(await page.evaluate(() => PageProgress.isDone('materials'))).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));

  const width = info.project.name === 'mobile' ? 320 : 1280;
  if (process.env.KV_CAPTURE_PRIMARY_SCIENCE_AIR === '1') {
    await page.addStyleTag({content: '*, *::before, *::after { animation: none !important; transition: none !important; }'});
    await page.screenshot({
      path: path.join(process.cwd(), `docs/assessments/evidence/primary-science-air-observation-${width}.png`),
      fullPage: true
    });
  }
});

test('重置会清除本轮记录并要求重新完成三项', async ({page}) => {
  await choose(page, '颜色：空气看起来……', '无明显颜色');
  await choose(page, '气味：教师记录的普通清洁室内空气……', '没有明显气味');
  await choose(page, '状态：空气属于……', '气体');
  await page.getByRole('button', {name: '保存初步记录并查看观察卡'}).click();
  await page.getByRole('button', {name: '重新记录'}).click();
  await expect(page.locator('#airObservationCard')).toBeHidden();
  await expect(page.locator('#airFirstRecord')).toBeHidden();
  await expect(page.locator('#airFinalRecord')).toBeHidden();
  await page.getByRole('button', {name: '保存初步记录并查看观察卡'}).click();
  await expect(page.locator('#airStatus')).toContainText('先为颜色、气味和状态各选一项');
});
