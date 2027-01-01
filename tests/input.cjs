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
  await page.tap('#sidebarOpen');
  await page.tap('#featureMenu');
  assert.match(await page.locator('#paneHelp').innerText(), /玩法/);
  await page.tap('#paneHelp');
  assert.equal(await page.innerText('#shortcutTitle'), '触屏玩法');
  assert.match(await page.innerText('.xk-rows'), /连点 5 下/);
  assert.doesNotMatch(await page.innerText('.xk-help'), /Esc|Ctrl|Enter|Tab/);
  await page.tap('.xk-close');
  // 触摸被系统取消、手指划过探测器时，不应点亮光点或切换表情。
  const session = await page.context().newCDPSession(page);
  const send = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints });
  const area = await probe.boundingBox();
  const finger = dy => [{ x: area.x + area.width / 2, y: area.y + area.height / 2 - dy }];
  await send('touchStart', finger(0));
  await send('touchCancel', []);
  await send('touchStart', finger(0));
  for (const dy of [20, 45, 70]) await send('touchMove', finger(dy));
  await send('touchEnd', []);
  assert.equal(await probe.getAttribute('data-charging'), null);
  assert.equal(await probe.getAttribute('data-face'), null);
  for (const face of ['surprise', 'dizzy', 'wink', 'smile']) {
    await probe.tap();
    assert.equal(await probe.getAttribute('data-face'), face);
    assert.equal(await probe.evaluate(transform), 'none');
    assert.notEqual(await page.locator('html').getAttribute('data-input'), 'mouse');
  }
  assert.equal(await page.locator('.effect-overlay').count(), 0);
  assert.equal(await probe.evaluate(el => el.style.getPropertyValue('--charge')), '80%');
  await probe.tap();
  assert.equal(await page.locator('.effect-overlay .falling-emoji').count(), 60);
  assert.equal(await page.locator('#festival-cards-holder .link-card').count(), 10);
  assert.match(await page.innerText('.toast'), /小 G/);
  assert.equal(new URL(page.url()).hash, '#home');
  await page.tap('#sidebarOpen');
  await page.tap('#siteNav a[href="#secret"]');
  await page.locator('.slide.active #trapCard').waitFor();
  assert.equal(await page.locator('.slide.active #festival-cards-holder .link-card').count(), 10);
  await page.tap('#mobileLogo');
  assert.equal(await probe.getAttribute('data-charging'), null);
  await page.waitForTimeout(400);
  assert.equal(await page.locator('#mobileLogo svg').evaluate(transform), 'none');
  await page.tap('#sidebarOpen');
  await page.tap('#appearanceButton');
  await page.tap('#themeSwitch');
  await page.waitForTimeout(450);
  const background = el => getComputedStyle(el).backgroundColor;
  assert.equal(await page.locator('#themeSwitch').evaluate(background),
    await page.locator('#settingsClose').evaluate(background));
  await page.tap('#settingsClose');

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

  await page.tap('#sidebarOpen');
  await page.tap('#siteNav [href="#arcade"]');
  const split = page.locator('[data-cards=arcade] .split-card').first();
  const header = split.locator('.split-header');
  const expanded = () => split.getAttribute('aria-expanded');
  await header.tap();
  assert.equal(await expanded(), 'true');
  assert.equal(await page.locator('.is-desc-open:not(.split-card)').count(), 0);
  assert.equal(await split.locator('.split-sub').textContent(), await split.locator('.split-sub').getAttribute('data-full'));
  await header.tap();
  assert.equal(await expanded(), 'false');
  assert.ok(await split.locator('[data-action=bloxd]').isVisible());
  await header.tap();
  await split.locator('[data-action=bloxd]').tap();
  await page.tap('.boardgames-overlay[open] .boardgames-close');
  assert.equal(await expanded(), 'true');
  await page.tap('.slide.active .slide-title');
  assert.equal(await expanded(), 'false');

  // 从合集标题开始滑动，确认页面滚动且没有展开卡片。
  const rect = await header.boundingBox();
  const point = dy => [{ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 - dy }];
  // Chrome 在惯性滚动中会用首次轻触停止滚动，不派发 click。等滑动真正停止后再测试导航。
  await page.evaluate(() => {
    const scroller = document.querySelector('.slide.active .slide-body');
    window.slideSettled = false;
    scroller.addEventListener('scrollend', () => { window.slideSettled = true; }, { once: true });
  });
  await send('touchStart', point(0));
  assert.equal(await expanded(), 'false');
  for (const dy of [20, 45, 70]) await send('touchMove', point(dy));
  await send('touchEnd', []);
  await page.waitForFunction(() => document.querySelector('.slide.active .slide-body').scrollTop > 0);
  assert.equal(await expanded(), 'false');
  await page.waitForFunction(() => window.slideSettled);
  await page.tap('#mobileLogo');
  await page.tap('.ps-open');
  assert.equal(await page.locator('.ps-kbd').isVisible(), false);
  assert.equal(await page.locator('.ps-hint').isVisible(), false);
  await page.fill('.ps-input', 'Photopea');
  await page.tap('.ps-item:first-child');
  await page.locator('.card-highlight').waitFor();
  assert.equal(await page.locator('.is-desc-open').count(), 0);
  await page.close();
}

async function desktop(browser) {
  const home = await visit(browser, '#home', { viewport: { width: 1440, height: 900 } });
  await home.waitForSelector('.note-link');
  await home.click('#featureMenu');
  await home.click('#paneHelp');
  assert.match(await home.innerText('.xk-help'), /Ctrl/);
  await home.keyboard.press('Escape');
  for (const key of ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a']) {
    await home.keyboard.press(key);
  }
  assert.equal(new URL(home.url()).hash, '#home');
  assert.equal(await home.locator('.effect-overlay .falling-emoji').count(), 60);
  assert.equal(await home.locator('#festival-cards-holder .link-card').count(), 10);
  await home.keyboard.press('b');
  assert.equal(new URL(home.url()).hash, '#tools');
  await home.close();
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
  // 卡片之后是独立的收藏按钮，继续按 Tab 才进入下一张。
  assert.equal(await page.locator('.saved-slot .save-site:focus').count(), 1);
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
