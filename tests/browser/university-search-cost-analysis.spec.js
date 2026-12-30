const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');
const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('computer/uni/search-cost.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/computer/uni/search-cost.html';
const key = 'kv-computer-uni-progress';
async function predict(page, linear, binary) {
  await page.locator('#predict-linear').fill(String(linear));
  await page.locator('#predict-binary').fill(String(binary));
  await page.locator('#submit-prediction').click();
}
async function steps(page, count) { for (let i = 0; i < count; i++) await page.locator('#step').click(); }
async function openAnalysis(page) {
  const section = page.locator('#search-cost-analysis-disclosure');
  if (await section.count() && !(await section.evaluate(element => element.open))) await section.locator('summary').click();
}
async function analysis(page, values) {
  await openAnalysis(page);
  for (const [i, id] of ['linear-best', 'linear-worst', 'binary-best', 'binary-worst'].entries()) await page.locator('#' + id).fill(String(values[i]));
  await page.locator('#check-analysis').click();
}
async function first(page) { await page.locator('#case-middle').click(); await predict(page, 4, 1); await steps(page, 4); await analysis(page, [1, 7, 1, 3]); }
async function second(page) { await page.locator('#case-missing').click(); await predict(page, 8, 4); await steps(page, 8); await analysis(page, [1, 8, 1, 4]); }

test('two distinct scales and successful/missing native attempts record only finite practice', async ({page}) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(topic);
  await expect(page.locator('#step')).toBeDisabled();
  await first(page);
  await expect(page.locator('#linear-summary')).toContainText('已检查4次');
  await expect(page.locator('#binary-summary')).toContainText('第4项找到');
  await expect(page.locator('#practice-history li')).toHaveCount(1);
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
  await second(page);
  await expect(page.locator('#trace-status')).toContainText('顺序8次、二分4次');
  await expect(page.locator('#binary-trace li')).toHaveCount(4);
  await expect(page.locator('#binary-trace li').last()).toContainText('候选为空');
  await expect(page.locator('#progress-status')).toContainText('本机已记录完成');
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key)).toEqual({'search-cost': true});
  await page.locator('#clear-practice').click();
  await expect(page.locator('#practice-history li')).toHaveCount(0);
  await expect(page.locator('#progress-status')).toContainText('本机已记录完成');
  expect(errors).toEqual([]);
});

test('blank, wrong and edited predictions do not reuse a completed trajectory', async ({page}) => {
  await page.goto(topic);
  await page.locator('#submit-prediction').click();
  await expect(page.locator('#prediction-status')).toContainText('请分别填写');
  await expect(page.locator('#step')).toBeDisabled();
  await predict(page, 0, 0); await steps(page, 4);
  await expect(page.locator('#prediction-status')).toContainText('未全对');
  await analysis(page, [1, 7, 1, 3]);
  await expect(page.locator('#practice-history li')).toHaveCount(0);
  await predict(page, 4, 1);
  await expect(page.locator('#linear-trace li')).toHaveCount(0);
  await expect(page.locator('#practice-history li')).toHaveCount(0);
  await steps(page, 4);
  await expect(page.locator('#practice-history li')).toHaveCount(1);
  await page.locator('#linear-best').fill('');
  await page.locator('#check-analysis').click();
  await expect(page.locator('#analysis-status')).toContainText('空白不能作为0');
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
});

test('real input drafts invalidate old evidence and new target ranges apply together', async ({page}) => {
  await page.goto(topic); await predict(page, 4, 1); await steps(page, 1);
  await page.locator('#size').fill('8');
  await expect(page.locator('#step')).toBeDisabled();
  await expect(page.locator('#linear-trace li')).toHaveCount(0);
  await page.locator('#target').fill('15');
  await page.locator('#target').press('ArrowUp'); await page.locator('#target').press('ArrowUp');
  await expect(page.locator('#target')).toHaveValue('17');
  await page.locator('#apply').click();
  await expect(page.locator('#config-status')).toContainText('n=8、目标17');
  await predict(page, 8, 4); await steps(page, 1);
  await expect(page.locator('#binary-trace')).toContainText('第4项，值8');
  await page.locator('#size').fill('257'); await page.locator('#apply').click();
  await expect(page.locator('#config-status')).toContainText('输入无效');
  await expect(page.locator('#step')).toBeDisabled();
  await page.locator('#case-front').click(); await predict(page, 1, 4); await steps(page, 4);
  await expect(page.locator('#trace-status')).toContainText('顺序法较少');
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
});

