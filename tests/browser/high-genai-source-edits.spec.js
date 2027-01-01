const {test, expect} = require('@playwright/test');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('computer/high/genai-responsible-use.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/computer/high/genai-responsible-use.html';
const progressKey = 'kv-computer-high-progress';
const correctVerdicts = {'out-a': 'cite', 'out-b': 'reject'};

async function hasCompletion(page) {
  return page.evaluate(key => {
    try { return JSON.parse(localStorage.getItem(key) || '{}')['genai-responsible-use'] === true; }
    catch (_) { return false; }
  }, progressKey);
}

async function completeVerification(page) {
  for (const [index, id] of ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'].entries()) {
    const value = ['c1', 'c2', 'c3'].includes(id) ? 'true' : 'false';
    const card = page.locator(`#candidate-grid .candidate-card[data-candidate-id="${id}"]`);
    await expect(card).toBeVisible();
    await card.locator(`input[name="input-${id}"][value="${value}"]`).check();
    await page.locator('#check-inputs').click();
    if (index < 5) await page.locator('#next-candidate').click();
  }
  await expect(page.locator('#reveal-sources')).toBeEnabled();
  await page.locator('input[name="genai-prediction"][value="verify-first"]').check();
  await page.locator('#reveal-sources').click();
  await page.locator('input[name="verdict-out-a"][value="cite"]').check();
  await expect(page.locator('#verdict-status')).not.toContainText(/重新核验|来源判断已修改/);
  await expect(page.locator('#verdict-status')).not.toHaveClass(/warning/);
  await expect(page.locator('#snapshot-status')).not.toHaveClass(/warning/);
  await page.locator('input[name="verdict-out-b"][value="reject"]').check();
  await page.locator('#check-verdicts').click();
  await expect(page.locator('#snapshot-panel')).toBeVisible();
}

async function completeSnapshot(page) {
  await page.locator('input[name="snapshot-decision"][value="verified-only"]').check();
  await page.locator('#check-snapshot').click();
  await expect(page.locator('#save-status')).toContainText('已保存');
}

async function restoreCorrectVerdictsAndSave(page) {
  await page.locator('#check-verdicts').click();
  await expect(page.locator('#snapshot-panel')).toBeVisible();
  await completeSnapshot(page);
}

for (const output of ['out-a', 'out-b']) {
  test(`changing ${output} after verification withdraws stale collaboration and requires a new check`, async ({page}) => {
    await page.goto(topic);
    await completeVerification(page);
    await page.locator('input[name="snapshot-decision"][value="verified-only"]').check();

    const changedValue = output === 'out-a' ? 'reject' : 'cite';
    await page.locator(`input[name="verdict-${output}"][value="${changedValue}"]`).check();
    await page.locator('#check-snapshot').evaluate(button => button.click());
    expect(await hasCompletion(page)).toBe(false);

    await expect.soft(page.locator('[data-step="input"]')).toHaveAttribute('data-done', 'true');
    await expect.soft(page.locator('[data-step="verify"]')).toHaveAttribute('data-done', 'false');
    await expect.soft(page.locator('[data-step="snapshot"]')).toHaveAttribute('data-done', 'false');
    await expect.soft(page.locator('#prediction-panel')).toBeVisible();
    await expect.soft(page.locator('input[name="genai-prediction"][value="verify-first"]')).toBeChecked();
    await expect.soft(page.locator('#sources-panel')).toBeVisible();
    await expect.soft(page.locator('#snapshot-panel')).toBeHidden();
    await expect.soft(page.locator('input[name="snapshot-decision"]:checked')).toHaveCount(0);
    await expect.soft(page.locator('#verdict-status')).toContainText('重新');
    await expect.soft(page.locator('#verdict-status')).not.toContainText('正确：');
    await expect.soft(page.locator('#snapshot-status')).not.toContainText('正确：');
    await expect.soft(page.locator('#save-status')).not.toContainText('已保存');
    await expect.soft(page.locator('#retry-save')).toBeHidden();
    expect.soft(await hasCompletion(page)).toBe(false);

    await page.locator(`input[name="verdict-${output}"][value="${correctVerdicts[output]}"]`).check();
    await expect(page.locator('[data-step="verify"]')).toHaveAttribute('data-done', 'false');
    await expect(page.locator('#snapshot-panel')).toBeHidden();

    await restoreCorrectVerdictsAndSave(page);
    expect(await hasCompletion(page)).toBe(true);
  });
}

test('source edits preserve the saved history but withdraw the current success state', async ({page}) => {
  await page.goto(topic);
  await completeVerification(page);
  await completeSnapshot(page);
  expect(await hasCompletion(page)).toBe(true);

  await page.locator('input[name="verdict-out-b"][value="cite"]').check();
  await expect(page.locator('[data-step="verify"]')).toHaveAttribute('data-done', 'false');
  await expect(page.locator('[data-step="snapshot"]')).toHaveAttribute('data-done', 'false');
  await expect(page.locator('#snapshot-panel')).toBeHidden();
  await expect(page.locator('#save-status')).not.toContainText('三项判断已完成，已保存');
  await expect(page.locator('#retry-save')).toBeHidden();

  await page.reload();
  expect(await hasCompletion(page)).toBe(true);
});

async function failFirstSnapshotSave(page) {
  await page.addInitScript(key => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key) throw new Error('write rejected');
      return original.call(this, name, value);
    };
    window.restoreProgressWrites = () => { Storage.prototype.setItem = original; };
  }, progressKey);
  await page.goto(topic);
  await completeVerification(page);
  await page.locator('input[name="snapshot-decision"][value="verified-only"]').check();
  await page.locator('#check-snapshot').click();
  await expect(page.locator('#retry-save')).toBeVisible();
  expect(await hasCompletion(page)).toBe(false);
}

