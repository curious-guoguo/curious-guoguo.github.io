// 检查切换壁纸后不同形状的玻璃、设置、跨语言和浏览器重新打开时的状态。
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const engines = require('playwright');
const origin = 'https://settings.test';
const root = path.resolve(__dirname, '..');
async function main(browser, engine) {
  const p = await browser.newPage({viewport:{width:1280,height:800},hasTouch:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(13000);
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.route('**/*', r => {
    const uri = new URL(r.request().url());
    if (uri.origin !== origin || r.request().method() !== 'GET') return r.abort();
    const filename = path.resolve(root, uri.pathname.slice(1) || 'index.html');
    assert.ok(filename.startsWith(root + path.sep));
    return fs.existsSync(filename) ? r.fulfill({path: filename}) : r.fulfill({path: path.join(root,'404.html'),status:404});
  });
  await p.addInitScript(() => {
    localStorage.site_glass = 'full';
    localStorage.site_theme = 'dark';
    localStorage.site_lang = 'zh';
  });
  const ready = () => p.waitForSelector('html[data-glass=full]:not(.starting):not(.first-surface)');
  const escape = () => p.keyboard.press('Escape');
  const paper = async id => {
    await p.waitForFunction(id => {
      const img = getComputedStyle(document.querySelector('.bg-base'),'::after').backgroundImage;
      return img.includes('/'+id+'.svg') && (document.documentElement.dataset.wallpaper||'tide') === id;
    }, id);
    const ok = await p.evaluate(async () => {
      const value = getComputedStyle(document.querySelector('.bg-base'),'::after').backgroundImage;
      const img = new Image();
      img.src = value.slice(4,-1).replace(/^["']|["']$/g,'');
      await img.decode();
      return img.naturalWidth > 0 && img.naturalHeight > 0;
    });
    assert.ok(ok);
  };
  const lens = async (selector,id,scene) => {
    await p.waitForFunction(({selector,id,scene}) => {
      const e = document.querySelector(selector);
      if (!e || !e.offsetWidth) return false;
      const layer = e.querySelector(':scope > .glass-sample');
      const v = layer ? layer.style.filter : getComputedStyle(e).backdropFilter;
      if (!v?.includes('#'+id)) return false;
      if (layer && (!layer.offsetWidth || !layer.style.getPropertyValue('--wave-image').includes('/'+scene+'.svg'))) return false;
      const field = document.getElementById(id)?.firstElementChild;
      return field?.dataset.size?.startsWith(e.offsetWidth + '/' + e.offsetHeight + '/');
    }, {selector,id,scene});
  };
  async function appearance(scene) {
    await lens('#sidebar','sidebar-rim-0',scene);
    const surface=await p.locator('.settings-options').boundingBox();
    const body=await p.locator('.page-host').boundingBox();
    assert.deepEqual(surface,body);
    assert.equal(await p.locator('#settingsMenu .glass-sample:visible').count(),0);
  }
  async function settings(mobile, label='壁纸') {
    await p.keyboard.press('Control+k');
    await p.fill('.ps-input', label);
    assert.equal(await p.getAttribute('.ps-item.on','data-local'),'wallpaper');
    await p.keyboard.press('Enter');
    await p.waitForSelector('#settingsMenu[open][data-pane-name=appearance] [data-paper]:focus');
  }
  await p.goto(origin+'/#home');
  await ready();
  await paper('tide');
  await settings(false);
  await appearance('tide');
  await p.click('#settingsMenu [data-paper="aurora"]');
  await paper('aurora');
  await appearance('aurora');
  assert.equal(await p.evaluate(()=>localStorage.site_wallpaper),'aurora');
  assert.equal(await p.locator('[data-paper=aurora][aria-pressed=true]').count(),1);
  await escape();
  await p.reload();
  await ready();
  await paper('aurora');
  await p.setViewportSize({width:390,height:844});
  await p.tap('#sidebarOpen');
  await lens('#sidebar','sidebar-rim-0','aurora');
  await escape();
  await lens('.note-link','preview-rim-0','aurora');
  await settings(true,'Aurora');
  // 手机上在抽屉内部换页，整张侧栏共享外沿的折射。
  await lens('#sidebar','sidebar-rim-0','aurora');
  assert.equal(await p.locator('#settingsMenu .glass-sample:visible').count(),0);
  await p.tap('#settingsMenu [data-paper=sunset]');
  await paper('sunset');
  await lens('#sidebar','sidebar-rim-0','sunset');
  await escape();
  await p.tap('#sidebarOpen');
  await lens('#sidebar','sidebar-rim-0','sunset');
  await escape();
  await lens('.note-link','preview-rim-0','sunset');
  await p.waitForSelector('#sidebarOpen:focus');
  assert.ok(await p.locator('#sidebarOpen').evaluate(el=>{
    const style=getComputedStyle(el);
    return parseFloat(style.outlineOffset)<0 && style.outlineStyle==='solid' && parseFloat(style.outlineWidth)>=2;
  }));
  await p.setViewportSize({width:320,height:568});
  for (const lang of ['fr','en','ja','zh-TW','ko','zh']) {
    await p.evaluate(l=>applyLanguage(l),lang);
    await lens('.note-link','preview-rim-0','sunset');
    assert.equal(await p.locator('filter[id^="preview-rim-"]').count(),6);
    if (engine!=='chromium') assert.equal(await p.locator('.note-link > .glass-sample:visible').count(),6);
    await settings(true,await p.evaluate(()=>t('settings_wallpaper')));
    const cards = await p.locator('#settingsMenu [data-paper]').evaluateAll(nodes=>nodes.map(e=>{
      const r=e.getBoundingClientRect();
      return [r.x,r.right,r.y,r.bottom,e.scrollWidth-e.clientWidth,e.innerText.trim().length];
    }));
    assert.equal(cards.length,3);
    assert.ok(cards.every(([x,right,top,bottom,overflow,n])=>x>=0&&right<=320&&top>=0&&bottom<=568&&overflow<2&&n),lang+JSON.stringify(cards));
    await escape();
  }
  await p.setViewportSize({width:1024,height:520});
  await settings(false);
  const button = p.locator('#settingsMenu [data-paper=sunset]');
  assert.ok(await button.evaluate(el => {
    const r = el.getBoundingClientRect(), c = el.closest('.settings-scroll').getBoundingClientRect();
    return r.top>=c.top-1 && r.bottom<=c.bottom+1;
  }));
  await appearance('sunset');
  await p.click('#settingsMenu [data-paper=tide]');
  await paper('tide');
  await p.click('#settingsMenu [data-paper=sunset]');
  await escape();
  const lost = await p.goto(origin+'/missing-wallpaper-check');
  assert.equal(lost.status(),404);
  await paper('sunset');
  await p.evaluate(()=>localStorage.site_wallpaper='unknown');
  await p.goto(origin+'/#home');
  await ready();
  await paper('tide');
  assert.equal(await p.locator('[data-paper=tide][aria-pressed=true]').count(),1);
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(engine,'三种壁纸、折射跟随、旋转、六种语言、焦点、错误地址和本机恢复通过');
}
(async()=>{
  const args=process.argv.slice(2);
  for(const engine of args.length?args:['chromium']){
    const browser=await engines[engine].launch({headless:true,...(engine==='chromium'?{channel:'chrome'}:{})});
    try{await main(browser,engine);}finally{await browser.close();}
  }
})().catch(error=>{console.error(error);process.exitCode=1});
