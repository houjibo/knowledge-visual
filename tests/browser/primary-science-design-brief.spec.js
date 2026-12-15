const {test,expect}=require('@playwright/test');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {startReleaseServer}=require('./release-server');
const topic='science/materials.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
async function open(page,entry=url){
  await page.goto(entry);await page.getByRole('button',{name:'设计纸盒',exact:true}).press('Enter');
}
async function fill(page,length,width,wall,budget){
  await page.getByLabel('要收纳的物品').fill('橡皮');
  await page.getByLabel('我想解决的问题').fill('让橡皮在书包里不容易散落');
  await page.getByLabel('物品长度（cm）').fill(String(length));
  await page.getByLabel('物品宽度（cm）').fill(String(width));
  await page.getByLabel('盒壁至少多高').selectOption(String(wall));
  await page.getByLabel('原纸面积最多多少').selectOption(String(budget));
}
async function check(page){await page.getByRole('button',{name:'检查问题和限制'}).press('Enter');}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
});
test('记录自己的问题与限制，修改后重新检查',async({page},info)=>{
  await open(page);await check(page);
  await expect(page.getByLabel('要收纳的物品')).toBeFocused();
  await fill(page,7,4,2,96);await check(page);
  await expect(page.locator('#briefResult')).toContainText('橡皮');
  await expect(page.locator('#briefFeedback')).toContainText('有满足尺寸限制的组合');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_DESIGN_BRIEF==='1') await page.locator('.design-brief').screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/design-brief-'+(info.project.name==='mobile'?320:1280)+'.png')
  });
  await page.getByLabel('物品长度（cm）').fill('12');
  await page.getByLabel('物品宽度（cm）').fill('8');
  await page.getByLabel('盒壁至少多高').selectOption('3');
  await expect(page.locator('#briefResult')).toBeHidden();await check(page);
  await expect(page.locator('#briefFeedback')).toContainText('没有满足全部尺寸限制的组合');
  await page.getByLabel('物品长度（cm）').fill('2');await check(page);
  await expect(page.getByLabel('物品长度（cm）')).toHaveAttribute('aria-invalid','true');
  await expect(page.locator('#briefResult')).toBeHidden();
});
test('材料限制和方向影响可行组合',async({page})=>{
  await open(page);await fill(page,10,6,2,96);await check(page);
  await expect(page.locator('#briefFeedback')).toContainText('没有满足全部尺寸限制的组合');
  await page.getByLabel('原纸面积最多多少').selectOption('140');await check(page);
  await expect(page.locator('#briefFeedback')).toContainText('有满足尺寸限制的组合');
  await page.getByLabel('物品长度（cm）').fill('6');
  await page.getByLabel('物品宽度（cm）').fill('8');await check(page);
  await expect(page.locator('#briefFeedback')).toContainText('有满足尺寸限制的组合');
});
test('故障保留原草图，文件与发布路径可用',async({page})=>{
  if(base){await open(page);await fill(page,7,4,2,96);await check(page);await expect(page.locator('#briefResult')).toBeVisible();return;}
  const server=await startReleaseServer();
  try{
    for(const entry of [pathToFileURL(path.join(process.cwd(),topic)).href,new URL(topic,server.base).href]){
      await open(page,entry);await fill(page,7,4,2,96);await check(page);
      await expect(page.locator('#briefResult')).toBeVisible();
    }
    await page.route('**/design-brief-model.js',route=>route.abort());await open(page);
    await expect(page.getByRole('button',{name:'检查问题和限制'})).toBeDisabled();
    await expect(page.locator('#briefFeedback')).toContainText('未加载');
    await page.getByRole('button',{name:'存为方案甲'}).press('Enter');
    await expect(page.locator('#boxSavedA')).toContainText('原纸');
  }finally{await server.close();}
});
