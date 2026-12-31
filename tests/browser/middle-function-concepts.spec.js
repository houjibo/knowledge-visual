const {test,expect}=require('@playwright/test');
test.beforeEach(async ({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
  const path='math/middle/linear-function.html';
  await page.goto(process.env.KV_PUBLISHED_BASE_URL ? new URL(path,process.env.KV_PUBLISHED_BASE_URL).href : '/'+path);
  await page.locator('#function-concepts-summary').click();
  await expect(page.locator('#functionConcepts')).toBeVisible();
});
async function selectRelation(page,index,trend) {
  await page.getByLabel('自变量',{exact:true}).selectOption('input');
  await page.getByLabel('因变量',{exact:true}).selectOption('output');
  await page.getByLabel('固定条件中的常量').selectOption('constant');
  await page.getByLabel('对应关系式').selectOption(String(index));
  await page.getByLabel('图像变化方向').selectOption(trend);
}
test('识别排水变量并读取图像函数值',async ({page})=>{
  await page.getByLabel('自变量',{exact:true}).selectOption('output');
  await page.getByRole('button',{name:'核对变量与函数值'}).click();
  await expect(page.locator('#fcFeedback')).toContainText('横轴');
  await selectRelation(page,0,'decrease');
  await page.getByLabel('选择输入 x').selectOption('4');
  await page.getByLabel('图中对应的 y 值').fill('4');
  await page.getByLabel('该函数值表示').selectOption('output');
  await page.getByRole('button',{name:'核对变量与函数值'}).click();
  await expect(page.locator('#fcExplanation')).toContainText('x = 4 时，y = 4');
  await expect(page.locator('#fcGraph')).toHaveAttribute('aria-label',/连续线段/);
  await page.getByLabel('选择输入 x').selectOption('2');
  await expect(page.locator('#fcExplanation')).toBeHidden();
  await expect(page.getByLabel('图中对应的 y 值')).toHaveValue('');
});
test('离散计费情境切换后重新选择关系',async ({page})=>{
  await page.getByLabel('选择函数情境',{exact:true}).selectOption('1');
  await expect(page.locator('#fcGraph')).toHaveAttribute('aria-label',/离散点/);
  await selectRelation(page,1,'increase');
  await page.getByLabel('选择输入 x').selectOption('3');
  await page.getByLabel('图中对应的 y 值').fill('14');
  await page.getByLabel('该函数值表示').selectOption('output');
  await page.getByRole('button',{name:'核对变量与函数值'}).click();
  await expect(page.locator('#fcExplanation')).toContainText('y = 14');
  expect(await page.locator('#functionConcepts').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await page.getByLabel('选择函数情境',{exact:true}).selectOption('0');
  await expect(page.getByLabel('对应关系式')).toHaveValue('');
});
test('模型加载失败时保留原有函数页签',async ({page})=>{
  await page.route('**/function-concepts-model.js',r=>r.abort());await page.reload();
  await page.locator('#function-concepts-summary').click();
  await expect(page.locator('#fcFeedback')).toContainText('模型未加载');
  await expect(page.getByLabel('选择函数情境',{exact:true})).toBeDisabled();
  await page.getByRole('button',{name:/正比例函数/}).click();
  await expect(page.locator('#tab2')).toBeVisible();
});
