const {test, expect} = require('@playwright/test');
const {join} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');
const {execFileSync} = require('node:child_process');
const {mkdtempSync, rmSync} = require('node:fs');
const {tmpdir} = require('node:os');
const path = 'physics/middle/sound.html';
const url = () => process.env.KV_PUBLISHED_BASE_URL ? new URL(path, process.env.KV_PUBLISHED_BASE_URL).href : '/' + path;
const key = 'kv-physics-middle-progress';
const answers = {
  machine: {effect: 'interference', measure: 'maintenance', stage: 'source'},
  barrier: {effect: 'interference', measure: 'barrier', stage: 'path'},
  protection: {effect: 'hearing', measure: 'protectors', stage: 'receiver'}
};
async function open(page, target = url()) { await page.goto(target); await expect(page.locator('#noise-practice')).toHaveAttribute('data-ready', 'true'); }
async function select(page, id, overrides = {}) {
  await page.locator('[data-noise-scene="' + id + '"]').click();
  const a = {...answers[id], evidence: 'bounded', ...overrides};
  for (const field of ['effect', 'measure', 'evidence']) await page.locator('input[name="noise-' + field + '"][value="' + a[field] + '"]').check();
  await page.locator('input[name="noise-stage"][value="' + a.stage + '"]').check();
}
async function finish(page) { for (const id of Object.keys(answers)) { await select(page, id); await page.locator('#noise-check').click(); } }
test.describe('噪声正常操作', () => {
  test('不完整不记首答，完整误判与订正分开保留', async ({page}) => {
    await open(page); await page.getByRole('link', {name: '接续练习：噪声危害与控制'}).click();
    await page.locator('#noise-check').click(); await expect(page.locator('#noise-first')).toHaveText('首个完整判断：尚未登记。');
    await select(page, 'machine', {stage: 'path'}); await page.locator('#noise-check').click();
    const first = await page.locator('#noise-first').textContent(); expect(first).toContain('需订正'); expect(first).toContain('传播途中');
    await page.locator('input[name="noise-stage"][value="source"]').check(); await expect(page.locator('#noise-current')).toContainText('再次检查');
    await expect(page.locator('#noise-submit')).toBeDisabled(); await page.locator('#noise-check').click();
    await expect(page.locator('#noise-current')).toContainText('当前已检查：合适'); await expect(page.locator('#noise-first')).toHaveText(first);
    await page.locator('#noise-check').click(); await expect(page.locator('#noise-first')).toHaveText(first);
    expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
    for (const id of ['barrier', 'protection']) { await select(page, id); await page.locator('#noise-check').click(); }
    await page.locator('#noise-submit').click();
    await expect(page.locator('#noise-history')).toContainText('作用位置：传播途中');
    await page.locator('#noise-round').click();
    await expect(page.locator('#noise-history')).toContainText('作用位置：传播途中');
    await expect(page.locator('#noise-history')).toContainText('作用位置：声源处');
  });
  test('三项当前合格后显式提交，修改撤销当前，新轮保留历史', async ({page}) => {
    await open(page); await finish(page); await expect(page.locator('#noise-progress')).toContainText('3 / 3');
    await expect(page.locator('#noise-history details')).toHaveCount(0); await page.locator('#noise-submit').click();
    await expect(page.locator('#noise-progress')).toContainText('已显式提交'); await expect(page.locator('#noise-history details')).toHaveCount(1); await expect(page.locator('#noise-submit')).toBeDisabled();
    const history = await page.locator('#noise-history').textContent();
    await page.locator('input[name="noise-evidence"][value="always-safe"]').check(); await expect(page.locator('#noise-progress')).toContainText('2 / 3'); await expect(page.locator('#noise-submit')).toBeDisabled();
    await page.locator('#noise-check').click(); await expect(page.locator('#noise-feedback')).toContainText('不能证明');
    await page.locator('input[name="noise-evidence"][value="bounded"]').check(); await expect(page.locator('#noise-submit')).toBeDisabled(); await page.locator('#noise-check').click();
    await expect(page.locator('#noise-history')).toHaveText(history); await page.locator('#noise-submit').click(); await expect(page.locator('#noise-history details')).toHaveCount(2);
    await page.locator('#noise-round').click(); await expect(page.locator('#noise-progress')).toContainText('第 2 轮'); await expect(page.locator('#noise-progress')).toContainText('0 / 3'); await expect(page.locator('#noise-history details')).toHaveCount(2);
    await expect(page.locator('#noise-first')).toHaveText('首个完整判断：尚未登记。'); expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
  });
  test('更响音乐、过度安全与调查冒认不能通过', async ({page}) => {
    await open(page);
    for (const [id, evidence] of [['machine', 'silent'], ['barrier', 'survey-done'], ['protection', 'always-safe']]) {
      await select(page, id, {measure: 'mask', evidence}); await page.locator('#noise-check').click();
      await expect(page.locator('#noise-current')).toContainText('需订正'); await expect(page.locator('#noise-feedback')).toContainText('不能证明'); await expect(page.locator('#noise-submit')).toBeDisabled();
      await select(page, id); await page.locator('#noise-check').click(); await expect(page.locator('#noise-current')).toContainText('当前已检查：合适');
      await expect(page.locator('#noise-first')).toContainText('更响');
    }
    await page.locator('#noise-submit').click(); await expect(page.locator('#noise-history')).toContainText('首答需订正'); expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
  });
  test('键盘选择三个作用位置及反馈有可读名称和焦点', async ({page}) => {
    await open(page); const first = page.getByRole('radio', {name: /^声源处/}); await first.focus(); await first.press('Space'); await expect(first).toBeChecked();
    await first.press('ArrowRight'); const pathRadio = page.getByRole('radio', {name: /^传播途中/}); await expect(pathRadio).toBeChecked(); await expect(pathRadio).toBeFocused();
    await pathRadio.press('ArrowRight'); await expect(page.getByRole('radio', {name: /^接收者处/})).toBeChecked();
    for (const [id, a] of Object.entries(answers)) {
      const button = page.locator('[data-noise-scene="' + id + '"]'); await button.focus(); await button.press('Enter');
      for (const [field, value] of Object.entries({...a, evidence: 'bounded'})) {
        const r = page.locator('input[name="noise-' + field + '"][value="' + value + '"]'); await r.focus(); await r.press('Space'); await expect(r).toBeChecked();
      }
      await page.locator('#noise-check').focus(); await page.locator('#noise-check').press('Enter'); await expect(page.locator('#noise-current')).toContainText('当前已检查：合适');
    }
    await page.locator('#noise-submit').focus(); await page.locator('#noise-submit').press('Space'); await expect(page.locator('#noise-progress')).toContainText('已显式提交');
  });
  test('四宽文字、位置图和操作目标完整可读', async ({page}) => {
    for (const width of [320, 375, 768, 1280]) {
      await page.setViewportSize({width, height: 800}); await open(page); await select(page, 'machine');
      const d = await page.locator('#noise-practice').evaluate(root => ({viewport: innerWidth, scroll: document.documentElement.scrollWidth, client: root.clientWidth, inner: root.scrollWidth, items: [...root.querySelectorAll('button,output,.noise-diagram label,.noise-choice')].map(e => { const r = e.getBoundingClientRect(); return {tag: e.tagName, width: r.width, height: r.height, left: r.left, right: r.right, client: e.clientWidth, scroll: e.scrollWidth}; })}));
      expect(d.scroll).toBe(width); expect(d.inner).toBeLessThanOrEqual(d.client + 1);
      for (const item of d.items) { expect(item.left).toBeGreaterThanOrEqual(0); expect(item.right).toBeLessThanOrEqual(width); if (['BUTTON','SELECT','LABEL'].includes(item.tag)) expect(item.height).toBeGreaterThanOrEqual(44); if (item.tag === 'OUTPUT') expect(item.scroll).toBeLessThanOrEqual(item.client + 1); }
      await expect(page.locator('#noise-measure-selection')).toContainText('紧固松动部件'); await expect(page.locator('#noise-evidence-selection')).toContainText('现场效果仍需条件和测量');
      await page.locator('#noise-check').click(); await expect(page.locator('#noise-feedback')).toContainText('当前判断合适');
    }
  });
  test('噪声判断不改三模式和原五题时间戳，重载分开显示历史', async ({page}) => {
    await open(page); await finish(page); await page.locator('#noise-submit').click(); expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
    await page.locator('[data-tab="speed"]').click(); await page.locator('#distSlider').focus(); await page.locator('#distSlider').press('End'); await page.locator('#tempSlider').focus(); await page.locator('#tempSlider').press('Home'); await expect(page.locator('#echoStatus')).toContainText('3.08 秒');
    await page.locator('[data-tab="tone"]').click(); await page.locator('#freqSlider').focus(); await page.locator('#freqSlider').press('End'); await expect(page.locator('#toneSummary')).toContainText('0.34 m');
    await page.locator('[data-tab="vibration"]').click(); await page.locator('#drumStrike').click(); await expect(page.locator('#vibrationStatus')).toContainText('振动');
    for (const [i, answer] of [2,1,1,1,2].entries()) { if (i) await page.locator('#quizNext').click(); await page.locator('#quizOpts button').nth(answer).click(); }
    const stored = await page.evaluate(k => localStorage.getItem(k), key); const value = JSON.parse(stored); expect(Number.isInteger(value.sound) && value.sound > 0).toBe(true);
    await page.locator('#noise-round').click(); expect(await page.evaluate(k => localStorage.getItem(k), key)).toBe(stored);
    await page.reload(); await expect(page.locator('#noise-progress')).toContainText('0 / 3'); await expect(page.locator('#noise-history details')).toHaveCount(0); await expect(page.locator('#quizProgress')).toContainText('已保存');
  });
});
test('噪声初始化延迟诊断：脚本就绪前禁止选材和检查', async ({page}) => {
  let release; const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/physics/middle/assets/noise-control.js', async route => { await gate; await route.continue(); });
  try { await page.goto(url(), {waitUntil: 'commit'}); await expect(page.locator('#noise-inputs')).toHaveAttribute('disabled', ''); await expect(page.locator('input[name="noise-effect"]')).toHaveCount(0); await expect(page.locator('#noise-check')).toBeDisabled(); }
  finally { release(); }
  await page.waitForLoadState('domcontentloaded'); await expect(page.locator('#noise-practice')).toHaveAttribute('data-ready', 'true'); await expect(page.locator('input[name="noise-effect"]').first()).toBeEnabled(); await expect(page.locator('#noise-check')).toBeEnabled();
});
for (const route of ['file', 'subpath']) test('噪声发布包 ' + route + ' 可判断且不写原完成', async ({page}) => {
  let release, temporary;
  try {
    let target;
    if (route === 'file') { temporary = mkdtempSync(join(tmpdir(), 'kv-noise-file-')); const directory = join(temporary, 'knowledge-visual'); execFileSync('python3', ['scripts/build_site.py', '--output', directory]); target = pathToFileURL(join(directory, path)).href; }
    else { release = await startReleaseServer(); target = new URL(path, release.base).href; }
    await open(page, target); await finish(page); await page.locator('#noise-submit').click(); await expect(page.locator('#noise-progress')).toContainText('已显式提交'); expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
  } finally { if (release) await release.close(); if (temporary) rmSync(temporary, {recursive: true, force: true}); }
});
