const {test, expect} = require('@playwright/test');

const url = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('chemistry/high/mole-concept.html', process.env.KV_PUBLISHED_BASE_URL).href
  : '/chemistry/high/mole-concept.html';

async function expectPainted(page, selector) {
  await expect.poll(() => page.locator(selector).evaluate(canvas => {
    const rect = canvas.getBoundingClientRect();
    let painted = false;
    if (canvas.width > 0 && canvas.height > 0) {
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] !== 0) { painted = true; break; }
      }
    }
    return {visible: rect.width > 0, sized: canvas.width > 0, painted};
  }), {timeout: 5000}).toEqual({visible: true, sized: true, painted: true});
}

test('探究模式画布绘制、切换 tab 无脚本错误', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await expect(page).toHaveTitle(/物质的量/);
  await expect(page.locator('#molCanvas')).toBeVisible();
  await expectPainted(page, '#molCanvas');

  await page.locator('.tab[data-mode="practice"]').click();
  await expect(page.locator('#sec-practice')).toBeVisible();
  await page.locator('.tab[data-mode="quiz"]').click();
  await expect(page.locator('#sec-quiz')).toBeVisible();
  expect(errors).toEqual([]);
});

test('物质切换与滑块往返更新信息并重绘', async ({page}) => {
  await page.goto(url);
  await page.locator('.sub-btn[data-sub="co2"]').click();
  await expect(page.locator('.sub-btn[data-sub="co2"]')).toHaveClass(/active/);
  await page.locator('.sub-btn[data-sub="h2o"]').click();
  await expect(page.locator('.sub-btn[data-sub="h2o"]')).toHaveClass(/active/);

  await page.fill('#sliderN', '5');
  await expect(page.locator('#valN')).toContainText('5');
  await page.fill('#sliderN', '2');
  await expect(page.locator('#valN')).toContainText('2');
  await expectPainted(page, '#molCanvas');
});

test('计算模式三道题可作答并给反馈', async ({page}) => {
  await page.goto(url);
  await page.locator('.tab[data-mode="practice"]').click();
  const items = page.locator('#sec-practice .practice-item');
  await expect(items).toHaveCount(3);
  await page.locator('#p1 [data-ok="1"]').click();
  await expect(page.locator('#p1 .practice-fb')).toContainText('正确');
});

test('三道计算可用鼠标或触屏订正并在模式往返保留选择', async ({page}, testInfo) => {
  await page.goto(url);
  await page.locator('.tab[data-mode="practice"]').click();
  const activate = button => testInfo.project.name === 'mobile' ? button.tap() : button.click();
  const answers = ['5 mol', '3.01×10²³', '2 mol'];
  for (let index = 0; index < answers.length; index++) {
    const card = page.locator('#p' + (index + 1));
    const wrong = card.locator('button').first();
    const correct = card.getByRole('button', {name: answers[index], exact: true});
    await activate(wrong);
    await expect(card.locator('.practice-fb')).toContainText('再想想');
    await activate(correct);
    await expect(card.locator('.practice-fb')).toContainText('正确');
    await expect(correct).toHaveAttribute('aria-pressed', 'true');
    await expect(wrong).toHaveAttribute('aria-pressed', 'false');
    await expect(card.locator('.correct')).toHaveCount(1);
    await expect(card.locator('.wrong')).toHaveCount(0);
  }
  await page.locator('.tab[data-mode="learn"]').click();
  await page.locator('.tab[data-mode="practice"]').click();
  for (let index = 0; index < answers.length; index++) {
    await expect(page.locator('#p' + (index + 1)).getByRole('button', {name: answers[index], exact: true})).toHaveAttribute('aria-pressed', 'true');
  }
  expect(await page.evaluate(() => PageProgress.isDone('mole-concept'))).toBe(false);
});

test('三道计算的全部答案均能用键盘反复选择并更新唯一状态', async ({page}) => {
  await page.goto(url);
  await page.locator('.tab[data-mode="practice"]').press('Enter');
  const answers = ['5 mol', '3.01×10²³', '2 mol'];
  for (let index = 0; index < answers.length; index++) {
    const card = page.locator('#p' + (index + 1));
    const buttons = card.getByRole('button');
    for (let first = 0; first < 4; first++) {
      for (let second = 0; second < 4; second++) {
        await buttons.nth(first).press('Space');
        await buttons.nth(second).press('Enter');
        const correct = (await buttons.nth(second).innerText()) === answers[index];
        await expect(card.locator('[aria-pressed="true"]')).toHaveCount(1);
        await expect(buttons.nth(second)).toHaveAttribute('aria-pressed', 'true');
        await expect(card.locator('.practice-fb')).toContainText(correct ? '正确' : '再想想');
        await expect(card.locator('.correct')).toHaveCount(correct ? 1 : 0);
        await expect(card.locator('.wrong')).toHaveCount(correct ? 0 : 1);
      }
    }
  }
});

test('测验通关写入完成标记且可刷新恢复', async ({page}) => {
  await page.goto(url);
  await page.locator('.tab[data-mode="quiz"]').click();
  await page.locator('#quizStart').click();
  const isDone = () => page.evaluate(() => PageProgress.isDone('mole-concept'));
  expect(await isDone()).toBe(false);
  const correct = [0, 1, 1, 1, 0];
  for (const index of correct) {
    await page.locator('#quizOpts .quiz-opt').nth(index).click();
    await page.locator('#quizNext').click();
  }
  await expect(page.locator('#quizResult')).toContainText('5 / 5');
  expect(await isDone()).toBe(true);
  await expect(page.locator('#done-mark')).toContainText('已完成');
  await page.reload();
  expect(await isDone()).toBe(true);
});

test('320px 窄屏无横向溢出且滑块可用', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto(url);
  await page.fill('#sliderN', '7');
  await expect(page.locator('#valN')).toContainText('7');
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
});
