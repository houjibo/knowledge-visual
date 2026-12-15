const {test, expect} = require('@playwright/test');
const path = require('node:path');
const topic = 'chemistry/uni/kinetics.html';
const url = process.env.KV_PUBLISHED_BASE_URL
  ? new URL(topic, process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href : '/' + topic;
test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width:320,height:760});
  await page.goto(url);
});

test('按能量与取向判断碰撞，修改阈值清除旧答案', async ({page}, info) => {
  const chart = page.locator('#collision-chart'), form = page.locator('#collision-form');
  await expect(chart).toBeVisible();
  await expect(chart.locator('.collision-row')).toHaveCount(7);
  await form.locator('[value="F"]').check();
  await form.locator('[value="orientation"]').check();
  await form.getByRole('button',{name:'检查碰撞判断'}).press('Enter');
  await expect(page.locator('#collision-feedback')).toContainText('还需检查取向');
  await form.locator('[value="F"]').uncheck();
  for (const id of ['D','E','G']) await form.locator('[value="'+id+'"]').check();
  await form.getByRole('button',{name:'检查碰撞判断'}).press('Enter');
  await expect(page.locator('#collision-feedback')).toContainText('3 次');
  if (process.env.KV_CAPTURE_COLLISION === '1') {
    const width = info.project.name === 'mobile' ? 320 : 1280;
    await page.locator('.stage').screenshot({path:path.join(process.cwd(),'docs/assessments/evidence/collision-'+width+'.png')});
  }
  await page.locator('#collision-threshold').selectOption('80');
  await expect(page.locator('#collision-feedback')).toBeEmpty();
  await expect(form.locator('[value="D"]')).not.toBeChecked();
  await expect(chart).toHaveAttribute('aria-label',/阈值 80/);
  await form.locator('[value="G"]').check();
  await form.locator('[value="orientation"]').check();
  await form.getByRole('button',{name:'检查碰撞判断'}).press('Enter');
  await expect(page.locator('#collision-feedback')).toContainText('1 次');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
});

test('切换页签隐藏碰撞图并保留其他练习', async ({page}) => {
  await page.getByRole('button',{name:/催化机理/}).press('Enter');
  await expect(page.locator('#collision-chart')).toBeHidden();
  await expect(page.locator('#cat-readings')).toContainText('催化正向 50');
  await page.getByRole('button',{name:/碰撞理论/}).press('Enter');
  await expect(page.locator('#collision-chart')).toBeVisible();
  await expect(page.locator('#collision-threshold')).toHaveValue('60');
});

test('碰撞模型故障时其他页签仍可操作', async ({page}) => {
  await page.route('**/collision-model.js', route => route.abort());
  await page.reload();
  await expect(page.locator('#panelArea')).toContainText('碰撞模型未加载');
  await page.getByRole('button',{name:/能量曲线/}).press('Enter');
  await expect(page.locator('#cat-readings')).toContainText('无催化正向 80');
});
