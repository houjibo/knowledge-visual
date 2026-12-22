const {test, expect} = require('@playwright/test');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

test('首页查找导航别名和同名跨学段主题', async ({page}) => {
  await page.goto('/');
  const query = page.getByRole('searchbox', {name: '关键词'});
  await query.fill('加法');
  await expect(page.locator('#site-results a[href="math/topics/addition/index.html"]')).toBeVisible();
  await query.fill('导数');
  await expect(page.locator('#site-results a[href="math/high/derivative.html"]')).toBeVisible();
  await expect(page.locator('#site-results a[href="math/uni/derivative.html"]')).toBeVisible();
  const rect = await page.locator('#site-search').boundingBox();
  expect(rect.x).toBeGreaterThanOrEqual(0);
  expect(rect.x + rect.width).toBeLessThanOrEqual(page.viewportSize().width);
});

test('筛选、无结果和键盘清空', async ({page}) => {
  await page.goto('/');
  await page.getByRole('combobox', {name: '学科', exact: true}).selectOption('physics');
  await page.getByRole('combobox', {name: '学段', exact: true}).selectOption('middle');
  await page.getByRole('searchbox', {name: '关键词'}).fill('运动');
  const results = page.locator('#site-results a');
  expect(await results.count()).toBeGreaterThan(0);
  expect((await results.allTextContents()).every(text => text.includes('物理 · 初中'))).toBe(true);
  await expect(page.locator('#site-results a[href="physics/middle/motion.html"]')).toBeVisible();
  await page.getByRole('searchbox', {name: '关键词'}).fill('没有此主题的关键词');
  await expect(page.locator('#site-search-status')).toContainText('没有找到');
  await page.getByRole('button', {name: '清空'}).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('searchbox', {name: '关键词'})).toHaveValue('');
  await expect(page.getByRole('searchbox', {name: '关键词'})).toBeFocused();
  await expect(page.getByRole('combobox', {name: '学科', exact: true})).toHaveValue('');
  await expect(page.getByRole('combobox', {name: '学段', exact: true})).toHaveValue('');
  await expect(page.locator('#site-results')).toBeHidden();
  await expect(page.getByRole('link', {name: /物理 初中/})).toBeVisible();
});

test('旧合并学科别名只命中计算机和人工智能主题', async ({page}) => {
  await page.goto('/');
  const query = page.getByRole('searchbox', {name: '关键词'});
  const results = page.locator('#site-results a');
  await query.fill('计算机');
  await expect(results).toHaveCount(52);
  const paths = await results.evaluateAll(links => links.map(link => link.getAttribute('href')));
  expect(paths.every(path => path.startsWith('computer/') || path.startsWith('ai/'))).toBe(true);

  await query.fill('人工智能');
  await expect(results).toHaveCount(52);
  await page.getByRole('combobox', {name: '学科', exact: true}).selectOption('math');
  await expect(results).toHaveCount(0);
  await expect(page.locator('#site-search-status')).toContainText('没有找到');

  await page.getByRole('combobox', {name: '学科', exact: true}).selectOption('ai');
  await expect(results).toHaveCount(17);
  await page.getByRole('combobox', {name: '学科', exact: true}).selectOption('computer');
  await expect(results).toHaveCount(35);
});

