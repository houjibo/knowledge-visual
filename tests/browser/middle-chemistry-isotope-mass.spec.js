const {test, expect} = require('@playwright/test');

const lesson = 'chemistry/middle/04-atom-element.html';
test.beforeEach(async ({page}, testInfo) => {
  if (testInfo.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  const published = process.env.KV_PUBLISHED_BASE_URL;
  await page.goto(published ? new URL(lesson, published.replace(/\/?$/, '/')).href : '/' + lesson);
});

test('同一元素的两种氯原子保留表值，质量数随中子数改变', async ({page}) => {
  const carbon = page.getByRole('button', {name: '碳 C', exact: true});
  await carbon.press('Enter');
  await expect(carbon).toBeFocused();
  const result = page.locator('#modelReading');
  await expect(result).toContainText('碳-12');
  await expect(result).toContainText('6 + 6 = 12');
  await expect(result).toContainText('12.011');
  await page.getByRole('button', {name: '氯 Cl', exact: true}).press('Space');
  await expect(result).toContainText('氯-35');
  await expect(result).toContainText('17 + 18 = 35');
  await expect(result).toContainText('35.45');
  const first = page.getByRole('radio', {name: '氯-35', exact: true});
  const second = page.getByRole('radio', {name: '氯-37', exact: true});
  await first.press('ArrowRight');
  await expect(second).toBeFocused();
  await expect(second).toBeChecked();
  await expect(result).toContainText('氯-37');
  await expect(result).toContainText('17 + 20 = 37');
  await expect(result).toContainText('电子数 17');
  await expect(result).toContainText('35.45');
  await page.getByLabel('一个氯原子的质量数').check();
  await expect(page.getByRole('status')).toContainText('35 或 37');
  await page.getByLabel('一个氯原子的中子数').check();
  await expect(page.getByRole('status')).toContainText('18 或 20');
  await page.getByLabel('按同位素所占比例加权的相对质量').check();
  await expect(page.getByRole('status')).toContainText('所占比例');
  expect(await page.evaluate(() => PageProgress.isDone('04-atom-element'))).toBe(false);
  await second.press('ArrowLeft');
  await expect(first).toBeFocused();
  await expect(result).toContainText('17 + 18 = 35');
  await expect(page.getByLabel('按同位素所占比例加权的相对质量')).toBeChecked();
});

test('周期表的氦与氖同族，点选与键盘读取同一份核素和元素数据', async ({page}) => {
  await page.getByRole('button', {name: /周期表探索/}).press('Enter');
  await expect(page.locator('.legend')).toBeHidden();
  const picker = page.getByLabel('选择周期表元素');
  const detail = page.locator('.element-detail');
  await picker.selectOption('Cl');
  await expect(detail).toContainText('氯-35');
  await expect(detail).toContainText('中子数 18');
  await expect(detail).toContainText('35.45');
  const canvas = page.locator('#cv');
  const box = await canvas.boundingBox();
  await canvas.click({position: {x: 527.5 * box.width / 600, y: 87.5 * box.height / 500}});
  await expect(picker).toHaveValue('He');
  await expect(detail).toContainText('氦-4');
  await expect(detail).toContainText('第18族');
  await expect(detail).toContainText('4.0026');
  await picker.selectOption('Ne');
  await expect(detail).toContainText('第18族');
  await canvas.click({position: {x: 167.5 * box.width / 600, y: 87.5 * box.height / 500}});
  await expect(picker).toHaveValue('Ne');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
});

test('前二十个元素分别显示核素整数与简表近似值，原有练习仍可记录进度', async ({page}) => {
  const rows = [
    ['H',1,'1.0080'], ['He',4,'4.0026'], ['Li',7,'6.94'], ['Be',9,'9.0122'],
    ['B',11,'10.81'], ['C',12,'12.011'], ['N',14,'14.007'], ['O',16,'15.999'],
    ['F',19,'18.998'], ['Ne',20,'20.180'], ['Na',23,'22.990'], ['Mg',24,'24.305'],
    ['Al',27,'26.982'], ['Si',28,'28.085'], ['P',31,'30.974'], ['S',32,'32.06'],
    ['Cl',35,'35.45'], ['Ar',40,'39.95'], ['K',39,'39.098'], ['Ca',40,'40.078'],
  ];
  for (const [i, [symbol, massNumber, tableWeight]] of rows.entries()) {
    await page.locator('.atom-selector').getByRole('button', {name: new RegExp(' ' + symbol + '$')}).click();
    await expect(page.locator('#modelReading')).toContainText((i + 1) + ' + ' + (massNumber - i - 1) + ' = ' + massNumber);
    await expect(page.locator('#modelWeight')).toHaveText(tableWeight);
  }
  await page.getByRole('button', {name: /互动练习/}).click();
  for (const question of (await page.locator('.quiz').all()).slice(0, 3)) {
    await question.locator('[data-correct="true"]').click();
  }
  await page.reload();
  expect(await page.evaluate(() => PageProgress.isDone('04-atom-element'))).toBe(true);
});
