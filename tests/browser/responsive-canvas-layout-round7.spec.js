const {test, expect} = require('@playwright/test');

const pages = [
  {
    path: '/math/high/derivative.html',
    name: '导数',
    surface: '#cv',
    nextMode: '[data-mode="rules"]',
    adjust: async page => {
      await page.locator('#derivative-x').fill('2');
      await expect(page.locator('#infoGrid')).toContainText('4.000');
    },
    afterSwitch: async page => await expect(page.locator('#panelTitle')).toContainText('求导法则')
  },
  {
    path: '/chemistry/uni/equilibrium.html',
    name: '化学平衡',
    surface: '#cv0',
    surfaceAfter: '#cv1',
    nextMode: '[data-tab="1"]',
    adjust: async page => {
      await page.locator('#s1t').fill('120');
      await expect(page.locator('#v1t')).toHaveText('120 °C');
      const gas = page.locator('#pnl1 [data-mode="co2"]');
      await gas.focus();
      await page.keyboard.press('Enter');
      await expect(gas).toHaveAttribute('aria-pressed', 'true');
    },
    afterSwitch: async page => await expect(page.locator('#pnl1')).toBeVisible()
  },
  {
    path: '/math/topics/area-and-perimeter/index.html',
    name: '面积与周长',
    surface: '#concept-svg',
    surfaceAfter: '#rect-svg',
    nextMode: '.mode-tab[data-mode="rectangle"]',
    adjust: async page => {
      await page.locator('#rect-l').fill('8');
      await expect(page.locator('#rect-l-val')).toHaveText('8');
      await expect(page.locator('#rect-area')).toHaveText('32 cm²');
    },
    afterSwitch: async page => await expect(page.locator('#mode-rectangle')).toBeVisible()
  }
];

async function expectSurfaceInside(page, selector, width) {
  const layout = await page.evaluate(selector => ({
    page: document.documentElement.scrollWidth,
    right: document.querySelector(selector).getBoundingClientRect().right,
    overflow: Array.from(document.querySelectorAll('body *')).map(element => ({
      tag: element.tagName.toLowerCase(),
      id: element.id,
      className: typeof element.className === 'string' ? element.className : '',
      right: Math.round(element.getBoundingClientRect().right)
    })).filter(item => item.right > window.innerWidth + 1 && item.tag !== 'script').slice(0, 8)
  }), selector);
  expect(layout.page, JSON.stringify(layout.overflow)).toBeLessThanOrEqual(width + 1);
  expect(layout.right).toBeLessThanOrEqual(width + 1);
}

for (const width of [320, 390]) {
  for (const item of pages) {
    test(`${item.name} 在 ${width}px 下图形边界、参数反馈和模式操作有效`, async ({page}) => {
      await page.setViewportSize({width, height: 900});
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(item.path);
      await expectSurfaceInside(page, item.surface, width);

      const mode = page.locator(item.nextMode);
      await mode.focus();
      await page.keyboard.press('Enter');
      await expect(mode).toHaveAttribute('aria-pressed', 'true');
      await item.afterSwitch(page);
      await item.adjust(page);
      if (item.surfaceAfter) await expectSurfaceInside(page, item.surfaceAfter, width);
      expect(errors).toEqual([]);
    });
  }
}
