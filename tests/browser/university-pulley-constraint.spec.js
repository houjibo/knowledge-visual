const {test, expect} = require('@playwright/test');
test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width:320,height:760});
  const path = 'physics/uni/mechanics.html';
  await page.goto(process.env.KV_PUBLISHED_BASE_URL ? new URL(path,process.env.KV_PUBLISHED_BASE_URL).href : '/' + path);
  await page.getByRole('link',{name:'滑轮约束与受力方程'}).click();
});
async function setAnswer(page, acceleration) {
  await page.getByLabel('绳对 B 的向上合力').selectOption('2T');
  await page.getByLabel('加速度约束').selectOption('minus2');
  await page.getByLabel('物块 2 的加速度 / m/s²（保留两位小数）').fill(acceleration);
}
test('拖动动滑轮时自由端反向移动两倍距离', async ({page}) => {
  await page.getByLabel('模拟物块 2 向下位移').fill('5');
  await expect(page.locator('#pulleyShiftValue')).toHaveText('5 cm');
  await expect(page.locator('#pulleyMoving')).toHaveAttribute('transform','translate(0 5)');
  await expect(page.locator('#pulleyBlock1')).toHaveAttribute('transform','translate(0 -10)');
  await expect(page.locator('#pulleyRope')).toHaveAttribute('d',/M80 195 V55.*V150/);
  await setAnswer(page,'0');
  await page.getByRole('button',{name:'核对滑轮方程'}).press('Enter');
  await expect(page.locator('#pulleyFeedback')).toContainText('a₂ = 0.00');
});
test('联立方程计算不同质量并订正负加速度', async ({page}) => {
  await page.getByLabel('物块 2 质量 / kg').selectOption('6');
  await setAnswer(page,'-1.4');
  await page.getByRole('button',{name:'核对滑轮方程'}).click();
  await expect(page.locator('#pulleyFeedback')).toContainText('联立');
  await page.getByLabel('物块 2 的加速度 / m/s²（保留两位小数）').fill('1.4');
  await page.getByRole('button',{name:'核对滑轮方程'}).click();
  await expect(page.locator('#pulleyFeedback')).toContainText('T = 25.20 N');
  await page.getByLabel('物块 2 质量 / kg').selectOption('2');
  await expect(page.locator('#pulleyFeedback')).toBeEmpty();
  await setAnswer(page,'-1.96');
  await page.getByRole('button',{name:'核对滑轮方程'}).click();
  await expect(page.locator('#pulleyFeedback')).toContainText('a₂ = -1.96');
  expect(await page.locator('#pulleyActivity').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});
test('滑轮模型加载失败时禁用练习', async ({page}) => {
  await page.route('**/pulley-constraint-model.js',route => route.abort()); await page.reload();
  await expect(page.locator('#pulleyFeedback')).toContainText('模型未加载');
  await expect(page.getByRole('button',{name:'核对滑轮方程'})).toBeDisabled();
});
