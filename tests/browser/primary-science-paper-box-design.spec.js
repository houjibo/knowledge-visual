const {test, expect} = require('@playwright/test');

const publicBase = process.env.KV_PUBLISHED_BASE_URL;
const lesson = publicBase ? new URL('science/materials.html', publicBase).href : '/science/materials.html';

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  await page.goto(lesson);
  await page.getByRole('button', {name: '设计纸盒', exact: true}).press('Enter');
});

async function draft(page, sheet, cut) {
  await page.getByLabel('选一张纸').selectOption(sheet);
  await page.getByLabel('四角各裁去的边长').selectOption(String(cut));
}

async function save(page, slot) {
  await page.getByRole('button', {name: '存为方案' + slot}).press('Enter');
}

async function judge(page, choice, reason) {
  await page.getByLabel('我的决定').selectOption(choice);
  await page.getByLabel('我的理由').selectOption(reason);
  await page.getByRole('button', {name: '核对决定'}).press('Enter');
}

test('六种纸盒的展开图和底面尺寸随设计改变', async ({page}) => {
  for (const [key, length, width] of [['small', 12, 8], ['large', 14, 10]]) {
    for (const cut of [1, 2, 3]) {
      await draft(page, key, cut);
      const baseLength = length - 2 * cut;
      const baseWidth = width - 2 * cut;
      await expect(page.locator('#boxDraftDimensions')).toContainText('盒底 ' + baseLength + ' × ' + baseWidth + ' cm，盒壁 ' + cut + ' cm');
      const net = await page.locator('#boxNet').boundingBox();
      const base = await page.locator('#boxNet .box-floor').boundingBox();
      expect(Math.abs(base.width / net.width - baseLength / length)).toBeLessThan(0.02);
      expect(Math.abs(base.height / net.height - baseWidth / width)).toBeLessThan(0.02);
    }
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('两个合适方案可各有依据，换积木重新判断并保持记录', async ({page}) => {
  await draft(page, 'small', 2); await save(page, '甲');
  await draft(page, 'large', 2); await save(page, '乙');
  await expect(page.locator('#boxSavedA')).not.toContainText('积木能平放');
  await expect(page.locator('#boxSavedB')).not.toContainText('积木能平放');
  await judge(page, 'a', 'less-paper');
  const feedback = page.locator('#boxDecisionFeedback');
  await expect(feedback).toContainText('决定有依据');
  await expect(feedback).toContainText('96');
  await judge(page, 'b', 'fits');
  await expect(feedback).toContainText('决定有依据');
  await judge(page, 'b', 'less-paper');
  await expect(feedback).toContainText('甲的原纸更小');
  await page.getByLabel('要收纳的积木').selectOption('long');
  await expect(feedback).not.toContainText('决定有依据');
  await expect(page.locator('#boxSavedA')).not.toContainText('底面放不下');
  await expect(page.locator('#boxSavedA')).toContainText('8 × 4');
  await expect(page.locator('#boxSavedB')).toContainText('10 × 6');
  await judge(page, 'a', 'fits');
  await expect(feedback).toContainText('底面');
  await judge(page, 'b', 'fits');
  await expect(feedback).toContainText('决定有依据');
});

test('不同方案、都需修改和覆盖一项按实际尺寸反馈', async ({page}) => {
  await draft(page, 'small', 1); await save(page, '甲');
  await save(page, '乙');
  await judge(page, 'none', 'neither');
  const feedback = page.locator('#boxDecisionFeedback');
  await expect(feedback).toContainText('两个方案相同');
  await draft(page, 'small', 3); await save(page, '乙');
  await judge(page, 'none', 'neither');
  await expect(feedback).toContainText('决定有依据');
  await expect(page.locator('#boxSavedA')).toContainText('盒壁只有 1 cm');
  await expect(page.locator('#boxSavedB')).toContainText('底面');
  await draft(page, 'small', 2);
  await expect(page.locator('#boxSavedA')).toContainText('10 × 6');
  await expect(feedback).toContainText('决定有依据');
  await save(page, '甲');
  await expect(feedback).not.toContainText('决定有依据');
  await judge(page, 'none', 'neither');
  await expect(feedback).toContainText('甲能装下');
  await judge(page, 'a', 'fits');
  await expect(feedback).toContainText('决定有依据');
  await page.getByRole('button', {name: '分一分', exact:true}).press('Enter');
  await page.getByRole('button', {name: '设计纸盒', exact:true}).press('Enter');
  await expect(page.locator('#boxSavedA')).toContainText('8 × 4');
  await expect(feedback).toContainText('决定有依据');
});

test('缺少方案、相同纸张面积和未核对的成绩分别处理', async ({page}) => {
  await draft(page, 'large', 2); await save(page, '甲');
  await judge(page, 'a', 'fits');
  const feedback = page.locator('#boxDecisionFeedback');
  await expect(feedback).toContainText('分别存为');
  await draft(page, 'large', 3); await save(page, '乙');
  await page.getByRole('button', {name: '核对决定'}).press('Enter');
  await expect(feedback).toContainText('再给出依据');
  await judge(page, 'b', 'less-paper');
  await expect(feedback).toContainText('原纸面积相同');
  await judge(page, 'b', 'fits');
  await expect(feedback).toContainText('决定有依据');
  expect(await page.evaluate(() => PageProgress.isDone('materials'))).toBe(false);
});
