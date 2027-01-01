// 游乐场本页与精选弹窗使用同一批地址。测试只检查链接，不访问外站。
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const url = pathToFileURL(path.resolve(__dirname,'../index.html')).href;

async function verify(browser, touch) {
  const view = touch ? {width:390,height:844} : {width:1280,height:800};
  const page = await browser.newPage({viewport:view,locale:'zh-CN',hasTouch:touch,isMobile:touch,
    reducedMotion:touch?'no-preference':'reduce'});
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https?:/,r=>r.abort());
  await page.addInitScript(()=>{localStorage.site_lang='zh';localStorage.site_glass='full'});
  const use = s => touch ? page.tap(s) : page.click(s);
  const at = s => page.locator(s);
  const links = '.game-directory a.game-link';
  const addresses = s => at(s).evaluateAll(nodes=>nodes.map(n=>n.href));
  const ready = () => page.waitForSelector('html:not(.starting):not(.first-surface) .slide.active .game-jump');
  const hit = s => at(s).evaluate(el=>{
    const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    return el.contains(document.elementFromPoint(x,y)) && r.left>=0 && r.right<=innerWidth;
  });
  await page.goto(url+'#arcade',{waitUntil:'domcontentloaded'});
  await ready();
  const size = await page.evaluate(()=>({
    bloxd:SITE_DATA.bloxdGames.length, poki:SITE_DATA.pokiGames.length, boardgames:SITE_DATA.boardGames.length
  }));
  const total = Object.values(size).reduce((n,v)=>n+v,0);
  assert.equal(await at(links+':visible').count(),total);
  assert.equal(new Set(await addresses(links)).size,total);
  assert.deepEqual(await at('.game-link .game-summary:visible').allInnerTexts(),
    await page.evaluate(()=>[...SITE_DATA.bloxdGames,...SITE_DATA.pokiGames].map(game=>tx(game.desc))));
  assert.equal(await at('dialog[open]').count(),0);
  for(const [name,count] of Object.entries(size)) {
    const visible=await addresses('.game-group[data-source='+name+'] a');
    assert.equal(visible.length,count);
    await use('[data-cards=arcade] [data-action='+name+']');
    await page.waitForSelector('.boardgames-overlay[open]');
    assert.deepEqual(await addresses('.boardgames-grid a'),visible);
    await use('.boardgames-close');
    await page.waitForSelector('dialog[open]',{state:'detached'});
  }
  for(const [cat,count] of [['collection',size.bloxd+size.poki],['board',size.boardgames],['puzzle',0],['all',total]]) {
    await use('[data-cat-bar=arcade] [data-cat='+cat+']');
    assert.equal(await at(links+':visible').count(),count);
    assert.equal(await at('.game-jump').isVisible(),!!count);
    if(!count) continue;
    assert.equal(await at('.game-jump .cat-count').textContent(),String(count));
    await use('.game-jump');
    await page.waitForSelector('#gameHeading:focus');
    assert.ok(await hit('.game-back'));
    assert.equal(page.url(),url+'#arcade');
    await use('.game-back');
    assert.ok(await hit('.game-jump'));
    assert.equal(await at('.game-jump:focus').count(),1);
    assert.equal(await at('.slide.active .slide-body').evaluate(n=>n.scrollTop),0);
  }
  // 从不相关的分类搜索，激活同页的确切链接，不误开弹窗或外站。
  await use('[data-cat-bar=arcade] [data-cat=action]');
  for (const name of ['Bedwars','卡坦岛','Drive Mad']) {
    if(touch) await use('#sidebarOpen');
    await use('.section-search:visible');
    await page.fill('.ps-input',name);
    assert.equal(await at('.ps-item:first-child .ps-title').innerText(),name);
    if (touch) await use('.ps-item:first-child');
    else await page.keyboard.press('Enter');
    await page.waitForSelector('.game-link.card-highlight:focus');
    assert.equal(await at('.game-link:focus .game-name').innerText(),name);
    assert.ok(await hit('.game-link:focus'));
    assert.equal(await at('dialog[open]').count(),0);
  }
  await page.evaluate(()=>applyLanguage('fr'));
  if(touch) await use('#sidebarOpen');
    await use('.section-search:visible');
  assert.equal(await at('.ps-item:first-child .ps-title').innerText(),'Drive Mad');
  await use('.ps-item:first-child');
  await page.waitForSelector('.game-link.card-highlight:focus');
  assert.equal(await at('.game-link:focus').getAttribute('href'),await page.evaluate(()=>
    'https://poki.com/'+LANG_META[currentLang].poki+'/g/drive-mad'));
  if (touch) await use('#sidebarOpen');
  const active = '#siteNav a[href="#arcade"]';
  await use(active);
  await page.waitForFunction(()=>document.querySelector('.slide.active .slide-body').scrollTop===0);
  await use(touch?'#mobileLogo':'#siteLogo');await page.waitForURL(url+'#home');
  await use('.ps-open');await page.fill('.ps-input','Level Devil');
  await use('.ps-item:first-child');
  await page.waitForSelector('.slide.active .game-link:focus');
  assert.equal(await at('.game-link:focus .game-name').innerText(),'Level Devil');
  assert.equal(page.url(),url+'#arcade');
  for (const [width,height] of (touch?[[320,568],[390,844],[568,320]]:[[769,640],[1280,800]])) {
    await page.setViewportSize({width,height});
    const issues=await page.evaluate(mobile=>{
      const bad=[];
      for(const lang of ['zh','zh-TW','en','ja','ko','fr']){
        applyLanguage(lang);
        const targets=document.querySelectorAll('.game-link, .game-summary, .game-jump, .game-back, .game-group h3, .game-directory, .games-heading');
        for(const el of targets){
          const r=el.getBoundingClientRect();
          if(!r.width || r.left<0 || r.right>innerWidth+1 || el.scrollWidth>el.clientWidth+1 ||
              (mobile && el.matches('.game-link') && r.height<44)) bad.push([lang,el.className,el.innerText.slice(0,25)]);
        }
      }
      return bad;
    },touch);
    assert.deepEqual(issues,[],width+' '+JSON.stringify(issues.slice(0,5)));
  }
  assert.deepEqual(errors,[]);assert.equal(page.context().pages().length,1);
  await page.close();
  console.log(touch?'手机':'电脑',total+' 个游戏本页直达、弹窗地址、分类、搜索、焦点、最近记录与六语布局通过');
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{await verify(browser,false);await verify(browser,true)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
