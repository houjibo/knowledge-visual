const {test, expect} = require('@playwright/test');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
async function visit(page) {
  await page.goto('/physics/middle/simple-machines.html');
  await expect(page.locator('.tabs button.tab[data-mode=lever]')).toHaveAttribute('aria-pressed','true');
}
async function press(page, selector, key='Enter') {
  await page.locator(selector).focus(); await page.keyboard.press(key);
}
test.describe('初中杠杆新手挑战与旧模式兼容', () => {
  test('先猜再看，边界调平、理由订正和自由实验独立', async ({page}) => {
    await visit(page); await expect(page.locator('#leverExperience')).toBeVisible();
    await expect(page.locator('#leverReason')).toBeHidden();
    await press(page,'[data-guess=right]');
    await expect(page.locator('#leverFeedback')).toContainText('左端');
    await expect(page.locator('#leverFirstGuess')).toContainText('右端');
    const explanation=page.locator('#leverReason');
    await expect(explanation).toBeVisible();
    await expect(explanation).toHaveJSProperty('open',false);
    await explanation.locator('summary').click();
    await expect(page.locator('#leverMomentBars')).toContainText('80.0 N·m');
    await expect(page.locator('#leverMomentBars')).toContainText('60.0 N·m');
    expect(await page.locator('#leverMomentBars i').nth(0).evaluate(el=>el.style.width)).toBe('100%');
    expect(await page.locator('#leverMomentBars i').nth(1).evaluate(el=>el.style.width)).toBe('75%');
    await expect(page.locator('#leverBalanceNext')).toBeDisabled();
    await press(page,'[data-lever-position="20"]','ArrowLeft');
    await expect(page.locator('[data-lever-position="15"]')).toBeFocused();
    await press(page,'[data-lever-position="15"]','ArrowLeft');
    await expect(page.locator('[data-lever-position="10"]')).toBeFocused();
    await expect(page.locator('#leverFeedback')).toContainText('右端下沉');
    await expect(page.locator('#leverBalanceNext')).toBeDisabled();
    await press(page,'[data-lever-position="10"]','ArrowRight');
    await expect(page.locator('[data-lever-position="15"]')).toBeFocused();
    await expect(page.locator('#leverBalanceNext')).toBeEnabled();
    await press(page,'[data-lever-position="15"]','ArrowRight');
    await expect(page.locator('[data-lever-position="20"]')).toBeFocused();
    await expect(page.locator('#leverBalanceNext')).toBeDisabled();
    await page.locator('[data-lever-position="15"]').click();
    await press(page,'#leverBalanceNext');
    await page.locator('[data-transfer-position="10"]').click();
    await expect(page.locator('[data-transfer-position="10"]')).toBeFocused();
    await page.locator('[data-reason=force]').click();
    await page.locator('#leverTransferCheck').click();
    await expect(page.locator('#leverTransferFeedback')).toContainText('位置对了');
    await expect(page.locator('#leverTransferCheck')).toBeDisabled();
    await page.locator('[data-transfer-position="5"]').click();
    await expect(page.locator('#leverTransferFeedback')).toBeHidden();
    await page.locator('[data-transfer-position="10"]').click();
    await page.locator('[data-reason=moments]').click();
    await page.locator('#leverTransferCheck').click();
    await expect(page.locator('#leverComplete')).toBeVisible();
    await expect(page.locator('#leverComplete').locator('..')).toContainText('首答位置 1.0 m');
    await expect(page.locator('#leverComplete').locator('..')).toContainText('两边一样重');
    await page.locator('#leverModeFree').click();
    expect(await page.locator('#leverFreeForceLeft').inputValue()).toBe('50');
    expect(await page.locator('#leverFreeForceRight').inputValue()).toBe('100');
    expect(await page.locator('#leverFreeArmLeft').inputValue()).toBe('2.0');
    expect(await page.locator('#leverFreeArmRight').inputValue()).toBe('1.0');
    await page.locator('#leverFreeArmLeft').fill('5');
    await page.locator('#leverModeGuided').click();
    await expect(page.locator('#leverComplete')).toBeVisible();
    expect(await page.evaluate(()=>Object.keys(localStorage))).toEqual([]);
  });
  test('连续探索五个参数保持焦点，半牛米差值正确', async ({page}) => {
    await visit(page); await page.locator('#leverModeFree').click();
    for (const id of ['#leverFreePivot','#leverFreeForceLeft','#leverFreeForceRight','#leverFreeArmLeft','#leverFreeArmRight']) await expect(page.locator(id)).toBeVisible();
    const pivot=page.locator('#leverFreePivot');
    await expect(pivot).toHaveAttribute('min','5');await expect(pivot).toHaveAttribute('max','25');
    await pivot.focus(); await page.keyboard.press('ArrowRight'); await expect(pivot).toBeFocused();
    await page.keyboard.press('ArrowRight'); await expect(pivot).toBeFocused();
    await expect(pivot).toHaveValue('22');
    await expect(page.locator('#leverFreePivotValue')).toHaveText('2.2 m / 3.0 m');
    await page.locator('#leverFreeForceLeft').fill('15');
    await page.locator('#leverFreeForceRight').fill('10');
    await page.locator('#leverFreeArmLeft').fill('0.7');
    await page.locator('#leverFreeArmRight').fill('1');
    await expect(page.locator('#leverFreeStatus')).toContainText('左端');
    await expect(page.locator('#leverFreeMomentLeft')).toHaveText('10.5');
    await expect(page.locator('#leverFreeMomentRight')).toHaveText('10.0');
    await page.locator('#leverFreePivot').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#leverFreePivot')).toBeFocused();
    await expect(page.locator('#leverFreePivot')).toHaveValue('8');
    await expect(page.locator('#leverFreePivotValue')).toHaveText('0.8 m / 1.7 m');
    await expect(page.locator('#leverFreeArmLeft')).toHaveValue('0.8');
    await expect(page.locator('#leverFreeArmRight')).toHaveValue('0.9');
    await expect(page.locator('#leverDiagram')).toHaveAttribute('aria-label', /左侧 15 牛，距支点 0.8 米。右侧 10 牛，距支点 0.9 米。/);
    await expect(page.locator('#leverFreeMomentLeft')).toHaveText('12.0');
    await expect(page.locator('#leverFreeMomentRight')).toHaveText('9.0');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#leverFreePivot')).toBeFocused();
    await expect(page.locator('#leverFreePivot')).toHaveValue('9');
    await expect(page.locator('#leverFreePivotValue')).toHaveText('0.9 m / 1.7 m');
    await expect(page.locator('#leverFreeArmLeft')).toHaveValue('0.9');
    await expect(page.locator('#leverFreeArmRight')).toHaveValue('0.8');
    await expect(page.locator('#leverDiagram')).toHaveAttribute('aria-label', /左侧 15 牛，距支点 0.9 米。右侧 10 牛，距支点 0.8 米。/);
    await expect(page.locator('#leverFreeMomentLeft')).toHaveText('13.5');
    await expect(page.locator('#leverFreeMomentRight')).toHaveText('8.0');
    const invalid=await page.locator('#leverFreeArmLeft').evaluate(el=>{el.value='0.4';el.dispatchEvent(new Event('input',{bubbles:true}));return [el.value,el.getAttribute('aria-invalid')];});
    expect(invalid).toEqual(['0.4','true']);
    await expect(page.locator('#leverFreeFeedback')).toContainText('0.5');
    await page.locator('#leverFreeArmLeft').fill('0.5');
    await page.locator('#leverFreeArmRight').fill('0.5');
    await expect(pivot).toBeDisabled();
    await expect(page.locator('#leverFreePivotHelp')).toContainText('不能移动');
    await page.locator('#leverFreeArmLeft').fill('0.6');
    await expect(pivot).toBeEnabled();
    await expect(pivot).toHaveAttribute('min','5');await expect(pivot).toHaveAttribute('max','6');
  });
  test('四个旧模式与原练习继续可用', async ({page}) => {
    await visit(page);
    for(const mode of ['pulley','pulley-group','efficiency','quiz']){
      await press(page,'.tabs button[data-mode='+mode+']');
      await expect(page.locator('.tabs button[data-mode='+mode+']')).toHaveAttribute('aria-pressed','true');
      await expect(page.locator('#leverExperience')).toBeHidden();
      await expect(page.locator('#panel')).toBeVisible();
    }
    await page.locator('.tabs button[data-mode=quiz]').click();
    await expect(page.locator('.quiz-opt').first()).toHaveAttribute('role','radio');
    await expect(page.locator('.quiz-opt').first()).toHaveAttribute('tabindex','0');
    for(let i=0;i<4;i++) await page.locator('.quiz').nth(i).locator('.quiz-opt[data-correct=true]').click();
    await expect(page.locator('.quiz-fb').last()).toContainText('完成记录已保存');
    await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('kv-physics-middle-progress')||'{}')['simple-machines'])).toBeTruthy();
  });
  test('手机触摸或键盘操作无横向溢出', async ({page}) => {
    await page.setViewportSize({width:390,height:844}); await visit(page);
    await page.locator('#leverModeFree').click();
    const target=page.locator('#leverFreeArmLeft');
    const box=await target.boundingBox(); expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(38);
    await page.setViewportSize({width:320,height:640}); await page.locator('#leverModeGuided').click();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    await page.locator('[data-guess=right]').click();
    await expect(page.locator('#leverFeedback')).toContainText('左端');
  });
  test('桌面缩放等效窄视口、手机二倍页面缩放与减少动态设置下仍可操作', async ({page},testInfo) => {
    await page.setViewportSize(testInfo.project.name==='mobile'?{width:390,height:844}:{width:640,height:800});
    await page.emulateMedia({reducedMotion:'reduce'});
    await visit(page);
    if(testInfo.project.name==='mobile'){
      const client=await page.context().newCDPSession(page);
      await client.send('Emulation.setPageScaleFactor',{pageScaleFactor:2});
      await expect.poll(()=>page.evaluate(()=>visualViewport.scale)).toBe(2);
      await client.detach();
    }
    const mode=page.locator('#leverModeFree');
    if(testInfo.project.name==='mobile'){
      await mode.focus();
      await page.keyboard.press('Enter');
    }else await mode.click();
    const control=page.locator('#leverFreeArmLeft');
    await expect(control).toBeVisible();
    expect(await page.evaluate(()=>Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)<=innerWidth)).toBeTruthy();
    expect(await control.evaluate(el=>getComputedStyle(el).transitionProperty)).toBe('none');
    await control.fill('2.1');
    await expect(control).toHaveValue('2.1');
    await expect(page.locator('#leverFreePivotValue')).toContainText('2.1 m');
    expect(await page.evaluate(()=>Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)<=innerWidth)).toBeTruthy();
  });
  test('极值力值与力臂在窄屏内保持同步显示', async ({page}) => {
    await page.setViewportSize({width:320,height:640});
    await visit(page);
    await page.locator('#leverModeFree').click();
    const forceLeft=page.locator('#leverFreeForceLeft');
    const forceRight=page.locator('#leverFreeForceRight');
    await forceLeft.focus();
    await page.keyboard.press('End');
    await forceRight.focus();
    await page.keyboard.press('Home');
    await expect(forceLeft).toHaveValue('200');
    await expect(forceRight).toHaveValue('10');
    await expect(page.locator('#leverLeftForceLabel')).toHaveText('200 N');
    await expect(page.locator('#leverRightForceLabel')).toHaveText('10 N');
    await page.locator('#leverFreeArmLeft').fill('3.0');
    await page.locator('#leverFreeArmRight').fill('0.5');
    await expect(page.locator('#leverFreeMomentLeft')).toHaveText('600.0');
    await expect(page.locator('#leverFreeMomentRight')).toHaveText('5.0');
    await expect(page.locator('#leverDiagram')).toHaveAttribute('aria-label', /左侧 200 牛，距支点 3.0 米。右侧 10 牛，距支点 0.5 米。/);
    expect(await page.evaluate(()=>Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)<=innerWidth)).toBeTruthy();
  });
  test('SVG 砝码支持直接拖到刻度并同步平衡反馈',async ({page},testInfo)=>{
    await page.setViewportSize({width:390,height:844});await visit(page);await page.locator('[data-guess=even]').click();
    const from=await page.locator('#leverLeftWeight').boundingBox();
    const to=await page.locator('#leverTicks [data-side=left][data-value="15"]').boundingBox();
    const start={x:from.x+from.width/2,y:from.y+from.height/2},end={x:to.x+to.width/2,y:start.y};
    if(testInfo.project.name==='mobile'){
      const client=await page.context().newCDPSession(page);
      await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});
      await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[end]});
      await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await client.detach();
    }else{
      await page.mouse.move(start.x,start.y);await page.mouse.down();await page.mouse.move(end.x,end.y,{steps:6});await page.mouse.up();
    }
    await expect(page.locator('#leverBalanceNext')).toBeEnabled();
    await expect(page.locator('#leverFeedback')).toContainText('平衡');
    await page.locator('#leverTicks [data-side=left][data-value="10"]').click();
    await expect(page.locator('#leverBalanceNext')).toBeDisabled();
    await expect(page.locator('#leverFeedback')).toContainText('右端下沉');
    if(testInfo.project.name==='mobile'){
      const weight=await page.locator('#leverLeftWeight').boundingBox();
      const tick=await page.locator('#leverTicks [data-side=left][data-value="15"]').boundingBox();
      const start={x:weight.x+weight.width/2,y:weight.y+weight.height/2};
      const client=await page.context().newCDPSession(page);
      await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});
      await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:tick.x+tick.width/2,y:start.y}]});
      await client.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
      await expect(page.locator('#leverLeftReading')).toContainText('1.0 m');
      await expect(page.locator('#leverBalanceNext')).toBeDisabled();
      await expect(page.locator('#leverFeedback')).toContainText('右端下沉');
      await page.evaluate(()=>scrollTo(0,0));
      await page.waitForTimeout(50);
      const scrollWeight=await page.locator('#leverLeftWeight').boundingBox();
      const scrollStart={x:scrollWeight.x+scrollWeight.width/2,y:scrollWeight.y+scrollWeight.height/2};
      const scrollBefore=await page.evaluate(()=>scrollY);
      await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[scrollStart]});
      await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:scrollStart.x,y:scrollStart.y-90}]});
      await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(scrollBefore);
      await expect(page.locator('#leverLeftReading')).toContainText('1.0 m');
      await client.detach();
    }
  });
  test('自由集星去重，重置不清除闯关进度',async ({page})=>{
    await visit(page);await page.locator('[data-guess=right]').click();
    await page.locator('[data-lever-position="15"]').click();await page.locator('#leverBalanceNext').click();
    await page.locator('#leverModeFree').click();
    const stars=page.locator('#leverFreePrizes .lv-sr');
    await page.locator('#leverTicks [data-side=left][data-value="15"]').click();
    await page.locator('#leverTicks [data-side=left][data-value="20"]').click();
    await expect(stars).toHaveText('已收集 1 种');
    await page.locator('#leverTicks [data-side=left][data-value="15"]').click();
    await page.locator('#leverTicks [data-side=left][data-value="20"]').click();
    await expect(stars).toHaveText('已收集 1 种');
    await page.locator('#leverFreeForceLeft').fill('100');
    await page.locator('#leverTicks [data-side=left][data-value="10"]').click();
    await expect(stars).toHaveText('已收集 2 种');
    await page.locator('#leverFreeForceRight').fill('50');
    await page.locator('#leverTicks [data-side=right][data-value="20"]').click();
    await expect(stars).toHaveText('已收集 3 种');
    await page.locator('#leverModeGuided').click();
    await expect(page.locator('#leverTaskPanel h2')).toHaveText('这次右边更轻');
    await page.locator('#leverModeFree').click();
    await expect(stars).toHaveText('已收集 3 种');
    await page.locator('#leverFreeReset').click();
    await expect(stars).toHaveText('已收集 0 种');
    await expect(page.locator('#leverFreeArmLeft')).toHaveValue('2.0');
    await page.locator('#leverModeGuided').click();
    await expect(page.locator('#leverTaskPanel h2')).toHaveText('这次右边更轻');
  });
  test('拒写存储不显示已记录完成', async ({page}) => {
    await page.addInitScript(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='kv-physics-middle-progress')throw new DOMException('blocked','QuotaExceededError');return original.call(this,k,v);};});
    await visit(page); await page.locator('.tabs button[data-mode=quiz]').click();
    for(let i=0;i<4;i++) await page.locator('.quiz').nth(i).locator('.quiz-opt[data-correct=true]').click();
    await expect(page.locator('.quiz-fb').last()).toContainText('本次已达标');
    await expect(page.locator('.quiz-fb').last()).toContainText('未保存');
    await expect(page.locator('.quiz-fb').last()).not.toContainText('已记录完成');
    expect(await page.evaluate(()=>localStorage.getItem('kv-physics-middle-progress'))).toBeNull();
  });
  test('存储恢复后重试并核验真实落盘', async ({page}) => {
    await page.addInitScript(()=>{
      const original=Storage.prototype.setItem;
      window.__restoreProgressWrite=()=>{Storage.prototype.setItem=original;};
      Storage.prototype.setItem=function(k,v){if(k==='kv-physics-middle-progress')throw new DOMException('temporarily blocked','QuotaExceededError');return original.call(this,k,v);};
    });
    await visit(page); await page.locator('.tabs button[data-mode=quiz]').click();
    for(let i=0;i<3;i++) await page.locator('.quiz').nth(i).locator('.quiz-opt[data-correct=true]').click();
    const feedback=page.locator('.quiz-fb').nth(2);
    await expect(feedback).toHaveAttribute('role','status');
    await expect(feedback).toContainText('本次已达标');
    await expect(feedback).toContainText('未保存');
    const retry=feedback.locator('.quiz-save-retry');
    await expect(retry).toBeVisible();
    const retrySize=await retry.boundingBox();
    expect(retrySize.width).toBeGreaterThanOrEqual(44);
    expect(retrySize.height).toBeGreaterThanOrEqual(44);
    expect(retrySize.y).toBeGreaterThanOrEqual(0);
    expect(retrySize.y+retrySize.height).toBeLessThanOrEqual(await page.evaluate(()=>innerHeight));
    expect(await page.evaluate(()=>localStorage.getItem('kv-physics-middle-progress'))).toBeNull();
    await retry.focus();
    await expect(retry).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(feedback).toContainText('仍未保存');
    await expect(retry).toBeVisible();
    const restored=await page.evaluate(()=>{
      window.__restoreProgressWrite();
      try{localStorage.setItem('lever-retry-probe','ready');const value=localStorage.getItem('lever-retry-probe');localStorage.removeItem('lever-retry-probe');return value;}
      catch(error){return error.name+': '+error.message;}
    });
    expect(restored).toBe('ready');
    await retry.focus();
    await page.keyboard.press('Enter');
    await expect(feedback).toContainText('完成记录已保存');
    expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('kv-physics-middle-progress')||'{}')['simple-machines'])).toBeTruthy();
  });
  test('互动模型缺失时保留单位、静态说明和返回链接',async ({page})=>{
    await page.route('**/physics/middle/assets/lever-model.js',route=>route.abort());
    await page.goto('/physics/middle/simple-machines.html');
    await expect(page.locator('#leverFallback')).toBeVisible();
    await expect(page.locator('#leverFallback')).toContainText('每格 0.1 m');
    await expect(page.locator('#leverFallback')).toContainText('力 × 力臂');
    await expect(page.locator('#leverFallback a')).toHaveAttribute('href','../../index.html');
    await expect(page.locator('#leverExperience')).toBeHidden();
  });
  test('从本地文件打开仍可完成首个预测',async ({page})=>{
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(pathToFileURL(path.resolve('physics/middle/simple-machines.html')).href);
    await expect(page.locator('#leverExperience')).toBeVisible();
    await page.locator('[data-guess=right]').click();
    await expect(page.locator('#leverFeedback')).toContainText('左端下沉');
    expect(errors).toEqual([]);
  });
});
