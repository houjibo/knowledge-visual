const {test,expect}=require('@playwright/test');

const topic=process.env.KV_PUBLISHED_BASE_URL
  ? new URL('computer/middle/message-transfer.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href
  : '/computer/middle/message-transfer.html';

test('message transfer stays ready while HTTP evidence is discoverable and keyboard expandable',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(topic);
  await expect(page.locator('#sender-bytes')).toHaveText('41 49 21');
  await expect(page.locator('#prediction')).toBeEnabled();
  await expect(page.locator('#step-button')).toBeDisabled();
  const progressStatus=page.locator('#progress-status');
  await expect(progressStatus).toContainText('0/3');
  const progressBefore=await progressStatus.innerText();

  await page.getByRole('link',{name:'比较网页协议与呈现'}).click();
  const disclosure=page.locator('#httpEvidence');
  const summary=page.locator('#httpEvidenceSummary');
  await expect(summary).toBeVisible();
  await expect(summary).toBeInViewport();
  await expect(disclosure).not.toHaveAttribute('open','');
  await expect(page.locator('#httpFields')).toBeHidden();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(disclosure).toHaveAttribute('open','');
  await expect(page.locator('#httpFields')).toBeVisible();
  await expect(page.getByRole('heading',{name:'比较网页协议与呈现'})).toBeVisible();
  await page.keyboard.press('Space');
  await expect(disclosure).not.toHaveAttribute('open','');
  await expect(page.locator('#httpFields')).toBeHidden();
  await expect(progressStatus).toHaveText(progressBefore);
});
