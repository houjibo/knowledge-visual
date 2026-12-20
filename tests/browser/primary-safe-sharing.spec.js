const {test, expect} = require('@playwright/test');
const {join} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');

const topic = 'computer/primary/safe-sharing.html';
const progressKey = 'kv-computer-primary-progress';
function url(path) {
  return process.env.KV_PUBLISHED_BASE_URL
    ? new URL(path, process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
    : '/' + path;
}

async function validClassCard(page) {
  await waitForSharingReady(page); await page.getByRole('checkbox', {name: /^我的记录/}).check();
  await page.getByRole('checkbox', {name: /^小禾的记录/}).check();
  await page.getByRole('button', {name: '问问小禾'}).click();
  await page.getByRole('checkbox', {name: /写上“小禾记录”/}).check();
  await page.getByRole('radio', {name: '本班师生'}).check();
  await page.getByRole('button', {name: '检查这张卡'}).press('Enter');
  await expect(page.locator('#checks')).toContainText('这张卡可以给本班看');
}

async function validFamilyCard(page) {
  await page.getByRole('checkbox', {name: /^我的记录/}).check();
  await page.getByRole('button', {name: '问问小禾'}).click();
  await page.getByRole('radio', {name: '家人'}).check();
  await page.getByRole('button', {name: '检查这张卡'}).press('Enter');
  await expect(page.locator('#checks')).toContainText('两张卡都完成了');
}

test.describe('观察卡正常操作', () => {
  test('从首页找到观察卡，完成两题后目录和首页各记一次', async ({page}) => {
    await page.goto(url('index.html'));
    await page.getByRole('combobox', {name: '学科', exact: true}).selectOption('computer');
    await page.getByRole('combobox', {name: '学段', exact: true}).selectOption('primary');
    await page.getByRole('searchbox', {name: '关键词'}).fill('分享一张观察卡');
    await page.locator('#site-results a[href="' + topic + '"]').press('Enter');
    await expect(page.getByRole('heading', {name: '分享一张观察卡'})).toBeVisible();
    await validClassCard(page);
    expect(await page.evaluate(key => localStorage.getItem(key), progressKey)).toBeNull();
    await page.getByRole('button', {name: '做下一张卡'}).press('Enter');
    await validFamilyCard(page);
    await page.getByRole('button', {name: '检查这张卡'}).press('Enter');
    expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), progressKey)).toEqual({'safe-sharing': true});
    await page.getByRole('link', {name: /返回小学计算机/}).press('Enter');
    await expect(page.locator('#stage-progress')).toContainText('1/7');
    await expect(page.locator('[data-topic-slug="safe-sharing"] [data-completion]')).toContainText('已完成');
    await page.goto(url('index.html'));
    await expect(page.locator('[data-subject="computer"] .sp-label')).toContainText('已学 1/35');
  });

  test('私人材料与未获同意的合照可以订正，预览及时更新', async ({page}) => {
    await page.goto(url(topic));
    await page.getByRole('checkbox', {name: /家人的电话卡/}).check();
    await page.getByRole('checkbox', {name: /几位同学的合照/}).check();
    await page.getByRole('radio', {name: '所有人'}).check();
    await page.getByRole('button', {name: '检查这张卡'}).click();
    await expect(page.locator('#checks')).toContainText('私人信息');
    await expect(page.locator('#checks')).toContainText('还没答应分享');
    await expect(page.locator('#checks')).toContainText('给本班师生看');
    await expect(page.locator('#preview-items li')).toHaveCount(2);
    await page.getByRole('checkbox', {name: /家人的电话卡/}).uncheck();
    await page.getByRole('checkbox', {name: /几位同学的合照/}).uncheck();
    await validClassCard(page);
    await expect(page.locator('#preview-items')).toContainText('小禾记录');
    await expect(page.locator('#preview-items')).not.toContainText('电话');
    await page.getByRole('radio', {name: '家人'}).check();
    await expect(page.getByRole('button', {name: '做下一张卡'})).toBeHidden();
    await expect(page.locator('#preview-audience')).toHaveText('给家人看');
  });

  test('允许本班看和写上作者名分别检查，署名不能扩大受众', async ({page}) => {
    await page.goto(url(topic));
    await page.getByRole('checkbox', {name: /^我的记录/}).check();
    await page.getByRole('checkbox', {name: /^小禾的记录/}).check();
    await page.getByRole('radio', {name: '本班师生'}).check();
    await page.getByRole('button', {name: '检查这张卡'}).click();
    await expect(page.locator('#checks')).toContainText('点“问问小禾”');
    await expect(page.locator('#checks')).toContainText('写上“小禾记录”');
    await page.getByRole('button', {name: '问问小禾'}).click();
    await expect(page.locator('#reply')).toContainText('可以给本班');
    await page.getByRole('button', {name: '检查这张卡'}).click();
    await expect(page.locator('#checks li')).toHaveCount(1);
    await expect(page.locator('#preview-items')).toContainText('还没署名');
    await page.getByRole('checkbox', {name: /写上“小禾记录”/}).check();
    await page.getByRole('button', {name: '检查这张卡'}).click();
    await page.getByRole('button', {name: '做下一张卡'}).click();
    await expect(page.locator('#reply')).toBeEmpty();
    await page.getByRole('checkbox', {name: /^我的记录/}).check();
    await page.getByRole('checkbox', {name: /^小禾的记录/}).check();
    await page.getByRole('button', {name: '问问小禾'}).click();
    await expect(page.locator('#reply')).toContainText('请别放进给家人的卡片');
    await page.getByRole('checkbox', {name: /写上“小禾记录”/}).check();
    await page.getByRole('radio', {name: '家人'}).check();
    await page.getByRole('button', {name: '检查这张卡'}).click();
    await expect(page.locator('#checks')).toContainText('写上她的名字也不能');
    expect(await page.evaluate(key => localStorage.getItem(key), progressKey)).toBeNull();
    await page.getByRole('checkbox', {name: /^小禾的记录/}).uncheck();
    await expect(page.locator('#preview-items')).not.toContainText('风一来');
    await page.getByRole('button', {name: '检查这张卡'}).click();
    await expect(page.locator('#checks')).toContainText('两张卡都完成了');
  });

  test('320 像素使用键盘检查、订正和切换任务', async ({page}) => {
    await page.setViewportSize({width: 320, height: 760});
    await page.goto(url(topic));
    await page.getByRole('checkbox', {name: /^我的记录/}).press('Space');
    await page.getByRole('checkbox', {name: /^小禾的记录/}).press('Space');
    await page.getByRole('button', {name: '问问小禾'}).press('Enter');
    await page.getByRole('checkbox', {name: /写上“小禾记录”/}).press('Space');
    await page.getByRole('radio', {name: '本班师生'}).press('Space');
    await page.getByRole('button', {name: '检查这张卡'}).press('Enter');
    await expect(page.locator('#checks')).toBeFocused();
    await page.getByRole('button', {name: '做下一张卡'}).press('Enter');
    await expect(page.locator('#task-title')).toBeFocused();
    await expect(page.getByRole('checkbox', {name: /^我的记录/})).not.toBeChecked();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await validFamilyCard(page);
  });
});

