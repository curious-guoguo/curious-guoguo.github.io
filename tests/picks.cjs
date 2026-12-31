// 推荐顺序与目录顺序独立。只读本地页面，拦截所有外部请求。
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const engines = require('playwright');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

async function check(browser, engine) {
  const page = await browser.newPage({viewport:{width:1360,height:840},hasTouch:true,reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror', err=>errors.push(err.message));
  page.setDefaultTimeout(14000);
  await page.route(/^https?:/, r => r.abort());
  await page.addInitScript(()=>{localStorage.site_lang='zh'; localStorage.site_glass='full'});
  const ready = () => page.waitForSelector('html:not(.starting):not(.first-surface) .note-link');
  const picks = () => page.locator('#noteList .note-link[data-recommended]').evaluateAll(list=>list.map(el=>el.dataset.id));
  const all = () => page.locator('#noteList .note-link').evaluateAll(list=>list.map(el=>el.dataset.id).sort());
  const pickAgain = async () => {
    const prev = await picks();
    await page.tap('#shuffleNotes');
    const next = await picks();
    assert.equal(next.length,3);
    assert.equal(new Set([...prev,...next]).size,6);
    assert.deepEqual(await all(),[...original].sort());
    return next;
  };
  await page.goto(url+'#home');
  await ready();
  const original = await page.evaluate(()=>SITE_DATA.notes.map(n=>n.id));
  const first = await picks();
  assert.deepEqual(await all(),[...original].sort());
  assert.equal(new Set(first).size,3);
  const fresh = await pickAgain();
  // 每个按钮都要打开它所写的文章，包括不在目录前三项的文章。
  for (const id of fresh.concat(await pickAgain())) {
    if (!(await picks()).includes(id)) await pickAgain();
    const button = page.locator('#noteList button[data-id="'+id+'"]');
    const title = await button.getAttribute('aria-label');
    await button.tap();
    await page.waitForSelector('.reader[open] #noteTitle');
    assert.equal(await page.textContent('#noteTitle'),title);
    assert.equal(await page.evaluate(()=>location.hash),'#note/'+id);
    assert.equal(await page.textContent('#noteIndex'),(original.indexOf(id)+1)+' / '+original.length);
    await page.tap('#readerIndex');
    assert.deepEqual(await page.locator('.directory-entry').evaluateAll(els=>els.map(el=>el.dataset.id)),original);
    await page.keyboard.press('Escape');
    await page.waitForSelector('.reader[open]',{state:'detached'});
    assert.ok((await picks()).includes(id));
  }
  const saved = await picks();
  for (const lang of ['zh-TW','fr','ko','ja','en','zh']) {
    await page.evaluate(language=>applyLanguage(language),lang);
    assert.deepEqual(await picks(),saved);
    assert.equal(await page.getAttribute('#shuffleNotes','aria-label'),await page.evaluate(()=>t('journal_more')));
    for (const [width,height] of [[320,568],[390,844],[768,600],[769,560],[1081,800],[1360,840]]) {
      await page.setViewportSize({width,height});
      const issue=await page.evaluate(()=>{
        const wrap=document.querySelector('.journal'), list=document.querySelector('#noteList');
        const head=document.querySelector('#journalTitle').getBoundingClientRect();
        const tools=document.querySelector('.journal-tools').getBoundingClientRect();
        const left=wrap.getBoundingClientRect().left;
        const errors=[];
        if(wrap.scrollWidth>wrap.clientWidth+2 || list.scrollWidth>list.clientWidth+2) errors.push('overflow');
        if((head.bottom>tools.top+1 && head.right>tools.left+1) || tools.right>innerWidth+1 || head.left<left-1) errors.push('title');
        if(list.querySelectorAll('.note-link').length!==SITE_DATA.notes.length)errors.push('missing note');
        for(const el of list.querySelectorAll('button')) {
          if(el.scrollWidth>el.clientWidth+2)errors.push(el.dataset.id+' overflow');
          if(el.getAttribute('aria-label')!==tx(SITE_DATA.notes.find(n=>n.id===el.dataset.id).text).title)errors.push('title mismatch');
        }
        return errors;
      });
      assert.deepEqual(issue,[],lang+' '+width+' '+JSON.stringify(issue));
    }
  }
  await page.setViewportSize({width:390,height:844});
  await pickAgain();
  await page.focus('#shuffleNotes');
  const last = await picks();
  await page.keyboard.press('Enter');
  assert.equal(new Set([...last,...await picks()]).size,6);
  await page.waitForSelector('#shuffleNotes:focus');
  const shown = await picks();
  await page.reload();
  await ready();
  assert.notDeepEqual([...(await picks())].sort(),shown.sort());
  // 私密浏览中禁用临时存储也能阅读、换组。
  await page.addInitScript(()=>Object.defineProperty(window,'sessionStorage',{get(){throw Error('blocked')}}));
  await page.reload();
  await ready();
  await pickAgain();
  assert.deepEqual(errors,[]);
  console.log(engine,'推荐无重复，六篇直达与目录一致，切语言和后退不变，键盘、触摸、刷新与禁用储存通过');
  await page.close();
}

(async()=>{
  const args=process.argv.slice(2);
  for (const engine of args.length?args:['chromium']) {
    const b=await engines[engine].launch({headless:true,...(engine==='chromium'?{channel:'chrome'}:{})});
    try { await check(b,engine); } finally { await b.close(); }
  }
})().catch(error=>{console.error(error);process.exitCode=1});
