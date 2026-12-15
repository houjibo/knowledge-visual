const {test,expect}=require('@playwright/test');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {startReleaseServer}=require('./release-server');
const topic='physics/uni/02-rigid-body.html';
const base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
async function open(page,entry=url) {
  await page.goto(entry);
  const tab=page.getByRole('button',{name:'滚动运动学'});
  await expect(tab).toBeEnabled(); await tab.press('Enter');
}
async function setRange(page,id,value) {
  await page.locator('#rw-'+id).evaluate((el,value)=>{
    el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));
  },value);
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
});
test('无滑动时轮心位移等于弧长并核对接触方向',async({page})=>{
  await open(page);
  await expect(page.locator('#rw-speed-control')).toBeHidden();
  await expect(page.locator('#rw-velocity')).toHaveText('2.00 m/s');
  await setRange(page,'time',1);
  await expect(page.locator('#rw-travel')).toHaveText('2.00 m');
  await expect(page.locator('#rw-arc')).toHaveText('2.00 m');
  await expect(page.locator('#rw-contact')).toHaveText('0.00 m/s');
  await expect(page.locator('#rw-top')).toHaveText('4.00 m/s');
  await page.locator('#rw-direction').selectOption('right');
  await page.getByRole('button',{name:'核对方向'}).press('Enter');
  await expect(page.locator('#rw-feedback')).toContainText('比较');
  await page.locator('#rw-direction').selectOption('zero');
  await page.getByRole('button',{name:'核对方向'}).press('Enter');
  await expect(page.locator('#rw-feedback')).toContainText('方向正确');
  await expect(page.locator('#rw-wheel')).toHaveAttribute('transform',/rotate\(114/);
});
test('独立平动与转动比较向左向右及瞬时静止',async({page},info)=>{
  await open(page);
  await page.locator('#rw-mode').selectOption('independent');
  await expect(page.locator('#rw-speed-control')).toBeVisible();
  for(const [speed,direction,contact] of [[1,'left','-1.00'],[3,'right','1.00'],[2,'zero','0.00']]){
    await setRange(page,'speed',speed);
    await page.locator('#rw-direction').selectOption(direction);
    await page.getByRole('button',{name:'核对方向'}).press('Enter');
    await expect(page.locator('#rw-feedback')).toContainText('方向正确');
    await expect(page.locator('#rw-contact')).toHaveText(contact+' m/s');
  }
  await setRange(page,'speed',3); await setRange(page,'time',.75);
  await expect(page.locator('#rw-feedback')).toBeEmpty();
  await expect(page.locator('#rw-condition')).toContainText('滑动');
  await page.locator('#rw-direction').selectOption('right');
  await page.getByRole('button',{name:'核对方向'}).press('Enter');
  await expect(page.locator('#rw-feedback')).toContainText('方向正确');
  const geometry=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth}));
  expect(geometry.scroll).toBe(geometry.width);
  await expect(page.locator('#rw-diagram')).toHaveAttribute('viewBox',info.project.name==='mobile'?'0 0 320 165':'0 0 560 165');
  if(process.env.KV_CAPTURE_ROLLING==='1'){
    const width=info.project.name==='mobile'?320:1280;
    await page.locator('#rw-lab').screenshot({path:path.join(process.cwd(),'docs/assessments/evidence/rolling-kinematics-'+width+'.png')});
  }
});
test('播放暂停归零和切换页签停止',async({page})=>{
  await open(page);
  await page.getByRole('button',{name:'播放'}).press('Enter');
  await expect.poll(async()=>Number(await page.locator('#rw-time').inputValue())).toBeGreaterThan(.05);
  await page.getByRole('button',{name:'暂停'}).press('Enter');
  const paused=await page.locator('#rw-time').inputValue();
  await page.waitForTimeout(100);
  await expect(page.locator('#rw-time')).toHaveValue(paused);
  await page.getByRole('button',{name:'时间归零'}).press('Enter');
  await expect(page.locator('#rw-time')).toHaveValue('0');
  await page.getByRole('button',{name:'播放'}).press('Enter');
  await page.getByRole('button',{name:'定轴转动'}).press('Enter');
  await page.getByRole('button',{name:'滚动运动学'}).press('Enter');
  await expect(page.getByRole('button',{name:'播放'})).toBeVisible();
});
test('脚本故障保留原有页签并支持文件和发布路径',async({page})=>{
  if(base){await open(page);return;}
  const server=await startReleaseServer();
  try {
    for(const entry of [pathToFileURL(path.join(process.cwd(),topic)).href,new URL(topic,server.base).href]){
      await open(page,entry);
      await expect(page.locator('#rw-contact')).toHaveText('0.00 m/s');
    }
    await page.route('**/rolling-kinematics-model.js',route=>route.abort());
    await page.goto(url);
    await expect(page.getByRole('button',{name:'滚动运动学'})).toBeDisabled();
    await page.getByRole('button',{name:'定轴转动'}).press('Enter');
    await expect(page.locator('#rotation')).toBeVisible();
  } finally {await server.close();}
});
