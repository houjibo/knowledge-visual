const {test,expect}=require('@playwright/test');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {startReleaseServer}=require('./release-server');
const topic=process.env.KV_PUBLISHED_BASE_URL ? new URL('math/high/exponential-log.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href : '/math/high/exponential-log.html';
async function open(page,url=topic) {await page.goto(url);await page.getByRole('button',{name:'函数图像',exact:true}).click();}
async function source(page,family,base,x,y) {
  await page.locator('#self-plot-family').selectOption(family);
  await page.locator('#self-plot-base').selectOption('custom');
  await page.locator('#self-plot-custom-base').fill(base);
  await page.locator('#self-plot-x').fill(x);await page.locator('#self-plot-y').fill(y);
  await page.locator('#self-plot-add').click();await expect(page.locator('#self-plot-point-feedback')).toHaveClass(/correct/);
}
async function answer(page,x,y,reason='swap') {
  await page.locator('#inverse-point-x').fill(x);await page.locator('#inverse-point-y').fill(y);
  await page.locator('#inverse-point-reason').selectOption(reason);
  await page.locator('#inverse-point-check').focus();await page.keyboard.press('Enter');
}
test('自选增长衰减点双向构造、错误解释与同尺度反射',async({page})=>{
  await open(page);await page.locator('#inverse-point-check').click();
  await expect(page.locator('#inverse-point-feedback')).toContainText('先在上方');
  for(const [family,base,x,y] of [['exp','3','1','3'],['exp','0.8','1','0.8'],['log','3','3','1'],['log','0.5','0.5','1']]) {
    await source(page,family,base,x,y);
    await answer(page,x,y);await expect(page.locator('#inverse-point-feedback')).toHaveClass(/wrong/);
    await expect(page.locator('#inverse-point-svg')).toBeHidden();
    await answer(page,y,x,'same');await expect(page.locator('#inverse-point-feedback')).toContainText('值域成为');
    await answer(page,y,x);await expect(page.locator('#inverse-point-feedback')).toHaveClass(/correct/);await expect(page.locator('#inverse-point-svg')).toBeVisible();
    await expect(page.locator('#inverse-point-desc')).toContainText(`方点 B (${y}, ${x})`);
    const positions=await page.locator('#inverse-point-layer').evaluate(el=>{
      const a=el.querySelector('circle'),b=el.querySelector('rect');
      return [+a.getAttribute('cx'),+a.getAttribute('cy'),+b.getAttribute('x')+5,+b.getAttribute('y')+5];
    });
    expect(positions[0]+positions[3]).toBeCloseTo(360,6);expect(positions[1]+positions[2]).toBeCloseTo(360,6);
  }
  await page.locator('#self-plot-custom-base').fill('1');
  await expect(page.locator('#inverse-point-svg')).toBeHidden();await expect(page.locator('#inverse-point-x')).toHaveValue('');
  await page.locator('#inverse-point-check').click();await expect(page.locator('#inverse-point-feedback')).toContainText('不能等于 1');
});
test('320px 键盘、近似原点和重置',async({page})=>{
  await page.setViewportSize({width:320,height:740});await open(page);
  await source(page,'exp','3','0','1.04');
  await answer(page,'1.04','0');await expect(page.locator('#inverse-point-feedback')).toHaveClass(/wrong/);
  await answer(page,'1','0');await expect(page.locator('#inverse-point-feedback')).toHaveClass(/correct/);await expect(page.locator('#inverse-point-svg')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.locator('#inverse-point-feedback').scrollIntoViewIfNeeded();
  await page.screenshot({path:'/tmp/kv-inverse-point-'+test.info().project.name+'.png'});
  await page.locator('#self-plot-reset').click();await expect(page.locator('#inverse-point-source')).toContainText('请先');
  await expect(page.locator('#inverse-point-layer circle')).toHaveCount(0);
});
test('文件直开和发布子路径',async({page})=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'本地兼容情境');const server=await startReleaseServer();
  try {for(const url of [pathToFileURL(resolve(__dirname,'../../math/high/exponential-log.html')).href,new URL('math/high/exponential-log.html',server.base).href]) {
    await open(page,url);await source(page,'log','3','1','0');await answer(page,'0','1');
    await expect(page.locator('#inverse-point-feedback')).toHaveClass(/correct/);await expect(page.locator('#inverse-point-svg')).toBeVisible();
  }}finally{await server.close();}
});
