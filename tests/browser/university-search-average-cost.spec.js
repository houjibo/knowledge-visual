const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');
const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('computer/uni/search-average.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/computer/uni/search-average.html';
const key = 'kv-computer-uni-progress';
async function fractions(page, prefix, values, button) {
  for (const [i, id] of [prefix+'linear-n', prefix+'linear-d', prefix+'binary-n', prefix+'binary-d'].entries()) await page.locator('#'+id).fill(String(values[i]));
  await page.locator('#'+button).click();
}
const mean = (p, values) => fractions(p, 'mean-', values, 'check-average');
const part = (p, values) => fractions(p, 'part-', values, 'check-contribution');
async function uniform(page) { await page.locator('#weights-all').click(); await mean(page, [28,5,41,15]); await part(page, [7,15,1,5]); await page.locator('#record-distribution').click(); }
async function front(page) { await page.locator('#weights-first').click(); await mean(page, [1,1,3,1]); await part(page, [1,1,3,1]); await page.locator('#record-distribution').click(); }
async function weights(page, values) {
  for (const [i, value] of values.entries()) await page.locator('#weight-'+(i+1)).fill(String(value));
  await page.getByRole('button', {name: '应用全部权重', exact: true}).click();
}

test('native complete distributions and contributions record bounded practice preserving old topics', async ({page}) => {
  await page.addInitScript(k => localStorage.setItem(k, JSON.stringify({'stack-queue': true, 'search-cost': true})), key);
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(topic); await uniform(page);
  await expect(page.locator('#average-history li')).toHaveCount(1);
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key)).toEqual({'stack-queue': true, 'search-cost': true});
  await front(page);
  await expect(page.locator('#average-progress')).toContainText('本机已记录完成');
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key)).toEqual({'stack-queue': true, 'search-cost': true, 'search-average': true});
  await page.locator('#clear-average-practice').click();
  await expect(page.locator('#average-history li')).toHaveCount(0);
  await expect(page.locator('#average-progress')).toContainText('本机已记录完成');
  expect(errors).toEqual([]);
});

test('reference and invalid fraction formats never confirm practice or fabricate zero', async ({page}) => {
  await page.goto(topic); await page.locator('#toggle-average-reference').click();
  await expect(page.locator('#average-rows tr')).toHaveCount(15);
  await expect(page.locator('#sum-status')).toContainText('顺序28/5次，二分41/15次');
  await page.locator('#check-average').click(); await expect(page.locator('#average-status')).toContainText('未核验');
  await mean(page, [28,0,41,15]); await expect(page.locator('#average-status')).toContainText('未核验');
  await mean(page, [0,1,0,1]); await expect(page.locator('#average-status')).toContainText('尚未全对');
  await part(page, [7,15,1,5]); await page.locator('#record-distribution').click();
  await expect(page.locator('#average-history li')).toHaveCount(0);
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
});

test('equivalent fractions grade correctly and proportional weights are not a second distribution', async ({page}) => {
  await page.goto(topic); await mean(page, [56,10,82,30]); await part(page, [14,30,2,10]); await page.locator('#record-distribution').click();
  await weights(page, Array(15).fill(2));
  await mean(page, [28,5,41,15]); await part(page, [7,15,1,5]); await page.locator('#record-distribution').click();
  await expect(page.locator('#practice-feedback')).toContainText('已经记录');
  await expect(page.locator('#average-history li')).toHaveCount(1);
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
});

test('draft edits discard stale means contributions and reference content', async ({page}) => {
  await page.goto(topic); await mean(page, [28,5,41,15]); await part(page, [7,15,1,5]);
  await page.locator('#toggle-average-reference').click(); await page.locator('#weight-1').fill('0');
  await expect(page.locator('#average-reference')).toBeHidden(); await expect(page.locator('#mean-visual')).toBeHidden();
  await expect(page.locator('#record-distribution')).toBeDisabled(); await expect(page.locator('#mean-linear-n')).toHaveValue('');
  await page.locator('#weights-all').click(); await mean(page, [28,5,41,15]); await part(page, [7,15,1,5]);
  await page.locator('#mean-linear-n').fill(''); await page.locator('#record-distribution').click();
  await expect(page.locator('#average-history li')).toHaveCount(0);
  await mean(page, [28,5,41,15]); await page.locator('#part-linear-n').fill(''); await page.locator('#record-distribution').click();
  await expect(page.locator('#average-history li')).toHaveCount(0);
});

