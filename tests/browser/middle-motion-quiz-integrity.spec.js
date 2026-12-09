const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const answers = [1,1,1,2,2,1,1,2]; // independently recomputed from the eight questions
const key = 'kv-physics-middle-progress';
const topic=process.env.KV_PUBLISHED_BASE_URL?new URL('physics/middle/motion.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href:'/physics/middle/motion.html';
async function enter(page) { await page.goto(topic); await page.getByRole('button',{name:'互动练习',exact:true}).click(); }
async function at(page,index) {
  while(Number((await page.locator('#quizProgress').innerText()).match(/第 (\d+)/)[1])-1 < index) await page.locator('#btnNextQ').click();
  while(Number((await page.locator('#quizProgress').innerText()).match(/第 (\d+)/)[1])-1 > index) await page.locator('#btnPrevQ').click();
}
async function choose(page,index,answer=answers[index]) { await at(page,index); await page.locator('#quizOpts button').nth(answer).click(); }
async function round(page,correct=8,order=[0,1,2,3,4,5,6,7]) { for(const i of order)await choose(page,i,i<correct?answers[i]:(answers[i]+1)%4); }
async function stored(page) { return page.evaluate(k=>localStorage.getItem(k),key); }

test('首次答案回看保留：原来同题往返刷五分和跳六题不能写完成',async({page})=>{
  await enter(page);await choose(page,0);
  for(let i=0;i<5;i++){await at(page,1);await at(page,0);await expect(page.locator('#quizFb')).toContainText('本轮选择B');for(const option of await page.locator('#quizOpts button').all())await expect(option).toBeDisabled();}
  await choose(page,7,0);await expect(page.locator('#quizStatus')).toContainText('已答 2/8；不同题得分 1/8');await expect(page.locator('#quizStatus')).not.toContainText('本轮练习通过');expect(await stored(page)).toBeNull();
  await page.getByRole('button',{name:'速度概念',exact:true}).click();await page.getByRole('button',{name:'互动练习',exact:true}).click();await expect(page.locator('#quizFb')).toContainText('本轮选择A');await expect(page.locator('#quizStatus')).toContainText('得分 1/8');
});

test('末题先答仍须全部作答，最终补早题可结算且不依赖位置',async({page})=>{
  await enter(page);await choose(page,7);await expect(page.locator('#quizStatus')).toContainText('已答 1/8');expect(await stored(page)).toBeNull();
  for(const i of [6,5,4,3,2,1])await choose(page,i);await expect(page.locator('#quizStatus')).toContainText('已答 7/8');expect(await stored(page)).toBeNull();await choose(page,0);
  await expect(page.locator('#quizStatus')).toContainText('得分 8/8');await expect(page.locator('#quizStatus')).toContainText('本轮完成记录已保存到本机');expect(JSON.parse(await stored(page)).motion).toBeGreaterThan(0);
  await at(page,7);await expect(page.locator('#quizFb')).toContainText('本轮选择C');await expect(page.locator('#quizStatus')).toContainText('已保存到本机');
});

for(const score of [0,4,5])test(`八题实际不同题得分${score}的门槛与重做`,async({page})=>{
  await enter(page);await round(page,score);await expect(page.locator('#quizStatus')).toContainText(`已答 8/8；不同题得分 ${score}/8`);
  if(score<5){await expect(page.locator('#quizStatus')).toContainText('本轮未通过');expect(await stored(page)).toBeNull();}else{await expect(page.locator('#quizStatus')).toContainText('已保存到本机');expect(JSON.parse(await stored(page)).motion).toBeGreaterThan(0);}
  const before=await stored(page);await page.locator('#quizRestart').click();await expect(page.locator('#quizStatus')).toContainText('已答 0/8；不同题得分 0/8');await expect(page.locator('#quizFb')).toContainText('尚未作答');expect(await stored(page)).toBe(before);await round(page);await expect(page.locator('#quizStatus')).toContainText('得分 8/8');
});

test('保存拒绝不假称成功，重试保存保全部答案且成功后不重复写入',async({page})=>{
  await page.addInitScript(()=>{window.quizReject=true;window.quizWrites=0;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='kv-physics-middle-progress'){window.quizWrites++;if(window.quizReject)throw new Error('denied');}return set.call(this,k,v);};});
  await enter(page);await round(page,5);await expect(page.locator('#quizStatus')).toContainText('记录未保存');await expect(page.locator('#quizStatus')).not.toContainText('记录已保存');expect(await stored(page)).toBeNull();expect(await page.evaluate(()=>window.quizWrites)).toBe(1);
  await at(page,0);await expect(page.locator('#quizFb')).toContainText('本轮选择B');await page.evaluate(()=>{window.quizReject=false;});await page.locator('#quizRetrySave').click();await expect(page.locator('#quizStatus')).toContainText('已保存到本机');await expect(page.locator('#quizStatus')).toContainText('得分 5/8');await expect(page.locator('#quizRetrySave')).toBeHidden();await at(page,7);expect(await page.evaluate(()=>window.quizWrites)).toBe(2);
});

