const {test, expect} = require('@playwright/test');

const base = process.env.KV_PUBLISHED_BASE_URL;
const path = 'math/topics/numbers-within-10000/index.html';
const lesson = base ? new URL(path, base).href : '/' + path;
const button = (page, name) => page.getByRole('button', {name, exact: true});

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  await page.goto(lesson);
});

async function expectRepresentation(page, number, reading) {
  const digits = String(number).padStart(5, '0').split('').map(Number);
  const units = [10000, 1000, 100, 10, 1];
  await expect(page.locator('#numDisplay')).toHaveText(number.toLocaleString('zh-CN'));
  await expect(page.locator('#numRead')).toHaveText(reading);
  await expect(page.locator('#placeChart .place-label')).toHaveText(['万位','千位','百位','十位','个位']);
  await expect(page.locator('#placeChart .place-box')).toHaveText(digits.map(String));
  await expect(page.locator('#placeChart .place-value-display')).toHaveText(digits.map((digit, i) => '= ' + digit * units[i]));
  const rods = page.locator('#beadBar .bead-rod');
  await expect(rods).toHaveCount(5);
  for (const [i, digit] of digits.entries()) await expect(rods.nth(i).locator('.bead')).toHaveCount(digit);
}

test('十个一千正好组成一万', async ({page}) => {
  for (let count = 1; count <= 10; count++) {
    await button(page, '+1000').press('Enter');
    await expect(page.locator('#numDisplay')).toHaveText((count * 1000).toLocaleString('zh-CN'));
  }
  await expectRepresentation(page, 10000, '一万');
  for (const step of ['+1', '+10', '+100', '+1000']) await expect(button(page, step)).toBeDisabled();
  for (const step of ['-1', '-10', '-100', '-1000']) await expect(button(page, step)).toBeEnabled();
});

test('四个九进一与一万退一同步改变五档', async ({page}) => {
  await button(page, '从 9999 开始').press('Enter');
  await expectRepresentation(page, 9999, '九千九百九十九');
  await expect(button(page, '+10')).toBeDisabled();
  await button(page, '+1').press('Space');
  await expectRepresentation(page, 10000, '一万');
  await button(page, '-1').press('Enter');
  await expectRepresentation(page, 9999, '九千九百九十九');
  await page.locator('[data-mode="compare"]').press('Space');
  await page.locator('[data-mode="explore"]').press('Enter');
  await expectRepresentation(page, 9999, '九千九百九十九');
});

test('零和含零读数只接受能完整执行的步长', async ({page}) => {
  await expectRepresentation(page, 0, '零');
  for (const step of ['-1', '-10', '-100', '-1000']) await expect(button(page, step)).toBeDisabled();
  await button(page, '+1000').press('Enter');
  await button(page, '+1').press('Enter');
  await expectRepresentation(page, 1001, '一千零一');
  await button(page, '-1000').press('Enter');
  await expectRepresentation(page, 1, '一');
  await expect(button(page, '-10')).toBeDisabled();
  await button(page, '-1').press('Enter');
  await expectRepresentation(page, 0, '零');
});

test('五档与整颗计数珠在视口内对齐', async ({page}) => {
  await button(page, '从 9999 开始').click();
  await page.locator('#beadBar').scrollIntoViewIfNeeded();
  const layout = await page.locator('#mode-explore').evaluate(root => {
    const boxes = [...root.querySelectorAll('.place-box')].map(el => el.getBoundingClientRect());
    const rods = [...root.querySelectorAll('.bead-rod')].map(el => el.getBoundingClientRect());
    const beads = [...root.querySelectorAll('.bead-rod:nth-child(1) .bead')];
    return {
      narrow: document.documentElement.scrollWidth <= innerWidth,
      aligned: boxes.every((box,i) => box.left >= 0 && box.right <= innerWidth &&
        Math.abs((box.left + box.right - rods[i].left - rods[i].right) / 2) < 2),
      visibleBeads: beads.length === 36 && beads.every(el => {
        const bead = el.getBoundingClientRect(), rod = el.parentElement.getBoundingClientRect();
        return bead.width >= 16 && bead.left >= rod.left && bead.right <= rod.right && bead.top >= rod.top && bead.bottom <= rod.bottom + 1;
      })
    };
  });
  expect(layout).toEqual({narrow: true, aligned: true, visibleBeads: true});
});
