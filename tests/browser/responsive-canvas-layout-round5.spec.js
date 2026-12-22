const {test, expect} = require('@playwright/test');

const pages = [
  {
    path: '/physics/uni/entropy.html',
    name: '热力学熵',
    surface: '#mainCanvas',
    surfaceAfter: '#mainCanvas',
    nextMode: '[data-mode="mixing"]',
    adjustBeforeSwitch: true,
    adjust: async page => {
      await page.locator('#thSlider').fill('800');
      await expect(page.locator('#thVal')).toHaveText('800 K');
    },
    afterSwitch: async page => await expect(page.locator('#mixStartBtn')).toBeVisible()
  },
  {
    path: '/math/topics/cylinder-cone/index.html',
    name: '圆柱和圆锥',
    surface: '#mode-concept .shape-compare',
    surfaceAfter: '#shape-diagram',
    nextMode: '[data-mode="explore"]',
    adjust: async page => {
      await page.locator('#radius-slider').fill('5');
      await expect(page.locator('#radius-value')).toHaveText('5 cm');
    },
    afterSwitch: async page => await expect(page.locator('#mode-explore')).toBeVisible()
  },
  {
    path: '/physics/uni/steady-magnetic.html',
    name: '稳恒磁场',
    surface: '#cvField',
    surfaceAfter: '#cvAmpere',
    nextMode: '[data-tab="ampere"]',
    adjustBeforeSwitch: true,
    adjust: async page => {
      await page.locator('#fieldCurrent').fill('4');
      await expect(page.locator('#valFieldCurrent')).toHaveText('4.0 A');
      const source = page.locator('#fieldModes [data-mode="loop"]');
      await source.focus();
      await page.keyboard.press('Enter');
      await expect(source).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('#fieldEq')).toContainText('环形线圈');
    },
    afterSwitch: async page => await expect(page.locator('#sec-ampere')).toBeVisible()
  }
];

async function expectSurfaceInside(page, selector, width) {
  const layout = await page.evaluate(selector => ({
    viewport: window.innerWidth,
    page: document.documentElement.scrollWidth,
    right: document.querySelector(selector).getBoundingClientRect().right,
    overflow: Array.from(document.querySelectorAll('body *')).map(element => ({
      tag: element.tagName.toLowerCase(),
      id: element.id,
      className: typeof element.className === 'string' ? element.className : '',
      right: Math.round(element.getBoundingClientRect().right),
      width: Math.round(element.getBoundingClientRect().width),
      scroll: element.scrollWidth,
      client: element.clientWidth
    })).filter(item => item.right > window.innerWidth + 1 && item.tag !== 'script').slice(0, 12)
  }), selector);
  expect(layout.page, JSON.stringify(layout.overflow)).toBeLessThanOrEqual(width + 1);
  expect(layout.right).toBeLessThanOrEqual(width + 1);
}

for (const width of [320, 390]) {
  for (const item of pages) {
    test(`${item.name} 在 ${width}px 下布局不横溢、参数反馈和键盘模式切换有效`, async ({page}) => {
      await page.setViewportSize({width, height: 900});
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(item.path);
      await expectSurfaceInside(page, item.surface, width);

      if (item.adjustBeforeSwitch) await item.adjust(page);
      const mode = page.locator(item.nextMode);
      await mode.focus();
      await page.keyboard.press('Enter');
      await expect(mode).toHaveAttribute('aria-pressed', 'true');
      await item.afterSwitch(page);
      if (!item.adjustBeforeSwitch) await item.adjust(page);
      await expectSurfaceInside(page, item.surfaceAfter, width);
      expect(errors).toEqual([]);
    });
  }
}
