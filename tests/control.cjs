// 验证调色、真实折射位移、合成面、画质同步和辅助功能。无网络依赖。
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const engines=require('playwright');
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href+'#home';
async function run(name){
  const browser=await engines[name].launch(name==='chromium'?{channel:'chrome'}:{});
  try{
    const p=await browser.newPage({viewport:{width:1360,height:840},reducedMotion:'no-preference'});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(16000);
    await p.route(/^https?:/,route=>route.abort());
    await p.addInitScript(()=>localStorage.site_glass='full');
    const ready=()=>p.waitForSelector('html:not(.starting):not(.first-surface) #islandKey');
    await p.goto(url);await ready();
    const tab=(group,value)=>p.click('[data-tune="'+group+'"] [data-value="'+value+'"]');
    const fill=(id,value)=>p.locator('#tune-'+id).evaluate((e,n)=>{e.value=n;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change'))},value);
    const bend=()=>p.evaluate(()=>{const map=document.querySelector('[id^="card-rim"] feDisplacementMap');return map ? +map.getAttribute('scale') / +map.getAttribute('data-normal'):null});
    const open=async()=>{await p.click('#appearanceButton');await p.click('#settingsMenu [data-feature="controls"]')};
    const close=()=>p.keyboard.press('Escape');
    const bridge=async(sel)=>{
      const boxes=await p.locator(sel+' > button').evaluateAll(els=>els.map(e=>e.getBoundingClientRect().toJSON()).filter(b=>b.width));
      const x=(boxes[0].right+boxes[1].left)/2,y=boxes[0].top+boxes[0].height/2;
      await p.mouse.move(x,y,{steps:3});
      await p.waitForSelector(sel+' > .lens-join.joining',{state:'attached'});
      assert.equal(await p.locator('.lens-join').evaluate(e=>getComputedStyle(e).pointerEvents),'none');
      assert.equal(await p.locator('.lens-join').count(),1);
    };
    await p.waitForFunction(()=>document.querySelector('[id^="card-rim"] feDisplacementMap'));
    assert.equal(await bend(),1);
    await bridge('.hero-actions');
    await p.click('#appearanceButton');
    await p.click('#settingsMenu [data-paper="sunset"]');assert.equal(await p.getAttribute('html','data-wallpaper'),'sunset');
    await p.click('#settingsMenu [data-theme="light"]');assert.equal(await p.getAttribute('html','data-theme'),'light');
    await p.click('.glass-options .control-launch');
    await p.waitForSelector('#cabin[data-page="controls"][open]');
    assert.equal(await p.locator('[data-tune=theme],[data-tune=paper]').count(),0);
    assert.equal(await p.locator('.tune-choices .choice-glass').count(),2);
    assert.equal(await p.locator('.cabin-bar #tuneReset').count(),1);
    await tab('tone','iris');assert.equal(await p.getAttribute('html','data-tint'),'iris');
    await fill('bend',60);await fill('fog',150);
    assert.ok(Math.abs(await bend()-.6)<.001);
    assert.equal(await p.evaluate(()=>document.documentElement.style.getPropertyValue('--glass-blur')),'1.5');
    const active=await p.locator('.destination').first().evaluate(e=>{
      const layer=e.querySelector('.glass-sample');
      return layer ? getComputedStyle(layer).filter : getComputedStyle(e).backdropFilter;
    });
    assert.match(active,/blur\(2\.7/);
    await bridge('[data-tune="quality"] .tune-choices');
    await p.click('#tune-join');
    await p.waitForSelector('.lens-join',{state:'detached'});
    assert.equal(await p.locator('#tune-calm').count(),0);
    await p.click('#cabinBack');await p.click('#settingsMenu [data-feature=motion]');
    assert.equal(await p.locator('#tuneReset').count(),0);
    await p.click('#tune-calm');
    assert.equal(await p.locator('.bg-base').evaluate(e=>getComputedStyle(e,'::after').animationPlayState),'paused');
    await p.click('#tune-calm');
    assert.equal(await p.locator('.bg-base').evaluate(e=>getComputedStyle(e,'::after').animationPlayState),'running');
    await p.click('#cabinBack');await p.click('#settingsMenu [data-feature=controls]');
    await tab('quality','lite');
    assert.equal(await p.getAttribute('html','data-glass'),'lite');
    assert.ok(await p.locator('#tune-bend').isDisabled());
    assert.equal(await p.locator('#settingsMenu [data-glass-mode="lite"]').getAttribute('aria-pressed'),'true');
    assert.notEqual(await p.locator('#noteList').evaluate(e=>getComputedStyle(e).boxShadow),'none');
    await tab('quality','full');
    await close();await p.reload();await ready();await open();
    assert.equal(await p.getAttribute('html','data-tint'),'iris');assert.ok(Math.abs(await bend()-.6)<.001);
    assert.equal(await p.locator('#tune-join').getAttribute('aria-checked'),'false');
    await p.click('#tuneReset');
    assert.equal(await p.evaluate(()=>localStorage.getItem('site_glass_look_v1')),null);
    assert.equal(await p.getAttribute('html','data-tint'),null);
    assert.equal(await p.getAttribute('html','data-wallpaper'),'sunset');
    assert.equal(await p.evaluate(()=>glassQuality.preference),'auto');
    assert.equal(await p.locator('#tune-join').getAttribute('aria-checked'),'true');
    await tab('quality','full');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.mouse.move(3,4);await p.mouse.move(500,250);
    assert.equal(await p.locator('.lens-join').count(),0);
    await p.setViewportSize({width:320,height:600});
    for(const lang of ['zh','zh-TW','en','ja','ko','fr']){
      await p.evaluate(l=>applyLanguage(l),lang);
      assert.ok(await p.locator('#cabinBody').evaluate(el=>el.scrollWidth<=el.clientWidth+1),lang);
      assert.equal(await p.locator('#cabinBody .tune-option').count(),8);
    }
    if(name==='chromium'){
      await p.emulateMedia({contrast:'more'});
      await p.waitForSelector('#tune-bend:disabled',{state:'attached'});
      assert.equal(await p.getAttribute('html','data-glass'),null);
    }
    assert.deepEqual(errors,[]);
    console.log(name,'控制中心、材质参数、交互融合、持久化和六语小屏通过');
  }finally{await browser.close()}
}
(async()=>{for(const name of process.argv.length>2?process.argv.slice(2):['chromium'])await run(name)})().catch(e=>{console.error(e);process.exitCode=1});
