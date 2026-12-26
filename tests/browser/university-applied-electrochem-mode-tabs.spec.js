const {test, expect} = require('@playwright/test');

const topic = 'chemistry/uni/applied-electrochem.html';
const url = process.env.KV_PUBLISHED_BASE_URL
  ? new URL(topic, process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/' + topic;

const modes = [
  {id: 'liion', name: '🔋 锂离子电池', heading: /摇椅式锂离子电池/},
  {id: 'fuelcell', name: '💧 氢氧燃料电池', heading: /质子交换膜燃料电池/},
  {id: 'electrolysis', name: '⚗️ 工业电解', heading: /工业电解三大应用/},
  {id: 'corrosion', name: '🛡️ 腐蚀与防护', heading: /金属腐蚀与防护/},
  {id: 'quiz', name: '🎯 互动练习', heading: /第 1 \/ 8 题/}
];

test('五个应用电化学主题暴露页签语义、当前状态和对应内容', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);

  const tablist = page.getByRole('tablist', {name: '应用电化学主题'});
  const tabs = tablist.getByRole('tab');
  const panel = page.getByRole('tabpanel');
  await expect(tabs).toHaveCount(modes.length);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(0)).toHaveAttribute('tabindex', '0');
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-liion');
  await expect(panel.getByRole('heading', {name: modes[0].heading})).toBeVisible();

  for (let i = 0; i < modes.length; i++) {
    await expect(tabs.nth(i)).toHaveAccessibleName(modes[i].name);
    await expect(tabs.nth(i)).toHaveAttribute('id', `tab-${modes[i].id}`);
    await expect(tabs.nth(i)).toHaveAttribute('aria-controls', 'panel');
    await expect(tabs.nth(i)).toHaveAttribute('aria-selected', i === 0 ? 'true' : 'false');
    await expect(tabs.nth(i)).toHaveAttribute('tabindex', i === 0 ? '0' : '-1');
  }
  expect(errors).toEqual([]);
});

test('方向键循环导航，Home 和 End 激活首尾主题', async ({page}) => {
  await page.goto(url);
  const tabs = page.getByRole('tablist', {name: '应用电化学主题'}).getByRole('tab');
  const panel = page.getByRole('tabpanel');

  await tabs.nth(0).focus();
  await expect(tabs.nth(0)).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.nth(4)).toBeFocused();
  await expect(tabs.nth(4)).toHaveAttribute('aria-selected', 'true');
  await expect(panel.getByRole('heading', {name: modes[4].heading})).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(0)).toBeFocused();
  await expect(panel.getByRole('heading', {name: modes[0].heading})).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(panel.getByRole('heading', {name: modes[1].heading})).toBeVisible();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  await page.keyboard.press('End');
  await expect(tabs.nth(4)).toBeFocused();
});

test('四个探索主题先显示操作，原理和数据可按需展开', async ({page}) => {
  await page.goto(url);
  const tabs = page.getByRole('tablist', {name: '应用电化学主题'}).getByRole('tab');
  const panel = page.getByRole('tabpanel');
  const controls = ['#socSlider', '#fcSlider', '#elSlider', '#protSel'];

  for (let i = 0; i < controls.length; i++) {
    await tabs.nth(i).click();
    const detail = panel.locator('details.mode-explanation');
    await expect(panel.locator('.mode-task-hint')).toBeVisible();
    await expect(panel.locator(controls[i])).toBeVisible();
    await expect(detail).toBeVisible();
    await expect(detail).not.toHaveAttribute('open', '');
    expect(await panel.evaluate((element, selector) => {
      const control = element.querySelector(selector);
      const details = element.querySelector('details.mode-explanation');
      return Boolean(control && details && (control.compareDocumentPosition(details) & Node.DOCUMENT_POSITION_FOLLOWING));
    }, controls[i])).toBe(true);
    await detail.getByText('🧪 展开原理与补充数据').click();
    await expect(detail).toHaveAttribute('open', '');
    await expect(detail.locator('.concept-card, .equation, .info-grid').first()).toBeVisible();
  }
});

test('Enter、Space、指针和触屏保持模式切换与原有互动', async ({page}, testInfo) => {
  await page.goto(url);
  const tabs = page.getByRole('tablist', {name: '应用电化学主题'}).getByRole('tab');
  const panel = page.getByRole('tabpanel');

  await tabs.nth(1).focus();
  await page.keyboard.press('Enter');
  await expect(panel.getByRole('heading', {name: modes[1].heading})).toBeVisible();
  await tabs.nth(2).focus();
  await page.keyboard.press('Space');
  await expect(panel.getByRole('heading', {name: modes[2].heading})).toBeVisible();

  if (testInfo.project.name === 'mobile') await tabs.nth(3).tap();
  else await tabs.nth(3).click();
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
  await expect(panel.getByRole('heading', {name: modes[3].heading})).toBeVisible();
  await panel.locator('#protSel').selectOption('sacrificial');
  await expect(panel.locator('#protSel')).toHaveValue('sacrificial');

  if (testInfo.project.name === 'mobile') await tabs.nth(4).tap();
  else await tabs.nth(4).click();
  await expect(panel.getByRole('heading', {name: modes[4].heading})).toBeVisible();
  const correctQuizButton = panel.locator('.quiz-opt').nth(1);
  await expect(correctQuizButton).toBeEnabled();
  await correctQuizButton.focus();
  await page.keyboard.press('Enter');
  await expect(panel.locator('.quiz-feedback')).not.toBeEmpty();
  await expect(panel.locator('#nextQ')).toBeEnabled();

  await page.locator('#faraday-charge').fill('3600');
  await page.locator('#faraday-mass').fill('1.19');
  await page.locator('#faraday-check').click();
  await expect(page.locator('#faraday-feedback')).toContainText('计算正确');
});

test('320px 下五个页签可见可点且页面没有横向溢出', async ({page}, testInfo) => {
  await page.setViewportSize({width: 320, height: 844});
  await page.goto(url);
  const tabs = page.getByRole('tablist', {name: '应用电化学主题'}).getByRole('tab');

  await expect(tabs).toHaveCount(modes.length);
  for (let i = 0; i < modes.length; i++) {
    await expect(tabs.nth(i)).toBeVisible();
    const height = await tabs.nth(i).evaluate(element => element.getBoundingClientRect().height);
    expect(height).toBeGreaterThanOrEqual(44);
    if (i > 0) {
      if (testInfo.project.name === 'mobile') await tabs.nth(i).tap();
      else await tabs.nth(i).click();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});
