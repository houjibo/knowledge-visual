const {test, expect} = require('@playwright/test');
const {join} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');

test('颜色与形状线索产生可复核的预测，揭示标签后持续说明样例已看过', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/ai/primary/feature-classification-lab.html');

  await expect(page.locator('#training-examples li')).toHaveCount(6);
  await expect(page.locator('#test-examples li')).toHaveCount(4);
  await expect(page.locator('#feature-color')).toBeChecked();
  await expect(page.locator('#rule-list')).toContainText('绿色 → 无法判断（苹果 1，香蕉 1）');
  await expect(page.locator('#test-examples')).toContainText('规则预测：香蕉');
  await expect(page.locator('#test-examples')).toContainText('规则预测：还不能判断');
  await expect(page.locator('#test-examples')).not.toContainText('真实标签：');
  await expect(page.locator('#test-summary')).toHaveText('真实标签尚未查看。当前只显示规则预测。');

  const ruleExplanation = page.locator('#feature-vote-explanation');
  const predictionBeforeReading = await page.locator('#test-examples').innerText();
  await expect(ruleExplanation).not.toHaveAttribute('open', '');
  await expect(page.locator('#rule-boundary')).toContainText('虚构');
  await ruleExplanation.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(ruleExplanation).toHaveAttribute('open', '');
  await expect(ruleExplanation).toContainText('票数相同');
  await page.keyboard.press('Space');
  await expect(ruleExplanation).not.toHaveAttribute('open', '');
  expect(await page.locator('#test-examples').innerText()).toBe(predictionBeforeReading);

  await page.getByRole('button', {name: '查看真实标签'}).click();
  await expect(page.locator('#test-summary')).toHaveText('颜色线索：预测正确 2/4，判断错误 1，票数相同而不确定 1。');
  await expect(page.locator('#test-examples')).toContainText('真实标签：苹果；预测错误');
  await expect(page.locator('#test-examples')).toContainText('真实标签：香蕉；票数相同，需要更多样例');
  await expect(page.locator('#seen-warning')).toBeVisible();
  await expect(page.getByRole('button', {name: '真实标签已查看'})).toBeDisabled();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('kv-ai-primary-progress'))))
    .toEqual({'feature-classification-lab': true});

  await page.locator('#feature-color').focus();
  await page.locator('#feature-color').press('ArrowRight');
  await expect(page.locator('#feature-shape')).toBeChecked();
  await expect(page.locator('#test-summary')).toHaveText('形状线索：预测正确 4/4，判断错误 0，票数相同而不确定 0。');
  await expect(page.locator('#seen-warning')).toBeVisible();
  await page.getByRole('button', {name: '恢复颜色线索'}).click();
  await expect(page.locator('#feature-color')).toBeChecked();
  await expect(page.locator('#test-examples')).toContainText('真实标签：');
  expect(errors).toEqual([]);
});

test('本机进度存储被拒绝时分类实验仍可完成', async ({page}) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'kv-ai-primary-progress') throw new Error('storage denied');
      return original.call(this, key, value);
    };
  });
  await page.goto('/ai/primary/feature-classification-lab.html');
  await page.getByRole('button', {name: '查看真实标签'}).click();
  await expect(page.locator('#test-summary')).toContainText('颜色线索：预测正确 2/4');
  await expect(page.locator('#progress-status')).toContainText('进度未能保存');
  expect(await page.evaluate(() => localStorage.getItem('kv-ai-primary-progress'))).toBeNull();
});

test('小学 AI 目录、首页搜索和进度统计可以直达新主题', async ({page}) => {
  await page.goto('/ai/primary/index.html');
  await expect(page.locator('#stage-progress')).toContainText('已完成 0/2');
  await page.goto('/');
  await page.getByRole('combobox', {name: '学科', exact: true}).selectOption('ai');
  await page.getByRole('combobox', {name: '学段', exact: true}).selectOption('primary');
  await page.getByRole('searchbox', {name: '关键词'}).fill('线索分类');
  const result = page.locator('#site-results a[href="ai/primary/feature-classification-lab.html"]');
  await expect(result).toBeVisible();
  await expect(result).toContainText('人工智能 · 小学');
  await result.click();
  await page.getByRole('button', {name: '查看真实标签'}).click();
  await page.goto('/ai/primary/index.html');
  await expect(page.locator('#stage-progress')).toContainText('本机已记录完成 1/2');
  await expect(page.locator('[data-topic-slug="feature-classification-lab"] [data-completion]'))
    .toHaveText('✓ 已完成');
  await page.goto('/');
  await expect(page.locator('[data-subject="ai"] .sp-label')).toContainText('已学 1/16');
});

