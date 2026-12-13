const {test, expect} = require('@playwright/test');
const {join} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');
const {choose, fiveCorrect, rawProgress} = require('./helpers/limit-quiz');
const base = process.env.KV_PUBLISHED_BASE_URL || '/';
async function open(page, entry = base + 'math/uni/index.html') {
  await page.goto(entry);
  await page.locator('a[href="limit.html"]').press('Enter');
  await expect(page.locator('#epsilon-title')).toBeVisible();
}
const fn = (page,index) => page.locator('#epsilon-fn-' + index).press('Enter');
async function parameters(page, epsilon, delta) {
  await page.locator('#epsSlider').fill(String(epsilon));
  if (delta !== undefined) await page.locator('#deltaSlider').fill(String(delta));
}
test('极限邻域正常操作：约去式等号容差在严格开邻域成立', async ({page}) => {
  await open(page); await fn(page,2); await parameters(page,0.5,0.5);
  await expect(page.locator('#epsilon-result')).toHaveAttribute('data-state','certified');
  await expect(page.locator('#epsilon-proof-title')).toContainText('δ≤ε');
  await expect(page.locator('#epsilon-domain')).toContainText('x≠1');
  await expect(page.locator('.epsilon-proof')).toContainText('原函数在1处仍无定义');
  await expect(page.locator('.epsilon-observation')).toContainText('1022个');
  await expect(page.locator('.epsilon-observation')).toContainText('不能证明');
  expect(await rawProgress(page)).toBeNull();
});
test('极限邻域正常操作：稍大δ给出定义域内的实际反例', async ({page}) => {
  await open(page); await fn(page,2); await parameters(page,0.5,0.51);
  await expect(page.locator('#epsilon-result')).toHaveAttribute('data-state','counterexample');
  await expect(page.locator('.epsilon-observation')).toContainText('找到定义域内的点');
  await expect(page.locator('.epsilon-observation')).toContainText('<δ');
  await expect(page.locator('.epsilon-observation')).toContainText('≥ε');
});
test('极限邻域正常操作：有限网格漏掉边界附近反例时保留未保证', async ({page}) => {
  await open(page); await fn(page,1); await parameters(page,0.5,0.1214);
  await expect(page.locator('#epsilon-result')).toHaveAttribute('data-state','unresolved');
  await expect(page.locator('.epsilon-observation')).toContainText('有限取点未找到反例');
  await expect(page.locator('#epsilon-result')).toContainText('尚未获得');
  await parameters(page,0.41,0.1);
  await expect(page.locator('#epsilon-result')).toHaveAttribute('data-state','certified');
  await expect(page.locator('#epsilon-proof-title')).toContainText('δ(4+δ)≤ε');
});
test('极限邻域正常操作：三角界前提、两侧和自动选择分别明确', async ({page}) => {
  await open(page); await parameters(page,1,2);
  await expect(page.locator('#epsilon-result')).toHaveAttribute('data-state','unresolved');
  await expect(page.locator('.epsilon-proof')).toContainText('负侧相同');
  await expect(page.locator('#epsilon-domain')).toContainText('弧度');
  await page.locator('#autoBtn').press('Enter');
  await expect(page.locator('#epsilon-result')).toHaveAttribute('data-state','certified');
  await expect(page.locator('#epsilon-result')).toHaveAttribute('data-delta','1');
  await expect(page.locator('#epsilon-ratio')).toContainText('δ≤ε/K');
  await expect(page.locator('#epsilon-ratio')).not.toContainText('反映函数的局部');
});
test('极限邻域正常操作：平方根负数排除不冒认数学反例', async ({page}) => {
  await open(page); await fn(page,3); await parameters(page,2,2);
  await expect(page.locator('#epsilon-result')).toHaveAttribute('data-state','certified');
  await expect(page.locator('#epsilon-domain')).toContainText('x≥0');
  await expect(page.locator('.epsilon-observation')).toContainText('排除255个非定义域点');
  expect(await rawProgress(page)).toBeNull();
});
test('极限邻域正常操作：五函数小容差自动δ与图使用同一状态', async ({page}) => {
  await open(page);
  const expected = [0.1,0.002,0.01,0.01,0.01];
  for (let i=0;i<5;i++) {
    await fn(page,i); await parameters(page,0.01); await page.locator('#autoBtn').press('Enter');
    await expect(page.locator('#epsilon-result')).toHaveAttribute('data-state','certified');
    const actual = Number(await page.locator('#deltaSlider').inputValue());
    expect(actual).toBeCloseTo(expected[i],12);
    expect(Number(await page.locator('#epsilon-result').getAttribute('data-delta'))).toBe(actual);
    await expect(page.locator('#deltaVal')).toHaveText('实际 δ = ' + actual);
  }
});
test('极限邻域正常操作：320像素控件、读数与键盘焦点可达', async ({page}) => {
  await page.setViewportSize({width:320,height:900});await open(page);
  await page.locator('#manualBtn').press('Space');
  await expect(page.locator('#manualBtn')).toBeFocused();
  await page.locator('#deltaSlider').focus();await page.keyboard.press('ArrowRight');
  await expect(page.locator('#deltaSlider')).toBeFocused();
  await expect(page.locator('#manualBtn')).toHaveAttribute('aria-pressed','true');
  const g = await page.evaluate(()=>({root:document.documentElement.scrollWidth,controls:[...document.querySelectorAll('.epsilon-lab button,.epsilon-lab input')].map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,height:r.height};})}));
  expect(g.root).toBe(320);expect(g.controls).toHaveLength(9);
  for (const c of g.controls) {expect(c.left).toBeGreaterThanOrEqual(0);expect(c.right).toBeLessThanOrEqual(320);expect(c.height).toBeGreaterThanOrEqual(44);}
  await page.locator('#epsilon-result').scrollIntoViewIfNeeded();await expect(page.locator('#epsilon-result')).toBeVisible();
});
test('极限邻域正常操作：往返保留参数，练习仍五个不同题后显式记录', async ({page}) => {
  await open(page);await fn(page,2);await parameters(page,0.5,0.5);
  await page.locator('[data-mode=compute]').click();await page.locator('#nextStep').press('Enter');
  await page.locator('[data-mode=quiz]').click();await fiveCorrect(page);
  await expect(page.locator('#quizSummary')).toContainText('当前核对正确5/8');expect(await rawProgress(page)).toBeNull();
  await page.locator('#quizSave').press('Enter');const stored=await rawProgress(page);expect(JSON.parse(stored)['uni:limit']).toBeGreaterThan(0);
  await page.locator('[data-mode=epsilon]').click();await expect(page.locator('#epsilon-result')).toHaveAttribute('data-delta','0.5');
  await expect(page.locator('#epsilon-result')).toHaveAttribute('data-state','certified');
  await page.locator('[data-mode=quiz]').click();await choose(page,0);await expect(page.locator('#quizSummary')).toContainText('当前核对正确5/8');expect(await rawProgress(page)).toBe(stored);
});
test('极限邻域本地诊断：模型缺失只禁本模式，练习和演算可用', async ({page}) => {
  await page.route('**/assets/limit-neighborhood-model.js',route=>route.abort());
  await page.goto(base+'math/uni/limit.html');await expect(page.locator('#epsilon-unavailable')).toContainText('尚未载入');
  await expect(page.locator('#epsSlider')).toHaveCount(0);
  await page.locator('[data-mode=quiz]').click();await choose(page,0);await expect(page.locator('#quizSummary')).toContainText('当前核对正确1/8');
  await page.locator('[data-mode=compute]').click();await expect(page.locator('#nextStep')).toBeVisible();expect(await rawProgress(page)).toBeNull();
});
test('极限邻域本地诊断：直接文件和子路径保持本地模型', async ({page}) => {
  const server=await startReleaseServer();
  try {
    for (const entry of [pathToFileURL(join(__dirname,'../..','math/uni/index.html')).href,new URL('math/uni/index.html',server.base).href]) {
      await open(page,entry);await fn(page,2);await parameters(page,0.5,0.5);
      await expect(page.locator('#epsilon-result')).toHaveAttribute('data-state','certified');expect(await rawProgress(page)).toBeNull();
    }
  } finally {await server.close();}
});
