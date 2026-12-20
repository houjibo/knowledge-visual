const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='ai/middle/smart-society-system.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
const correct={clarify:'ask-title',available:'report-available',borrowed:'suggest-reservation',unknown:'ask-librarian'};
async function setPolicy(page,policy){
  for(const [state,action] of Object.entries(policy))
    await page.locator('#library-state-'+state).selectOption(action);
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});
});
test('搭建图书咨询智能体并用请求评估和订正规则',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await expect(page.locator('#library-run')).toBeDisabled();
  await setPolicy(page,{clarify:'ask-title',available:'ask-title',borrowed:'ask-title',unknown:'ask-title'});
  await page.locator('#library-evaluate').press('Enter');
  await expect(page.locator('#library-feedback')).toContainText('1 个动作匹配');
  await setPolicy(page,correct);
  await page.locator('#library-episode').selectOption('river');
  await page.locator('#library-run').click();
  await expect(page.locator('#library-trace')).toContainText('找到书但已借出');
  await expect(page.locator('#library-trace')).toContainText('建议向馆员询问预约');
  await page.locator('#library-evaluate').click();
  await expect(page.locator('#library-feedback')).toContainText('6 个动作匹配');
  await expect(page.locator('#library-trace li')).toHaveCount(6);
  const width=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,view:innerWidth}));
  expect(width.scroll).toBeLessThanOrEqual(width.view);
  await page.locator('#library-reset').click();
  await expect(page.locator('#library-run')).toBeDisabled();
  await expect(page.locator('#library-trace')).toBeEmpty();
  expect(errors).toEqual([]);
});
test('文件和发布子路径可运行图书智能体',async({page})=>{
  const server=await startReleaseServer();
  try {
    for(const address of [pathToFileURL(path.resolve(topic)).href,new URL(topic,server.base).href]){
      await page.goto(address);
      await setPolicy(page,correct);
      await page.locator('#library-evaluate').click();
      await expect(page.locator('#library-feedback')).toContainText('6 个动作匹配');
    }
  } finally { await server.close(); }
});
test('智能体模型缺失时原系统练习仍可操作',async({page})=>{
  await page.route('**/library-agent-model.js',route=>route.abort());
  await page.goto(url);
  await expect(page.locator('#library-run')).toBeDisabled();
  await expect(page.locator('#check-elements')).toBeVisible();
  await page.locator('#check-elements').click();
  await expect(page.locator('#elements-status')).toContainText('没有选择环节');
});
