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
  for (const name of ['mass-density', 'motion', 'buoyancy']) {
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

test('buoyancy parameter rows retain complete units and associated native controls across widths', async ({page}) => {
  await page.goto(topic('buoyancy'));
  for (const width of widths) {
    await page.setViewportSize({width, height: 1000});
    for (const [mode, count] of [['cause', 2], ['archimedes', 2], ['condition', 1], ['experiment', 1]]) {
      await page.locator(`[data-mode="${mode}"]`).click();
      const rows = page.locator('#panel .slider-row');
      await expect(rows).toHaveCount(count);
      const bounds = await rows.evaluateAll(elements => elements.map(row => {
        const panel = row.closest('.panel'), value = row.querySelector('.val'), input = row.querySelector('input'), label = row.querySelector('label');
        const p = panel.getBoundingClientRect(), v = value.getBoundingClientRect(), i = input.getBoundingClientRect();
        return {panelLeft: p.left, panelRight: p.right, valueLeft: v.left, valueRight: v.right,
          inputLeft: i.left, inputRight: i.right, inputWidth: i.width,
          panelScroll: panel.scrollWidth, panelClient: panel.clientWidth,
          associated: label.control === input, valueText: value.textContent.trim()};
      }));
      for (const row of bounds) {
        expect.soft(row.valueLeft, `${width}/${mode} value left`).toBeGreaterThanOrEqual(row.panelLeft);
        expect.soft(row.valueRight, `${width}/${mode} complete value/unit`).toBeLessThanOrEqual(row.panelRight);
        expect.soft(row.inputLeft, `${width}/${mode} input left`).toBeGreaterThanOrEqual(row.panelLeft);
        expect.soft(row.inputRight, `${width}/${mode} input right`).toBeLessThanOrEqual(row.panelRight);
        expect.soft(row.inputWidth, `${width}/${mode} usable control`).toBeGreaterThanOrEqual(width <= 600 ? 180 : 80);
        expect.soft(row.panelScroll, `${width}/${mode} internal overflow`).toBeLessThanOrEqual(row.panelClient + 1);
        expect.soft(row.associated, `${width}/${mode} native label association`).toBe(true);
        expect.soft(row.valueText).not.toBe('');
      }
    }
  }
});

test('buoyancy native range sequences and liquid buttons retain focus and update existing physics displays', async ({page}) => {
  await page.setViewportSize({width: 320, height: 1000});
  await page.goto(topic('buoyancy'));
  for (const [mode, id, valueId, text, name] of [
    ['cause', 'depthSlider', 'depthVal', '21 cm', '物体深度 h'],
    ['cause', 'sizeSlider', 'sizeVal', '31 cm', '物体边长 a'],
    ['archimedes', 'volumeSlider', 'volumeVal', '51 cm³', '物体体积 V'],
    ['archimedes', 'submergedSlider', 'submergedVal', '1%', '浸入比例'],
    ['condition', 'densitySlider', 'densityVal', '0.4 g/cm³', '物体密度 ρ'],
    ['experiment', 'expDensitySlider', 'expDensityVal', '0.4 g/cm³', '物体密度'],
  ]) {
    await page.locator(`[data-mode="${mode}"]`).click();
    const range = page.locator('#' + id);
    await range.focus(); await page.keyboard.press('Home');
    await expect(range).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(range).toBeFocused();
    await expect(page.locator('#' + valueId)).toHaveText(text);
    await expect(range).toHaveAccessibleName(name);
  }
  await page.locator('[data-mode="archimedes"]').click();
  await page.locator('#volumeSlider').focus(); await page.keyboard.press('End');
  await expect(page.locator('#volumeSlider')).toBeFocused();
  await page.locator('#submergedSlider').focus(); await page.keyboard.press('End');
  await expect(page.locator('#submergedSlider')).toBeFocused();
  const liquids = page.locator('#panel .liquid-selector');
  const water = liquids.getByRole('button', {name: '水 (1)', exact: true});
  await water.focus(); await page.keyboard.press('Enter');
  await expect(water).toBeFocused(); await expect(water).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#panel .result-box')).toContainText('300 cm³');
  await expect(page.locator('#panel .result-box')).toContainText('3.00 N');
  const brine = liquids.getByRole('button', {name: '盐水 (1.1)', exact: true});
  await brine.focus(); await page.keyboard.press('Space');
  await expect(brine).toBeFocused(); await expect(brine).toHaveAttribute('aria-pressed', 'true');
  await expect(water).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#panel .result-box')).toContainText('3.30 N');
  await water.focus(); await page.keyboard.press('Enter');
  await page.locator('[data-mode="experiment"]').click();
  const range = page.locator('#expDensitySlider');
  await range.focus(); await page.keyboard.press('Home'); await expect(range).toBeFocused();
  for (let i = 0; i < 7; i++) { await page.keyboard.press('ArrowRight'); await expect(range).toBeFocused(); }
  await expect(page.locator('#expDensityVal')).toHaveText('1.0 g/cm³');
  const choices = page.locator('#panel .liquid-selector');
  const waterChoice = choices.getByRole('button', {name: '水', exact: true});
  await waterChoice.focus(); await page.keyboard.press('Tab');
  const alcohol = choices.getByRole('button', {name: '酒精', exact: true});
  await expect(alcohol).toBeFocused(); await page.keyboard.press('Space');
  await expect(alcohol).toBeFocused(); await expect(alcohol).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#panel .result-box b').nth(2)).toHaveText('下沉');
  await page.keyboard.press('Tab');
  const brineChoice = choices.getByRole('button', {name: '盐水', exact: true});
  await expect(brineChoice).toBeFocused(); await page.keyboard.press('Enter');
  await expect(brineChoice).toBeFocused();
  await expect(page.locator('#panel .result-box b').nth(2)).toHaveText('漂浮');
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Shift+Tab');
  await expect(waterChoice).toBeFocused(); await page.keyboard.press('Enter');
  await expect(waterChoice).toBeFocused();
  await expect(page.locator('#panel .result-box b').nth(2)).toHaveText('悬浮');
  await expect(choices.getByRole('button', {pressed: true})).toHaveCount(1);
  expect(await page.evaluate(() => localStorage.getItem('kv-physics-middle-progress'))).toBeNull();
});
