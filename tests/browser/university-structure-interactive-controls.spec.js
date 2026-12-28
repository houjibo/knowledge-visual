const {test, expect} = require('@playwright/test');

const url = '/chemistry/uni/04-structure.html';

test('structure canvas description follows atomic, molecular and hybrid models', async ({page}) => {
  await page.goto(url);
  const canvas = page.getByRole('img', {name: '结构化学互动模型图'});
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute('aria-describedby', 'structureCanvasDescription');
  const description = page.locator('#structureCanvasDescription');
  await expect(description).toContainText('1s');
  await expect(description).toContainText('电子云密度 50%');

  const density = page.getByRole('slider', {name: /电子云密度/});
  await density.focus();
  await page.keyboard.press('ArrowRight');
  await expect(description).toContainText('电子云密度 51%');
  const rotation = page.getByRole('slider', {name: /旋转速度/});
  await rotation.focus();
  await page.keyboard.press('ArrowRight');
  await expect(description).toContainText('旋转速度 31%');

  const topics = page.getByRole('group', {name: '结构化学主题'});
  await topics.getByRole('button', {name: '分子轨道'}).click();
  await page.getByRole('group', {name: '分子轨道选择'}).getByRole('button', {name: 'O₂'}).click();
  const bondLength = page.getByRole('slider', {name: /键长/});
  await bondLength.focus();
  await page.keyboard.press('ArrowRight');
  await expect(description).toContainText('O₂ 分子轨道');
  await expect(description).toContainText('键长 75 pm');
  await expect(description).toContainText('键级 2');
  await expect(description).toContainText('顺磁性');

  await topics.getByRole('button', {name: '杂化轨道'}).click();
  await page.getByRole('group', {name: '杂化轨道选择'}).getByRole('button', {name: 'sp²'}).click();
  const bondAngle = page.getByRole('slider', {name: /键角/});
  await bondAngle.focus();
  await page.keyboard.press('ArrowRight');
  await expect(description).toContainText('sp² 杂化轨道');
  await expect(description).toContainText('键角 110°');
  await expect(description).toContainText('平面三角形');
});

test('structure topics expose keyboard selection and show the current experiment panel', async ({page}) => {
  await page.goto(url);
  const topics = page.getByRole('group', {name: '结构化学主题'});
  const molecular = topics.getByRole('button', {name: '分子轨道', exact: true});
  await molecular.focus();
  await page.keyboard.press('Enter');
  await expect(molecular).toBeFocused();
  await expect(molecular).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#molecular')).toBeVisible();
  await expect(page.locator('#bondOrder')).toBeVisible();
  expect(await topics.locator('button[aria-pressed="true"]').count()).toBe(1);
});

test('atomic orbitals use keyboard buttons and synchronize the selected orbital', async ({page}) => {
  await page.goto(url);
  const orbitals = page.getByRole('group', {name: '原子轨道选择'});
  const dxy = orbitals.getByRole('button', {name: '3dxy', exact: true});
  await dxy.focus();
  await page.keyboard.press('Space');
  await expect(dxy).toBeFocused();
  await expect(dxy).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#orbitalType')).toHaveText('d');
  await expect(page.locator('#energyLevel')).toHaveText('n=3');
  expect(await orbitals.locator('button[aria-pressed="true"]').count()).toBe(1);
});

test('molecular and hybrid groups preserve synchronized selection state', async ({page}) => {
  await page.goto(url);
  const topics = page.getByRole('group', {name: '结构化学主题'});

  await topics.getByRole('button', {name: '分子轨道'}).click();
  const molecules = page.getByRole('group', {name: '分子轨道选择'});
  const oxygen = molecules.getByRole('button', {name: 'O₂', exact: true});
  await oxygen.focus();
  await page.keyboard.press('Enter');
  await expect(oxygen).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#bondOrder')).toHaveText('2');
  await expect(page.locator('#magnetism')).toHaveText('顺磁性');
  expect(await molecules.locator('button[aria-pressed="true"]').count()).toBe(1);

  await topics.getByRole('button', {name: '杂化轨道'}).click();
  const hybrids = page.getByRole('group', {name: '杂化轨道选择'});
  const sp2 = hybrids.getByRole('button', {name: 'sp²', exact: true});
  await sp2.focus();
  await page.keyboard.press('Space');
  await expect(sp2).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#hybridType')).toHaveText('sp²');
  await expect(page.locator('#geometry')).toHaveText('平面三角形');
  expect(await hybrids.locator('button[aria-pressed="true"]').count()).toBe(1);
});

