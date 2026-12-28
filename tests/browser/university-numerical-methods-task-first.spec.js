const {test,expect} = require('@playwright/test');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/uni/numerical-methods.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href
  : '/math/uni/numerical-methods.html';

async function open(page) {
  await page.clock.install();
  await page.goto(topic);
}

async function answerAndContinue(page,index,answer) {
  await expect(page.locator('.quiz-q')).toContainText(`Q${index}.`);
  await page.locator('.quiz-opt').nth(answer).click();
  if(index<8) await page.getByRole('button',{name:'下一题'}).click();
  else await page.getByRole('button',{name:'查看结果'}).click();
}

test('四个模式支持语义页签方向键和首尾导航',async({page})=>{
  await open(page);
  const tabs=page.getByRole('tablist',{name:'数值分析模式'}).getByRole('tab');
  await expect(tabs).toHaveCount(4);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected','true');
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby',await tabs.nth(0).getAttribute('id'));
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected','true');
  await expect(page.locator('#panel h3')).toContainText('牛顿迭代法');
  await page.keyboard.press('End');
  await expect(tabs.nth(3)).toBeFocused();
  await expect(page.locator('#panel h3')).toContainText('练习');
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  await expect(page.locator('#panel h3')).toContainText('二分法');
});

test('三种算法都能先预测并获得即时可读反馈',async({page})=>{
  await open(page);
  await expect(page.locator('[data-prediction="bisection"]')).toBeVisible();
  await page.locator('[data-prediction="bisection"]').getByRole('button',{name:'保留左半段'}).click();
  await expect(page.locator('#bisection-feedback')).toContainText('还不对');
  const rightHalf=page.locator('[data-prediction="bisection"]').getByRole('button',{name:'保留右半段'});
  await rightHalf.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#bisection-feedback')).toContainText('正确');
  const bisectionCount=page.getByLabel('迭代次数 N',{exact:true});
  await bisectionCount.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#bisection-current')).toContainText('c=1.750');
  await expect(page.locator('#bisection-feedback')).toBeEmpty();
  await page.locator('[data-mode="newton"]').click();
  await page.locator('[data-prediction="newton"]').getByRole('button',{name:'向左'}).click();
  await expect(page.locator('#newton-feedback')).toContainText('正确');
  await expect(page.locator('#newton-feedback')).toContainText('1.636');
  const cosNewton=page.locator('#panel').getByRole('button',{name:'cos(x)−x'});
  await cosNewton.click();
  await page.locator('[data-prediction="newton"]').getByRole('button',{name:'向右'}).click();
  await expect(page.locator('#newton-feedback')).toContainText('正确');
  await expect(page.locator('#newton-feedback')).toContainText('0.755');
  await page.locator('[data-mode="integrate"]').click();
  const simpsonPrediction=page.locator('[data-prediction="integrate"]').getByRole('button',{name:'Simpson 法'});
  await simpsonPrediction.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#integrate-feedback')).toContainText('O(h⁴)');
  await expect(page.evaluate(()=>PageProgress.isDone('numerical-methods'))).resolves.toBe(false);
});

test('二分、牛顿和积分说明默认收起并可键盘展开',async({page})=>{
  await open(page);
  const sections=['#bisect-conditions','#newton-explanation','#integrate-explanation'];
  for(const [index,selector] of sections.entries()) {
    if(index===1) await page.locator('[data-mode="newton"]').click();
    if(index===2) await page.locator('[data-mode="integrate"]').click();
    const details=page.locator(selector);
    await expect(details).toBeVisible();
    await expect(details).not.toHaveAttribute('open','');
    if(index===0) {
      await expect(details).toContainText('x=0 无定义');
      await expect(details).toContainText('同号不等于无根');
    }
    await details.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(details).toHaveAttribute('open','');
  }
});

