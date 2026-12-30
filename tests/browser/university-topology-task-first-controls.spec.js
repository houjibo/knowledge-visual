const {test, expect} = require('@playwright/test');

const topic = '/math/uni/topology.html';
const quizAnswers = [2, 1, 1, 2, 2, 1, 2, 1];

async function answerQuiz(page, answers) {
  await page.locator('.tab[data-tab="quiz"]').click();
  for (let index = 0; index < answers.length; index++) {
    await page.locator("#quizOpts .quiz-opt").nth(answers[index]).click();
    if (index < answers.length - 1) await page.locator('#btnNextQ').click();
  }
  await page.locator('#btnNextQ').click();
}

test('320px 四主题使用语义页签并支持键盘切换', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto(topic);
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(4);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#sec-mobius')).toBeVisible();
  await page.keyboard.press('Home');
  const taskBounds = await page.locator('#euler-prediction').boundingBox();
  const canvasBounds = await page.locator('#cvEuler').boundingBox();
  expect(taskBounds.y).toBeLessThan(canvasBounds.y);
  expect(taskBounds.y + taskBounds.height).toBeLessThanOrEqual(740);
  await page.keyboard.press('End');
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
});

test('欧拉示性数先预测再比较两种凸多面体', async ({page}) => {
  await page.goto(topic);
  const task = page.locator('#euler-prediction');
  await expect(task).toBeVisible();
  await task.getByRole('button', {name: '变为 0'}).click();
  await expect(page.locator('#euler-prediction-feedback')).toContainText('再试');
  await task.getByRole('button', {name: '保持为 2'}).click();
  await expect(page.locator('#euler-prediction-feedback')).toContainText('4−6+4=2');
  await expect(page.locator('#euler-prediction-feedback')).toContainText('8−12+6=2');
  await expect(page.evaluate(() => PageProgress.isDone('topology'))).resolves.toBe(false);
});

test('三主题补充说明默认折叠且可键盘展开', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto(topic);
  const notes = [
    {tab: 'euler', id: '#euler-notes', text: '连续形变'},
    {tab: 'mobius', id: '#mobius-notes', text: '参数方程'},
    {tab: 'classify', id: '#surface-notes', text: '可定向闭曲面'},
  ];
  for (const note of notes) {
    await page.locator(`.tab[data-tab="${note.tab}"]`).click();
    const details = page.locator(note.id);
    await expect(details).not.toHaveAttribute('open', '');
    await details.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(details).toHaveAttribute('open', '');
    await expect(details).toContainText(note.text);
    await page.keyboard.press('Space');
    await expect(details).not.toHaveAttribute('open', '');
  }
});

test('欧拉模型切换多面体时顶点边面和示性数同步', async ({page}) => {
  await page.goto(topic);
  const polyhedron = page.locator('#selPoly');
  await expect(polyhedron).toHaveAccessibleName(/多面体/);
  await polyhedron.selectOption('cube');
  await expect(page.locator('#statV')).toHaveText('8');
  await expect(page.locator('#statE')).toHaveText('12');
  await expect(page.locator('#statF')).toHaveText('6');
  await expect(page.locator('#statChi')).toHaveText('2');
  await polyhedron.selectOption('torus');
  await expect(page.locator('#statChi')).toHaveText('0');
  await expect(page.locator('#cvEuler')).toHaveAttribute('aria-label', /圆环面/);
  await page.locator('.tab[data-tab="classify"]').click();
  await page.locator('#selSurface').selectOption('klein');
  await expect(page.locator('#surfaceInfo')).toContainText('不可定向');
  await expect(page.locator('#cvClassify')).toHaveAttribute('aria-label', /不可定向.*欧拉示性数0/);
});

test('莫比乌斯滑块更新参数、方向摘要和画布名称', async ({page}) => {
  await page.goto(topic);
  await page.locator('.tab[data-tab="mobius"]').click();
  const slider = page.locator('#sliderU');
  await expect(slider).toHaveAccessibleName(/环行位置/);
  await slider.focus();
  await page.keyboard.press('End');
  await expect(page.locator('#valU')).toHaveText('360°');
  await expect(page.locator('#mobius-summary')).toContainText('反转');
  await expect(page.locator('#cvMobius')).toHaveAttribute('aria-label', /360/);
});

test('莫比乌斯动画按钮同步播报运行状态', async ({page}) => {
  await page.goto(topic);
  await page.locator('.tab[data-tab="mobius"]').click();
  const animate = page.locator('#btnAnimate');
  await expect(animate).toHaveAttribute('aria-pressed', 'false');
  await animate.click();
  await expect(animate).toHaveAttribute('aria-pressed', 'true');
  await expect(animate).toHaveText(/停止/);
  await animate.click();
  await expect(animate).toHaveAttribute('aria-pressed', 'false');
});

test('测验选项可键盘作答并播报错误反馈', async ({page}) => {
  await page.goto(topic);
  await page.locator('.tab[data-tab="quiz"]').click();
  const wrong = page.locator('#quizOpts .quiz-opt').nth(0);
  await expect(wrong).toHaveRole('button');
  await wrong.focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('status')).toContainText('错误');
  const next = page.locator('#btnNextQ');
  await expect(next).toBeVisible();
  await expect(next).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#quizOpts .quiz-opt').nth(0)).toBeFocused();
  await expect(page.evaluate(() => PageProgress.isDone('topology'))).resolves.toBe(false);
});

test('八题中首答五题正确时记录原有课程完成', async ({page}) => {
  await page.goto(topic);
  await answerQuiz(page, [...quizAnswers.slice(0, 5), 0, 0, 0]);
  await expect(page.locator('#quizDone')).toBeVisible();
  await expect(page.locator('#finalScore')).toHaveText('5');
  await expect(page.evaluate(() => PageProgress.isDone('topology'))).resolves.toBe(true);
});

test('八题首答仅四题正确时不记录课程完成', async ({page}) => {
  await page.goto(topic);
  await answerQuiz(page, [...quizAnswers.slice(0, 4), 0, 0, 0, 0]);
  await expect(page.locator('#quizDone')).toBeVisible();
  await expect(page.locator('#finalScore')).toHaveText('4');
  await expect(page.evaluate(() => PageProgress.isDone('topology'))).resolves.toBe(false);
});