test('same scale comparison and mixed event mass are explicit qualification conditions', async ({page}) => {
  await page.goto(topic); await uniform(page);
  await page.locator('#average-size').fill('8'); await page.locator('#weights-first').click();
  await mean(page, [1,1,3,1]); await part(page, [1,1,3,1]); await page.locator('#record-distribution').click();
  await expect(page.locator('#average-history li')).toHaveCount(2);
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
  await page.locator('#average-size').fill('7'); await front(page);
  await expect(page.locator('#average-progress')).toContainText('本机已记录完成');
});

test('same expected comparison and absence of mixed mass each prevent finite completion', async ({page}) => {
  await page.goto(topic); await uniform(page);
  await page.locator('#weights-middle').click(); await mean(page, [4,1,1,1]); await part(page, [4,1,1,1]); await page.locator('#record-distribution').click();
  await expect(page.locator('#average-history li')).toHaveCount(2);
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
  await page.locator('#clear-average-practice').click(); await front(page);
  await page.locator('#weights-middle').click(); await mean(page, [4,1,1,1]); await part(page, [4,1,1,1]); await page.locator('#record-distribution').click();
  await expect(page.locator('#average-history li')).toHaveCount(2);
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
});

test('conditional means and total expectation contributions use different denominators', async ({page}) => {
  await page.goto(topic); await page.locator('#average-kind').selectOption('found');
  await mean(page, [4,1,17,7]); await expect(page.locator('#average-status')).toContainText('均正确');
  await expect(page.locator('#group-status')).toContainText('概率7/15');
  await part(page, [7,15,1,5]); await page.locator('#record-distribution').click();
  await expect(page.locator('#average-history li')).toHaveCount(0);
  await page.locator('#average-kind').selectOption('missing'); await mean(page, [7,1,3,1]);
  await expect(page.locator('#average-status')).toContainText('均正确');
  await expect(page.locator('#group-status')).toContainText('概率8/15');
});

test('zero conditional mass has undefined mean while complete domain retains its bounds', async ({page}) => {
  await page.goto(topic); await page.locator('#average-size').fill('8'); await page.locator('#weights-first').click();
  await page.locator('#average-kind').selectOption('missing');
  await expect(page.locator('#check-average')).toBeDisabled(); await expect(page.locator('#group-status')).toContainText('条件均值未定义');
  await page.locator('#toggle-average-reference').click();
  await expect(page.locator('#range-status')).toContainText('二分完整域3—4次，正权重支持集无事件');
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
});

test('two missing gaps have equal failure mass but different binary means at n8', async ({page}) => {
  await page.goto(topic); await page.locator('#average-size').fill('8'); await page.locator('#weights-missing').click();
  await weights(page, Array.from({length:17}, (_, i) => Number(i === 0))); await mean(page, [8,1,3,1]);
  await expect(page.locator('#average-status')).toContainText('均正确');
  await page.locator('#toggle-average-reference').click(); await expect(page.locator('#range-status')).toContainText('二分完整域1—4次，正权重支持集3—3次');
  await weights(page, Array.from({length:17}, (_, i) => Number(i === 16))); await mean(page, [8,1,4,1]);
  await expect(page.locator('#average-status')).toContainText('均正确');
  await page.locator('#toggle-average-reference').click(); await expect(page.locator('#range-status')).toContainText('二分完整域1—4次，正权重支持集4—4次');
  await expect(page.locator('#distribution-summary')).toContainText('成功总权重0，缺失总权重1');
});

