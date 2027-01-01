// 通过控件下的斜纹比较实际像素。默认用 Chrome 模拟兼容路径，可另选 webkit 和 firefox。
const assert = require('node:assert/strict');
const path = require('node:path');
const engines = require('playwright');
const root = path.resolve(__dirname, '..');
const origin = 'https://homepage.test';
const requested = process.argv.slice(2);

async function pixels(page, host) {
  const layer = page.locator(host + ' > .glass-sample').first();
  await layer.waitFor({ state: 'visible' });
  await page.waitForFunction(sel => {
    const el = document.querySelector(sel + ' > .glass-sample');
    return el.style.getPropertyValue('--wave-image').includes('gradient') && el.style.clipPath;
  }, host);
  await page.waitForTimeout(240);
  const { x, y, width, height } = await layer.boundingBox();
  const clip = { x: Math.ceil(x), y: Math.ceil(y), width: Math.floor(width) - 1, height: Math.floor(height) - 1 };
  const shot = async () => (await page.screenshot({ clip })).toString('base64');
  const actual = await shot();
  const style = await layer.evaluate(el => {
    const before = el.style.filter;
    el.style.filter = before.replace(/url\(.+?\)/g, '').trim();
    return before;
  });
  assert.match(style, /url\(/);
  await page.waitForTimeout(100);
  const flat = await shot();
  await layer.evaluate(el => { el.style.opacity = '0'; });
  await page.waitForTimeout(100);
  const underneath = await shot();
  await layer.evaluate((el, filter) => { el.style.filter = filter; el.style.opacity = ''; }, style);
  const diff = await page.evaluate(async data => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const images = [];
    for (const src of data) {
      const img = new Image();
      img.src = 'data:image/png;base64,' + src;
      await img.decode();
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);
      images.push(ctx.getImageData(0, 0, canvas.width, canvas.height).data);
    }
    const w = canvas.width, h = canvas.height;
    function average(y1, y2, inset, end, other = 1) {
      let total = 0, count = 0;
      for (let y = y1; y < y2; y++) for (let x = inset; x < end; x++) {
        const start = (y * w + x) * 4;
        for (let i = start; i < start + 3; i++) {
          total += Math.abs(images[0][i] - images[other][i]);
          count++;
        }
      }
      return Math.round(total / count * 10) / 10;
    }
    const mid = Math.floor(h / 2);
    const inset = Math.min(32, Math.floor(w/3));
    return { edge: average(3, 10, inset, w-inset), middle: average(mid - 2, mid + 3, inset, w-inset),
      corner: average(0, 3, 0, 3, 2) };
  }, [actual, flat, underneath]);
  console.log(host, diff);
  assert.ok(diff.edge > 3 && diff.edge > diff.middle * 2, '折射应集中于边缘');
  if (host === '#sidebar' && page.viewportSize().width<=960) {
    assert.ok(Math.abs(x)<=1,'手机菜单铺满全屏');
    assert.equal(await layer.evaluate(el => parseFloat(getComputedStyle(el).borderTopLeftRadius)),0);
    assert.ok(Math.abs((await layer.boundingBox()).height-page.viewportSize().height)<2);
  } else {
    if (host === '#sidebar') {
      assert.ok(Math.abs(x-18)<=1,'电脑侧栏浮在左侧');
      assert.ok(await layer.evaluate(el=>parseFloat(getComputedStyle(el).borderTopLeftRadius)>=24));
      const box=await layer.boundingBox();
      assert.ok(box.height<page.viewportSize().height-16 && Math.abs(box.y*2+box.height-page.viewportSize().height)<2);
    }
    assert.ok(diff.corner < 2, '圆角外不应出现方形图层');
  }
}

