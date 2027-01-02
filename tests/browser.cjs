// 可选的离线浏览器回归测试。使用 Playwright 和本机 Chrome，不访问外部服务。
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('playwright');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

async function run(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const errors = [];
  page.setDefaultTimeout(8000);
  page.setDefaultNavigationTimeout(45000);
  page.on('pageerror', error => errors.push(error.message));
  await page.route(/^https?:/, route => route.abort());
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async text => { window.lastCopy = text; } }
    });
  });
  const count = selector => page.locator(selector).count();
  const text = selector => page.locator(selector).textContent();
  const key = value => page.keyboard.press(value);
  const current = section => page.waitForURL(url + '#' + section);
  const click = selector => page.locator(selector).click();
  await page.goto(url + '#home');
  const totals = await page.evaluate(() => {
    const { arcade, tools, links } = SITE_DATA.cards;
    return [arcade.length + tools.length + links.length, arcade.length, tools.length, links.length];
  });
  assert.equal(await count('.slide'), 8);
  assert.equal(await count('[data-cards] .link-card, .vote-card, .giscus script'), 0);
  const name = 'curious-guoguo';
  for (const selector of ['.hero-title .grad']) {
    assert.equal(await text(selector), name);
    assert.match(await page.locator(selector).evaluate(el => getComputedStyle(el, '::after').content), /™/);
  }
  assert.equal(await page.title(), name + ' | 首页');
  assert.ok((await text('.copyright')).endsWith(name));
  assert.equal(await text('#journalTitle span'), '文章');
  await key('2');
  assert.equal(await count('.giscus script'), 1);
  await key('3');
  assert.equal(await count('.vote-card'), 3);
  await key('2');
  assert.equal(await count('.giscus script'), 1);
  await key('1');
  assert.equal(await count('[data-cards] .link-card'), 0);
  const versionStamp = await page.evaluate(() => SITE_DATA.version + ' · ' + SITE_DATA.updated);
  assert.equal(await text('.version-stamp'), versionStamp);
  for (const [width, height] of [[1280, 720], [1920, 1080], [2560, 1080], [2560, 1440], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    const layout = await page.evaluate(() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      const body = document.querySelector('.hero-body');
      return {
        gutter: rect('#sidebar').left,
        gapBetween: rect('.journal').top - rect('.collection').bottom,
        aligned: ['left','right'].every(edge=>Math.abs(rect('.destinations')[edge] - rect('#noteList')[edge])<1),
        cards: [...document.querySelectorAll('.destination')].map(el=>el.getBoundingClientRect().top),
        notes: [...document.querySelectorAll('#noteList .note-link')].map(el=>el.getBoundingClientRect().left),
        left: rect('.destinations').left - rect('.page-host').left,
        right: innerWidth - rect('.home-footer').right,
        gap: rect('.illustration img').left - rect('.grad').right,
        overflow: body.scrollWidth - body.clientWidth,
        articles: rect('#noteList').bottom
      };
    });
    assert.equal(layout.gutter,18,'沿用浮动侧栏左侧间距 '+width);
    assert.ok(layout.gapBetween >= 18 && layout.aligned && layout.cards.length===3 && new Set(layout.cards).size===1 &&
      layout.notes.length===6 && new Set(layout.notes).size===2,
      '三组站点在上，六篇文章分两列在下，左右对齐 ' + width + ' ' + JSON.stringify(layout));
    assert.ok(layout.left > 0 && Math.abs(layout.left - layout.right) < 1, '侧栏右侧正文两边留白相等');
    assert.ok(layout.gap > 0 && layout.overflow <= 1 && layout.articles <= height + 1, '首页六篇文章布局 ' + width + ' ' + JSON.stringify(layout));
    assert.equal(await count('.home-footer .directory-link'),0);
    assert.equal(await count('.side-tools > button, #siteNav > :is(a,button), .side-actions > button'),15);
    assert.equal(await count('.journal-tools [data-article]:visible'),4);
  }
  assert.match(await text('.collection-total'), new RegExp(totals[0]));
  assert.ok(await page.locator('.illustration img').evaluate(img => img.naturalWidth > 0));
  const probe = page.locator('#littleG');
  assert.match(await probe.getAttribute('aria-label'), /小 G/);
  assert.equal(await probe.evaluate(el => getComputedStyle(el, '::after').animationName), 'none');
  await probe.focus();
  await key('Enter');
  assert.equal(await probe.getAttribute('data-face'), 'surprise');
  await key('Space');
  assert.equal(await probe.getAttribute('data-face'), 'dizzy');
  await click('#littleG');
  assert.equal(await probe.getAttribute('data-face'), 'wink');
  const counts = await page.locator('.destination .quantity').allTextContents();
  assert.deepEqual(counts.map(x => parseInt(x, 10)), totals.slice(1));
  // 推荐不应排除任何文章。目录仍用于按分类阅读。
  assert.equal(await count('.note-link'), 6);
  assert.equal(await text('#allNotes span'), '神秘文章');
  assert.equal(await page.getAttribute('#allNotes','data-hint'),'全部 6 篇');
  assert.equal(await count('.journal a, .reader a, .project a'), 0);
  const homeOrbit = () => page.locator('.illustration .orbit').evaluate(el => getComputedStyle(el).transform);
  const initialOrbit = await homeOrbit();
  await click('.note-link:first-child');
  assert.equal(await count('.reader[open]'), 1);
  assert.equal(await text('#noteTitle'), await text('.note-link:first-child .note-long'));
  await click('#readerIndex');
  await click('.directory-entry[data-id="draw"]');
  assert.equal(await text('#noteIndex'), '1 / 6');
  await key('ArrowLeft');
  assert.equal(await text('#noteIndex'), '6 / 6');
  await key('ArrowRight');
  assert.equal(await count('#pickScope option'), totals.length);
  await page.selectOption('#pickScope', 'links');
  const firstPick = await text('#pickTitle');
  await click('#drawAgain');
  assert.notEqual(await text('#pickTitle'), firstPick);
  assert.equal(await text('#pickSection'), '友情链接');
  assert.ok(await page.evaluate(() => SITES.links.some(card =>
    tx(card.title) === document.getElementById('pickTitle').textContent &&
    tx(card.desc) === document.getElementById('pickDescription').textContent)));
  await key('ArrowRight');
  assert.equal(await text('#noteIndex'), '2 / 6');
  const homeGreeting = await text('.pc-greet');
  await page.focus('#guideTime');
  await key('Home');
  assert.equal(await text('#demoGreeting'), '夜深了');
  for (const [minute, greeting] of [[300, '早上好'], [660, '下午好'], [1080, '晚上好']]) {
    await page.locator('#guideTime').evaluate((el, m) => { el.value = m - 1; }, minute);
    await key('ArrowRight');
    assert.equal(await text('#demoGreeting'), greeting);
    assert.equal(await text('#demoTime'), String(minute / 60).padStart(2, '0') + ':00');
    assert.equal(await text('#noteIndex'), '2 / 6');
  }
  assert.equal(await text('.pc-greet'), homeGreeting);
  await click('#timeNow');
  assert.ok(await page.evaluate(() => {
    const now = new Date();
    return Math.abs(Number(document.getElementById('guideTime').value) - now.getHours() * 60 - now.getMinutes()) <= 1;
  }));
  await click('#nextNote');
  assert.equal(await text('#noteIndex'), '3 / 6');
  await click('#noteThemes [data-theme="light"]');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  assert.equal(await page.evaluate(() => localStorage.getItem('site_theme')), 'light');
  await click('#noteThemes [data-theme="auto"]');
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForSelector('html:not([data-theme])');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.waitForSelector('html[data-theme="light"]');
  await click('#noteThemes [data-theme="dark"]');
  assert.equal(await count('#settingsMenu [data-theme="dark"][aria-pressed="true"]'), 1);
  assert.equal(await page.locator('html').getAttribute('data-theme'), null);
  await click('#readerIndex');
  assert.equal(await count('.directory-entry'), 6);
  await page.waitForSelector('.directory-entry[data-id="theme"]:focus');
  await click('.directory-entry[data-id="orbit"]');
  assert.equal(await text('#noteIndex'), '5 / 6');
  await page.focus('#orbitAngle');
  await key('ArrowRight');
  assert.equal(await text('.angle-control output'), '-25°');
  const screen = page.locator('.orbit-scene .probe');
  for (const [keyName, face] of [['Home', 'dizzy'], ['End', 'surprise']]) {
    await key(keyName);
    assert.equal(await screen.getAttribute('data-face'), face);
  }
  assert.equal(await probe.getAttribute('data-face'), 'wink');
  assert.equal(await text('#noteIndex'), '5 / 6');
  assert.equal(await homeOrbit(), initialOrbit);
  await click('#nextNote');
  await click('.note-action[data-note="search"]');
  await page.waitForSelector('#polishSearchDialog[open]');
  assert.equal(await count('.reader[open]'), 0);
  assert.equal(await page.inputValue('.ps-input'), 'PSD');
  assert.match(await text('.ps-list'), /Photopea/);
  assert.match(await text('.ps-item:first-child .ps-snippet .ps-hl'), /PSD/i);
  assert.equal(await count('[data-cards] .link-card'), 0);
  await key('Escape');
  await click('.note-link:first-child');
  await click('#readerIndex');
  await click('.directory-entry[data-id="draw"]');
  await click('#previousNote');
  assert.equal(await text('#noteIndex'), '6 / 6');
  await key('Escape');
  await page.waitForSelector('.note-link:first-child:focus');
  await click('.note-link:first-child');
  await click('#readerIndex');
  await click('.directory-entry[data-id="draw"]');
  const selected = await text('#pickTitle');
  await click('#findPick');
  await current('links');
  assert.equal(await count('.reader[open]'), 0);
  assert.equal(await text('.card-highlight:focus :is(.link-title > span:last-child, .split-title)'), selected);
  assert.equal(page.context().pages().length, 1);
  await click('#siteNav [href="#about"]');
  await click('.profile .history-meta .show-releases');
  assert.equal(await text('#releaseHeading'), '更新日志');
  assert.equal(await text('.release:first-child strong'), await page.evaluate(() => SITE_DATA.version));
  await key('Escape');
  await page.waitForSelector('.profile .history-meta .show-releases:focus');
  const email = page.locator('[data-cards="about"] a[href^="mailto:"]');
  assert.equal(await email.locator('.desc').textContent(), (await email.getAttribute('href')).slice(7));
  assert.equal(await text('.timeline li:last-child strong'), versionStamp.split('.').slice(0, 2).join('.'));
  assert.equal(await text('#projectName'), 'Flight Simulator 2');
  await click('#readFlight');
  assert.equal(await text('#noteIndex'), '4 / 6');
  await click('.note-action[data-note="flight"]');
  await current('arcade');
  assert.match(await text('.card-highlight .link-title'), /Flight Simulator 2/);
  await click('#siteLogo');
  await click('#appearanceButton');
  await click('#themeSwitch');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  await click('#themeSwitch');
  assert.equal(await page.locator('html').getAttribute('data-theme'), null);
  await click('#settingsClose');
  await click('#featureMenu');
  await click('#paneCredits');
  assert.equal(await count('#cabinBody .thanks a'), 3);
  await key('Escape');
  assert.equal(await count('#cabin[open]'), 0);
  await click('#featureMenu');
  await click('#paneHelp');
  assert.equal(await count('.xk-help[open]'), 1);
  await click('.xk-close');
  assert.equal(await count('.xk-help[open]'), 0);
  for (const section of ['arcade', 'tools', 'links']) {
    await click(`.destination[href="#${section}"]`);
    await current(section);
  await click('.section-search:visible');
    assert.equal(await page.locator('.ps-filter.on').getAttribute('data-sec'), section);
    await click('.ps-close');
    await click('#siteLogo');
    await current('home');
  }
  await click('.ps-open');
  assert.equal(await count('.ps-input:focus'), 1);
  const articles = await page.evaluate(() => SITE_DATA.notes.length);
  const localPages = 33; // 包含设置、外观、其他、致谢和本地 AI 等可搜索入口
  const games = await page.evaluate(() => SITE_DATA.bloxdGames.length + SITE_DATA.pokiGames.length + SITE_DATA.boardGames.length);
  const children = await page.evaluate(() => SITE_SECTIONS.map(key =>
    SITES[key].flatMap(card => card.items || []).filter(item => item.url).length));
  const sections = totals.slice(1).map((n,i)=>n + children[i] + (i === 0 ? games : 0));
  const searchTotal = sections.reduce((n,v)=>n+v,0) + localPages + articles;
  assert.deepEqual((await page.locator('.ps-count').allTextContents()).map(Number),
    [searchTotal, localPages, articles, ...sections]);
  assert.equal(await count('.ps-item'), 8);
  const totalPages = Math.ceil(searchTotal / 8);
  assert.equal(await text('.ps-page'), '1 / ' + totalPages);
  await key('ArrowUp');
  assert.equal(await text('.ps-page'), totalPages + ' / ' + totalPages);
  assert.equal(await page.locator('.ps-item.on').getAttribute('aria-posinset'), String(searchTotal));
  await key('ArrowDown');
  assert.equal(await text('.ps-page'), '1 / ' + totalPages);
  await key('PageDown');
  assert.equal(await page.locator('.ps-input').getAttribute('aria-activedescendant'), 'searchResult-8');
  await key('PageUp');
  await page.fill('.ps-input', '游戏');
  const gameCount = Number(await text('.ps-filter[data-sec="all"] .ps-count'));
  assert.ok(gameCount > 8);
  await click('.ps-next');
  assert.equal(await text('.ps-page'), '2 / ' + Math.ceil(gameCount / 8));
  assert.equal(await count('.ps-item'), Math.min(gameCount - 8, 8));
  await click('.ps-prev');
  await key('ArrowUp');
  assert.equal(await page.locator('.ps-item.on').getAttribute('aria-posinset'), String(gameCount));
  await click('.ps-filter[data-sec="tools"]');
  await click('.ps-clear');
  assert.equal(await page.inputValue('.ps-input'), '');
  assert.equal(await count('.ps-filter.on[data-sec="tools"]'), 1);
  assert.equal(await count('.ps-input:focus'), 1);
  await page.fill('.ps-input', 'ＰＳＤ');
  assert.match(await text('.ps-item:first-child'), /Photopea/);
  assert.equal(await count('.ps-pages[hidden]'), 1);
  await click('.ps-close');
  assert.equal(await count('.ps-open:focus'), 1);
  // 两个没有主 URL 的合集也应能独立进入最近记录。
  for (const name of ['bloxd.io', 'poki']) {
    await key('Control+k');
    await page.fill('.ps-input', name);
    await key('Enter');
    await current('arcade');
    assert.equal(await text('.card-highlight .split-title'), name);
    assert.equal(await count('.card-highlight:focus'), 1);
  }
  await key('/');
  assert.deepEqual((await page.locator('.ps-title').allTextContents()).slice(0, 2), ['poki', 'bloxd.io']);
  await key('Escape');

  for (const [i, section] of ['arcade', 'tools'].entries()) {
    await key(String(5 + i));
    await current(section);
    const bar = `[data-cat-bar="${section}"]`;
    const grid = `[data-cards="${section}"]`;
    const chips = page.locator(bar + ' .cat-chip');
    assert.equal(await count(grid + ' .link-card'), totals[1 + i]);
    let sum = 0;
    for (const chip of (await chips.all()).slice(1)) {
      await chip.click();
      const category = await chip.getAttribute('data-cat');
      const expected = Number(await chip.locator('.cat-count').textContent());
      assert.equal(await count(grid + ' .link-card'), expected);
      assert.equal(await count(grid + ' [data-cat="' + category + '"]'), expected);
      assert.equal(await chip.getAttribute('aria-pressed'), 'true');
      sum += expected;
    }
    assert.equal(sum, totals[1 + i]);
    await chips.first().click();
    assert.equal(await count(grid + ' .link-card'), sum);
  }
  await click('[data-cat-bar="tools"] [data-cat="net"]');
  await page.evaluate(() => applyLanguage('en'));
  assert.equal(await count('[data-cards="tools"] .link-card:not([data-cat="net"])'), 0);
  await page.evaluate(() => applyLanguage('zh'));
  await key('/');
  assert.equal(await page.locator('.ps-filter.on').getAttribute('data-sec'), 'tools');
  await page.fill('.ps-input', 'no-match-000');
  await key('Enter');
  assert.equal(await count('.ps-none'), 1);
  assert.equal(await count('[data-cat-bar="tools"] [data-cat="net"].on'), 1);
  const full = await page.evaluate(() => SITE_DATA.cards.tools[0].desc.zh);
  await page.fill('.ps-input', full.slice(-7));
  assert.match(await text('.ps-item:first-child'), /Photopea/);
  await page.fill('.ps-input', 'Photopea');
  await key('Enter');
  assert.equal(await count('[data-cards="tools"] .card-highlight'), 1);
  assert.match(await text('.card-highlight .link-title'), /Photopea/);
  await key('Control+k');
  assert.match(await text('.ps-item:first-child .ps-sec'), /最近/);
  await key('ArrowDown');
  assert.equal(await count('.ps-item:nth-child(2)[aria-selected="true"]'), 1);
  await key('Escape');

  await key('5');
  const arcade = '.slide.active .card-container';
  const first = page.locator(arcade + ' .split-card').first();
  await first.focus();
  assert.equal(await first.getAttribute('aria-expanded'), 'true');
  const description = first.locator('.split-sub');
  assert.equal(await description.textContent(), await description.getAttribute('data-full'));
  await key('Escape');
  assert.equal(await first.getAttribute('aria-expanded'), 'false');
  await key('Enter');
  await first.locator('[data-action="bloxd"]').click();
  assert.equal(await count('.boardgames-overlay[open] .poki-game'), 6);
  await key('Escape');
  await page.waitForSelector('.boardgames-overlay[open]', { state: 'detached' });
  await page.waitForSelector('[data-action="bloxd"]:focus');
  await click('#boardGamesCard');
  assert.ok(await count('.boardgames-item') > 20);
  await click('.boardgames-close');
  await click('[data-copy]');
  assert.equal(await page.evaluate(() => window.lastCopy), 'chrome://dino/');
  await key('c');
  assert.equal(await page.evaluate(() => window.lastCopy), new URL(new URL(page.url()).hash, 'https://curious-guoguo.github.io/').href);
  await key('t');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');

  for (const lang of ['en', 'fr', 'ja', 'ko', 'zh-TW', 'zh']) {
    await key('1');
    await click('#settingsButton');
    await click(`#settingsMenu [data-lang="${lang}"]`);
    assert.equal(await text('#settingsTitle'), await text('#settingsButton span'));
    await click('#settingsClose');
    assert.equal(await count('#settingsMenu[open]'), 0);
    assert.equal(await page.locator('html').getAttribute('lang'), lang === 'zh' ? 'zh-CN' : lang);
    assert.ok((await text('.profile-bio')).includes(name));
    assert.ok((await page.title()).startsWith(name + ' | '));
    await click('.home-footer .show-releases');
    assert.equal(await text('#releaseHeading'), await page.evaluate(() => tx(SITE_DATA.releaseLabels)));
    assert.equal(await count('.release'), await page.evaluate(() => SITE_DATA.releases.length));
    assert.equal(await text('.release:first-child h3'), await page.evaluate(() => tx(SITE_DATA.releases[0].text).title));
    await click('.release-close');
    await click('.note-link:nth-child(2)');
    assert.equal(await text('#noteTitle'), await text('.note-link:nth-child(2) .note-long'));
    assert.equal(await count('#noteParagraphs p'), await page.locator('.note-link:nth-child(2)').evaluate(el =>
      tx(SITE_DATA.notes.find(n=>n.id===el.dataset.id).text).paragraphs.length));
    await click('.reader-close');
    assert.equal(await count('[data-cards="arcade"] .link-card'), totals[1]);
    await key('?');
    assert.equal(await count('.xk-help[open] .xk-k'), 12);
    await key('Escape');
    await key('Control+k');
    await page.fill('.ps-input', 'Flight Simulator 2');
    // 站点标题精确匹配在前，提到同名项目的飞行文章在后。
    assert.equal(await count('.ps-item'), 2);
    assert.equal(await count('.ps-item:first-child[data-count="arcade"]'), 1);
    assert.equal(await count('.ps-item[data-local="note/flight"]'), 1);
    await click('.ps-filter[data-sec="arcade"]');
    assert.equal(await count('.ps-item'), 1);
    if (lang === 'en') assert.match(await text('.ps-tip'), /^1 result /);
    if (lang === 'fr') assert.match(await text('.ps-tip'), /^1 résultat /);
    await key('Enter');
    await current('arcade');
    assert.match(await text('.card-highlight .link-title'), /Flight Simulator 2/);
    assert.equal(await page.locator('.card-highlight .desc').getAttribute('data-full'),
      await page.evaluate(() => tx(SITE_DATA.cards.arcade.find(card => card.url?.endsWith('/flightsim2/')).desc)));
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await key('1');
  await page.waitForSelector('.hero-actions .random-button');
  assert.equal(await count('.hero-actions .ps-open'), 1);
  await page.locator('.hero-body').evaluate(el=>el.scrollTop=el.scrollHeight);
  const footer = await page.locator('.home-footer').boundingBox();
  assert.ok(footer.y + footer.height <= page.viewportSize().height + 1, '手机页脚完整露出');
  await page.locator('.hero-body').evaluate(el=>el.scrollTop=0);
  await click('#allNotes');
  await click('.directory-entry[data-id="orbit"]');
  assert.ok(await page.locator('#orbitAngle').isVisible());
  await click('.reader-close');
  await page.waitForSelector('#allNotes:focus');
  await click('#sidebarOpen');
  await click('#siteNav [href="#tools"]');
  await current('tools');
  assert.equal(await page.locator('#sidebarOpen').getAttribute('aria-expanded'), 'false');
  await page.setViewportSize({ width: 320, height: 640 });
  const logo = await page.locator('#mobileLogo').boundingBox();
  const middle = await page.locator('#mobileBottomNav a[href="#arcade"]').boundingBox();
  const menuKey = await page.locator('#sidebarOpen').boundingBox();
  const bar = await page.locator('#mobileBottomNav').boundingBox();
  assert.equal(bar.x,16);
  assert.equal(bar.height,56);
  assert.ok([logo,middle,menuKey].every(cell=>cell.height>=44 && cell.width>=44));
  assert.ok(logo.x < middle.x && middle.x + middle.width <= menuKey.x + 1);
  assert.ok(menuKey.x + menuKey.width <= bar.x + bar.width + 1);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(await page.locator('[data-cards="tools"]').evaluate(grid => {
    const rects = Array.from(grid.children, node => node.getBoundingClientRect());
    return rects.length > 1 && rects.every((r, i) => r.left === rects[0].left && (!i || r.top > rects[i-1].bottom));
  }), '手机上的工具列表为单列，不使用分栏占位');
  await key('g');
  await current('arcade');
  assert.equal(await count('[data-cards="arcade"] .card-highlight'), 1);
  await key('b');
  await current('tools');
  assert.equal(await count('[data-cards="tools"] .card-highlight'), 1);
  await page.goBack();
  await current('arcade');
  await page.goForward();
  await current('tools');
  await page.reload();
  await current('tools');
  assert.equal(await count('[data-cards="tools"] .link-card'), totals[2]);
  assert.equal(await count('[data-cards="arcade"] .link-card, .vote-card, .giscus script'), 0);
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  assert.deepEqual(errors, []);
  console.log('浏览器检查通过，站点总数', totals[0]);
}

