const {test, expect} = require('@playwright/test');

const url = '/chemistry/uni/08-organic-mechanism.html';

test('organic mechanism topics, reaction modes and playback expose keyboard state', async ({page}) => {
  await page.goto(url);
  const topics = page.getByRole('group', {name: '有机反应机理主题'});
  const stereo = topics.getByRole('button', {name: '立体化学', exact: true});
  await stereo.focus();
  await page.keyboard.press('Enter');
  await expect(stereo).toBeFocused();
  await expect(stereo).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#stereo')).toHaveClass(/active/);
  expect(await topics.locator('button[aria-pressed="true"]').count()).toBe(1);

  await topics.getByRole('button', {name: '反应机理'}).click();
  const mechanisms = page.getByRole('group', {name: '反应机理选择'});
  const sn1 = mechanisms.getByRole('button', {name: /SN1/});
  await sn1.focus();
  await page.keyboard.press('Space');
  await expect(sn1).toBeFocused();
  await expect(sn1).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#mechType')).toHaveText('SN1');
  await expect(page.locator('#intermediate')).toHaveText('碳正离子');
  expect(await mechanisms.locator('button[aria-pressed="true"]').count()).toBe(1);

  const play = page.locator('#playBtn');
  await play.focus();
  await page.keyboard.press('Enter');
  await expect(play).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', {name: '⏸ 暂停'})).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(play).toHaveAttribute('aria-pressed', 'false');
});

test('stereochemistry and synthesis modes preserve synchronized selection state', async ({page}) => {
  await page.goto(url);
  const topics = page.getByRole('group', {name: '有机反应机理主题'});

  await topics.getByRole('button', {name: '立体化学'}).click();
  const stereoModes = page.getByRole('group', {name: '立体化学表示方式'});
  const fischer = stereoModes.getByRole('button', {name: 'Fischer 投影'});
  await fischer.focus();
  await page.keyboard.press('Enter');
  await expect(fischer).toHaveAttribute('aria-pressed', 'true');
  expect(await stereoModes.locator('button[aria-pressed="true"]').count()).toBe(1);

  await topics.getByRole('button', {name: '合成设计'}).click();
  const synthesis = page.getByRole('group', {name: '合成反应选择'});
  const wittig = synthesis.getByRole('button', {name: 'Wittig 反应', exact: true});
  await wittig.focus();
  await page.keyboard.press('Space');
  await expect(wittig).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#synthName')).toHaveText('Wittig 反应');
  expect(await synthesis.locator('button[aria-pressed="true"]').count()).toBe(1);
});

test('reaction, stereochemistry and synthesis sliders have labels and unit values', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  const topics = page.getByRole('group', {name: '有机反应机理主题'});
  const cases = [
    {section: 'mechanism', id: 'rxnProgress', name: /反应进度/, next: '1', spoken: '反应进度 = 1%', visible: '1%'},
    {section: 'stereo', id: 'stereoAngle', name: /立体化学观察角度/, next: '31', spoken: '立体化学观察角度 = 31 度', visible: '31°'},
    {section: 'synthesis', id: 'synthStep', name: /合成步骤/, next: '2', spoken: '合成步骤 = 第 2 步', visible: '步骤 2'}
  ];
  for (const item of cases) {
    const topicName = item.section === 'mechanism' ? '反应机理' : item.section === 'stereo' ? '立体化学' : '合成设计';
    await topics.getByRole('button', {name: topicName}).click();
    const slider = page.getByRole('slider', {name: item.name});
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(slider).toBeFocused();
    await expect(slider).toHaveValue(item.next);
    await expect(slider).toHaveAttribute('aria-valuetext', item.spoken);
    await expect(page.locator(`#${item.id}Val`)).toHaveText(item.visible);
  }
  expect(errors).toEqual([]);
});

test('organic reaction canvas description follows mechanism, stereochemistry and synthesis states', async ({page}) => {
  await page.goto(url);
  const canvas = page.getByRole('img', {name: '有机反应机理结构与能量图'});
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute('aria-describedby', 'organicCanvasDescription');
  const description = page.locator('#organicCanvasDescription');
  await expect(description).toContainText('SN2');
  const firstDescription = await description.textContent();

  const topics = page.getByRole('group', {name: '有机反应机理主题'});
  const mechanisms = page.getByRole('group', {name: '反应机理选择'});
  await mechanisms.getByRole('button', {name: /SN1/}).click();
  await expect(description).toContainText('SN1');
  await expect(description).not.toHaveText(firstDescription);
  const reactionProgress = page.getByRole('slider', {name: /反应进度/});
  await reactionProgress.focus();
  await page.keyboard.press('ArrowRight');
  await expect(description).toContainText('1%');

  await topics.getByRole('button', {name: '立体化学'}).click();
  const stereoModes = page.getByRole('group', {name: '立体化学表示方式'});
  await stereoModes.getByRole('button', {name: 'S 构型'}).click();
  const stereoAngle = page.getByRole('slider', {name: /立体化学观察角度/});
  await stereoAngle.focus();
  await page.keyboard.press('ArrowRight');
  await expect(description).toContainText('S 构型');
  await expect(description).toContainText('31°');
  await stereoModes.getByRole('button', {name: 'Fischer 投影'}).click();
  await expect(description).toContainText('Fischer 投影');
  await expect(description).toContainText('横向 OH 和 NH₂ 键朝前');

  await topics.getByRole('button', {name: '合成设计'}).click();
  const synthesis = page.getByRole('group', {name: '合成反应选择'});
  await synthesis.getByRole('button', {name: 'Wittig 反应'}).click();
  const synthStep = page.getByRole('slider', {name: /合成步骤/});
  await synthStep.focus();
  await page.keyboard.press('ArrowRight');
  await expect(description).toContainText('Wittig 反应');
  await expect(description).toContainText('第 2 步');
  await expect(description).toContainText('烯烃');
});