test('小学人工智能主题在 320px 下无横向溢出且主要控件可见', async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.goto('/ai/primary/feature-classification-lab.html');
  await expect(page.getByRole('radio', {name: '颜色'})).toBeVisible();
  await expect(page.getByRole('radio', {name: '形状'})).toBeVisible();
  await expect(page.getByRole('button', {name: '查看真实标签'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

const fruitPath = 'ai/primary/feature-classification-lab.html';
const published = process.env.KV_PUBLISHED_BASE_URL;
const fruitPage = published ? new URL(fruitPath, published.replace(/\/?$/, '/')).href : '/' + fruitPath;

test('先留下自己的判断和依据，再核对两条规则的票数', async ({page}) => {
  await page.goto(fruitPage);
  const form = page.locator('#fruit-judgement');
  const comparison = page.locator('#fruit-comparison');
  const label = page.locator('#fruit-label');
  await expect(form.locator(':checked')).toHaveCount(0);
  await expect(comparison).toBeHidden();
  await expect(label).toBeHidden();
  await form.getByRole('button', {name: '记录并比较'}).click();
  await expect(form.getByRole('radio', {name: '苹果', exact: true})).toBeFocused();
  await form.getByRole('radio', {name: '香蕉', exact: true}).check();
  await form.getByRole('button', {name: '记录并比较'}).click();
  await expect(form.getByRole('radio', {name: '它是红色的'})).toBeFocused();
  await expect(comparison).toBeHidden();
  await form.getByRole('radio', {name: '它是弯形的'}).check();
  await form.getByRole('button', {name: '记录并比较'}).click();
  await expect(comparison.getByRole('heading')).toBeFocused();
  await expect(page.locator('#fruit-record')).toHaveText('我的判断是香蕉。我的依据是「它是弯形的」。');
  await expect(page.locator('#fruit-votes li')).toHaveText([
    '只看颜色红色样例中，苹果 1 票，香蕉 0 票。规则猜苹果，与你的判断不同。',
    '只看形状弯形样例中，苹果 0 票，香蕉 3 票。规则猜香蕉，与你的判断相同。',
  ]);
  await expect(label).toBeHidden();
  await page.getByRole('button', {name: '核对这张卡的标签'}).click();
  await expect(label).toBeFocused();
  await expect(label).toContainText('这张示意卡的标签是香蕉');
  await expect(page.locator('#test-summary')).toContainText('真实标签尚未查看');
  expect(await page.evaluate(() => localStorage.getItem('kv-ai-primary-progress'))).toBeNull();
});

test('修订判断保留所见信息，复习图始终说明来自训练卡', async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.goto(fruitPage);
  const ruleSummary = page.locator('#feature-vote-explanation summary');
  expect(await ruleSummary.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  await expect(page.locator('#rule-boundary')).toBeVisible();
  const observed = await page.locator('#training-examples svg').evaluateAll(nodes => nodes.map(n => n.outerHTML));
  const practice = await page.locator('#test-examples svg').evaluateAll(nodes => nodes.map(n => n.outerHTML));
  const trial = await page.locator('#fruit-card svg').evaluate(node => node.outerHTML);
  expect(practice.map(svg => observed.indexOf(svg) + 1)).toEqual([3, 5, 1, 4]);
  expect(observed).not.toContain(trial);
  await expect(page.locator('#training-examples')).not.toContainText('颜色 红色 · 形状 弯形');
  await expect(page.locator('#fruit-card')).toContainText('红色 · 弯形');
  await expect(page.getByRole('heading', {name: '用 4 张训练图复习'})).toBeVisible();
  await expect(page.locator('#test-examples .sample-title')).toHaveText(['复习图 1', '复习图 2', '复习图 3', '复习图 4']);
  const form = page.locator('#fruit-judgement');
  await form.getByRole('radio', {name: '暂时拿不准'}).check();
  await form.getByRole('radio', {name: '我两种线索都看了'}).check();
  await form.getByRole('button', {name: '记录并比较'}).press('Enter');
  await expect(page.locator('#fruit-record')).toContainText('暂时拿不准');
  await expect(page.locator('#fruit-votes li').first()).toContainText('你保留了判断');
  await page.getByRole('button', {name: '修改我的判断'}).press('Enter');
  await expect(form.getByRole('radio', {name: '暂时拿不准'})).toBeFocused();
  await expect(form.getByRole('radio', {name: '我两种线索都看了'})).toBeChecked();
  await expect(page.locator('#fruit-seen')).toContainText('已看过两条规则的预测');
  await expect(page.locator('#fruit-label')).toBeHidden();
  await form.getByRole('radio', {name: '苹果', exact: true}).check();
  await form.getByRole('radio', {name: '它是红色的'}).check();
  await form.getByRole('button', {name: '记录并比较'}).press('Enter');
  await expect(page.locator('#fruit-votes li').first()).toContainText('与你的判断相同');
  await page.getByRole('button', {name: '核对这张卡的标签'}).press('Enter');
  await page.getByRole('button', {name: '修改我的判断'}).press('Enter');
  await expect(page.locator('#fruit-label')).toBeVisible();
  await expect(page.locator('#fruit-seen')).toContainText('标签也已核对');
  await expect(page.locator('#fruit-judgement input:checked')).toHaveCount(2);
  await page.getByRole('button', {name: '查看真实标签'}).click();
  await expect(page.locator('#test-summary')).toContainText('正确 2/4');
  await form.getByRole('button', {name: '记录并比较'}).press('Enter');
  await expect(page.getByRole('button', {name: '这张卡的标签已核对'})).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


test('独立分类在直接文件和发布子路径均可从学段目录进入', async ({page}) => {
  const server = await startReleaseServer();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    const directory = 'ai/primary/index.html';
    for (const entry of [pathToFileURL(join(__dirname, '../..', directory)).href, new URL(directory, server.base).href]) {
      await page.goto(entry);
      await page.locator('a[data-topic-slug="feature-classification-lab"]').press('Enter');
      await expect(page).toHaveURL(new URL('feature-classification-lab.html', entry).href);
      const form = page.locator('#fruit-judgement');
      await form.getByRole('radio', {name: '苹果', exact: true}).check();
      await form.getByRole('radio', {name: '它是红色的'}).check();
      await form.getByRole('button', {name: '记录并比较'}).press('Enter');
      await expect(page.locator('#fruit-votes li').last()).toContainText('规则猜香蕉，与你的判断不同');
      await page.getByRole('button', {name: '核对这张卡的标签'}).press('Enter');
      await expect(page.locator('#fruit-label')).toContainText('这张示意卡的标签是香蕉');
    }
    expect(errors).toEqual([]);
  } finally {
    await server.close();
  }
});
