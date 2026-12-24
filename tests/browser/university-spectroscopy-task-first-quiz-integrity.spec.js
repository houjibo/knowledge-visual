const { test, expect } = require('@playwright/test');

const url = '/chemistry/uni/09-spectroscopy.html';

const modeCases = [
  { section: 'ir', tab: '红外光谱 IR', attr: 'irmode', modes: ['spectrum', 'vibration', 'identify'] },
  { section: 'nmr', tab: '核磁共振 NMR', attr: 'nmrmode', modes: ['spectrum', 'spin', 'coupling'] },
  { section: 'ms', tab: '质谱 MS', attr: 'msmode', modes: ['spectrum', 'fragment', 'isotope'] },
  { section: 'practice', tab: '结构鉴定练习', attr: null, modes: [null] },
];

test('each spectral mode presents a short task before optional explanations', async ({ page }) => {
  await page.goto(url);
  for (const item of modeCases) {
    await page.getByRole('button', { name: item.tab, exact: true }).click();
    const panel = page.locator(`#sec-${item.section}`);
    const prompts = new Set();
    for (const mode of item.modes) {
      if (mode && item.attr) await panel.locator(`[data-${item.attr}="${mode}"]`).click();
      const prompt = panel.locator('.task-prompt');
      await expect(prompt).toBeVisible();
      prompts.add((await prompt.innerText()).trim());
      const details = panel.locator('details:visible');
      expect(await details.count()).toBeGreaterThan(0);
      for (let index = 0; index < await details.count(); index += 1) {
        await expect(details.nth(index)).not.toHaveAttribute('open', '');
      }
    }
    if (item.section !== 'practice') expect(prompts.size).toBe(item.modes.length);
  }

  const firstDetails = page.locator('#sec-practice details:visible').first();
  await firstDetails.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(firstDetails).toHaveAttribute('open', '');
});

test('320px and 390px controls have 44px targets and no horizontal overflow', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(url);
    const tabs = page.locator('.tabs button:visible');
    for (let index = 0; index < await tabs.count(); index += 1) {
      const height = await tabs.nth(index).evaluate(element => Math.round(element.getBoundingClientRect().height * 100) / 100);
      expect(height, `top-level button at ${width}px`).toBeGreaterThanOrEqual(44);
    }
    for (const item of modeCases) {
      await page.getByRole('button', { name: item.tab, exact: true }).click();
      const panel = page.locator(`#sec-${item.section}`);
      for (const mode of item.modes) {
        if (mode && item.attr) await panel.locator(`[data-${item.attr}="${mode}"]`).click();
        const controls = panel.locator('button:visible, input[type="range"]:visible, summary:visible');
        for (let index = 0; index < await controls.count(); index += 1) {
          const control = controls.nth(index);
          const bounds = await control.evaluate(element => {
            const rect = element.getBoundingClientRect();
            return {
              left: rect.left,
              right: rect.right,
              height: Math.round(rect.height * 100) / 100,
            };
          });
          expect(bounds.left, `${item.section} control left at ${width}px`).toBeGreaterThanOrEqual(0);
          expect(bounds.right, `${item.section} control right at ${width}px`).toBeLessThanOrEqual(width);
          expect(bounds.height, `${item.section} control target at ${width}px`).toBeGreaterThanOrEqual(44);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
          .toBe(0);
      }
    }
  }
});

test('structure options are keyboard buttons with one exposed selection', async ({ page }) => {
  await page.goto(url);
  await page.getByRole('button', { name: '结构鉴定练习', exact: true }).click();
  const group = page.getByRole('group', { name: /第 1 题答案/ });
  const options = group.getByRole('button');
  await expect(options).toHaveCount(4);
  await expect(options.nth(0)).toHaveAccessibleName('乙醇');
  await options.nth(1).focus();
  await page.keyboard.press('Space');
  await expect(options.nth(1)).toBeFocused();
  await expect(options.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(group.locator('button[aria-pressed="true"]')).toHaveCount(1);
  await page.locator('#quizCheck').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#quizFeedback')).toContainText('正确');
});

test('a wrong first response stays wrong for completion after returning and correcting it', async ({ page }) => {
  await page.goto(url);
  for (const section of ['nmr', 'ms', 'practice']) {
    await page.getByRole('button', { name: section === 'nmr' ? '核磁共振 NMR' : section === 'ms' ? '质谱 MS' : '结构鉴定练习', exact: true }).click();
  }

  const answers = [1, 1, 2, 0, 1];
  await page.locator('.quiz-opt').nth(0).click();
  await page.locator('#quizCheck').click();
  await expect(page.locator('#quizFeedback')).toContainText('错误');
  for (const answer of answers.slice(1)) {
    await page.locator('#quizNext').click();
    await page.locator('.quiz-opt').nth(answer).click();
    await page.locator('#quizCheck').click();
    await expect(page.locator('#quizFeedback')).toContainText('正确');
  }

  await page.locator('#quizNext').click();
  await expect(page.locator('.quiz-opt').nth(0)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#quizFeedback')).toContainText('错误');
  await page.locator('.quiz-opt').nth(answers[0]).click();
  await page.locator('#quizCheck').click();
  await expect(page.locator('#quizFeedback')).toContainText('正确');
  await expect(page.locator('#quizFeedback')).toContainText('首答');
  await expect(page.locator('#done-mark')).toBeHidden();
  const savedProgress = await page.evaluate(() => JSON.parse(localStorage.getItem('kv-chemistry-uni-progress') || '{}'));
  expect(savedProgress).not.toHaveProperty('09-spectroscopy');
});

test('the five existing answer sets and all-correct completion rule remain intact', async ({ page }) => {
  await page.goto(url);
  for (const name of ['核磁共振 NMR', '质谱 MS', '结构鉴定练习']) {
    await page.getByRole('button', { name, exact: true }).click();
  }
  const expectedOptions = [
    ['乙醇', '丙酮', '丙醛', '乙酸'],
    ['乙醚', '乙醇', '乙醛', '乙酸'],
    ['苯酚', '苯甲醛', '甲苯', '苯乙烯'],
    ['苯胺', '苯酚', '硝基苯', 'N-甲基苯胺'],
    ['溴苯', '氯苯', '碘苯', '氟苯'],
  ];
  const correctIndices = [1, 1, 2, 0, 1];
  for (let index = 0; index < expectedOptions.length; index += 1) {
    expect(await page.locator('.quiz-opt').allTextContents()).toEqual(expectedOptions[index]);
    await page.locator('.quiz-opt').nth(correctIndices[index]).click();
    await page.locator('#quizCheck').click();
    await expect(page.locator('#quizFeedback')).toContainText('正确');
    if (index < expectedOptions.length - 1) await page.locator('#quizNext').click();
  }
  await expect(page.locator('#done-mark')).toBeVisible();
  const savedProgress = await page.evaluate(() => JSON.parse(localStorage.getItem('kv-chemistry-uni-progress') || '{}'));
  expect(savedProgress).toHaveProperty('09-spectroscopy');
});

test('returning to a question keeps its spectral evidence unchanged', async ({ page }) => {
  await page.goto(url);
  await page.getByRole('button', { name: '结构鉴定练习', exact: true }).click();
  const canvas = page.locator('#practiceCanvas');
  const before = await canvas.evaluate(element => element.toDataURL());
  await page.locator('#quizNext').click();
  await page.locator('#quizPrev').click();
  const after = await canvas.evaluate(element => element.toDataURL());
  expect(after).toBe(before);
});