test('empty and singleton cases do not fabricate success witnesses or practice completion', async ({page}) => {
  await page.goto(topic); await page.locator('#case-empty').click();
  await predict(page, 0, 0);
  await expect(page.locator('#trace-status')).toContainText('成本均为0');
  await expect(page.locator('#search-axis')).toBeHidden();
  await expect(page.locator('#step')).toBeDisabled();
  await openAnalysis(page);
  await page.locator('#case-kind').selectOption('found');
  await expect(page.locator('#case-count')).toContainText('0个目标代表');
  await expect(page.locator('#check-analysis')).toBeDisabled();
  await page.locator('#toggle-reference').click();
  await expect(page.locator('#case-rows tr')).toHaveCount(0);
  await expect(page.locator('#witnesses')).toContainText('没有目标见证');
  await page.locator('#size').fill('1'); await page.locator('#target').fill('2'); await page.locator('#apply').click();
  await openAnalysis(page);
  await page.locator('#case-kind').selectOption('all');
  await predict(page, 1, 1); await steps(page, 1); await analysis(page, [1, 1, 1, 1]);
  await expect(page.locator('#practice-history li')).toHaveCount(0);
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
});

test('success and missing extrema and actual witnesses remain separate from references', async ({page}) => {
  await page.goto(topic); await page.locator('#case-missing').click();
  await openAnalysis(page);
  await page.locator('#case-kind').selectOption('missing');
  await expect(page.locator('#case-count')).toContainText('9个目标代表');
  await analysis(page, [1, 8, 1, 4]); await expect(page.locator('#analysis-status')).toContainText('尚未全对');
  await page.locator('#toggle-reference').click();
  await expect(page.locator('#case-rows tr')).toHaveCount(9);
  await expect(page.locator('#witnesses')).toContainText('二分最好3次');
  await expect(page.locator('#linear-best')).toHaveValue('1');
  await analysis(page, [8, 8, 3, 4]); await expect(page.locator('#analysis-status')).toContainText('均正确');
  await page.locator('#case-kind').selectOption('found');
  await expect(page.locator('#linear-best')).toHaveValue('');
  await expect(page.locator('#case-reference')).toBeHidden();
  await expect(page.locator('#case-count')).toContainText('8个目标代表');
  await analysis(page, [1, 8, 1, 4]); await expect(page.locator('#analysis-status')).toContainText('均正确');
  await expect(page.locator('#practice-history li')).toHaveCount(0);
});

test('256 items keep exact candidate geometry and integer worst counts readable', async ({page}) => {
  await page.goto(topic); await page.locator('#case-large').click(); await predict(page, 256, 9); await steps(page, 1);
  await expect(page.locator('#binary-trace')).toContainText('第128项，值256');
  await expect(page.locator('#binary-summary')).toContainText('第129—256项，共128项');
  await expect(page.locator('#linear-summary')).toContainText('第2—256项，共255项');
  const geometry = await page.locator('#search-axis').evaluate(svg => [...svg.querySelectorAll('rect')].map(r => ({x: Number(r.getAttribute('x')), width: Number(r.getAttribute('width'))})));
  expect(geometry).toEqual([{x: 36, width: 828}, {x: 36 + 828 / 256, width: 255 * 828 / 256}, {x: 36, width: 828}, {x: 450, width: 414}]);
  await analysis(page, [1, 256, 1, 9]); await expect(page.locator('#analysis-status')).toContainText('均正确');
  const rows = await page.locator('#growth-rows tr').allTextContents();
  expect(rows).toContain('256（当前）2569');
  expect(rows).toContain('773'); expect(rows).toContain('884');
  const visible = await page.locator('#growth-rows tr[aria-current="true"]').evaluate(row => {
    const region = row.closest('.table-scroll'), r = row.getBoundingClientRect(), box = region.getBoundingClientRect();
    return {top: r.top - box.top, bottom: r.bottom - box.top, height: region.clientHeight,
      heading: row.closest('table').querySelector('thead').getBoundingClientRect().height};
  });
  expect(visible.top).toBeGreaterThanOrEqual(visible.heading - 1);
  expect(visible.bottom).toBeLessThanOrEqual(visible.height + 1);
  await page.locator('#case-middle').click();
  await expect(page.locator('#case-middle')).toBeInViewport();
  const reset = await page.locator('#growth-rows tr[aria-current="true"]').evaluate(row => {
    const region = row.closest('.table-scroll'), r = row.getBoundingClientRect(), box = region.getBoundingClientRect();
    return {text: row.textContent, top: r.top - box.top, bottom: r.bottom - box.top, height: region.clientHeight,
      heading: row.closest('table').querySelector('thead').getBoundingClientRect().height};
  });
  expect(reset.text).toBe('7（当前）73');
  expect(reset.top).toBeGreaterThanOrEqual(reset.heading - 1);
  expect(reset.bottom).toBeLessThanOrEqual(reset.height + 1);
  await expect(page.locator('#practice-history li')).toHaveCount(0);
});

