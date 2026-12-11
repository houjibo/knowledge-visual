const {test, expect} = require('@playwright/test');

const lesson = 'chemistry/middle/05-formula.html';
test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  const published = process.env.KV_PUBLISHED_BASE_URL;
  await page.goto(published ? new URL(lesson, published.replace(/\/?$/, '/')).href : '/' + lesson);
});

async function enterElements(page, symbols) {
  for (const symbol of symbols) {
    await page.locator('#elementGrid').getByRole('button', {name: new RegExp(' ' + symbol + '$')}).press('Space');
  }
}
async function check(page) {
  await page.getByRole('button', {name: '检查化学式', exact: true}).press('Enter');
  return page.locator('#formulaFeedback');
}

test('氯化钠的二比二满足电中性，书写时回到一比一', async ({page}) => {
  await expect(page.getByLabel('对照物质')).toHaveValue('NaCl');
  await enterElements(page, ['Na','Na','Cl','Cl']);
  await expect(page.locator('#formulaDisplay')).toHaveText('Na2Cl2');
  await expect(page.locator('#statPosVal')).toHaveText('+2');
  await expect(page.locator('#statNegVal')).toHaveText('-2');
  await expect(page.locator('#statBalance')).toHaveText('0');
  const lines = page.getByRole('list', {name: '元素个数与化合价计算'}).getByRole('listitem');
  await expect(lines).toHaveCount(2);
  await expect(lines.nth(0)).toContainText('2 × (+1) = +2');
  await expect(lines.nth(1)).toContainText('2 × (-1) = -2');
  const feedback = await check(page);
  await expect(feedback).toContainText('最简');
  await expect(feedback).toContainText('1∶1');
  await expect(feedback).toContainText('2NaCl');
  await page.getByLabel('减少一个').check();
  await enterElements(page, ['Na']);
  await expect(feedback).toBeEmpty();
  await expect(page.locator('#statBalance')).toHaveText('-1');
  await enterElements(page, ['Cl']);
  await expect(page.locator('#formulaDisplay')).toHaveText('NaCl');
  await expect(await check(page)).toContainText('写法正确');
  await page.getByRole('button', {name:'清空', exact:true}).click();
  await expect(feedback).toBeEmpty();
  await expect(await check(page)).toContainText('先选择元素');
  await page.getByLabel('增加一个').check();
  await enterElements(page, ['Cl','Na']);
  await expect(await check(page)).toContainText('先写 Na');
  expect(await page.evaluate(() => PageProgress.isDone('05-formula'))).toBe(false);
});

test('过氧化氢保留每个分子中的两个氢和两个氧，换到水时重算示例价', async ({page}) => {
  const target = page.getByLabel('对照物质');
  await target.selectOption('H2O2');
  await enterElements(page, ['H','O']);
  await expect(page.locator('#statBalance')).toHaveText('0');
  await expect(await check(page)).toContainText('H₂O₂');
  await enterElements(page, ['H','O']);
  await expect(page.locator('#formulaDisplay')).toHaveText('H2O2');
  await expect(page.locator('#statNegVal')).toHaveText('-2');
  await expect(await check(page)).toContainText('写法正确');
  await target.selectOption('H2O');
  await expect(page.locator('#formulaDisplay')).toHaveText('H2O2');
  await expect(page.locator('#formulaFeedback')).toBeEmpty();
  await expect(page.locator('#statNegVal')).toHaveText('-4');
  await expect(page.locator('#compositionChart li').last()).toContainText('2 × (-2) = -4');
  await page.getByLabel('减少一个').check();
  await enterElements(page, ['O']);
  await expect(page.locator('#formulaDisplay')).toHaveText('H2O');
  await expect(await check(page)).toContainText('写法正确');
  await target.selectOption('free');
  await expect(await check(page)).toContainText('还需');
  await expect(page.locator('#formulaDisplay')).toHaveText('H2O');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
});

test('氧化铁的比例可纠正，多余元素与自由组合各有反馈', async ({page}) => {
  const target = page.getByLabel('对照物质');
  await target.selectOption('Fe2O3');
  await enterElements(page, ['Fe','Fe','Fe','Fe','O','O','O','O','O','O']);
  await expect(page.locator('#statBalance')).toHaveText('0');
  await expect(await check(page)).toContainText('2Fe₂O₃');
  await expect(page.locator('#formulaFeedback')).toContainText('2∶3');
  await page.getByLabel('减少一个').check();
  await enterElements(page, ['Fe','Fe','O','O','O']);
  await expect(await check(page)).toContainText('写法正确');
  await page.getByLabel('增加一个').check();
  await enterElements(page, ['Na','Cl']);
  await expect(page.locator('#statBalance')).toHaveText('0');
  await expect(await check(page)).toContainText('核对氧化铁中的元素');
  await target.selectOption('free');
  await expect(await check(page)).toContainText('还需知道物质及其组成');
  await page.getByRole('button', {name:'清空', exact:true}).click();
  await enterElements(page, ['Na']);
  await expect(await check(page)).toContainText('代数和为 1');
});

test('按给定物质读相对式量或相对分子质量，原有三题完成记录可恢复', async ({page}) => {
  await page.getByRole('button', {name:'质量计算', exact:true}).press('Space');
  const select = page.getByLabel('选择物质');
  for (const [key, quantity, total, atoms] of [
    ['NaCl','相对式量','58.5','2'], ['CaCO3','相对式量','100','5'],
    ['CO2','相对分子质量','44','3'], ['C6H12O6','相对分子质量','180','24'],
  ]) {
    await select.selectOption(key);
    await expect(page.locator('#massTitle')).toContainText(quantity);
    await expect(page.locator('#statMass')).toHaveText(total);
    await expect(page.locator('#statAtomCount')).toHaveText(atoms);
    await expect(page.locator('#calcSteps')).toContainText(total);
  }
  expect(await page.evaluate(() => PageProgress.isDone('05-formula'))).toBe(false);
  await page.getByRole('button', {name:'互动练习', exact:true}).click();
  const questions = page.locator('.quiz-box');
  await expect(questions).toHaveCount(5);
  const answers = [
    ['水中氢元素','+1 和 -2'], ['水的化学式','H₂O'], ['NaCl中Na','+1'], ['CO₂的相对','44'],
    ['化合物中各元素','0'], ['CaO中Ca','+2'], ['Fe₂O₃中铁','+3'], ['H₂SO₄的相对','98'],
    ['氮元素显-3价','NH₃'], ['Na₂CO₃的相对','106'],
  ];
  for (let index = 0; index < 3; index++) {
    const question = questions.nth(index);
    const title = await question.locator('p').innerText();
    const [, correct] = answers.find(([part]) => title.includes(part));
    await question.locator('.quiz-options').getByText(correct, {exact:true}).click();
  }
  await expect(page.locator('#quizScore')).toHaveText('3 / 3');
  await page.reload();
  expect(await page.evaluate(() => PageProgress.isDone('05-formula'))).toBe(true);
});
