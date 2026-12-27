const {test, expect} = require('@playwright/test');

const url = '/math/uni/integral-transform.html';

async function chooseMode(page, mode) {
  await page.getByRole('tab', {name: new RegExp(mode, 'i')}).click();
}

async function setRange(page, id, value) {
  await page.locator(`#${id}`).evaluate((element, next) => {
    element.value = String(next);
    element.dispatchEvent(new Event('input', {bubbles: true}));
  }, value);
}

test('five modes expose semantic tabs and keyboard navigation', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);

  const tabs = page.getByRole('tablist', {name: '积分变换学习模式'}).getByRole('tab');
  const panel = page.getByRole('tabpanel');
  await expect(tabs).toHaveCount(5);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-fourier');
  await expect(page.getByRole('img', {name: /时域信号/})).toBeVisible();
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-laplace');
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.nth(0)).toBeFocused();
  await page.keyboard.press('End');
  await expect(tabs.nth(4)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  expect(errors).toEqual([]);
});

test('reduced-motion preference stops the continuous canvas animation and can resume it', async ({page}) => {
  await page.addInitScript(() => {
    const requestAnimationFrameNative = window.requestAnimationFrame.bind(window);
    window.__animationFrameRequests = 0;
    window.requestAnimationFrame = callback => {
      window.__animationFrameRequests += 1;
      return requestAnimationFrameNative(callback);
    };
  });
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto(url);
  await page.waitForTimeout(80);
  expect(await page.evaluate(() => window.__animationFrameRequests)).toBe(0);

  await page.emulateMedia({reducedMotion: 'no-preference'});
  await expect.poll(() => page.evaluate(() => window.__animationFrameRequests)).toBeGreaterThan(0);
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.waitForTimeout(80);
  const stoppedAt = await page.evaluate(() => window.__animationFrameRequests);
  await page.waitForTimeout(80);
  expect(await page.evaluate(() => window.__animationFrameRequests)).toBe(stoppedAt);
});

test('exploration starts with an action and keeps explanations collapsed', async ({page}) => {
  await page.goto(url);
  const cases = [
    {mode: '傅里叶', selector: '#fourierTheory', phrase: '频域表示'},
    {mode: '拉普拉斯', selector: '#laplaceTheory', phrase: '收敛域'},
    {mode: '频谱', selector: '#spectrumTheory', phrase: '相位'},
    {mode: '信号合成', selector: '#synthesisTheory', phrase: '旋转矢量'},
  ];
  for (const item of cases) {
    await chooseMode(page, item.mode);
    const panel = page.getByRole('tabpanel');
    await expect(panel.locator('.task-hint')).toBeVisible();
    const theory = panel.locator(item.selector);
    await expect(theory).toBeVisible();
    await expect(theory).not.toHaveAttribute('open', '');
    await theory.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(theory).toHaveAttribute('open', '');
    await expect(theory).toContainText(item.phrase);
  }
});

test('Fourier and synthesis controls announce values and keep negative coefficients valid', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await chooseMode(page, '傅里叶');
  await page.getByRole('button', {name: '方波'}).click();
  const harmonics = page.getByRole('slider', {name: '谐波数量'});
  await setRange(page, 'sliderN', 7);
  await expect(harmonics).toHaveAttribute('aria-valuetext', '谐波数量 7');
  await expect(page.locator('#cv')).toHaveAttribute('aria-label', /方波.*7 个谐波/);
  await expect(page.getByRole('button', {name: '方波'})).toHaveAttribute('aria-pressed', 'true');

  await chooseMode(page, '信号合成');
  await page.getByRole('button', {name: '三角波'}).click();
  await expect(page.locator('#cv')).toHaveAttribute('aria-label', /三角波/);
  await setRange(page, 'sliderSynN', 4);
  await expect(page.locator('#cv')).toHaveAttribute('aria-label', /三角波.*4 个旋转矢量/);
  await chooseMode(page, '频谱');
  await chooseMode(page, '信号合成');
  await expect(page.locator('#sliderSynN')).toHaveValue('4');
  await expect(page.getByRole('button', {name: '三角波'})).toHaveAttribute('aria-pressed', 'true');
  await chooseMode(page, '傅里叶');
  await expect(page.locator('#sliderN')).toHaveValue('5');
  await expect(page.locator('#cv')).toHaveAttribute('aria-label', /三角波.*5 个谐波/);
  await page.getByRole('button', {name: '方波'}).click();
  await expect(page.locator('#sliderN')).toHaveValue('7');
  await expect(page.locator('#cv')).toHaveAttribute('aria-label', /方波.*7 个谐波/);
  expect(errors).toEqual([]);
});

