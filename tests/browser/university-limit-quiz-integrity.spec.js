const {test, expect} = require('@playwright/test');
const {answers, url, openLimitQuiz, question, choose, fiveCorrect, rawProgress} = require('./helpers/limit-quiz');

test('极限练习正常操作：首题重复五次仍只计一道且解释保留', async ({page}) => {
  await openLimitQuiz(page);
  for (let i = 0; i < 5; i++) await choose(page, 0);
  await expect(page.locator('#quizSummary')).toContainText('当前核对正确1/8');
  await expect(page.locator('#quizSummary')).toContainText('首答正确1/1；已首答1/8');
  await expect(page.locator('#quizFb')).toContainText('结果为3');
  await expect(page.locator('#quizSave')).toBeDisabled();
  expect(await rawProgress(page)).toBeNull();
});

test('极限练习正常操作：首错订正、回看和重答分别计数', async ({page}) => {
  await openLimitQuiz(page);
  await choose(page, 0, 0);
  const first = await page.locator('#quizFirst').textContent();
  await choose(page, 0);
  await expect(page.locator('#quizSummary')).toContainText('首答正确0/1');
  await expect(page.locator('#quizSummary')).toContainText('首答错误后订正1题');
  await choose(page, 1);
  await question(page, 0);
  await expect(page.locator('#quizFirst')).toHaveText(first);
  await expect(page.locator('#quizFb')).toContainText('结果为3');
  await page.locator('#resetQuiz').press('Enter');
  await expect(page.locator('#quizSummary')).toContainText('当前核对正确1/8');
  await expect(page.locator('#quizSummary')).toContainText('已首答2/8');
  await expect(page.locator('#quizFirst')).toHaveText(first);
  await expect(page.locator('#quizFb')).toContainText('首答与解释保留');
});

test('极限练习正常操作：五个不同题后另行记录原主题', async ({page}) => {
  await openLimitQuiz(page);
  for (let i = 0; i < 4; i++) await choose(page, i);
  await expect(page.locator('#quizSave')).toBeDisabled();
  await choose(page, 4);
  await expect(page.locator('#quizSummary')).toContainText('当前核对正确5/8');
  await expect(page.locator('#quizSave')).toBeEnabled();
  expect(await rawProgress(page)).toBeNull();
  await page.locator('#quizSave').press('Enter');
  await expect(page.locator('#quizSaveStatus')).toContainText('本机主题标记已记录');
  expect(JSON.parse(await rawProgress(page))['uni:limit']).toBeGreaterThan(0);
});

test('极限练习正常操作：八个数学结果逐题可核对且不自动记录', async ({page}) => {
  await openLimitQuiz(page);
  for (let i = 0; i < answers.length; i++) {
    await choose(page, i);
    await expect(page.locator('#quizFb')).toContainText('当前核对正确');
    await expect(page.locator('#quizSummary')).toContainText(`当前核对正确${i + 1}/8`);
  }
  await expect(page.locator('#quizSummary')).toContainText('首答正确8/8；已首答8/8');
  await expect(page.locator('#quizSummary')).toContainText('首答错误后订正0题');
  expect(await rawProgress(page)).toBeNull();
});

test('极限练习正常操作：修改与重答即时撤销当前资格，首答保留', async ({page}) => {
  await openLimitQuiz(page);
  await fiveCorrect(page);
  const first = await page.locator('#quizFirst').textContent();
  await choose(page, 4, 1);
  await expect(page.locator('#quizSummary')).toContainText('当前核对正确4/8');
  await expect(page.locator('#quizSummary')).toContainText('首答正确5/5');
  await expect(page.locator('#quizSave')).toBeDisabled();
  await expect(page.locator('#quizFirst')).toHaveText(first);
  await choose(page, 4);
  await expect(page.locator('#quizSave')).toBeEnabled();
  await page.locator('#resetQuiz').press('Enter');
  await expect(page.locator('#quizSummary')).toContainText('当前核对正确4/8');
  await expect(page.locator('#quizFirst')).toHaveText(first);
  expect(await rawProgress(page)).toBeNull();
});

test('极限练习正常操作：模式往返保留本轮并显示解释', async ({page}) => {
  await openLimitQuiz(page);
  await choose(page, 0, 0);
  await choose(page, 0);
  const first = await page.locator('#quizFirst').textContent();
  await page.locator('[data-mode="epsilon"]').click();
  await page.locator('[data-mode="quiz"]').click();
  await expect(page.locator('#quizSummary')).toContainText('当前核对正确1/8');
  await expect(page.locator('#quizFirst')).toHaveText(first);
  await expect(page.locator('#quizFb')).toContainText('结果为3');
});

test('极限练习正常操作：刷新清本轮，历史标记单列', async ({page}) => {
  await openLimitQuiz(page);
  await fiveCorrect(page);
  await page.locator('#quizSave').press('Enter');
  const saved = await rawProgress(page);
  await page.locator('a[title="返回大学数学"]').press('Enter');
  await expect(page.locator('a[href="limit.html"] .progress-badge')).toBeVisible();
  await page.locator('a[href="limit.html"]').press('Enter');
  await page.reload();
  await page.locator('[data-mode="quiz"]').click();
  await expect(page.locator('#quizSummary')).toContainText('当前核对正确0/8');
  await expect(page.locator('#quizSummary')).toContainText('已首答0/8');
  await expect(page.locator('#quizSaveStatus')).toContainText('历史主题标记');
  await expect(page.locator('#quizSave')).toBeDisabled();
  expect(await rawProgress(page)).toBe(saved);
});

