const {test, expect} = require('@playwright/test');
test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width:320,height:760});
  const path = 'math/high/probability.html';
  await page.goto(process.env.KV_PUBLISHED_BASE_URL ? new URL(path,process.env.KV_PUBLISHED_BASE_URL).href : '/' + path);
  await page.getByRole('link',{name:'用有序结果判断事件独立性'}).click();
  await expect(page.getByRole('heading',{name:'用有序结果判断事件独立性'})).toBeVisible();
});
async function fill(page, values) {
  for (const [id,value] of Object.entries(values)) {
    const input = page.locator('#event' + id);
    if (id === 'Independent' || id === 'Exclusive') await input.selectOption(value);
    else await input.fill(value);
  }
}
test('放回与不放回比较交集概率和乘积，错误可订正', async ({page}) => {
  const check = page.getByRole('button',{name:'核对计数与判断'}), feedback = page.locator('#eventFeedback');
  await expect(page.locator('#eventGrid td')).toHaveCount(16);
  await fill(page,{Total:'16',A:'8',B:'8',Both:'4',Joint:'1/4',Product:'1/4',Independent:'yes',Exclusive:'no'});
  await check.press('Enter');
  await expect(feedback).toContainText('两个事件独立');
  await page.locator('#eventCase').selectOption('1');
  await expect(page.locator('#eventGrid td').filter({hasText:'—'})).toHaveCount(4);
  await expect(page.locator('#eventTotal')).toHaveValue('');
  await fill(page,{Total:'12',A:'6',B:'6',Both:'2',Joint:'1/6',Product:'1/4',Independent:'yes',Exclusive:'no'});
  await check.click();
  await expect(feedback).toContainText('是否相等');
  await page.locator('#eventIndependent').selectOption('no');
  await check.click();
  await expect(feedback).toContainText('不独立');
});
test('互斥与独立分别判断，窄屏和键盘可用', async ({page}) => {
  await page.locator('#eventCase').selectOption('3');
  await fill(page,{Total:'16',A:'8',B:'8',Both:'0',Joint:'0',Product:'0.25',Independent:'no',Exclusive:'yes'});
  await page.getByRole('button',{name:'核对计数与判断'}).press('Space');
  await expect(page.locator('#eventFeedback')).toContainText('互斥');
  expect(await page.locator('#eventIndependence').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await page.locator('#eventCase').selectOption('2');
  await fill(page,{Total:'12',A:'6',B:'6',Both:'4',Joint:'1/3',Product:'1/4',Independent:'no',Exclusive:'no'});
  await page.getByRole('button',{name:'核对计数与判断'}).click();
  await expect(page.locator('#eventFeedback')).toContainText('不独立');
});
test('模型缺失时保留说明并禁止核对', async ({page}) => {
  await page.route('**/event-independence-model.js', route => route.abort());
  await page.reload();
  await expect(page.locator('#eventFeedback')).toContainText('模型未加载');
  await expect(page.locator('#eventFields')).toHaveAttribute('disabled','');
  await expect(page.getByRole('button',{name:'核对计数与判断'})).toBeDisabled();
});
