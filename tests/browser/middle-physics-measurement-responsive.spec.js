const {test, expect} = require('@playwright/test');
const base = process.env.KV_PUBLISHED_BASE_URL;
const topic = name => base ? new URL(`physics/middle/${name}.html`, base.replace(/\/?$/, '/')).href : `/physics/middle/${name}.html`;
const widths = [320, 390, 500, 768, 1000, 1280];

test('motion parameter rows keep complete values and usable native controls within each panel', async ({page}) => {
  await page.goto(topic('motion'));
  for (const width of widths) {
    await page.setViewportSize({width, height: 1000});
    for (const mode of ['concept', 'uniform', 'graphs']) {
      await page.locator(`[data-tab="${mode}"]`).click();
      const rows = page.locator(`#sec-${mode} .slider-row`);
      await expect(rows).toHaveCount(1);
      const bounds = await rows.evaluateAll(elements => elements.map(row => {
        const panel = row.closest('.panel'), value = row.querySelector('.val'), input = row.querySelector('input');
        const p = panel.getBoundingClientRect(), v = value.getBoundingClientRect(), i = input.getBoundingClientRect();
        return {panelLeft: p.left, panelRight: p.right, valueLeft: v.left, valueRight: v.right,
          inputLeft: i.left, inputRight: i.right, inputWidth: i.width,
          panelScroll: panel.scrollWidth, panelClient: panel.clientWidth};
      }));
      for (const row of bounds) {
        expect.soft(row.valueLeft, `${width}/${mode} value left`).toBeGreaterThanOrEqual(row.panelLeft);
        expect.soft(row.valueRight, `${width}/${mode} value right`).toBeLessThanOrEqual(row.panelRight);
        expect.soft(row.inputLeft, `${width}/${mode} input left`).toBeGreaterThanOrEqual(row.panelLeft);
        expect.soft(row.inputRight, `${width}/${mode} input right`).toBeLessThanOrEqual(row.panelRight);
        expect.soft(row.inputWidth, `${width}/${mode} usable width`).toBeGreaterThanOrEqual(width <= 600 ? 180 : 80);
        expect.soft(row.panelScroll, `${width}/${mode} internal horizontal overflow`).toBeLessThanOrEqual(row.panelClient + 1);
      }
    }
  }
  await page.setViewportSize({width: 320, height: 1000});
  for (const [mode, name, id, text] of [
    ['concept', '🏃 速度调节', 'speedVal', '1.5 m/s'],
    ['uniform', '⏱ 时间倍率', 'timeVal', '×2'],
    ['graphs', '🏃 速度', 'graphSpeedVal', '3 m/s'],
  ]) {
    await page.locator(`[data-tab="${mode}"]`).click();
    const range = page.getByRole('slider', {name, exact: true});
    await range.focus(); await page.keyboard.press('Home'); await page.keyboard.press('ArrowRight');
    await expect(page.locator('#' + id)).toHaveText(text);
  }
});

test('selected page title text remains separate from local navigation at narrow and wide widths', async ({page}) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  for (const name of ['mass-density', 'motion']) {
    await page.goto(topic(name));
    for (const width of widths) {
      await page.setViewportSize({width, height: 1000});
      const layout = await page.locator('h1').evaluate(heading => {
        const nav = document.querySelector('body > .kv-nav').getBoundingClientRect();
        const range = document.createRange(); range.selectNodeContents(heading);
        return {overlap: Array.from(range.getClientRects()).some(r => r.left < nav.right && r.right > nav.left && r.top < nav.bottom && r.bottom > nav.top),
          documentWidth: document.documentElement.scrollWidth, width: innerWidth};
      });
      expect.soft(layout.overlap, `${name}/${width} actual title text overlap`).toBe(false);
      expect.soft(layout.documentWidth, `${name}/${width} document overflow`).toBeLessThanOrEqual(layout.width);
      await expect(page.locator('body > .kv-nav a')).toHaveCount(2);
    }
  }
  expect(errors).toEqual([]);
});
