const {test, expect} = require('@playwright/test');

const url = '/chemistry/uni/06-acid-base.html';

test('acid-base themes, theory modes and quiz answers expose keyboard button state', async ({page}) => {
  await page.goto(url);
  const themes = page.getByRole('group', {name: '酸碱平衡主题'});
  const buffer = themes.getByRole('button', {name: '缓冲溶液', exact: true});
  await buffer.focus();
  await page.keyboard.press('Enter');
  await expect(buffer).toBeFocused();
  await expect(buffer).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#buffer')).toHaveClass(/active/);
  await expect(page.locator('#bufferPanel')).toHaveClass(/active/);

  const theory = themes.getByRole('button', {name: '酸碱理论', exact: true});
  await theory.click();
  const theoryModes = page.getByRole('group', {name: '酸碱理论模式'});
  const lewis = theoryModes.getByRole('button', {name: '路易斯', exact: true});
  await lewis.focus();
  await page.keyboard.press('Space');
  await expect(lewis).toBeFocused();
  await expect(lewis).toHaveAttribute('aria-pressed', 'true');
  expect(await theoryModes.locator('button[aria-pressed="true"]').count()).toBe(1);

  const quiz = themes.getByRole('button', {name: '练习测试', exact: true});
  await quiz.click();
  const answer = page.getByRole('group', {name: /1\. 根据布朗斯特-劳里理论/})
    .getByRole('button', {name: 'HCl', exact: true});
  await answer.focus();
  await page.keyboard.press('Space');
  await expect(answer).toBeFocused();
  await expect(answer).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#quizFeedback')).toContainText('NH₃');
});

test('acid-base canvases expose concise descriptions that follow the experiment state', async ({page}) => {
  await page.goto(url);
  const themes = page.getByRole('group', {name: '酸碱平衡主题'});
  const theoryCanvas = page.getByRole('img', {name: '酸碱理论图'});
  await expect(theoryCanvas).toBeVisible();
  await expect(theoryCanvas).toHaveAttribute('aria-describedby', 'theoryCanvasDescription');
  await expect(page.locator('#theoryCanvasDescription')).toContainText('阿伦尼乌斯理论');
  await expect(page.locator('#theoryCanvasDescription')).toContainText('pH = 7.0');

  await page.getByRole('group', {name: '酸碱理论模式'}).getByRole('button', {name: '布朗斯特-劳里'}).click();
  await expect(page.locator('#theoryCanvasDescription')).toContainText('布朗斯特-劳里理论');
  const phSlider = page.getByRole('slider', {name: /pH 值/});
  await phSlider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#theoryCanvasDescription')).toContainText('pH = 7.1');

  await themes.getByRole('button', {name: '缓冲溶液'}).click();
  const bufferCanvas = page.getByRole('img', {name: '缓冲溶液 pH 变化图'});
  await expect(bufferCanvas).toBeVisible();
  await expect(bufferCanvas).toHaveAttribute('aria-describedby', 'bufferCanvasDescription');
  await expect(page.locator('#bufferCanvasDescription')).toContainText('当前 pH');
  const initialBufferDescription = await page.locator('#bufferCanvasDescription').textContent();
  const acidSlider = page.getByRole('slider', {name: /弱酸浓度/});
  await acidSlider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#bufferCanvasDescription')).toContainText('加入少量酸后');
  await expect(page.locator('#bufferCanvasDescription')).not.toHaveText(initialBufferDescription);

  await themes.getByRole('button', {name: '沉淀溶解'}).click();
  const precipCanvas = page.getByRole('img', {name: '沉淀溶解平衡图'});
  await expect(precipCanvas).toBeVisible();
  await expect(precipCanvas).toHaveAttribute('aria-describedby', 'precipCanvasDescription');
  await expect(page.locator('#precipCanvasDescription')).toContainText('离子积 Q');
  const initialPrecipDescription = await page.locator('#precipCanvasDescription').textContent();
  const silverSlider = page.getByRole('slider', {name: /银离子浓度/});
  await silverSlider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#precipCanvasDescription')).toContainText(' mol/L');
  await expect(page.locator('#precipCanvasDescription')).not.toHaveText(initialPrecipDescription);
});

