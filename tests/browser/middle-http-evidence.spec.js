const {test, expect} = require('@playwright/test');
test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width:320,height:760});
  const path = 'computer/middle/message-transfer.html';
  await page.goto(process.env.KV_PUBLISHED_BASE_URL ? new URL(path,process.env.KV_PUBLISHED_BASE_URL).href : '/' + path);
  await page.getByRole('link',{name:'比较网页协议与呈现'}).click();
  await page.locator('#httpEvidenceSummary').click();
});
async function diagnose(page, value) {
  await page.getByLabel('哪项解释符合最初的响应记录？').selectOption(value);
  await page.getByRole('button',{name:'核对协议证据'}).click();
}
test('从响应头与字节核对正常和字符集不匹配', async ({page}) => {
  await expect(page.locator('#httpHeader')).toContainText('Content-Length: 13');
  await expect(page.locator('#httpPreview')).toHaveText('你好');
  await diagnose(page,'complete');
  await expect(page.locator('#httpFeedback')).toContainText('声明的字符集与编码一致');
  await page.getByLabel('选择情境').selectOption('charset');
  await expect(page.locator('#httpFeedback')).toBeEmpty();
  await expect(page.locator('#httpPreview')).not.toHaveText('你好');
  await diagnose(page,'complete');
  await expect(page.locator('#httpFeedback')).toContainText('比较响应状态');
  await diagnose(page,'encoding');
  await expect(page.locator('#httpFeedback')).toContainText('字符集与正文编码不一致');
});
test('区分暂缺字节与应用层 404，重传后可解码', async ({page}) => {
  await page.getByLabel('选择情境').selectOption('missing');
  await expect(page.locator('#httpPreview')).toHaveText('等待正文');
  await expect(page.locator('#httpLength')).toContainText('收到 4 字节');
  await diagnose(page,'transport');
  await expect(page.locator('#httpFeedback')).toContainText('TCP 可重传');
  await page.getByRole('button',{name:'模拟重传缺失字节'}).click();
  await expect(page.locator('#httpPreview')).toHaveText('你好');
  await page.getByLabel('选择情境').selectOption('notfound');
  await expect(page.locator('#httpHeader')).toContainText('404 Not Found');
  await diagnose(page,'application');
  await expect(page.locator('#httpFeedback')).toContainText('应用层');
  expect(await page.locator('#httpEvidence').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});
test('模型未加载时禁用协议练习', async ({page}) => {
  await page.route('**/http-evidence-model.js',route => route.abort()); await page.reload();
  await page.locator('#httpEvidenceSummary').click();
  await expect(page.locator('#httpFeedback')).toContainText('模型未加载');
  await expect(page.getByRole('button',{name:'核对协议证据'})).toBeDisabled();
});
