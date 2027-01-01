// 同一批链接应在原栏目、收藏夹和首页出现。浏览器只请求本地页面。
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const file=pathToFileURL(path.resolve(__dirname,'../index.html')).href;

async function verify(browser,touch) {
  const viewport=touch?{width:390,height:844}:{width:1280,height:800};
  const p=await browser.newPage({viewport,isMobile:touch,hasTouch:touch,locale:'zh-CN',reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript(()=>{localStorage.site_lang='zh';localStorage.site_glass='full'});
  const at=s=>p.locator(s);
  const use=s=>touch?p.tap(s):p.click(s);
  const ready=()=>p.waitForSelector('html:not(.starting):not(.first-surface) .slide.active');
  const address=s=>at(s).evaluateAll(nodes=>nodes.map(n=>n.href));
  const hit=s=>at(s).evaluate(n=>{
    const r=n.getBoundingClientRect();
    return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  });
  await p.goto(file+'#tools');await ready();
  const id='tools/Desmos',subject='.link-card[data-site-id="'+id+'"]';
  const desmos=await address(subject+' .split-item');
  if(!touch)await at(subject).hover();
  await use('[data-save-site="'+id+'"]');
  await use('.slide.active .section-favorites');
  assert.deepEqual(await address('.favorite-row .collection-link:visible'),desmos);
  await use('.favorite-row [data-act=pin]');
  await use('#cabinClose');await use(touch?'#mobileLogo':'#siteLogo');
  await p.waitForURL(file+'#home');
  assert.deepEqual(await address('.pinned-group .collection-link:visible'),desmos);
  await use('.pin-jump');
  assert.ok(await hit('.pinned-group .collection-link:focus'));
  assert.equal(p.url(),file+'#home');
  await use('.pin-return');
  assert.ok(await hit('.pin-jump:focus'));
  if(touch) {
    await p.setViewportSize({width:568,height:320});
    await use('.pin-jump');
    assert.ok(await at('.pinned-group .collection-link:focus').evaluate(el=>{
      const rect=el.getBoundingClientRect();
      return rect.top>=document.querySelector('.hero-body').getBoundingClientRect().top &&
        rect.bottom<=innerHeight;
    }));
    await p.setViewportSize(viewport);
  }
  await use('.pin-origin');await p.waitForSelector(subject+'.card-highlight:focus');
  await use(touch?'#mobileLogo':'#siteLogo');

  // 用浏览器现有数据格式还原全部合集，夹入一条不在站点清单里的记录。
  const ids=await p.evaluate(()=>{
    const data=JSON.parse(localStorage.site_personal_v1);
    const ids=SITE_ENTRIES.filter(x=>x.card.type==='split'||x.card.action==='boardgames').map(x=>x.id);
    data.items=[...ids,'tools/missing'].map(id=>({id,pin:true,folder:''}));
    localStorage.site_personal_v1=JSON.stringify(data);
    return ids;
  });
  await p.reload();await ready();
  assert.equal(await at('.pinned-group:visible').count(),ids.length);
  assert.equal(await at('.personal-pin:visible').count(),ids.length);
  assert.equal(await at('.pinned-collections a a,.pinned-collections button a,.pinned-collections a button').count(),0);
  const checks=await p.evaluate(touch=>{
    const bad=[];
    const links=scope=>[...document.querySelectorAll(scope)].map(n=>n.href).sort();
    for(const lang of ['zh-TW','en','ja','ko','fr','zh']){
      applyLanguage(lang);
      const source=[];
      for(const name of SITE_SECTIONS){
        go(SLIDE_KEYS.indexOf(name));
        source.push(...links('.slide.active .split-item[href],.slide.active .game-link'));
      }
      source.sort();go(0);
      for(const scope of ['.pinned-collections','.favorite-row']){
        if(scope==='.favorite-row')Cabin.show('favorites');
        const subset=links(scope+' .collection-link');
        if(JSON.stringify(subset)!==JSON.stringify(source))bad.push([lang,scope,'links',subset.length,source.length]);
        for(const el of document.querySelectorAll(scope+' .collection-link')){
          if(!el.offsetWidth || !el.innerText.trim() || el.scrollWidth>el.clientWidth+1 ||
            (touch && el.offsetHeight<44) || el.target!=='_blank'||!el.relList.contains('noopener')){
            bad.push([lang,scope,el.innerText]);
          }
        }
      }
      document.getElementById('cabin').close();
    }
    return bad;
  },touch);
  assert.deepEqual(checks,[]);
  for (const key of ids){
    const sel='[data-site-id="'+key+'"]';
    await use('.pin-jump'+sel);
    assert.ok(await hit('.pinned-group'+sel+' .collection-link:focus'),key);
    await use('.pinned-group'+sel+' .pin-return');
    assert.ok(await hit('.pin-jump'+sel+':focus'),key);
  }
  await use('.pin-heading');
  await use('.favorite-row:first-child [data-step=down]');
  const order=s=>at(s).evaluateAll(rows=>rows.map(n=>n.dataset.siteId));
  assert.deepEqual(await order('.pinned-group'),await order('.favorite-row'));
  await use('.favorite-row:first-child [data-act=pin]');
  assert.equal(await at('.pinned-group').count(),ids.length-1);
  assert.equal(await at('.favorite-row').count(),ids.length);
  await use('#cabinClose');
  await p.evaluate(()=>Cabin.show('layout'));
  await use('[data-module=pins] .cabin-switch');
  assert.equal(await at('.personal-pins:visible,.pinned-collections:visible').count(),0);
  await use('[data-module=pins] .cabin-switch');await use('#cabinClose');
  assert.equal(await at('.pinned-group:visible').count(),ids.length-1);

  // 命中子链接时聚焦具体目标，保留站内导航，不替用户打开外站。
  const search=async (query,expected)=>{
  if(touch) await use('#sidebarOpen');
  await use('.section-search:visible');
    await p.fill('.ps-input',query);
    assert.equal(await at('.ps-item.on .ps-title').innerText(),expected);
    if(touch)await use('.ps-item.on');else await p.keyboard.press('Enter');
    await p.waitForSelector('.slide.active .split-item:focus.card-highlight');
    assert.ok(await hit('.slide.active .split-item:focus'));
    const result=await at('.split-item:focus').getAttribute('href');
    assert.equal(await at('dialog[open]').count(),0);
    return result;
  };
  await use('.destination[data-count=tools]');
  await use('[data-cat-bar=tools] .cat-chip[data-cat=image]');
  assert.equal(await search('科学计算器','科学计算器'),'https://www.desmos.com/scientific');
  assert.equal(await search('desmos.com/geometry','几何'),'https://www.desmos.com/geometry');
  assert.equal(await at('[data-cat-bar=tools] .cat-chip.on').getAttribute('data-cat'),'all');
  assert.deepEqual(await p.evaluate(()=>Search.suggest('GitHub Pages 官网').slice(0,2).map(x=>x.section).sort()),
    ['circlexhy的主页','kxyjs']);
  await use(touch?'#mobileLogo':'#siteLogo');
  assert.equal(await search('kxyjs.github.io','GitHub Pages 官网'),'https://kxyjs.github.io');
  await use(touch?'#mobileLogo':'#siteLogo');
  assert.equal(await search('poki 主站','poki 主站'),'https://poki.com/zh');
  await p.evaluate(()=>applyLanguage('fr'));
  if(touch) await use('#sidebarOpen');
  await use('.section-search:visible');
  assert.equal(await at('.ps-item.on .ps-title').innerText(),'poki Accueil');
  await use('.ps-item.on');
  assert.equal(await at('.split-item:focus').getAttribute('href'),'https://poki.com/fr');
  assert.equal(p.context().pages().length,1);
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(touch?'手机':'电脑',ids.length+' 组合集收藏、置顶、同页跳转、排序、隐藏、六语地址和可点区域通过');
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {await verify(browser,false);await verify(browser,true)} finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
