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
  const off=[0,false,false],on=[1,true,false],saved=[1,true,true];
  const moveOff=()=>page.mouse.move(1,1);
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
    const group=page.locator('.link-card[data-site-id="tools/Desmos"]');
    const second=page.locator('[data-save-site="tools/Desmos"]');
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
  assert.equal(page.url(),url);assert.equal(page.context().pages().length,1);assert.deepEqual(errors,[]);
  await page.close();console.log(touch?'手机直接点星标与卡片一次跳转通过':'悬停、常亮、移除、键盘、混合输入和合集卡片星标通过');
}
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{await run(b,false);await run(b,true)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
