// 假数据仅用于隔离测试。所有 GitHub 请求都在浏览器里拦截，不创建 Issue，不写系统剪贴板。
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const {pathToFileURL} = require('node:url');
const engines = require('playwright');
const root = pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const repo = 'curious-guoguo/curious-guoguo.github.io';
const api = 'https://api.github.com/repos/'+repo+'/issues';
const prefix = '[读者来稿] ';
const issues = 'https://github.com/'+repo+'/issues';
const sample = (n,title='第 '+n+' 篇',body='一段短文。')=>({
  number:n, state:'open', user:{login:'reader-'+n},created_at:'2026-06-22T08:22:56Z',
  title:prefix+title,body,html_url:issues+'/'+n
});
async function verify(b,engine) {
  const ctx=await b.newContext({viewport:{width:1360,height:840},reducedMotion:'reduce',hasTouch:true,serviceWorkers:'block',acceptDownloads:true,locale:'zh-CN'});
  const p=await ctx.newPage();
  const errors=[],calls=[],other=[];
  const article='初稿 & <文本> #1';
  const body='第一段 + 1 = 2 & # ?\n\n第二段。🌙\n<em>保持原文</em>';
  let feed=[],single=new Map(),status=200,delay,slowPage=0;
  p.setDefaultTimeout(13000);
  ctx.on('page',tab=>tab.on('pageerror',e=>errors.push(e.message)));
  p.on('pageerror',e=>errors.push(e.message));
  await ctx.route(/^https?:/,async route=>{
    const req=route.request(), url=req.url();
    if(!url.startsWith(api)) {
      if (req.method()!=='GET' || url.startsWith('https://github.com/') || url.includes('outside.invalid')) other.push([req.method(),url]);
      return route.abort();
    }
    calls.push({url,method:req.method(),body:req.postData()});
    const ref=new URL(url);
    const headers={'access-control-allow-origin':'*','access-control-expose-headers':'x-ratelimit-reset,x-ratelimit-remaining,retry-after'};
    if(status===0)return route.abort();
    if(status===403) Object.assign(headers,{'x-ratelimit-remaining':'0','x-ratelimit-reset':String(Math.trunc(Date.now()/1000)+120)});
    const n=Number(ref.pathname.split('/').at(-1));
    const page=Number(ref.searchParams.get('page'));
    const limit=Number(ref.searchParams.get('per_page'));
    const value=n ? single.get(n) : feed.slice((page-1)*limit,page*limit);
    if(delay && page===slowPage)await delay;
    await route.fulfill({status:value==null?404:status,json:status===200?value??{}:{message:'no'},headers}).catch(()=>{});
  });
  await ctx.addInitScript(()=>{
    localStorage.site_lang='zh';
    localStorage.site_glass='full';
    Object.defineProperty(navigator,'clipboard',{value:{async writeText(t){
      if(window.refuse)throw Error('blocked');
      window.copied=t;
    }}});
    document.execCommand=()=>false;
  });
  const tap=sel=>p.locator(sel).tap();
  const wait=sel=>p.waitForSelector(sel);
  const at=hash=>p.waitForFunction(h=>location.hash===h,hash);
  const closed=()=>p.waitForSelector('.reader[open]',{state:'detached'});
  const clear=async()=>{await p.keyboard.press('Escape');await closed()};
  const count=sel=>p.locator(sel).count();
  const again=async()=>{await tap('#refreshMail');await p.waitForFunction(()=>!document.querySelector('#refreshMail').disabled)};
  const ready=()=>wait('html:not(.starting):not(.first-surface) #readLetters');
  const fit=async where=>{
    const result=await p.evaluate(()=>{
      const errors=[];
      const desk=document.querySelector('#mailDesk');
      const box=document.querySelector('.reader-page').getBoundingClientRect();
      if(box.left<-.5||box.right>innerWidth+1||box.top<-.5||box.bottom>innerHeight+1)errors.push('panel '+JSON.stringify(box));
      for (const row of document.querySelectorAll('.reader[open] header, #mailDesk, #mailDesk .mail-tools, #mailDesk .mail-list, #mailDesk .letter-paper, #mailDesk .mail-bottom')) {
        if(row.scrollWidth>row.clientWidth+2)errors.push(row.id||row.className);
      }
      for(const el of desk.querySelectorAll('a,button,input,textarea,summary')){
        if(!el.offsetWidth)continue;
        const r=el.getBoundingClientRect();
        if(r.left<box.left || r.right>box.right+1 || r.height<33) errors.push((el.id||el.className)+' '+r.width+'x'+r.height);
      }
      return errors;
    });
    assert.deepEqual(result,[],where+' '+JSON.stringify(result));
  };
  await p.goto(root+'#home');
  await ready();
  assert.equal(calls.length,0);
  await tap('#readLetters');await at('#letters');await wait('.mail-empty');
  await fit('inbox');
  assert.equal(calls.length,1);
  await tap('#newLetter');await at('#write');
  await tap('#previewLetter');await wait('#letterTitle[aria-invalid]');
  await p.fill('#letterTitle',article);
  await tap('#previewLetter');await wait('#letterBody[aria-invalid]');
  await p.fill('#letterBody',body);
  await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('ArrowRight');
  await at('#write');
  assert.equal(await p.inputValue('#letterBody'),body);
  await fit('editor');
  assert.ok((await p.textContent('.draft-line')).includes('草稿'));
  const saved=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('site_letter_v1_')));
  assert.equal(saved.length,1);
  await p.reload();await wait('#letterBody');
  assert.equal(await p.inputValue('#letterBody'),body);
  assert.equal(await p.inputValue('#letterTitle'),article);
  await tap('#previewLetter');
  assert.equal(await p.textContent('.letter-text'),body);
  assert.equal(await count('.letter-text em'),0);
  assert.equal(await count('#openGitHub'),0);
  assert.equal(calls.length,1);
  await tap('#submitLetter');
  const href=new URL(await p.getAttribute('#openGitHub','href'));
  assert.equal(href.origin+href.pathname,issues+'/new');
  assert.equal(href.searchParams.get('body'),body);
  assert.equal(href.searchParams.get('title'),prefix+article);
  assert.equal(await p.getAttribute('#openGitHub','rel'),'noopener noreferrer');
  await tap('#copyLetter');
  await p.waitForFunction(s=>window.copied===s,body);
  await p.evaluate(()=>window.refuse=true);
  await tap('#copyLetter');
  await wait('.mail-copy:focus');
  assert.equal(await p.inputValue('.mail-copy'),body);
  assert.ok(await p.locator('.mail-copy').evaluate(el=>el.selectionStart===0&&el.selectionEnd===el.value.length));
  // 阻止打开外部页面，仅模拟用户回到网站时 API 已返回公开内容。
  feed=[sample(108,article,body)];
  await p.locator('#openGitHub').evaluate(a=>a.addEventListener('click',e=>e.preventDefault(),{once:true}));
  await tap('#openGitHub');
  await p.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await wait('.mail-feedback button');
  await tap('.mail-feedback button');
  await at('#letter/108');
  assert.equal(await p.textContent('.letter-text'),body);
  assert.equal(await count('.letter-text em'),0);
  assert.equal(await p.getAttribute('#mailDesk .mail-link','href'),issues+'/108');
  await p.evaluate(()=>{window.refuse=false});
  await tap('#readerCopy');
  await p.waitForFunction(()=>window.copied==='https://curious-guoguo.github.io/#letter/108');
  await tap('#mailBack');
  await wait('.mail-row[data-number="108"]');
  assert.equal(await count('.mail-drafts .mail-row'),1);
  assert.equal(await count('#noteList .note-link'),6);
  assert.equal(await p.textContent('#allNotes span'),'神秘文章');
  // 公开列表只接收来稿。合并请求、关闭、空白、普通反馈和非本仓库来源都不显示。
  const raw='<img src="https://outside.invalid/pic"> & <strong>文本</strong>';
  feed=[sample(110,'<b>原文</b>',raw),{...sample(109),pull_request:{}},sample(108,article,body),
    {...sample(107),state:'closed'},{...sample(106),title:'其他问题'},sample(105,'空',' '),sample(104,''),
    {...sample(103),html_url:'https://outside.invalid/103'},
    {...sample(102),title:'[BUG] 切回首页时空白'},
    {...sample(101),labels:[{name:'bug'}]},{...sample(100),labels:[{name:'enhancement'}]},null];
  await again();
  assert.equal(await count('.mail-list .mail-row'),2);
  await tap('.mail-row[data-number="110"]');
  assert.equal(await p.textContent('.letter-heading'),'<b>原文</b>');
  assert.equal(await p.textContent('.letter-text'),raw);
  assert.equal(await count('#mailDesk img, .letter-heading b, .letter-text strong'),0);
  await tap('#mailBack');await at('#letters');
  await p.goBack();await closed();await at('#home');
  await p.goForward();await wait('#newLetter');
  await clear();
  await tap('#allNotes');await tap('#writeLetter');
  await wait('#letterBody');
  assert.equal(await p.inputValue('#letterTitle'),article);
  // 输入框不能静默截尾。超出公开投稿限制仍可保存、预览和导出。
  const excessTitle='长'.repeat(100)+'完了';
  const excess='甲'.repeat(59999)+'🌍完结';
  await p.fill('#letterTitle',excessTitle);
  await p.fill('#letterBody',excess);
  assert.equal(await p.inputValue('#letterTitle'),excessTitle);
  assert.equal(await p.inputValue('#letterBody'),excess);
  assert.match(await p.textContent('#mailDesk'),/60000/);
  await p.reload();await wait('#letterBody');
  assert.equal(await p.inputValue('#letterTitle'),excessTitle);
  assert.equal(await p.inputValue('#letterBody'),excess);
  await tap('#previewLetter');
  assert.equal(await p.textContent('.letter-text'),excess);
  assert.equal(await p.isDisabled('#submitLetter'),true);
  assert.equal(await count('#openGitHub'),0);
  await tap('.mail-preview-actions .mail-button:first-child');
  if(engine==='chromium'){
    const [download]=await Promise.all([p.waitForEvent('download'),tap('#mailDesk .mail-hint + .mail-tools .quiet:first-child')]);
    assert.equal(fs.readFileSync(await download.path(),'utf8'),excessTitle+'\n\n'+excess);
  }
  await p.fill('#letterTitle',article);
  await p.fill('#letterBody','甲'.repeat(11999)+'🌍完结');
  await tap('#previewLetter');
  assert.equal(await p.isEnabled('#submitLetter'),true);
  assert.equal(await p.textContent('.letter-text'),'甲'.repeat(11999)+'🌍完结');
  await tap('.mail-preview-actions .mail-button:first-child');
  await p.fill('#letterBody','汉字'.repeat(3400)+'\nEND');
  const long=await p.inputValue('#letterBody');
  await tap('#previewLetter');await tap('#submitLetter');
  const longURL=new URL(await p.getAttribute('#openGitHub','href'));
  assert.equal(longURL.searchParams.has('body'),false);
  assert.equal(longURL.searchParams.get('title'),prefix+article);
  await tap('#copyLetter');
  await p.waitForFunction(s=>window.copied===s,long);
  await tap('#mailDesk .quiet');
  assert.equal(await p.inputValue('#letterBody'),long);
  if(engine==='chromium'){
    const [download]=await Promise.all([p.waitForEvent('download'),tap('#mailDesk .mail-hint + .mail-tools .quiet:first-child')]);
    assert.equal(fs.readFileSync(await download.path(),'utf8'),article+'\n\n'+long);
  }
  await tap('#mailBack');
  await tap('#newLetter');await p.fill('#letterTitle','第二份草稿');await p.fill('#letterBody','这是第二篇');
  await tap('#mailBack');await wait('.mail-drafts');
  assert.equal(await count('.mail-drafts .mail-row'),2);
  await tap('.mail-drafts summary');await p.locator('.mail-drafts .mail-row').first().tap();
  assert.equal(await p.inputValue('#letterTitle'),'第二份草稿');
  const prompts=[];
  p.on('dialog',d=>{prompts.push(d.type());d.dismiss()});
  await tap('#discardDraft');await wait('#draftRemove');
  await p.keyboard.press('Escape');
  assert.equal(await p.isVisible('#draftRemove'),false);
  assert.equal(await p.isVisible('#letterTitle'),true);
  await tap('#discardDraft');await tap('#draftRemove .quiet');
  assert.equal(await p.inputValue('#letterTitle'),'第二份草稿');
  await tap('#discardDraft');await tap('#draftRemove .danger');
  assert.deepEqual(prompts,[]);
  await wait('.mail-drafts');
  assert.equal(await count('.mail-drafts .mail-row'),1);
  await clear();
  await p.click('.ps-open');await p.fill('.ps-input','新建文章');await tap('.ps-item[data-local="write"]');
  await wait('#letterBody');assert.equal(await p.inputValue('#letterTitle'),article);
  await clear();
  // 来稿直达链接不依赖已加载的首页列表，正文中的链接不会触发请求。
  single.set(95,sample(95,'一篇直达来稿','正文\n下一行'));
  single.set(94,{...sample(94),state:'closed'});
  await p.goto(root+'?view=1#letter/95');await wait('.letter-text');await at('#letter/95');
  assert.equal(await p.textContent('.letter-heading'),'一篇直达来稿');
  await p.goto(root+'?view=2#letter/94');await wait('#mailDesk .mail-feedback:not(:empty)');
  await p.waitForFunction(()=>document.querySelector('#mailDesk')?.textContent.includes('已关闭'));
  assert.equal(await count('.letter-text'),0);
  await clear();await at('#home');
  feed=Array.from({length:31},(_,i)=>sample(60-i));
  await tap('#readLetters');await wait('.mail-list .mail-row');
  assert.equal(await count('.mail-list .mail-row'),30);
  await tap('.mail-bottom .load-more');
  await wait('.mail-row[data-number="30"]');
  assert.equal(await count('.mail-list .mail-row'),31);
  assert.equal(await count('.mail-bottom .load-more'),0);
  status=0;await again();
  assert.equal(await count('.mail-list .mail-row'),31);
  assert.match(await p.textContent('#mailDesk'),/上次/);
  status=200;feed=[sample(91)];await again();
  assert.equal(await count('.mail-list .mail-row'),1);
  let unblock;delay=new Promise(ok=>unblock=ok);slowPage=1;
  await tap('#refreshMail');
  await tap('#newLetter');
  await p.fill('#letterTitle','网络慢时开始写');
  unblock();
  await p.waitForTimeout(220);
  assert.equal(await p.inputValue('#letterTitle'),'网络慢时开始写');
  delay=null;status=403;await tap('#mailBack');await again();
  await p.waitForFunction(()=>document.querySelector('#mailDesk')?.textContent.includes('限制'));
  const before=calls.length;
  await again();
  assert.equal(calls.length,before);
  assert.ok(await p.locator('.mail-bottom a').isVisible());
  await clear();
  // 从空缓存进入限流状态时不能显示「暂无投稿」。
  await p.goto(root+'?rate=1#letters');
  await p.waitForFunction(()=>document.querySelector('#mailDesk')?.textContent.includes('限制'));
  assert.equal(await count('.mail-empty'),0);
  await tap('#newLetter');await wait('#letterBody');
  assert.deepEqual(errors,[]);
  assert.deepEqual(other,[]);
  assert.ok(calls.every(c=>c.method==='GET' && !c.body && !c.url.includes('title=') && !c.url.includes('body=')));
  console.log(engine,'预览、草稿恢复与删除、长短文投稿链接、模拟返回、来稿列表与分享、翻页、网络中断和限流通过');
  await ctx.close();
}
(async()=>{
  const args=process.argv.slice(2);
  for (const engine of args.length?args:['chromium']) {
    const b=await engines[engine].launch({headless:true,...(engine==='chromium'?{channel:'chrome'}:{})});
    try { await verify(b,engine); } finally { await b.close(); }
  }
})().catch(error=>{console.error(error);process.exitCode=1});
