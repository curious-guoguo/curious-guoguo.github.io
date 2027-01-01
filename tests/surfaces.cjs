// 只测渲染后的几何尺寸和可见内容。列宽随可用正文区改变。
const {chromium} = require('playwright');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const home = pathToFileURL(path.resolve(__dirname,'../index.html')).href;
async function check(b,mobile) {
  const p=await b.newPage({viewport:mobile?{width:393,height:852}:{width:1440,height:900},
    locale:'zh-CN',hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce',serviceWorkers:'block'});
  p.setDefaultTimeout(10000);
  const faults=[];
  p.on('pageerror',e=>faults.push(e.message));
  await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript(()=>{ localStorage.site_lang='zh';localStorage.site_glass='full'; });
  await p.goto(home+'#home');
  await p.waitForSelector('html:not(.starting):not(.first-surface) .home.active');
  const use=sel=>mobile?p.tap(sel):p.click(sel);
  const nav=async sel=>{if(mobile)await use('#sidebarOpen');await use(sel);if(!mobile)await p.mouse.move(1200,12)};
  const rect=sel=>p.locator(sel).first().boundingBox();
  const label=sel=>p.locator(sel).first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
  const size=(n,expected)=>assert.ok(Math.abs(n-expected)<1.2,n+' / '+expected);
  assert.equal(await p.locator('#sidebar .side-scroll :is(a,button)').count(),15);
  assert.equal(await p.locator('#sideDirectory,#allSections,#islandKey [role=button],button#islandKey').count(),0);
  for(const layer of ['::before','::after']) {
    assert.equal(await p.locator('.page-host').evaluate((n,pseudo)=>getComputedStyle(n,pseudo).content,layer),'none');
  }
  if(!mobile) {
    size((await rect('.hero-actions')).width,550);
    size((await rect('.destination-icon')).width,60);
    size((await rect('#noteList .thumb')).height,51);
  }
  await nav('#appearanceButton');
  const panel=await rect(mobile?'#navDrawer':'#settingsMenu');
  assert.deepEqual(panel,mobile?{x:0,y:0,...p.viewportSize()}:await rect('.page-host'));
  size((await rect('.paper-swatch')).height,mobile?36:99);
  size((await rect('[data-tools=appearance] .feature-link')).height,mobile?46:56);
  await use('#settingsClose');
  await nav('#siteNav [href="#vote"]');
  await p.waitForSelector('.vote-card .vote-btn');
  size(await label('.vote-name'),20);
  size(await label('.vote-btn'),14.4);
  size((await rect('.vote-btn')).height,45);
  await nav('#siteNav [href="#links"]');
  if(!mobile)size((await rect('[data-cards=links] .link-card')).height,144);
  await nav('#siteNav [href="#secret"]');
  await p.waitForSelector('#trapCard');
  const title=p.locator('#trapCard');
  for(const [lang,name] of [['zh-TW','千萬別點'],['en','DO NOT CLICK'],['ja','絶対にクリックしないで'],
      ['ko','절대 누르지 마세요'],['fr','NE PAS CLIQUER'],['zh','千万别点']]) {
    await p.evaluate(lang=>applyLanguage(lang),lang);
    assert.equal((await title.innerText()).trim(),name);
    assert.equal(await p.getByRole('button',{name,exact:true}).count(),1);
    assert.equal(await p.locator('#trapCard:is([data-hint],[title],[aria-describedby]),#trapCard [title],#trapCard .trap-hint').count(),0);
  }
  size((await rect('#trapCard')).height,91.2);
  size(await label('#trapLabel'),16.32);
  if(!mobile) {
    await title.hover();
    await p.waitForTimeout(310);
    assert.equal(await p.isVisible('#hoverHint'),false);
    await title.focus();
    await p.keyboard.down('Space');
    await p.waitForSelector('#festival-cards-holder .link-card');
    await p.keyboard.up('Space');
    assert.equal(await p.locator('#festival-cards-holder .link-card').count(),10);
  }
  assert.deepEqual(faults,[]);
  await p.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{for(const phone of [false,true])await check(browser,phone)}
  finally{await browser.close()}
  console.log('桌面与手机正文、控件尺寸、友情链接、隐藏关的六种语言和原有长按操作通过');
})().catch(e=>{console.error(e);process.exitCode=1});
