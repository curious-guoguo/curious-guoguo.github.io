// 用测试域名响应本地文件，确保各浏览器都会报告请求。旧页面的代码不会被执行。
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const engines=require('playwright');
const url='https://homepage.test/';
async function check(name) {
  const browser=await engines[name].launch(name==='chromium'?{channel:'chrome'}:{});
  try {
    const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce',serviceWorkers:'block'});
    const errors=[], requests=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(r.url().includes('assets/archive/'))requests.push(r.url())});
    let missing='';
    await page.route('**/*',route=>{
      const request=new URL(route.request().url());
      if(request.origin!==new URL(url).origin||route.request().method()!=='GET')return route.abort();
      const local=path.resolve(root,request.pathname.slice(1)||'index.html');
      assert.ok(local.startsWith(root+path.sep));
      if(missing&&request.pathname===missing)return route.fulfill({status:503,body:''});
      return route.fulfill({path:local});
    });
    page.setDefaultTimeout(12000);
    await page.goto(url+'#home');
    await page.waitForSelector('#islandKey');
    assert.equal(requests.length,0);
    await page.click('#featureMenu');
    await page.click('#settingsMenu [data-feature=machine]');
    const ready=()=>page.waitForFunction(()=>{
      const active=[...document.querySelectorAll('.machine-view img:not([hidden])')];
      const expected=document.querySelector('.machine-split')?.hidden?1:2;
      return active.length===expected&&active.every(i=>i.complete&&i.currentSrc===i.src&&i.naturalWidth===1280&&i.naturalHeight===800);
    });
    await ready();
    assert.equal(requests.length,2);
    assert.equal(new Set(requests).size,2);
    const first=page.locator('.machine-tools select').first(), second=page.locator('.machine-tools select').last();
    const versions=await first.locator('option').allTextContents();
    assert.ok(versions.length>=50);
    assert.equal(versions[0],'v1.0.0');
    assert.equal(new Set(versions).size,versions.length);
    assert.deepEqual(versions,versions.slice().sort((a,b)=>a.localeCompare(b,'en',{numeric:true})));
    missing='/assets/archive/1.0.0.webp';
    await first.selectOption({index:0});
    await page.waitForSelector('.machine-error:not([hidden])');
    missing='';
    await page.click('.machine-error button');
    await ready();
    assert.ok(await page.isHidden('.machine-error'));
    await second.selectOption({index:7});
    await ready();
    await page.click('.machine-tools button:visible');
    assert.equal(await first.inputValue(),'7');
    assert.equal(await second.inputValue(),'0');
    const bar=page.locator('.machine-split');
    await bar.focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await bar.inputValue(),'51');
    const bb=await bar.boundingBox();
    await page.mouse.move(bb.x+bb.width*.51,bb.y+bb.height/2);
    await page.mouse.down();
    await page.mouse.move(bb.x+bb.width*.83,bb.y+bb.height/2,{steps:5});
    await page.mouse.up();
    assert.ok(Math.abs(Number(await bar.inputValue())-83)<=2);
    assert.equal(await page.locator('.machine-view').evaluate(el=>el.style.getPropertyValue('--split')),await bar.inputValue()+'%');
    await page.click('.machine-tabs button:first-child');
    assert.ok(await bar.isHidden());
    await page.locator('.machine-position').press('Home');
    assert.equal(await first.inputValue(),'0');
    assert.equal(await page.locator('.machine-tools button').first().isDisabled(),true);
    await page.locator('.machine-position').press('End');
    assert.equal(await first.inputValue(),String(versions.length-1));
    for(let i=0;i<versions.length;i++){
      await first.selectOption({index:i});
      await ready();
      const img=page.locator('.machine-left');
      assert.ok((await img.getAttribute('alt')).startsWith(versions[i]+' · '));
      assert.equal(await page.locator('.machine-tools a').getAttribute('href'),await img.getAttribute('src'));
      assert.match(await img.getAttribute('src'),/^assets\/archive\/\d+\.\d+\.\d+\.webp$/);
    }
    for(const [width,height] of [[320,590],[390,844],[844,390],[1280,800]]) {
      await page.setViewportSize({width,height});
      for(const lang of ['zh','zh-TW','en','ja','ko','fr']) {
        await page.evaluate(lang=>applyLanguage(lang),lang);
        for(const mode of ['first','last']) {
          await page.click('.machine-tabs button:'+mode+'-child');
          const report=await page.evaluate(()=>{
            const b=document.querySelector('#cabinBody'),v=b.querySelector('.machine-view');
            return [b.scrollWidth-b.clientWidth,v.clientWidth,document.getElementById('cabinTitle').textContent];
          });
          assert.ok(report[0]<=1&&report[1]>200&&report[2].trim().length>0,JSON.stringify({width,lang,mode,report}));
        }
      }
    }
    await page.keyboard.press('Escape');
    await page.click('#siteNav [href="#about"]');
    await page.click('.history-meta .open-machine');
    await page.waitForSelector('#cabin[open][data-page="machine"]');
    await page.keyboard.press('Escape');
    assert.deepEqual(errors,[]);
    console.log(name,versions.length,'versions, timeline, split view, keyboard and 6 languages OK');
  }finally{await browser.close();}
}
(async()=>{for (const name of process.argv.length>2?process.argv.slice(2):['chromium']) await check(name)})().catch(e=>{console.error(e);process.exitCode=1});
