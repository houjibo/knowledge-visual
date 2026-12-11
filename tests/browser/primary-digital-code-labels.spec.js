const {test, expect} = require('@playwright/test');

const path = 'math/topics/digital-codes/index.html';
const samples = [
  {number: '9520000000011', pack: '铅笔（6 支装）', sum: 29},
  {number: '9520000000028', pack: '铅笔（12 支装）', sum: 32},
  {number: '9520000000080', pack: '方格本（单本）', sum: 50},
];

async function openLabels(page, info) {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  const base = process.env.KV_PUBLISHED_BASE_URL;
  await page.goto(base ? new URL(path, base).href : '/' + path);
  await page.getByRole('button', {name: /条形码/}).press('Enter');
}

// Read the actual black pixels. Derive the module width from the start guard.
async function readSymbol(canvas) {
  const scan = await canvas.evaluate(el => {
    const pixels = el.getContext('2d').getImageData(0, Math.floor(el.height / 2), el.width, 1).data;
    return Array.from({length: el.width}, (_, i) => pixels[4 * i] < 128 && pixels[4 * i + 3] === 255 ? '1' : '0').join('');
  });
  const [quietLeft, firstBar] = scan.match(/^0+1+/)[0].match(/0+|1+/g);
  const unit = firstBar.length;
  const quietRight = scan.match(/0+$/)[0].length;
  expect(quietLeft.length).toBeGreaterThanOrEqual(11 * unit);
  expect(quietRight).toBeGreaterThanOrEqual(7 * unit);
  const bars = scan.slice(quietLeft.length, scan.length - quietRight);
  expect(bars.length).toBe(95 * unit);
  let bits = '';
  for (let i = 0; i < bars.length; i += unit) {
    expect(bars.slice(i, i + unit)).toBe(bars[i].repeat(unit));
    bits += bars[i];
  }
  expect([bits.slice(0, 3), bits.slice(45, 50), bits.slice(-3)]).toEqual(['101', '01010', '101']);
  const left = ['0001101', '0011001', '0010011', '0111101', '0100011',
    '0110001', '0101111', '0111011', '0110111', '0001011'];
  const right = left.map(pattern => Array.from(pattern, bit => bit === '1' ? '0' : '1').join(''));
  const even = right.map(pattern => Array.from(pattern).reverse().join(''));
  let parity = '', digits = '';
  for (const chunk of bits.slice(3, 45).match(/.{7}/g)) {
    const oddDigit = left.indexOf(chunk);
    const digit = oddDigit >= 0 ? oddDigit : even.indexOf(chunk);
    expect(digit).toBeGreaterThanOrEqual(0);
    parity += oddDigit >= 0 ? 'L' : 'G';
    digits += digit;
  }
  // All three teaching labels use the reserved 952 prefix. LGGLGL represents 9.
  expect(parity).toBe('LGGLGL');
  for (const chunk of bits.slice(50, 92).match(/.{7}/g)) {
    const digit = right.indexOf(chunk);
    expect(digit).toBeGreaterThanOrEqual(0);
    digits += digit;
  }
  return '9' + digits;
}

test('每张标签的十三位编号与读出的条纹、商品和包装相符', async ({page}, info) => {
  await openLabels(page, info);
  const canvas = page.locator('#barcode-display');
  for (const sample of [...samples, samples[0]]) {
    await expect(page.locator('#barcode-number')).toHaveText(sample.number);
    await expect(canvas).toHaveAccessibleName('商品条码 ' + sample.number);
    expect(await readSymbol(canvas)).toBe(sample.number);
    const lookup = page.locator('#barcode-lookup');
    await expect(lookup).not.toHaveAttribute('open', '');
    await lookup.locator('summary').press('Enter');
    await expect(lookup).toContainText(sample.pack);
    await page.getByRole('button', {name: '换一张标签'}).press('Enter');
  }
});

test('三种包装各试十个末位，能订正抄录也能得到零校验位', async ({page}, info) => {
  await openLabels(page, info);
  const choice = page.getByRole('combobox', {name: '抄录的末位', exact: true});
  const button = page.getByRole('button', {name: '核对抄录'});
  const feedback = page.locator('#barcode-feedback');
  for (const sample of samples) {
    await expect(choice).toHaveValue('');
    await expect(page.locator('#barcode-copy-number')).toHaveText(sample.number.slice(0, 12) + '□');
    await expect(button).toBeDisabled();
    for (let digit = 0; digit < 10; digit++) {
      await choice.selectOption(String(digit));
      await expect(page.locator('#barcode-copy-number')).toHaveText(sample.number.slice(0, 12) + digit);
      await expect(feedback).toBeEmpty();
      await button.press('Enter');
      await expect(feedback).toContainText(sample.sum + ' + ' + digit + ' = ' + (sample.sum + digit));
      await expect(feedback).toContainText((sample.sum + digit) % 10 === 0 ? '通过校验' : '抄录有误');
      await expect(page.locator('#barcode-number')).toHaveText(sample.number);
    }
    await page.getByRole('button', {name: '换一张标签'}).press('Space');
    await expect(feedback).toBeEmpty();
  }
});

test('离开再回到标签仍可继续，窄屏能读到算式和产地说明', async ({page}, info) => {
  await openLabels(page, info);
  await page.getByRole('button', {name: '换一张标签'}).press('Enter');
  await page.locator('#barcode-method summary').press('Enter');
  await expect(page.locator('#barcode-weighted')).toContainText('11 + 7 × 3 = 32');
  await page.getByRole('combobox', {name: '抄录的末位', exact: true}).selectOption('8');
  await page.getByRole('button', {name: /区号/}).press('Enter');
  await expect(page.locator('#mode-phone')).toBeVisible();
  await page.getByRole('button', {name: /条形码/}).press('Space');
  await expect(page.getByRole('combobox', {name: '抄录的末位', exact: true})).toHaveValue('8');
  await page.getByRole('button', {name: '核对抄录'}).press('Enter');
  await expect(page.locator('#barcode-feedback')).toContainText('32 + 8 = 40');
  await expect(page.locator('#barcode-origin')).toContainText(/952.*演示.*包装.*产地/);
  const dimensions = await page.evaluate(() => ({
    viewport: innerWidth, document: document.documentElement.scrollWidth,
    boxes: ['#barcode-display', '#barcode-number', '#barcode-copy-number', '#barcode-feedback', '#barcode-origin'].map(id => {
      const box = document.querySelector(id).getBoundingClientRect();
      return [box.left, box.right];
    }),
  }));
  expect(dimensions.document).toBe(dimensions.viewport);
  for (const [left, right] of dimensions.boxes) {
    expect(left).toBeGreaterThanOrEqual(0);
    expect(right).toBeLessThanOrEqual(dimensions.viewport);
  }
});

test('固定抽到条码题时按包装产地标注作答', async ({page}, info) => {
  await page.addInitScript(() => { Math.random = () => 0.67; });
  await openLabels(page, info);
  await page.getByRole('button', {name: /闯关/}).press('Enter');
  await expect(page.locator('#quiz-question')).toContainText('在哪里生产');
  await page.getByRole('button', {name: '条码的前三位'}).press('Enter');
  await expect(page.locator('#streak')).toHaveText('0');
  await page.getByRole('button', {name: '包装上的产地标注'}).press('Enter');
  await expect(page.locator('#streak')).toHaveText('1');
});