test('empty size new empty weights all zero and malformed weights cannot imply success', async ({page}) => {
  await page.goto(topic); await page.locator('#average-size').fill('0');
  await page.getByRole('button', {name:'建立新规模的空权重清单', exact:true}).click();
  await expect(page.locator('#weight-inputs input')).toHaveCount(1); await expect(page.locator('#weight-1')).toHaveValue('');
  await page.getByRole('button', {name:'应用全部权重', exact:true}).click(); await expect(page.locator('#distribution-status')).toContainText('分布无效');
  await weights(page, [0]); await expect(page.locator('#distribution-status')).toContainText('总权重必须大于0');
  await page.locator('#weights-all').click(); await mean(page, [0,1,0,1]); await part(page, [0,1,0,1]);
  await page.locator('#record-distribution').click(); await expect(page.locator('#average-history li')).toHaveCount(0);
  await page.locator('#average-kind').selectOption('found'); await expect(page.locator('#group-status')).toContainText('完整域0个事件');
  await page.locator('#weight-1').fill('101'); await page.getByRole('button', {name:'应用全部权重', exact:true}).click();
  await expect(page.locator('#check-average')).toBeDisabled();
});

test('missing model distinguishes saved history from current unverifiable practice', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '本地依赖失败注入');
  await page.addInitScript(k => localStorage.setItem(k, JSON.stringify({'stack-queue':true,'search-average':true})), key);
  await page.route('**/assets/search-average-model.js', route => route.abort()); await page.goto(topic);
  await expect(page.locator('#distribution-status')).toContainText('模型不可用');
  await expect(page.locator('#average-progress')).toContainText('本机已记录完成');
  await expect(page.locator('#average-progress')).toContainText('本轮尚不能核验');
  await expect(page.locator('#record-distribution')).toBeDisabled();
});

test('missing underlying model and absent controller keep native controls safely unavailable', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '本地依赖失败注入');
  await page.route('**/assets/search-cost-model.js', route => route.abort()); await page.goto(topic);
  await expect(page.locator('#distribution-status')).toContainText('模型不可用'); await expect(page.locator('#record-distribution')).toBeDisabled();
  await page.unroute('**/assets/search-cost-model.js'); await page.route('**/assets/search-average.js', route => route.abort()); await page.reload();
  await expect(page.locator('#distribution-status')).toContainText('资源尚未就绪'); await expect(page.locator('#average-progress')).toContainText('尚未读取');
  await expect(page.locator('#record-distribution')).toBeDisabled();
});

test('malformed underlying costs keep saved history visible and current results unverifiable', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '本地模型异常注入');
  await page.addInitScript(k => localStorage.setItem(k, JSON.stringify({'stack-queue':true,'search-average':true})), key);
  await page.route('**/assets/search-cost-model.js', route => route.fulfill({contentType:'text/javascript',body:'window.SearchCostModel={inspect:()=>({present:true,linear:{visits:99},binary:{visits:0}})};'}));
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(topic);
  await expect(page.locator('#distribution-status')).toContainText('未核验');
  await expect(page.locator('#average-progress')).toContainText('本机已记录完成');
  await expect(page.locator('#average-progress')).toContainText('当前分布未核验');
  await expect(page.locator('#record-distribution')).toBeDisabled();expect(errors).toEqual([]);
});

test('unreadable storage permits practice without replacing historical records', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '本地记录读取失败注入');
  await page.addInitScript(k=>{localStorage.setItem(k,JSON.stringify({'stack-queue':true}));const read=Storage.prototype.getItem;window.readAverageOriginal=()=>read.call(localStorage,k);Storage.prototype.getItem=function(name){if(name===k)throw Error('intentional read failure');return read.call(this,name);};},key);
  await page.goto(topic);await expect(page.locator('#average-progress')).toContainText('暂不可读取');
  await uniform(page);await front(page);await expect(page.locator('#average-progress')).toContainText('保存失败');
  expect(await page.evaluate(()=>JSON.parse(window.readAverageOriginal()))).toEqual({'stack-queue':true});
});

