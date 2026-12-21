const {test, expect}=require('@playwright/test');
test.beforeEach(async ({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
  const path='chemistry/high/12-experiment.html';
  await page.goto(process.env.KV_PUBLISHED_BASE_URL ? new URL(path,process.env.KV_PUBLISHED_BASE_URL).href : '/'+path);
  await page.getByRole('link',{name:'从问题到证据的化学探究'}).click();
});
async function design(page,variable) {
  await page.getByLabel('选择研究变量').selectOption(variable);
  await page.getByLabel('写出你的探究问题').fill('所选条件会怎样影响反应快慢？');
  await page.getByLabel('你的预测').selectOption('a');
  await page.getByLabel('选择比较方案').selectOption('matched');
  await page.getByRole('button',{name:'生成三次模拟记录'}).click();
}
test('设计比较并保留预测、重复记录与反思',async ({page})=>{
  await page.getByRole('button',{name:'生成三次模拟记录'}).click();
  await expect(page.locator('#inquiryProcessFeedback')).toContainText('先写下');
  await page.getByLabel('写出你的探究问题').fill('醋酸浓度会影响反应快慢吗？');
  await page.getByLabel('你的预测').selectOption('a');
  await page.getByLabel('选择比较方案').selectOption('mass');
  await page.getByRole('button',{name:'生成三次模拟记录'}).click();
  await expect(page.locator('#inquiryProcessFeedback')).toContainText('其他条件相同');
  await page.getByLabel('选择比较方案').selectOption('matched');
  await page.getByRole('button',{name:'生成三次模拟记录'}).click();
  await expect(page.locator('#inquiryProcessMeanA')).toHaveText('43.0');
  await expect(page.locator('#inquiryProcessMeanB')).toHaveText('23.0');
  await expect(page.getByLabel('你的预测')).toBeDisabled();
  await page.getByLabel('哪项结论符合这些记录？').selectOption('always');
  await page.getByRole('button',{name:'整理探究记录'}).click();
  await expect(page.locator('#inquiryProcessFeedback')).toContainText('适用的条件');
  await page.getByLabel('哪项结论符合这些记录？').selectOption('limited');
  await page.getByLabel('用记录解释你的判断，并对照原预测').fill('B 组平均 23 秒，短于 A 组的 43 秒。');
  await page.getByLabel('写出下一步改进或交流建议').fill('再增加重复次数。');
  await page.getByRole('button',{name:'整理探究记录'}).click();
  await expect(page.getByLabel('探究记录，可复制给同伴讨论')).toHaveValue(/预测：A 组更快[\s\S]*43 秒/);
});
test('重新设计颗粒比较并清除旧记录',async ({page})=>{
  await design(page,'concentration');
  await page.getByRole('button',{name:'重新设计'}).click();
  await expect(page.locator('#inquiryProcessResults')).toBeHidden();
  await design(page,'area');
  await expect(page.locator('#inquiryProcessMeanA')).toHaveText('42.0');
  await expect(page.locator('#inquiryProcessMeanB')).toHaveText('21.0');
  expect(await page.locator('#inquiryProcess').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
});
test('模型未加载时禁用探究记录',async ({page})=>{
  await page.route('**/inquiry-process-model.js',route=>route.abort()); await page.reload();
  await expect(page.locator('#inquiryProcessFeedback')).toContainText('模型未加载');
  await expect(page.getByRole('button',{name:'生成三次模拟记录'})).toBeDisabled();
});
