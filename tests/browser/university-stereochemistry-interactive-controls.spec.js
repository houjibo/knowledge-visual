const {test, expect} = require('@playwright/test');

const url = '/chemistry/uni/stereochemistry.html';

test('stereochemistry topics expose native keyboard buttons and active state', async ({page}) => {
  await page.goto(url);
  const topics = page.getByRole('group', {name: '立体化学主题'});
  const rs = topics.getByRole('button', {name: 'R/S 标记', exact: true});
  await rs.focus();
  await page.keyboard.press('Enter');
  await expect(rs).toBeFocused();
  await expect(rs).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#rs')).toHaveClass(/active/);
  expect(await topics.locator('button[aria-pressed="true"]').count()).toBe(1);
});

test('molecule, configuration and isomer groups expose their selected state', async ({page}) => {
  await page.goto(url);
  const molecules = page.getByRole('group', {name: '手性分子选择'});
  const alanine = molecules.getByRole('button', {name: '丙氨酸', exact: true});
  await alanine.focus();
  await page.keyboard.press('Space');
  await expect(alanine).toBeFocused();
  await expect(alanine).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#molName')).toHaveText('丙氨酸');
  expect(await molecules.locator('button[aria-pressed="true"]').count()).toBe(1);

  const topics = page.getByRole('group', {name: '立体化学主题'});
  await topics.getByRole('button', {name: 'R/S 标记'}).click();
  const configurations = page.getByRole('group', {name: 'R/S 构型选择'});
  const s = configurations.getByRole('button', {name: 'S 构型', exact: true});
  await s.focus();
  await page.keyboard.press('Enter');
  await expect(s).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#rsFormula')).toContainText('逆时针 = S');
  expect(await configurations.locator('button[aria-pressed="true"]').count()).toBe(1);

  await topics.getByRole('button', {name: '异构体类型'}).click();
  const relations = page.getByRole('group', {name: '异构体关系选择'});
  const diastereo = relations.getByRole('button', {name: '非对映异构', exact: true});
  await diastereo.focus();
  await page.keyboard.press('Space');
  await expect(diastereo).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#isoType')).toHaveText('非对映异构体');
  expect(await relations.locator('button[aria-pressed="true"]').count()).toBe(1);
});

test('three stereochemistry sliders have labels and synchronized spoken values', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  const sliders = [
    {section: 'chiral', id: 'chiralAngle', label: /分子旋转角度/, next: '31', spoken: '分子旋转角度 = 31 度', visible: '31°'},
    {section: 'rs', id: 'rsAngle', label: /观察角度/, next: '1', spoken: 'R/S 观察角度 = 1 度', visible: '1°'},
    {section: 'isomer', id: 'isoProgress', label: /翻转进度/, next: '1', spoken: '构型翻转进度 = 1%', visible: '1%'}
  ];
  for (const item of sliders) {
    if (item.section !== 'chiral') {
      await page.getByRole('group', {name: '立体化学主题'})
        .getByRole('button', {name: item.section === 'rs' ? 'R/S 标记' : '异构体类型'}).click();
    }
    const slider = page.getByRole('slider', {name: item.label});
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(slider).toBeFocused();
    await expect(slider).toHaveValue(item.next);
    await expect(slider).toHaveAttribute('aria-valuetext', item.spoken);
    await expect(page.locator(`#${item.id}Val`)).toHaveText(item.visible);
  }
  expect(errors).toEqual([]);
});

