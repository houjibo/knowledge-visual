const {test, expect} = require('@playwright/test');

const url = '/chemistry/uni/09-spectroscopy.html';

test('spectroscopy sections, modes and samples expose native keyboard button state', async ({page}) => {
  await page.goto(url);

  const sections = page.getByRole('group', {name: '波谱分析模式'});
  const nmr = sections.getByRole('button', {name: '核磁共振 NMR', exact: true});
  await nmr.focus();
  await page.keyboard.press('Enter');
  await expect(nmr).toBeFocused();
  await expect(nmr).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#sec-nmr')).toHaveClass(/active/);

  const modes = page.getByRole('group', {name: '核磁共振模式'});
  const coupling = modes.getByRole('button', {name: '耦合裂分', exact: true});
  await coupling.focus();
  await page.keyboard.press('Space');
  await expect(coupling).toBeFocused();
  await expect(coupling).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#nmrCouplingInfo')).toBeVisible();

  const samples = page.getByRole('group', {name: 'NMR 分子选择'});
  const acetone = samples.getByRole('button', {name: '丙酮', exact: true});
  await acetone.focus();
  await page.keyboard.press('Enter');
  await expect(acetone).toBeFocused();
  await expect(acetone).toHaveAttribute('aria-pressed', 'true');
  await expect(samples.getByRole('button', {name: '乙醇', exact: true}))
    .toHaveAttribute('aria-pressed', 'false');

  for (const item of [
    {section: 'ir', tab: '红外光谱 IR', name: '红外光谱模式'},
    {section: 'nmr', tab: '核磁共振 NMR', name: '核磁共振模式'},
    {section: 'ms', tab: '质谱 MS', name: '质谱模式'}
  ]) {
    await sections.getByRole('button', {name: item.tab, exact: true}).click();
    const group = page.getByRole('group', {name: item.name});
    const buttons = group.getByRole('button');
    expect(await buttons.count()).toBe(3);
    expect(await group.locator('button[aria-pressed="true"]').count()).toBe(1);
    for (let index = 0; index < await buttons.count(); index++) {
      await expect(buttons.nth(index)).toHaveAttribute('aria-pressed', /^(true|false)$/);
    }
  }

  const msTab = sections.getByRole('button', {name: '质谱 MS', exact: true});
  await msTab.focus();
  await page.keyboard.press('Space');
  await expect(msTab).toBeFocused();
  await expect(msTab).toHaveAttribute('aria-pressed', 'true');
  const msMode = page.getByRole('group', {name: '质谱模式'}).getByRole('button', {name: '同位素峰'});
  await msMode.click();
  await expect(msMode).toHaveAttribute('aria-pressed', 'true');
  const chlorine = page.getByRole('group', {name: 'MS 分子选择'}).getByRole('button', {name: '氯苯'});
  await chlorine.click();
  await expect(chlorine).toHaveAttribute('aria-pressed', 'true');
});

test('six spectroscopy sliders have associated names and unit-bearing values', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);

  const cases = [
    {section: 'ir', mode: 'vibration', name: /力常数 k/, id: 'forceConst', initial: '8', next: '9', visible: '9 N/cm', spoken: '力常数 k = 9 N/cm'},
    {section: 'ir', mode: 'vibration', name: /原子质量/, id: 'atomMass', initial: '12', next: '13', visible: '13 amu', spoken: '原子质量 = 13 amu'},
    {section: 'nmr', mode: 'spin', name: /磁场强度 B₀/, id: 'fieldStrength', initial: '5', next: '6', visible: '6 T', spoken: '磁场强度 B₀ = 6 T'},
    {section: 'nmr', mode: 'coupling', name: /相邻质子数 n/, id: 'neighborN', initial: '2', next: '3', visible: '3 个', spoken: '相邻等价质子数 = 3 个'},
    {section: 'ms', mode: 'isotope', name: /Cl 原子数/, id: 'clCount', initial: '1', next: '2', visible: '2 个', spoken: '氯原子数 = 2 个'},
    {section: 'ms', mode: 'isotope', name: /Br 原子数/, id: 'brCount', initial: '0', next: '1', visible: '1 个', spoken: '溴原子数 = 1 个'}
  ];

  for (const item of cases) {
    await page.locator(`.tab[data-section="${item.section}"]`).click();
    await page.locator(`[data-${item.section === 'ir' ? 'ir' : item.section === 'nmr' ? 'nmr' : 'ms'}mode="${item.mode}"]`).click();
    const slider = page.getByRole('slider', {name: item.name});
    await expect(slider).toHaveValue(item.initial);
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(slider).toBeFocused();
    await expect(slider).toHaveValue(item.next);
    await expect(slider).toHaveAttribute('aria-valuetext', item.spoken);
    await expect(page.locator(`#${item.id}Val`)).toHaveText(item.visible);
  }
  expect(errors).toEqual([]);
});

