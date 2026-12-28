const {test, expect} = require('@playwright/test');

const url = '/physics/uni/vibration-wave.html';

async function chooseMode(page, index) {
  const tabs = page.getByRole('tablist', {name: '振动与波学习主题'}).getByRole('tab');
  await tabs.nth(index).click();
  return tabs;
}

async function setRange(page, id, value) {
  await page.locator('#' + id).evaluate((element, next) => {
    element.value = String(next);
    element.dispatchEvent(new Event('input', {bubbles: true}));
  }, value);
}

test('five vibration topics expose semantic tabs, keyboard navigation and existing completion behavior', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  const tabs = page.getByRole('tablist', {name: '振动与波学习主题'}).getByRole('tab');
  const panel = page.getByRole('tabpanel');
  await expect(tabs).toHaveCount(5);
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-shm');
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-damped');
  await page.keyboard.press('End');
  await expect(tabs.nth(4)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  for (let index = 1; index < 5; index++) await chooseMode(page, index);
  await expect(page.locator('#done-mark')).toContainText('已完成');
  expect(errors).toEqual([]);
});

test('each topic starts with a short task and keeps its explanation collapsed', async ({page}) => {
  await page.goto(url);
  for (let index = 0; index < 5; index++) {
    const tabs = await chooseMode(page, index);
    const panel = page.getByRole('tabpanel');
    await expect(tabs.nth(index)).toHaveAttribute('aria-selected', 'true');
    await expect(panel.locator('.task-hint')).toBeVisible();
    const explanation = panel.locator('details.explanation');
    await expect(explanation).toBeVisible();
    await expect(explanation).not.toHaveAttribute('open', '');
    await explanation.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(explanation).toHaveAttribute('open', '');
  }
});

test('all range inputs are named and announce the current value', async ({page}) => {
  await page.goto(url);
  const sliders = await page.locator('input[type="range"]').evaluateAll(elements => elements.map(element => ({
    id: element.id,
    labelCount: element.labels.length,
    valueText: element.getAttribute('aria-valuetext'),
  })));
  expect(sliders.length).toBeGreaterThanOrEqual(12);
  expect(sliders.every(item => item.labelCount > 0 && item.valueText)).toBe(true);
  await expect(page.getByRole('slider', {name: '振幅 A'}).first()).toBeVisible();
  await setRange(page, 'shm-phi', 90);
  await expect(page.locator('#shm-phi-v')).toHaveText('90°');
  await expect(page.locator('#shm-summary')).toContainText(/x.*0/);
  await expect(page.locator('#shm-canvas')).toHaveAttribute('aria-label', /位移/);
});

test('phase, damping, resonance and wave controls expose their selected state and summary', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, 1);
  await page.getByRole('button', {name: '受迫振动'}).click();
  await expect(page.getByRole('button', {name: '受迫振动'})).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#damped-summary')).toContainText('受迫');

  await chooseMode(page, 2);
  await setRange(page, 'phase-angle', 90);
  await expect(page.locator('#phase-angle-v')).toContainText('90°');
  await expect(page.locator('#phase-summary')).toContainText(/x.*0/);

  await chooseMode(page, 3);
  await page.getByRole('button', {name: /ω\/ω₀.*1\.0/}).click();
  await expect(page.locator('#res-ratio')).toHaveValue('1');
  await expect(page.locator('#res-summary')).toContainText('1.00');

  await chooseMode(page, 4);
  await page.getByRole('button', {name: '纵波'}).click();
  await expect(page.getByRole('button', {name: '纵波'})).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#wave-summary')).toContainText('纵波');
  await expect(page.locator('#wave-canvas')).toHaveAttribute('aria-label', /纵波/);
  const pause = page.getByRole('button', {name: '暂停动画'});
  await pause.click();
  await expect(page.locator('#wave-pause')).toHaveAttribute('aria-pressed', 'true');
});

test('only the active topic keeps an animation frame loop running', async ({page}) => {
  await page.addInitScript(() => {
    window.__frameCount = 0;
    const original = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = callback => {
      window.__frameCount += 1;
      return original(callback);
    };
  });
  await page.goto(url);
  await page.waitForTimeout(220);
  const first = await page.evaluate(() => window.__frameCount);
  expect(first).toBeLessThan(24);
  await page.getByRole('button', {name: '暂停动画'}).click();
  const pauseStart = await page.evaluate(() => window.__frameCount);
  await page.waitForTimeout(200);
  const pauseEnd = await page.evaluate(() => window.__frameCount);
  expect(pauseEnd - pauseStart).toBeLessThanOrEqual(2);
  await page.getByRole('button', {name: '继续动画'}).click();
  const resumeStart = await page.evaluate(() => window.__frameCount);
  await page.waitForTimeout(220);
  expect(await page.evaluate(() => window.__frameCount) - resumeStart).toBeLessThan(24);
  await chooseMode(page, 2);
  const phaseStart = await page.evaluate(() => window.__frameCount);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.__frameCount) - phaseStart).toBeLessThanOrEqual(2);
  await chooseMode(page, 4);
  const before = await page.evaluate(() => window.__frameCount);
  await page.waitForTimeout(220);
  const after = await page.evaluate(() => window.__frameCount);
  expect(after - before).toBeLessThan(24);
});

test('reduced motion does not start a continuous frame loop and still redraws input', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.addInitScript(() => {
    window.__frameCount = 0;
    const original = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = callback => {
      window.__frameCount += 1;
      return original(callback);
    };
  });
  await page.goto(url);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.__frameCount)).toBeLessThanOrEqual(5);
  await setRange(page, 'shm-amp', 80);
  await expect(page.locator('#shm-amp-v')).toHaveText('80');
  expect(await page.evaluate(() => window.__frameCount)).toBeLessThanOrEqual(5);
});

test('mobile controls precede a readable canvas and never overflow the page', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 800});
    await page.goto(url);
    for (let index = 0; index < 5; index++) {
      await chooseMode(page, index);
      const metrics = await page.evaluate(() => {
        const panel = document.querySelector('.section.active');
        const controls = panel.querySelector('.controls');
        const canvas = panel.querySelector('.canvas-wrap');
        return {
          pageWidth: document.documentElement.scrollWidth,
          controlsTop: controls.getBoundingClientRect().top,
          canvasTop: canvas.getBoundingClientRect().top,
          canvasWidth: canvas.getBoundingClientRect().width,
          canvasScrollWidth: canvas.scrollWidth,
          minControlHeight: Math.min(...[...panel.querySelectorAll('button,input[type="range"]')].map(element => element.getBoundingClientRect().height)),
        };
      });
      expect(metrics.pageWidth).toBe(width);
      expect(metrics.controlsTop).toBeLessThan(metrics.canvasTop);
      expect(metrics.canvasScrollWidth).toBeGreaterThan(metrics.canvasWidth);
      expect(metrics.minControlHeight).toBeGreaterThanOrEqual(44);
    }
  }
});

test('desktop keeps the full canvas visible without a horizontal canvas scroll', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await page.goto(url);
  const dimensions = await page.locator('.section.active .canvas-wrap').evaluate(element => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
});
