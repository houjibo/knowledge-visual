const {test,expect} = require('@playwright/test');
const {startReleaseServer} = require('./release-server');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const topic = 'math/topics/intro-to-division/index.html';
const base = process.env.KV_PUBLISHED_BASE_URL;
const url = base ? new URL(topic,base.replace(/\/?$/,'/')).href : '/'+topic;
const answers = [
  ['+',13,'−',13,8,5], ['÷',4,'×',4,3,12], ['−',9,'+',9,6,15], ['×',12,'÷',12,3,4],
  ['−',4,'+',4,5,9], ['÷',4,'×',4,5,20], ['+',13,'−',13,7,6], ['×',20,'÷',20,4,5]
];
async function open(page, entry=url) {
  await page.goto(entry);
  await page.getByRole('button',{name:'选运算与验算'}).click();
  await expect(page.getByRole('heading',{name:'选运算与逆运算验算'})).toBeVisible();
}
async function fill(page, values) {
  for (const [i,key] of ['op','result','inverseOp','left','right','checked'].entries()) {
    const field = page.locator('#oc-'+key);
    if (i===0 || i===2) await field.selectOption(values[i]);
    else await field.fill(String(values[i]));
  }
  await page.getByRole('button',{name:'检查运算与验算'}).press('Enter');
}
test.beforeEach(async ({page},info) => {
  if (info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
});
test('自主选择四则运算并填写逆运算，逐题显示数量图',async ({page}) => {
  await open(page);
  await fill(page,['−',13,'−',13,8,5]);
  await expect(page.locator('#oc-feedback')).toContainText('再读题目');
  await expect(page.locator('#oc-next')).toBeDisabled();
  await fill(page,['+',12,'−',13,8,5]);
  await expect(page.locator('#oc-feedback')).toContainText('重新计算');
  await fill(page,['+',13,'+',13,8,5]);
  await expect(page.locator('#oc-feedback')).toContainText('逆运算');
  for (const [i,answer] of answers.entries()) {
    await fill(page,answer);
    await expect(page.locator('#oc-solution')).toBeVisible();
    await expect(page.locator('#oc-diagram')).toHaveAttribute('role','img');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
    if (process.env.KV_CAPTURE_OPERATION === '1' && i === 0) {
      await page.locator('#mode-operation-check').evaluate(el => Promise.all(el.getAnimations().map(a=>a.finished)));
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      await page.screenshot({fullPage:true,path:path.join(process.cwd(),
        'docs/assessments/evidence/operation-check-'+(test.info().project.name==='mobile'?320:1280)+'.png')});
    }
    await page.locator('#oc-next').press('Enter');
    if (i < answers.length-1) await expect(page.locator('#oc-question')).toBeFocused();
  }
  await expect(page.locator('#oc-feedback')).toContainText('已记录');
  expect(await page.evaluate(()=>!!JSON.parse(localStorage.getItem('kv-math-progress-v2'))['primary:intro-to-division'])).toBe(true);
  await page.locator('#oc-reset').click();
  await expect(page.locator('#oc-count')).toContainText('第 1 题');
});
test('逆运算可交换加乘顺序，修改答案撤销通过',async ({page}) => {
  await open(page);
  await fill(page,['+',13,'−',13,5,8]);
  await expect(page.locator('#oc-next')).toBeEnabled();
  await page.locator('#oc-checked').fill('7');
  await expect(page.locator('#oc-next')).toBeDisabled();
  await expect(page.locator('#oc-solution')).toBeHidden();
});
test('直接文件和发布子路径保留旧模式与新练习',async ({page}) => {
  const release = await startReleaseServer();
  try {
    await open(page,pathToFileURL(path.resolve(topic)).href);
    await fill(page,answers[0]);
    await expect(page.locator('#oc-next')).toBeEnabled();
    await open(page,release.base+topic);
    await fill(page,answers[0]);
    await expect(page.locator('#oc-next')).toBeEnabled();
    await page.getByRole('button',{name:/写算式/}).click();
    await expect(page.locator('#mode-write')).toBeVisible();
  } finally { await release.close(); }
});
test('模型或控制器故障不允许假通过',async ({page}) => {
  for (const script of ['operation-check-model.js','operation-check.js']) {
    await page.route('**/'+script,route=>route.abort());
    await page.goto(url);
    await page.getByRole('button',{name:'选运算与验算'}).click();
    await expect(page.getByRole('button',{name:'检查运算与验算'})).toBeDisabled();
    await page.unroute('**/'+script);
  }
});

test('完成后存储失败保留结果并可重试',async ({page}) => {
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    window.allowSave = false;
    Storage.prototype.setItem = function(key,value) {
      if (!window.allowSave) throw new Error('storage unavailable');
      return write.call(this,key,value);
    };
  });
  await open(page);
  for (const answer of answers) {
    await fill(page,answer);
    await page.locator('#oc-next').click();
  }
  await expect(page.locator('#oc-feedback')).toContainText('暂未保存');
  await page.evaluate(()=>{window.allowSave=true;});
  await page.locator('#oc-save').click();
  await expect(page.locator('#oc-feedback')).toContainText('已记录');
});
