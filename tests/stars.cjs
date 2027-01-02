// 星标按实际输入方式显示。桌面、触控和混合输入都不应靠 UA 猜测。
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),assert=require('node:assert/strict');
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href+'#tools';
const id='tools/Photopea';
const visual=el=>{
  const style=getComputedStyle(el);
  return [+style.opacity,style.pointerEvents!=='none',el.getAttribute('aria-pressed')==='true'];
};
const size=el=>[el.offsetWidth,el.offsetHeight];
async function run(browser,touch) {
  const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1366,height:800},
    hasTouch:touch,isMobile:touch,reducedMotion:'reduce',locale:'zh-CN'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(15000);
  await page.route(/^https?:/,route=>route.abort());
  await page.addInitScript(()=>{localStorage.site_lang='zh';localStorage.site_glass='full'});
  const label=page.locator('[data-site-id="'+id+'"].link-card');
  const star=page.locator('[data-save-site="'+id+'"]');
  const other=page.locator('[data-save-site="tools/IT-Tools"]');
  const menu=page.locator('.site-context[role=menu]');
  const action=menu.locator('[role=menuitem]').first();
  const active=el=>el===document.activeElement;
  const native=(el,touch)=>el.dispatchEvent(new PointerEvent('contextmenu',{
    bubbles:true,cancelable:true,button:2,pointerType:touch?'touch':'mouse',shiftKey:!touch
  }));
  const off=[0,false,false],on=[1,true,false],saved=[1,true,true];
  // 左边缘会展开侧栏。量卡片标题宽度时，先回到正文上方的空白处。
  const moveOff=()=>page.mouse.move(680,1);
  const state=async expected=>assert.deepEqual(await star.evaluate(visual),expected);
  const checkThemes=async()=>{
    const choose=mode=>page.locator('#settingsMenu button[data-theme="'+mode+'"]').evaluate(el=>el.click());
    const dark='rgb(255, 204, 94)',light='rgb(169, 83, 0)';
    const check=async color=>{
      await state(saved);
      for(const icon of [star.locator('svg'),page.locator('.home-star.has-items svg')]){
        assert.equal(await icon.evaluate(el=>getComputedStyle(el).fill),color);
      }
    };
    await choose('dark');await check(dark);
    await choose('light');await check(light);
    await choose('auto');
    await page.emulateMedia({colorScheme:'dark'});
    await page.waitForSelector('html:not([data-theme])');await check(dark);
    await page.emulateMedia({colorScheme:'light'});
    await page.waitForSelector('html[data-theme="light"]');await check(light);
    await choose('dark');
  };
  const ready=()=>page.waitForSelector('html:not(.starting):not(.first-surface) .slide.active .save-site');
  await page.goto(url);await ready();
  const labelBefore=await label.locator('.link-title').evaluate(size);
  if(touch){
    await state(on);
    assert.ok(await label.evaluate(native,true),'长按保留系统菜单');
    assert.equal(await menu.count(),0);
    assert.ok((await star.evaluate(size)).every(n=>n>=44));
    assert.ok(await page.locator('.slide.active .link-card[data-cat] .desc').evaluateAll(nodes=>
      nodes.length>0 && nodes.every(n=>n.innerText===n.dataset.full && n.scrollWidth<=n.clientWidth+1 && n.scrollHeight<=n.clientHeight+1)));
    await star.tap();await state(saved);
    await checkThemes();
    await other.tap();
    assert.deepEqual(await other.evaluate(visual),saved);
    await star.tap();await state(on);
    assert.equal(await page.locator('.slide.active .is-desc-open').count(),0);
    await label.evaluate(el=>el.addEventListener('click',e=>{e.preventDefault();el.dataset.activations=+el.dataset.activations+1||1}));
    await label.tap();
    assert.equal(await label.getAttribute('data-activations'),'1');
    assert.equal(await label.evaluate(el=>el.classList.contains('is-desc-open')),false);
    await state(on);
  }else{
    await moveOff();await state(off);
    assert.ok(await label.evaluate(native,false),'Shift + 右键保留系统菜单');
    await label.click({button:'right'});
    assert.equal(await action.innerText(),'收藏');
    assert.ok(await action.evaluate(active));
    assert.equal(await menu.locator('a').getAttribute('href'),await label.getAttribute('href'));
    assert.equal(await menu.getAttribute('aria-label'),'Photopea');
    assert.ok(await menu.evaluate(node=>{
      const r=node.getBoundingClientRect(),parent=node.closest('.saved-slot')?.getBoundingClientRect();
      return !!parent&&r.left>=parent.left-1&&r.right<=parent.right+1&&r.top>=parent.top-1&&r.bottom<=parent.bottom+1;
    }),'右键功能保持在原卡片内');
    await page.keyboard.press('ArrowUp');
    assert.equal(await menu.locator(':focus').innerText(),'个人收藏夹');
    await page.keyboard.press('Escape');
    assert.ok(await label.evaluate(active));
    assert.equal(await menu.count(),0);
    await page.keyboard.press('Shift+F10');
    assert.ok(await action.evaluate(active));
    await page.keyboard.press('Enter');await state(saved);
    await label.click({button:'right'});
    assert.equal(await action.innerText(),'取消收藏');
    await action.click();
    assert.equal(await star.getAttribute('aria-pressed'),'false');
    await page.locator('.island-view').click();await state(saved);
    // 筛选移出卡片后，在收藏夹删除该站点。重新显示时不能保留过期的星标。
    await page.click('[data-cat-bar=tools] [data-cat=dev]');
    assert.equal(await star.count(),0);
    await page.click('.slide.active .section-favorites');
    await page.click('.favorite-row [data-act=remove]');await page.click('#cabinClose');
    await page.click('[data-cat-bar=tools] [data-cat=all]');
    await moveOff();await state(off);
    await label.hover();await state(on);
    assert.deepEqual(await other.evaluate(visual),off);
    await star.hover();await state(on);
    await star.click();await moveOff();await state(saved);
    await page.reload();await ready();await state(saved);
    await checkThemes();
    await star.click();await moveOff();await state(off);
    await label.focus();await page.keyboard.press('Tab');
    assert.equal(await star.evaluate(el=>el===document.activeElement),true);
    await state(on);await page.keyboard.press('Space');await state(saved);
    await page.keyboard.press('Enter');await state(on);
    await page.keyboard.press('Tab');await state(off);
    await label.dispatchEvent('pointerover',{pointerType:'touch'});
    await state(on);await page.mouse.move(10,20);await state(off);
    await page.waitForSelector('#sidebar[data-peek]');
    await moveOff();await page.waitForSelector('#sidebar:not([data-peek])');
    const group=page.locator('.link-card[data-site-id="tools/Desmos"]');
    const second=page.locator('[data-save-site="tools/Desmos"]');
    const child=group.locator('a.split-item').first();
    await child.click({button:'right'});
    assert.equal(await menu.getAttribute('aria-label'),'Desmos');
    assert.equal(await menu.locator('a').getAttribute('href'),await child.getAttribute('href'));
    await page.mouse.click(1,1);
    assert.equal(await menu.count(),0);
    await group.hover();await second.click();await moveOff();
    assert.deepEqual(await second.evaluate(visual),saved);
    assert.ok(await group.locator('.split-item').first().isVisible());
    await page.emulateMedia({reducedMotion:'no-preference'});
    const positions=async()=>[Math.round((await label.boundingBox()).y),Math.round((await star.boundingBox()).y)];
    const rest=await positions();
    await label.hover();await page.waitForTimeout(550);
    const lifted=await positions();
    assert.equal(rest[0]-lifted[0],rest[1]-lifted[1]);
    await star.hover();await page.waitForTimeout(550);
    assert.deepEqual(await positions(),lifted);
    await star.click();await moveOff();await page.waitForTimeout(450);await state(saved);
    await star.click();await moveOff();await page.waitForTimeout(450);await state(off);
  }
  assert.deepEqual(await label.locator('.link-title').evaluate(size),labelBefore);
  // 直接在侧栏保存站点或整组合集，使用当前文件夹；每次搜索都不改变原页。
  await page.emulateMedia({reducedMotion:'reduce'});
  const use=s=>touch?page.tap(s):page.click(s);
  if(touch)await use('#sidebarOpen');
  await use('#sideFavorites');
  await use('.folder-tools button:first-child');
  await page.fill('.folder-name','常用');
  await use('.folder-edit .cabin-primary');
  const query=page.locator('.favorite-query');
  const hit=page.locator('.favorite-hit').first();
  await query.fill('zonghegongjuxiang');
  assert.match(await hit.innerText(),/综合工具箱/);
  await query.fill('poki 主站');
  assert.match(await hit.innerText(),/poki/);
  if (touch) await hit.tap();
  else { await page.keyboard.press('ArrowDown');assert.ok(await hit.evaluate(active));await page.keyboard.press('Enter'); }
  assert.equal(await query.inputValue(),'');
  assert.equal(await page.locator('.favorite-row[data-site-id="arcade/poki"]').count(),1);
  await query.fill('poki');
  assert.ok(await hit.isDisabled());
  await page.keyboard.press('Escape');
  assert.equal(await query.inputValue(),'');
  assert.ok(await query.isVisible());
  await query.fill('photopea');
  await page.keyboard.press('Enter');
  assert.equal(await star.getAttribute('aria-pressed'),'true');
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.site_personal_v1).items
    .filter(x=>x.folder==='常用').map(x=>x.id)),['arcade/poki','tools/Photopea']);
  await use('#cabinClose');
  assert.equal(page.url(),url);assert.equal(page.context().pages().length,1);assert.deepEqual(errors,[]);
  await page.close();console.log(touch?'手机直接点星标、长按与卡片一次跳转通过':'悬停、右键、撤销、筛选同步、键盘、混合输入和合集卡片星标通过');
}
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{await run(b,false);await run(b,true)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