test('二次函数描点任务从首页直达交互区', async ({page}) => {
  await page.goto('/');
  const query = page.getByRole('searchbox', {name: '关键词'});
  const results = page.locator('#site-results a');
  await query.fill('二次函数描点');
  await expect(results).toHaveCount(1);
  await expect(results.first()).toHaveAttribute('href', 'math/middle/quadratic-function.html#quadraticPlot');
  await expect(results.first().locator('span')).toContainText('学习任务');
  await query.fill('抛物线描点');
  await expect(results).toHaveCount(1);
  await query.fill('二次函数描点');
  await expect(results).toHaveCount(1);
  await page.getByRole('combobox', {name: '学科', exact: true}).selectOption('math');
  await expect(results).toHaveCount(1);
  await page.getByRole('combobox', {name: '学段', exact: true}).selectOption('middle');
  await expect(results).toHaveCount(1);
  await page.getByRole('combobox', {name: '学科', exact: true}).selectOption('computer');
  await expect(results).toHaveCount(0);
  await page.getByRole('combobox', {name: '学科', exact: true}).selectOption('math');
  await results.first().click();
  await expect(page).toHaveURL(/math\/middle\/quadratic-function\.html#quadraticPlot$/);
  await expect(page.locator('#quadraticPlot')).toBeInViewport();
  await expect(page.getByRole('heading', {name: '二次函数描点与对称轴'})).toBeVisible();
});

test('首页任务直达高中统计与大学平均查找互动', async ({page}) => {
  const tasks = [
    ['统计数据来源', 'math/high/statistics.html#statistics-data-sources'],
    ['抽样方案', 'math/high/statistics.html#statistics-sampling-design'],
    ['百分位数估计', 'math/high/statistics.html#statistics-percentile-estimation'],
    ['平均查找成本实验', 'computer/uni/search-average.html#average-distribution'],
  ];
  for (const [query, href] of tasks) {
    await page.goto('/');
    await page.getByRole('searchbox', {name: '关键词'}).fill(query);
    const result = page.locator('#site-results a[href="' + href + '"]');
    await expect(result).toBeVisible();
    await expect(result.locator('span')).toContainText('学习任务');
    await result.click();
    await expect(page).toHaveURL(new RegExp(href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'));
    if (href.includes('statistics.html#statistics-data-sources')) {
      await expect(page.locator('#panel0')).toHaveClass(/active/);
      await expect(page.locator('#statistics-data-sources')).toHaveAttribute('open', '');
      await expect(page.locator('#sources-config')).toBeVisible();
    } else if (href.includes('statistics.html#statistics-sampling-design')) {
      await expect(page.locator('#panel0')).toHaveClass(/active/);
      await expect(page.locator('#statistics-sampling-design')).toHaveAttribute('open', '');
      await expect(page.locator('#sampling-config')).toBeVisible();
    } else if (href.includes('statistics.html#statistics-percentile-estimation')) {
      await expect(page.locator('#panel1')).toHaveClass(/active/);
      await expect(page.locator('#statistics-percentile-estimation')).toHaveAttribute('open', '');
      await expect(page.locator('#pe-controls')).toBeVisible();
    } else {
      await expect(page.locator('#average-distribution')).toBeInViewport();
      await expect(page.locator('#weight-inputs input')).toHaveCount(15);
      expect(await page.evaluate(() => localStorage.getItem('kv-computer-uni-progress'))).toBeNull();
    }
  }
});

test('计算机和人工智能主题可独立按学科、学段和导航别名查找', async ({page}) => {
  await page.goto('/');
  await page.getByRole('combobox', {name: '学科', exact: true}).selectOption('computer');
  await page.getByRole('combobox', {name: '学段', exact: true}).selectOption('primary');
  await page.getByRole('searchbox', {name: '关键词'}).fill('算法');
  const result = page.locator('#site-results a[href="computer/primary/robot-algorithms.html"]');
  await expect(result).toBeVisible();
  await expect(result).toContainText('计算机 · 小学');
  await result.click();
  await expect(page).toHaveURL(/computer\/primary\/robot-algorithms\.html$/);

  await page.goto('/');
  await page.getByRole('combobox', {name: '学科', exact: true}).selectOption('ai');
  await page.getByRole('combobox', {name: '学段', exact: true}).selectOption('high');
  await page.getByRole('searchbox', {name: '关键词'}).fill('分类边界');
  const aiResult = page.locator('#site-results a[href="ai/high/classifier-lab.html"]');
  await expect(aiResult).toBeVisible();
  await expect(aiResult).toContainText('人工智能 · 高中');
  await aiResult.click();
  await expect(page).toHaveURL(/ai\/high\/classifier-lab\.html$/);
});

test('本地文件可搜索并进入主题', async ({page}) => {
  await page.goto(pathToFileURL(path.resolve(__dirname, '../../index.html')).href);
  await page.getByRole('searchbox', {name: '关键词'}).fill('加法');
  await page.locator('#site-results a[href="math/topics/addition/index.html"]').click();
  await expect(page).toHaveURL(/math\/topics\/addition\/index\.html$/);
  await page.goto(pathToFileURL(path.resolve(__dirname, '../../index.html')).href);
  await page.getByRole('searchbox', {name: '关键词'}).fill('二次函数描点');
  await page.locator('#site-results a[href="math/middle/quadratic-function.html#quadraticPlot"]').click();
  await expect(page).toHaveURL(/math\/middle\/quadratic-function\.html#quadraticPlot$/);
  await expect(page.locator('#quadraticPlot')).toBeInViewport();
});

test('站点子路径保留任务目录资源和锚点', async ({page}) => {
  await page.route('**/knowledge-visual/**', async route => {
    const requested = new URL(route.request().url());
    const path = requested.pathname.replace(/^\/knowledge-visual(?=\/|$)/, '') || '/';
    const response = await route.fetch({url: `http://127.0.0.1:4183${path}${requested.search}`});
    await route.fulfill({response});
  });
  await page.goto('http://127.0.0.1:4183/knowledge-visual/');
  await page.getByRole('searchbox', {name: '关键词'}).fill('二次函数描点');
  await page.locator('#site-results a').click();
  await expect(page).toHaveURL(/\/knowledge-visual\/math\/middle\/quadratic-function\.html#quadraticPlot$/);
  await expect(page.locator('#quadraticPlot')).toBeInViewport();
});

test('任务目录不可用时主题查找仍可用', async ({page}) => {
  await page.route('**/assets/task-catalog.js', route => route.abort());
  await page.goto('/');
  await page.getByRole('searchbox', {name: '关键词'}).fill('加法');
  await expect(page.locator('#site-results a[href="math/topics/addition/index.html"]')).toBeVisible();
  await page.getByRole('searchbox', {name: '关键词'}).fill('二次函数描点');
  await expect(page.locator('#site-search-status')).toContainText('没有找到相关主题');
});

test('脚本关闭时保留学科入口', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled: false});
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4183/');
  await expect(page.locator('#site-search')).toBeHidden();
  await expect(page.getByRole('link', {name: /数学 小学/})).toBeVisible();
  await context.close();
});

test('目录加载失败时保留学科入口', async ({page}) => {
  await page.route('**/assets/topic-catalog.js', route => route.abort());
  await page.goto('/');
  await expect(page.locator('#site-search')).toBeHidden();
  await expect(page.getByRole('link', {name: /数学 小学/})).toBeVisible();
});
