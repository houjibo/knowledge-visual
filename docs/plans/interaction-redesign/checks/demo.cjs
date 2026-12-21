// Standalone document attachment. Run from a checkout with Playwright installed.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const http = require('node:http');
const dir = path.join(__dirname, '..', 'demo');
const prefix = '/preview/knowledge-visual/';
const allowed = { 'lever.htm':'text/html', 'lever.js':'text/javascript', 'lever.css':'text/css', 'lever-model.js':'text/javascript' };
const server = http.createServer((req, res) => {
  const filename = req.url.slice(prefix.length);
  if (!req.url.startsWith(prefix) || !Object.hasOwn(allowed, filename)) return res.writeHead(404).end();
  res.writeHead(200, {'Content-Type':allowed[filename]+'; charset=utf-8'});
  res.end(fs.readFileSync(path.join(dir, filename)));
});
const errors = [];
const screenshot = async (page, name) => {
  if (!process.env.KV_SHOTS) return;
  fs.mkdirSync(process.env.KV_SHOTS, {recursive:true});
  await page.screenshot({path:path.join(process.env.KV_SHOTS, name + '.png'), fullPage:true, animations:'disabled'});
};
async function session(browser, url, width, {touch = false, reduced = true} = {}) {
  const page = await browser.newPage({
    viewport:{width, height:800}, hasTouch:touch, isMobile:touch,
    reducedMotion:reduced ? 'reduce' : 'no-preference'
  });
  page.setDefaultTimeout(4000);
  page.on('pageerror', err => errors.push(err.message));
  page.on('request', req => {
    if (!req.url().startsWith('file:') && !req.url().startsWith('http://127.0.0.1:')) errors.push(req.url());
  });
  await page.goto(url);
  await page.waitForSelector('#lab');
  return page;
}
async function checkLayout(page, title) {
  const result = await page.evaluate(() => ({
    document:document.documentElement.scrollWidth - innerWidth,
    panel:panel.scrollWidth-panel.clientWidth, board:scene.getBoundingClientRect().width,
    buttons:[...document.querySelectorAll('#panel button')].filter(b=>b.offsetWidth && (b.offsetWidth < 43.9 || b.offsetHeight < 43.9)).map(b=>b.innerText)
  }));
  assert.ok(result.document <= 0 && result.panel <= 1 && result.board > 250, title + ' ' + JSON.stringify(result));
  assert.deepEqual(result.buttons, [], title);
}
async function play(page, width) {
  const click = key => page.locator(key).click();
  const text = key => page.locator(key).innerText();
  const choice = i => click('[data-position="' + i + '"]');
  await checkLayout(page, 'initial');
  assert.equal(await text('#indicator'), '未松手');
  assert.equal(await page.isVisible('#why'), false);
  assert.equal((await page.textContent('#formula')).trim(), '');
  assert.ok(await page.locator('.choice').last().evaluate(el => el.getBoundingClientRect().bottom <= innerHeight));
  const chars = await page.evaluate(()=>Array.from(document.body.innerText.replace(/\s/gu,'')).length);
  console.log('viewport',width,'initial characters',chars);
  if ([1280,320].includes(width)) await screenshot(page, 'start-' + width);
  await click('#free');
  assert.match(await text('#leftReading'), /3 N/);
  await click('#guided');
  assert.equal(await text('#indicator'), '未松手');
  await click('#help');
  assert.ok(await page.isVisible('dialog'));
  await page.keyboard.press('Escape');
  assert.ok(await page.isHidden('dialog'));
  await page.focus('[data-prediction=right]');
  await page.keyboard.press('Enter');
  assert.equal(await text('#indicator'), '左端下沉');
  assert.match(await text('.sub'), /右端下沉/);
  assert.equal(await page.isDisabled('#next'), true);
  assert.match(await page.textContent('#formula'), /1\.6 N·m[\s\S]*1\.2 N·m/);
  await checkLayout(page, 'balance');
  await click('#why summary');
  const bars = await page.evaluate(()=>[barLeft.offsetWidth,barRight.offsetWidth]);
  assert.ok(Math.abs(bars[0]*.75 - bars[1]) <= 1);
  await click('#why summary');
  await page.evaluate(()=>window.scrollTo(0,0));
  if (width === 390) await screenshot(page,'adjust-390');
  await page.focus('[data-position="4"]');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await text('#indicator'), '保持平衡');
  assert.ok(await page.isEnabled('#next'));
  assert.ok(await page.locator('[data-position="3"]').evaluate(el=>document.activeElement===el));
  await page.keyboard.press('ArrowLeft');
  assert.equal(await text('#indicator'),'右端下沉');
  assert.ok(await page.isDisabled('#next'));
  await choice(3);
  await click('#next');
  await checkLayout(page,'transfer');
  if (width <= 390) assert.ok(await page.locator('#verify').evaluate(el=>el.getBoundingClientRect().bottom <= innerHeight+1));
  if (width === 390) await screenshot(page,'transfer-390');
  assert.ok(await page.isDisabled('#verify'));
  assert.equal(await text('#indicator'),'未松手');
  await choice(4);
  await click('[data-reason=force]');
  await click('#verify');
  assert.match(await text('#response'),/往支点/);
  assert.ok(await page.isDisabled('#verify'));
  await choice(2);
  assert.equal(await text('#indicator'),'未松手');
  assert.ok(await page.isHidden('#response'));
  await click('#verify');
  assert.match(await text('#response'),/位置对了/);
  await choice(2);
  await click('[data-reason=force]');
  assert.ok(await page.isDisabled('#verify'));
  await choice(1);
  await choice(2);
  assert.ok(await page.isDisabled('#verify'));
  await click('#free');
  await click('#guided');
  assert.match(await text('#response'),/位置对了/);
  await choice(2);
  await click('[data-reason=force]');
  assert.ok(await page.isDisabled('#verify'));
  await choice(1);
  await choice(2);
  assert.ok(await page.isDisabled('#verify'));
  await click('[data-reason=moments]');
  await click('#verify');
  assert.match(await text('.summary'),/第 3 次答对/);
  assert.match(await text('.summary'),/首答.*第 4 格/);
  await checkLayout(page,'complete');
  await click('#playMore');
  await checkLayout(page,'free');
  const set = (field,step) => click(`[data-field="${field}"][data-step="${step}"]`);
  await set('left',1);
  assert.match(await text('#prizes'), /1 种/);
  await set('left',-1);
  await set('left',1);
  assert.match(await text('#prizes'), /1 种/);
  assert.match(await text('#response'), /已收过/);
  await set('left',-1);
  await set('right',-1);
  assert.match(await text('#prizes'), /2 种/);
  await set('forceL',1);
  await set('forceR',1);
  assert.match(await text('#prizes'), /3 种/);
  assert.match(await text('#response'),/集齐/);
  if (width===1280) await screenshot(page,'free-1280');
  await click('#restart');
  assert.match(await text('#prizes'), /0 种/);
  await click('#guided');
  assert.ok(await page.isVisible('#playMore'));
  await click('#restart');
  assert.equal(await text('#indicator'), '未松手');
  await click('[data-prediction=left]');
  assert.match(await text('.sub'), /猜对/);
  await choice(3);
  await click('#next');
  await choice(2);
  await click('[data-reason=moments]');
  await click('#verify');
  assert.match(await text('.summary'),/一次答对/);
  assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage)), []);
}
async function drag(page, touch) {
  // Map from the actual illustration to CSS pixels, with no dependence on device scale.
  const coords = selector => page.locator(selector).evaluate(el=>{
    const b = el.getBoundingClientRect();
    return {x:b.left+b.width/2, y:b.top+b.height/2};
  });
  if (touch) await page.tap('[data-prediction=even]');
  else await page.click('[data-prediction=even]');
  await page.waitForFunction(() => !document.querySelector('#moving').getAnimations().length);
  const from = await coords('#left .sprite');
  const to = await coords('[data-side=left][data-hole="3"]');
  if (touch) {
    const client = await page.context().newCDPSession(page);
    const send = (type, points) => client.send('Input.dispatchTouchEvent', {type, touchPoints:points});
    await send('touchStart', [from]);
    await send('touchMove', [{x:to.x,y:from.y}]);
    await send('touchCancel', []);
    assert.match(await page.innerText('#leftReading'), /4 格/);
    await send('touchStart', [from]);
    await send('touchMove', [{x:to.x,y:from.y}]);
    await send('touchEnd', []);
    await client.detach();
  } else {
    await page.mouse.move(from.x,from.y);
    await page.mouse.down();
    await page.mouse.move(to.x,from.y,{steps:6});
    await page.mouse.up();
  }
  assert.ok(await page.isEnabled('#next'), 'dropped on slot 3');
  await page.click('[data-side=left][data-hole="2"]');
  assert.equal(await page.innerText('#indicator'), '右端下沉');
  await page.click('#free');
  await page.click('[data-side=right][data-hole="5"]');
  assert.match(await page.innerText('#rightReading'), /5 格/);
}
(async () => {
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const url = 'http://127.0.0.1:' + server.address().port + prefix + 'lever.htm';
  let browser;
  try {
    browser = await chromium.launch({executablePath: process.env.KV_CHROMIUM_PATH || undefined});
    console.log('Chromium', browser.version());
    for (const width of [1280, 800, 390, 320]) {
      const p = await session(browser, url, width, {touch:width<600});
      await play(p,width);
      await p.close();
    }
    const short = await session(browser,url,320,{touch:true});
    await short.setViewportSize({width:320,height:640});
    await short.tap('[data-prediction=left]');
    assert.ok(await short.locator('#response').evaluate(el=>el.getBoundingClientRect().bottom <= innerHeight));
    await short.tap('[data-position="3"]');
    await short.tap('#next');
    assert.ok(await short.locator('#verify').evaluate(el=>el.getBoundingClientRect().bottom <= innerHeight+1));
    await short.close();
    for (const touch of [false,true]) {
      const p = await session(browser, url, touch ? 320 : 1280, {touch,reduced:touch});
      await drag(p,touch);
      await p.close();
    }
    for (const file of [path.join(dir,'lever.htm'), ...process.argv.slice(2)]) {
      const p = await session(browser,pathToFileURL(path.resolve(file)).href,390);
      await p.context().setOffline(true);
      await p.reload();
      await play(p,390);
      await p.close();
    }
    for (const resource of ['lever-model.js','lever.js']) {
      const p = await browser.newPage();
      await p.route('**/'+resource,r=>r.abort());
      await p.goto(url);
      assert.ok(await p.isVisible('#fallback') && await p.isHidden('#lab') && await p.isDisabled('#free'));
      await p.close();
    }
    assert.deepEqual(errors, []);
    console.log('HTTP, file, keyboard, mouse, touch, state, reset and missing scripts passed.');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
