const {test, expect} = require('@playwright/test');

async function openMode(page, name) {
  await page.getByRole('tab', {name}).click();
  return page.getByRole('tabpanel');
}

async function setRange(page, selector, value) {
  await page.locator(selector).evaluate((input, nextValue) => {
    input.value = String(nextValue);
    input.dispatchEvent(new Event('input', {bubbles: true}));
  }, value);
}

test('三个模式页签有关联面板并支持方向键、Home 与 End', async ({page}) => {
  await page.goto('/physics/uni/nuclear.html');
  const tabs = page.getByRole('tablist', {name: '原子核物理模式'}).getByRole('tab');
  await expect(tabs).toHaveCount(3);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'mode-learn');
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'mode-practice');
  await page.keyboard.press('End');
  await expect(tabs.nth(2)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
});

test('三个半衰期先预测剩余比例，错后可重试', async ({page}) => {
  await page.goto('/physics/uni/nuclear.html');
  const task = page.locator('#task-nuclear-decay');
  await expect(task).toBeVisible();
  await task.getByRole('button', {name: 'N₀/4'}).click();
  await expect(task.getByRole('status')).toContainText('再试');
  await task.getByRole('button', {name: 'N₀/8'}).click();
  await expect(task.getByRole('status')).toContainText('三个半衰期');
  await expect(task).toHaveAttribute('data-complete', 'true');
  for (const answer of await task.getByRole('button').all()) await expect(answer).toBeDisabled();
});

test('学习滑杆有标签和值，衰变类型与 Canvas 摘要同步', async ({page}) => {
  await page.goto('/physics/uni/nuclear.html');
  await expect(page.locator('#half')).toHaveAccessibleName(/半衰期/);
  await setRange(page, '#half', 10);
  await expect(page.locator('#half')).toHaveAttribute('aria-valuetext', '10 秒');
  await expect(page.locator('#halfv')).toHaveText('10 s');
  await expect(page.locator('#n0')).toHaveAccessibleName('初始核数 N₀');
  await setRange(page, '#n0', 150);
  await expect(page.locator('#n0')).toHaveAttribute('aria-valuetext', '150 个原子核');
  await setRange(page, '#dtype', 2);
  await expect(page.locator('#dtype')).toHaveAccessibleName('衰变类型');
  await expect(page.locator('#dtype')).toHaveAttribute('aria-valuetext', 'γ 衰变');
  await expect(page.locator('#dtypev')).toHaveText('γ 衰变');
  await expect(page.locator('#learnCanvas')).toHaveAttribute('aria-label', /γ 衰变.*150.*10 秒/);
});

test('练习时间可手动设定，半衰期与八分之一目标按公式更新', async ({page}) => {
  await page.goto('/physics/uni/nuclear.html');
  await openMode(page, '练习');
  await expect(page.locator('#p-status')).toContainText('未达成');
  await expect(page.locator('#ptime')).toHaveAccessibleName('经过时间 t');
  await setRange(page, '#ptime', 5);
  await expect(page.locator('#ptime')).toHaveAttribute('aria-valuetext', '5.0 秒');
  await expect(page.locator('#p-n')).toHaveText('50 / 100');
  await expect(page.locator('#p-status')).toContainText('达成');

  await page.getByRole('button', {name: 'N 降至 N₀/8 以下'}).click();
  await expect(page.locator('#ptime')).toHaveValue('0');
  await expect(page.locator('#p-status')).toContainText('未达成');
  await setRange(page, '#ptime', 15);
  await expect(page.locator('#p-n')).toHaveText('13 / 100');
  await expect(page.locator('#p-status')).toContainText('达成');
  await expect(page.locator('#practiceCanvas')).toHaveAttribute('aria-label', /N₀\/8.*15\.0 秒/);
});

test('衰变播放可暂停并保留当前时间', async ({page}) => {
  await page.goto('/physics/uni/nuclear.html');
  await openMode(page, '练习');
  const play = page.locator('#p-play');
  await expect(play).toHaveAttribute('aria-pressed', 'false');
  await play.click();
  await expect(play).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => Number(await page.locator('#ptime').inputValue())).toBeGreaterThan(0);
  await play.click();
  await expect(play).toHaveAttribute('aria-pressed', 'false');
  const pausedAt = await page.locator('#ptime').inputValue();
  await page.waitForTimeout(250);
  await expect(page.locator('#ptime')).toHaveValue(pausedAt);
});

test('四题测验用按钮锁首答并保留三题正确完成门槛', async ({page}) => {
  await page.addInitScript(() => { window.nuclearProgressMarks = []; });
  await page.goto('/physics/uni/nuclear.html');
  await page.evaluate(() => {
    PageProgress.isDone = () => false;
    PageProgress.markDone = key => window.nuclearProgressMarks.push(key);
  });
  await openMode(page, '测验');
  const correct = [0, 1, 1, 1];
  const answerQuestion = async (index, isCorrect) => {
    const options = page.locator('#quiz-opts button');
    await options.nth(isCorrect ? correct[index] : (correct[index] + 1) % 4).click();
    await expect(options).toHaveCount(4);
    for (const option of await options.all()) await expect(option).toBeDisabled();
    await expect(page.locator('#quiz-fb')).toBeFocused();
  };

  await expect(page.locator('#quiz-submit')).toBeDisabled();
  for (let index = 0; index < 4; index++) {
    await answerQuestion(index, index < 2);
    if (index < 3) await page.locator('#quiz-next').click();
  }
  await page.locator('#quiz-submit').click();
  await expect(page.locator('#quiz-result')).toContainText('2/4');
  expect(await page.evaluate(() => window.nuclearProgressMarks)).toEqual([]);

  await page.locator('#quiz-retry').click();
  for (let index = 0; index < 4; index++) {
    await answerQuestion(index, index < 3);
    if (index < 3) await page.locator('#quiz-next').click();
  }
  await page.locator('#quiz-submit').click();
  await expect(page.locator('#quiz-result')).toContainText('3/4');
  expect(await page.evaluate(() => window.nuclearProgressMarks)).toEqual(['nuclear']);
});

test('320px 任务和控件先于 Canvas 且无横向溢出', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto('/physics/uni/nuclear.html');
  const metrics = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    taskTop: document.querySelector('#task-nuclear-decay').getBoundingClientRect().top,
    controlTop: document.querySelector('#half').getBoundingClientRect().top,
    canvasTop: document.querySelector('#learnCanvas').getBoundingClientRect().top,
    panelBeforeCanvas: Boolean(document.querySelector('#sec-learn .panel').compareDocumentPosition(document.querySelector('#learnCanvas')) & Node.DOCUMENT_POSITION_FOLLOWING),
    targetHeight: document.querySelector('#task-nuclear-decay button').getBoundingClientRect().height,
  }));
  expect(metrics.width).toBeLessThanOrEqual(320);
  expect(metrics.taskTop).toBeLessThan(metrics.canvasTop);
  expect(metrics.controlTop).toBeLessThan(metrics.canvasTop);
  expect(metrics.panelBeforeCanvas).toBe(true);
  expect(metrics.targetHeight).toBeGreaterThanOrEqual(44);
  const explanations = page.locator('details.concept-explanation');
  await expect(explanations).toHaveCount(2);
  for (const explanation of await explanations.all()) await expect(explanation).not.toHaveAttribute('open', '');
});
