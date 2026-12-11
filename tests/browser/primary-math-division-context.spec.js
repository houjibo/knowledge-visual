const {test, expect} = require('@playwright/test');

function lesson(slug) {
  const path = 'math/topics/' + slug + '/index.html';
  return process.env.KV_PUBLISHED_BASE_URL ? new URL(path, process.env.KV_PUBLISHED_BASE_URL).href : '/' + path;
}

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
});

async function openStory(page) {
  await page.goto(lesson('intro-to-division'));
  await page.locator('[data-mode="write"]').press('Enter');
  const prompt = await page.locator('#write-problem').innerText();
  const [total, given] = (prompt.match(/\d+/g) || []).map(Number);
  expect(total % given).toBe(0);
  return {total, given, answer: total / given, unit: prompt.includes('能分几份') ? '份' : '个'};
}

async function fillEquation(page, values) {
  const inputs = page.getByRole('spinbutton');
  for (const [i, number] of values.entries()) await inputs.nth(i).fill(String(number));
}

test('按题干所给的量列除式，并说明商的单位和乘法验算', async ({page}) => {
  const {total, given, answer, unit} = await openStory(page);
  await fillEquation(page, [total, given, answer]);
  await page.getByRole('button', {name: '检查答案'}).press('Enter');
  const feedback = page.getByRole('status');
  await expect(feedback).toContainText('完全正确');
  await expect(feedback).toContainText(total + ' ÷ ' + given + ' = ' + answer + '（' + unit + '）');
  await expect(feedback).toContainText(given + ' × ' + answer + ' = ' + total);
  await expect(page.locator('#write-correct')).toHaveText('1');
  await expect(page.locator('#write-wrong')).toHaveText('0');
  await expect(page.getByRole('button', {name: '下一题', exact:true})).toBeFocused();
  await page.locator('[data-mode="learn"]').press('Enter');
  await page.locator('[data-mode="write"]').press('Space');
  await expect(feedback).toContainText('完全正确');
  await page.getByRole('button', {name: '下一题', exact:true}).press('Enter');
  await expect(page.getByRole('spinbutton', {name:'总数（被除数）'})).toBeFocused();
  await expect(page.getByRole('spinbutton', {name:'求出的数量（商）'})).toHaveValue('');
  await expect(feedback).toBeEmpty();
});

test('空白和小数不计分，错误整数保留实际填写和题意识别', async ({page}) => {
  const {total, given, answer, unit} = await openStory(page);
  const check = page.getByRole('button',{name:'检查答案'});
  await check.press('Enter');
  await expect(page.getByRole('status')).toContainText('整数');
  await fillEquation(page, [total, given, answer + 0.5]);
  await check.press('Enter');
  await expect(page.getByRole('status')).toContainText('整数');
  await expect(page.locator('#write-wrong')).toHaveText('0');
  await expect(page.locator('#write-correct')).toHaveText('0');
  await fillEquation(page,[total+1, given, answer]);
  await check.press('Space');
  await expect(page.getByRole('status')).toContainText(total + ' ÷ ' + given + ' = ' + answer + '（' + unit + '）');
  await expect(page.locator('#write-wrong')).toHaveText('1');
  await expect(page.getByRole('spinbutton').first()).toHaveValue(String(total+1));
  await expect(check).toBeHidden();
});

test('物品图、输入和反馈都能留在当前视口', async ({page}) => {
  const {total, given, answer} = await openStory(page);
  await fillEquation(page, [total, given, answer]);
  await page.getByRole('button', {name:'检查答案'}).press('Enter');
  const dimensions = await page.evaluate(() => {
    const range = document.createRange();
    range.selectNodeContents(document.getElementById('write-visual'));
    const objects = Array.from(range.getClientRects());
    const controls = Array.from(document.querySelectorAll('#write-formula input, #write-feedback, #write-next'), el => el.getBoundingClientRect());
    return {viewport: innerWidth, documentWidth: document.documentElement.scrollWidth,
      allVisible: [...objects, ...controls].every(r => r.width > 0 && r.left >= -1 && r.right <= innerWidth+1)};
  });
  expect(dimensions.documentWidth).toBe(dimensions.viewport);
  expect(dimensions.allVisible).toBe(true);
});

test('破十法从十中减并加回个位，十个格子完整可见', async ({page}) => {
  await page.goto(lesson('20-within-addition-subtraction'));
  await page.locator('[data-mode="break10"]').press('Enter');
  const region = page.locator('#mode-break10');
  await expect(region.locator('.page-subtitle')).toHaveText('先从 10 里减，再加回个位上的数。');
  const [a, b] = (await page.locator('#break10-problem').innerText()).match(/\d+/g).map(Number);
  await expect(page.locator('#break10-steps')).toContainText('先用 10 − ' + b + ' = ' + (10-b));
  await expect(page.locator('#break10-steps')).toContainText('再用 ' + (10-b) + ' + ' + (a%10));
  await region.getByRole('button',{name:String(a-b),exact:true}).press('Space');
  await expect(page.locator('#break10-hint')).toContainText('破十成功');
  const cells = region.locator('.break10-ten-bar .bar-unit');
  await expect(cells).toHaveCount(10);
  expect(await cells.evaluateAll(nodes => {
    const rects = nodes.map(n=>n.getBoundingClientRect());
    return document.documentElement.scrollWidth <= innerWidth && rects.every((r,i)=>
      r.width >= 12 && r.left >= 0 && r.right <= innerWidth && (!i || rects[i-1].right <= r.left+1) && Math.abs(r.top-rects[0].top)<1);
  })).toBe(true);
});
