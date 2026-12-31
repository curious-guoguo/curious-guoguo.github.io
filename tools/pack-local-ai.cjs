// node tools/pack-local-ai.cjs <extracted @wllama/wllama@2.3.7 package>
// A single lazy classic script also works in a file:// preview. The GGUF file is never bundled.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const from=path.resolve(process.argv[2]),target=path.resolve(__dirname,'../assets/ai');
const read=f=>fs.readFileSync(path.join(from,f));
const file=(name,sum)=>{
  const data=read('esm/'+name);
  assert.equal(crypto.createHash('sha256').update(data).digest('hex'),sum,name);
  return data;
};
assert.equal(JSON.parse(read('package.json')).version,'2.3.7');
const wasm=file('single-thread/wllama.wasm','529c780d43cb57cb9ac7ef4c42e16463afb0b2dec4ecaae9a6df8179c435fd71');
const source=file('index.js','1a4c0b01578eeaf6b10ab290037d34fa727b362bb27bd6a60bfa5786c8d160fc').toString();
const offset=source.lastIndexOf('\nexport {');
assert.ok(offset>0);
const engine=source.slice(0,offset)
  .replace('return new Worker(workerURL, { type: "module" });',
    'const worker=new Worker(workerURL,location.protocol==="file:"?{type:"classic"}:{type:"module"}); worker.addEventListener("message",()=>URL.revokeObjectURL(workerURL),{once:true}); worker.addEventListener("error",()=>URL.revokeObjectURL(workerURL),{once:true}); return worker;');
const output=[
  '/*! @wllama/wllama v2.3.7, bundled for the site. See LICENCE.txt and tools/pack-local-ai.cjs. */',
  '(() => { "use strict";', engine,
  'const packed = "'+wasm.toString('base64')+'";',
  'window.createGuideEngine = function(onError) {',
  ' const file=location.protocol==="file:";',
  ' const url=file?"data:application/wasm;base64,"+packed:URL.createObjectURL(new Blob([Uint8Array.from(atob(packed),s=>s.charCodeAt(0))],{type:"application/wasm"}));',
  ' const silent=()=>{};',
  ' const engine=new Wllama({"single-thread/wllama.wasm":url},{suppressNativeLog:true,logger:{log:silent,debug:silent,info:silent,warn:silent,error:onError}});',
  ' return {engine, dispose(){if(!file) URL.revokeObjectURL(url); engine.proxy?.worker?.terminate();}};',
  '};','})();',''
].join('\n');
fs.mkdirSync(target,{recursive:true});
fs.writeFileSync(path.join(target,'engine-2.3.7.js'),output);
console.log('sha384-'+crypto.createHash('sha384').update(output).digest('base64'));
