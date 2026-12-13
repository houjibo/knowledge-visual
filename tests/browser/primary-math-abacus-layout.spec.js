const {test,expect}=require('@playwright/test');
const base=process.env.KV_PUBLISHED_BASE_URL||'/';
const url=base+'math/topics/abacus/index.html';
async function setDigit(page,name,value,isMobile){const e=page.getByLabel(name,{exact:true});if(isMobile){await e.selectOption(String(value));}else{await e.focus();await e.press('Home');await e.press(String(value));await e.press('Enter');await e.press('Tab');}await expect(e).toHaveValue(String(value));}
async function represent(page){await page.goto(url);await page.locator('[data-mode="represent"]').click();await page.locator('#mode-represent').evaluate(async e=>{await Promise.all(e.getAnimations().map(a=>a.finished));});}
async function shape(page,id){return page.locator(id).evaluate(svg=>{const frame=svg.querySelector('rect');const f=frame.getBoundingClientRect();return {svg:svg.getBoundingClientRect().toJSON(),labels:[...svg.querySelectorAll('text')].map(t=>({text:t.textContent,rect:t.getBoundingClientRect().toJSON(),clearOfFrame:t.getBoundingClientRect().top>=f.bottom+4})),scroll:document.documentElement.scrollWidth,viewport:innerWidth};});}
test('桌面题目、五档图形、数字控件和检查入口同时可见',async({page})=>{
 await page.setViewportSize({width:1280,height:900});await represent(page);
 const boxes=await page.locator('#repTarget,#repSvg,#repDigitControls,#repCheck').evaluateAll(xs=>xs.map(x=>x.getBoundingClientRect().toJSON()));
 for(const b of boxes){expect(b.top).toBeGreaterThanOrEqual(0);expect(b.bottom).toBeLessThanOrEqual(900);expect(b.left).toBeGreaterThanOrEqual(0);expect(b.right).toBeLessThanOrEqual(1280);}
 expect(boxes[1].height).toBeGreaterThan(300);expect(boxes[1].height).toBeLessThanOrEqual(440);
});
test('四宽五档标签离开边框，键盘拨602和10000的反馈与题目分开',async({page,isMobile})=>{
 for(const width of [320,390,768,1280]){
  await page.setViewportSize({width,height:width<=390?760:900});await represent(page);const target=Number(await page.locator('#repTarget').innerText());
  const s=await shape(page,'#repSvg');expect(s.scroll).toBe(s.viewport);expect(s.labels.map(x=>x.text)).toEqual(['万','千','百','十','个']);expect(s.labels.every(x=>x.clearOfFrame)).toBe(true);
  expect(s.svg.height).toBeGreaterThan(250);expect(s.svg.height).toBeLessThanOrEqual(440);
  await page.locator('#repSvg').evaluate(e=>e.scrollIntoView({block:'start'}));expect(await page.locator('#repSvg').evaluate(e=>{const b=e.getBoundingClientRect();return document.elementsFromPoint(b.left+b.width/2,b.top+20).some(x=>x.closest('.nav-bar'));})).toBe(false);
  await setDigit(page,'百位数字',6,isMobile);await setDigit(page,'个位数字',2,isMobile);
  await page.locator('#repCheck').click();await expect(page.locator('#repFeedback')).toContainText('602');await expect(page.locator('#repTarget')).toHaveText(String(target));await expect(page.locator('#repScoreVal')).toHaveText('0');
  await page.locator('#repReset').click();await setDigit(page,'万位数字',1,isMobile);await page.locator('#repCheck').click();await expect(page.locator('#repFeedback')).toContainText('10000');await expect(page.locator('#repTarget')).toHaveText(String(target));
  await page.locator('#repReset').click();await setDigit(page,'个位数字',target,isMobile);await page.locator('#repCheck').click();await expect(page.locator('#repFeedback')).toContainText('正确');await expect(page.locator('#repScoreVal')).toHaveText('10');await page.locator('#repCheck').click();await expect(page.locator('#repScoreVal')).toHaveText('10');
 }
});
