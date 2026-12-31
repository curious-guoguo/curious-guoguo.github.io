// 电脑和手机共用液态玻璃设置。只读本地资源，不请求站外内容。
const { strict: assert } = require('node:assert');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('playwright');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

async function verify(browser, mobile) {
  const page = await browser.newPage({
    viewport: {width: mobile ? 390 : 1360, height: 844},
    hasTouch: mobile, isMobile: mobile, reducedMotion: 'reduce'
  });
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.route(/^https?:/, route => route.abort());
  page.setDefaultTimeout(8000);
  await page.goto(url+'#links');
  const bar = '#sidebar';
  const prefix = '#settingsMenu ';
  const setting = mode => page.locator(prefix+'[data-glass-mode="'+mode+'"]');
  const fx = selector => page.locator(selector).first().evaluate(e => getComputedStyle(e).backdropFilter);
  const ready = () => page.waitForSelector('html:not(.starting)', {state: 'attached'});
  const tier = () => page.evaluate(() => document.documentElement.dataset.glass);
  const open = async () => {
    if (mobile) {
      if (!await page.isVisible('#navDrawer')) await page.tap('#sidebarOpen');
      await page.tap('#appearanceButton');
    } else await page.click('#appearanceButton');
    await setting('auto').waitFor({state:'visible'});
  };
  await ready();
  await open();
  assert.equal(await setting('auto').getAttribute('aria-pressed'),'true');
  await setting('lite').click();
  assert.equal(await tier(),'lite');
  await page.reload();
  await page.waitForFunction(() => [...document.querySelectorAll('.glass-effective')].every(el => el.dataset.state === 'lite'));
  await ready();
  assert.equal(await tier(),'lite');
  assert.doesNotMatch(await fx(bar), /url\(/);
  if (mobile) await page.tap('#sidebarOpen');
  await open();
  assert.equal(await setting('lite').getAttribute('aria-pressed'),'true');
  await setting('full').click();
  assert.equal(await page.locator('[data-glass-mode="full"][aria-pressed="true"]').count(),1);
  await page.reload();
  await ready();
  assert.equal(await tier(),'full');
  if (mobile) await page.tap('#sidebarOpen');
  await page.waitForFunction(sel => getComputedStyle(document.querySelector(sel)).backdropFilter.includes('url('),bar);
  assert.match(await fx('[data-cards="links"] .link-card'), /list-rim/);
  const saved = () => page.evaluate(() => localStorage.getItem('site_glass'));
  assert.equal(await saved(),'full');
  await page.emulateMedia({contrast:'more'});
  await page.waitForFunction(() => !document.documentElement.dataset.glass);
  assert.equal(await fx(bar),'none');
  assert.equal(await saved(),'full');
  await page.emulateMedia({contrast:'no-preference'});
  await page.waitForFunction(() => document.documentElement.dataset.glass === 'full');
  await page.evaluate(()=>applyLanguage('fr'));
  await open();
  assert.equal(await setting('full').textContent(),'Complet');
  assert.equal(await page.textContent(prefix+'.glass-effective'),'Effet complet actif');
  await setting('auto').click();
  assert.equal(await saved(),'auto');
  await page.evaluate(()=>applyLanguage('zh'));
  assert.deepEqual(errors, []);
  await page.close();
  console.log(mobile ? '通过手机玻璃设置与透明度偏好' : '通过桌面玻璃设置与透明度偏好');
}

async function verifyLighting(browser) {
  const page = await browser.newPage({ viewport: {width: 1360, height: 840}, hasTouch: true });
  const errors = [];
  page.setDefaultTimeout(6000);
  page.on('pageerror', err => errors.push(err.message));
  await page.route(/^https?:/, route => route.abort());
  await page.addInitScript(() => { localStorage.site_glass = 'full'; });
  await page.goto(url + '#home');
  const root = page.locator('html');
  const beam = page.locator('.contact-light');
  const card = page.locator('.destination').first();
  const state = value => page.waitForFunction(s => [...document.querySelectorAll('.glass-effective')]
    .every(element => element.dataset.state === s && element.textContent.length > 1), value);
  await state('full');
  await card.hover();
  await page.waitForSelector('.contact-light.on');
  assert.equal(await beam.evaluate(el => getComputedStyle(el).pointerEvents), 'none');
  const box = await card.boundingBox();
  const x = box.x + box.width * .7;
  await page.mouse.move(x, box.y + 8);
  await page.waitForFunction(x => {
    const box = document.querySelector('.contact-light').getBoundingClientRect();
    return Math.abs(x - box.x - box.width / 2) < 2;
  }, x);
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.waitForSelector('.contact-light.on', { state:'detached' });
  await card.hover();
  assert.equal(await beam.isVisible(), false);
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.evaluate(() => glassQuality.select('auto'));
  await root.evaluate(el => { el.dataset.glass = 'lite'; });
  await state('saving');
  await card.hover();
  assert.equal(await beam.isVisible(), false);
  await root.evaluate(el => { el.dataset.glass = 'full'; });
  await state('full');
  await page.emulateMedia({contrast:'more'});
  await state('reduced');
  assert.equal(await beam.isVisible(), false);
  await page.emulateMedia({contrast:'no-preference'});
  await state('full');
  await page.evaluate(() => glassQuality.select('full'));
  const session = await page.context().newCDPSession(page);
  await session.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[{x, y:box.y + 18}]});
  await page.waitForSelector('.contact-light.on');
  await session.send('Input.dispatchTouchEvent', {type:'touchCancel', touchPoints:[]});
  await page.waitForSelector('.contact-light.on', {state:'detached'});
  assert.deepEqual(errors, []);
  await page.close();
  console.log('触点、指针、自动模式状态与动态偏好检查通过');
}

async function compatibility(browser) {
  for (const state of ['soft','unavailable']) {
    const page = await browser.newPage({ viewport: { width: 1240, height: 720 } });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.route(/^https?:/, route => route.abort());
    page.setDefaultTimeout(6500);
    await page.addInitScript(test => {
      localStorage.site_glass = 'full';
      if (test === 'soft') Object.defineProperty(window, 'SVGFEDisplacementMapElement', { value: undefined });
      else {
        const supports = CSS.supports.bind(CSS);
        CSS.supports = (...args) => !args[0].includes('backdrop-filter') && supports(...args);
      }
    }, state);
    await page.goto(url + '#home');
    await page.click('#appearanceButton');
    const message = page.locator('#settingsMenu .glass-effective');
    await message.waitFor({state:'visible'});
    assert.equal(await message.getAttribute('data-state'), state);
    const buttons = page.locator('#settingsMenu [data-glass-mode]');
    assert.equal(await buttons.count(), state === 'soft' ? 3 : 0);
    assert.deepEqual(errors, []);
    await page.close();
  }
  console.log('背景模糊与折射不可用时的提示检查通过');
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    await verify(browser,false);
    await verify(browser,true);
    await verifyLighting(browser);
    await compatibility(browser);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
