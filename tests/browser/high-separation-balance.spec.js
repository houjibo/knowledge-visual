const {test,expect}=require('@playwright/test');
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});
  const path='chemistry/high/12-experiment.html';
  await page.goto(process.env.KV_PUBLISHED_BASE_URL?new URL(path,process.env.KV_PUBLISHED_BASE_URL).href:'/'+path);
  await page.getByRole('link',{name:'用质量记录核对分离方案'}).click();
});
async function fill(page,method,reason){
  await page.getByLabel('第一步方法').selectOption('filter');
  await page.getByLabel('滤液中沙的质量').fill('0');
  await page.getByLabel('滤液中盐的质量').fill('4');
  await page.getByLabel('滤液中水的质量').fill('20');
  await page.getByLabel('第二步方法').selectOption(method);
  await page.getByLabel('第二步理由').selectOption(reason);
}
test('过滤后质量守恒并选择蒸发结晶',async({page})=>{
  await page.getByLabel('第一步方法').selectOption('settle');
  await page.getByRole('button',{name:'核对分离与质量'}).click();
  await expect(page.locator('#sepFeedback')).toContainText('不溶于水的沙');
  await fill(page,'evaporate','salt');
  await page.getByLabel('滤液中盐的质量').fill('0');
  await page.getByRole('button',{name:'核对分离与质量'}).click();
  await expect(page.locator('#sepFeedback')).toContainText('质量守恒');
  await page.getByLabel('滤液中盐的质量').fill('4');
  await page.getByRole('button',{name:'核对分离与质量'}).click();
  await expect(page.locator('#sepResult')).toContainText('20 g 水进入空气');
});
test('回收水时选择蒸馏并在目标切换后清空',async({page})=>{
  await page.getByLabel('选择回收目标').selectOption('all');
  await fill(page,'evaporate','salt');
  await page.getByRole('button',{name:'核对分离与质量'}).click();
  await expect(page.locator('#sepFeedback')).toContainText('收集液态水');
  await page.getByLabel('第二步方法').selectOption('distill');
  await page.getByLabel('第二步理由').selectOption('collect');
  await page.getByRole('button',{name:'核对分离与质量'}).click();
  await expect(page.locator('#sepResult')).toContainText('蒸馏收集 20 g 水');
  await page.getByLabel('选择回收目标').selectOption('solids');
  await expect(page.locator('#sepResult')).toBeHidden();
  await expect(page.getByLabel('第一步方法')).toHaveValue('');
  expect(await page.locator('#separationBalance').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
});
test('只需固体时蒸馏也可收集水',async({page})=>{
  await fill(page,'distill','collect');
  await page.getByRole('button',{name:'核对分离与质量'}).click();
  await expect(page.locator('#sepResult')).toContainText('蒸馏收集 20 g 水');
});
test('模型失败时禁用分离任务',async({page})=>{
  await page.route('**/separation-balance-model.js',r=>r.abort());await page.reload();
  await expect(page.locator('#sepFeedback')).toContainText('模型未加载');
  await expect(page.getByLabel('选择回收目标')).toBeDisabled();
});
