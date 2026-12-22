const {test, expect} = require('@playwright/test');

const pages = [
  {
    path: '/math/topics/axis-symmetry/index.html',
    name: '轴对称图形',
    surface: '#fold-svg',
    nextMode: '.mode-tab[data-mode="fold"]',
    adjust: async page => {
      await page.locator('#fold-slider').fill('100');
      await expect(page.locator('#fold-result')).toContainText('完全重合');
    },
    afterSwitch: async page => await expect(page.locator('#fold-svg')).toBeVisible()
  },
  {
    path: '/math/high/conic-sections.html',
    name: '圆锥曲线',
    surface: '#cv',
    nextMode: '.mode-btn[data-mode="generate"]',
    adjust: async page => {
      await page.locator('#param-a').fill('6');
      await expect(page.locator('#controls .val').first()).toHaveText('6.0');
    },
    afterSwitch: async page => await expect(page.locator('#cv')).toBeVisible()
  },
  {
    path: '/math/topics/perimeter/index.html',
    name: '认识周长',
    surface: '#measure-svg',
    nextMode: '.mode-tab[data-mode="measure"]',
    adjust: async page => {
      await page.locator('#measure-side-buttons button').first().click();
      await expect(page.locator('#measure-side-buttons button').first()).toBeDisabled();
      await expect(page.locator('#measure-sides')).toHaveText('5 + ? + ? cm');
    },
    afterSwitch: async page => await expect(page.locator('#measure-svg')).toBeVisible()
  }
];

async function expectInside(page, selector, width) {
  const layout = await page.evaluate(selector => ({
    page: document.documentElement.scrollWidth,
    right: document.querySelector(selector).getBoundingClientRect().right,
    overflow: Array.from(document.querySelectorAll('body *')).map(element => ({
      tag: element.tagName.toLowerCase(),
      id: element.id,
      className: typeof element.className === 'string' ? element.className : '',
      right: Math.round(element.getBoundingClientRect().right)
    })).filter(element => element.right > window.innerWidth + 1 && element.tag !== 'script').slice(0, 10)
  }), selector);
  expect(layout.page, JSON.stringify(layout)).toBeLessThanOrEqual(width + 1);
  expect(layout.right, JSON.stringify(layout)).toBeLessThanOrEqual(width + 1);
}

for (const width of [320, 390]) {
  for (const item of pages) {
    test(`${item.name} 在 ${width}px 下图形边界、参数反馈和模式操作有效`, async ({page}) => {
      await page.setViewportSize({width, height: 900});
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(item.path);
      await expectInside(page, item.surface, width);

      const mode = page.locator(item.nextMode);
      await mode.focus();
      await page.keyboard.press('Enter');
      await expect(mode).toHaveAttribute('aria-pressed', 'true');
      await item.afterSwitch(page);
      await item.adjust(page);
      expect(errors).toEqual([]);
    });
  }
}