test('native keyboard and 320px touch controls retain readable complete feedback', async ({page}, info) => {
  await page.setViewportSize({width: 320, height: 844}); await page.goto(topic);
  await page.locator('#predict-linear').focus(); await page.keyboard.type('4'); await page.keyboard.press('Tab');
  await expect(page.locator('#predict-binary')).toBeFocused(); await page.keyboard.type('1'); await page.keyboard.press('Tab');
  await expect(page.locator('#submit-prediction')).toBeFocused(); await page.keyboard.press('Enter');
  await page.locator('#step').focus(); await page.keyboard.press('Space');
  await expect(page.locator('#linear-trace li')).toHaveCount(1);
  if (info.project.name === 'mobile') await page.locator('#step').tap(); else await page.locator('#step').click();
  await expect(page.locator('#linear-trace li')).toHaveCount(2);
  await openAnalysis(page);
  expect(await page.evaluate(() => ({width: innerWidth, scroll: document.documentElement.scrollWidth}))).toEqual({width: 320, scroll: 320});
  for (const id of ['predict-linear', 'predict-binary', 'step', 'case-kind', 'linear-best', 'check-analysis']) {
    const box = await page.locator('#' + id).boundingBox(); expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44);
  }
});

for (const asset of ['search-cost-model.js', 'search-cost.js']) test(`missing ${asset} leaves honest fallback and old navigation`, async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '资源故障注入仅在本地执行');
  await page.addInitScript(k => localStorage.setItem(k, JSON.stringify({'search-cost': true})), key);
  await page.route('**/assets/' + asset, route => route.abort()); await page.goto(topic);
  await expect(page.locator('#config-status')).toContainText(asset === 'search-cost-model.js' ? '模型不可用' : '资源尚未就绪');
  await expect(page.locator('#submit-prediction')).toBeDisabled();
  await expect(page.locator('footer a[href="stack-queue.html"]')).toHaveAttribute('href', 'stack-queue.html');
  await expect(page.locator('#progress-status')).not.toContainText('尚未完成');
  await expect(page.locator('#progress-status')).toContainText(asset === 'search-cost-model.js' ? '本机已记录完成' : '尚未读取');
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key)).toEqual({'search-cost': true});
});

test('same scale cannot substitute for distinct scales even after found and missing attempts', async ({page}) => {
  await page.goto(topic); await first(page);
  await page.locator('#target').fill('15'); await page.locator('#apply').click();
  await predict(page, 7, 3); await steps(page, 7); await analysis(page, [1, 7, 1, 3]);
  await expect(page.locator('#practice-history li')).toHaveCount(2);
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
  await second(page);
  await expect(page.locator('#progress-status')).toContainText('本机已记录完成');
});

test('existing stack record, three-card directory and homepage32 progress survive new completion', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '本机既有记录预置仅在本地执行');
  await page.addInitScript(k => { if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify({'stack-queue': true})); }, key);
  await page.goto(topic); await first(page); await second(page);
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key)).toEqual({'stack-queue': true, 'search-cost': true});
  await page.locator('footer a[href="index.html"]').click();
  await expect(page.locator('#stage-progress')).toContainText('2/3');
  await expect(page.locator('[data-topic-slug="stack-queue"] [data-completion]')).toContainText('已完成');
  await expect(page.locator('[data-topic-slug="search-cost"] [data-completion]')).toContainText('已完成');
  await page.locator('[data-topic-slug="stack-queue"]').click();
  await expect(page.locator('h1')).toHaveText('栈与队列对照实验室');
  await expect(page.locator('#progress-status')).toContainText('本机已记录完成');
  await page.locator('nav a[href="../../index.html"]').click();
  await expect(page.locator('[data-subject="computer"] .sp-label')).toHaveText('已学 2/35');
  await page.getByRole('searchbox', {name: '关键词'}).fill('查找成本');
  await page.locator('#site-results a[href="computer/uni/search-cost.html"]').click();
  await expect(page.locator('h1')).toHaveText('查找成本分析实验室');
});