async function touchReader(browser) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce'
  });
  await page.route(/^https?:/, route => route.abort());
  await page.goto(url + '#home');
  await page.tap('.home-footer .show-releases');
  assert.equal(await page.locator('#releaseDialog[open]').count(), 1);
  await page.tap('.release-close');
  await page.locator('.note-link').first().tap();
  await page.locator('#readerIndex').tap();
  await page.locator('.directory-entry[data-id="draw"]').tap();
  const session = await page.context().newCDPSession(page);
  async function drag(selector, dx, dy) {
    const box = await page.locator(selector).boundingBox();
    const x = box.x + (box.width - dx) / 2;
    const y = box.y + (box.height - dy) / 2;
    for (let i = 0; i <= 5; i++) {
      await session.send('Input.dispatchTouchEvent', {
        type: i ? 'touchMove' : 'touchStart',
        touchPoints: [{ x: x + dx * i / 5, y: y + dy * i / 5 }]
      });
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  const index = () => page.locator('#noteIndex').textContent();
  await page.locator('#drawAgain').tap();
  await drag('.draw-scene', -135, 8);
  assert.equal(await index(), '2 / 6');
  const time = await page.inputValue('#guideTime');
  await drag('#guideTime', Number(time) > 720 ? -80 : 80, 0);
  assert.notEqual(await page.inputValue('#guideTime'), time);
  assert.equal(await index(), '2 / 6');
  await page.locator('#nextNote').tap();
  await page.locator('#noteThemes [data-theme="light"]').tap();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  await page.locator('#readerIndex').tap();
  await page.locator('.directory-entry[data-id="flight"]').tap();
  await drag('.flight-scene', 0, -80);
  assert.equal(await index(), '4 / 6');
  await drag('.flight-scene', -135, 8);
  assert.equal(await index(), '5 / 6');
  const angle = await page.inputValue('#orbitAngle');
  await drag('#orbitAngle', 90, 0);
  assert.notEqual(await page.inputValue('#orbitAngle'), angle);
  assert.equal(await index(), '5 / 6');
  await drag('.orbit-scene', 128, 0);
  assert.equal(await index(), '4 / 6');
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    await run(browser);
    await touchReader(browser);
    console.log('手机触控检查通过');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
