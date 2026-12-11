const {test, expect} = require('@playwright/test');

const file = 'computer/primary/robot-algorithms.html';
const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL(file, process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/' + file;
const alternate = ['right', 'right', 'right', 'right', 'up', 'up', 'up'];
const example = ['up', 'up', 'right', 'up', 'right', 'right', 'right'];
const progressKey = 'kv-computer-primary-progress';

function commands(page) {
  return page.locator('#command-list select');
}

async function enterProgram(page, program) {
  for (const [index, direction] of program.entries()) {
    await commands(page).nth(index).selectOption(direction);
  }
}

async function checkProgram(page, program) {
  expect(await commands(page).evaluateAll(controls => controls.map(control => control.value))).toEqual(program);
}

async function steps(page, count) {
  for (let index = 0; index < count; index++) {
    await page.getByRole('button', {name: '执行下一条'}).press('Enter');
  }
}

async function atStart(page) {
  await expect(page.locator('#step-status')).toHaveText('已执行 0 / 7 条指令');
  await expect(page.locator('#robot-grid')).toHaveAttribute('aria-label', /机器人在第 1 列第 4 行/);
  await expect(page.getByRole('button', {name: '执行下一条'})).toBeEnabled();
}

test('改动已执行的指令后回到起点，保留当前编排', async ({page}) => {
  await page.goto(topic);
  await steps(page, 2);
  await expect(page.locator('#step-status')).toContainText('2 / 7');
  await commands(page).first().selectOption('left');
  await atStart(page);
  await checkProgram(page, ['left', ...example.slice(1)]);
  await steps(page, 1);
  await expect(page.locator('#robot-status')).toContainText('遇到边界或墙');
  await expect(page.locator('#robot-grid')).toHaveAttribute('aria-label', /机器人在第 1 列第 4 行/);
});

test('第七步立即显示路线用尽，学生可订正并验证四右三上', async ({page}) => {
  await page.goto(topic);
  await enterProgram(page, Array(7).fill('left'));
  await steps(page, 7);
  await expect(page.locator('#robot-status')).toContainText('指令已用完');
  await expect(page.locator('#robot-status')).toContainText('遇到边界或墙');
  await expect(page.getByRole('button', {name: '执行下一条'})).toBeDisabled();
  await expect(page.getByRole('button', {name: '运行指令'})).toBeDisabled();
  expect(await page.evaluate(key => localStorage.getItem(key), progressKey)).toBeNull();

  await enterProgram(page, alternate);
  await page.getByRole('button', {name: '回到起点', exact: true}).press('Enter');
  await atStart(page);
  await checkProgram(page, alternate);
  await steps(page, 7);
  await expect(page.locator('#robot-grid')).toHaveAttribute('aria-label', /机器人在第 5 列第 1 行/);
  await expect(page.locator('#robot-status')).toContainText('抵达目标');
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), progressKey)).toEqual({'robot-algorithms': true});
});

test('改动指令会取消正在运行的旧计时器', async ({page}) => {
  await page.goto(topic);
  await page.getByRole('button', {name: '运行指令'}).press('Enter');
  await expect(page.locator('#step-status')).toHaveText(/已执行 [1-6] \/ 7/);
  await commands(page).first().selectOption('right');
  await atStart(page);
  await page.waitForTimeout(520);
  await atStart(page);
  await steps(page, 1);
  await expect(page.locator('#robot-grid')).toHaveAttribute('aria-label', /机器人在第 2 列第 4 行/);
});

test('320 像素可用键盘重新运行自编程序，再明确恢复示例', async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.goto(topic);
  await enterProgram(page, alternate);
  await steps(page, 3);
  await page.getByRole('button', {name: '回到起点', exact: true}).press('Enter');
  await atStart(page);
  await checkProgram(page, alternate);
  await page.getByRole('button', {name: '运行指令'}).press('Enter');
  await expect(page.locator('#robot-status')).toContainText('抵达目标', {timeout: 6000});
  await commands(page).first().selectOption('left');
  await atStart(page);
  await expect(page.locator('#progress-status')).toContainText('本机已记录');
  await page.getByRole('button', {name: /恢复示例/}).press('Enter');
  await checkProgram(page, example);
  await atStart(page);
  await expect(page.locator('#progress-status')).toContainText('本机已记录');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.reload();
  await expect(page.locator('#progress-status')).toContainText('本机已记录');
});
