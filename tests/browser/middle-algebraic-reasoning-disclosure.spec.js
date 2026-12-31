const {test,expect}=require('@playwright/test');

const topic=process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/middle/algebraic-reasoning.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href
  : '/math/middle/algebraic-reasoning.html';

test('the divisibility chain stays ready while the square challenge is discoverable and keyboard expandable',async({page})=>{
  await page.goto(topic);
  await expect(page.locator('#div-number')).toHaveText('1233');
  await expect(page.locator('#div-predict-submit')).toBeEnabled();
  const progress=page.locator('#progress-detail');
  await expect(progress).toContainText('四位数两类 0/2');
  const progressBefore=await progress.innerText();
  const storedProgressBefore=await page.evaluate(()=>localStorage.getItem('kv-math-progress-v2'));

  const disclosure=page.locator('#square-challenge');
  const summary=page.locator('#square-summary');
  await expect(summary).toBeVisible();
  await expect(disclosure).not.toHaveAttribute('open','');
  await expect(page.locator('#square-a')).toBeHidden();

  await page.getByRole('link',{name:'打开平方挑战'}).click();
  await expect(disclosure).not.toHaveAttribute('open','');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(disclosure).toHaveAttribute('open','');
  await expect(page.locator('#square-a')).toBeVisible();
  await expect(page.locator('#square-predict')).toBeEnabled();
  await expect(page.locator('#square-diagram')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(disclosure).not.toHaveAttribute('open','');
  await expect(progress).toHaveText(progressBefore);
  expect(await page.evaluate(()=>localStorage.getItem('kv-math-progress-v2'))).toBe(storedProgressBefore);
});

test('the collapsed summary and active first task fit a 320px viewport',async({page})=>{
  await page.setViewportSize({width:320,height:740});
  await page.goto(topic);
  await expect(page.locator('#div-predict-submit')).toBeEnabled();
  await expect(page.locator('#square-summary')).toBeVisible();
  await expect(page.locator('#square-a')).toBeHidden();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
