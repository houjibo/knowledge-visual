const {test, expect} = require('@playwright/test');

const pages = [
  {
    path: '/physics/uni/thermodynamics.html',
    name: '热学基础',
    surface: '#mainCanvas',
    nextMode: '[data-mode="process"]',
    adjustBeforeSwitch: true,
    adjust: async page => {
      await page.locator('#sTemp').fill('0.75');
      await expect(page.locator('#vTemp')).toHaveText('550 K');
    },
    afterSwitch: async page => {
      await expect(page.locator('#processDesc')).toBeVisible();
      const process = page.locator('[data-pt="adiabatic"]');
      await process.focus();
      await page.keyboard.press('Enter');
      await expect(process).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('#processDesc')).toContainText('无热量交换');
    }
  },
  {
    path: '/math/uni/integral.html',
    name: '积分',
    surface: '#cv',
    nextMode: '[data-mode="area"]',
    adjustBeforeSwitch: true,
    adjust: async page => {
      await page.locator('#slN').fill('25');
      await expect(page.locator('#slN')).toHaveValue('25');
      await expect(page.locator('.slider-row .val').first()).toHaveText('25');
    },
    afterSwitch: async page => await expect(page.locator('#panelTitle')).toContainText('面积应用')
  },
  {
    path: '/math/uni/probability.html',
    name: '概率论',
    surface: '#cvEvents',
    surfaceAfter: '#cvCond',
    nextMode: '[data-mode="conditional"]',
    adjustBeforeSwitch: true,
    adjust: async page => {
      await page.locator('#slTrials').fill('250');
      await expect(page.locator('#vTrials')).toHaveText('250');
    },
    afterSwitch: async page => {
      await page.locator('#slPA').fill('55');
      await expect(page.locator('#vPA')).toHaveText('0.55');
    }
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
      right: Math.round(element.getBoundingClientRect().right),
      width: Math.round(element.getBoundingClientRect().width)
    })).filter(item => item.right > window.innerWidth + 1 && item.tag !== 'script').slice(0, 8)
  }), selector);
  expect(layout.page, JSON.stringify(layout.overflow)).toBeLessThanOrEqual(width + 1);
  expect(layout.right).toBeLessThanOrEqual(width + 1);
}

for (const width of [320, 390]) {
  for (const item of pages) {
    test(`${item.name} 在 ${width}px 下画布、反馈和键盘模式保持可用`, async ({page}) => {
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
      if (item.surfaceAfter) await expectSurfaceInside(page, item.surfaceAfter, width);
      expect(errors).toEqual([]);
    });
  }
}