test('损坏旧数据原文保留，恢复可写数据后可保存原合格轮次',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('kv-physics-middle-progress','{broken original'));
  await enter(page);await expect(page.locator('#quizHistory')).toContainText('暂不可读取');await round(page);await expect(page.locator('#quizStatus')).toContainText('记录未保存');expect(await stored(page)).toBe('{broken original');
  await page.evaluate(()=>localStorage.setItem('kv-physics-middle-progress',JSON.stringify({force:123})));await page.locator('#quizRetrySave').click();const data=JSON.parse(await stored(page));expect(data.force).toBe(123);expect(data.motion).toBeGreaterThan(0);await expect(page.locator('#quizStatus')).toContainText('得分 8/8');
});

test('旧时间戳、刷新和重做不冒认本轮也不删除其他主题',async({page})=>{
  await page.addInitScript(()=>{if(localStorage.getItem('kv-physics-middle-progress')===null)localStorage.setItem('kv-physics-middle-progress',JSON.stringify({motion:123,force:456}));});
  await enter(page);await expect(page.locator('#quizHistory')).toContainText('可能按旧规则');await expect(page.locator('#quizStatus')).toContainText('已答 0/8');await choose(page,0,0);await page.reload();await page.getByRole('button',{name:'互动练习',exact:true}).click();await expect(page.locator('#quizStatus')).toContainText('已答 0/8');expect(JSON.parse(await stored(page))).toEqual({motion:123,force:456});await round(page);expect(JSON.parse(await stored(page)).force).toBe(456);const value=await stored(page);await page.locator('#quizRestart').click();expect(await stored(page)).toBe(value);await expect(page.locator('#quizStatus')).not.toContainText('本轮练习通过');
});

test('两车题明确同地同向匀速，选项可320px键盘作答及中间宽度回看',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width:320,height:800});await enter(page);const first=page.locator('#quizOpts button').nth(1);await page.locator('#quizOpts button').nth(0).focus();await page.keyboard.press('Tab');await expect(first).toBeFocused();await expect(first).toHaveCSS('outline-style','solid');expect(await first.evaluate(e=>parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(12);await page.keyboard.press('Enter');await expect(page.locator('#quizFb')).toContainText('本轮选择B');await at(page,1);await page.locator('#quizOpts button').nth(1).focus();await page.keyboard.press('Space');await expect(page.locator('#quizStatus')).toContainText('已答 2/8');await at(page,4);await expect(page.locator('#quizQ')).toContainText('同一地点');await expect(page.locator('#quizQ')).toContainText('同向匀速');await choose(page,4);await expect(page.locator('#quizFb')).toContainText('25 m');
  for(const width of [320,500,800,1280]){await page.setViewportSize({width,height:800});await expect(page.locator('#quizStatus')).toContainText('已答 3/8');expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);expect(await page.locator('.panel').evaluate(e=>e.scrollHeight-e.clientHeight)).toBeLessThanOrEqual(1);await expect(page.locator('body > .kv-nav')).toHaveCSS('position','absolute');for(const opt of await page.locator('#quizOpts button').all()){const box=await opt.boundingBox();expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(width+1);}}
  await page.getByRole('button',{name:'速度概念',exact:true}).click();await expect(page.locator('body > .kv-nav')).toHaveCSS('position','fixed');await page.getByRole('button',{name:'互动练习',exact:true}).click();await expect(page.locator('#quizStatus')).toContainText('已答 3/8');expect(errors).toEqual([]);
});

test('进度脚本缺失仍可练习且不假称保存，仅本地模拟资源失败',async({page})=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'Public tests do not abort shared assets; local fault simulation covered separately.');await page.route('**/physics/middle/assets/common.js',r=>r.abort());await enter(page);await round(page);await expect(page.locator('#quizStatus')).toContainText('记录未保存');await expect(page.locator('#quizRetrySave')).toBeVisible();await page.locator('#quizRetrySave').click();await expect(page.locator('#quizStatus')).toContainText('得分 8/8');expect(await stored(page)).toBeNull();
});

test('文件直开与发布子路径仍按八题首次答案完成并可回看',async({page})=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'File and local subpath are local-only fixtures.');await page.goto(pathToFileURL(resolve('physics/middle/motion.html')).href);await page.getByRole('button',{name:'互动练习',exact:true}).click();await round(page,5);await expect(page.locator('#quizStatus')).toContainText('已保存到本机');
  const {startReleaseServer}=require('./release-server');const server=await startReleaseServer();try{await page.goto(server.origin+'/knowledge-visual/physics/middle/motion.html');await page.getByRole('button',{name:'互动练习',exact:true}).click();await round(page);await expect(page.locator('#quizStatus')).toContainText('得分 8/8');await at(page,0);await expect(page.locator('#quizFb')).toContainText('本轮选择B');}finally{await server.close();}
});
