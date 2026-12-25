const {test, expect} = require('@playwright/test');

const url = '/chemistry/uni/06-acid-base.html';
const tabNames = {
  theory: '酸碱理论',
  buffer: '缓冲溶液',
  precipitation: '沉淀溶解',
  quiz: '练习测试'
};

test('buffer, precipitation and quiz each start with a short actionable task', async ({page}) => {
  await page.goto(url);
  for (const [section, name] of Object.entries(tabNames)) {
    await page.getByRole('group', {name: '酸碱平衡主题'}).getByRole('button', {name, exact: true}).click();
    const target = section === 'theory' || section === 'quiz'
      ? page.locator(`#${section}`)
      : page.locator(section === 'buffer' ? '#bufferPanel' : '#precipPanel');
    await expect(target.locator('.task-prompt')).toBeVisible();
  }
  for (const id of ['theoryDetails', 'bufferDetails', 'precipitationDetails']) {
    await expect(page.locator(`#${id}`)).not.toHaveAttribute('open', '');
  }
});

test('returning to a question restores its selection and immediate feedback', async ({page}) => {
  await page.goto(url);
  await page.getByRole('group', {name: '酸碱平衡主题'}).getByRole('button', {name: '练习测试', exact: true}).click();
  const options = page.locator('#quizOptions button');
  await options.nth(0).click();
  await expect(page.locator('#quizFeedback')).toContainText('正确答案是 NH₃');
  await page.locator('#quizNext').click();
  await page.locator('#quizPrev').click();
  await expect(page.locator('#quizOptions button').nth(0)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#quizFeedback')).toContainText('正确答案是 NH₃');
  await page.locator('#quizOptions button').nth(1).click();
  await expect(page.locator('#quizFeedback')).toContainText('✓');
});

test('visiting every topic does not complete until all five questions are answered correctly', async ({page}) => {
  await page.addInitScript(() => localStorage.removeItem('kv-chemistry-uni-progress'));
  await page.goto(url);
  const topics = page.getByRole('group', {name: '酸碱平衡主题'});
  for (const name of Object.values(tabNames)) {
    await topics.getByRole('button', {name, exact: true}).click();
  }
  await expect(page.locator('#done-mark')).toBeEmpty();
  expect(await page.evaluate(() => PageProgress.isDone('06-acid-base'))).toBe(false);

  await topics.getByRole('button', {name: '练习测试', exact: true}).click();
  await page.locator('#quizOptions button').nth(1).click();
  await page.locator('#quizOptions button').nth(1).click();
  await expect(page.locator('#quizProgress')).toHaveText('不同题目已答对 1/5');
  await page.locator('#quizNext').click();
  await expect(page.locator('#quizProgress')).toHaveText('不同题目已答对 1/5');
  await page.locator('#quizPrev').click();
  for (const [question, correctIndex] of [1, 2, 2, 2, 1].entries()) {
    await page.locator('#quizOptions button').nth(correctIndex).click();
    await expect(page.locator('#quizFeedback')).toContainText('✓');
    if (question < 4) await page.locator('#quizNext').click();
  }
  await expect(page.locator('#done-mark')).toContainText('已完成');
  expect(await page.evaluate(() => PageProgress.isDone('06-acid-base'))).toBe(true);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('kv-chemistry-uni-progress') || '{}'));
  expect(stored).toHaveProperty('06-acid-base');
});

test('visible controls have 44px targets and do not overflow at 320px or 390px', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 800});
    await page.goto(url);
    const topics = page.getByRole('group', {name: '酸碱平衡主题'});
    for (const name of Object.values(tabNames)) {
      await topics.getByRole('button', {name, exact: true}).click();
      if (name === '酸碱理论') {
        for (const mode of ['阿伦尼乌斯', '布朗斯特-劳里', '路易斯']) {
          await page.getByRole('group', {name: '酸碱理论模式'}).getByRole('button', {name: mode, exact: true}).click();
          await expectVisibleTargets(page, width);
        }
      } else {
        await expectVisibleTargets(page, width);
      }
    }
  }
});

async function expectVisibleTargets(page, width) {
  const controls = page.locator('button:visible, input[type="range"]:visible, summary:visible');
  for (let index = 0; index < await controls.count(); index += 1) {
    const bounds = await controls.nth(index).evaluate(element => {
      const rect = element.getBoundingClientRect();
      return {
        left: rect.left,
        right: rect.right,
        height: Math.round(rect.height * 100) / 100,
      };
    });
    expect(bounds.left).toBeGreaterThanOrEqual(0);
    expect(bounds.right).toBeLessThanOrEqual(width);
    expect(bounds.height).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
}