test('six acid-base sliders have associated names and synchronized values', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  const cases = [
    {section: 'theory', id: 'phSlider', valueId: 'phValue', label: /pH 值/, next: '7.1', spoken: 'pH = 7.1', visible: '7.1'},
    {section: 'buffer', id: 'acidConc', valueId: 'acidConcVal', label: /弱酸浓度/, next: '0.11', spoken: '弱酸浓度 = 0.11 mol/L', visible: '0.11 M'},
    {section: 'buffer', id: 'baseConc', valueId: 'baseConcVal', label: /共轭碱浓度/, next: '0.11', spoken: '共轭碱浓度 = 0.11 mol/L', visible: '0.11 M'},
    {section: 'buffer', id: 'pkaSlider', valueId: 'pkaVal', label: /pKₐ/, next: '4.9', spoken: 'pKₐ = 4.90', visible: '4.90'},
    {section: 'precipitation', id: 'agConc', valueId: 'agConcVal', label: /银离子浓度/, next: '1.01', spoken: '银离子浓度 = 8.91e-6 mol/L', visible: '8.91e-6 mol/L'},
    {section: 'precipitation', id: 'clConc', valueId: 'clConcVal', label: /氯离子浓度/, next: '1.01', spoken: '氯离子浓度 = 8.91e-6 mol/L', visible: '8.91e-6 mol/L'}
  ];
  for (const item of cases) {
    await page.getByRole('group', {name: '酸碱平衡主题'})
      .getByRole('button', {name: item.section === 'theory' ? '酸碱理论' : item.section === 'buffer' ? '缓冲溶液' : '沉淀溶解'}).click();
    const slider = page.getByRole('slider', {name: item.label});
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(slider).toBeFocused();
    await expect(slider).toHaveValue(item.next);
    await expect(slider).toHaveAttribute('aria-valuetext', item.spoken);
    await expect(page.locator(`#${item.valueId}`)).toHaveText(item.visible);
    if (item.id === 'phSlider') {
      const marker = await page.locator('#phMarker').evaluate(element => parseFloat(element.style.left));
      expect(marker).toBeCloseTo((parseFloat(item.next) / 14) * 100, 3);
    }
    if (item.id === 'pkaSlider') {
      await expect(page.locator('#initialPH')).toHaveText('4.90');
    }
  }
  expect(errors).toEqual([]);
});

test('acid-base explanations stay available on request and pH experiment starts before theory', async ({page}) => {
  await page.goto(url);
  await expect(page.getByText('把 pH 调到 3 或 11，观察粒子变化。', {exact: true})).toBeVisible();
  await expect(page.locator('#phSlider')).toBeVisible();
  const theoryDetails = page.locator('#theoryDetails');
  await expect(theoryDetails).toBeAttached();
  await expect(theoryDetails).not.toHaveAttribute('open', '');
  await expect(page.getByText(/阿伦尼乌斯理论 \(1887\)/)).toBeHidden();
  await theoryDetails.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText(/阿伦尼乌斯理论 \(1887\)/)).toBeVisible();

  await page.getByRole('group', {name: '酸碱平衡主题'}).getByRole('button', {name: '缓冲溶液'}).click();
  await expect(page.locator('#bufferDetails')).not.toHaveAttribute('open', '');
  await page.locator('#bufferDetails summary').click();
  await expect(page.getByText(/Henderson-Hasselbalch 方程/)).toBeVisible();
  await page.getByRole('group', {name: '酸碱平衡主题'}).getByRole('button', {name: '沉淀溶解'}).click();
  await expect(page.locator('#precipitationDetails')).not.toHaveAttribute('open', '');
  await page.locator('#precipitationDetails summary').click();
  await expect(page.getByText(/Ksp = \[Ag⁺\]\[Cl⁻\]/)).toBeVisible();
});

test('acid-base visible controls fit 320px without horizontal overflow', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto(url);
  const themes = page.getByRole('group', {name: '酸碱平衡主题'});
  for (const item of [
    {section: 'theory', name: '酸碱理论'},
    {section: 'buffer', name: '缓冲溶液'},
    {section: 'precipitation', name: '沉淀溶解'},
    {section: 'quiz', name: '练习测试'}
  ]) {
    await themes.getByRole('button', {name: item.name}).click();
    const active = page.locator(`#${item.section}`);
    const controls = active.locator('button:visible, input[type="range"]:visible');
    for (let index = 0; index < await controls.count(); index++) {
      const control = controls.nth(index);
      const bounds = await control.evaluate(element => {
        const rect = element.getBoundingClientRect();
        return {left: rect.left, right: rect.right, width: rect.width, height: rect.height};
      });
      expect(bounds.width).toBeGreaterThan(0);
      expect(bounds.left).toBeGreaterThanOrEqual(0);
      expect(bounds.right).toBeLessThanOrEqual(320);
      if (await control.evaluate(element => element.matches('button'))) {
        expect(bounds.height).toBeGreaterThanOrEqual(44);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
  }
});
