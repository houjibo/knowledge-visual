const {test,expect}=require('@playwright/test');
const topic=process.env.KV_PUBLISHED_BASE_URL
  ?new URL('physics/high/motion.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href
  :'/physics/high/motion.html';
async function enter(page,claim,evidence,reason){
  await page.locator('#pa-claim').selectOption(claim);
  await page.locator('#pa-evidence').selectOption(evidence);
  await page.locator('#pa-reason').fill(reason);
  await page.locator('#pa-submit').click();
}
test('station markers allow a point model with a written reason',async({page})=>{
  await page.goto(topic);
  await enter(page,'point','same-front','短理由');
  await expect(page.locator('#pa-feedback')).toContainText('至少 12 个字');
  await page.locator('#pa-reason').fill('两站都用车头作为起止位置，车长不影响这段位移。');
  await page.locator('#pa-submit').click();
  await expect(page.locator('#pa-example-text')).toContainText('12000 m');
  await expect(page.locator('#pa-feedback')).toContainText('自行检查理由');
});
test('complete passage requires both lengths and resets when changed',async({page})=>{
  await page.goto(topic);
  await page.locator('#pa-scene').selectOption('platform');
  await enter(page,'point','same-front','车头进入站台后车尾还需要经过站台才能离开。');
  await expect(page.locator('#pa-feedback')).toContainText('起止位置是否涉及车尾');
  await expect(page.locator('#pa-example')).toBeHidden();
  await enter(page,'extended','both-lengths','车头进入站台后车尾还需要经过站台才能离开。');
  await expect(page.locator('#pa-example-text')).toContainText('300 m');
  await page.locator('#pa-scene').selectOption('tunnel');
  await expect(page.locator('#pa-reason')).toHaveValue('');
  await expect(page.locator('#pa-example')).toBeHidden();
  await enter(page,'extended','both-lengths','车尾完全离开时车头已经走过隧道和车长。');
  await expect(page.locator('#pa-example-text')).toContainText('570 m');
  expect(await page.locator('#particle-argument').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
});
test('missing model keeps argument unavailable',async({page})=>{
  await page.route('**/particle-argument-model.js',route=>route.abort());
  await page.goto(topic);
  await expect(page.locator('#pa-feedback')).toContainText('模型加载失败');
  await expect(page.locator('#pa-submit')).toBeDisabled();
});
test('keyboard and direct files support the argument',async({page})=>{
  test.skip(Boolean(process.env.KV_PUBLISHED_BASE_URL),'local file check');
  const {resolve}=require('node:path'),{pathToFileURL}=require('node:url');
  await page.setViewportSize({width:320,height:900});
  await page.goto(pathToFileURL(resolve(__dirname,'../../physics/high/motion.html')).href);
  await page.locator('#pa-claim').selectOption('point');
  await page.locator('#pa-evidence').selectOption('same-front');
  await page.locator('#pa-reason').fill('两站都用车头作为起止位置，车长不影响这段位移。');
  await page.locator('#pa-submit').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#pa-example')).toBeVisible();
  expect(await page.locator('#particle-argument').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
});
