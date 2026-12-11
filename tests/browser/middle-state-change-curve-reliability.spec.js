const {test,expect}=require('@playwright/test');
const topic=process.env.KV_PUBLISHED_BASE_URL?new URL('physics/middle/state-change.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href:'/physics/middle/state-change.html';
async function enter(page){await page.goto(topic);await page.getByText('📈 熔化与凝固',{exact:true}).click();await expect(page.locator('#controlPanel h3')).toContainText('熔化与凝固曲线');}
async function frames(page,n=3){await page.evaluate(n=>new Promise(resolve=>{function tick(){if(--n<=0)resolve();else requestAnimationFrame(tick);}requestAnimationFrame(tick);}),n);}
test('曲线控制在播放帧之间保留真实按钮，正常开始暂停可用',async({page})=>{
 await enter(page);const button=page.locator('#controlPanel .btn-action').first(),original=await button.elementHandle();await frames(page);expect(await original.evaluate(e=>e.isConnected)).toBe(true);await button.click();await expect(button).toContainText('暂停');await expect.poll(async()=>Number(await page.locator('#curveTime').innerText())).toBeGreaterThan(0);await frames(page);expect(await original.evaluate(e=>e.isConnected)).toBe(true);const quiet=await page.locator('#curveStatus').evaluate(e=>new Promise(resolve=>{const text=e.textContent;let mutations=0,left=16;const observer=new MutationObserver(records=>{mutations+=records.length});observer.observe(e,{childList:true,subtree:true,characterData:true});function tick(){if(--left>0)return requestAnimationFrame(tick);observer.disconnect();resolve({mutations,sameText:e.textContent===text});}requestAnimationFrame(tick);}));expect(quiet).toEqual({mutations:0,sameText:true});await button.click();await expect(button).toContainText('继续');const time=await page.locator('#curveTime').innerText();await frames(page,8);await expect(page.locator('#curveTime')).toHaveText(time);expect(await page.evaluate(()=>localStorage.getItem('kv-physics-middle-progress'))).toBeNull();
});
test('正常阶段步进呈现加热和冷却的两处恒温平台及物态区别',async({page})=>{
 await enter(page);await page.locator('#curveNext').click();await expect(page.locator('#curveTemperature')).toHaveText('0.0');await expect(page.locator('#curvePhase')).toContainText('熔化');await page.locator('#curveNext').click();await expect(page.locator('#curveTemperature')).toHaveText('0.0');await expect(page.locator('#curvePhase')).toContainText('液态升温');await page.locator('#curveNext').click();await expect(page.locator('#curveTemperature')).toHaveText('100.0');await expect(page.locator('#curvePhase')).toContainText('沸腾');await page.locator('#curveNext').click();await expect(page.locator('#curveTemperature')).toHaveText('100.0');await expect(page.locator('#curvePhase')).toContainText('气态升温');await page.locator('#curveNext').click();await expect(page.locator('#curveTemperature')).toHaveText('120.0');await expect(page.locator('#curveStatus')).toContainText('演示完成');await page.locator('#curveCool').click();await expect(page.locator('#curveTemperature')).toHaveText('120.0');await page.locator('#curveNext').click();await expect(page.locator('#curvePhase')).toContainText('液化');await expect(page.locator('#curveTemperature')).toHaveText('100.0');await page.locator('#curveNext').click();await expect(page.locator('#curvePhase')).toContainText('液态降温');await page.locator('#curveNext').click();await expect(page.locator('#curvePhase')).toContainText('凝固');await expect(page.locator('#curveTemperature')).toHaveText('0.0');await page.locator('#curveNext').click();await expect(page.locator('#curvePhase')).toContainText('固态降温');await page.locator('#curveNext').click();await expect(page.locator('#curveTemperature')).toHaveText('-10.0');expect(await page.evaluate(()=>localStorage.getItem('kv-physics-middle-progress'))).toBeNull();
});
test('320px温度与曲线参数的完整标签数值及范围控制都在面板内',async({page})=>{
 await page.setViewportSize({width:320,height:900});await page.goto(topic);for(const mode of['thermometer','curve']){if(mode==='curve')await page.getByText('📈 熔化与凝固',{exact:true}).click();const rows=await page.locator('#controlPanel .slider-row').evaluateAll(nodes=>nodes.map(row=>{const panel=row.closest('.panel'),p=panel.getBoundingClientRect(),v=row.querySelector('.val').getBoundingClientRect(),i=row.querySelector('input').getBoundingClientRect();return{valueInside:v.left>=p.left&&v.right<=p.right,inputInside:i.left>=p.left&&i.right<=p.right,usable:i.width>=180,associated:row.querySelector('label').control===row.querySelector('input'),internalOverflow:panel.scrollWidth>panel.clientWidth+1};}));expect(rows.length).toBeGreaterThan(0);for(const row of rows)expect(row).toEqual({valueInside:true,inputInside:true,usable:true,associated:true,internalOverflow:false});if(mode==='curve'){expect(await page.locator('#mainCanvas').evaluate(c=>c.width/c.clientWidth)).toBeLessThan(1.1);expect(await page.locator('.kv-nav').evaluate(e=>getComputedStyle(e).position)).toBe('absolute');}}
});

test('正常真实播放在冷热方向都经过恒温平台并停止于末端',async({page})=>{
 test.setTimeout(45000);await enter(page);
 for(const mode of ['heat','cool']){
  await page.locator(mode==='heat'?'#curveHeat':'#curveCool').click();
  await page.locator('#curveSpeed').fill('3');await page.locator('#curveToggle').click();
  await expect(page.locator('#curvePhase')).toContainText(mode==='heat'?'熔化':'液化');
  await expect(page.locator('#curveTemperature')).toHaveText(mode==='heat'?'0.0':'100.0');
  await expect(page.locator('#curvePhase')).toContainText(mode==='heat'?'沸腾':'凝固',{timeout:6500});
  await expect(page.locator('#curveTemperature')).toHaveText(mode==='heat'?'100.0':'0.0');
  await expect(page.locator('#curveStatus')).toContainText('演示完成',{timeout:6500});
  await expect(page.locator('#curveTemperature')).toHaveText(mode==='heat'?'120.0':'-10.0');
  await expect(page.locator('#curveToggle')).toBeDisabled();await expect(page.locator('#curveNext')).toBeDisabled();
 }
});
test('正常键盘控制、离开暂停、返回保留及重置不改历史',async({page})=>{
 await page.goto(topic);const before=await page.evaluate(()=>JSON.stringify({...localStorage}));
 const tab=page.getByRole('button',{name:'📈 熔化与凝固',exact:true});await tab.focus();await page.keyboard.press('Enter');
 await expect(tab).toHaveAttribute('aria-pressed','true');
 await page.locator('#curveToggle').focus();await page.keyboard.press('Space');await expect(page.locator('#curveToggle')).toBeFocused();
 await expect.poll(async()=>Number(await page.locator('#curveTime').innerText())).toBeGreaterThan(0);
 await page.keyboard.press('Space');await expect(page.locator('#curveToggle')).toBeFocused();
 const time=await page.locator('#curveTime').innerText();
 await page.getByRole('button',{name:'🌡️ 温度计',exact:true}).click();await frames(page,8);await tab.click();await expect(page.locator('#curveTime')).toHaveText(time);await expect(page.locator('#curveStatus')).toContainText('已暂停');
 await page.locator('#curveCool').click();await page.locator('#curveNext').click();await page.locator('#curveReset').click();await expect(page.locator('#curveTime')).toHaveText('0.00');await expect(page.locator('#curveTemperature')).toHaveText('120.0');await expect(page.locator('#curveCool')).toHaveAttribute('aria-pressed','true');
 expect(await page.evaluate(()=>JSON.stringify({...localStorage}))).toBe(before);
});
test('正常温度计范围和其余两模式可继续使用且无脚本错误',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(topic);
 await page.getByLabel('目标温度').fill('110');await expect(page.locator('#thermVal')).toHaveText('110°C');await expect(page.locator('#thermV')).toContainText('相对快慢');await expect(page.locator('#controlPanel')).not.toContainText('m/s');
 await page.getByRole('button',{name:'🔬 物态变化',exact:true}).click();await expect(page.locator('#controlPanel h3')).toContainText('六种物态变化');
 await page.getByRole('button',{name:'🎯 知识闯关',exact:true}).click();await expect(page.locator('#controlPanel')).toContainText('知识');
 await page.getByRole('button',{name:'📈 熔化与凝固',exact:true}).click();await expect(page.locator('#controlPanel')).toContainText('不是实测数据');expect(errors).toEqual([]);
});
test('本地虚拟时钟核旧倍率结算、暂停和大步前进不丢阶段',async({page})=>{
 test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'具名本地虚拟时钟情境');await page.clock.install();await enter(page);
 await page.locator('#curveToggle').click();await page.clock.runFor(1000);await page.locator('#curveSpeed').fill('3');
 let t=Number(await page.locator('#curveTime').innerText());expect(t).toBeGreaterThanOrEqual(.9);expect(t).toBeLessThan(1.5);
 await page.clock.runFor(1000);await page.locator('#curveToggle').click();t=Number(await page.locator('#curveTime').innerText());expect(t).toBeGreaterThanOrEqual(3.8);expect(t).toBeLessThan(4.6);
 await page.clock.runFor(60000);expect(Number(await page.locator('#curveTime').innerText())).toBe(t);
 await page.locator('#curveToggle').click();await page.clock.runFor(10000);await expect(page.locator('#curveStatus')).toContainText('演示完成');await expect(page.locator('#curveTemperature')).toHaveText('120.0');
});
test('本地新模型缺失有明确失败说明且其他模式可用',async({page})=>{
 test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'具名本地资源故障情境');await page.route('**/assets/state-change-curve-model.js',r=>r.abort());const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await enter(page);await expect(page.getByRole('status')).toContainText('模型未能加载');await expect(page.locator('#curveTemperature')).toHaveCount(0);
 await page.getByRole('button',{name:'🌡️ 温度计',exact:true}).click();await expect(page.getByLabel('目标温度')).toBeVisible();expect(errors).toEqual([]);
});
test('本地静态文件直接打开可加载模型并正常步进',async({page})=>{
 test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'具名本地file兼容情境');const path=require('node:path');await page.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../../physics/middle/state-change.html')).href);
 await page.getByRole('button',{name:'📈 熔化与凝固',exact:true}).click();await page.locator('#curveNext').click();await expect(page.locator('#curvePhase')).toContainText('熔化');
});
test('本地发布子路径按相对依赖加载曲线',async({page})=>{
 test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'具名本地发布子路径情境');const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'../..');
 await page.route('**/nested/**',async r=>{const rel=new URL(r.request().url()).pathname.slice('/nested/'.length),file=path.resolve(root,rel);if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return r.fulfill({status:404,body:'missing'});return r.fulfill({path:file});});
 await page.goto('/nested/physics/middle/state-change.html');await page.getByRole('button',{name:'📈 熔化与凝固',exact:true}).click();await page.locator('#curveNext').click();await expect(page.locator('#curvePhase')).toContainText('熔化');
});
test('本地显式隐藏事件暂停且返回不补跑',async({page})=>{
 test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'具名本地可见性模拟情境');await page.clock.install();await enter(page);await page.locator('#curveToggle').click();await page.clock.runFor(1000);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});const time=await page.locator('#curveTime').innerText();await page.clock.runFor(60000);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));});await expect(page.locator('#curveTime')).toHaveText(time);await expect(page.locator('#curveStatus')).toContainText('已暂停');
});

test('正常视口改变保留曲线进程与按钮且图中文字不再整幅缩小',async({page})=>{
 await enter(page);await page.locator('#curveNext').click();const button=await page.locator('#curveToggle').elementHandle();
 for(const width of [640,320,1280]){await page.setViewportSize({width,height:900});await frames(page);await expect(page.locator('#curveTime')).toHaveText('2.00');await expect(page.locator('#curvePhase')).toContainText('熔化');expect(await button.evaluate(e=>e.isConnected)).toBe(true);expect(await page.locator('#mainCanvas').evaluate(c=>Math.abs(c.width-c.clientWidth))).toBeLessThan(2);}
});
