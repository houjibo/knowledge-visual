const {test, expect} = require('@playwright/test');

const topic = '/chemistry/uni/thermodynamics.html';

async function selectTab(page, name) {
  const tab = page.getByRole('tab', {name});
  await tab.focus();
  await page.keyboard.press('Enter');
  return tab;
}

async function scanGreenCurve(page, direction) {
  return page.locator('#mainCanvas').evaluate((canvas, mode) => {
    const context = canvas.getContext('2d');
    const ratio = canvas.width / canvas.clientWidth;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const margin = 60;
    const stripSize = Math.max(12, Math.ceil(12 * ratio));
    const vertical = mode === 'vertical';
    const center = vertical
      ? (margin + (5 / 45) * (width - margin * 2)) * ratio
      : (height - margin - (100 / 150) * (height - margin * 2)) * ratio;
    const startX = vertical ? Math.max(0, Math.floor(center - stripSize / 2)) : 0;
    const startY = vertical ? 0 : Math.max(0, Math.floor(center - stripSize / 2));
    const readWidth = vertical ? Math.min(stripSize, canvas.width - startX) : canvas.width;
    const readHeight = vertical ? canvas.height : Math.min(stripSize, canvas.height - startY);
    const image = context.getImageData(startX, startY, readWidth, readHeight);
    let minPosition = Infinity, maxPosition = -Infinity;
    for (let y = 0; y < image.height; y++) {
      for (let x = 0; x < image.width; x++) {
        const offset = (y * image.width + x) * 4;
        const red = image.data[offset];
        const green = image.data[offset + 1];
        const blue = image.data[offset + 2];
        if (green > 110 && red < 90 && blue < 170 && green > red * 1.6) {
          const position = vertical ? y + startY : x + startX;
          minPosition = Math.min(minPosition, position);
          maxPosition = Math.max(maxPosition, position);
        }
      }
    }
    const plotDimension = vertical ? height - margin * 2 : width - margin * 2;
    return Number.isFinite(minPosition) && plotDimension > 0
      ? (maxPosition - minPosition) / ratio / plotDimension
      : 0;
  }, direction);
}

test('320px 四主题可用语义页签和方向键导航', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto(topic);
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(4);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(page.getByRole('tabpanel', {name: /热力学第一定律/})).toBeVisible();
  await page.keyboard.press('End');
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
});

test('定容升温压强先猜后看，错后可重试且不计完成', async ({page}) => {
  await page.goto(topic);
  const task = page.locator('#pressure-prediction');
  await expect(task).toBeVisible();
  await task.getByRole('button', {name: '降低'}).click();
  await expect(page.locator('#pressure-prediction-feedback')).toContainText('再试');
  await task.getByRole('button', {name: '升高'}).click();
  await expect(page.locator('#pressure-prediction-feedback')).toContainText('PV = nRT');
  await expect(page.locator('#pressure-prediction-feedback')).toContainText('249.4 升到 291.0 kPa');
  await expect(task.getByRole('button', {name: '升高'})).toBeDisabled();
  await expect(page.locator('#done-mark')).not.toHaveText('✓ 已完成');
});

test('辅助概念默认折叠并能键盘展开', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto(topic);
  const notes = page.locator('#gas-notes');
  await expect(notes).not.toHaveAttribute('open', '');
  await notes.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(notes).toHaveAttribute('open', '');
  await expect(notes).toContainText('分子平均动能');
  await page.keyboard.press('Space');
  await expect(notes).not.toHaveAttribute('open', '');
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
});

test('四种过程用原生按钮呈现选择状态并支持键盘激活', async ({page}) => {
  await page.goto(topic);
  await page.locator('.tab[data-tab="1"]').click();
  const modes = page.getByRole('group', {name: '热力学过程'}).getByRole('button');
  await expect(modes).toHaveCount(4);
  const isochoric = page.getByRole('button', {name: '等容过程'});
  await isochoric.focus();
  await page.keyboard.press('Enter');
  await expect(isochoric).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#process-summary')).toContainText('体积保持 10 L 不变');
});

test('等容过程显示定体积的竖直轨迹，等压过程显示水平轨迹', async ({page}) => {
  await page.goto(topic);
  await page.locator('.tab[data-tab="1"]').click();
  const isochoric = page.locator('.mode-btn[data-process="isochoric"]');
  await isochoric.click();
  await page.waitForTimeout(40);
  const verticalSpan = await scanGreenCurve(page, 'vertical');
  expect(verticalSpan).toBeGreaterThan(0.18);
  await expect(isochoric).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#process-summary')).toContainText('体积保持 10 L 不变');
  await expect(page.locator('#process-summary')).toContainText('W=0');

  const isobaric = page.locator('.mode-btn[data-process="isobaric"]');
  await isobaric.click();
  await expect(isobaric).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#process-summary')).toContainText('压强不变');
  await page.waitForTimeout(40);
  const horizontalSpan = await scanGreenCurve(page, 'horizontal');
  expect(horizontalSpan).toBeGreaterThan(0.35);
});

test('测验选项是按钮，键盘可答且错答后能练习', async ({page}) => {
  await page.goto(topic);
  await page.locator('.tab[data-tab="3"]').click();
  const options = page.locator('#quiz3 .quiz-opt');
  await expect(options).toHaveCount(4);
  await options.nth(1).focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#quiz3 .quiz-feedback')).toContainText('再试');
  await options.nth(0).click();
  await expect(page.locator('#quiz3 .quiz-feedback')).toContainText('正确');
  await expect(page.locator('#done-mark')).not.toHaveText('✓ 已完成');
});

test('错答后补对不能追记首答完成，六题首答全对可以完成', async ({page}) => {
  await page.goto(topic);
  await page.locator('.tab[data-tab="3"]').click();
  await page.locator('#quiz3 .quiz-opt').nth(1).click();
  await page.locator('#quiz3 .quiz-opt').nth(0).click();
  await expect(page.locator('#quiz3 .quiz-feedback')).toContainText('正确');
  await page.locator('#quiz3 .quiz-nav button').nth(1).click();
  const answers = [1, 2, 1, 2, 1];
  for (let index = 0; index < answers.length; index++) {
    await page.locator('#quiz3 .quiz-opt').nth(answers[index]).click();
    if (index < answers.length - 1) await page.locator('#quiz3 .quiz-nav button').nth(1).click();
  }
  await expect(page.locator('#done-mark')).not.toHaveText('✓ 已完成');
});

test('六题第一次作答全部正确时保留原完成标识', async ({page}) => {
  await page.goto(topic);
  await page.locator('.tab[data-tab="3"]').click();
  const answers = [0, 1, 2, 1, 2, 1];
  for (let index = 0; index < answers.length; index++) {
    await page.locator('#quiz3 .quiz-opt').nth(answers[index]).click();
    if (index < answers.length - 1) await page.locator('#quiz3 .quiz-nav button').nth(1).click();
  }
  await expect(page.locator('#done-mark')).toHaveText('✓ 已完成');
});
