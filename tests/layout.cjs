// 窄桌面、横屏、筛选与交互过程中实际能点到的内容。只访问本地静态页。
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const {chromium, webkit} = require('playwright');
const file = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

async function check(browser, touch) {
  const sizes = touch ? [[320,568],[375,667],[390,844],[568,320],[667,375],[844,390],[915,412],[768,1024]] :
    [[961,620],[980,620],[1024,768],[1100,675],[1180,740],[1181,740],[1280,720],[1440,900],[1920,1080]];
  const page = await browser.newPage({
    locale:'zh-CN', isMobile:touch, hasTouch:touch, reducedMotion:'reduce',
    viewport:{width:sizes[0][0],height:sizes[0][1]}
  });
  page.setDefaultTimeout(16000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/^https?:/i, r => r.abort());
  await page.addInitScript(() => {
    localStorage.site_lang = 'zh';
    localStorage.site_theme = 'light';
    localStorage.site_return_notice = 'off';
  });
  await page.goto(file + '#home');
  await page.waitForSelector('html:not(.starting):not(.first-surface) #noteList .note-link');
  const resize = async ([width,height]) => {
    await page.setViewportSize({width,height});
    await page.evaluate(() => new Promise(next => requestAnimationFrame(() => requestAnimationFrame(next))));
  };
  const go = async name => {
    if (touch) await page.tap('#sidebarOpen');
    const link = page.locator('#siteNav a[href="#'+name+'"]');
    if (touch) await link.tap();
    else {
      await link.click();
      // 先让浮动栏收回，再比较同一栏宽下筛选前后的坐标。
      await page.mouse.move(page.viewportSize().width-2,1);
    }
    await page.waitForURL(file + '#' + name);
    await page.waitForSelector('.slide.active');
  };
  for (const size of sizes) {
    await resize(size);
    const bad = await page.evaluate(touch => {
      const picture = document.querySelector('#littleG').getBoundingClientRect();
      const ask = document.querySelector('#askG').getBoundingClientRect();
      const issues = [];
      if (ask.left < picture.right && ask.top < picture.bottom) issues.push('小 G 挡住按钮');
      const inView = '.hero-actions button, .destination, #askG, #littleG, #islandKey, .journal .journal-tools button' +
        (!touch ? ', #noteList button, .side-scroll :is(button,a)' : '');
      for (const item of document.querySelectorAll(inView)) {
        item.scrollIntoView({behavior:'instant',block:'nearest'});
        const r = item.getBoundingClientRect();
        if (r.left < -1 || r.top < -1 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1 ||
            !item.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) {
          issues.push(item.id || item.innerText);
        }
      }
      const hint = document.querySelector('.ps-open-t');
      if (hint.scrollWidth > hint.clientWidth + 1) issues.push('搜索提示被截断');
      return issues;
    },touch);
    assert.deepEqual(bad,[],size.join('×')+' 滚动后可操作 '+bad.join(' '));
  }
  for (const name of ['arcade','tools']) {
    if (name === 'tools') {
      const first = await page.evaluate(() => new URL(SITES.tools[0].icon, document.baseURI).href);
      await page.route(first, route => route.fulfill({
        contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><circle cx="10" cy="10" r="9"/></svg>'
      }));
    }
    await go(name);
    const grid = page.locator('[data-cards="'+name+'"]');
    if (name === 'tools') {
      await grid.locator('.saved-slot').first().locator('.link-title > img').waitFor({state:'visible'});
      assert.ok(await grid.locator('.saved-slot').nth(1).locator('.card-fb,.card-fallback').isVisible());
    }
    assert.equal(await grid.locator('img:visible').evaluateAll(nodes =>
      nodes.filter(n => !n.naturalWidth).length),0,'站点图标加载失败时显示备用图标');
    const bar = '[data-cat-bar="'+name+'"]';
    for (const size of sizes) {
      await resize(size);
      const rows = await page.locator(bar+' .cat-chip').evaluateAll(buttons => {
        const counts = new Map();
        for (const button of buttons) {
          const y = Math.round(button.getBoundingClientRect().top);
          counts.set(y, (counts.get(y) || 0) + 1);
        }
        return [...counts.values()];
      });
      assert.ok(rows.length <= 2 && Math.max(...rows) - Math.min(...rows) <= 1,
        name+' '+size.join('×')+' 末行有孤立筛选项 '+rows);
    }
    if (name === 'arcade') {
      await resize(sizes[0]);
      const button = page.locator(bar+' [data-cat=puzzle]');
      const here = await button.boundingBox();
      if (touch) await button.tap();
      else await button.click();
      assert.ok(await page.locator('.game-jump').isHidden());
      assert.deepEqual(await button.boundingBox(),here,'切换分类时不移动筛选按钮');
      await page.locator(bar+' [data-cat=all]').click();
    }
    if (!touch) {
      await resize([1440,900]);
      await page.mouse.move(page.viewportSize().width-2,1);
      const positions = () => grid.evaluate(root => [...root.querySelectorAll('.saved-slot')].map(x => x.offsetTop));
      const before = await positions();
      const card = grid.locator('.split-card').first();
      await card.hover();
      assert.equal(await card.getAttribute('aria-expanded'),'true');
      assert.deepEqual(await positions(),before,'悬停合集时其他行不移位');
      await page.mouse.move(page.viewportSize().width-2,1);
      await card.focus();
      assert.deepEqual(await positions(),before,'键盘展开合集时其他行不移位');
      await page.keyboard.press('Escape');
      const changed = await grid.evaluate(root => {
        const items = [...root.querySelectorAll('.link-card')];
        const height = root.offsetHeight;
        for (const item of items) item.classList.add('is-desc-open');
        const delta = root.offsetHeight - height;
        for (const item of items) item.classList.remove('is-desc-open');
        return delta;
      });
      assert.equal(changed,0,'展开站点说明不改变列表高度');
    }
  }
  await go('links');
  assert.equal(await page.locator('.slide.active .section-directory,.slide.active .directory-link').count(),0);
  if (touch) await page.tap('#sidebarOpen');
  assert.equal(await page.locator('.side-scroll :is(a,button):visible').count(),15);
  if (touch) await page.tap('#sidebarToggle');
  assert.deepEqual(errors,[]);
  await page.close();
}

(async()=>{
  const browser = process.argv.includes('webkit') ? await webkit.launch() : await chromium.launch({channel:'chrome'});
  try {
    await check(browser,false);
    await check(browser,true);
    console.log('窄屏、横屏、栏目筛选、卡片展开与侧栏入口通过');
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
