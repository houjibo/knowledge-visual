const {test, expect} = require('@playwright/test');
test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width:320,height:760});
  const path = 'physics/high/mechanical-energy.html';
  await page.goto(process.env.KV_PUBLISHED_BASE_URL ? new URL(path,process.env.KV_PUBLISHED_BASE_URL).href : '/' + path);
  await page.getByRole('link',{name:'自由落体的距离与时间证据'}).click();
});
test('从模拟记录估算重力加速度并订正', async ({page}) => {
  await expect(page.locator('#fallRows tr').nth(2)).toContainText('1.225');
  await page.getByLabel('两倍时间的记录支持哪种解释？').selectOption('square');
  const check = page.getByRole('button',{name:'核对距离与时间'});
  await check.press('Enter');
  await expect(page.locator('#fallFeedback')).toContainText('2s/t²');
  await page.getByLabel('由记录估算 g（m/s²）').fill('9.8');
  await check.click();
  await expect(page.locator('#fallFeedback')).toContainText('9.8 m/s²');
});
test('比较空气阻力与历史实验的证据', async ({page}) => {
  await page.getByLabel('实验条件').selectOption('air');
  await expect(page.getByRole('columnheader',{name:'物体 B / m'})).toBeVisible();
  await expect(page.getByLabel('由记录估算 g（m/s²）')).toBeHidden();
  await page.getByLabel('两倍时间的记录支持哪种解释？').selectOption('drag');
  await page.getByRole('button',{name:'核对距离与时间'}).click();
  await expect(page.locator('#fallFeedback')).toContainText('阻力影响不同');
  await page.getByLabel('这项实验怎样支持科学推理？').selectOption('gravity');
  await page.getByRole('button',{name:'核对历史证据'}).click();
  await expect(page.locator('#fallHistoryFeedback')).toContainText('选择有证据支持');
  await page.getByLabel('这项实验怎样支持科学推理？').selectOption('water');
  await page.getByRole('button',{name:'核对历史证据'}).click();
  await expect(page.locator('#fallHistoryFeedback')).toContainText('不能直接当作 g');
  expect(await page.locator('#freeFallEvidence').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});
test('模型加载失败保持练习禁用', async ({page}) => {
  await page.route('**/free-fall-evidence-model.js',route => route.abort()); await page.reload();
  await expect(page.locator('#fallFeedback')).toContainText('模型未加载');
  await expect(page.getByRole('button',{name:'核对距离与时间'})).toBeDisabled();
  await expect(page.getByRole('button',{name:'核对历史证据'})).toBeDisabled();
});
