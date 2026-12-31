// 只在回环地址运行。提供 GUIDE_GGUF 时额外验证真机模型和整页离线重启。
// 默认不会下载模型，测试浏览器会阻止所有第三方连接。
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const http=require('node:http'),crypto=require('node:crypto'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
const model=process.env.GUIDE_GGUF;
const engine='assets/ai/engine-2.3.7.js';
const sri='sha384-'+crypto.createHash('sha384').update(fs.readFileSync(path.join(root,engine))).digest('base64');
assert.ok(fs.readFileSync(path.join(root,'js/local-ai.js'),'utf8').includes(sri));
assert.ok(!fs.readFileSync(path.join(root,'index.html'),'utf8').includes(engine));
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const file=path.resolve(root,decodeURIComponent(url.pathname.slice(1))||'index.html');
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){
    res.writeHead(404);return res.end();
  }
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
async function check(b,url){
  const c=await b.newContext({viewport:{width:1366,height:850},locale:'zh-CN',reducedMotion:'reduce'});
  const p=await c.newPage(),errors=[],remote=[],engines=[];
  let supplyPart=false,unblock;
  const hold=new Promise(resolve=>{unblock=resolve});
  const ranges=[];
  p.setDefaultTimeout(16000);
  p.on('pageerror',err=>errors.push(err.message));
  await c.route(/^https?:/,r=>{
    const href=r.request().url();
    // 屏蔽主页原有的两个固定计数器。包含其他路径或任何附加参数都会单独记录。
    if(['https://w.saobby.com/w/50x439dc','https://w.saobby.com/w/x6o8wm41'].includes(href))return r.abort();
    if(supplyPart&&href===supplyPart){
      const range=r.request().headers().range;
      ranges.push(range);
      if(range!=='bytes=0-8388607')return hold.then(()=>r.abort()).catch(()=>{});
      const body=Buffer.alloc(8388608),fd=fs.openSync(path.resolve(model),'r');
      try{fs.readSync(fd,body,0,body.length,0)}finally{fs.closeSync(fd)}
      return r.fulfill({body,status:206,headers:{
        'Access-Control-Allow-Origin':'*','Content-Range':'bytes 0-8388607/491400032',
        'Content-Type':'application/octet-stream','Content-Length':String(body.length)
      }});
    }
    if(!href.startsWith(url)){remote.push(href);return r.abort()}
    if(href===url+engine)engines.push(href);
    return r.continue();
  });
  await p.addInitScript(()=>{localStorage.site_theme='light';localStorage.site_lang='zh';localStorage.site_glass='full'});
  const open=async()=>{
    await p.waitForSelector('html:not(.starting):not(.first-surface) #askG');
    await p.click('#askG');await p.waitForSelector('#guideInput');
    await p.click('.guide-mode[data-chat=ai]');await p.waitForSelector('#guideSetup button');
  };
  const act=key=>p.click('button[data-chat='+key+']:visible');
  const start=async text=>{await p.fill('#guideInput',text);await p.press('#guideInput','Enter');await p.waitForSelector('.guide-stop')};
  const send=async text=>{
    await start(text);
    await p.waitForSelector('.guide-stop',{state:'detached',timeout:150000});
    const answer=await p.locator('[data-model=qwen] .guide-reply p').last().textContent();
    assert.ok(answer&&!answer.includes('无法启动')&&!answer.includes('没能回答'),answer);
    console.log('reply',answer.slice(0,65));
    return answer;
  };
  const waitChat=async()=>{
    await p.waitForFunction(()=>!document.querySelector('.guide-form').hidden||document.querySelector('.model-warning').textContent,null,{timeout:120000});
    assert.equal(await p.textContent('.model-warning'),'');
    assert.equal(await p.locator('#guideInput').getAttribute('maxlength'),'512');
  };
  const erase=async()=>{
    await act('remove');await act('cancel');
    assert.ok((await p.evaluate(()=>GuideModel.status())).bytes>0);
    await act('remove');await p.click('.model-danger');
    await p.waitForSelector('.model-actions [data-chat=download]');
    assert.equal((await p.evaluate(()=>GuideModel.status())).bytes,0);
    assert.ok(!(await p.evaluate(()=>caches.keys())).some(k=>k.startsWith('little-g-engine:')));
  };
  await p.goto(url+'#home');await open();
  await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:55000});
  assert.equal(await p.locator('.model-meter progress').getAttribute('max'),'491400032');
  assert.equal((await p.evaluate(()=>GuideModel.status())).bytes,0);
  assert.equal(await p.evaluate(()=>typeof window.createGuideEngine),'undefined');
  assert.equal(engines.length,0);assert.deepEqual(remote,[]);
  await p.setInputFiles('#guideSetup input[type=file]',{name:'bad.gguf',mimeType:'application/octet-stream',buffer:Buffer.from('GGUF')});
  await p.waitForFunction(()=>document.querySelector('.model-warning').textContent.includes('不匹配'));
  assert.equal(engines.length,0);
  await act('download');
  await p.waitForFunction(()=>document.querySelector('.model-warning').textContent.includes('下载中断'));
  const src=await p.evaluate(()=>GuideModel.url);
  assert.ok(remote.length&&remote.every(u=>u===src));remote.length=0;
  assert.equal(await p.evaluate(()=>typeof window.createGuideEngine),'function');
  await act('guide');await p.fill('#guideInput','尽量简短');
  await act('ai');await p.waitForSelector('[data-chat=choose]');
  await act('guide');assert.equal(await p.inputValue('#guideInput'),'尽量简短');
  await act('reset');assert.equal(await p.inputValue('#guideInput'),'');
  await act('ai');await p.waitForSelector('[data-chat=choose]');
  console.log('opt-in, invalid file, interrupted download and drafts OK');
  if(model){
    const input=path.resolve(model);
    assert.equal(fs.statSync(input).size,491400032);
    // 用本机文件的真实首段模拟断点，不向外部发送任何请求。
    supplyPart=src;
    await act('download');
    await p.waitForFunction(()=>document.querySelector('.model-meter progress').value===8388608);
    await p.click('[data-chat=pause]');
    await p.waitForSelector('button[data-chat=resume]');
    assert.equal((await p.evaluate(()=>GuideModel.status())).bytes,8388608);
    await p.reload();await open();
    const next=c.waitForEvent('request',r=>r.url()===src);
    await act('resume');assert.equal((await next).headers().range,'bytes=8388608-16777215');
    await act('pause');unblock();supplyPart=false;
    assert.equal(ranges[0],'bytes=0-8388607');
    await p.waitForSelector('button[data-chat=resume]');
    console.log('verified block, pause, resume after reload OK');
    await p.setInputFiles('#guideSetup input[type=file]',input);
    await waitChat();
    assert.equal((await p.evaluate(()=>GuideModel.status())).bytes,491400032);
    assert.ok((await p.evaluate(()=>caches.keys())).includes('little-g-engine:2.3.7'));
    await c.setOffline(true);
    console.log('import OK, now offline');
    await send('我的代号是蓝莓。请只回答“好的”。');
    assert.ok((await send('我的代号是什么？只回答代号。')).includes('蓝莓'));
    assert.ok(!await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage]).includes('蓝莓')));
    await start('请写一个很长的故事。');await p.click('.guide-stop');
    assert.match(await p.locator('.guide-reply p').last().textContent(),/已停止/);
    await act('reset');assert.equal(await p.locator('.guide-turn').count(),0);
    await start('这次测试能随时关闭吗？');await p.keyboard.press('Escape');
    await p.waitForSelector('#cabin[open]',{state:'detached'});
    await p.reload();await open();
    assert.equal(await p.locator('.guide-turn').count(),0);
    await act('load');await waitChat();
    console.log('reload and cold start while offline OK');
    await send('只回答一个字，好。');
    await act('manage');await p.waitForSelector('button[data-chat=remove]');
    await erase();
    assert.ok((await p.evaluate(()=>caches.keys())).some(k=>k.startsWith('curious-guoguo-home:')));
    await act('guide');await p.waitForSelector('#guideInput');
    console.log('stop, clear, removal and shell preservation OK');
  }
  await p.keyboard.press('Escape');await p.waitForSelector('#cabin[open]',{state:'detached'});
  await p.evaluate(()=>Object.defineProperty(window,'indexedDB',{value:undefined}));
  await open();
  assert.equal(await p.locator('button[data-chat=download]').count(),0);
  assert.equal(await p.locator('button[data-chat=choose]').count(),1);
  assert.match(await p.textContent('.model-warning'),/存储不足或不可用/);
  await p.click('.guide-toolbar [data-chat=guide]');
  await p.evaluate(()=>{WebAssembly.validate=()=>false});
  await act('ai');await p.waitForSelector('#guideSetup button');
  assert.equal(await p.locator('button[data-chat=choose],button[data-chat=download]').count(),0);
  assert.match(await p.textContent('.model-warning'),/此浏览器/);
  await p.click('#guideSetup [data-chat=guide]');
  await p.click('[data-guide-action=prompt-images]');assert.equal(await p.locator('[data-guide-action=hit]').count(),3);
  console.log('storage and browser fallback OK');
  assert.deepEqual(remote,[]);assert.deepEqual(errors,[]);await c.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const b=await chromium.launch({channel:'chrome'});
  try{await check(b,'http://127.0.0.1:'+server.address().port+'/')}
  finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server.closeAllConnections();server.close()});
