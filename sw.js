// 只服务本站首页与公开静态资源。每次发布同时更新版本，等新内容完整就绪再换缓存。
const VERSION='7.1.0';
const SCOPE=new URL(self.registration.scope);
const PREFIX='curious-guoguo-home:'+SCOPE.pathname+':';
const NAME=PREFIX+VERSION;
const entry=new URL('index.html',SCOPE).href;
const atRoot=new URL('./',SCOPE).pathname;
const images=[
  'aurora.svg','draw.svg','flight.svg','greeting.svg','little-g.webp','probe-face.svg',
  'stars.svg','sunset.svg','theme.svg','tide.svg','icon-192.png','icon-512.png','touch.png'
];
const publicURL=rel=>new URL(rel,SCOPE).href;
const safeFile=/^(?:(?:css|js|data)\/[a-zA-Z0-9._-]+\.(?:css|js)|assets\/[a-zA-Z0-9._-]+\.(?:png|webp|svg)|logo\.svg|manifest\.webmanifest)(?:\?v=\d+\.\d+\.\d+)?$/;
const request=url=>new Request(url,{cache:url.includes('?v=')?'default':'no-cache',credentials:'omit',redirect:'error'});

async function installShell(){
  // 首次安装时从同版本 HTML 取实际依赖，避免固定文件清单和发布版本错位。
  const response=await fetch(request(entry));
  if(!response.ok) throw Error('Home unavailable');
  const html=await response.clone().text();
  if(!html.includes('data/content.js?v='+VERSION+'"')) throw Error('Deployment incomplete');
  const links=[...html.matchAll(/<link\b[^>]*\bhref="([^"]+)"/g)].map(m=>m[1]).filter(s=>safeFile.test(s));
  const urls=new Set([...links,...images.map(name=>'assets/'+name)]);
  // CSS 中的壁纸带独立的版本标记，按原始地址保存。
  const styles=links.filter(s=>s.startsWith('css/'));
  const cache=await caches.open(NAME);
  try {
    await cache.addAll([...urls].map(s=>request(publicURL(s))));
    const wallpaper=new Set();
    for(const style of styles) {
      const file=await cache.match(publicURL(style));
      for(const [,asset] of (await file.text()).matchAll(/(assets\/[\w.-]+\.(?:svg|webp|png)\?v=[\d.]+)/g)){
        if(safeFile.test(asset)&&!urls.has(asset))wallpaper.add(asset);
      }
    }
    if(wallpaper.size)await cache.addAll([...wallpaper].map(s=>request(publicURL(s))));
    await cache.put(entry,response);
  } catch(e) {
    await caches.delete(NAME);
    throw e;
  }
  await self.skipWaiting();
}
self.addEventListener('install',e=>e.waitUntil(installShell()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const names=await caches.keys();
  await Promise.all(names.filter(n=>n.startsWith(PREFIX)&&n!==NAME).map(n=>caches.delete(n)));
  await self.clients.claim();
})()));
self.addEventListener('message',e=>{
  if(e.data?.type!=='shell-version'||!e.ports[0])return;
  e.waitUntil(caches.match(entry,{cacheName:NAME}).then(
    shell=>e.ports[0].postMessage({version:VERSION,ready:!!shell}),
    ()=>e.ports[0].postMessage({version:VERSION,ready:false})
  ));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||req.headers.has('range'))return;
  const url=new URL(req.url);
  if(url.origin!==SCOPE.origin||!url.pathname.startsWith(atRoot))return;
  const rel=url.pathname.slice(atRoot.length);
  // 本地 AI 由访客单独启用和删除，首页安装时不预取推理引擎。
  if(rel==='assets/ai/engine-2.3.7.js'&&!url.search&&req.destination==='script'){
    e.respondWith((async()=>await caches.match(req,{cacheName:'little-g-engine:2.3.7'}).catch(()=>null)||fetch(req))());
    return;
  }
  if(req.mode==='navigate'&&(rel===''||rel==='index.html')){
    if(url.search)return; // 登录回调等查询参数永远只走网络。
    e.respondWith((async()=>{
      let response;
      try{
        response=await fetch(req,{cache:'no-cache'});
        if(response.status<500&&response.status!==408&&response.status!==429)return response;
      }catch{}
      // 网络错误或服务暂时不可用时，仍保留最后一次完整安装的首页。
      const cached=await caches.match(entry,{cacheName:NAME}).catch(()=>null);
      return cached||response||Response.error();
    })());
    return;
  }
  if(!safeFile.test(rel+url.search))return;
  // 只查本版本实际缓存的静态 URL，不缓存页面发出的动态查询。
  e.respondWith((async()=>await caches.match(req,{cacheName:NAME}).catch(()=>null)||fetch(req))());
});