test('failed persistence preserves other records and offers retry after finite completion', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '本地存储失败注入');
  await page.addInitScript(k => {
    localStorage.setItem(k, JSON.stringify({'stack-queue':true}));
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function(name, value) { if (name === k) throw new Error('intentional save failure'); return original.call(this, name, value); };
    window.restoreAverageSave = () => { Storage.prototype.setItem = original; };
  }, key);
  await page.goto(topic); await uniform(page); await front(page);
  await expect(page.locator('#average-progress')).toContainText('保存失败'); await expect(page.locator('#retry-average-save')).toBeVisible();
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key)).toEqual({'stack-queue':true});
  await page.evaluate(() => window.restoreAverageSave()); await page.locator('#retry-average-save').click();
  await expect(page.locator('#average-progress')).toContainText('本机已记录完成');
});

test('320px native keyboard flow and internal table stay within the page', async ({page}) => {
  await page.setViewportSize({width:320,height:760}); await page.goto(topic);
  await page.locator('#weights-first').focus(); await page.keyboard.press('Enter');
  await mean(page, [1,1,3,1]); await part(page, [1,1,3,1]);
  await page.locator('#toggle-average-reference').focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#average-reference')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('.table-scroll').focus(); await page.keyboard.press('ArrowRight');
  expect(await page.locator('.table-scroll').evaluate(e => e.scrollWidth > e.clientWidth)).toBe(true);
  await expect.poll(() => page.locator('.table-scroll').evaluate(e => e.scrollLeft)).toBeGreaterThan(0);
});

test('direct file loads exact finite means and complete contribution reference', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '本地文件直开');
  await page.goto(pathToFileURL(resolve('computer/uni/search-average.html')).href);
  await mean(page, [28,5,41,15]); await expect(page.locator('#average-status')).toContainText('均正确');
  await page.locator('#toggle-average-reference').click(); await expect(page.locator('#average-rows tr')).toHaveCount(15);
});

test('unseeded discovery completes average only then returns through three topics and home32 search', async ({page}) => {
  await page.goto(process.env.KV_PUBLISHED_BASE_URL || '/');
  await page.locator('a.subject-card[href="computer/index.html"]').click();
  await page.locator('a.card[href="uni/index.html"]').click();
  await expect(page.locator('.topic-card')).toHaveCount(3);
  await page.locator('[data-topic-slug="search-average"]').click();
  await uniform(page); await front(page);
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key)).toEqual({'search-average':true});
  await page.locator('footer a[href="index.html"]').click();
  await expect(page.locator('#stage-progress')).toContainText('1/3');
  await expect(page.locator('[data-topic-slug="search-average"] [data-completion]')).toContainText('已完成');
  for (const slug of ['stack-queue','search-cost']) await expect(page.locator('[data-topic-slug="'+slug+'"] [data-completion]')).toHaveText('');
  await page.locator('nav a[href="../../index.html"]').click();
  await expect(page.locator('[data-subject="computer"]')).toHaveAttribute('data-total','33');
  await expect(page.locator('[data-subject="computer"] .sp-label')).toHaveText('已学 1/33');
  await page.getByRole('searchbox',{name:'关键词'}).fill('平均查找成本');
  await page.locator('#site-results a[href="computer/uni/search-average.html"]').click();
  await expect(page.locator('h1')).toHaveText('平均查找成本实验室');
  await expect(page.locator('#average-progress')).toContainText('本机已记录完成');
});

test('built project subpath includes models controller and finite average practice', async ({page}, info) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'发布包构建仅在本地执行');
  test.skip(info.project.name!=='desktop','发布包单次桌面检查');
  const release=await startReleaseServer();
  try {
    const response=await page.goto(new URL('computer/uni/search-average.html',release.base).href);expect(response.status()).toBe(200);
    await uniform(page); await front(page);await expect(page.locator('#average-progress')).toContainText('本机已记录完成');
    await page.locator('footer a[href="index.html"]').click();await expect(page.locator('#stage-progress')).toContainText('1/3');
    await expect(page.locator('[data-topic-slug="search-average"] [data-completion]')).toContainText('已完成');
  } finally {await release.close();}
});
