const {test,expect}=require('@playwright/test');
const base=(process.env.KV_PUBLISHED_BASE_URL||'').replace(/\/$/,'');
const cases={
  'combustion-liquid':['-74.87','-965.18','-890.31','exothermic'],
  'combustion-vapor':['-74.87','-877.18','-802.31','exothermic'],
  'two-water-vaporization':['-571.66','-483.66','88.00','endothermic'],
  'water-cycle':['-285.83','-285.83','0','zero']
};
test.beforeEach(async({page},info)=>{if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});});
async function open(page){
  await page.goto(base+'/chemistry/uni/thermodynamics.html');
  await page.locator('[data-tab="2"]').press('Enter');
  await page.getByRole('button',{name:'生成焓计算',exact:true}).press('Enter');
}
async function choose(page,id){await page.locator('#formationRecord').selectOption(id);}
async function enter(page,values){
  await page.locator('#formationReactants').fill(values[0]);
  await page.locator('#formationProducts').fill(values[1]);
  await page.locator('#formationDelta').fill(values[2]);
  await page.locator('#formationKind').selectOption(values[3]);
}
async function check(page){await page.getByRole('button',{name:'核对这份记录',exact:true}).press('Enter');}
for(const [id,values] of Object.entries(cases))test('学生按相态与数量核对给定记录：'+id,async({page})=>{
  await open(page);await choose(page,id);
  await expect(page.locator('#formationWorked')).toBeHidden();
  await expect(page.locator('#formationProgress')).toContainText('0/4');
  await enter(page,values);
  await expect(page.locator('#formationProgress')).toContainText('0/4');
  await check(page);
  await expect(page.locator('#formationFeedback')).toHaveAttribute('data-solved','true');
  await expect(page.locator('#formationProgress')).toContainText('1/4');
  await expect(page.locator('#formationWorked')).toBeVisible();
  const levels=await page.locator('#mainCanvas').evaluate(c=>{
    const bytes=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    return [[239,68,68],[6,182,212]].map(color=>{
      let count=0,totalY=0;
      for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
        const i=4*(y*c.width+x);
        if(color.every((v,k)=>Math.abs(bytes[i+k]-v)<5)){count++;totalY+=y;}
      }
      return {count,y:totalY/count};
    });
  });
  levels.forEach(level=>expect(level.count).toBeGreaterThan(20));
  const expectedSign=Number(values[2])===0?0:-Math.sign(Number(values[2]));
  if(expectedSign===0)expect(Math.abs(levels[1].y-levels[0].y)).toBeLessThan(1.2);
  else expect(Math.sign(levels[1].y-levels[0].y)).toBe(expectedSign);
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label',new RegExp('给定记录.*'+id));
  if(id==='water-cycle'){
    await expect(page.locator('#formationWorked')).toContainText('+44.00');
    await expect(page.locator('#formationWorked')).toContainText('-44.00');
  }
  expect(await page.evaluate(()=>localStorage.getItem('kv-chemistry-uni-progress'))).toBeNull();
});
test('缺乘系数和非法输入均可订正，修改撤销当前核对状态',async({page})=>{
  await open(page);await enter(page,['-74.87','-679.35','-604.48','exothermic']);await check(page);
  await expect(page.locator('#formationFeedback')).toHaveAttribute('data-solved','false');
  await expect(page.locator('#formationProductsError')).not.toBeEmpty();
  await enter(page,cases['combustion-liquid']);await check(page);
  await expect(page.locator('#formationProgress')).toContainText('1/4');
  for(const invalid of ['', 'bad', '1e309', '.001']){
    await page.locator('#formationDelta').fill(invalid);
    await expect(page.locator('#formationProgress')).toContainText('0/4');
    await expect(page.locator('#formationWorked')).toBeHidden();
    await check(page);
    await expect(page.locator('#formationFeedback')).toHaveAttribute('data-solved','false');
    await expect(page.locator('#formationDeltaError')).not.toBeEmpty();
  }
  await enter(page,cases['combustion-liquid']);await check(page);
  await expect(page.locator('#formationFeedback')).toHaveAttribute('data-solved','true');
});
test('液气水数据与给定数量独立成算，三份记录连接赫斯关系',async({page})=>{
  await open(page);
  await expect(page.locator('#formationDataRows tr')).toHaveCount(5);
  await expect(page.locator('[data-species="water-l"]')).toContainText('-285.83');
  await expect(page.locator('[data-species="water-g"]')).toContainText('-241.83');
  await expect(page.locator('#formationSource')).toContainText('Chase');
  await expect(page.locator('#formationSource')).toContainText('298.15');
  const h={};for(const row of await page.locator('#formationDataRows tr').all())h[await row.getAttribute('data-species')]=Number(await row.locator('td').nth(1).innerText());
  expect(h['carbon-dioxide-g']+2*h['water-l']-h['methane-g']-2*h['oxygen-g']).toBeCloseTo(-890.31,8);
  expect(h['carbon-dioxide-g']+2*h['water-g']-h['methane-g']).toBeCloseTo(-802.31,8);
  expect(2*(h['water-g']-h['water-l'])).toBeCloseTo(88,8);
  for(const id of Object.keys(cases).slice(0,3)){await choose(page,id);await enter(page,cases[id]);await check(page);}
  await expect(page.locator('#formationHessNumbers')).toBeVisible();
  await expect(page.locator('#formationHessNumbers')).toContainText('-890.31 + 88.00 = -802.31');
  await page.locator('#formationDelta').fill('87.99');
  await expect(page.locator('#formationHessNumbers')).toBeHidden();
});
test('四份独立草稿、错误订正与相邻相对焓活动往返保持真实状态',async({page})=>{
  await open(page);await enter(page,cases['combustion-liquid']);await check(page);
  await choose(page,'combustion-vapor');await enter(page,['-74.87','-877.18','-800','exothermic']);await check(page);
  await choose(page,'combustion-liquid');await expect(page.locator('#formationDelta')).toHaveValue('-890.31');
  await expect(page.locator('#formationFeedback')).toHaveAttribute('data-solved','true');
  await page.getByRole('button',{name:'相对焓差模型',exact:true}).click();
  await page.locator('#h1Input').fill('100');await page.locator('#h2Input').fill('100');
  await expect(page.locator('#enthalpyDelta')).toHaveText('0.00 kJ');
  await page.getByRole('button',{name:'生成焓计算',exact:true}).click();
  await choose(page,'combustion-vapor');await expect(page.locator('#formationDelta')).toHaveValue('-800');
  await expect(page.locator('#formationFeedback')).toHaveAttribute('data-solved','false');
  await enter(page,cases['combustion-vapor']);await check(page);
  await expect(page.locator('#formationProgress')).toContainText('2/4');
});
test('键盘、四宽度、静止图形和DPR2保留记录与相邻P–V活动',async({page,browser})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await open(page);
  await choose(page,'water-cycle');await enter(page,cases['water-cycle']);await check(page);
  for(const width of [320,390,768,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('[data-tab="1"]').press('Space');
    await expect(page.locator('#pvWork')).toHaveText('+1.099 kJ');
    await page.locator('[data-tab="2"]').press('Enter');
    await expect(page.locator('#formationRecord')).toHaveValue('water-cycle');
    await expect(page.locator('#formationFeedback')).toHaveAttribute('data-solved','true');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    const picture=await page.locator('#mainCanvas').evaluate(c=>c.toDataURL());
    await page.waitForTimeout(100);expect(await page.locator('#mainCanvas').evaluate(c=>c.toDataURL())).toBe(picture);
  }
  expect(errors).toEqual([]);
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
  const p=await ctx.newPage();await p.goto(page.url());await p.locator('[data-tab="2"]').click();
  await p.getByRole('button',{name:'生成焓计算',exact:true}).click();await enter(p,cases['combustion-liquid']);await check(p);
  expect(await p.locator('#mainCanvas').evaluate(c=>Math.abs(c.width-2*c.getBoundingClientRect().width))).toBeLessThan(2);
  await ctx.close();
});
