// 不联网。直接核对本站资料和定位入口，提供 GUIDE_GGUF 时再让真实本地模型作答。
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const home=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const model=process.env.GUIDE_GGUF;
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    const p=await b.newPage({viewport:{width:1280,height:800},hasTouch:true,reducedMotion:'reduce',locale:'zh-CN'});
    const errors=[],external=[];
    p.setDefaultTimeout(45000);
    p.on('pageerror',err=>errors.push(err.message));
    await p.route(/^https?:/,r=>{
      const req=r.request();
      external.push({url:req.url(),type:req.resourceType(),method:req.method()});
      return r.abort();
    });
    await p.addInitScript(()=>{localStorage.site_lang='zh';localStorage.site_theme='light';localStorage.site_glass='full'});
    await p.goto(home+'#tools',{waitUntil:'domcontentloaded'});
    await p.waitForSelector('html:not(.starting):not(.first-surface) #featureMenu');
    // 换语言时工具栏会重建图标。只接受站点原有的静态图片和固定计数器地址。
    const allowed=new Set(await p.evaluate(()=>SITE_ENTRIES.filter(e=>e.card.icon).map(e=>new URL(e.card.icon,location.href).href)));
    for(const id of ['50x439dc','x6o8wm41'])allowed.add('https://w.saobby.com/w/'+id);
    await p.context().setOffline(true);
    const data=await p.evaluate(()=>{
      const db=SiteKnowledge.create(),index=Search.guideIndex();
      const ask=(q,prior)=>{
        const r=db.lookup(q,prior);
        return {facts:r.facts.join('\n'),label:r.headline,direct:r.direct,ids:r.refs.map(d=>d.id),cursor:r.cursor,identity:r.identity};
      };
      const tools=ask('找图片工具'),one=ask('第二个呢？',tools.cursor),next=ask('换一批',one.cursor);
      const image=ask('本站有什么工具可以压缩图片？'),kids=ask('Desmos 有哪些子链接？');
      const count=SITE_ENTRIES.length;
      const named=index.filter(d=>d.card||d.parent||d.id.startsWith('game/')||d.section==='articles');
      const missed=named.filter(d=>!ask(d.title).ids.includes(d.id)).map(d=>d.id);
      const chosen=db.lookup('哪款更适合不想上传的照片？',ask('第二个呢？',image.cursor).cursor);
      const about=db.lookup('这是个什么网站？谁做的？'),version=db.lookup('本站当前版本号是什么？');
      const owner=db.lookup('本站站长是谁？'),total=db.lookup('本网站收录了多少个站点？');
      const name=document.querySelector('.hero-title .wordmark').textContent;
      const accept=SiteKnowledge.supported;
      return {
        identityVerified:[
          accept(about,name+' 的个人主页分享工具和游戏。'),
          !accept(about,'站长 '+name+' 做了一个名为 "好奇游戏" 的网站。'),
          !accept(about,'站长 '+name+' 做了一个名叫猫咪的小站。'),
          !accept(about,'这是另一个游戏网站。'),
          !accept(about,name+' 的主页收录了 999 个站点。'),
          !accept(about,name+' 的网站有 '+count+' 个页面。'),
          accept(owner,'站长是 '+name+'。'),!accept(owner,'站长是陌生人。'),
          accept(version,'版本为 '+SITE_DATA.version+'。'),!accept(version,'当前版本是 0.0.0。'),
          accept(total,'这个网站收录了 '+count+' 个站点。'),!accept(total,'网站有 12 个站点。')
        ],
        missed,named:named.length,
        layout:ask('首页的排版是怎样的？'),jump:ask('找不到游戏直达按钮，它在哪里？'),sidebar:ask('手机怎么打开侧边栏？'),bar:ask('手机底栏怎么没文字了？'),wallpaper:ask('怎么更换壁纸？'),share:ask('怎么复制本页链接？'),
        chosen:chosen.refs.map(d=>d.id),consistent:SiteKnowledge.supported(chosen,'用 Squoosh 就能在本机压缩。'),
        pick:chosen.pick,choice:SiteKnowledge.chosenCard(chosen,'Squoosh')?.id,
        absent:SiteKnowledge.chosenCard(chosen,'TinyPNG'),cardText:chosen.refs[0]?.summary,
        fabricated:SiteKnowledge.supported(chosen,'可以用 Squoosh 或 TinyPNG。'),
        unrelated:SiteKnowledge.supported(chosen,'还有一个不同的软件。'),
        snake:ask('有什么好玩的贪吃蛇游戏？'),plane:ask('这里有什么飞机游戏？'),
        summary:ask('本站简介'),siteName:ask('这个网站叫什么名字？'),
        author:document.querySelector('.hero-title .wordmark').textContent,version:SITE_DATA.version,
        count,toolsCount:SITE_DATA.cards.tools.length,gameCount:SITE_DATA.cards.arcade.length,notesCount:SITE_DATA.notes.length,
        privateDetails:index.filter(d=>d.id.startsWith('cabin/')&&d.summary).map(d=>d.id),
        cards:index.filter(d=>d.card).length,noteDocs:index.filter(d=>d.section==='articles').length,
        tools,one,next,image,compare:ask('有什么区别？',image.cursor),second:ask('第二个呢',image.cursor),
        about:ask('这是个什么网站？谁做的？'),total:ask('本站一共收录了多少个网站？'),here:ask('我在哪个栏目？'),
        info:ask('用一句话介绍这个网站'),release:ask('这个网站最新版本是多少？'),
        creator:ask('这个网站的站长是谁？'),sections:ask('这个网站有哪些栏目？'),
        articleList:ask('本站有哪些文章？'),articleActions:ask('文章页有哪些功能？'),
        motion:ask('视差在哪？'),install:ask('安装在哪？'),lastPage:ask('第八个呢',ask('这里有哪些栏目').cursor),
        pageIDs:SLIDE_KEYS,
        self:ask('你是谁？'),where:ask('你知道自己现在在哪个网站吗？'),kids,four:ask('第四个呢？',kids.cursor),
        shortcut:ask('全站搜索的快捷键是什么？'),unknown:ask('这里有叫 ZzzzNoSuchTool42 的工具吗？'),
        article:ask('站长做的飞行模拟器有哪三款飞机？'),photo:ask('怎么打开 PSD 文件？'),
        sub:ask('Desmos 的科学计算器在哪？'),game:ask('站内双人游戏'),help:ask('怎么收藏网站？'),
        intro:ask('关于我'),translate:ask('有翻译工具吗？'),missing:ask('这里有 ZzzzNoSuchTool42 吗？'),
        privateText:ask('我的代号是薄荷，请记住。'),creative:ask('请帮我写一篇文章'),
        consult:ask('不想上传图片，本站有哪款工具适合压缩照片？'),
        nav:SLIDE_KEYS.map(k=>t('nav_'+k))
      };
    });
    assert.ok(data.cards===data.count&&data.noteDocs===data.notesCount);
    assert.deepEqual(data.missed,[]);
    assert.ok(data.identityVerified.every(Boolean),JSON.stringify(data.identityVerified));
    assert.ok(data.summary.direct.includes(data.author)&&data.siteName.direct.includes(data.author));
    assert.deepEqual(data.chosen,['tools/Squoosh']);
    assert.ok(data.pick&&data.choice==='tools/Squoosh'&&!data.absent);
    assert.ok(data.consistent&&!data.fabricated&&!data.unrelated);
    assert.equal(data.snake.ids[0],'arcade/slither.io');
    assert.equal(data.plane.ids[0],'arcade/Flight Simulator 2');
    console.log(data.named,'个站点、子链接、游戏和文章按名称定位通过');
    assert.deepEqual(data.privateDetails,[]);
    assert.ok(data.about.direct.includes(data.author)&&data.creator.direct.includes(data.author));
    assert.ok(data.self.direct.startsWith('我是小 G')&&data.where.direct.includes(data.author));
    assert.match(data.shortcut.direct,/Ctrl/);assert.deepEqual(data.unknown.ids,['search']);
    assert.ok(data.kids.direct.includes('三维')&&data.four.direct.includes('三维'));
    assert.ok(data.info.identity.includes(data.author)&&data.info.facts.includes('游乐场')&&!data.info.direct);
    assert.ok(!data.info.facts.includes(String(data.count))&&data.total.facts.includes(String(data.count)));
    assert.ok(data.release.direct.includes(data.version));
    for(const n of [data.count,data.toolsCount,data.gameCount])assert.ok(data.total.direct.includes(String(n)));
    for(const name of data.nav)assert.ok(data.sections.direct.includes(name),name);
    assert.deepEqual(data.sections.ids,data.pageIDs);
    assert.deepEqual(data.layout.ids,['home','cabin/layout']);
    for (const word of ['游乐场','标题旁','全部']) assert.ok(data.jump.direct.includes(word));
    for (const word of ['站点分类','文章','自定义首页']) assert.ok(data.layout.direct.includes(word));
    for(const word of ['四个图标','向页面顶部滚动','松手切页','取消','更多'])assert.ok(data.bar.direct.includes(word),word);
    assert.deepEqual(data.sidebar.ids,['settings','theme','other-actions']);
    for (const word of ['高亮','窗口最左侧','底部','更多','全屏菜单','标题旁','设置','外观','其他']) assert.ok(data.sidebar.direct.includes(word),word);
    assert.ok(data.wallpaper.direct.includes('外观'));
    assert.equal(data.share.ids[0],'share');
    assert.equal(data.lastPage.ids[0],data.pageIDs.at(-1));
    assert.equal(data.articleList.ids.length,data.notesCount);
    assert.match(data.articleActions.direct,/神秘文章.*读者来稿.*阅读中心.*写文章/);
    assert.match(data.motion.direct,/外观 → 动效与视差/);
    assert.match(data.install.direct,/设置 → 安装与离线/);
    assert.match(data.share.direct,/标题.*链接图标/);
    assert.equal(data.here.ids[0],'tools');assert.match(data.here.direct,/百宝箱/);
    assert.deepEqual(data.one.ids,[data.tools.ids[1]]);assert.match(data.one.facts,/Squoosh/);
    assert.ok(data.next.ids.every(id=>!data.tools.ids.includes(id)));
    assert.deepEqual(data.image.ids.slice(0,2),['tools/Squoosh','tools/TinyPNG']);
    assert.deepEqual(data.second.ids,[data.image.ids[1]]);assert.match(data.second.facts,/TinyPNG/);
    assert.ok(!data.compare.direct&&data.compare.facts.includes('Squoosh')&&data.compare.facts.includes('TinyPNG'));
    assert.ok(!data.consult.direct&&data.consult.facts.includes('Squoosh'));
    assert.deepEqual(data.consult.ids,['tools/Squoosh']);
    assert.ok(['C172','A320','B738'].every(x=>data.article.direct.includes(x)));
    assert.equal(data.article.ids[0],'note/flight');
    assert.equal(data.photo.ids[0],'tools/Photopea');assert.equal(data.game.ids[0],'arcade/Tank Trouble');
    assert.match(data.sub.ids[0],/^link\/tools\/Desmos\//);
    assert.equal(data.translate.ids[0],'tools/DeepL');assert.equal(data.help.ids[0],'cabin/favorites');
    assert.deepEqual(data.missing.ids,['search']);assert.match(data.missing.direct,/没有找到/);
    assert.ok(!data.privateText.facts&&!data.creative.facts);
    assert.ok(!JSON.stringify(data.privateText).includes('薄荷'));
    console.log('身份、栏目、版本、文章、工具、子链接、双人游戏、跨轮指代和无匹配处理通过');
    for(const [lang,q] of [['zh','第二个呢？'],['zh-TW','第二個呢？'],['en','What about the second?'],['ja','2番目は？'],['ko','두 번째는?'],['fr','Et le deuxième ?']]){
      const out=await p.evaluate(({lang,q})=>{
        applyLanguage(lang);
        const db=SiteKnowledge.create();
        const ask=key=>db.lookup(SiteKnowledge.say(key));
        const image=ask('imageAsk'),title=ask('aboutAsk');
        const next=db.lookup(q,image.cursor);
        const where=Cabin.tr(['{}在哪里？','{}在哪裡？','Where is {}?','{}はどこ？','{} 어디 있어요?','Où est {} ?']);
        const missed=[];
        for(const [,area,items] of Cabin.sections())for(const {id,label} of items){
          for(const prompt of [label,where.replace('{}',label)]){
            const result=db.lookup(prompt);
            if(!result.direct?.includes(area+' → '+label)||
               !result.refs.some(ref=>(ref.id===id||ref.id==='cabin/'+id)&&typeof ref.visit==='function'))missed.push(prompt);
          }
        }
        for(const doc of Search.guideIndex()){
          if(doc.section!=='pages'&&!db.lookup(doc.title).refs.some(ref=>ref.id===doc.id))missed.push(doc.id);
        }
        return {missed,ok:title.refs.some(d=>d.id==='about')&&image.refs.some(d=>d.title==='Squoosh')&&!!image.refs[1]&&next.refs[0]?.id===image.refs[1].id};
      },{lang,q});
      assert.deepEqual(out.missed,[],lang+' '+out.missed);
      assert.ok(out.ok,lang);
    }
    // 在未下载模型的默认向导里使用同一套资料。提问不会代替用户切换开关。
    await p.evaluate(()=>{applyLanguage('zh');Cabin.show('guide')});
    const turn=p.locator('.guide-turn').last();
    const submit=async question=>{
      await p.fill('#guideInput',question);
      await p.press('#guideInput','Enter');
      return turn.locator('.guide-reply > p').textContent();
    };
    assert.match(await submit('介绍一下百宝箱'),/侧边栏 → 百宝箱.*图像设计/s);
    assert.match(await submit('这个网站有哪些功能？'),/侧边栏.*设置.*外观.*其他/s);
    assert.match(await submit('这里有贪吃蛇吗'),/slither\.io/);
    assert.match(await submit('tanchishe'),/slither\.io/);
    assert.match(await submit('找压缩图片的工具'),/Squoosh/);
    assert.match(await submit('第二个呢？'),/TinyPNG/);
    assert.match(await submit('文章怎么收藏'),/阅读中心.*稍后读/s);
    assert.match(await submit('手机怎么收藏网站？'),/右键.*手机直接点星标/);
    assert.match(await submit('本地 AI 怎么用'),/设置 → 本地 AI 模型/);
    assert.match(await submit('怎么关闭更新提醒'),/其他 → 版本提醒/);
    await turn.locator('[data-guide-action=reminder]').tap();
    await p.waitForSelector('#settingsMenu[open] #settingsReminder:focus');
    assert.equal(await p.locator('#settingsReminder').getAttribute('aria-checked'),'true');
    await p.keyboard.press('Escape');
    await p.waitForSelector('#settingsMenu[open]',{state:'detached'});
    assert.equal(await p.evaluate(()=>typeof window.createGuideEngine),'undefined');
    console.log('六语页面、站点和操作定位、默认向导和序号追问通过，未加载推理引擎');
    if(model){
      await p.evaluate(()=>{applyLanguage('zh');Cabin.show('guide')});
      const input='#guideInput';
      const last=()=>p.locator('.guide-turn').last();
      const reply=()=>last().locator('.guide-reply > p').innerText();
      const ask=async q=>{await p.fill(input,q);await p.press(input,'Enter');assert.equal(await last().locator('.guide-question').textContent(),q)};
      await ask('找图片工具');await p.click('.guide-mode[data-chat=ai]');
      await p.waitForSelector('#guideSetup [data-chat=choose]');
      await p.setInputFiles('#guideSetup input[type=file]',path.resolve(model));
      await p.waitForSelector('.guide-form:visible',{timeout:150000});
      await ask('第二个呢？');
      assert.match(await reply(),/Squoosh/);
      await ask('找图片工具');
      const prior=await last().locator('.guide-reference').allTextContents();
      await ask('这里有哪些栏目？');assert.equal(await last().locator('.guide-reference').count(),data.nav.length);
      await p.locator('.guide-batch').last().tap();
      const batch=await last().locator('.guide-reference').allTextContents();
      assert.ok(batch.length===3&&batch.every(name=>!prior.includes(name)));
      assert.match(await last().innerText(),/4–6/);
      await ask('本站有哪些文章？');assert.equal(await last().locator('.guide-reference').count(),data.notesCount);
      await p.click('.guide-new');
      await p.tap('.guide-starters [data-chat=about]');
      assert.match(await reply(),/curious-guoguo/);
      await last().locator('.guide-elaborate').tap();
      assert.equal(await last().getAttribute('data-model'),'qwen');
      await p.waitForSelector('.guide-stop',{state:'detached',timeout:260000});
      const details=await reply();
      assert.match(details,/curious-guoguo/);
      assert.ok(!details.includes('好奇游戏'));
      console.log('站点介绍核对通过',await last().getAttribute('data-model'),details.slice(0,125));
      await ask('本站有多少站点？');assert.ok((await reply()).includes(String(data.count)));
      await ask('本站有什么工具可以压缩图片？');
      await ask('第二个呢？');assert.match(await reply(),/TinyPNG/);
      for(const [width,height] of [[320,568],[393,852],[393,394],[670,320]]){
        await p.setViewportSize({width,height});
        await p.waitForFunction(()=>Math.abs(parseFloat(getComputedStyle(document.getElementById('cabin')).getPropertyValue('--visible-height'))-innerHeight)<2);
        assert.ok(await p.evaluate(()=>{
          const send=document.querySelector('.guide-send').getBoundingClientRect();
          const input=document.getElementById('guideInput').getBoundingClientRect();
          return Math.max(send.bottom,input.bottom)<=innerHeight&&Math.min(input.top,send.top)>=0&&
            [...document.querySelectorAll('#cabinBody,.guide-log,.guide-sources')].every(el=>el.scrollWidth<=el.clientWidth+1);
        }),width+'×'+height);
      }
      await p.setViewportSize({width:1280,height:800});
      await p.click('.guide-new');
      await ask('如果我想压缩图片又不想上传，推荐一款本站工具');
      assert.equal(await last().getAttribute('data-model'),'qwen');
      await p.waitForSelector('.guide-stop',{state:'detached',timeout:260000});
      const out=await reply();
      assert.equal(await last().getAttribute('data-model'),'qwen');
      console.log('真模型离线回答',out.slice(0,150));
      assert.match(out,/Squoosh/i);
      assert.equal(await last().locator('.guide-source-excerpt').innerText(),data.cardText);
      assert.equal(await last().locator('[data-site-source="tools/Squoosh"]').count(),1);
      await ask('站长做的飞行模拟器有哪三款飞机？');
      assert.equal(await last().getAttribute('data-model'),'site');
      const quote=await reply();
      assert.ok(['C172','A320','B738'].every(x=>quote.includes(x)),quote);
      await last().locator('[data-site-source="note/flight"]').click();
      await p.waitForSelector('.reader[open]');assert.equal(new URL(p.url()).hash,'#note/flight');
      assert.ok(!await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage]).includes('站长做的飞行模拟器')));
      console.log('离线模型、跨模式追问、清空对话与文章来源定位通过');
    }
    assert.deepEqual(external.filter(o=>o.type!=='image'||o.method!=='GET'||!allowed.has(o.url)),[]);
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
