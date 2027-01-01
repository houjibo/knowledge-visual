const {test, expect} = require('@playwright/test');
const {startReleaseServer} = require('./release-server');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const topic = 'ai/uni/agent-environments.html';
const base = process.env.KV_PUBLISHED_BASE_URL;
const url = base ? new URL(topic, base.replace(/\/?$/, '/')).href : '/' + topic;
const answers = [
  ['full', 'deterministic', 'reflex'],
  ['partial', 'deterministic', 'goal'],
  ['full', 'stochastic', 'utility'],
  ['partial', 'stochastic', 'reflex']
];
async function answer(page, values) {
  for (const [i, field] of ['observability','dynamics','agent'].entries())
    await page.locator('#agent-' + field).selectOption(values[i]);
  await page.getByRole('button', {name:'核对判断'}).press('Enter');
}
test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width:320,height:760});
});
test('逐场景核对可观测性、转移和策略，完成后保存进度', async ({page}) => {
  await page.goto(url);
  await expect(page.getByRole('heading',{name:'智能体与环境判断'})).toBeVisible();
  await expect(page.locator('#concept-details')).not.toHaveJSProperty('open', true);
  await expect(page.locator('#agent-example-details')).not.toHaveJSProperty('open', true);
  await expect(page.locator('#rational-behavior-details')).not.toHaveJSProperty('open', true);
  await expect(page.locator('#agent-step')).toHaveJSProperty('value', 1);
  await expect(page.locator('#example-outcomes li')).toHaveCount(1);
  await answer(page, ['partial','deterministic','reflex']);
  await expect(page.locator('#agent-feedback')).toContainText('可观测性：需修改');
  await expect(page.locator('#agent-next')).toBeDisabled();
  for (let i=0;i<answers.length;i++) {
    await answer(page, answers[i]);
    await expect(page.locator('#agent-next')).toBeEnabled();
    if (i === 2) await expect(page.locator('#example-outcomes li')).toHaveCount(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
    if (process.env.KV_CAPTURE_AGENT === '1' && i === 1)
      await page.locator('#agent-title').evaluate(el => el.blur());
    if (process.env.KV_CAPTURE_AGENT === '1' && i === 1)
      await page.screenshot({path:path.join(process.cwd(), 'docs/assessments/evidence/agent-environments-round110-' + (test.info().project.name === 'mobile' ? 320 : 1280) + '.png'), fullPage:true});
    await page.locator('#agent-next').press('Enter');
    if (i < answers.length-1) {
      await expect(page.locator('#agent-title')).toBeFocused();
      await expect(page.locator('#agent-step')).toHaveJSProperty('value', i + 2);
    }
  }
  await expect(page.locator('#agent-progress')).toContainText('已记录');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('kv-ai-uni-progress'))['agent-environments'])).toBe(true);
  await page.locator('#agent-reset').click();
  await expect(page.locator('#agent-number')).toHaveText('场景 1 / 4');
  await expect(page.locator('#agent-next')).toBeDisabled();
});
test('320px任务先出现，判断依据、转移示例与扩展练习可用键盘展开', async ({page}) => {
  await page.setViewportSize({width:320,height:760});
  await page.goto(url);
  await expect(page.locator('#agent-title')).toBeInViewport();
  await expect(page.locator('.task-prompt')).toContainText('核对三项');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.locator('#concept-details > summary').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#concept-details')).toHaveJSProperty('open', true);
  await expect(page.locator('#concept-details')).toContainText('同一状态和动作会有几个结果');
  await page.locator('#agent-example-details > summary').focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#agent-example-details')).toHaveJSProperty('open', true);
  await expect(page.locator('#example-outcomes li')).toHaveCount(1);
  await page.locator('#rational-behavior-details > summary').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#rational-behavior-details')).toHaveJSProperty('open', true);
  await expect(page.locator('#rb-check')).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
test('修改答案撤销核对，存储失败可重试', async ({page}) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    window.allowAgentSave = false;
    Storage.prototype.setItem = function(key, value) {
      if (!window.allowAgentSave) throw new Error('storage unavailable');
      return original.call(this,key,value);
    };
  });
  await page.goto(url);
  await answer(page, answers[0]);
  await page.locator('#agent-agent').selectOption('goal');
  await expect(page.locator('#agent-next')).toBeDisabled();
  for (const values of answers) {
    await answer(page,values);
    await page.locator('#agent-next').click();
  }
  await expect(page.locator('#agent-progress')).toContainText('存储不可用');
  await page.evaluate(() => { window.allowAgentSave = true; });
  await page.locator('#agent-save').click();
  await expect(page.locator('#agent-progress')).toContainText('已记录');
});
test('目录保留旧主题，新主题可通过文件与发布子路径打开', async ({page}) => {
  const release = await startReleaseServer();
  try {
    const file = pathToFileURL(path.resolve('ai/uni/index.html')).href;
    await page.goto(file);
    await page.getByRole('link',{name:/智能体与环境判断/}).click();
    await answer(page, answers[0]);
    await expect(page.locator('#agent-next')).toBeEnabled();
    await page.goto(release.base + 'ai/uni/index.html');
    await expect(page.getByRole('link',{name:/神经元前向计算器/})).toBeVisible();
    await page.getByRole('link',{name:/智能体与环境判断/}).click();
    await answer(page, answers[0]);
    await expect(page.locator('#agent-next')).toBeEnabled();
  } finally { await release.close(); }
});
test('模型或控制器加载失败时禁止假完成', async ({page}) => {
  for (const script of ['agent-environments-model.js','agent-environments.js']) {
    await page.route('**/' + script, route => route.abort());
    await page.goto(url);
    await expect(page.getByRole('button',{name:'核对判断'})).toBeDisabled();
    await expect(page.locator('#agent-next')).toBeDisabled();
    await page.unroute('**/' + script);
  }
});
