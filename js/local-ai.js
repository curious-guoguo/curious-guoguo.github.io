// 小 G 的本地推理。只有点击下载时才访问固定的模型地址。对话只交给本机 Worker。
window.GuideModel = (() => {
  // 按发布方列出的完整 SHA-256 检查原文件后，为每个 8 MiB 分片建立校验表。
  const model = {
    "name": "Qwen2.5-0.5B-Instruct",
    "quant": "Q4_K_M",
    "file": "qwen2.5-0.5b-instruct-q4_k_m.gguf",
    "size": 491400032,
    "source": "https://modelscope.cn/models/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/2e50b77b0eee3083842019e257b74854323d880a/",
    "sha": "74a4da8c9fdbcd15bd1f6d01d621410d31c6fc00986f5eb687824e7b93d7a9db",
    "partSize": 8388608,
    "parts": [
      "72ce83fbcbecb61d1ad0f8fc4ddbfc28a2d28ebbc3b6db415f4d832498efb52c",
      "2632e5d746933a370c958a3c7e3e56de5ff9ae341fef260c8048596877a70e18",
      "9e7ad6d5a692535dd28b2909a7d62f0cd239b40d2a31efdb1c8ec5ca88c0c365",
      "da74edb5f82dcbba0af9314c357c2f79951c3338ef4f4f00b1c1b1e5084def04",
      "86194c5b030071ec36cdfe3bd15c5b0419b91610dd8d14da2dab36456e5e288f",
      "3d94e0bc2800b7b16aafc9179366ab6e704937a7d568cbef487c2e7f4cd2f5e9",
      "ed961faaaf16e3b1d717079705cdf65e1bc4eee54d2ddcfa9258583f8c4cc7f6",
      "8fe7e851a8d44713a62f839a0c099382ea2db05680e3115d7556d92f57e46e41",
      "6c2fa9539056c40ef74df309f88c76ddb774e3ac5ee494518e76680a3c4b9aac",
      "3162e66694a3d8c18959d4bda200b6919a22144f5be195eaee173011ba5f898b",
      "df83cb57e4f8d8f735d3c7605736948fe9e75f9c1f86f8a6a8e0aa7231d4a5b1",
      "dd41fd0a1f1fe92daf2076de671c3a467471f48cb237fbe2e24de4df32a1ab50",
      "fec6e471389d6f9e23e919371b24824beded7c47d6d10e53766bb8067616a411",
      "18742e59154b71f6d11b2171bf89ecf528ca75cdf978a12f74fe5aefb8279a6e",
      "e4acfd8e3d3528161daab36e3177ded2b4f52431957d047c226a4eee88121327",
      "54e3ac2e298db134fcfa226a042157ccde1bdd7ce592efb1863294da1d27f466",
      "ac2f11218c7f4ef2c6d7c94e0c7f0e4c920c32f37d9fb9d1b0c61ea77984b323",
      "cbd72e8f75db3b05220d1d9a57c8dd6ad451596691ece304c930943be62bf42b",
      "a38dd650a14343151976b812798e23580c37666da06761a0c20c3955d2b006b0",
      "e628b2b3c140c5e6dd82f42e58e5430fd60670b33441627a7372d4b2c7cc0e24",
      "e6787faa2bf20e0bae58a3115456f7e471bec9e1d482370db7bc3581e68187f3",
      "8835e59d9dcff8f728de77a0c692e81044a22a8c596f265533f5f9522c042e17",
      "14a9de5166797207d6a91a2999bf5677c8c843f420fc03cd4b78a6df92987211",
      "2b51d9d64065cc21e5b2f730723de1faf5dcdb6c1b6a14746f752bf1028248dd",
      "5ddb2e2b45d9be13e4d85491dadd22a2e09c969b10c932e92580cac3c882c906",
      "66a372bb257152117689bce800814c579cb512c8eff7fae4aff9d14def216a23",
      "a478b044d420d6573a4f19e72fea847d4ac42744e2f4d2259876da5ec2fe764f",
      "10437ac1b4565fba23613db36cb4cd5bbc39f70a0bd1cb3d86b8f7aadc4b47a4",
      "43982265493248acca1fe730aaf645504e23adc8c9bfba5abcd88d1a5351f60a",
      "23f65e57a06ec1b244db4b4d549ad73311bdc50ec268294067dfa42a56d97c6a",
      "5fe8d17ee9686ee0ab2495a48dc4b6f77e2be7d839f428889ceca5bddbe2ef78",
      "29de5aeff69b2402c4363d4acac1068433f95983662103e9c0d67dd8c22d5b10",
      "0f3626f46e8989021c49bdf13e35a48dc4d8b12053f6c0981d49734cfa61e6f6",
      "0bf818bc517bd17a86c17b6234e27cd5a6beeaad3fd2cd661868e0c3cdabae2b",
      "aff2306b399d2444198d78ef2aebce63ef91fb898c1f6ee821fcb75901184ff8",
      "2c3deda826b2c9a05a86c5df413ae4befabaaa46b5522695db63a62436da70b5",
      "ea8b56c7683f697390c501758f2e499c1c8904f981a76a50d3a1d0a5db996582",
      "bb08bab172ad182946f7e2f697c9cf0070698d7b12e3c294b620208c56f993e1",
      "00615e2502a0426289a5b99edbeb1fef340663a8c4d06b8aa086ccd82ac0a36b",
      "4f8311c3aedc5a45f07f9036bc386c89923b06ee2c91a9ff3d81fc874b891e96",
      "6fce3a0559a812f26e45e1c5e4d8300f982813cad8fa365ad98e305141255ea0",
      "27203b63e407e03e1ba1a6bc2556e2599085762d4b845b6062ddd0978f2a139a",
      "cfc77c90b2f388a3e3036be1fbf94f0c3501edef7a105386540316465463890a",
      "50e3a14b7d9a1548b197fd761123fde4b8073b976f57b62ef15d93838ed9798f",
      "ec32874471ec507f86cb304ebb2faf80129379973f12872d003d53904fecd570",
      "f0720e2334af115ab1e5e5036ca89f5e719776428f7c5790c3036a5301c02ccf",
      "8d0a31fcf269f0b7415aaf1b7f4ceb214b77005f8a6b4142e9149d724b8658c1",
      "10e56ce700fadaded0b139f0c4cefb1dd5946ca2a35f7030d2bd492270a8905d",
      "59925d0ebedefa0f7b279f2259e223262a4cff8dfd78037b8fa8adfa7c87d392",
      "13f96fcd7bd3bf6ed9bd021357c499011b0b3836c95fbbf6e9508891aff7b7e6",
      "10a986e80928584f12f8ffab7c41e422fc58b7c55e5bc51fef554042808b808f",
      "ce55a216ff6cdbe9f9b0162891e27684e72f40cfba473ee5d246e6a9e3f187ce",
      "fe92efab4478c8b0c0f481c9778f8147081ae2ae8973d2d9ac28302dbfc1d34d",
      "19772a3d0bdeacbb39f64d86e62aa3522c246e112e378b047924515424178f7d",
      "cb9943c5e10316ee0f04cd3a3237753ba57c87638b697d5dfac5ae82675b0d1a",
      "aa17d5d154edee027876b02aecd9668f5a2c448353008649ce71e980ed6db117",
      "b7f603765d9a4b369a49b6e256511fa27c42a86825f2324f61defbcb713daa98",
      "52c2ba0b5527cc333bc9dd495d6e5430bc54f1b4d7bb2dad890aaa31e20e0058",
      "8a47ddb4f90bfb1ea7bdde6e7cb4382947f73b637c53f5e086fa488dc8097337"
    ]
  };
  const engineURL='assets/ai/engine-2.3.7.js';
  const integrity='sha384-EPHAZwVI4WkVMPlF7QVWqagEvrIOIQ1/Ds/D2URJW2IW7RokmAGeBbzvdNhbsBm2';
  const dbName='little-g-gguf-'+model.sha;
  const lockName='little-g-install-'+model.sha;
  const size=i=>Math.min(model.partSize,model.size-i*model.partSize);
  const valid=i=>Number.isInteger(i)&&i>=0&&i<model.parts.length;
  const fail=code=>Object.assign(new Error(code),{codeName:code});
  function supported(){
    if(!window.isSecureContext||!window.Worker||!window.crypto?.subtle||
       !window.Blob?.prototype?.arrayBuffer||!window.AbortController)return false;
    // 与 wllama 2.3.7 的环境检查一致，先验证异常处理及 SIMD，再允许下载权重。
    try{
      const wasm=(...ops)=>WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,...ops]));
      return wasm(1,4,1,96,0,0,3,2,1,0,10,8,1,6,0,6,64,25,11,11)&&
        wasm(1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11);
    }catch{return false}
  }
  let engineScript;

  function abort(signal) {
    if(signal.aborted)throw new DOMException('Cancelled','AbortError');
  }
  // IndexedDB 只包含模型原片，无对话、搜索记录或下载地址。
  function connect() {
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open(dbName,1);
      request.onupgradeneeded=()=>request.result.createObjectStore('blocks');
      request.onerror=()=>reject(request.error);
      request.onblocked=()=>reject(fail('busy'));
      request.onsuccess=()=>{
        const db=request.result;
        db.onversionchange=()=>db.close();
        resolve(db);
      };
    });
  }
  function access(db,op,key,value) {
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('blocks',op==='get'||op==='getAllKeys'?'readonly':'readwrite');
      const store=tx.objectStore('blocks');
      const read=op==='put'?store.put(value,key):op==='get'||op==='delete'?store[op](key):store[op]();
      tx.oncomplete=()=>resolve(read.result);
      tx.onabort=()=>reject(tx.error||fail('storage'));
    });
  }
  function exclusive(task) {
    if(!navigator.locks?.request)return task();
    return navigator.locks.request(lockName,{ifAvailable:true},lock=>{
      if(!lock)throw fail('busy');
      return task();
    });
  }
  async function status() {
    if(!supported())return {supported:false,bytes:0};
    let db;
    try{
      db=await connect();
      const keys=await access(db,'getAllKeys');
      return {supported:true,storage:true,bytes:keys.filter(valid).reduce((n,i)=>n+size(i),0)};
    }catch{return {supported:true,storage:false,bytes:0}}
    finally{db?.close()}
  }
  function clear() {
    return exclusive(async()=>{
      const db=await connect();
      try {await access(db,'clear')} finally {db.close()}
      // 仅删除本功能可选的运行文件，绝不清除主页或其他应用的离线资源。
      if(location.protocol!=='file:' && 'caches' in window){
        await caches.delete('little-g-engine:2.3.7').catch(()=>{});
      }
    });
  }
  async function runtime(signal) {
    // 运行文件独立按需缓存。即使页面第一次打开而离线服务仍在安装，也能保存。
    if(location.protocol!=='file:' && 'caches' in window){
      try{
        const cache=await caches.open('little-g-engine:2.3.7');
        if(!await cache.match(engineURL)){
          const response=await fetch(engineURL,{integrity,signal,credentials:'omit',redirect:'error'});
          if(response.ok)await cache.put(engineURL,response);
        }
      }catch{abort(signal)} // 隐私模式可能禁用 CacheStorage，仍可直接加载。
    }
    abort(signal);
    if(window.createGuideEngine)return Promise.resolve();
    if(engineScript)return engineScript;
    engineScript=new Promise((resolve,reject)=>{
      const script=element('script');
      script.src=engineURL;
      if(location.protocol!=='file:')script.integrity=integrity;
      script.async=true;
      const finish=()=>{
        clearTimeout(timeout);
        script.remove();
        if(window.createGuideEngine)resolve();
        else {engineScript=null;reject(fail('engine'))}
      };
      const timeout=setTimeout(finish,45000);
      script.onload=script.onerror=finish;
      document.head.append(script);
    });
    return engineScript;
  }
  async function verified(blob,i) {
    if(!(blob instanceof Blob)||blob.size!==size(i))return false;
    const hash=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
    const text=[...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('');
    return text===model.parts[i];
  }
  async function download(i,signal) {
    const start=i*model.partSize,end=start+size(i)-1;
    for(let attempt=0;attempt<2;attempt++){
      abort(signal);
      const watchdog=new AbortController();
      const stop=()=>watchdog.abort();
      const timer=setTimeout(stop,95000);
      signal.addEventListener('abort',stop,{once:true});
      try{
        const res=await fetch(model.source+model.file,{
          credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:watchdog.signal,
          headers:{Range:'bytes='+start+'-'+end}
        });
        if(res.status!==206 || (+res.headers.get('Content-Length')||size(i))!==size(i)){
          await res.body?.cancel();
          throw fail('network');
        }
        const chunk=await res.blob();
        abort(signal);
        if(!await verified(chunk,i))throw fail('damaged');
        return chunk;
      }catch(err){
        abort(signal);
        if(err.codeName==='damaged')throw err;
        if(attempt || !navigator.onLine)throw fail('network');
      }finally{
        clearTimeout(timer);
        signal.removeEventListener('abort',stop);
      }
    }
  }
  async function assemble(source,signal,progress){
    const file=source instanceof Blob?source:null;
    if(file&&file.size!==model.size)throw fail('wrongFile');
    if(!file && source!=='download' && source!=='cached')throw fail('wrongFile');
    let db;
    try{
      try{db=await connect()}catch(err){
        if(err.codeName==='busy')throw err;
        if(!file)throw fail('storage');
      }
      abort(signal);
      const cached=new Set(db?await access(db,'getAllKeys'):[]);
      let received=[...cached].filter(valid).reduce((n,i)=>n+size(i),0);
      const parts=[];
      for(let i=0;i<model.parts.length;i++){
        abort(signal);
        // 有断点时也要检验用户所选文件的每一段，不能拿已存片段替代验证。
        const incoming=file?.slice(i*model.partSize,i*model.partSize+size(i));
        if(incoming&&!await verified(incoming,i))throw fail('wrongFile');
        abort(signal);
        let part=cached.has(i)?await access(db,'get',i):null;
        if(cached.has(i)&&!await verified(part,i)){
          await access(db,'delete',i);
          received-=size(i);
          part=null;
        }
        abort(signal);
        if(!part){
          if(file)part=incoming;
          else if(source==='download'){
            progress('downloading',received);
            part=await download(i,signal);
          }else throw fail('damaged');
          abort(signal);
          if(db){
            try{await access(db,'put',i,part)}catch{
              if(!file)throw fail('storage');
              db.close();db=null;
              cached.clear();
            }
          }
          received+=size(i);
        }
        parts.push(part);
        if(file||source==='cached')progress('checking',Math.min((i+1)*model.partSize,model.size));
        else progress('downloading',Math.min(received,model.size));
      }
      return {weights:new Blob(parts),stored:!!db};
    }finally{db?.close()}
  }

  // 先按实测 token 数截断最早的一整轮，保留系统消息和最后一个问题。
  const context=1536,limit=160;
  const clean=text=>text.replace(/<\|/g,'＜|');
  async function promptFor(engine,messages,language,site) {
    const dialog=messages.slice(-15).map(m=>({role:m.role,content:clean(m.content)}));
    if(dialog[0]?.role==='assistant')dialog.shift();
    const zh=language==='简体中文'||language==='繁體中文';
    const base=site?.identity||(zh?'你是小 G。':'You are Little G. ');
    const answer=zh?'用'+language+'简答。':'Reply briefly in '+language+'.';
    const rules=zh?'只根据上面的本站资料简答，保留原名，不要添加其他站点或功能。':
      'Use only the site facts above. Keep the names. Do not add sites or features.';
    // 站内证据来自当前页的公开数据。访客原话始终留在 user 消息中。
    const facts=(site?.facts||[]).map(clean);
    // 序号、换一批等指代已解析到确切的条目，避免让上一次的候选列表淹没它。
    if(site?.focused)dialog.splice(0,dialog.length-1);
    while(dialog.length){
      const system={role:'system',content:clean(base)+answer};
      // 小模型对靠近问题末尾的资料更敏感。原问题和资料共同放在最后一条 user 消息里。
      const lines=dialog.slice();
      if(facts.length){
        const question=lines.pop().content;
        const evidence=(zh?'本站资料：':'Site facts: ')+facts.join('\n');
        const preserve=site?.required?(zh?'回答中请原样写出 ':'Include exactly ')+clean(site.required):'';
        const task=site.pick?(zh?'只从以上资料里选一项。只写原名，不要解释。':'Pick one listed item. Return its exact name only.'):rules;
        lines.push({role:'user',content:[question,evidence,task,preserve].filter(Boolean).join('\n')});
      }
      const prompt=await engine.formatChat([system,...lines],true);
      const tokens=await engine.tokenize(prompt,true);
      if(tokens.length<=context-limit-10)return prompt;
      if(dialog.length>1)dialog.splice(0,2);
      else if(facts.length>1)facts.pop();
      else throw fail('long');
    }
    throw fail('long');
  }
  function session() {
    let kernel,closed=false,revoked;
    const stopped=new Promise((_,reject)=>{revoked=reject});
    stopped.catch(()=>{});
    function dispose(){
      if(closed)return;
      closed=true;
      kernel?.dispose();
      kernel=null;
      revoked(new DOMException('Cancelled','AbortError'));
    }
    async function start(source,signal,progress){
      if(!supported())throw fail('unsupported');
      abort(signal);
      // 在下载 491 MB 的权重前确认运行文件可用。
      if(source instanceof Blob&&source.size!==model.size)throw fail('wrongFile');
      await runtime(signal);
      abort(signal);
      const data=await exclusive(()=>assemble(source,signal,progress));
      abort(signal);
      if(closed)throw fail('engine');
      progress('loading',model.size);
      let timer;
      try{
        kernel=window.createGuideEngine(event=>{
          if(event?.type==='error')revoked(fail('engine'));
        });
        const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(fail('engine')),90000)});
        await Promise.race([stopped,timeout,kernel.engine.loadModel([data.weights],
          {n_ctx:context,n_batch:96,n_threads:1})]);
        abort(signal);
        return data.stored;
      }catch(err){
        dispose();abort(signal);throw fail('engine');
      }finally{clearTimeout(timer)}
    }
    async function respond(messages,language,signal,write,site){
      const engine=kernel?.engine;
      if(!engine||closed)throw fail('engine');
      abort(signal);
      const prompt=await Promise.race([stopped,promptFor(engine,messages,language,site)]);
      abort(signal);
      let count=0;
      const grounded=!!site?.facts?.length;
      const max=site?.pick?24:grounded?96:limit;
      const answer=await Promise.race([stopped,engine.createCompletion(prompt,{
        nPredict:max,useCache:true,abortSignal:signal,
        sampling:{temp:grounded ? .08 : .28,top_k:32,top_p:.85,penalty_repeat:1.1},
        onNewToken:(_id,_bytes,text)=>{
          count++;
          if(!closed&&!signal.aborted)write(text.replace(/\uFFFD$/u,''));
        }
      })]);
      abort(signal);
      if(!answer.trim())throw fail('empty');
      return {answer:answer.trim(),cut:count>=max};
    }
    return {start,respond,dispose};
  }
  return {status,clear,session,size:model.size,file:model.file,url:model.source+model.file};
})();