test('Laplace ROC remains fixed while the evaluation line crosses its boundary', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, '拉普拉斯');
  const sigma = page.getByRole('slider', {name: '评估线实部 σ'});
  await expect(sigma).toHaveAttribute('aria-valuetext', '评估线实部 σ 0.5');
  await expect(page.locator('#cv')).toHaveAttribute('aria-label', /收敛域 Re\(s\) > -1.*σ=0.5.*在收敛域内/);
  await setRange(page, 'sliderSigma', -1);
  await expect(sigma).toHaveAttribute('aria-valuetext', '评估线实部 σ -1.0');
  await expect(page.locator('#cv')).toHaveAttribute('aria-label', /收敛域 Re\(s\) > -1.*σ=-1.0.*不在收敛域内/);
  await expect(page.locator('#rocBoundaryLabel')).toContainText('ROC 边界 Re(s) = −1');
  await expect(page.locator('#cv')).toHaveAttribute('data-evaluation-valid', 'false');
  await setRange(page, 'sliderSigma', -0.5);
  await expect(page.locator('#cv')).toHaveAttribute('data-evaluation-valid', 'true');
  await expect(page.locator('#cv')).toHaveAttribute('aria-label', /σ=-0.5.*在收敛域内/);
});

test('spectrum frequency, amplitude, phase, add and reset remain synchronized', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, '频谱');
  const components = page.locator('#panelContent details.spectrum-component');
  await expect(components).toHaveCount(3);
  await expect(components.nth(0)).toHaveAttribute('open', '');
  await expect(components.nth(1)).not.toHaveAttribute('open', '');
  await components.nth(1).locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(components.nth(1)).toHaveAttribute('open', '');
  await setRange(page, 'specFreq0', 4);
  await setRange(page, 'specAmp0', 1.2);
  await setRange(page, 'specPhase0', 1.0);
  await expect(page.getByRole('slider', {name: '分量 1 频率'})).toHaveAttribute('aria-valuetext', '分量 1 频率 4 Hz');
  await expect(page.getByRole('slider', {name: '分量 1 幅度'})).toHaveAttribute('aria-valuetext', '分量 1 幅度 1.2');
  await expect(page.getByRole('slider', {name: '分量 1 相位'})).toHaveAttribute('aria-valuetext', '分量 1 相位 1.0 弧度');
  await expect(page.locator('#cv')).toHaveAttribute('aria-label', /分量 1.*4 Hz.*幅度 1.2.*相位 1.0/);
  await chooseMode(page, '傅里叶');
  await chooseMode(page, '频谱');
  await expect(page.locator('#specFreq0')).toHaveValue('4');
  await expect(page.locator('#specAmp0')).toHaveValue('1.2');
  await expect(page.locator('#specPhase0')).toHaveValue('1');
  await page.getByRole('button', {name: '添加频率分量'}).click();
  await expect(components).toHaveCount(4);
  await expect(components.nth(3)).toHaveAttribute('open', '');
  await expect(page.locator('#panelContent input[data-spec]')).toHaveCount(12);
  await page.getByRole('button', {name: '添加频率分量'}).click();
  await page.getByRole('button', {name: '添加频率分量'}).click();
  await expect(page.locator('#panelContent input[data-spec]')).toHaveCount(18);
  await expect(components.nth(5)).toHaveAttribute('open', '');
  await expect(page.getByRole('button', {name: '添加频率分量'})).toBeDisabled();
  await expect(page.locator('#cv')).toHaveAttribute('aria-label', /6 个频率分量/);
  const renderedRows = await page.locator('#cv').evaluate(canvas => {
    const context = canvas.getContext('2d');
    const colors = [[244,114,182],[251,146,60],[250,204,21],[74,222,128],[34,211,238],[129,140,248]];
    return colors.map(([red, green, blue], index) => {
      const pixels = context.getImageData(40, 268 + index * 28, 640, 24).data;
      let matches = 0;
      for (let offset = 0; offset < pixels.length; offset += 4) {
        if (Math.abs(pixels[offset] - red) < 28 && Math.abs(pixels[offset + 1] - green) < 28 && Math.abs(pixels[offset + 2] - blue) < 28) matches += 1;
      }
      return matches;
    });
  });
  expect(renderedRows.every(count => count > 5)).toBe(true);
  await page.getByRole('button', {name: '重置频谱'}).click();
  await expect(page.locator('#panelContent input[data-spec]')).toHaveCount(9);
  await expect(page.locator('#panelContent details.spectrum-component').nth(0)).toHaveAttribute('open', '');
  await expect(page.locator('#panelContent details.spectrum-component').nth(1)).not.toHaveAttribute('open', '');
  await expect(page.locator('#cv')).toHaveAttribute('aria-label', /3 个频率分量/);
});

