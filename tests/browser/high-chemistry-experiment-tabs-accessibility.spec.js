const {test, expect} = require('@playwright/test');

const url = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('chemistry/high/12-experiment.html', process.env.KV_PUBLISHED_BASE_URL).href
  : '/chemistry/high/12-experiment.html';

test('高中化学实验五模式页签具备语义、唯一停靠点和方向键导航', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);

  const tablist = page.getByRole('tablist', {name: '化学实验模式'});
  const tabs = tablist.getByRole('tab');
  const panel = page.getByRole('tabpanel');
  await expect(tabs).toHaveCount(5);
  await expect(tabs.nth(0)).toHaveAttribute('id', 'tab-prep');
  await expect(tabs.nth(0)).toHaveAttribute('aria-controls', 'panel');
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(0)).toHaveAttribute('tabindex', '0');
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-prep');
  await expect(panel.getByRole('heading', {name: /氯气制备实验/})).toBeVisible();
  for (let i = 1; i < 5; i++) {
    await expect(tabs.nth(i)).toHaveAttribute('aria-controls', 'panel');
    await expect(tabs.nth(i)).toHaveAttribute('aria-selected', 'false');
    await expect(tabs.nth(i)).toHaveAttribute('tabindex', '-1');
  }

  await page.keyboard.press('Tab');
  await expect(tabs.nth(0)).toBeFocused();
  await expect(tabs.nth(0)).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-property');
  await expect(panel.getByRole('heading', {name: /氯气性质验证/})).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.nth(0)).toBeFocused();
  await page.keyboard.press('End');
  await expect(tabs.nth(4)).toBeFocused();
  await expect(panel.getByRole('heading', {name: /实验安全与环保判断/})).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(0)).toBeFocused();
  await page.keyboard.press('End');
  await expect(tabs.nth(4)).toBeFocused();
  await expect(panel.getByRole('heading', {name: /实验安全与环保判断/})).toBeVisible();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(panel).toBeFocused();
  expect(errors).toEqual([]);
});

test('Enter、Space、鼠标或触屏可激活模式且实验内容保持可用', async ({page}, testInfo) => {
  await page.goto(url);
  const tabs = page.getByRole('tablist', {name: '化学实验模式'}).getByRole('tab');
  const panel = page.getByRole('tabpanel');

  await panel.getByRole('button', {name: /下一步/}).click();
  await expect(page.locator('#stepList .step-item.active')).toContainText('加入药品');

  await tabs.nth(1).focus();
  await page.keyboard.press('Enter');
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(panel.getByRole('heading', {name: /氯气性质验证/})).toBeVisible();
  await panel.getByRole('button', {name: /下一个/}).click();
  await expect(page.locator('#expInfo')).toContainText('Cl₂与KI反应');

  await tabs.nth(2).focus();
  await page.keyboard.press('Space');
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
  await expect(panel.getByRole('heading', {name: /酸碱中和滴定/})).toBeVisible();
  await panel.getByRole('button', {name: '开始滴定'}).click();

  if (testInfo.project.name === 'mobile') await tabs.nth(3).tap();
  else await tabs.nth(3).click();
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
  await expect(panel.getByRole('heading', {name: /实验设计工坊/})).toBeVisible();
  await panel.getByRole('button', {name: '制备O₂'}).click();
  await expect(page.locator('#designPanel')).toContainText('KClO₃');
  await tabs.nth(4).press('Enter');
  await expect(panel.getByRole('heading', {name: /实验安全与环保判断/})).toBeVisible();
});

