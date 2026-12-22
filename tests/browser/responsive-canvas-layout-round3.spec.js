const {test, expect} = require('@playwright/test');

const pages = [
  {
    path: '/math/uni/vector-calculus.html',
    name: '矢量分析',
    adjust: async page => {
      await page.locator('#fieldType').selectOption('vortex');
      await expect(page.locator('#calc-curl')).not.toHaveText('0.00');
    }
  },
  {
    path: '/physics/uni/laser-physics.html',
    name: '激光原理',
    adjust: async page => {
      await page.locator('#pump').fill('0');
      await expect(page.locator('#calc-n2')).toHaveText('0.0');
    }
  },
  {
    path: '/physics/uni/photoelectric.html',
    name: '光电效应',
    adjust: async page => {
      await page.locator('#nu').fill('4');
      await page.locator('#w0').fill('3.0');
      await expect(page.locator('#calc-ek')).toHaveText('不适用');
    }
  }
];

for (const width of [320, 390]) {
  for (const item of pages) {
    test(`${item.name} 在 ${width}px 下画布不横溢，参数反馈和模式键盘切换有效`, async ({page}) => {
      await page.setViewportSize({width, height: 900});
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(item.path);

      const initialLayout = await page.evaluate(() => ({
        viewport: window.innerWidth,
        page: document.documentElement.scrollWidth,
        canvasRight: document.querySelector('#learnCanvas').getBoundingClientRect().right
      }));
      expect(initialLayout.page).toBeLessThanOrEqual(initialLayout.viewport + 1);
      expect(initialLayout.canvasRight).toBeLessThanOrEqual(initialLayout.viewport + 1);

      await item.adjust(page);
      const practice = page.locator('[data-mode="practice"]');
      await practice.focus();
      await page.keyboard.press('Enter');
      await expect(practice).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('#sec-practice')).toBeVisible();
      const practiceLayout = await page.evaluate(() => ({
        viewport: window.innerWidth,
        page: document.documentElement.scrollWidth,
        canvasRight: document.querySelector('#practiceCanvas').getBoundingClientRect().right
      }));
      expect(practiceLayout.page).toBeLessThanOrEqual(practiceLayout.viewport + 1);
      expect(practiceLayout.canvasRight).toBeLessThanOrEqual(practiceLayout.viewport + 1);
      expect(errors).toEqual([]);
    });
  }
}
