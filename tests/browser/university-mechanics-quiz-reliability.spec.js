const {test,expect}=require('@playwright/test');
const base=process.env.KV_PUBLISHED_BASE_URL;
const lesson=base?new URL('physics/uni/mechanics.html',base.replace(/\/?$/,'/')).href:'/physics/uni/mechanics.html';
const answers=[2,2,2,1,1], key='kv-physics-uni-progress';
async function open(page) {await page.goto(lesson);await page.locator('[data-mode=quiz]').press('Enter');}
async function choose(page,index,keyboard=false) {
  const option=page.locator('#quizOpts .quiz-opt').nth(index);
  if(keyboard) await option.press('Space'); else await option.click();
}
async function finish(page,choices=answers) {for(let i=0;i<5;i++){await choose(page,choices[i],true);if(i<4)await page.locator('#nextQ').press('Enter');}await page.locator('#quizSubmit').press('Enter');}
test.beforeEach(async({page},info)=>{if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});});

test('同题往返和跨主题重答不会重复点亮完成记录',async({page})=>{
  await open(page);
  const picture=await page.locator('#mainCanvas').evaluate(c=>c.toDataURL());
  await page.waitForTimeout(150);expect(await page.locator('#mainCanvas').evaluate(c=>c.toDataURL())).toBe(picture);
  for(let i=0;i<3;i++) {await choose(page,2);await page.locator('#nextQ').click();await page.locator('#prevQ').click();}
  expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
  await expect(page.locator('#quizScore')).toContainText('首次答对 1/5');
  await page.locator('[data-mode=kinematics]').press('Enter');await page.locator('[data-mode=quiz]').press('Space');await choose(page,2,true);
  await expect(page.locator('#quizScore')).toContainText('首次答对 1/5');
  await expect(page.locator('#quizOpts .quiz-opt').nth(2)).toHaveAttribute('aria-pressed','true');
});

test('错答可键盘订正且本轮首次成绩保持真实',async({page})=>{
  await open(page);
  for(let i=0;i<5;i++) {await choose(page,(answers[i]+1)%4,true);await expect(page.locator('#quizFb')).toContainText('再想想');await choose(page,answers[i],true);await expect(page.locator('#quizFb')).toContainText('订正正确');if(i<4)await page.locator('#nextQ').press('Space');}
  await page.locator('#quizSubmit').press('Enter');await expect(page.locator('#quizResult')).toContainText('首次答对 0/5');await expect(page.locator('#done-mark')).toBeEmpty();
  expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
});

test('五题完整首次计分后保存并在刷新恢复',async({page})=>{
  await open(page);await finish(page);
  await expect(page.locator('#quizResult')).toContainText('首次答对 5/5');await expect(page.locator('#quizResult')).toContainText('进度已保存');
  const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);expect(saved.mechanics).toBeGreaterThan(0);
  await page.reload();await expect(page.locator('#done-mark')).toContainText('已完成');
});

test('未答完时定位缺题并保留前后题选择',async({page})=>{
  await open(page);await choose(page,2,true);await page.locator('#nextQ').press('Enter');await choose(page,0,true);await page.locator('#nextQ').press('Enter');
  await page.locator('#quizSubmit').press('Enter');await expect(page.locator('#quizResult')).toContainText('还有 3 道');
  await expect(page.locator('#quizOpts .quiz-opt').first()).toBeFocused();await expect(page.locator('.quiz-q')).toContainText('外力冲量');
  await page.locator('#prevQ').press('Space');await expect(page.locator('#quizOpts .quiz-opt').first()).toHaveAttribute('aria-pressed','true');await expect(page.locator('#quizFb')).toContainText('再想想');
});

test('三题首次正确的边界在五题均回答并提交后才保存',async({page})=>{
  await open(page);
  for(let i=0;i<3;i++) {await choose(page,answers[i],true);await page.locator('#nextQ').press('Enter');}
  await expect(page.locator('#quizScore')).toContainText('首次答对 3/5');expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
  await choose(page,0,true);await page.locator('#nextQ').press('Enter');await choose(page,0,true);await page.locator('#quizSubmit').press('Enter');
  await expect(page.locator('#quizResult')).toContainText('首次答对 3/5');await expect(page.locator('#done-mark')).toContainText('已完成');
  await page.locator('#quizRestart').press('Space');await expect(page.locator('#quizScore')).toContainText('首次答对 0/5');await expect(page.locator('#done-mark')).toContainText('已完成');
});

test('条件说明完整且320像素可键盘完成五题',async({page})=>{
  await page.setViewportSize({width:320,height:760});await open(page);
  for(let i=0;i<5;i++) {
    const question=page.locator('.quiz-q');
    if(i===1)await expect(question).toContainText('惯性参考系');
    if(i===2)await expect(question).toContainText('外力冲量');
    if(i===3)await expect(question).toContainText('速率');
    if(i===4)await expect(question).toContainText('整个时段');
    await choose(page,answers[i],true);await expect(page.locator('#quizFb')).toContainText('正确');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    if(i<4) {
      await page.locator('#nextQ').press('Enter');
      if(i===3)await expect(page.locator('#quizOpts .quiz-opt').first()).toBeFocused();
    }
  }
  await page.locator('#quizSubmit').press('Space');await expect(page.locator('#quizResult')).toContainText('5/5');
});

test('写入失败明确提示并可在恢复后重试',async({page})=>{
  await page.addInitScript(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(...args){if(!window.allowMechanicsSave)throw new Error('denied');return original.apply(this,args);};});
  await open(page);await finish(page);await expect(page.locator('#quizResult')).toContainText('进度未保存');await expect(page.locator('#done-mark')).toContainText('未保存');
  await page.evaluate(()=>{window.allowMechanicsSave=true;});await page.locator('#quizSave').press('Enter');await expect(page.locator('#done-mark')).toContainText('已完成');
  await page.reload();await expect(page.locator('#done-mark')).toContainText('已完成');
});

test('损坏记录保留原文并在有效记录恢复后保存',async({page})=>{
  await page.addInitScript(()=>{if(!sessionStorage.getItem('mechanics-fixture')){localStorage.setItem('kv-physics-uni-progress','{broken');sessionStorage.setItem('mechanics-fixture','yes');}});
  await open(page);await finish(page);await expect(page.locator('#done-mark')).toContainText('未保存');
  expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe('{broken');
  await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({'quantum':123})),key);await page.locator('#quizSave').press('Space');
  const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);expect(saved.quantum).toBe(123);expect(saved.mechanics).toBeGreaterThan(0);
});
