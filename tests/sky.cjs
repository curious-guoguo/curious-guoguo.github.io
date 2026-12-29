// 模拟公开天气服务，检查实时天气、断网、关闭、缓存和成就。所有外部请求均被拦截。
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path'),engines=require('playwright');
const base=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
async function exercise(name){
  const b=await engines[name].launch(name==='chromium'?{channel:'chrome'}:{});
  try{
    const c=await b.newContext({viewport:{width:1280,height:820},reducedMotion:'no-preference'});
    const p=await c.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(14000);
    let searches=0,calls=0,condition=71;
    await c.route(/^https?:/,r=>{
      const url=new URL(r.request().url());
      if(url.hostname==='geocoding-api.open-meteo.com'){
        searches++;
        if(url.searchParams.get('name')==='empty')return r.fulfill({json:{}});
        return r.fulfill({json:{results:[
          {name:'Test City',admin1:'One',country:'Earth',latitude:34.2842,longitude:-15.6662},
          {name:'<b>Main</b>',latitude:36,longitude:0},
          {name:'Invalid',latitude:360,longitude:90}
        ]}});
      }
      if(url.hostname==='api.open-meteo.com'){
        calls++;
        assert.equal(url.searchParams.get('latitude'),'34.3');assert.equal(url.searchParams.get('longitude'),'-15.7');
        if(condition===-1)return r.abort();
        return r.fulfill({json:{current:{temperature_2m:3.5,weather_code:condition,is_day:0}}});
      }
      return r.abort();
    });
    const ready=()=>p.waitForSelector('html:not(.starting) #islandKey:enabled');
    const show=id=>p.evaluate(id=>Cabin.show(id),id);
    const close=()=>p.keyboard.press('Escape');
    const mode=m=>p.click('.sky-mode[data-mode="'+m+'"]');
    const sky=()=>p.locator('.sky-layer').getAttribute('data-sky');
    const earned=()=>p.evaluate(()=>JSON.parse(localStorage.site_badges_v1||'[]'));
    const action=async(q='Test City')=>{await p.fill('.sky-input',q);await p.click('.sky-form button')};
    await p.goto(base+'#home');await ready();await show('sky');
    assert.equal(await sky(),'off');assert.equal(calls+searches,0);
    await p.evaluate(()=>glassQuality.select('full'));
    await mode('snow');
    assert.equal(await sky(),'snow');
    const anim=()=>p.locator('.sky-layer i').first().evaluate(el=>getComputedStyle(el).animationName);
    assert.equal(await anim(),'sky-fall');
    await p.emulateMedia({reducedMotion:'reduce'});assert.equal(await anim(),'none');
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.evaluate(()=>glassQuality.select('lite'));assert.equal(await anim(),'none');
    for(const scene of ['sun','stars','rain','cloud','dusk','day']){
      await mode(scene);assert.ok(scene==='day'?['dusk','stars','sun'].includes(await sky()):await sky()===scene);
    }
    assert.deepEqual(await earned(),['sky']);
    assert.equal(calls+searches,0);
    await action('empty');await p.waitForFunction(()=>document.querySelector('.sky-status').innerText.includes('没找到'));
    await action();await p.waitForSelector('.sky-results button');
    assert.equal(await p.locator('.sky-results button').count(),2);
    assert.equal(await p.locator('.sky-results b').count(),0);
    assert.equal(calls,0);
    await p.locator('.sky-results button').first().click();
    await p.waitForFunction(()=>document.querySelector('.sky-info').innerText.includes('4°C'));
    assert.equal(await sky(),'snow');assert.equal(calls,1);
    await p.reload();await ready();await show('sky');
    assert.equal(await sky(),'snow');assert.equal(calls,1);
    await p.locator('.sky-info button:last-child').click();
    assert.equal(await sky(),'off');assert.equal(await p.evaluate(()=>localStorage.getItem('site_sky_v1')),null);
    condition=-1;
    await action();await p.locator('.sky-results button').first().click();
    await p.waitForFunction(()=>document.querySelector('.sky-info').innerText.includes('暂时'));
    condition=0;
    await p.locator('.sky-info button:visible').first().click();
    await p.waitForSelector('.sky-layer[data-sky="stars"]',{state:'attached'});
    await mode('off');await close();
    await p.evaluate(()=>{for(let i=0;i<5;i++)document.getElementById('littleG').click()});
    assert.ok((await earned()).includes('pilot'));
    await show('machine');await p.locator('.machine-split').press('ArrowLeft');
    assert.ok((await earned()).includes('time'));
    await close();
    await p.evaluate(()=>go(SLIDE_KEYS.indexOf('secret')));
    await p.waitForFunction(()=>JSON.parse(localStorage.site_badges_v1).includes('secret'));
    await p.evaluate(()=>go(0));
    await p.evaluate(()=>Journal.openNote(0));
    await p.click('.reading-actions button:last-child');
    assert.ok((await earned()).includes('orbit'));await close();
    // 读者窗口通过 history.back() 关闭。等页面回到首页，才可以再次点击时钟。
    await p.waitForFunction(()=>location.hash==='#home'&&!document.querySelector('.reader[open]'));
    await show('badges');await p.click('#medalsEnabled');
    await p.click('.medals-actions button');await p.click('.medals-actions button:last-child');
    assert.deepEqual(await earned(),[]);
    await show('sky');await mode('sun');assert.deepEqual(await earned(),[]);
    await p.setViewportSize({width:320,height:590});
    for(const lang of ['zh','zh-TW','en','ja','ko','fr']){
      await p.evaluate(lang=>applyLanguage(lang),lang);
      for (const id of ['sky','badges']){
        await show(id);
        assert.ok(await p.locator('#cabinBody').evaluate(e=>e.scrollWidth<=e.clientWidth+1),id+lang);
      }
    }
    await close();
    const n=calls;
    await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}}));
    await p.reload();await ready();await show('sky');await mode('rain');await show('badges');
    assert.equal(await p.locator('[data-medal="sky"]').getAttribute('data-earned'),'true');
    assert.equal(calls,n);assert.deepEqual(errors,[]);
    console.log(name,'预设、天气查询/缓存/断网重试、隐私、暂停动画、成就、六语和禁用存储通过');
  }finally{await b.close()}
}
(async()=>{for(const name of process.argv.length>2?process.argv.slice(2):['chromium'])await exercise(name)})().catch(e=>{console.error(e);process.exitCode=1});
