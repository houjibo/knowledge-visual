const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='physics/uni/mechanics.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});
});
function expected(angle,motion){
  const theta=angle==='limit'?Math.atan(.5):Number(angle)*Math.PI/180;
  const normal=20*Math.cos(theta),down=20*Math.sin(theta),maximum=.5*normal;
  const resting=motion==='rest'&&down<=maximum+1e-10;
  const friction=resting?down:.3*normal,acceleration=resting?0:(down-friction)/2;
  return {normal,maximum,friction,acceleration,
    direction:friction<1e-10?'none':'up',
    accelDirection:Math.abs(acceleration)<1e-10?'zero':acceleration>0?'down':'up'};
}
async function answer(page,angle,motion){
  const r=expected(angle,motion);
  await page.locator('#contact-angle').selectOption(angle);
  await page.locator('#contact-motion').selectOption(motion);
  for(const k of ['normal','maximum','friction','acceleration'])
    await page.locator('#contact-'+k).fill(Math.abs(r[k]).toFixed(2));
  await page.locator('#contact-direction').selectOption(r.direction);
  await page.locator('#contact-accel-direction').selectOption(r.accelDirection);
  await page.locator('#contact-check').click();
  await expect(page.locator('#contact-feedback')).toContainText('判断正确');
}
test('斜面临界、静摩擦与已滑动的加速度分别判断',async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await page.locator('#mechanics-contact > summary').click();
  for(const angle of ['0','15','25','limit','30','40'])for(const motion of ['rest','sliding'])
    await answer(page,angle,motion);
  await page.locator('#contact-angle').selectOption('25');
  await page.locator('#contact-motion').selectOption('rest');
  await page.locator('#contact-check').press('Enter');
  await expect(page.locator('#contact-normal')).toHaveAttribute('aria-invalid','true');
  await answer(page,'25','rest');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_CONTACT==='1')await page.locator('.contact-lab').screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/contact-force-'+(info.project.name==='mobile'?320:1280)+'.png')
  });
  expect(errors).toEqual([]);
});
test('文件直开和发布子路径可判断摩擦',async({page})=>{
  test.skip(Boolean(base),'本地路径检查');
  const server=await startReleaseServer();
  try{
    for(const entry of [pathToFileURL(path.resolve(topic)).href,new URL(topic,server.base).href]){
      await page.goto(entry);await page.locator('#mechanics-contact > summary').click();await answer(page,'30','rest');
      await expect(page.locator('#contact-feedback')).toContainText('开始向下滑动');
    }
  }finally{await server.close();}
});
test('模型缺失保留原力学模式',async({page})=>{
  test.skip(Boolean(base),'本地故障注入');
  await page.route('**/contact-force-model.js',route=>route.abort());await page.goto(url);await page.locator('#mechanics-contact > summary').click();
  await expect(page.locator('#contact-check')).toBeDisabled();
  await expect(page.locator('#contact-feedback')).toContainText('暂不可用');
  await page.locator('[data-mode="energy"]').click();
  await page.locator('#mechanics-potential > summary').click();
  await expect(page.locator('#potential-position')).toBeVisible();
});
