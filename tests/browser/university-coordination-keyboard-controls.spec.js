const { test, expect } = require('@playwright/test');

const PAGE = '/chemistry/uni/10-coordination.html';

test.describe('大学配位化学主题与实验控件', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('四个主题是有关联面板的单停靠点语义页签', async ({ page }) => {
    const tabs = page.getByRole('tab');
    const panel = page.getByRole('tabpanel');
    await expect(tabs).toHaveCount(4);
    await expect(panel).toBeVisible();
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.nth(0)).toHaveAttribute('tabindex', '0');
    await expect(tabs.nth(1)).toHaveAttribute('tabindex', '-1');
    await expect(panel).toHaveAttribute('aria-labelledby', await tabs.nth(0).getAttribute('id'));

    await tabs.nth(0).focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(panel).toHaveAttribute('aria-labelledby', await tabs.nth(1).getAttribute('id'));
    await page.keyboard.press('End');
    await expect(tabs.nth(3)).toBeFocused();
    await page.keyboard.press('Home');
    await expect(tabs.nth(0)).toBeFocused();
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  });

  test('配合物选择可键盘操作并同步结构信息', async ({ page }) => {
    const choices = page.getByRole('group', { name: '配合物选择' }).getByRole('button');
    await expect(choices).toHaveCount(6);
    await expect(choices.nth(0)).toHaveAttribute('aria-pressed', 'true');
    await choices.nth(2).focus();
    await page.keyboard.press('Enter');
    await expect(choices.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#complexInfo')).toContainText('Zn²⁺');
    await expect(page.locator('#complexInfo')).toContainText('四面体');
  });

  test('平衡和应用模式用原生按钮表达选择状态', async ({ page }) => {
    const tabs = page.getByRole('tab');
    await tabs.nth(1).click();
    const equilibriumModes = page.getByRole('group', { name: '配位平衡模式' }).getByRole('button');
    await expect(equilibriumModes).toHaveCount(3);
    await expect(equilibriumModes.nth(0)).toHaveAttribute('aria-pressed', 'true');
    await equilibriumModes.nth(1).focus();
    await page.keyboard.press('Enter');
    await expect(equilibriumModes.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(equilibriumModes.nth(1)).toBeFocused();
    await expect(page.locator('#eqControls')).toContainText('初始 [M]');

    await tabs.nth(2).click();
    const applicationModes = page.getByRole('group', { name: '配位应用领域' }).getByRole('button');
    await expect(applicationModes).toHaveCount(3);
    await applicationModes.nth(1).focus();
    await page.keyboard.press('Space');
    await expect(applicationModes.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(applicationModes.nth(1)).toBeFocused();
    await expect(page.locator('#appContent')).toContainText('Wilkinson 催化剂');
  });

  test('平衡滑杆有标签和动态数值，测验答案及反馈可键盘读取', async ({ page }) => {
    await page.getByRole('tab').nth(1).click();
    const metal = page.getByRole('slider', { name: '金属离子 [M]' });
    await expect(metal).toBeVisible();
    await metal.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#vMetal')).toContainText('102.0 mM');
    await expect(metal).toHaveAttribute('aria-valuetext', '102.0 mM');

    await page.getByRole('group', { name: '配位平衡模式' }).getByRole('button', { name: 'K稳影响' }).click();
    await expect(page.getByRole('slider', { name: '初始 [M]' })).toBeVisible();
    await page.getByRole('group', { name: '配位平衡模式' }).getByRole('button', { name: '配体竞争' }).click();
    await expect(page.getByRole('slider', { name: 'EDTA 加入量' })).toBeVisible();

    await page.getByRole('tab').nth(3).click();
    const answers = page.locator('#quizOpts').getByRole('button');
    await expect(answers).toHaveCount(4);
    await answers.nth(2).focus();
    await page.keyboard.press('Space');
    await expect(answers.nth(2)).toHaveClass(/correct/);
    await expect(page.getByRole('status')).toContainText('正确');
    await expect(page.getByRole('button', { name: '下一题' })).toBeFocused();
  });

  test('减少动态效果时画布停留在单帧', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(PAGE);
    const firstFrame = await page.evaluate(() => time);
    await page.waitForTimeout(120);
    await expect.poll(() => page.evaluate(() => time)).toBe(firstFrame);
    for (const index of [1, 2, 3, 0]) {
      await page.getByRole('tab').nth(index).click();
      await page.waitForTimeout(30);
      const settledFrame = await page.evaluate(() => time);
      await page.waitForTimeout(80);
      expect(await page.evaluate(() => time)).toBe(settledFrame);
    }
  });

  test('原八题首次正确且遍历四主题后才记录完成', async ({ page }) => {
    for (const index of [1, 2, 3]) await page.getByRole('tab').nth(index).click();
    await expect.poll(() => page.evaluate(() => PageProgress.isDone('10-coordination'))).toBe(false);
    for (let question = 0; question < 8; question++) {
      const answer = await page.evaluate(() => quizData[quizIdx].ans);
      const option = page.locator('#quizOpts button').nth(answer);
      await option.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status')).toContainText('正确');
      const isDone = await page.evaluate(() => PageProgress.isDone('10-coordination'));
      expect(isDone).toBe(question === 7);
      if (question < 7) {
        await page.getByRole('button', { name: '下一题' }).click();
        await expect(page.locator('#quizOpts button').first()).toBeFocused();
      }
    }
  });

  test('320px 下页签与内部操作目标够大且页面无横向溢出', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.reload();
    const metrics = await page.evaluate(() => ({
      root: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
      tabs: [...document.querySelectorAll('[role="tab"]')].map(el => Math.round(el.getBoundingClientRect().height)),
      complexes: [...document.querySelectorAll('.complex-opt')].map(el => Math.round(el.getBoundingClientRect().height))
    }));
    expect(metrics.root).toBeLessThanOrEqual(metrics.client);
    expect(metrics.tabs).toHaveLength(4);
    expect(metrics.tabs.every(height => height >= 44)).toBe(true);
    expect(metrics.complexes.every(height => height >= 44)).toBe(true);
    await page.getByRole('tab').nth(1).click();
    expect(await page.locator('.mode-btn').evaluateAll(nodes => nodes.every(el => el.getBoundingClientRect().height >= 44))).toBe(true);
    await page.getByRole('tab').nth(2).click();
    expect(await page.locator('.mode-btn').evaluateAll(nodes => nodes.every(el => el.getBoundingClientRect().height >= 44))).toBe(true);
    await page.getByRole('tab').nth(3).click();
    expect(await page.locator('.quiz-opt').evaluateAll(nodes => nodes.every(el => el.getBoundingClientRect().height >= 44))).toBe(true);
  });
});
