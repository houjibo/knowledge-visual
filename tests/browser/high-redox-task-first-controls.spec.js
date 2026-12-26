const {test, expect} = require('@playwright/test');

const url = '/chemistry/high/redox.html';

test('five learning modes are native buttons with synchronized keyboard state', async ({page}) => {
  await page.goto(url);
  const group = page.getByRole('group', {name: '氧化还原学习模式'});
  const modes = group.getByRole('button');
  await expect(modes).toHaveCount(5);
  await expect(modes.nth(0)).toHaveAttribute('aria-pressed', 'true');

  await modes.nth(1).focus();
  await page.keyboard.press('Space');
  await expect(modes.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(modes.nth(0)).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#panel')).toContainText('电子转移可视化');

  await modes.nth(2).focus();
  await page.keyboard.press('Enter');
  await expect(modes.nth(2)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#panel')).toContainText('氧化还原方程式配平');
});

test('concept challenge gives retry feedback without changing curriculum progress', async ({page}) => {
  await page.goto(url);
  const conceptChallenge = page.locator('#redoxChallenge');
  await expect(conceptChallenge).toBeVisible();
  const progressBefore = await page.evaluate(() => PageProgress.isDone('redox'));

  const wrongChoice = page.getByRole('button', {name: '还原', exact: true});
  if (test.info().project.name === 'mobile') await wrongChoice.tap();
  else await wrongChoice.click();
  await expect(page.locator('#redoxChallengeFeedback')).toContainText('0 升到 +1');
  const correctChoice = page.getByRole('button', {name: '氧化', exact: true});
  if (test.info().project.name === 'mobile') await correctChoice.tap();
  else await correctChoice.click();
  await expect(page.locator('#redoxChallengeFeedback')).toContainText('失去电子');
  expect(await page.evaluate(() => PageProgress.isDone('redox'))).toBe(progressBefore);

  await page.getByRole('button', {name: '观察电子转移动画', exact: true}).click();
  await expect(page.locator('#panel')).toContainText('电子转移可视化');
  await expect(page.getByRole('group', {name: '氧化还原学习模式'}).getByRole('button', {name: /电子转移/}))
    .toHaveAttribute('aria-pressed', 'true');
});

test('reaction, balancing and example choices are keyboard buttons with one pressed choice', async ({page}) => {
  await page.goto(url);
  await page.locator('.tabs').getByRole('button', {name: /电子转移/}).click();
  const reactions = page.getByRole('group', {name: '电子转移反应选择'}).getByRole('button');
  await expect(reactions).toHaveCount(3);
  await reactions.nth(1).focus();
  await page.keyboard.press('Enter');
  await expect(reactions.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#rxnSwitch button[aria-pressed="true"]')).toHaveCount(1);
  await expect(page.locator('#eqDisplay')).toContainText('Fe');

  await page.locator('.tabs').getByRole('button', {name: /方程式配平/}).click();
  const problems = page.getByRole('group', {name: '方程式配平题目'}).getByRole('button');
  await expect(problems).toHaveCount(3);
  await problems.nth(1).focus();
  await page.keyboard.press('Space');
  await expect(problems.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#balArea')).toContainText('Cu');

  await page.locator('.tabs').getByRole('button', {name: /经典反应/}).click();
  const examples = page.getByRole('group', {name: '经典反应案例'}).getByRole('button');
  await expect(examples).toHaveCount(3);
  await examples.nth(1).focus();
  await page.keyboard.press('Enter');
  await expect(examples.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#exDetail')).toContainText('Zn + CuSO₄');
});

test('explanations are closed until requested and remain keyboard expandable', async ({page}) => {
  await page.goto(url);
  const definitions = page.locator('#redoxDefinitions');
  await expect(definitions).toBeVisible();
  await expect(definitions).not.toHaveAttribute('open', '');
  const firstVisibleText = await page.locator('#panel').evaluate(element => element.innerText.replace(/\s/g, '').length);
  const summary = definitions.locator('summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(definitions).toHaveAttribute('open', '');
  await expect(definitions).toContainText('氧化与还原同时发生');
  const expandedText = await page.locator('#panel').evaluate(element => element.innerText.replace(/\s/g, '').length);
  expect(expandedText).toBeGreaterThan(firstVisibleText);

  for (const [mode, selector] of [
    [/电子转移/, '#electronAnalysis'],
    [/方程式配平/, '#balanceSteps'],
    [/经典反应/, '#exampleExplanations'],
  ]) {
    await page.locator('.tabs').getByRole('button', {name: mode}).click();
    const details = page.locator(selector);
    await expect(details).toBeVisible();
    await expect(details).not.toHaveAttribute('open', '');
    await details.locator('summary').focus();
    await page.keyboard.press('Space');
    await expect(details).toHaveAttribute('open', '');
  }
});

test('quiz answers use pressed buttons and announce feedback while preserving completion threshold', async ({page}) => {
  await page.goto(url);
  await page.locator('.tabs').getByRole('button', {name: /互动练习/}).click();
  const group = page.getByRole('group', {name: /在反应 2Na/});
  const options = group.getByRole('button');
  await expect(options).toHaveCount(4);
  await expect(options.nth(0)).toHaveAccessibleName(/A\. Na 是氧化剂/);
  await options.nth(2).focus();
  await page.keyboard.press('Space');
  await expect(options.nth(2)).toHaveAttribute('aria-pressed', 'true');
  await expect(group.locator('button[aria-pressed="true"]')).toHaveCount(1);
  await expect(page.locator('#quizFb')).toContainText('正确');

  for (const answer of [2, 0]) {
    await page.locator('#nextQ').click();
    await page.locator('#quizOpts button').nth(answer).click();
  }
  await expect(page.locator('#done-mark')).toContainText('已完成');
  await page.reload();
  await expect(page.locator('#done-mark')).toContainText('已完成');
});

test('320px and 390px layouts keep visible controls at least 44px high without overflow', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 800});
    await page.goto(url);
    const mainButtons = page.locator('.tabs button:visible');
    await expect(mainButtons).toHaveCount(5);
    for (let index = 0; index < await mainButtons.count(); index += 1) {
      const height = await mainButtons.nth(index).evaluate(element => element.getBoundingClientRect().height);
      expect(height).toBeGreaterThanOrEqual(44);
    }
    const firstTaskControls = page.locator('#redoxChallenge button:visible');
    await expect(firstTaskControls).toHaveCount(3);
    for (let index = 0; index < await firstTaskControls.count(); index += 1) {
      const bounds = await firstTaskControls.nth(index).evaluate(element => {
        const rect = element.getBoundingClientRect();
        return {bottom: rect.bottom, viewportHeight: window.innerHeight};
      });
      expect(bounds.bottom).toBeLessThanOrEqual(bounds.viewportHeight);
    }
    for (const modeName of [/电子转移/, /方程式配平/, /经典反应/, /互动练习/]) {
      await page.locator('.tabs').getByRole('button', {name: modeName}).click();
      const controls = page.locator('#panel button:visible, #panel input:visible');
      for (let index = 0; index < await controls.count(); index += 1) {
        const bounds = await controls.nth(index).evaluate(element => {
          const rect = element.getBoundingClientRect();
          return {left: rect.left, right: rect.right, height: rect.height};
        });
        expect(bounds.left).toBeGreaterThanOrEqual(0);
        expect(bounds.right).toBeLessThanOrEqual(width);
        expect(bounds.height).toBeGreaterThanOrEqual(44);
      }
      const overflow = await page.evaluate(() => {
        const viewWidth = document.documentElement.clientWidth;
        return {
          amount: document.documentElement.scrollWidth - viewWidth,
          elements: [...document.body.querySelectorAll('*')]
            .map(element => ({
              tag: element.tagName,
              id: element.id,
              className: typeof element.className === 'string' ? element.className : '',
              right: Math.round(element.getBoundingClientRect().right),
              text: element.textContent.trim().slice(0, 50),
            }))
            .filter(element => element.right > viewWidth + 1)
            .slice(0, 8),
        };
      });
      expect(overflow.amount, JSON.stringify({width, modeName: modeName.source, ...overflow})).toBe(0);
    }
  }
});
