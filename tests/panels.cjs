// 对话框顶层和普通页内控件的背景采样边界不同。测试比较真实像素，不以 CSS.supports 代替成像。
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const engines = require('playwright');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

async function checkGlass(page, selector) {
  const pane = page.locator(selector);
  await pane.waitFor({state:'visible'});
  await page.waitForFunction(sel => {
    const el = document.querySelector(sel);
    const layer = el.querySelector('.glass-sample');
    const value = layer ? layer.style.filter : getComputedStyle(el).backdropFilter;
    const id = value?.match(/#(dialog-rim-\d+)/)?.[1];
    if (!id || (layer && !layer.style.getPropertyValue('--wave-image'))) return false;
    const frame = document.getElementById(id)?.firstElementChild?.dataset.size;
    return frame?.startsWith(el.offsetWidth + '/' + el.offsetHeight + '/');
  }, selector);
  const box = await pane.boundingBox();
  const clip = { x: Math.ceil(box.x), y: Math.ceil(box.y), width: Math.floor(box.width)-1, height: Math.floor(box.height)-1 };
  const shot = async () => {
    await page.waitForTimeout(180);
    return (await page.screenshot({clip})).toString('base64');
  };
  const lens = await shot();
  const change = n => pane.evaluate((el, scale) => {
    const layer = el.querySelector('.glass-sample');
    const value = layer ? layer.style.filter : getComputedStyle(el).backdropFilter;
    const id = value.match(/#(dialog-rim-\d+)/)[1];
    const map = document.getElementById(id).lastElementChild;
    const old = map.getAttribute('scale');
    map.setAttribute('scale', scale);
    return old;
  }, n);
  const original = await change(0);
  const flat = await shot();
  await change(original);
  const diff = await page.evaluate(async frames => {
    const c = document.createElement('canvas');
    const context = c.getContext('2d', {willReadFrequently:true});
    const rgb = [];
    for (const src of frames) {
      const img = new Image();
      img.src = 'data:image/png;base64,' + src;
      await img.decode();
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      context.drawImage(img,0,0);
      rgb.push(context.getImageData(0,0,c.width,c.height).data);
    }
    const stripe = (y, h) => {
      let delta = 0, n = 0;
      for (let row=y;row<y+h;row++) for (let x=36;x<c.width-36;x++) {
        const i = 4*(row*c.width+x);
        for (let j=i;j<i+3;j++) { delta += Math.abs(rgb[0][j]-rgb[1][j]); n++; }
      }
      return +(delta/n).toFixed(2);
    };
    return [stripe(3,10),stripe(Math.floor(c.height/2),5)];
  }, [lens,flat]);
  console.log(selector, Math.round(box.width), Math.round(box.height), '边缘与中央的平均变化', diff);
  assert.ok(diff[0]>2 && diff[0]>diff[1]*2, '面板边缘应有实际的折射，文字区域不发生偏移');
}

async function check(browser,engine) {
  const p=await browser.newPage({viewport:{width:1220,height:800},reducedMotion:'reduce'});
  p.setDefaultTimeout(13000);
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript(()=>{localStorage.site_lang='zh';localStorage.site_glass='full';localStorage.site_theme='dark';});
  await p.goto(url+'#home');
  await p.waitForSelector('html:not(.first-surface):not(.starting)');
  // Chrome 采样真实页面。其他浏览器则以与壁纸同源的光带进行折射。
  const stripes='repeating-linear-gradient(32deg,#030a22 0 20px,#ffffff 20px 40px)';
  if(engine==='chromium'){
    await p.evaluate(bg=>{
      const pattern=document.createElement('div');
      pattern.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:50000;background:'+bg;
      document.body.append(pattern);
    },stripes);
  } else await p.addStyleTag({content:'.bg-base::after{background-image:'+stripes+'!important}'});
  const key=name=>p.keyboard.press(name);
  await key('Control+k');
  await checkGlass(p,'.ps-box');
  await p.fill('.ps-input','液态玻璃');
  await checkGlass(p,'.ps-box');
  await key('Escape');
  await p.click('.slide.active .show-releases');
  await checkGlass(p,'.release-panel');
  await key('Escape');
  await key('?');
  await checkGlass(p,'.xk-panel');
  await key('Escape');
  await p.setViewportSize({width:390,height:844});
  await p.click('#allNotes');
  await checkGlass(p,'.reader-page');
  await key('Escape');
  await p.waitForURL(url+'#home');
  await p.waitForSelector('dialog[open]',{state:'detached'});
  await key('Control+k');
  await checkGlass(p,'.ps-box');
  await p.evaluate(()=>window.glassQuality.select('lite'));
  assert.equal(await p.locator('dialog[open] .glass-sample:visible').count(),0);
  assert.doesNotMatch(await p.locator('.ps-box').evaluate(e=>getComputedStyle(e).backdropFilter || ''),/dialog-rim/);
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  const requested=process.argv.slice(2);
  for(const engine of requested.length?requested:['chromium']){
    console.log('检查',engine);
    const browser=await engines[engine].launch({headless:true,...(engine==='chromium'?{channel:'chrome'}:{})});
    try{await check(browser,engine);}finally{await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
