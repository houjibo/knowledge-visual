const {test,expect}=require('@playwright/test');
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});
  const path='physics/uni/mechanics.html';
  await page.goto(process.env.KV_PUBLISHED_BASE_URL?new URL(path,process.env.KV_PUBLISHED_BASE_URL).href:'/'+path);
  await page.getByRole('link',{name:'低速线性阻力与终端速度'}).click();
});
test('分析阻力方向、速度分量与终端条件',async({page})=>{
  await page.getByLabel('阻力分量方向').selectOption('positive');
  await page.getByRole('button',{name:'核对速度与方向'}).click();
  await expect(page.locator('#dragFeedback')).toContainText('方向相反');
  await page.getByLabel('阻力分量方向').selectOption('negative');
  await page.getByLabel('水平速度 vₓ').fill('1.47');
  await page.getByLabel('向下速度 vᵧ').fill('2.53');
  await page.getByLabel('终端速度分量').selectOption('4');
  await page.getByRole('button',{name:'核对速度与方向'}).click();
  await expect(page.locator('#dragExplanation')).toContainText('终端速度为 (0, 4.0)');
  await page.getByLabel('选择时刻').selectOption('2');
  await expect(page.locator('#dragExplanation')).toBeHidden();
  await expect(page.getByLabel('水平速度 vₓ')).toHaveValue('');
});
test('改变质量后终端速度和时间常量随之变化',async({page})=>{
  await page.getByLabel('选择质量').selectOption('0.4');
  await expect(page.locator('#dragTimeText')).toContainText('τ = 0.80');
  await page.getByLabel('选择时刻').selectOption('2');
  await page.getByLabel('阻力分量方向').selectOption('negative');
  await page.getByLabel('水平速度 vₓ').fill('0.54');
  await page.getByLabel('向下速度 vᵧ').fill('6.92');
  await page.getByLabel('终端速度分量').selectOption('8');
  await page.getByRole('button',{name:'核对速度与方向'}).click();
  await expect(page.locator('#dragExplanation')).toContainText('终端速度为 (0, 8.0)');
  expect(await page.locator('#linearDrag').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
});
test('模型加载失败时禁用新练习并保留原页签',async({page})=>{
  await page.route('**/linear-drag-model.js',r=>r.abort());await page.reload();
  await expect(page.locator('#dragFeedback')).toContainText('模型未加载');
  await expect(page.getByLabel('选择质量')).toBeDisabled();
  await page.getByRole('button',{name:/牛顿定律/}).click();
  await expect(page.getByRole('button',{name:/牛顿定律/})).toHaveAttribute('aria-pressed','true');
});