test('all four structure sliders have labels and synchronized unit values', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  const topics = page.getByRole('group', {name: '结构化学主题'});
  const cases = [
    {section: 'atomic', id: 'density', topic: '原子轨道', name: '电子云密度', next: '51', spoken: '电子云密度 = 51%', visible: '51%'},
    {section: 'atomic', id: 'rotation', topic: '原子轨道', name: '旋转速度', next: '31', spoken: '旋转速度 = 31%', visible: '31%'},
    {section: 'molecular', id: 'bondLength', topic: '分子轨道', name: '键长', next: '75', spoken: '键长 = 75 pm', visible: '75 pm'},
    {section: 'hybrid', id: 'bondAngle', topic: '杂化轨道', name: '键角', next: '110', spoken: '键角 = 110 度', visible: '110°'}
  ];
  for (const item of cases) {
    await topics.getByRole('button', {name: item.topic}).click();
    const slider = page.getByRole('slider', {name: new RegExp(item.name)});
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(slider).toBeFocused();
    await expect(slider).toHaveValue(item.next);
    await expect(slider).toHaveAttribute('aria-valuetext', item.spoken);
    await expect(page.locator(`#${item.id}Val`)).toHaveText(item.visible);
  }
  expect(errors).toEqual([]);
});

test('task prompts lead each experiment and long concepts open on request', async ({page}) => {
  await page.goto(url);
  await expect(page.getByText(/选择一个轨道，再调密度或旋转/)).toBeVisible();
  const atomicDetails = page.locator('#atomicDetails');
  await expect(atomicDetails).not.toHaveAttribute('open', '');
  await atomicDetails.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText(/主量子数 n/)).toBeVisible();

  const topics = page.getByRole('group', {name: '结构化学主题'});
  await topics.getByRole('button', {name: '分子轨道'}).click();
  await expect(page.getByText(/选 H₂、O₂、N₂ 或 CO，再拖动键长/)).toBeVisible();
  const molecularDetails = page.locator('#molecularDetails');
  await expect(molecularDetails).not.toHaveAttribute('open', '');
  await molecularDetails.locator('summary').click();
  await expect(page.getByText(/原子轨道线性组合/)).toBeVisible();

  await topics.getByRole('button', {name: '杂化轨道'}).click();
  await expect(page.getByText(/选择 sp、sp²、sp³ 或 sp³d/)).toBeVisible();
  const hybridDetails = page.locator('#hybridDetails');
  await expect(hybridDetails).not.toHaveAttribute('open', '');
  await hybridDetails.locator('summary').click();
  await expect(page.getByText(/sp 杂化.*直线形/)).toBeVisible();
});

test('quiz answers are keyboard buttons with one question label and live feedback', async ({page}) => {
  await page.goto(url);
  await expect(page.locator('#quizQ')).toHaveCount(1);
  const options = page.getByRole('group', {name: /2p 轨道的角量子数/});
  const answer = options.getByRole('button', {name: '1', exact: true});
  await answer.focus();
  await page.keyboard.press('Space');
  await expect(answer).toBeFocused();
  await expect(answer).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status')).toContainText('角量子数 l = 1');
});

test('incorrect first answers stay incorrect after navigating away and back', async ({page}) => {
  await page.goto(url);
  const options = page.getByRole('group', {name: /2p 轨道的角量子数/});
  await options.getByRole('button', {name: '2', exact: true}).click();
  await page.getByRole('button', {name: '下一题'}).click();
  await page.getByRole('button', {name: '上一题'}).click();
  await options.getByRole('button', {name: '1', exact: true}).click();
  expect(await page.evaluate(() => quizFirstTryCorrect[0])).toBe(false);
});

test('all visible structure controls fit 320px with 44px buttons', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto(url);
  const headingBounds = await page.locator('header h1').evaluate(element => element.getBoundingClientRect());
  const navigationBounds = await page.locator('.kv-nav').evaluate(element => element.getBoundingClientRect());
  expect(headingBounds.top).toBeGreaterThanOrEqual(navigationBounds.bottom);
  const topics = page.getByRole('group', {name: '结构化学主题'});
  for (const item of [
    {name: '原子轨道', section: 'atomic'},
    {name: '分子轨道', section: 'molecular'},
    {name: '杂化轨道', section: 'hybrid'}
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
