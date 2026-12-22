const {test, expect} = require('@playwright/test');

const pages = [
  {
    path: '/math/middle/circle.html',
    name: '圆的进阶',
    canvas: '#cvAngle',
    nextCanvas: '#cvTangent',
    nextMode: '[data-tab="1"]',
    nextSection: '#sec1',
    adjust: async page => {
      const info = page.locator('#angleInfo');
      const before = await info.textContent();
      await page.locator('#angA').fill('90');
      await expect(info).not.toHaveText(before);
    }
  },
  {
    path: '/chemistry/uni/quantum-chemistry.html',
    name: '量子化学基础',
    canvas: '#boxCanvas',
    nextCanvas: '#hydrogenCanvas',
    nextMode: '[data-tab="1"]',
    nextSection: '#sec-1',
    adjust: async page => {
      await page.locator('#sliderN').fill('3');
      await expect(page.locator('#valN')).toHaveText('n = 3');
    }
  },
  {
    path: '/physics/uni/fluid-mechanics.html',
    name: '流体力学',
    canvas: '#learnCanvas',
    nextCanvas: '#practiceCanvas',
    nextMode: '[data-mode="practice"]',
    nextSection: '#sec-practice',
    adjust: async page => {
      const before = await page.locator('#calc-v2').textContent();
      await page.locator('#v1').fill('4');
      await expect(page.locator('#calc-v2')).not.toHaveText(before);
    }
  }
];

async function expectCanvasInside(page, selector, width) {
  const layout = await page.evaluate(selector => ({
    viewport: window.innerWidth,
    page: document.documentElement.scrollWidth,
    right: document.querySelector(selector).getBoundingClientRect().right
  }), selector);
  expect(layout.page).toBeLessThanOrEqual(width + 1);
  expect(layout.right).toBeLessThanOrEqual(width + 1);
}

for (const width of [320, 390]) {
  for (const item of pages) {
    test(`${item.name} 在 ${width}px 下画布不横溢、参数反馈和键盘模式切换有效`, async ({page}) => {
      await page.setViewportSize({width, height: 900});
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(item.path);
      await expectCanvasInside(page, item.canvas, width);

      await item.adjust(page);
      const mode = page.locator(item.nextMode);
      await mode.focus();
      await page.keyboard.press('Enter');
      await expect(mode).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator(item.nextSection)).toBeVisible();
      await expectCanvasInside(page, item.nextCanvas, width);
      expect(errors).toEqual([]);
    });
  }
}