test('极限练习正常操作：320像素题干、反馈与原生控件可达', async ({page}) => {
  await page.setViewportSize({width: 320, height: 900});
  await openLimitQuiz(page);
  await choose(page, 0, 0);
  const geometry = await page.evaluate(() => ({width: innerWidth, root: document.documentElement.scrollWidth,
    controls: [...document.querySelectorAll('.quiz-opt,.quiz-nav button,#quizSave')].map(el => {const r = el.getBoundingClientRect(); return {left: r.left, right: r.right, height: r.height};})}));
  expect(geometry.root).toBe(320);
  for (const c of geometry.controls) {
    expect(c.left).toBeGreaterThanOrEqual(0);
    expect(c.right).toBeLessThanOrEqual(320);
    expect(c.height).toBeGreaterThanOrEqual(44);
  }
  await page.locator('#quizFb').scrollIntoViewIfNeeded();
  await expect(page.locator('#quizFb')).toContainText('解释');
});

test('极限练习正常操作：空格选择、导航题干与重绘焦点', async ({page}) => {
  await openLimitQuiz(page);
  await page.locator('#quizChoice1').focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#quizSummary')).toContainText('当前核对正确1/8');
  await expect(page.locator('#quizChoice1')).toBeFocused();
  await page.locator('#nextQ').press('Enter');
  await expect(page.locator('#quizHeading')).toBeFocused();
  const rect = await page.locator('#quizHeading').boundingBox();
  expect(rect.y).toBeGreaterThanOrEqual(0);
  expect(rect.y + rect.height).toBeLessThanOrEqual(page.viewportSize().height);
  await question(page, 0);
  await expect(page.locator('#quizChoice1')).toHaveAttribute('aria-pressed', 'true');
});

async function rejectWrites(page) {
  await page.addInitScript(() => {
    window.limitWriteRejected = true;
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (window.limitWriteRejected && key === 'kv-math-progress-v2') throw new DOMException('test write rejection', 'QuotaExceededError');
      return set.call(this, key, value);
    };
  });
}

test('极限练习本地诊断：拒写不冒认保存，恢复后本地重试', async ({page}) => {
  await rejectWrites(page);
  await openLimitQuiz(page);
  await fiveCorrect(page);
  const first = await page.locator('#quizFirst').textContent();
  await page.locator('#quizSave').press('Enter');
  await expect(page.locator('#quizSaveStatus')).toContainText('尚未保存');
  await expect(page.locator('#quizSaveStatus')).not.toContainText('已记录');
  expect(await rawProgress(page)).toBeNull();
  await page.evaluate(() => { window.limitWriteRejected = false; });
  await page.locator('#quizSave').press('Enter');
  await expect(page.locator('#quizSaveStatus')).toContainText('本机主题标记已记录');
  await expect(page.locator('#quizFirst')).toHaveText(first);
  expect(JSON.parse(await rawProgress(page))['uni:limit']).toBeGreaterThan(0);
});

test('极限练习本地诊断：共享重试成功事件同步当前状态', async ({page}) => {
  await rejectWrites(page);
  await openLimitQuiz(page);
  await fiveCorrect(page);
  await page.locator('#quizSave').press('Enter');
  await page.evaluate(() => { window.limitWriteRejected = false; });
  await page.locator('#math-progress-save-notice').getByRole('button', {name: '重试保存'}).press('Enter');
  await expect(page.locator('#quizSaveStatus')).toContainText('本机主题标记已记录');
  await expect(page.locator('#quizSummary')).toContainText('当前核对正确5/8');
});

test('极限练习本地诊断：损坏记录不被覆盖，恢复有效记录后合并', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('kv-math-progress-v2', 'broken-json'));
  await openLimitQuiz(page);
  await fiveCorrect(page);
  await page.locator('#quizSave').press('Enter');
  await expect(page.locator('#quizSaveStatus')).toContainText('尚未保存');
  expect(await rawProgress(page)).toBe('broken-json');
  await page.evaluate(() => localStorage.setItem('kv-math-progress-v2', JSON.stringify({'uni:matrix': 33})));
  await page.locator('#quizSave').press('Enter');
  const data = JSON.parse(await rawProgress(page));
  expect(data['uni:matrix']).toBe(33);
  expect(data['uni:limit']).toBeGreaterThan(0);
});

test('极限练习本地诊断：旧标记和其他主题不充当本轮成绩', async ({page}) => {
  await page.addInitScript(() => {
    localStorage.setItem('kv-math-progress', JSON.stringify({limit: 123, derivative: 456}));
    localStorage.setItem('kv-math-progress-v2', JSON.stringify({'uni:matrix': 77, 'middle:limit': 99}));
  });
  await openLimitQuiz(page);
  await expect(page.locator('#quizSaveStatus')).toContainText('历史主题标记');
  await expect(page.locator('#quizSummary')).toContainText('当前核对正确0/8');
  await expect(page.locator('#quizSave')).toBeDisabled();
  await fiveCorrect(page);
  await page.locator('#quizSave').press('Enter');
  const data = JSON.parse(await rawProgress(page));
  expect(data['uni:matrix']).toBe(77);
  expect(data['middle:limit']).toBe(99);
  expect(await page.evaluate(() => localStorage.getItem('kv-math-progress'))).toBe('{"limit":123,"derivative":456}');
});

test('极限练习本地诊断：题目未载入时不保存，演算仍可用', async ({page}) => {
  await page.route('**/math/uni/assets/limit-quiz-model.js', route => route.abort());
  await page.goto(url);
  await page.locator('[data-mode="quiz"]').click();
  await expect(page.locator('#quiz-unavailable')).toBeVisible();
  await expect(page.locator('#quizSave')).toHaveCount(0);
  await page.locator('[data-mode="compute"]').click();
  await expect(page.locator('#nextStep')).toBeVisible();
  expect(await rawProgress(page)).toBeNull();
});
