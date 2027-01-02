// 侧栏三个入口只显示所属选项，共享同一份偏好。
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const engines = require('playwright');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
const requested = process.argv.slice(2);

async function run(browser, engine) {
  const page = await browser.newPage({
    hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference'
  });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {
    localStorage.site_glass = 'full';
    localStorage.site_lang = 'zh';
  });
  await page.route(/^https?:/, route => route.abort());
  await page.goto(url + '#home');
  await page.waitForSelector('html:not(.starting):not(.first-surface)');

  const open = async name => {
    if (!await page.locator('#navDrawer[open]').count()) await page.tap('#sidebarOpen');
    await page.tap('[data-open-pane="'+name+'"]');
    await page.waitForSelector('#settingsMenu[open][data-pane-name="'+name+'"]');
    assert.equal(await page.locator('#navDrawer:modal #settingsMenu[open]').count(),1);
    assert.equal(await page.locator('dialog:modal').count(),1);
    assert.equal(await page.locator('#navDrawer .side-actions button:visible').count(),3);
    assert.equal(await page.locator('#settingsMenu [data-pane]:visible').count(),1);
    assert.equal(await page.locator('[data-pane="'+name+'"]:visible').count(),1);
  };
  const close = async () => {
    await page.tap('#settingsClose');
    await page.waitForSelector('dialog[open]',{state:'detached'});
    await page.waitForSelector('#sidebarOpen:focus');
  };
  const groups=()=>page.locator('#settingsMenu .settings-group:visible').evaluateAll(ns=>ns.map(n=>n.dataset.group));
  const names=()=>page.locator('#settingsMenu [data-feature]:visible').evaluateAll(ns=>ns.map(n=>n.dataset.feature));
  await open('settings');
  assert.deepEqual(await groups(),['lang']);
  assert.deepEqual(await names(),['space','model']);
  assert.equal(await page.locator('[data-pane=settings] #settingsReminder').count(),0);
  await page.tap('#settingsMenu [data-lang="fr"]');
  assert.equal(await page.innerText('#settingsTitle'),'Paramètres');
  await close();
  await open('appearance');
  assert.equal(await page.innerText('#settingsTitle'),'Apparence');
  assert.deepEqual(await groups(),['theme','glass','wallpaper']);
  assert.deepEqual(await names(),['controls','sky','motion','layout']);
  await page.tap('#settingsMenu [data-theme="light"]');
  await page.tap('#settingsMenu [data-paper="sunset"]');
  await page.tap('#settingsMenu [data-glass-mode="lite"]');
  assert.deepEqual(await page.evaluate(()=>[localStorage.site_theme,localStorage.site_wallpaper,localStorage.site_glass]),['light','sunset','lite']);
  await close();
  await open('other');
  assert.equal(await page.getAttribute('#settingsReminder','aria-checked'),'true');
  await page.tap('#settingsReminder');
  assert.equal(await page.evaluate(()=>localStorage.site_return_notice),'off');
  assert.deepEqual(await groups(),[]);
  assert.deepEqual(await names(),['badges','machine','roadmap','releases','credits']);
  assert.equal(await page.locator('#settingsMenu .help-links :is(button,a):visible').count(),3);
  await page.tap('#paneHelp');
  await page.waitForSelector('.xk-help[open]');
  assert.equal(await page.locator('dialog[open]').count(),1);
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog[open]',{state:'detached'});
  await open('other');
  assert.equal(await page.getAttribute('#settingsReminder','aria-checked'),'false');
  await page.tap('#settingsReminder');
  await close();
  await page.setViewportSize({width:568,height:320});
  await open('other');
  assert.equal(await page.getAttribute('#settingsReminder','aria-checked'),'true');
  await open('settings');
  await page.tap('#settingsMenu [data-lang="zh"]');
  await close();
  // 同一帧替换面板，下一帧只能留下最后一次指定的内容。
  const switched = await page.evaluate(async()=>{
    const modal=document.querySelector('#settingsMenu');
    for (const key of ['settings','other','appearance','settings','other'])openPane(key);
    await new Promise(resolve=>requestAnimationFrame(resolve));
    return [modal.dataset.paneName,modal.querySelector('h2').textContent,
      [...modal.querySelectorAll('[data-pane]')].filter(n=>n.offsetHeight).map(n=>n.dataset.pane)];
  });
  assert.deepEqual(switched,['other','其他',['other']]);
  await close();
  await page.emulateMedia({reducedMotion:'reduce'});
  await open('appearance');
  assert.equal(await page.locator('.settings-options').evaluate(e=>e.getAnimations().filter(a=>a.effect.getTiming().duration>1).length),0);
  await page.setViewportSize({width:1240,height:820});
  await page.waitForSelector('body > #sidebar');
  await page.tap('#settingsClose');
  await page.waitForSelector('#appearanceButton:focus');
  await page.tap('#settingsButton');
  await page.setViewportSize({width:390,height:844});
  await page.waitForSelector('#navDrawer #sidebar',{state:'attached'});
  await close();
  assert.deepEqual(errors, []);
  console.log(engine,'独立设置、外观与其他面板，跨语言、提醒、短屏、快速切换和减少动效通过');
  await page.close();
}
(async () => {
  for (const engine of requested.length ? requested : ['chromium']) {
    const browser = await engines[engine].launch({ headless: true, ...(engine === 'chromium' ? { channel: 'chrome' } : {}) });
    try { await run(browser, engine); } finally { await browser.close(); }
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