test('quiz feedback, first answer and current question persist until explicit navigation', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, '练习');
  const panel = page.getByRole('tabpanel');
  const group = panel.getByRole('group', {name: '第 1 题选项'});
  await expect(group.getByRole('button')).toHaveCount(4);
  await group.locator('button[data-correct="false"]').first().click();
  await expect(page.getByRole('status', {name: '答题反馈'})).toContainText('选错了');
  await expect(panel.getByRole('heading', {name: '第 1 / 6 题'})).toBeVisible();

  await page.waitForTimeout(1700);
  await expect(panel.getByRole('heading', {name: '第 1 / 6 题'})).toBeVisible();
  await chooseMode(page, '傅里叶');
  await chooseMode(page, '练习');
  await expect(panel.getByRole('heading', {name: '第 1 / 6 题'})).toBeVisible();
  await expect(panel.getByRole('group', {name: '第 1 题选项'}).locator('button[aria-pressed="true"]')).toHaveCount(1);
  await expect(page.getByRole('status', {name: '答题反馈'})).toContainText('选错了');
  await panel.getByRole('button', {name: '下一题'}).click();
  await expect(panel.getByRole('heading', {name: '第 2 / 6 题'})).toBeVisible();
  await panel.getByRole('button', {name: '上一题'}).click();
  await expect(panel.getByRole('heading', {name: '第 1 / 6 题'})).toBeVisible();
});

test('all six correct first answers count only after viewing the result', async ({page}) => {
  await page.goto(url);
  await page.evaluate(() => localStorage.removeItem('kv-math-progress-v2'));
  await chooseMode(page, '练习');
  const expected = [1, 1, 1, 0, 2, 2];
  for (let index = 0; index < expected.length; index++) {
    const group = page.getByRole('group', {name: `第 ${index + 1} 题选项`});
    await group.locator(`button[data-idx="${expected[index]}"]`).click();
    expect(await page.evaluate(() => PageProgress.isDone('integral-transform'))).toBe(false);
    await page.getByRole('button', {name: /下一题|查看结果/}).click();
  }
  await expect(page.getByRole('heading', {name: '本轮结果'})).toBeVisible();
  await expect(page.locator('#quizScore')).toContainText('答对 6/6');
  expect(await page.evaluate(() => PageProgress.isDone('integral-transform'))).toBe(true);
});

test('an incorrect first answer prevents course completion', async ({page}) => {
  await page.goto(url);
  await page.evaluate(() => localStorage.removeItem('kv-math-progress-v2'));
  await chooseMode(page, '练习');
  const expected = [null, 1, 1, 0, 2, 2];
  for (let index = 0; index < expected.length; index++) {
    const option = expected[index] === null ? 0 : expected[index];
    await page.getByRole('group', {name: `第 ${index + 1} 题选项`}).locator(`button[data-idx="${option}"]`).click();
    await page.getByRole('button', {name: /下一题|查看结果/}).click();
  }
  await expect(page.locator('#quizScore')).toContainText('答对 5/6');
  expect(await page.evaluate(() => PageProgress.isDone('integral-transform'))).toBe(false);
});

test('mobile widths keep controls first and desktop keeps the canvas beside them', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 800});
    await page.goto(url);
    const tabs = page.getByRole('tablist', {name: '积分变换学习模式'}).getByRole('tab');
    const panel = page.getByRole('tabpanel');
    const canvas = page.locator('#cv');
    const navigation = page.locator('.kv-nav');
    const title = page.locator('header h1');
    expect(await title.evaluate(node => node.getBoundingClientRect().top))
      .toBeGreaterThan(await navigation.evaluate(node => node.getBoundingClientRect().bottom));
    expect(await panel.evaluate(node => Boolean(node.compareDocumentPosition(document.querySelector('#cv')) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
    for (const tab of await tabs.all()) {
      expect(await tab.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    }
    for (const mode of ['傅里叶', '拉普拉斯', '频谱', '信号合成', '练习']) {
      await chooseMode(page, mode);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      expect(await panel.evaluate(node => node.getBoundingClientRect().top))
        .toBeLessThan(await canvas.evaluate(node => node.getBoundingClientRect().top));
      for (const control of await panel.locator('button, input[type="range"]').all()) {
        expect(await control.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
      }
    }
  }

  await page.setViewportSize({width: 1280, height: 900});
  await page.goto(url);
  const panel = page.getByRole('tabpanel');
  const canvas = page.locator('#cv');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1280);
  expect(await canvas.evaluate(node => node.getBoundingClientRect().right))
    .toBeLessThan(await panel.evaluate(node => node.getBoundingClientRect().left));
});
