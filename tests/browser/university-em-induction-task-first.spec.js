const {test, expect} = require('@playwright/test');

test('四个主题可通过语义页签和键盘切换', async ({page}) => {
  await page.goto('/physics/uni/em-induction.html');
  const tabs = page.getByRole('tablist', {name: '电磁感应主题'}).getByRole('tab');
  await expect(tabs).toHaveCount(4);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#sec1')).toHaveAttribute('aria-labelledby', 'topic-faraday');
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await page.keyboard.press('End');
  await expect(tabs.nth(3)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
});

test('法拉第实验先预测，运动强度和磁铁位置均有可访问读数', async ({page}) => {
  await page.goto('/physics/uni/em-induction.html');
  const task = page.locator('#task-faraday');
  await expect(task).toBeVisible();
  await task.getByRole('button', {name: '感应电动势保持不变'}).click();
  await expect(task.getByRole('status')).toContainText('再试');
  await task.getByRole('button', {name: '感应电动势增大'}).click();
  await expect(task.getByRole('status')).toContainText('变化率');
  await expect(task).toHaveAttribute('data-complete', 'true');

  const speed = page.locator('#speed');
  await expect(speed).toHaveAccessibleName('磁铁运动强度');
  await speed.evaluate(input => { input.value = '10'; input.dispatchEvent(new Event('input', {bubbles: true})); });
  await expect(speed).toHaveAttribute('aria-valuetext', /10/);
  await expect(page.locator('#speedVal')).toContainText('10');
  await expect(page.locator('#magnetPosition')).toHaveAccessibleName('磁铁位置');
  await page.locator('#magnetPosition').evaluate(input => { input.value = '400'; input.dispatchEvent(new Event('input', {bubbles: true})); });
  await expect(page.locator('#magnetPositionVal')).toHaveText('400 px');
  await expect(page.locator('#c1')).toHaveAttribute('aria-label', /磁铁位置 400 px/);
  await expect(page.locator('#c1')).toHaveAttribute('aria-label', /线圈匝数.*磁通量/);
  await expect(page.locator('#emfInfo')).toContainText('相对感应电动势');
  await page.locator('#autoMove').click();
  await expect(page.locator('#autoMove')).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('tab', {name: /麦克斯韦方程/}).click();
  await expect(page.locator('#autoMove')).toHaveAttribute('aria-pressed', 'false');
});

test('麦克斯韦方程按钮能用键盘选择并显示短反馈', async ({page}) => {
  await page.goto('/physics/uni/em-induction.html');
  await page.getByRole('tab', {name: /麦克斯韦方程/}).click();
  const faraday = page.getByRole('button', {name: /法拉第定律/});
  await faraday.focus();
  await page.keyboard.press('Enter');
  await expect(faraday).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#eqDesc')).toContainText('变化磁场');
  const animate = page.locator('#animateEq');
  await animate.click();
  await expect(animate).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#c2')).toHaveAttribute('aria-label', /法拉第定律/);
  await page.getByRole('tab', {name: /涡流与自感/}).click();
  await expect(animate).toHaveAttribute('aria-pressed', 'false');
});

test('涡流任务可重试，频率与模式状态同步', async ({page}) => {
  await page.goto('/physics/uni/em-induction.html');
  await page.getByRole('tab', {name: /涡流与自感/}).click();
  const task = page.locator('#task-eddy');
  await task.getByRole('button', {name: '涡流变化速度不变'}).click();
  await expect(task.getByRole('status')).toContainText('再试');
  await task.getByRole('button', {name: '涡流变化更快'}).click();
  await expect(task.getByRole('status')).toContainText('频率');
  await expect(task).toHaveAttribute('data-complete', 'true');
  const frequency = page.locator('#freq');
  await expect(frequency).toHaveAccessibleName('磁场变化频率');
  await frequency.evaluate(input => { input.value = '4'; input.dispatchEvent(new Event('input', {bubbles: true})); });
  await expect(frequency).toHaveAttribute('aria-valuetext', /4 Hz/);
  await page.locator('#toggleMode').click();
  await expect(page.locator('#toggleMode')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#eddyInfo')).toContainText('自感');
  await expect(page.locator('#c3')).toHaveAttribute('aria-label', /自感/);
});

test('测验首答锁定选项并在作答后才允许继续', async ({page}) => {
  await page.goto('/physics/uni/em-induction.html');
  await page.getByRole('tab', {name: /互动练习/}).click();
  const next = page.locator('#nextQuiz');
  await expect(next).toBeDisabled();
  await expect(next).toHaveText('先答题');
  const answers = page.locator('#quizArea button[data-answer]');
  await expect(answers).toHaveCount(4);
  await answers.nth(1).click();
  await expect(page.locator('#quizArea button[data-answer]').first()).toBeDisabled();
  await expect(page.locator('#quizFeedback')).toBeFocused();
  await expect(next).toBeEnabled();
  await expect(next).toHaveText('下一题 →');
  await next.click();
  await expect(page.locator('#quizQuestion')).toContainText('楞次定律');
  await expect(next).toBeDisabled();
});

test('测验 6/8 不点亮，7/8 首答正确保留 em-induction 进度键', async ({page}) => {
  await page.addInitScript(() => { window.emProgressMarks = []; });
  await page.goto('/physics/uni/em-induction.html');
  await page.evaluate(() => {
    PageProgress.isDone = () => false;
    PageProgress.markDone = key => window.emProgressMarks.push(key);
  });
  await page.getByRole('tab', {name: /互动练习/}).click();
  const correct = [1, 1, 2, 1, 1, 2, 1, 1];
  for (let index = 0; index < correct.length; index++) {
    const chosen = index < 6 ? correct[index] : (correct[index] + 1) % 4;
    await page.locator('#quizArea button[data-answer]').nth(chosen).click();
    if (index < correct.length - 1) await page.locator('#nextQuiz').click();
  }
  await expect(page.locator('#quizScore')).toContainText('6 / 8');
  expect(await page.evaluate(() => window.emProgressMarks)).toEqual([]);

  await page.locator('#restartQuiz').click();
  for (let index = 0; index < correct.length; index++) {
    const chosen = index < 7 ? correct[index] : (correct[index] + 1) % 4;
    await page.locator('#quizArea button[data-answer]').nth(chosen).click();
    if (index < correct.length - 1) await page.locator('#nextQuiz').click();
  }
  await expect(page.locator('#quizScore')).toContainText('7 / 8');
  expect(await page.evaluate(() => window.emProgressMarks)).toEqual(['em-induction']);
  await expect(page.locator('#restartQuiz')).toBeVisible();
});

test('320px 首屏先显示短任务和控件，导航不遮标题且无横向溢出', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto('/physics/uni/em-induction.html');
  const metrics = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    taskTop: document.querySelector('#task-faraday').getBoundingClientRect().top,
    speedBottom: document.querySelector('#speed').getBoundingClientRect().bottom,
    speedHeight: document.querySelector('#speed').getBoundingClientRect().height,
    answerHeight: document.querySelector('#task-faraday .task-choice').getBoundingClientRect().height,
    canvasTop: document.querySelector('#c1').getBoundingClientRect().top,
    headingTop: document.querySelector('header h1').getBoundingClientRect().top,
    navigationBottom: document.querySelector('.kv-nav').getBoundingClientRect().bottom
  }));
  expect(metrics.width).toBeLessThanOrEqual(320);
  expect(metrics.taskTop).toBeLessThan(metrics.canvasTop);
  expect(metrics.speedBottom).toBeLessThan(metrics.canvasTop);
  expect(metrics.speedHeight).toBeGreaterThanOrEqual(44);
  expect(metrics.answerHeight).toBeGreaterThanOrEqual(44);
  expect(metrics.headingTop).toBeGreaterThanOrEqual(metrics.navigationBottom);
});