test('本机拒绝写入仍能学完，两张卡不会覆盖以前的进度', async ({page}) => {
  await page.addInitScript(key => {
    localStorage.setItem(key, JSON.stringify({'robot-algorithms': true}));
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key) throw new DOMException('Unavailable', 'QuotaExceededError');
      return write.call(this, name, value);
    };
  }, progressKey);
  await page.goto(url(topic));
  await validClassCard(page);
  await page.getByRole('button', {name: '做下一张卡'}).click();
  await validFamilyCard(page);
  await expect(page.locator('#progress')).toContainText('暂时无法保存');
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), progressKey)).toEqual({'robot-algorithms': true});
});

test('本地文件和发布子路径都能进入活动并完成两张卡', async ({page}) => {
  const server = await startReleaseServer();
  try {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const remoteRequests = [];
    const recordRequest = request => {
      if (/^https?:/.test(request.url())) remoteRequests.push(request.url());
    };
    page.on('request', recordRequest);
    await page.goto(pathToFileURL(join(__dirname, '../..', 'computer/primary/index.html')).href);
    await page.locator('a[data-topic-slug="safe-sharing"]').press('Enter');
    await validClassCard(page);
    await page.getByRole('button', {name: '做下一张卡'}).press('Enter');
    await validFamilyCard(page);
    expect(remoteRequests).toEqual([]);
    page.off('request', recordRequest);
    await page.goto(new URL('computer/primary/index.html', server.base).href);
    await page.locator('a[data-topic-slug="safe-sharing"]').press('Enter');
    expect(new URL(page.url()).pathname).toBe('/knowledge-visual/' + topic);
    await validClassCard(page);
    await page.getByRole('button', {name: '做下一张卡'}).press('Enter');
    await validFamilyCard(page);
    expect(errors).toEqual([]);
  } finally {
    await server.close();
  }
});

async function waitForSharingReady(page) {
  await page.waitForLoadState('domcontentloaded');
  await expect(page.locator('#task-prompt')).not.toBeEmpty();
}
