// 只从回环地址提供本版本文件，模拟联网、离线、外部站点和手机方向。不会安装到系统。
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const http=require('node:http'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
let release='', fail=false, outage=false;
const published=/^const VERSION='([0-9.]+)';/m.exec(fs.readFileSync(path.join(root,'sw.js'),'utf8'))[1];
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(!url.pathname.startsWith('/demo/')){res.writeHead(404);return res.end()}
  const file=path.resolve(root,decodeURIComponent(url.pathname.slice(6))||'index.html');
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){
    res.writeHead(404);return res.end();
  }
  const name=path.basename(file);
  if((fail&&name==='icon-512.png')||(outage&&name==='index.html')){
    res.writeHead(503);return res.end('Temporarily unavailable');
  }
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});
  if(release&&['index.html','sw.js','content.js','releases.js'].includes(name)){
    return res.end(fs.readFileSync(file,'utf8').replaceAll(published,release));
  }
  fs.createReadStream(file).pipe(res);
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const url='http://127.0.0.1:'+server.address().port+'/demo/';
    const c=await browser.newContext({viewport:{width:1260,height:800},hasTouch:true});
    const p=await c.newPage(),errors=[];
    await c.route(/^https:/,r=>r.abort());
    p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(18000);
    await p.addInitScript(()=>{localStorage.site_glass='full';localStorage.site_lang='zh'});
    await p.goto(url+'#home');
    const ready=()=>p.waitForSelector('html:not(.starting):not(.first-surface) #islandKey');
    const panel=async()=>{await p.click('#settingsButton');await p.click('#settingsMenu [data-feature=space]')};
    const close=()=>p.keyboard.press('Escape');
    await ready();await panel();
    const version=await p.evaluate(()=>SITE_DATA.version);
    assert.equal(version,published);
    assert.equal(await p.evaluate(()=>document.documentElement.hasAttribute('data-depth')),false);
    await p.waitForFunction(()=>navigator.serviceWorker.controller&&document.querySelector('.app-heading p').textContent.includes('已就绪'),null,{timeout:45000});
    const manifest=await p.evaluate(()=>fetch(document.querySelector('link[rel="manifest"]').href).then(r=>r.json()));
    assert.equal(manifest.start_url,'./#home');assert.equal(manifest.display,'standalone');
    assert.deepEqual(manifest.icons.map(i=>i.sizes),['192x192','512x512']);
    assert.deepEqual(await p.evaluate(async icons=>Promise.all(icons.map(async({src})=>{const i=new Image();i.src=src;await i.decode();return i.naturalWidth})),manifest.icons),[192,512]);
    const state=await p.evaluate(async()=>{
      const keys=await caches.keys();
      const store=await caches.open(keys.find(k=>k.startsWith('curious-guoguo-home:')));
      return {keys,urls:(await store.keys()).map(r=>r.url)};
    });
    assert.ok(state.keys.includes('curious-guoguo-home:/demo/:'+version));
    assert.ok(state.urls.length>35);
    assert.ok(state.urls.every(u=>u.startsWith(url)&&!u.includes('archive/')&&!u.includes('giscus')&&!u.includes('letter/')));
    assert.ok(state.urls.some(u=>u.includes('assets/tide.svg?v=')));
    await p.evaluate(()=>{
      window.installAttempts=0;
      const event=new Event('beforeinstallprompt',{cancelable:true});
      Object.assign(event,{prompt:async()=>++window.installAttempts,userChoice:Promise.resolve({outcome:'dismissed'})});
      dispatchEvent(event);
    });
    await p.click('.app-install');
    assert.equal(await p.evaluate(()=>window.installAttempts),1);
    assert.equal(await p.locator('#motionSwitch').count(),0);
    await p.click('#appearanceButton');await p.click('#settingsMenu [data-feature=motion]');
    await p.click('#motionSwitch');
    await p.evaluate(()=>Object.defineProperty(DeviceOrientationEvent,'requestPermission',{configurable:true,value:async()=>'denied'}));
    await p.click('#tiltSwitch');
    await p.waitForFunction(()=>document.getElementById('motionStatus').innerText.includes('未收到'));
    await p.evaluate(()=>Object.defineProperty(DeviceOrientationEvent,'requestPermission',{configurable:true,value:async()=>'granted'}));
    await p.click('#tiltSwitch');await close();
    await p.evaluate(()=>{
      for(const n of [0,13])dispatchEvent(new DeviceOrientationEvent('deviceorientation',{gamma:n,beta:n}));
    });
    await p.waitForFunction(()=>parseFloat(document.querySelector('#littleG').style.translate)>0);
    await p.mouse.move(30,20);await p.mouse.move(1100,300);
    await p.waitForFunction(()=>parseFloat(document.querySelector('.starfield').style.translate)<0);
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.waitForFunction(()=>!document.querySelector('#littleG').style.translate);
    assert.ok(!await p.evaluate(()=>document.documentElement.hasAttribute('data-depth')));
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.evaluate(()=>glassQuality.select('lite'));
    await p.waitForFunction(()=>!document.documentElement.hasAttribute('data-depth'));
    await p.evaluate(()=>glassQuality.select('full'));await panel();
    assert.equal(await p.locator('#motionSwitch').count(),0);
    await p.click('#appearanceButton');await p.click('#settingsMenu [data-feature=motion]');
    await p.click('#motionSwitch');await close();
    await c.setOffline(true);
    await p.reload();await ready();
    assert.equal(await p.evaluate(()=>SITE_DATA.version),version);
    assert.equal(await p.locator('.note-link').count(),6);
    assert.ok(await p.locator('#littleG img').evaluate(i=>i.naturalWidth>0));
    await p.click('#allNotes');await p.click('.directory-entry[data-id="draw"]');
    await p.waitForSelector('.reader[open]');assert.ok((await p.innerText('#noteTitle')).length);
    await p.goto(url+'index.html#home');await ready();
    await p.click('.hero-actions .ps-open');await p.waitForSelector('.search-dialog[open]');await close();
    await panel();await p.waitForFunction(()=>document.querySelector('.app-heading p').textContent.includes('已就绪'));
    await p.setViewportSize({width:320,height:600});
    for (const lang of ['zh','zh-TW','en','ja','ko','fr']){
      await p.evaluate(l=>applyLanguage(l),lang);
      assert.ok(await p.locator('#cabinBody').evaluate(e=>e.scrollWidth<=e.clientWidth+1),lang);
    }
    // 系统出现临时错误时走已保存的首页，登录回调与其他查询必须走网络。
    await c.setOffline(false);
    outage=true;
    const queried=await p.goto(url+'?callback=public-test');
    assert.equal(queried.status(),503);
    const fallback=await p.goto(url+'#home');await ready();
    assert.equal(fallback.status(),200);assert.ok(fallback.fromServiceWorker());
    assert.equal(await p.evaluate(()=>SITE_DATA.version),version);
    outage=false;

    // 缺一份图片的更新要完整回滚，原来的离线版仍可用。重试成功才切换。
    const refresh=()=>p.evaluate(async()=>{
      const reg=await navigator.serviceWorker.ready;
      const found=new Promise(resolve=>reg.addEventListener('updatefound',()=>{
        const next=reg.installing;
        next.addEventListener('statechange',()=>{
          if(['redundant','activated'].includes(next.state))resolve(next.state);
        });
      },{once:true}));
      await reg.update();
      return Promise.race([found,new Promise((_,reject)=>setTimeout(()=>reject(Error('update stalled')),16000))]);
    });
    await p.evaluate(()=>caches.open('unrelated-cache').then(()=>true));
    release='99.10.1';fail=true;
    assert.equal(await refresh(),'redundant');
    const keys=()=>p.evaluate(async()=>(await caches.keys()).sort());
    assert.deepEqual(await keys(),['curious-guoguo-home:/demo/:'+version,'unrelated-cache']);
    await c.setOffline(true);await p.reload();await ready();
    assert.equal(await p.evaluate(()=>SITE_DATA.version),version);
    release='99.10.2';fail=false;
    await c.setOffline(false);
    assert.equal(await refresh(),'activated');
    assert.deepEqual(await keys(),['curious-guoguo-home:/demo/:'+release,'unrelated-cache']);
    await c.setOffline(true);await p.reload();await ready();
    assert.equal(await p.evaluate(()=>SITE_DATA.version),release);
    assert.equal(await p.locator('.note-link').count(),6);
    assert.deepEqual(errors,[]);
    console.log('Chromium',version,state.urls.length,'静态资源、图标、安装入口、倾斜授权、视差、离线搜索与阅读、网络异常、离线版本更新与回滚通过');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