test('source edits clear a failed-save retry and prevent the stale retry from writing', async ({page}) => {
  await failFirstSnapshotSave(page);

  await page.locator('input[name="verdict-out-a"][value="reject"]').check();
  await expect(page.locator('#retry-save')).toBeHidden();
  await expect(page.locator('#save-status')).not.toContainText('未能保存');
  await expect(page.locator('#save-status')).not.toContainText('已保存');

  await page.evaluate(() => window.restoreProgressWrites());
  await page.locator('#retry-save').evaluate(button => button.click());
  expect(await hasCompletion(page)).toBe(false);

  await page.locator('input[name="verdict-out-a"][value="cite"]').check();
  await restoreCorrectVerdictsAndSave(page);
  expect(await hasCompletion(page)).toBe(true);
});

for (const changed of ['include-b', 'uncited-b']) {
  test('snapshot edit to ' + changed + ' invalidates pending save until a new check', async ({page}) => {
    await failFirstSnapshotSave(page);
    const choice = page.locator(`input[name="snapshot-decision"][value="${changed}"]`);
    await choice.press('Space');
    await expect(choice).toBeChecked();

    // Restore storage before invoking the retry, even when the button has been hidden.
    await page.evaluate(() => window.restoreProgressWrites());
    await page.locator('#retry-save').evaluate(button => button.click());
    expect(await hasCompletion(page)).toBe(false);
    await expect(page.locator('#retry-save')).toBeHidden();
    await expect(page.locator('#save-status')).not.toContainText('未能保存');
    await expect(page.locator('[data-step="input"]')).toHaveAttribute('data-done', 'true');
    await expect(page.locator('[data-step="verify"]')).toHaveAttribute('data-done', 'true');
    await expect(page.locator('[data-step="snapshot"]')).toHaveAttribute('data-done', 'false');
    await expect(page.locator('#snapshot-status')).toContainText('重新检查');

    await page.locator('input[name="snapshot-decision"][value="verified-only"]').check();
    await page.locator('#retry-save').evaluate(button => button.click());
    expect(await hasCompletion(page)).toBe(false);
    await page.locator('#check-snapshot').click();
    expect(await hasCompletion(page)).toBe(true);

    await choice.check();
    await expect(page.locator('[data-step="snapshot"]')).toHaveAttribute('data-done', 'false');
    await expect(page.locator('#save-status')).toContainText('已有');
    await page.reload();
    expect(await hasCompletion(page)).toBe(true);
  });
}

test('unchanged snapshot can still retry after storage recovers', async ({page}) => {
  await failFirstSnapshotSave(page);
  await page.evaluate(() => window.restoreProgressWrites());
  await page.locator('#retry-save').press('Enter');
  expect(await hasCompletion(page)).toBe(true);
  await expect(page.locator('#retry-save')).toBeHidden();
});
