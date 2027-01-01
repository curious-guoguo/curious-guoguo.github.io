// 对照 3840 × 1890 截图窗口与移动版，模拟连续慢帧和手动切换。
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

const pageURL = pathToFileURL(path.resolve(__dirname, '../index.html')).href + '#home';
async function verify(browser, width, height, theme) {
  const mobile = width <= 768;
  const page = await browser.newPage({viewport: {width, height}, deviceScaleFactor: 2, hasTouch: mobile, isMobile: mobile});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(18000);
  await page.route(/^https?:/, route => route.abort());
  await page.addInitScript(theme => {
    localStorage.site_theme = theme;
    localStorage.site_glass = 'full';
    const frame = requestAnimationFrame.bind(window);
    let now = 0;
    window.requestAnimationFrame = fn => fn.name === 'measure' && fn.length === 1 ?
      frame(() => fn(now += 40)) : frame(fn);
  }, theme);
  await page.goto(pageURL);
  await page.waitForSelector('html:not(.starting):not(.first-surface)', {state:'attached'});
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const collect = () => page.evaluate(mobile => {
    const selectors = ['#noteList', '.journal-tools .all-notes', '.destination', '#islandKey', '#askG'];
    return selectors.flatMap(sel => [...document.querySelectorAll(sel)].map(e => {
      const layer = e.matches('.all-notes') ? '::before' : null;
      const c = getComputedStyle(e, layer);
      return {sel, radius:c.borderRadius, image:c.backgroundImage, shadow:c.boxShadow,
        size:[e.offsetWidth,e.offsetHeight], filter:c.backdropFilter};
    }));
  }, mobile);
  const visual = state => state.map(({filter,...style}) => style);
  const expected = await collect();
  assert.ok(expected.some(s=>s.sel==='#askG'));
  assert.ok(expected.length >= (mobile ? 9 : 7));
  for (const item of expected) {
    if (item.sel === '#islandKey') {
      assert.equal(item.image,'none');
      assert.equal(item.shadow,'none');
      assert.equal(item.filter,'none');
      continue;
    }
    assert.notEqual(item.radius, '0px', item.sel);
    assert.notEqual(item.image, 'none', item.sel);
    assert.notEqual(item.shadow, 'none', item.sel);
  }
  await page.evaluate(() => glassQuality.select('auto'));
  await page.waitForFunction(() => document.documentElement.dataset.glass === 'lite');
  const lite = await collect();
  assert.deepEqual(visual(lite), visual(expected));
  assert.ok(lite.every(s => !s.filter.includes('url(')));
  assert.ok(lite.filter(s => s.sel !== '.destination').every(s => s.filter === 'none'));
  for (const mode of ['full','lite','full']) {
    await page.evaluate(m => glassQuality.select(m), mode);
    assert.deepEqual(visual(await collect()), visual(expected));
  }
  await page.emulateMedia({contrast:'more'});
  await page.waitForFunction(() => !document.documentElement.dataset.glass);
  assert.ok((await collect()).every(s => s.filter === 'none'));
  assert.deepEqual(errors, []);
  await page.close();
}
(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    for (const theme of ['light','dark']) {
      await verify(browser, 1920, 945, theme);
      await verify(browser, 390, 844, theme);
    }
    console.log('Glass continuity verified on 2× desktop and mobile in both themes.');
  } finally { await browser.close(); }
})().catch(e => {console.error(e); process.exitCode = 1;});
