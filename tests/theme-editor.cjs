// 还原只作用于当前主题，确认就在编辑区内。预览和修改均保留在本机。
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const engines=require('playwright');
const url=pathToFileURL(path.resolve(__dirname,'../giscus-theme-editor.html')).href;
async function verify(browser,touch){
  const p=await browser.newPage({viewport:touch?{width:320,height:568}:{width:1280,height:720},hasTouch:touch,
    isMobile:touch&&browser.browserType().name()!=='firefox',reducedMotion:'reduce'});
  p.setDefaultTimeout(9500);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('dialog',async d=>{errors.push(d.type());await d.dismiss()});
  await p.route(/^https?:/,r=>r.abort());
  const use=s=>touch?p.tap(s):p.click(s);
  await p.goto(url);
  await p.waitForSelector('#reset:disabled');
  await use('#code');
  const initial=await p.inputValue('#source');
  assert.ok(initial.length>100);
  const dark=initial+'\n/* 本地修改 */';
  await p.fill('#source',dark);
  await use('#reset');
  await p.waitForSelector('#resetQuestion:visible');
  assert.equal(await p.locator('#resetQuestion button:visible').count(),2);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await p.keyboard.press('Escape');
  assert.equal(await p.inputValue('#source'),dark);
  assert.equal(await p.isVisible('#resetQuestion'),false);
  await use('#reset');await use('#resetCancel');
  assert.equal(await p.inputValue('#source'),dark);
  await use('#light');
  const light=await p.inputValue('#source')+'\n/* 另一套主题 */';
  await p.fill('#source',light);
  await use('#reset');await use('#dark');
  assert.equal(await p.isVisible('#resetQuestion'),false);
  await use('#reset');await use('#resetApply');
  assert.equal(await p.inputValue('#source'),initial);
  assert.equal(await p.locator('#reset:disabled').count(),1);
  await use('#light');
  assert.equal(await p.inputValue('#source'),light);
  assert.equal(await p.getAttribute('.brand a','href'),'index.html#guestbook');
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(touch?'触屏':'电脑','编辑、取消、还原、两套草稿隔离和返回留言板通过');
}
(async()=>{
  const list=process.argv.slice(2);
  for(const name of list.length?list:['chromium']){
    const b=await engines[name].launch(name==='chromium'?{channel:'chrome'}:{});
    try{await verify(b,false);await verify(b,true)}finally{await b.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1});