async function exercise(browser, engine) {
  const page = await browser.newPage({
    viewport: { width: 1220, height: 800 }, reducedMotion: 'reduce', colorScheme: 'dark'
  });
  page.setDefaultTimeout(11000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(simulate => {
    localStorage.site_glass = 'full';
    localStorage.site_lang = 'zh';
    if (simulate) {
      const supports = CSS.supports.bind(CSS);
      CSS.supports = (...args) => args[0] === '-webkit-backdrop-filter' || supports(...args);
    }
  }, engine === 'chromium');
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const file = path.resolve(root, url.pathname.slice(1) || 'index.html');
    assert.ok(file.startsWith(root + path.sep));
    return route.fulfill({ path: file });
  });
  await page.goto(origin + '/#home');
  await page.waitForSelector('html[data-refraction="wallpaper"]:not(.starting):not(.first-surface)');
  await page.addStyleTag({ content: '.bg-base::after {background-image:repeating-linear-gradient(32deg,#031132 0 11px,#eeffff 11px 22px) !important;}' });
  await page.evaluate(() => window.dispatchEvent(new Event('resize')));
  assert.equal(await page.locator('#settingsMenu .glass-effective').getAttribute('data-state'), 'wallpaper');
  await pixels(page, '#sidebar');
  await page.hover('#siteNav .active');
  await page.waitForFunction(()=>document.getElementById('sidebar').offsetWidth>200);
  await pixels(page, '#sidebar');
  await page.mouse.move(800,10);
  await pixels(page, '.destination');
  await page.click('#appearanceButton');
  assert.equal(await page.locator('#settingsMenu .glass-sample:visible').count(),0);
  assert.equal((await page.locator('.settings-options').boundingBox()).height,800);
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#sidebarOpen');
  await pixels(page, '#sidebar');
  await page.click('#appearanceButton');
  assert.equal(await page.locator('#settingsMenu .glass-sample:visible').count(),0);
  await pixels(page, '#sidebar');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#sidebarOpen:focus');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const card = page.locator('.destination').first();
  await card.hover();
  await page.waitForSelector('.destination .sample-light.on');
  await page.mouse.move(0, 0);
  await page.waitForSelector('.sample-light.on', { state: 'hidden' });
  await page.evaluate(() => window.glassQuality.select('lite'));
  await card.hover();
  await page.mouse.move(6, 2);
  await card.hover();
  assert.equal(await card.evaluate(el => el.matches('.lit') || !!el.style.getPropertyValue('--gx')), false);
  assert.equal(await page.locator('.contact-light.on').count(), 0);
  assert.equal(await page.locator('.glass-sample:visible').count(), 0);
  await page.evaluate(() => window.glassQuality.select('full'));
  await page.click('#sidebarOpen');
  await page.waitForSelector('#navDrawer[open] .sidebar > .glass-sample');
  assert.equal(await page.locator('#sidebar > .glass-sample:visible').count(),1);
  assert.match(await page.locator('#sidebar > .glass-sample').evaluate(el => el.style.filter), /sidebar-rim/);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#sidebar > .glass-sample',{state:'hidden'});
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.evaluate(() => { document.documentElement.dataset.ambient = 'still'; });
  await page.waitForFunction(() => {
    const tide = document.querySelector('.bg-base').getAnimations({ subtree: true }).find(a => a.animationName === 'tide');
    const probe = document.getElementById('littleG');
    return tide?.playState === 'paused' && tide.currentTime > 0 &&
      getComputedStyle(probe).animationPlayState === 'paused' && getComputedStyle(probe, '::after').animationName === 'none';
  });
  await page.click('#siteNav a[href="#links"]');
  await page.locator('.slide.active .link-card').first().hover();
  await page.waitForSelector('.slide.active .link-card > .glass-sample');
  assert.equal(await page.locator('.link-card > .glass-sample').count(), 1);
  await page.waitForFunction(() => {
    function tide(el) { return el?.getAnimations({ subtree: true }).find(a => a.animationName === 'tide'); }
    const copy = tide(document.querySelector('.link-card .glass-sample'));
    const wave = tide(document.querySelector('.bg-base'));
    return copy?.playState === 'paused' && Math.abs(wave.currentTime - copy.currentTime) < 2;
  });
  await page.evaluate(() => { delete document.documentElement.dataset.ambient; });
  await page.waitForFunction(() => {
    const wave = document.querySelector('.bg-base').getAnimations({ subtree: true }).find(a => a.animationName === 'tide');
    return wave?.playState === 'running';
  });
  await page.click('#siteNav a[href="#home"]');
  await page.waitForSelector('.slide.home.active');
  await page.waitForFunction(() => {
    const bg = document.querySelector('.bg-base');
    const wallpaper = getComputedStyle(bg, '::after');
    const layers = [...document.querySelectorAll('.slide.active .glass-sample')].filter(layer => layer.offsetWidth);
    return layers.length > 3 && layers.every(layer => {
      const rect = layer.getBoundingClientRect();
      const x = parseFloat(layer.style.getPropertyValue('--wave-x'));
      const y = parseFloat(layer.style.getPropertyValue('--wave-y'));
      return Math.abs(rect.left + x - parseFloat(wallpaper.left)) < 1 &&
        Math.abs(rect.top + y - parseFloat(wallpaper.top)) < 1;
    });
  });
  assert.equal(await page.locator('.link-card > .glass-sample').count(), 0);
  assert.deepEqual(errors, []);
  console.log(engine, '壁纸折射、圆角裁切、触点光带和档位切换通过');
  await page.close();
}

(async () => {
  for (const engine of requested.length ? requested : ['chromium']) {
    console.log('测试', engine);
    const browser = await engines[engine].launch({ headless: true, ...(engine === 'chromium' ? { channel: 'chrome' } : {}) });
    try { await exercise(browser, engine); }
    finally { await browser.close(); }
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