test('experiment prompts lead each panel and conceptual explanations open on request', async ({page}) => {
  await page.goto(url);
  await expect(page.getByText(/切换 SN2、SN1、E2 或 E1 并拖动进度/)).toBeVisible();
  const mechanismDetails = page.locator('#mechanismDetails');
  await expect(mechanismDetails).not.toHaveAttribute('open', '');
  await mechanismDetails.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(mechanismDetails.getByText(/SN2.*一步协同/)).toBeVisible();

  const topics = page.getByRole('group', {name: '有机反应机理主题'});
  await topics.getByRole('button', {name: '立体化学'}).click();
  await expect(page.getByText(/切换 R 或 S，转动视角比较构型/)).toBeVisible();
  const stereoDetails = page.locator('#stereoDetails');
  await expect(stereoDetails).not.toHaveAttribute('open', '');
  await stereoDetails.locator('summary').click();
  await expect(page.getByText(/Cahn-Ingold-Prelog 规则/)).toBeVisible();

  await topics.getByRole('button', {name: '合成设计'}).click();
  await expect(page.getByText(/选一种反应并调步骤/)).toBeVisible();
  const synthesisDetails = page.locator('#synthesisDetails');
  await expect(synthesisDetails).not.toHaveAttribute('open', '');
  await synthesisDetails.locator('summary').click();
  await expect(page.getByText(/逆合成分析/)).toBeVisible();
});

test('quiz answers are keyboard buttons with one question label and live feedback', async ({page}) => {
  await page.goto(url);
  await expect(page.locator('#quizQ')).toHaveCount(1);
  const options = page.getByRole('group', {name: /SN2 反应的立体化学结果/});
  const answer = options.getByRole('button', {name: '构型翻转', exact: true});
  await answer.focus();
  await page.keyboard.press('Space');
  await expect(answer).toBeFocused();
  await expect(answer).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status')).toContainText('Walden 翻转');
});

test('incorrect first answers stay incorrect after navigating away and back', async ({page}) => {
  await page.goto(url);
  const options = page.getByRole('group', {name: /SN2 反应的立体化学结果/});
  await options.getByRole('button', {name: '外消旋化'}).click();
  await page.getByRole('button', {name: '下一题'}).click();
  await page.getByRole('button', {name: '上一题'}).click();
  await options.getByRole('button', {name: '构型翻转'}).click();
  expect(await page.evaluate(() => quizFirstTryCorrect.size)).toBe(0);
});

test('all visible organic mechanism controls fit 320px with 44px buttons', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto(url);
  const headingBounds = await page.locator('header h1').evaluate(element => element.getBoundingClientRect());
  const navigationBounds = await page.locator('.kv-nav').evaluate(element => element.getBoundingClientRect());
  expect(headingBounds.top).toBeGreaterThanOrEqual(navigationBounds.bottom);
  const topics = page.getByRole('group', {name: '有机反应机理主题'});
  for (const item of [
    {name: '反应机理', section: 'mechanism'},
    {name: '立体化学', section: 'stereo'},
    {name: '合成设计', section: 'synthesis'}
  ]) {
    await topics.getByRole('button', {name: item.name}).click();
    await expect(topics.getByRole('button', {name: item.name})).toHaveAttribute('aria-pressed', 'true');
    for (const controls of [topics.locator('button:visible'), page.locator(`#${item.section} button:visible, #${item.section} input[type="range"]:visible`)]) {
      for (let index = 0; index < await controls.count(); index++) {
        const control = controls.nth(index);
        const bounds = await control.evaluate(element => {
          const rect = element.getBoundingClientRect();
          return {left: rect.left, right: rect.right, width: rect.width, height: rect.height};
        });
        expect(bounds.width).toBeGreaterThan(0);
        expect(bounds.left).toBeGreaterThanOrEqual(0);
        expect(bounds.right).toBeLessThanOrEqual(320);
        if (await control.evaluate(element => element.matches('button'))) {
          expect(bounds.height).toBeGreaterThanOrEqual(44);
        }
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
  }
});
