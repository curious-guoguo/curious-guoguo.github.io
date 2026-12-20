const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
const errors = [];
async function visit(browser, hash, options) {
  const page = await browser.newPage({ locale: 'zh-CN', reducedMotion: 'reduce', ...options });
  page.setDefaultTimeout(8000);
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/^https?:/, route => route.abort());
  await page.goto(url + hash);
  return page;
}

async function touch(browser) {
  const page = await visit(browser, '#home', {
    isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 }
  });
  const transform = el => getComputedStyle(el).transform;
  const probe = page.locator('#littleG');
  await page.waitForSelector('.note-link');
  for (const face of ['surprise', 'dizzy', 'wink', 'smile']) {
    await probe.tap();
    assert.equal(await probe.getAttribute('data-face'), face);
    assert.equal(await probe.evaluate(transform), 'none');
    assert.notEqual(await page.locator('html').getAttribute('data-input'), 'mouse');
  }
  await page.tap('#siteLogo');
  await page.waitForTimeout(400);
  assert.equal(await page.locator('#siteLogo img').evaluate(transform), 'none');
  await page.tap('#themeSwitch');
  await page.waitForTimeout(450);
  const background = el => getComputedStyle(el).backgroundColor;
  assert.equal(await page.locator('#themeSwitch').evaluate(background),
    await page.locator('#settingsMenu summary').evaluate(background));

  await page.tap('[data-count=tools]');
  const link = page.locator('[data-cards=tools] a.link-card').first();
  // 在 click 捕获阶段检查焦点是否已经误开预览，拦截跳转以留在测试页。
  await link.evaluate(el => {
    window.previews = [];
    el.addEventListener('click', event => {
      event.preventDefault();
      window.previews.push(el.classList.contains('is-desc-open'));
    }, true);
  });
  await link.tap();
  await page.waitForTimeout(450);
  assert.deepEqual(await page.evaluate(() => window.previews), [false]);
  assert.equal(await link.evaluate(transform), 'none');

  await page.tap('#mobileBottomNav [href="#arcade"]');
  const split = page.locator('[data-cards=arcade] .split-card').first();
  const header = split.locator('.split-header');
  const expanded = () => split.getAttribute('aria-expanded');
  await header.tap();
  assert.equal(await expanded(), 'true');
  assert.equal(await page.locator('.is-desc-open').count(), 0);
  await header.tap();
  assert.equal(await expanded(), 'false');
  await header.tap();
  await split.locator('[data-action=bloxd]').tap();
  await page.tap('.boardgames-overlay[open] .boardgames-close');
  assert.equal(await expanded(), 'true');
  await page.tap('.slide.active .slide-title');
  assert.equal(await expanded(), 'false');

  // 从合集标题开始滑动，确认页面滚动且没有展开卡片。
  const session = await page.context().newCDPSession(page);
  const rect = await header.boundingBox();
  const point = dy => [{ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 - dy }];
  const send = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints });
  await send('touchStart', point(0));
  assert.equal(await expanded(), 'false');
  for (const dy of [20, 45, 70]) await send('touchMove', point(dy));
  await send('touchEnd', []);
  await page.waitForFunction(() => document.querySelector('.slide.active .slide-body').scrollTop > 0);
  assert.equal(await expanded(), 'false');
  await page.tap('#siteLogo');
  await page.tap('.ps-open');
  await page.fill('.ps-input', 'Photopea');
  await page.tap('.ps-item:first-child');
  await page.locator('.card-highlight').waitFor();
  assert.equal(await page.locator('.is-desc-open').count(), 0);
  await page.close();
}

async function desktop(browser) {
  const page = await visit(browser, '#tools', { viewport: { width: 1440, height: 900 } });
  const link = page.locator('[data-cards=tools] a.link-card').first();
  const preview = () => link.evaluate(el => el.classList.contains('is-desc-open'));
  await link.hover();
  assert.equal(await preview(), true);
  const desc = link.locator('[data-full]');
  assert.equal(await desc.textContent(), await desc.getAttribute('data-full'));
  // 带触屏的电脑上，手指和合成鼠标事件也不能打开说明。
  await link.dispatchEvent('pointerover', { pointerType: 'touch' });
  await link.dispatchEvent('mouseover');
  await link.focus();
  assert.equal(await preview(), false);
  await page.mouse.move(1, 1);
  await link.hover();
  assert.equal(await preview(), true);
  await page.mouse.move(1, 1);
  assert.equal(await preview(), false);
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('.link-card.is-desc-open:focus').count(), 1);
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    await touch(browser);
    await desktop(browser);
    assert.deepEqual(errors, []);
    console.log('Touch, swipe, mouse and keyboard checks passed');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