test('stereochemistry canvas description follows the selected molecule, configuration and isomer relation', async ({page}) => {
  await page.goto(url);
  const canvas = page.getByRole('img', {name: '立体化学分子结构图'});
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute('aria-describedby', 'stereochemistryCanvasDescription');
  const description = page.locator('#stereochemistryCanvasDescription');
  await expect(description).toContainText('乳酸');
  const firstDescription = await description.textContent();

  await page.getByRole('group', {name: '手性分子选择'}).getByRole('button', {name: '丙氨酸'}).click();
  await expect(description).toContainText('丙氨酸');
  await expect(description).not.toHaveText(firstDescription);
  const chiralAngle = page.getByRole('slider', {name: /分子旋转角度/});
  await chiralAngle.focus();
  await page.keyboard.press('ArrowRight');
  await expect(description).toContainText('31°');

  const topics = page.getByRole('group', {name: '立体化学主题'});
  await topics.getByRole('button', {name: 'R/S 标记'}).click();
  await page.getByRole('group', {name: 'R/S 构型选择'}).getByRole('button', {name: 'S 构型'}).click();
  await expect(description).toContainText('S 构型');
  const rsAngle = page.getByRole('slider', {name: /观察角度/});
  await rsAngle.focus();
  await page.keyboard.press('ArrowRight');
  await expect(description).toContainText('1°');

  await topics.getByRole('button', {name: '异构体类型'}).click();
  const relations = page.getByRole('group', {name: '异构体关系选择'});
  await relations.getByRole('button', {name: '非对映异构'}).click();
  await expect(description).toContainText('非对映异构体');
  const progress = page.getByRole('slider', {name: /翻转进度/});
  await progress.focus();
  await page.keyboard.press('ArrowRight');
  await expect(description).toContainText('1%');
  await relations.getByRole('button', {name: '构象异构'}).click();
  await expect(description).toContainText('纽曼投影');
  await page.getByRole('group', {name: '立体化学主题'}).getByRole('button', {name: '测试'}).click();
  await expect(description).toContainText('结构画布留空');
  await expect(description).toContainText('右侧面板');
});

test('task prompts lead each experiment and concept explanations open on request', async ({page}) => {
  await page.goto(url);
  await expect(page.getByText(/旋转分子、切换样品，比较手性与旋光/)).toBeVisible();
  const chiralDetails = page.locator('#chiralDetails');
  await expect(chiralDetails).not.toHaveAttribute('open', '');
  await chiralDetails.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText(/连接 4 个不同基团/)).toBeVisible();

  const topics = page.getByRole('group', {name: '立体化学主题'});
  await topics.getByRole('button', {name: 'R/S 标记'}).click();
  await expect(page.getByText(/选择 R 或 S，再旋转视角/)).toBeVisible();
  const rsDetails = page.locator('#rsDetails');
  await expect(rsDetails).not.toHaveAttribute('open', '');
  await rsDetails.locator('summary').click();
  await expect(page.getByText(/优先级最高/)).toBeVisible();

  await topics.getByRole('button', {name: '异构体类型'}).click();
  await expect(page.getByText(/选关系并拖动翻转/)).toBeVisible();
  const isomerDetails = page.locator('#isomerDetails');
  await expect(isomerDetails).not.toHaveAttribute('open', '');
  await isomerDetails.locator('summary').click();
  await expect(page.getByText(/物理性质相同（除旋光）/)).toBeVisible();
});

test('quiz answers use keyboard buttons and announce feedback', async ({page}) => {
  await page.goto(url);
  const topics = page.getByRole('group', {name: '立体化学主题'});
  await topics.getByRole('button', {name: '测试'}).click();
  const options = page.getByRole('group', {name: /下列哪种分子具有手性/});
  const answer = options.getByRole('button', {name: 'CHBrClF', exact: true});
  await answer.focus();
  await page.keyboard.press('Space');
  await expect(answer).toBeFocused();
  await expect(answer).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status')).toContainText('中心碳连接 4 个不同基团');
});

test('visible stereochemistry controls fit 320px without horizontal overflow', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto(url);
  const topics = page.getByRole('group', {name: '立体化学主题'});
  for (const item of [
    {name: '手性中心', section: 'chiral'},
    {name: 'R/S 标记', section: 'rs'},
    {name: '异构体类型', section: 'isomer'},
    {name: '测试', section: 'quiz'}
  ]) {
    await topics.getByRole('button', {name: item.name}).click();
    await expect(topics.getByRole('button', {name: item.name})).toHaveAttribute('aria-pressed', 'true');
    expect(await topics.locator('button[aria-pressed="true"]').count()).toBe(1);
    const topControls = topics.locator('button:visible');
    for (let index = 0; index < await topControls.count(); index++) {
      const control = topControls.nth(index);
      const bounds = await control.evaluate(element => {
        const rect = element.getBoundingClientRect();
        return {left: rect.left, right: rect.right, width: rect.width, height: rect.height};
      });
      expect(bounds.width).toBeGreaterThan(0);
      expect(bounds.left).toBeGreaterThanOrEqual(0);
      expect(bounds.right).toBeLessThanOrEqual(320);
      expect(bounds.height).toBeGreaterThanOrEqual(44);
    }
    const controls = page.locator(`#${item.section}`).locator('button:visible, input[type="range"]:visible');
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
