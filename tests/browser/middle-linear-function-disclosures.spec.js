const {test,expect}=require('@playwright/test');

const topic=process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/middle/linear-function.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href
  : '/math/middle/linear-function.html';

test('secondary function activities and coordinate reference are discoverable, collapsed and keyboard operable',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(topic);
  await expect(page.locator('#canvas1')).toBeVisible();
  await expect(page.locator('#coordDisplay')).toBeVisible();
  await expect(page.locator('#tab1 .quiz-area')).toBeVisible();

  const disclosures=[
    {panel:'#function-concepts-disclosure',summary:'#function-concepts-summary',content:'#functionConcepts'},
    {panel:'#linear-graph-disclosure',summary:'#linear-graph-summary',content:'#linearGraph'},
    {panel:'#linear-equation-disclosure',summary:'#linear-equation-summary',content:'#linearEquationLink'},
  ];
  for(const disclosure of disclosures){
    const panel=page.locator(disclosure.panel);
    await expect(panel).toBeVisible();
    await expect(panel).not.toHaveAttribute('open','');
    await expect(page.locator(disclosure.summary)).toBeVisible();
    await expect(page.locator(disclosure.content)).toBeHidden();
    await page.locator(disclosure.summary).focus();
    await page.keyboard.press('Enter');
    await expect(panel).toHaveAttribute('open','');
    await expect(page.locator(disclosure.content)).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.keyboard.press('Space');
    await expect(panel).not.toHaveAttribute('open','');
    await expect(page.locator(disclosure.content)).toBeHidden();
  }
});