test('函数方法选项公开选择状态且所有范围输入连续更新读数',async({page})=>{
  await open(page);
  await expect(page.getByLabel('迭代次数 N',{exact:true})).toHaveValue('0');
  const bisect=page.getByLabel('迭代次数 N',{exact:true});
  expect((await bisect.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await bisect.focus();
  await page.keyboard.press('ArrowRight');
  await expect(bisect).toHaveValue('1');
  await expect(bisect).toBeFocused();
  await expect(page.locator('#biN-readout')).toHaveText('1 次');
  const selectedFunction=page.getByRole('button',{name:'cos(x)−x'});
  await selectedFunction.click();
  await expect(selectedFunction).toHaveAttribute('aria-pressed','true');

  await page.locator('[data-mode="newton"]').click();
  const newton=page.getByLabel('迭代次数 N',{exact:true});
  expect((await newton.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await newton.focus();
  await page.keyboard.press('ArrowRight');
  await expect(newton).toHaveValue('1');
  await expect(newton).toBeFocused();
  await expect(page.locator('#nwN-readout')).toHaveText('1 次');

  await page.locator('[data-mode="integrate"]').click();
  const interval=page.getByLabel('积分右端点 b',{exact:true});
  expect((await interval.boundingBox()).height).toBeGreaterThanOrEqual(44);
  const trapezoidBefore=await page.locator('#ig-trapezoid-value').textContent();
  await interval.focus();
  await page.keyboard.press('ArrowRight');
  await expect(interval).toBeFocused();
  await expect(page.locator('#igB-readout')).toContainText(`b=${Number(await interval.inputValue()).toFixed(2)}`);
  expect(await page.locator('#ig-trapezoid-value').textContent()).not.toBe(trapezoidBefore);
  const segments=page.getByLabel('分段数 N',{exact:true});
  expect((await segments.boundingBox()).height).toBeGreaterThanOrEqual(44);
  const trapezoidAtFour=await page.locator('#ig-trapezoid-value').textContent();
  await segments.focus();
  await page.keyboard.press('ArrowRight');
  await expect(segments).toHaveValue('5');
  await expect(segments).toBeFocused();
  await expect(page.locator('#igN-readout')).toHaveText('5');
  expect(await page.locator('#ig-trapezoid-value').textContent()).not.toBe(trapezoidAtFour);
  if(test.info().project.name==='mobile') {
    await segments.scrollIntoViewIfNeeded();
    const beforeTouch=await segments.inputValue();
    const bounds=await segments.boundingBox();
    await page.touchscreen.tap(bounds.x+bounds.width*.8,bounds.y+bounds.height/2);
    expect(await segments.inputValue()).not.toBe(beforeTouch);
    await expect(page.locator('#igN-readout')).toHaveText(await segments.inputValue());
  }
  const simpson=page.getByRole('button',{name:'Simpson 法',exact:true});
  await simpson.click();
  await expect(simpson).toHaveAttribute('aria-pressed','true');
});

test('答题后反馈保留到主动下一题且未达门槛不记录完成',async({page})=>{
  await open(page);
  await page.locator('[data-mode="quiz"]').click();
  await page.locator('.quiz-opt').nth(0).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#fb')).toContainText('错误');
  await page.clock.fastForward(5000);
  await expect(page.locator('.quiz-q')).toContainText('Q1.');
  await expect(page.locator('#fb')).toContainText('误差');
  await page.getByRole('button',{name:'下一题'}).click();
  await answerAndContinue(page,2,0);
  await answerAndContinue(page,3,1);
  await answerAndContinue(page,4,1);
  await answerAndContinue(page,5,0);
  await answerAndContinue(page,6,1);
  await answerAndContinue(page,7,0);
  await answerAndContinue(page,8,0);
  await expect(page.locator('#panel')).toContainText('4 / 8');
  await expect(page.locator('#panel')).toContainText('再练练');
  await expect(page.evaluate(()=>PageProgress.isDone('numerical-methods'))).resolves.toBe(false);
});

test('五题正确后由学习者查看结果并沿用原进度键',async({page})=>{
  await open(page);
  await page.locator('[data-mode="quiz"]').click();
  for(const [index,answer] of [1,0,1,1,1,0,0,0].entries()) {
    await expect(page.locator('.quiz-q')).toContainText(`Q${index+1}.`);
    await page.locator('.quiz-opt').nth(answer).click();
    if(index<7) await page.getByRole('button',{name:'下一题'}).click();
  }
  await expect(page.getByRole('button',{name:'查看结果'})).toBeVisible();
  await expect(page.evaluate(()=>PageProgress.isDone('numerical-methods'))).resolves.toBe(false);
  await page.getByRole('button',{name:'查看结果'}).click();
  await expect(page.locator('#panel')).toContainText('5 / 8');
  await expect(page.evaluate(()=>PageProgress.isDone('numerical-methods'))).resolves.toBe(true);
});

test('320px 与 1280px 首态截图显示任务且页面无横向溢出',async({page},testInfo)=>{
  const width=testInfo.project.name==='mobile'?320:1280;
  await page.setViewportSize({width,height:800});
  await open(page);
  const initial=await page.evaluate(()=>({
    width:innerWidth,
    scrollWidth:document.documentElement.scrollWidth,
    height:document.documentElement.scrollHeight,
    panelBeforeCanvas:document.querySelector('#panel').getBoundingClientRect().top<document.querySelector('.canvas-wrap').getBoundingClientRect().top,
    panelOverflowY:getComputedStyle(document.querySelector('#panel')).overflowY,
    taskVisible:(()=>{const r=document.querySelector('[data-prediction="bisection"]').getBoundingClientRect();return r.top<innerHeight&&r.bottom>0;})(),
    text:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.top<innerHeight&&r.bottom>0&&!e.children.length;}).map(e=>e.innerText||'').join(' ').replace(/\s+/g,' ').trim().length
  }));
  expect(initial.scrollWidth).toBeLessThanOrEqual(width);
  expect(initial.taskVisible).toBe(true);
  if(width===320) { expect(initial.panelBeforeCanvas).toBe(true); expect(initial.panelOverflowY).toBe('visible'); }
  for(const button of await page.locator('[data-prediction] button').all()) expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await page.screenshot({path:`docs/plans/interaction-redesign/images/university-numerical-methods-${width}-2026-12-28.png`,fullPage:true});
  console.log(`numerical-methods ${JSON.stringify(initial)}`);
});