test('different scales with successful inputs still require a missing attempt', async ({page}) => {
  await page.goto(topic); await first(page);
  await page.locator('#size').fill('8'); await page.locator('#target').fill('8'); await page.locator('#apply').click();
  await predict(page, 4, 1); await steps(page, 4); await analysis(page, [1, 8, 1, 4]);
  await expect(page.locator('#practice-history li')).toHaveCount(2);
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
  await second(page);
  await expect(page.locator('#progress-status')).toContainText('本机已记录完成');
});

test('first storage write failure keeps practice separate and native retry saves without losing old data', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '存储故障注入仅在本地执行');
  await page.addInitScript(k => {
    localStorage.setItem(k, JSON.stringify({'stack-queue': true}));
    const original = Storage.prototype.setItem; let remaining = 1;
    Storage.prototype.setItem = function (name, value) { if (name === k && remaining-- > 0) throw new DOMException('Simulated full storage', 'QuotaExceededError'); return original.call(this, name, value); };
  }, key);
  await page.goto(topic); await first(page); await second(page);
  await expect(page.locator('#progress-status')).toContainText('保存失败');
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key)).toEqual({'stack-queue': true});
  await page.locator('#retry-save').click();
  await expect(page.locator('#progress-status')).toContainText('本机已记录完成');
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key)).toEqual({'stack-queue': true, 'search-cost': true});
});

test('malformed existing progress is preserved and not replaced by a false save', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '损坏存储预置仅在本地执行');
  await page.addInitScript(k => localStorage.setItem(k, '{broken'), key);
  await page.goto(topic); await expect(page.locator('#progress-status')).toContainText('暂不可用');
  await first(page); await second(page); await page.locator('#retry-save').click();
  await expect(page.locator('#progress-status')).toContainText('保存失败');
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBe('{broken');
});

test('incomplete model API and absent progress resource do not produce fake confirmations', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '资源故障注入仅在本地执行');
  await page.route('**/assets/search-cost-model.js', route => route.fulfill({contentType: 'text/javascript', body: 'window.SearchCostModel = {inspect: function () { throw new Error("not ready"); }};'}));
  await page.goto(topic); await expect(page.locator('#config-status')).toContainText('模型不可用');
  await expect(page.locator('#submit-prediction')).toBeDisabled();
  await page.unroute('**/assets/search-cost-model.js');
  await page.route('**/assets/js/subject-progress.js', route => route.abort());
  await page.reload(); await first(page); await second(page);
  await expect(page.locator('#progress-status')).toContainText('保存失败');
  await expect(page.locator('#retry-save')).toBeVisible();
});

test('direct file opens with native finite traces and analysis', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '文件直开仅在本地执行');
  await page.goto(pathToFileURL(resolve(__dirname, '../../computer/uni/search-cost.html')).href);
  await predict(page, 4, 1); await steps(page, 4); await analysis(page, [1, 7, 1, 3]);
  await expect(page.locator('#trace-status')).toContainText('顺序4次、二分1次');
  await expect(page.locator('#analysis-status')).toContainText('均正确');
});

test('built project subpath includes new assets and native search-cost task', async ({page}, info) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '发布包构建仅在本地执行');
  test.skip(info.project.name !== 'desktop', '发布包单次桌面检查');
  const release = await startReleaseServer();
  try {
    const response = await page.goto(new URL('computer/uni/search-cost.html', release.base).href); expect(response.status()).toBe(200);
    await predict(page, 4, 1); await steps(page, 4); await analysis(page, [1, 7, 1, 3]);
    await expect(page.locator('#analysis-status')).toContainText('均正确');
    await page.locator('footer a[href="index.html"]').click();
    await expect(page.locator('[data-topic-slug="search-cost"]')).toBeVisible();
    await expect(page.locator('#stage-progress')).toContainText('0/3');
  } finally { await release.close(); }
});
