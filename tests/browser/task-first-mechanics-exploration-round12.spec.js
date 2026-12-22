const {test, expect} = require('@playwright/test');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

const lesson = '/physics/uni/mechanics.html';

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
});

test('首屏呈现运动反向挑战并按需展开解释和补充实验', async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.goto(lesson);
  await expect(page.locator('#kin-reversal-mission')).toBeVisible();
  await expect(page.locator('#kin-explanation')).not.toHaveAttribute('open', '');
  for (const id of ['mechanics-contact', 'mechanics-potential', 'mechanics-pulley', 'mechanics-drag', 'mechanics-work']) {
    await expect(page.locator('#' + id)).not.toHaveAttribute('open', '');
  }
  const mission = await page.locator('#kin-reversal-mission').boundingBox();
  expect(mission.y + mission.height).toBeLessThan(760);
  expect(await page.evaluate(() => document.body.innerText.length)).toBeLessThan(1200);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await expect(page.locator('#kinmission-feedback')).toBeEmpty();
});

test('调参找到反向时刻后反馈模型转向时间且不写课程进度', async ({page}) => {
  await page.goto(lesson);
  const feedback = page.locator('#kinmission-feedback');
  await page.locator('#kinmission-check').click();
  await expect(feedback).toContainText('试试匀加速');

  await page.locator('[data-type="accel"]').click();
  const acceleration = page.locator('#aSlider');
  await acceleration.press('Home');
  for (let i = 0; i < 10; i++) await acceleration.press('ArrowRight');
  const time = page.locator('#kinTime');
  for (let i = 0; i < 80; i++) await time.press('ArrowRight');
  await page.locator('#kinmission-check').press('Enter');
  await expect(feedback).toContainText('观察到了反向');
  await expect(feedback).toContainText('3.00 s');
  expect(await page.evaluate(() => localStorage.getItem('kv-physics-uni-progress'))).toBeNull();
});

test('任务直达进入可操作区域并自动展开旧片段目标', async ({page}) => {
  await page.goto('/');
  await page.getByRole('searchbox', {name: '关键词'}).fill('反向侦探');
  const task = page.locator('#site-results a[href="physics/uni/mechanics.html#kin-reversal-mission"]');
  await expect(task).toBeVisible();
  await task.click();
  await expect(page).toHaveURL(/physics\/uni\/mechanics\.html#kin-reversal-mission$/);
  await expect(page.locator('#kin-reversal-mission')).toBeInViewport();
  await expect(page.locator('#kinmission-feedback')).toBeEmpty();

  await page.goto(lesson + '#pulleyActivity');
  await expect(page.locator('#mechanics-pulley')).toHaveAttribute('open', '');
  await expect(page.locator('#pulleyActivity')).toBeInViewport();
  await expect(page.locator('#pulleyShift')).toBeEnabled();
  expect(await page.evaluate(() => localStorage.getItem('kv-physics-uni-progress'))).toBeNull();
});

test('键盘可以展开物理说明并保留答案和各模式切换', async ({page}) => {
  await page.goto(lesson);
  const explanation = page.locator('#kin-explanation');
  const summary = explanation.locator('summary');
  await summary.focus();
  await page.keyboard.press('Space');
  await expect(explanation).toHaveAttribute('open', '');
  await expect(page.locator('#kinEq')).toContainText('x =');
  for (const mode of ['newton', 'momentum', 'center-of-mass', 'energy', 'quiz', 'kinematics']) {
    const tab = page.locator('.tab[data-mode="' + mode + '"]');
    await tab.press('Enter');
    await expect(tab).toHaveAttribute('aria-pressed', 'true');
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('锚点变化会打开接触力或势能图的折叠区', async ({page}) => {
  await page.goto(lesson);
  await page.evaluate(() => { location.hash = 'potential-title'; });
  await expect(page.locator('#mechanics-potential')).toHaveAttribute('open', '');
  await expect(page.locator('#potential-title')).toBeInViewport();
  await page.evaluate(() => { location.hash = 'contact-title'; });
  await expect(page.locator('#mechanics-contact')).toHaveAttribute('open', '');
  await expect(page.locator('#contact-title')).toBeInViewport();
});

test('文件直开可见挑战和旧实验片段', async ({page}) => {
  const file = pathToFileURL(path.resolve(__dirname, '../../physics/uni/mechanics.html')).href;
  await page.goto(file + '#pulleyActivity');
  await expect(page.locator('#kin-reversal-mission')).toBeVisible();
  await expect(page.locator('#mechanics-pulley')).toHaveAttribute('open', '');
  await expect(page.locator('#pulleyActivity')).toBeInViewport();
  await page.goto(file);
  await expect(page.locator('#kin-reversal-mission')).toBeVisible();
  await expect(page.locator('#mechanics-pulley')).not.toHaveAttribute('open', '');
});

test('脚本关闭时保留挑战题意和补充实验的原生展开入口', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled: false});
  const page = await context.newPage();
  await page.goto(lesson);
  await expect(page.locator('#kin-reversal-mission')).toBeVisible();
  await expect(page.locator('#kinmission-check')).toBeDisabled();
  await expect(page.locator('#mechanics-contact')).toHaveAttribute('open', '');
  await expect(page.locator('#mechanics-pulley')).toHaveAttribute('open', '');
  await expect(page.locator('#pulleyActivity')).toBeVisible();
  await context.close();
});
