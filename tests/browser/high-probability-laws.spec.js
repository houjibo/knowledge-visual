const {test,expect}=require('@playwright/test');
test.beforeEach(async ({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
  const path='math/high/probability.html';
  await page.goto(process.env.KV_PUBLISHED_BASE_URL ? new URL(path,process.env.KV_PUBLISHED_BASE_URL).href : '/'+path);
});
async function openLaws(page) {
  await page.getByRole('link',{name:'计算并集与对立事件的概率'}).click();
}
async function answer(page,union,intersection,complement,overlap) {
  for(const [name,values] of [['并集',union],['交集',intersection],['A 的对立事件',complement]]) {
    for(const n of values) await page.getByRole('button',{name:name+'中的 '+n,exact:true}).click();
  }
  await page.getByLabel('并集概率分子').fill(String(union.length));
  await page.getByLabel('交集概率分子').fill(String(intersection.length));
  await page.getByLabel('对立概率分子').fill(String(complement.length));
  await page.getByLabel('相加时重复计数的点数').fill(String(overlap));
}
test('有交集时减去重复计数并检查对立事件',async ({page})=>{
  await openLaws(page);
  await page.getByRole('button',{name:'核对概率与计数'}).click();
  await expect(page.locator('#lawFeedback')).toContainText('检查样本点');
  await answer(page,[2,4,5,6],[4,6],[1,3,5],0);
  await page.getByRole('button',{name:'核对概率与计数'}).click();
  await expect(page.locator('#lawFeedback')).toContainText('减去重复计数');
  await page.getByLabel('相加时重复计数的点数').fill('2');
  await page.getByRole('button',{name:'核对概率与计数'}).click();
  await expect(page.locator('#lawExplanation')).toContainText('3/6 + 3/6 − 2/6 = 4/6');
  await page.getByRole('button',{name:'并集中的 1',exact:true}).focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#lawExplanation')).toBeHidden();
});
test('互斥与不可能事件切换清空答案',async ({page})=>{
  await openLaws(page);
  await page.getByLabel('选择事件').selectOption('1');
  await answer(page,[1,2,3,4,5,6],[],[2,4,6],0);
  await page.getByRole('button',{name:'核对概率与计数'}).click();
  await expect(page.locator('#lawExplanation')).toContainText('两事件互斥');
  await page.getByLabel('选择事件').selectOption('4');
  await expect(page.getByLabel('并集概率分子')).toHaveValue('');
  await answer(page,[2,4,6],[],[1,2,3,4,5,6],0);
  await page.getByRole('button',{name:'核对概率与计数'}).click();
  await expect(page.locator('#lawExplanation')).toContainText('1 − P(A) = 6/6');
  expect(await page.locator('#probabilityLaws').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
});
test('脚本加载失败时保留禁用状态',async ({page})=>{
  await openLaws(page);
  await page.route('**/probability-laws-model.js',route=>route.abort()); await page.reload();
  await expect(page.locator('#lawFeedback')).toContainText('模型未加载');
  await expect(page.getByLabel('选择事件')).toBeDisabled();
  await expect(page.getByRole('button',{name:'核对概率与计数'})).toBeDisabled();
});

test('补充实验默认收起，片段链接和直接地址可打开并聚焦',async ({page})=>{
  await page.setViewportSize({width:320,height:760});
  const independence=page.locator('#eventIndependenceDisclosure');
  const laws=page.locator('#probabilityLawsDisclosure');
  await expect(independence).not.toHaveAttribute('open','');
  await expect(laws).not.toHaveAttribute('open','');
  await expect(page.locator('#eventIndependence')).toBeHidden();
  await expect(page.locator('#probabilityLaws')).toBeHidden();
  await expect(page.locator('.tab')).toHaveCount(5);
  await expect(page.locator('#p1')).toHaveClass(/active/);
  const storedProgress=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort(([left],[right])=>left.localeCompare(right))));

  const eventLink=page.getByRole('link',{name:'用有序结果判断事件独立性'});
  await expect(eventLink).toHaveCSS('min-height','44px');
  await eventLink.focus();
  await page.keyboard.press('Enter');
  await expect(independence).toHaveAttribute('open','');
  await expect(page).toHaveURL(/#eventIndependence$/);
  await expect(independence.locator('summary')).toBeFocused();
  await expect(independence.locator('summary')).toHaveCSS('min-height','44px');
  await expect(independence.locator('summary')).toHaveCSS('outline-width','3px');
  await expect(page.locator('#eventIndependence')).toBeVisible();
  expect(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort(([left],[right])=>left.localeCompare(right))))).toBe(storedProgress);
  await page.keyboard.press('Space');
  await expect(independence).not.toHaveAttribute('open','');
  await expect(page.locator('#eventIndependence')).toBeHidden();

  await page.goto(process.env.KV_PUBLISHED_BASE_URL
    ? new URL('math/high/probability.html#eventIndependence',process.env.KV_PUBLISHED_BASE_URL).href
    : '/math/high/probability.html#eventIndependence');
  await expect(independence).toHaveAttribute('open','');
  await expect(page.locator('#eventIndependence')).toBeVisible();

  await page.goto(process.env.KV_PUBLISHED_BASE_URL
    ? new URL('math/high/probability.html#probabilityLaws',process.env.KV_PUBLISHED_BASE_URL).href
    : '/math/high/probability.html#probabilityLaws');
  await expect(laws).toHaveAttribute('open','');
  await expect(page.locator('#probabilityLaws')).toBeVisible();
  await expect(independence).toHaveAttribute('open','');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