test('安全环保情境答错可重试且三题全对后完成', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  const panel = page.getByRole('tabpanel');
  await expect(page.getByRole('note')).toContainText('屏幕模型，不是现场操作指导');
  await page.getByRole('tab', {name: /安全环保/}).click();

  await expect(panel.getByRole('heading', {name: '化学品标识看不懂'})).toBeVisible();
  await panel.getByRole('button', {name: /普通手套/}).click();
  await expect(panel.locator('#safetyFeedback')).toContainText('不安全，请重试');
  await expect(panel.getByRole('button', {name: '继续判断'})).toBeHidden();
  await panel.getByRole('button', {name: /请教师核对标签/}).click();
  await expect(panel.getByRole('button', {name: '继续判断'})).toBeVisible();
  await panel.getByRole('button', {name: '继续判断'}).click();

  await expect(panel.getByRole('heading', {name: '废液类别不明确'})).toBeFocused();
  await panel.getByRole('button', {name: /倒入水槽/}).click();
  await expect(panel.locator('#safetyFeedback')).toContainText('不能假定可排入水槽');
  await panel.getByRole('button', {name: /按指定标识收集/}).click();
  await panel.getByRole('button', {name: '继续判断'}).click();

  await expect(panel.getByRole('heading', {name: '发现来源不明的泄漏'})).toBeVisible();
  await panel.getByRole('button', {name: /加入一种碱性药品/}).click();
  await expect(panel.locator('#safetyFeedback')).toContainText('不能由学生自行清理');
  await panel.getByRole('button', {name: /立即报告教师/}).click();
  await panel.getByRole('button', {name: '完成练习'}).click();

  await expect(panel.getByRole('heading', {name: /安全环保情境练习完成/})).toBeVisible();
  await expect(panel).toContainText('不代表真实实验行为或课程学业要求达成');
  await expect(page.locator('.canvas-wrap')).toBeHidden();
  expect(await panel.boundingBox()).not.toBeNull();
  expect(errors).toEqual([]);
});

test('320px 窄屏五个模式页签均可见且无横向溢出', async ({page}) => {
  await page.setViewportSize({width: 320, height: 844});
  await page.goto(url);
  const tabs = page.getByRole('tablist', {name: '化学实验模式'}).getByRole('tab');
  await expect(tabs).toHaveCount(5);
  for (let i = 0; i < 5; i++) {
    await tabs.nth(i).press('Enter');
    await expect(tabs.nth(i)).toBeVisible();
    if (i === 4) {
      await expect(page.getByRole('heading', {name: /实验安全与环保判断/})).toBeVisible();
      await expect(page.getByRole('button', {name: /请教师核对标签/})).toBeVisible();
      const prompt = await page.locator('#safetyScenarioTitle').boundingBox();
      expect(prompt.x).toBeGreaterThanOrEqual(0);
      expect(prompt.x + prompt.width).toBeLessThanOrEqual(320);
    }
    expect(await page.evaluate(() => ({content: document.documentElement.scrollWidth, viewport: innerWidth})))
      .toEqual({content: 320, viewport: 320});
    const panel = await page.locator('#panel').boundingBox();
    expect(panel.x + panel.width).toBeLessThanOrEqual(320);
    if (i === 4) {
      await expect(page.locator('.canvas-wrap')).toBeHidden();
    } else {
      const canvas = await page.locator('#mainCanvas').boundingBox();
      expect(canvas.x + canvas.width).toBeLessThanOrEqual(320);
    }
    await page.locator('#panel').evaluate(el => el.scrollIntoView({block: 'center', behavior: 'instant'}));
    const covered = await page.evaluate(() => {
      const nav = document.querySelector('.kv-nav').getBoundingClientRect();
      return [...document.querySelectorAll('body *')]
        .filter(el => !el.closest('.kv-nav') && el.childElementCount === 0 && el.textContent.trim())
        .filter(el => {
          const rect = el.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 &&
            Math.max(nav.left, rect.left) < Math.min(nav.right, rect.right) &&
            Math.max(nav.top, rect.top) < Math.min(nav.bottom, rect.bottom);
        })
        .map(el => el.textContent.trim().slice(0, 40));
    });
    expect(covered).toEqual([]);
    const next = tabs.nth((i + 1) % 5);
    await next.click();
    await expect(next).toHaveAttribute('aria-selected', 'true');
  }
});

test('定量模式在四种屏宽中用原生滑块调整并完整显示数值', async ({page}) => {
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({width, height: 844});
    await page.goto(url);
    await page.locator('#tab-quant').press('Enter');
    const sliders = page.locator('#quantData input[type="range"]');
    await sliders.nth(0).press('ArrowRight');
    await sliders.nth(1).press('ArrowLeft');
    await expect(page.locator('#acidConc')).toHaveText('0.11 mol/L');
    await expect(page.locator('#baseVol')).toHaveText('19.0 mL');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    for (const selector of ['#acidConc', '#baseVol', '#dropSpeedVal']) {
      const bounds = await page.locator(selector).boundingBox();
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
    }
  }
});
