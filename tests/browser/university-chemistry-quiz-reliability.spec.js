const {test,expect}=require('@playwright/test');
const base=(process.env.KV_PUBLISHED_BASE_URL||'').replace(/\/$/,''),answers=[0,1,2,1,2,1],key='kv-chemistry-uni-progress';
async function open(page){await page.goto(base+'/chemistry/uni/thermodynamics.html');await page.locator('[data-tab="3"]').press('Enter');}
async function choose(page,index){await page.locator('#quiz3 .quiz-opt').nth(index).press('Space');}
async function finish(page,correct=true){for(let i=0;i<6;i++){await choose(page,correct?answers[i]:(answers[i]+1)%4);if(i<5)await page.locator('#quizNext').press('Enter');}}
test.beforeEach(async({page},info)=>{if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});});
test('题设限定功约定、组成和状态，第一定律单选不含等价答案',async({page})=>{
 await open(page);await expect(page.locator('#quiz3 .quiz-opt')).toHaveCount(4);
 for(let i=0;i<6;i++){
  const question=page.locator('#quiz3 .quiz-q');
  if(i===1){await expect(question).toContainText('封闭');await expect(question).toContainText('对外做功');await expect(question).toContainText('动能和势能');await expect(page.locator('#quiz3 .quiz-opt')).toHaveText(['A. ΔU = Q + W','B. ΔU = Q − W','C. ΔU = W − Q','D. ΔU = −Q − W']);}
  if(i===2){await expect(question).toContainText('组成');await expect(question).toContainText('物质的量');}
  if(i===3){await expect(question).toContainText('恒压');await expect(question).toContainText('只有体积功');}
  if(i===4){await expect(question).toContainText('相态');await expect(question).toContainText('ΔH');}
  await choose(page,answers[i]);await expect(page.locator('#quizFeedback')).toContainText('正确');if(i<5)await page.locator('#quizNext').press('Enter');
 }
});
test('重复同题和跨主题往返仅记录一份首次选择',async({page})=>{
 await open(page);for(let n=0;n<4;n++){await choose(page,0);await page.locator('#quizNext').press('Enter');await page.locator('#quizPrev').press('Enter');}
 await expect(page.locator('#quizScore')).toContainText('首次答对 1/6');await expect(page.locator('#quizScore')).toContainText('当前答对 1/6');await expect(page.locator('#quiz3 .quiz-opt').first()).toHaveAttribute('aria-pressed','true');
 await page.locator('[data-tab="1"]').press('Enter');await page.locator('[data-tab="3"]').press('Enter');await expect(page.locator('#quiz3 .quiz-opt').first()).toHaveAttribute('aria-pressed','true');expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
});
test('先错后订正保留首次零分，手动核对前不自动保存',async({page})=>{
 await open(page);for(let i=0;i<6;i++){await choose(page,(answers[i]+1)%4);await expect(page.locator('#quizFeedback')).toContainText('再想想');await choose(page,answers[i]);await expect(page.locator('#quizFeedback')).toContainText('订正正确');if(i<5)await page.locator('#quizNext').press('Enter');}
 await expect(page.locator('#quizScore')).toContainText('首次答对 0/6');await expect(page.locator('#quizScore')).toContainText('当前答对 6/6');expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
 await page.locator('#quizSubmit').press('Enter');await expect(page.locator('#quizResult')).toContainText('首次答对 0/6');await expect(page.locator('#quizResult')).toContainText('订正练习完成');await expect(page.locator('#quizResult')).toContainText('进度已保存');await expect(page.locator('#done-mark')).toContainText('练习完成');
});
test('缺题核对定位未答项，六题中有错时不保存',async({page})=>{
 await open(page);await choose(page,0);await page.locator('#quizSubmit').press('Enter');await expect(page.locator('#quizResult')).toContainText('还有 5 道');await expect(page.locator('#quiz3 .quiz-opt').first()).toBeFocused();await expect(page.locator('#quiz3 .quiz-q')).toContainText('Q2/6');
 for(let i=1;i<6;i++){await choose(page,i===5?0:answers[i]);if(i<5)await page.locator('#quizNext').press('Enter');}
 await page.locator('#quizSubmit').press('Enter');await expect(page.locator('#quizResult')).toContainText('还有 1 道需要订正');expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
 await choose(page,1);await expect(page.locator('#quizResult')).toBeEmpty();expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();await page.locator('#quizSubmit').press('Space');await expect(page.locator('#done-mark')).toContainText('练习完成');
});
test('六题首次正确提交后保存，刷新保留完成但重新开始本轮计分',async({page})=>{
 await open(page);await finish(page);await expect(page.locator('#quizScore')).toContainText('首次答对 6/6');expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();await page.locator('#quizSubmit').press('Space');await expect(page.locator('#quizResult')).toContainText('首次作答全部正确');const stamp=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).thermodynamics,key);expect(stamp).toBeGreaterThan(0);
 await page.reload();await expect(page.locator('#done-mark')).toContainText('已有练习记录');await page.locator('[data-tab="3"]').press('Enter');await expect(page.locator('#quizScore')).toContainText('首次答对 0/6');await expect(page.locator('#quiz3 .quiz-opt[aria-pressed="true"]')).toHaveCount(0);
});
test('重新开始不删除已有记录，已核对后改答不会混成本轮已完成',async({page})=>{
 await open(page);await finish(page);await page.locator('#quizSubmit').press('Enter');const saved=await page.evaluate(k=>localStorage.getItem(k),key);await choose(page,0);await expect(page.locator('#quizResult')).toBeEmpty();await expect(page.locator('#quizScore')).toContainText('当前答对 5/6');await page.locator('#quizSubmit').press('Enter');await expect(page.locator('#quizResult')).toContainText('需要订正');await page.locator('#quizRestart').press('Space');await expect(page.locator('#quizScore')).toContainText('已作答 0/6');expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(saved);await expect(page.locator('#done-mark')).toContainText('练习记录');
});
test('窄屏按钮和焦点可达，原有图与生成焓草稿保留',async({page,browser})=>{
 for(const width of [320,390,768,1280]){await page.setViewportSize({width,height:900});await open(page);const picture=await page.locator('#mainCanvas').evaluate(c=>c.toDataURL());await page.waitForTimeout(120);expect(await page.locator('#mainCanvas').evaluate(c=>c.toDataURL())).toBe(picture);await choose(page,0);await page.locator('#quizNext').press('Enter');await page.locator('#quizPrev').press('Space');await expect(page.locator('#quiz3 .quiz-opt').first()).toHaveAttribute('aria-pressed','true');expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);for(const button of await page.locator('#quiz3 button').all())expect(await button.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);}
 await page.locator('[data-tab="2"]').press('Enter');await page.getByRole('button',{name:'生成焓计算',exact:true}).press('Enter');await page.locator('#formationDelta').fill('-800');await page.locator('[data-tab="3"]').press('Enter');await page.locator('[data-tab="2"]').press('Enter');await expect(page.locator('#formationDelta')).toHaveValue('-800');await page.locator('[data-tab="1"]').press('Enter');await expect(page.locator('#pvWork')).toHaveText('+1.099 kJ');
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2}),p=await ctx.newPage();await open(p);await finish(p);await p.locator('#quizSubmit').press('Enter');await expect(p.locator('#done-mark')).toContainText('练习完成');await ctx.close();
});
test('现有其他主题记录不覆盖，完成条件说明不冒认课程达成',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('kv-chemistry-uni-progress',JSON.stringify({kinetics:123})));await open(page);await expect(page.locator('#quizHelp')).toContainText('当前六题全部正确');await expect(page.locator('#quizHelp')).toContainText('首次成绩保留');await expect(page.locator('#quizHelp')).toContainText('课程掌握');await finish(page);await page.locator('#quizSubmit').press('Enter');const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);expect(saved.kinetics).toBe(123);expect(saved.thermodynamics).toBeGreaterThan(0);
});
test('写入失败如实提示，修改使重试失效，重新核对后可保存',async({page})=>{
 await page.addInitScript(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(...args){if(!window.allowThermoSave)throw new Error('denied');return original.apply(this,args);};});await open(page);await finish(page);await page.locator('#quizSubmit').press('Enter');await expect(page.locator('#quizResult')).toContainText('进度未保存');await expect(page.locator('#done-mark')).toContainText('未保存');expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();await choose(page,0);await expect(page.locator('#quizSave')).toBeHidden();await choose(page,1);await page.evaluate(()=>{window.allowThermoSave=true;});await page.locator('#quizSubmit').press('Enter');await expect(page.locator('#done-mark')).toContainText('练习完成');await page.reload();await expect(page.locator('#done-mark')).toContainText('练习记录');
});
test('损坏记录保留原文，有效数据恢复后重试保存且保留其他主题',async({page})=>{
 await page.addInitScript(()=>{if(!sessionStorage.getItem('thermo-fixture')){localStorage.setItem('kv-chemistry-uni-progress','{broken');sessionStorage.setItem('thermo-fixture','yes');}});await open(page);await finish(page);await page.locator('#quizSubmit').press('Enter');await expect(page.locator('#done-mark')).toContainText('未保存');expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe('{broken');await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({kinetics:123})),key);await page.locator('#quizSave').press('Space');const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);expect(saved.kinetics).toBe(123);expect(saved.thermodynamics).toBeGreaterThan(0);
});