test('spectroscopy controls fit 320px without horizontal overflow', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto(url);

  const modes = {ir: ['vibration', 'identify'], nmr: ['spin', 'coupling'], ms: ['fragment', 'isotope']};
  const modeAttributes = {ir: 'irmode', nmr: 'nmrmode', ms: 'msmode'};

  for (const section of ['ir', 'nmr', 'ms', 'practice']) {
    await page.locator(`.tab[data-section="${section}"]`).click();
    const sectionPanel = page.locator(`#sec-${section}`);
    for (const mode of modes[section] || []) {
      await sectionPanel.locator(`[data-${modeAttributes[section]}="${mode}"]`).click();
      const controls = sectionPanel.locator('button:visible, input[type="range"]:visible');
      for (let index = 0; index < await controls.count(); index++) {
        const control = controls.nth(index);
        await expect(control).toBeVisible();
        const bounds = await control.evaluate(element => {
          const rect = element.getBoundingClientRect();
          return {left: rect.left, right: rect.right, width: rect.width, height: rect.height};
        });
        expect(bounds.width).toBeGreaterThan(0);
        expect(bounds.left).toBeGreaterThanOrEqual(0);
        expect(bounds.right).toBeLessThanOrEqual(320);
        if (await control.evaluate(element => element.tagName === 'BUTTON'
          && element.matches('.tab, .mode-btn, .mol-btn'))) {
          expect(bounds.height).toBeGreaterThanOrEqual(44);
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
    }
    if (section === 'practice') {
      const controls = sectionPanel.locator('button:visible, input[type="range"]:visible');
      for (let index = 0; index < await controls.count(); index++) {
        const bounds = await controls.nth(index).evaluate(element => {
          const rect = element.getBoundingClientRect();
          return {left: rect.left, right: rect.right, width: rect.width};
        });
        expect(bounds.width).toBeGreaterThan(0);
        expect(bounds.left).toBeGreaterThanOrEqual(0);
        expect(bounds.right).toBeLessThanOrEqual(320);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
  }
});

test('four spectrum canvases have descriptions that follow spectra and controls', async ({page}) => {
  await page.goto(url);
  const ir = page.getByRole('img', {name: '红外光谱图'});
  await expect(ir).toHaveAttribute('aria-describedby', 'irCanvasDescription');
  const irDescription = page.locator('#irCanvasDescription');
  await expect(irDescription).toContainText('乙醇');
  await expect(irDescription).toContainText('O-H 伸缩');

  await page.getByRole('group', {name: 'IR 分子选择'}).getByRole('button', {name: '丙酮'}).click();
  await expect(irDescription).toContainText('C=O 伸缩');
  await page.getByRole('group', {name: '红外光谱模式'}).getByRole('button', {name: '振动模式'}).click();
  const force = page.getByRole('slider', {name: /力常数 k/});
  await force.focus();
  await page.keyboard.press('ArrowRight');
  await expect(irDescription).toContainText('力常数 k = 9 N/cm');
  await page.getByRole('group', {name: '红外光谱模式'}).getByRole('button', {name: '官能团识别'}).click();
  await expect(irDescription).toContainText('点击谱图上的吸收峰进行识别');
  const irBounds = await page.locator('#irCanvas').evaluate(canvas => {
    const rect = canvas.getBoundingClientRect();
    const peakRatio = (60 + ((4000 - 1715) / 3500) * (700 - 60 - 30)) / 700;
    return {x: rect.x + rect.width * peakRatio, y: rect.y + rect.height / 2};
  });
  await page.mouse.click(irBounds.x, irBounds.y);
  await expect(irDescription).toContainText(/波数 17\d{2} cm⁻¹/);
  await expect(irDescription).toContainText('C=O 伸缩');

  await page.getByRole('group', {name: '波谱分析模式'}).getByRole('button', {name: '核磁共振 NMR'}).click();
  const nmr = page.getByRole('img', {name: '核磁共振谱图'});
  await expect(nmr).toHaveAttribute('aria-describedby', 'nmrCanvasDescription');
  const nmrDescription = page.locator('#nmrCanvasDescription');
  await expect(nmrDescription).toContainText('乙醇');
  await page.getByRole('group', {name: '核磁共振模式'}).getByRole('button', {name: '自旋状态'}).click();
  await expect(nmrDescription).toContainText('B₀ = 5 T');
  await page.getByRole('group', {name: '核磁共振模式'}).getByRole('button', {name: '耦合裂分'}).click();
  await expect(nmrDescription).toContainText('裂分数 = 3');
  const neighbors = page.getByRole('slider', {name: /相邻质子数 n/});
  await neighbors.focus();
  await page.keyboard.press('ArrowRight');
  await expect(nmrDescription).toContainText('裂分数 = 4');

  await page.getByRole('group', {name: '波谱分析模式'}).getByRole('button', {name: '质谱 MS'}).click();
  const ms = page.getByRole('img', {name: '质谱图'});
  await expect(ms).toHaveAttribute('aria-describedby', 'msCanvasDescription');
  const msDescription = page.locator('#msCanvasDescription');
  await expect(msDescription).toContainText('乙醇');
  await page.getByRole('group', {name: '质谱模式'}).getByRole('button', {name: '同位素峰'}).click();
  await expect(msDescription).toContainText('氯原子数 1');
  await page.getByRole('slider', {name: /Cl 原子数/}).focus();
  await page.keyboard.press('ArrowRight');
  await expect(msDescription).toContainText('氯原子数 2');

  await page.getByRole('group', {name: '波谱分析模式'}).getByRole('button', {name: '结构鉴定练习'}).click();
  await expect(page.getByRole('img', {name: '综合光谱线索图'})).toHaveAttribute('aria-describedby', 'practiceCanvasDescription');
  await expect(page.locator('#practiceCanvasDescription')).toContainText('未知物 A');
  await expect(page.locator('#practiceCanvasDescription')).toContainText('题目和选项位于右侧练习面板');
});
