const {test, expect} = require('@playwright/test');

const pages = [
  {
    path: '/math/topics/solid-shapes/index.html',
    name: '立体图形',
    surface: '#explore-stage',
    nextMode: '.mode-tab[data-mode="explore"]',
    adjust: async page => {
      const before = await page.locator('#explore-name').innerText();
      await page.locator('#explore-next').click();
      await expect(page.locator('#explore-name')).not.toHaveText(before);
    },
    afterSwitch: async page => await expect(page.locator('#explore-stage')).toBeVisible()
  },
  {
    path: '/math/topics/angle-measurement/index.html',
    name: '角的度量',
    surface: '#drawSvg',
    nextMode: '.mode-tab[data-mode="draw"]',
    adjust: async page => {
      await page.locator('#drawSlider').fill('45');
      await expect(page.locator('#drawValue')).toHaveText('45°');
    },
    afterSwitch: async page => await expect(page.locator('#drawSvg')).toBeVisible()
  },
  {
    path: '/math/topics/volume/index.html',
    name: '体积与容积',
    surface: '#explore-display',
    nextMode: '.mode-tab[data-mode="explore"]',
    adjust: async page => {
      await page.locator('.explore-btn[data-shape="4x3x1"]').click();
      await expect(page.locator('#explore-result')).toContainText('12');
    },
    afterSwitch: async page => await expect(page.locator('#explore-display')).toBeVisible()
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
