// 小 G 的站内资料只取自本站公开目录。没有爬取页面、读取访客存储或联网搜索。
window.SiteKnowledge=(()=>{
  if(!window.Cabin)return;
  const {tr}=Cabin;
  const ui={
    identity:['你是个人主页的助手小 G。','你是個人首頁的助理小 G。','You are G, the site assistant. ','あなたは案内役 G です。','홈페이지 도우미 G입니다. ','Tu es G, le guide du site. '],
    hello:['我是小 G，{name} 个人主页的助手。','我是小 G，{name} 個人首頁的助理。','I’m G, your guide to {name}’s site. ','{name} のサイトを案内する G です。','저는 {name}의 홈페이지 도우미 G예요. ','Je suis G, le guide du site de {name}. '],
    profile:['这是 {name} 的个人主页，收集在线小游戏、实用工具和朋友的主页，也分享自己的作品和文章。','這是 {name} 的個人首頁，收集線上小遊戲、實用工具和朋友的首頁，也分享自己的作品和文章。','This is {name}’s personal site for online games, web tools, friends’ sites, projects and articles.','{name} の個人サイトです。ゲーム、ツール、友人のサイト、作品や記事を紹介しています。','{name}의 개인 홈페이지로, 온라인 게임과 도구, 친구들의 사이트, 작품과 글을 소개해요.','Sur son site personnel, {name} partage des jeux, des outils en ligne, des sites amis, des projets et des articles.'],
    elaborate:['让 AI 细说','讓 AI 詳述','Ask AI for details','AI に詳しく聞く','AI에게 자세히 묻기','Demander des précisions'],
    detail:['根据本站资料简短解释','根據本站資料簡短解釋','Briefly explain using these site facts','掲載情報をもとに短く説明して','사이트 자료로 짧게 설명해 줘','Explique brièvement à partir des sources du site'],
    intro:['我能查本站的工具、游戏和文章，也能陪你聊天。','我能查本站的工具、遊戲和文章，也能陪你聊天。','Ask about tools, games and articles here, or just chat.','サイトのツール、ゲーム、記事を案内します。雑談もどうぞ。','이 사이트의 도구, 게임, 글을 찾거나 자유롭게 대화해요.','Je peux retrouver les outils, jeux et articles du site, ou discuter.'],
    about:['介绍一下本站','介紹一下本站','About this site','このサイトの紹介','이 사이트 소개','Découvrir le site'],
    aboutAsk:['这是个什么网站？谁做的？','這是個什麼網站？誰做的？','What is this site and who made it?','このサイトは何ですか？誰が作りましたか？','누가 만든 어떤 사이트야?','Qui a créé ce site et à quoi sert-il ?'],
    image:['找图片压缩工具','找圖片壓縮工具','Compress an image','画像を圧縮したい','이미지 압축 도구','Compresser une image'],
    imageAsk:['本站有什么工具可以压缩图片？','本站有什麼工具可以壓縮圖片？','Which tools here compress images?','画像を圧縮できるツールは？','이미지를 압축할 수 있는 도구는?','Quel outil du site pour compresser une image ?'],
    source:['本站资料','本站資料','Site sources','サイト内の情報','사이트 자료','Sources du site'],
    original:['已改用本站资料','已改用本站資料','Showing site facts','掲載情報を表示中','사이트 자료로 표시','Informations du site'],
    sitename:['站名','站名','Site name','サイト名','사이트 이름','Nom du site'],
    pick:['推荐','推薦','My pick','おすすめ','추천','Je recommande'],
    owner:['站长','站長','Created by','作者','제작자','Créateur'],
    current:['当前栏目','目前欄目','Open section','現在のページ','현재 메뉴','Rubrique active'],
    sections:['栏目','欄目','Sections','セクション','메뉴','Rubriques'],
    entries:['站点总数','網站總數','Listed sites','登録サイト数','사이트 수','Sites répertoriés'],
    version:['当前版本','目前版本','Current version','現行版','현재 버전','Version actuelle'],
    language:['支持语言','支援語言','Languages','対応言語','지원 언어','Langues'],
    chosen:['这次问的是','這次問的是','Selected result','選択した項目','선택한 결과','Résultat choisi'],
    missing:['本站公开资料里没有找到对应信息。','本站公開資料裡沒有找到對應資訊。','No matching public information on this site.','公開情報に該当する内容はありません。','이 사이트의 공개 자료에 해당 정보가 없어요.','Aucune information correspondante dans le site.'],
    favorite:['点站点卡片的星标收藏。电脑上悬停或用键盘聚焦，手机上直接点。到收藏夹可分组、排序或置顶。','點卡片星號收藏。電腦上懸停或用鍵盤聚焦，手機上直接點。可在收藏夾分組、排序或釘選。','Star a card to save it. Hover or focus on desktop, or tap on mobile. Organize or pin it in Favorites.','カードの星を押して保存。PCではホバーかフォーカス、スマホではタップ。お気に入りで整理や固定ができます。','카드의 별을 눌러 저장해요. 컴퓨터에서는 마우스를 올리거나 키보드로 선택하고, 휴대폰에서는 바로 누르세요. 즐겨찾기에서 정리하거나 고정해요.','Active l’étoile de la carte. Sur ordinateur, survole la carte ou sélectionne-la au clavier. Sur mobile, touche-la directement. Classe ou épingle tes favoris.'],
    ai:['本地 AI 在浏览器内生成回答。可按需下载或导入 Qwen2.5 0.5B，模型保存在本机。对话不上传，离开即清空。','本機 AI 在瀏覽器內生成回答。可下載或匯入 Qwen2.5 0.5B，模型儲存在本機。對話不會上傳，離開即清空。','Local AI runs Qwen2.5 0.5B in the browser. Download or import it. Chats stay on the device and clear when closed.','Qwen2.5 0.5B をダウンロードまたは読み込み、端末内で処理します。会話は送信されず、閉じると消えます。','Qwen2.5 0.5B 모델을 받거나 불러와 기기에서 실행해요. 대화는 전송하지 않고 나가면 지워요.','Télécharge ou importe Qwen2.5 0.5B pour l’exécuter dans le navigateur. Les échanges restent ici et sont effacés à la fermeture.']
  };
  const say=key=>tr(ui[key]);
  const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[？?!！。，“”「」《》、]/gu,' ').trim();
  const clip=(s,n)=>s.length<=n?s:Array.from(s).slice(0,n-1).join('')+'…';
  const join=items=>items.filter(Boolean).join(' · ');
  const boundary=/[a-z0-9]/;
  function contains(text,key){
    if(!key||key.length<2)return false;
    const i=text.indexOf(key);
    if(i<0)return false;
    return !(boundary.test(key[0])&&boundary.test(text[i-1]||'')||
      boundary.test(key.at(-1))&&boundary.test(text[i+key.length]||''));
  }
  const site=/(?:本|这个|這個|该|該|咱们|你(?:所在)?的|当前|目前的)(?:站|网站|網站|网页|網頁|主页|主頁|页面|頁面)|这里|這裡|站里|站内|站內|本页|本頁|这是什么站|这是哪里|这是.{0,10}网站|网站(?:的|里|叫|有|介绍|是)|介绍.{0,4}网站|(?:this|your) (?:web)?site|on here|このサイト|이 사이트|ce site/u;
  const askCount=/多少|几个|幾個|几款|幾款|几篇|幾篇|总数|總數|数量|數量|一共|how many|number of|何個|いくつ|몇\s*개|combien/u;
  const onDevice=/不(?:想|能|要|用|需|必|会).{0,6}上传|本地(?:处理|压缩)|without (?:an? )?upload/iu;
  const topics=[
    ['tools',/百宝箱|百寶箱|工具|软件|軟體|\btools?\b|ツール|도구|outils?/u],
    ['arcade',/游乐场|遊樂場|游戏|遊戲|好玩|想玩|能玩什么|\bgames?\b|arcade|ゲーム|게임|jeux|jouer/u],
    ['links',/友情链接|友链|友情連結|友鏈|friends?|友達|친구|amis/u],
    ['notes',/文章|手记|手記|博文|随笔|文章目录|讀物|articles?|blog|記事|읽을 글|게시글/u]
  ];
  // 按用途匹配现有名称或说明，目录中增删站点后不需要重写推荐名单。
  const needs=[
    [/压缩.{0,5}(?:图|照片|png|jpe?g|webp)|(?:图|照片|png|jpe?g|webp).{0,6}(?:压缩|缩小|减小|瘦身)|壓縮.{0,4}圖|圖.{0,5}壓縮|compress.{0,10}(?:image|photo)|image.{0,5}compress|画像.{0,3}圧縮|이미지.{0,4}압축/u,'image',/压缩|壓縮|compress|圧縮|압축|png|jpeg|webp/iu],
    [/修图|修圖|图片编辑|处理图片|编辑照片|psd|photoshop|图层|edit (?:a )?(?:photo|image)/u,'image',/psd|修图|修圖|图层|photo edit|photoshop/iu],
    [/流程图|流程圖|画图|白板|思维导图|flowchart|diagram/u,'image',/流程图|流程圖|白板|diagram|flowchart/iu],
    [/pdf/u,'file',/pdf/iu],
    [/翻译|翻譯|translat|traduire|翻訳|번역/u,'text',/翻译|翻譯|翻得|对着翻|translat|traduc|翻訳|번역/iu],
    [/测网速|网速|测速|測速|speed test/u,'net',/speed|网速|網速|测速|測速/iu],
    [/函数图|函数曲线|画函数|繪製函數|plot.{0,6}function/u,'utility',/函数|函數|function/iu],
    [/二维码|二維碼|qr code/u,'utility',/二维码|二維碼|qr code/iu]
  ];
  const howTo=[
    ['cabin/favorites',/收藏|星标|星標|置顶|釘選|favou?rites?|pin a site|お気に入り|즐겨찾기|favoris/u],
    ['cabin/layout',/首页布局|首頁佈局|编辑首页|編輯首頁|自定义首页|home layout|customi[sz]e home/u],
    ['cabin/controls',/控制中心|control cent(?:er|re)/u],
    ['cabin/library',/阅读中心|閱讀中心|稍后读|稍後讀|reading room/u],
    ['cabin/roadmap',/路线图|路線圖|开发计划|roadmap|feuille de route/u],
    ['cabin/machine',/时光机|時光機|旧版主页|老主页|time machine/u],
    ['cabin/sky',/天气壁纸|天氣桌布|weather wallpaper/u],
    ['cabin/space',/安装主页|安装网站|添加到桌面|离线使用|离线打开|install the site/u],
    ['cabin/badges',/成就|徽章|badge/u],
    ['write',/投稿|写文章|寫文章|写作|发表文章|submit (?:a |an )?(?:post|article)/u],
    ['letters',/来稿|來稿|reader posts/u],
    ['guestbook',/留言|访客簿|訪客簿|guestbook|livre d.or/u],
    ['vote',/打榜|投票|vote/u],
    ['secret',/隐藏关|隱藏關|彩蛋|节日卡|節日卡|easter egg/u],
    ['lang',/换语言|換語言|切换语言|语言设置|語言設定|language settings/u],
    ['wallpaper',/壁纸|壁紙|桌布|wallpaper/u],
    ['glass',/液态玻璃|液態玻璃|liquid glass/u],
    ['theme',/换配色|主题|主題|外观|外觀|切换深色|切换浅色|夜间模式|暗色模式|theme|dark mode|appearance/u],
    ['other-actions',/复制本页|复制页面链接|複製本頁|意见反馈|问题反馈|分享页面|copy page link|share (?:this )?page/u]
  ];
  // 用双字词和完整英文词找说明里的关键句，避免把整份目录塞进小模型。
  function terms(text){
    const keys=new Set();
    for(const word of normalize(text).match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]+|[\p{Script=Latin}\p{Script=Hangul}\d]+/gu)||[]){
      if(word.length<2)continue;
      if(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(word)){
        for(let i=0;i<word.length-1;i++)keys.add(word.slice(i,i+2));
      }else if(!/^(the|and|what|this|that|site|website|there|are|can|how|who|your|you|does|with|for|find|which|about|here|any|have|please|some|to|in|an|is|of|do|on|tools?|games?|les|des|une|sur|pour|avec|dans|quel|qui|ce|de)$/u.test(word))keys.add(word);
    }
    for(const k of ['本站','主页','網站','网站','站内','這個','这个','这里','什么','什麼','哪些','哪个','没有','有没','一个','可以','如何','怎么','工具','游戏','文章','介绍','推荐','帮我','一下','需要','想要','知道','打开','里有','站有','能不','不能','有没有'])keys.delete(k);
    return [...keys].slice(0,40);
  }
  const weight=(s,keys)=>keys.reduce((n,k)=>n+(contains(s,k)?Math.min(6,k.length):0),0);
  function create(){
    const name=document.querySelector('#mobileLogo .wordmark').textContent.trim();
    const profile=say('profile').replace('{name}',name);
    const identity=say('identity')+profile;
    const domain=document.querySelector('link[rel=canonical]').href;
    const docs=Search.guideIndex();
    const index=new Map(docs.map(d=>[d.id,d]));
    const named=docs.filter(d=>d.card||d.section==='articles'||d.parent||d.id.startsWith('game/')).map(d=>({
      doc:d,title:normalize(d.title),address:d.url.replace(/^https?:\/\//u,'').replace(/\/$/u,'').toLowerCase()
    }));
    const notes=docs.filter(d=>d.section==='articles');
    const pages=SLIDE_KEYS.map(k=>t('nav_'+k));
    const category=t('category');
    const counts=Object.fromEntries(SITE_SECTIONS.map(k=>[k,SITE_DATA.cards[k].length]));
    const total=say('entries')+' '+SITE_ENTRIES.length+'\n'+join(SITE_SECTIONS.map(k=>t('nav_'+k)+' '+counts[k]));
    const version=say('version')+' '+SITE_DATA.version;
    const basics=say('owner')+' '+name;
    const current=say('current')+' · '+pages[idx];
    const hotkeys=t('shortcuts').rows.map(([k,v])=>k+' '+v);
    const touch=t('touch_guide').rows.map(([k,v])=>k+' '+v);
    const search={id:'search',title:t('search').input,visit:()=>Search.open()};
    const how={
      'cabin/favorites':say('favorite'),
      'cabin/library':t('journal_title')+' · '+notes.length,
      'cabin/layout':join([t('settings_label'),Cabin.detailOf('layout')]),
      'cabin/controls':join([t('settings_theme'),t('settings_glass'),t('settings_wallpaper')]),
      'cabin/roadmap':Cabin.detailOf('roadmap'),
      'cabin/machine':Cabin.detailOf('machine'),
      'cabin/space':join([t('settings_label'),t('nav_home'),t('search').input,t('journal_title')]),
      'cabin/sky':join([t('settings_theme'),t('settings_wallpaper')]),
      'cabin/badges':Cabin.titleOf('badges'),
      'secret':join([touch[0],touch[3]]),
      'write':join([t('letters').private,t('letters').subline]),
      'vote':SITE_DATA.cards.vote.map(x=>tx(x.name)).join(' / '),
      'theme':join([t('theme_label'),index.get('theme')?.summary,hotkeys.find(s=>s.startsWith('T '))]),
      'wallpaper':join([t('settings_theme'),index.get('wallpaper')?.summary]),
      'lang':join([t('settings_label'),index.get('lang')?.summary])
    };
    const result=(headline,facts,links=[],cursor)=>({
      identity,headline,facts:facts.filter(Boolean).map(s=>clip(s,340)).slice(0,6),
      refs:links.map(k=>typeof k==='string'?index.get(k):k).filter(Boolean),cursor
    });
    const exact=(text,links,headline='',facts=[text])=>({
      ...result(headline,facts,links),direct:text
    });
    // 站名、作者与版本等固定信息直接取自当前版本。模型扩写也必须保留这些原值。
    const checked=(answer,required,quote=answer.direct)=>({...answer,quote,required:String(required)});
    const identityFacts=[say('sitename')+' '+name,basics,profile];
    const missing=()=>({...exact(say('missing'),[search]),unknown:true});
    function summary(doc,query,brief){
      if(doc.section==='articles'){
        const note=SITE_DATA.notes.find(n=>'note/'+n.id===doc.id);
        const paragraphs=tx(note.text).paragraphs;
        const keys=terms(query);
        const best=[...paragraphs].sort((a,b)=>weight(normalize(b),keys)-weight(normalize(a),keys))[0];
        return brief?clip(best,90):clip(paragraphs.join(' '),300);
      }
      return clip(join([how[doc.id]||doc.summary,doc.children?.join(' / ')]),brief?88:210);
    }
    function selection(pool,query,offset=0,index=-1){
      if(!pool.length)return missing();
      const rows=index<0?pool.slice(offset,offset+3):[pool[index]];
      if(!rows[0])return missing();
      const multiple=rows.length>1;
      const title=multiple?join([rows[0].label,(offset+1)+'–'+(offset+rows.length)+' / '+pool.length]):
        join([rows[0].label,rows[0].title]);
      const facts=rows.map((d,i)=>join([multiple?(i+1)+'. '+d.title:d.title,summary(d,query,multiple)]));
      const answer=result(title,facts,rows,{ids:pool.map(d=>d.id),offset,index});
      if(!multiple){
        answer.focused=true;
        if(index>=0)answer.facts.unshift(say('chosen')+' '+rows[0].title);
      }
      answer.direct=facts.join('\n');
      if(!multiple&&rows[0].section==='articles'){
        // 引用署名文章的原文，避免小模型凭常识补写机型、快捷键等具体信息。
        answer.direct=rows[0].title+'\n'+summary(rows[0],query,false);
      }
      return answer;
    }
    function follow(text,previous){
      if(!previous?.ids.length)return;
      const q=normalize(text);
      const action=window.GuideContext?.followIntent(text);
      const choose=/哪款|哪个|哪一|选哪|比较|对比|which one/u.test(q)||onDevice.test(q);
      const extra=choose||/^(?:那|那么)?(?:上面|刚才|这款|这篇|这个|它|它们|这些|这几个|上一个|上一款|这两个|第二个|那篇|該文|這個|這篇|它們|为什么(?:呢|啊)?$|this one|that one|it |they |tell me more|what about it)/u.test(q);
      if(!action&&(!extra||q.length>36||site.test(q)||topics.some(([,re])=>re.test(q))&&
          !/^(?:这个|这款|这篇|這個|這款|這篇)(?:工具|软件|游戏|文章)/u.test(q)))return;
      const pool=previous.ids.map(k=>index.get(k)).filter(Boolean);
      if(!pool.length)return;
      const start=previous.offset||0;
      const at=previous.index??-1;
      if(action?.more||action?.again)return selection(pool,q,action.again||start+3>=pool.length?0:start+3);
      const ordinal=q.match(/^第([四五六七八45678])(?:个|個|条|條|篇|款)/u)?.[1];
      if(action?.number>=0||ordinal){
        const n=ordinal?(Number(ordinal)||4+'四五六七八'.indexOf(ordinal))-1:action.number;
        if(n>=pool.length-start||n>=3&&(!previous.all||!ordinal&&!/fourth/u.test(q)))return missing();
        const selected=selection(pool,q,start,start+n);
        if(previous.all)selected.cursor.all=true;
        return selected;
      }
      if(action?.next||action?.prev){
        const n=((at>=0?at:start)+(action.prev?-1:1)+pool.length)%pool.length;
        return selection(pool,q,Math.floor(n/3)*3,n);
      }
      if(action?.compare||choose||/它们|它們|这几个|这两个|这些/u.test(q))return selection(pool,q,start);
      return selection(pool,q,start,at);
    }
    function overview(){
      const directory=join([say('sections')+' '+pages.length,pages.join(' / ')]);
      // 概述只需要站点身份和栏目。卡片总数和栏目数在界面原样展示，避免模型混淆单位。
      const summary=exact(profile+'\n'+total,['about','arcade','tools','links','notes'],version,
        [...identityFacts,join([say('sections'),pages.join(' / ')]),version]);
      return checked(summary,name,[basics,profile,directory,total,version].join('\n'));
    }
    function release(q){
      const list=SITE_DATA.releases||[];
      const number=q.match(/\b\d+\.\d+\.\d+\b/u)?.[0];
      const prior=/上一版|上一个版本|previous (?:version|release)/u.test(q);
      const record=number?list.find(r=>r.version===number):list[prior?1:0];
      if((number||prior)&&!record)return missing();
      const data=record&&tx(record.text);
      const info=record?join([record.version,record.date,data.title]):version;
      const detail=/更新|内容|变化|功能|详情|改|new|changes|release notes|nouveautés/u.test(q);
      const facts=[info,...(detail&&data?data.items:[])];
      return checked(exact(detail?facts.join('\n'):number||prior?info:version,['releases','cabin/roadmap'],info,facts),
        record?.version||SITE_DATA.version,facts.join('\n'));
    }
    function rank(query,topic,subset){
      const keys=terms(query);
      if(!keys.length)return [];
      const matches=[];
      for(const item of subset){
        const head=weight(normalize(item.title),keys);
        const body=weight(normalize(item.summary),keys);
        const score=head*2+body;
        if(head+body>=Math.min(4,keys.length*2)||head>=2||body&&topic&&keys.length<4)
          matches.push({item,score});
      }
      matches.sort((a,b)=>b.score-a.score);
      return matches.filter(m=>m.score>=matches[0].score*.55).map(m=>m.item);
    }
    function topicList(topic,key,q){
      const batch=topic==='notes'?notes:docs.filter(d=>d.card&&d.section===topic&&(!key||d.category===key));
      if(!batch.length)return missing();
      const res=selection(batch,q);
      const caption=join([index.get(topic)?.title,key&&category[key],String(batch.length)]);
      const list=topic==='notes'?notes.map(n=>n.title):!key?SITE_DATA.categories[topic]?.map(k=>category[k]):null;
      res.headline=caption;
      res.facts=[caption,list?.join(' / '),...res.facts].filter(Boolean);
      if(topic==='notes'){
        res.refs=batch;
        res.cursor.all=true;
        res.direct=caption;
      }
      if(askCount.test(q)&&!/(?:推荐|推薦|给我|給我|找|来|來)(?:几|幾)/u.test(q)){
        if(topic!=='notes'){
          res.direct=join([caption,list?.join(' / ')]);
          res.refs=[index.get(topic)];
          res.cursor=undefined;
        }
        return checked(res,batch.length);
      }
      return res;
    }
    function retrieve(text,previous){
      const q=normalize(text);
      const plain={identity,facts:[],refs:[]};
      if(!q)return plain;
      const focus=follow(text,previous);
      if(focus)return focus;
      const local=site.test(q)||q.includes(name.toLowerCase());
      const count=askCount.test(q)&&!/(?:推荐|推薦|给我|給我|找|来|來)(?:几|幾)/u.test(q);
      const topic=topics.find(([,re])=>re.test(q))?.[0];
      const about=/站长|站長|作者|谁做|誰做|谁建|谁开发|谁搭建|谁创建|谁写|誰寫|谁的|创始人|维护者|主人|关于我|關於我|owner|creator|author|who (?:made|built|created)|誰が|누가|qui a créé/u.test(q);
      if(!local&&/^(?:请|请你|帮我|麻烦|能不能|能|请帮我|请给我|可以帮我|我想让你)?(?:写一|翻译(?:这|下|一下|成|为|[:： ])|把.+翻译|取一个|写个|写代码|讲个|编个|生成一|讲一个|write |translate |tell me a |écris |traduis )/u.test(q))return plain;
      const location = Cabin.sectionAnswer(q);
      if (location) {
        const target = {settings:'settings',appearance:'theme',other:'other-actions'}[location.area];
        return exact(location.text,target?[target,'cabin']:['cabin'],t('all_sections'),location.text.split('\n'));
      }
      if(/什么版本|什麼版本|当前版本|最新版本|版本号|版本號|上一版|上一个版本|更新日志|更新日誌|最近更新|这次更新|更新了|新功能|什么变化|changelog|site version|current version|latest (?:version|release|update)|what.s new|バージョン|버전|mise à jour/u.test(q)||local&&/更新|版本|version|\d+\.\d+\.\d+/u.test(q)||/^v?\d+\.\d+\.\d+$/u.test(q))return release(q);
      if (/侧边栏|侧栏|側邊欄|側欄|快捷栏|導航欄|导航栏|切换页面|切換頁面|怎么换页|设置在哪|設定在哪|其他入口|\bsidebar\b|switch pages|サイドバー|사이드바|volet latéral/u.test(q)) {
        return exact(t('sidebar_help'),['settings','theme','other-actions'],t('sidebar_title'));
      }
      if(/(?:首页|主頁|首頁|主页)(?:的)?(?:新)?(?:排版|布局|佈局|版面|怎么排|怎麼排|如何排列)|home(?:page)? (?:design|layout)|disposition de l.accueil|ホームの配置|홈 화면 배치/u.test(q)) {
        return exact(t('home_layout_help'),['home','cabin/layout'],t('history_layout'));
      }
      if (/游戏直达|遊戲直達|game links|ゲーム一覧|게임 바로가기|accès aux jeux/u.test(q) &&
          /在哪|哪里|哪裡|怎么开|怎么找|找不到|不见|不見|消失|怎麼開|怎麼找|where|find|missing|どこ|見つか|어디|없어|où|trouver|introuvable/u.test(q)) {
        return exact(t('game_jump_help'),['arcade'],t('game_jump'));
      }
      const need=needs.find(([re])=>re.test(q));
      if(/^(?:(?:关于|關於)?(?:本网站|本站|这个网站|這個網站|这个站|个人主页)|这是哪里|这里可以干嘛|这是干什么的|你的网站叫什么|你知道你所在的网站吗|我想知道你所在的网站)$/u.test(q)||
        /(?:哪个|什么)网[站页]|所在的网站|網站名稱|网站名|站名|(?:网站|本站|主[页頁])(?:的)?(?:叫|简介|介紹|介绍|基本信息|信息|都有|有什么|有啥|有多大)|这是.{0,10}网站|what (?:web)?site (?:are you|is this)/u.test(q)&&!topic&&!count&&!about&&
        !need&&!/(?:叫做?|名为).+(?:的站点|的网页|的工具)|有没有|支持|收藏|快捷键|链接|网址|功能区|彩蛋|飞机|飞行/u.test(q)&&
        !named.some(n=>contains(q,n.title)))return overview();
      if(count&&topics.filter(([,re])=>re.test(q)).length>1)return checked(exact(total,SITE_SECTIONS),SITE_ENTRIES.length);
      if(/当前栏目|当前页面|我在哪|现在在哪|哪一?页|目前頁面|目前欄目|which (?:page|section)|where am i/u.test(q)){
        return exact(current,[SLIDE_KEYS[idx]]);
      }
      if(/网址|網址|域名|domain|website address/u.test(q)&&(local||/你|主页|主頁|^网址$/u.test(q))&&!topic){
        return exact(domain,['home','about'],name);
      }
      if((local||count)&&/语言|語言|languages?|言語|언어|langues?/u.test(q)){
        const line=join([say('language')+' '+LANGS.length,LANGS.map(l=>l.label).join(' / ')]);
        return exact(line,['lang']);
      }
      if(/栏目|欄目|板块|版块|導航|有哪些页面|几个页面|哪些页面|sections?|rubriques?|메뉴/u.test(q)&&!topic){
        const line=join([say('sections')+' '+pages.length,pages.join(' / ')]);
        return {...exact(line,SLIDE_KEYS,current),cursor:{ids:[...SLIDE_KEYS],offset:0,index:-1,all:true}};
      }
      if(topic&&SITE_DATA.categories[topic]&&/分类|分類|种类|哪几类|几个类|多少类|categories/u.test(q)){
        const list=SITE_DATA.categories[topic].map(k=>category[k]);
        return exact(join([index.get(topic).title,String(list.length),list.join(' / ')]),[topic]);
      }
      if(/快捷键|快捷鍵|快捷方式|键盘|鍵盤|shortcuts?|hotkeys?/u.test(q)){
        const keys=terms(q);
        const sorted=[...hotkeys].sort((a,b)=>weight(normalize(b),keys)-weight(normalize(a),keys));
        return exact(sorted.join('\n'),[search,'home'],t('shortcuts').title);
      }
      if(/(?:手机|手機|触屏|觸屏).*(?:玩法|怎么操作|怎么玩|怎么用)|touch controls/u.test(q)){
        return exact(touch.join('\n'),['home','secret','notes'],t('touch_guide').title,touch);
      }
      if(/(?:如何|怎么|怎样|怎麼).{0,5}(?:搜索|搜尋|搜东西)|搜索功能|全站搜索|how (?:do i|to) search/u.test(q)){
        return exact([touch[1],...hotkeys.slice(2,6)].join('\n'),[search,'note/search'],t('search').input);
      }
      const setting=howTo.find(([,pattern])=>pattern.test(q))?.[0];
      if(setting&&index.has(setting)&&!/(?:哪篇|那篇|这篇|這篇|文章里|文章内容|有一篇|文章讲|这篇文章)/u.test(q)){
        const d=index.get(setting);
        const refs={theme:['note/theme'],secret:['note/orbit'],write:['letters'],'cabin/layout':['cabin/favorites'],'cabin/favorites':['cabin/layout']};
        return exact(join([d.title,summary(d,q,false)]),[d,...(refs[setting]||[])]);
      }
      if(/(?:介绍|介紹|告诉我|告訴我|了解|知道).{0,6}(?:这个网站|這個網站|本站|主页|主頁)|这是个什么网站|這是個什麼網站|这是什[么麼]网站|网站介绍|what is this (?:web)?site|about this (?:web)?site|このサイトは何|누가 만든 어떤 사이트|qui a créé ce site et/u.test(q)&&!topic&&!count&&!need&&!/站长|站長|作者|名字|名称|名稱|有没有|是否|哪里|在哪|叫做|支持|关于/u.test(q))return overview();
      if((local||about||/站长|联系邮箱|联系作者/u.test(q))&&/联系|聯絡|邮箱|電子郵件|b站|bilibili|github|共创世界|洛谷|contact|e-?mail/u.test(q)){
        return exact(SITE_DATA.cards.about.map(c=>tx(c.title)).join(' / '),['about','guestbook'],basics);
      }
      if(about&&/作品|做了什么|写了什么|projects?/u.test(q)&&!topic){
        const flight=index.get('note/flight');
        if(flight)return exact(summary(flight,q,false),[flight,'arcade/Flight Simulator 2','about'],flight.title);
      }
      if((about&&(local||/站长|站長|关于我|關於我|网站|網站|主页|主頁|谁开发了你|你的主人|谁做的|网站作者/u.test(q))&&!/飞机|飞行|模拟器|机型|flight|plane/u.test(q))||/curious[- ]guoguo|作者是谁|谁是作者|who made you/u.test(q)){
        return checked(exact(basics+'\n“'+t('about_bio')+'”',['about','note/flight'],name,
          [...identityFacts,t('about_bio')]),name);
      }
      if(/你是谁|你是誰|小\s*g\s*是[谁誰]|你叫什么|你叫什麼|你能做什么|你会什么|你知道什么|你是.*助手|本地\s*ai|本機\s*ai|哪个模型|什么模型|什么大模型|下载.{0,6}模型|导入.{0,6}模型|qwen|聊天记录|对话会|聊天会|隐私|who are you|what can you do|local ai|ia locale|ローカル\s*ai|로컬\s*ai/u.test(q)){
        const model=/模型|本地\s*ai|本機\s*ai|qwen|记录|对话|聊天会|隐私|local ai|ia locale|ローカル\s*ai|로컬\s*ai/u.test(q);
        const facts=model?[say('ai'),Math.round(GuideModel.size/1e6)+' MB']:[say('hello').replace('{name}',name)+say('intro')];
        return exact(facts.join('\n'),['about','notes','tools'],name,facts);
      }
      // 先按真实条目名和网址查找。只让页面自身创建跳转按钮，不使用模型输出的地址。
      const names=named.filter(({title,address})=>contains(q,title)||address&&q.includes(address));
      if(names.length){
        const titles=names.filter(n=>contains(q,n.title));
        const choices=titles.length?titles:names.filter(n=>n.address.length===Math.max(...names.map(x=>x.address.length)));
        const children=choices.filter(n=>n.doc.parent);
        if(children.length){
          const precise=children.filter(n=>contains(q,normalize(n.doc.parent)));
          const hits=precise.length?precise:children;
          return selection(hits.map(n=>n.doc),q);
        }
        const rows=choices.filter(n=>!choices.some(o=>o.title.length>n.title.length&&o.title.includes(n.title)))
          .sort((a,b)=>q.indexOf(a.title)-q.indexOf(b.title)).map(n=>n.doc);
        const primary=rows[0];
        if(primary.card&&primary.children.length&&rows.length===1&&/哪些|几个|幾個|子项|子链接|子連結|列表|计算器|calculators?|links/u.test(q)){
          const kids=docs.filter(x=>x.parent===primary.title);
          if(kids.length){
            const res=selection(kids,q);
            res.headline=join([primary.title,String(kids.length)]);
            res.facts.unshift(join([res.headline,primary.children.join(' / ')]));
            res.direct=res.facts[0];
            res.refs=[primary,...kids];
            res.cursor.all=true;
            return res;
          }
        }
        return selection(rows,q);
      }
      if(need){
        const matches=docs.filter(d=>d.card&&d.section==='tools'&&need[2].test(d.title+' '+d.summary));
        const focused=matches.filter(d=>d.category===need[1]&&(!q.includes('psd')||/psd/iu.test(d.summary)));
        if(focused.length||matches.length)return selection(focused.length?focused:matches,q);
      }
      const simple=q.replace(/^(?:(?:帮我|幫我|请|請|推荐|推薦|搜索|查找|想|我|试试|找|玩|看|几个|几款|一款|一些|有没有|有哪些|这个网站|本站|这里|的|有|能|可以|还有|给|来)+|(?:find|suggest|recommend|show me)\s+(?:some\s+)?)/u,'').trim();
      const group=window.GuideContext?.groupFor(simple)||window.GuideContext?.groupFor(q.replace(/^(?:where (?:can|do) i (?:find|see)|i want to play (?:a|some)|介绍一下|打开|介紹一下)\s*/u,''));
      if(/游戏直达|遊戲直達|game shortcuts/u.test(q)){
        const list=docs.filter(d=>d.id.startsWith('game/'));
        if(list.length){
          const res=selection(list,q);
          res.headline=join([t('nav_arcade'),String(list.length)]);
          if(count)res.direct=res.headline;
          res.refs.push(index.get('arcade'));
          return res;
        }
      }
      if(group?.[1])return topicList(group[0],group[1],q);
      const cat=Object.entries(SITE_DATA.categories).flatMap(([k,ids])=>ids.map(id=>[k,id])).find(([,id])=>contains(q,normalize(category[id])));
      if(cat&&(topic||local||count||simple===normalize(category[cat[1]])))return topicList(...cat,q);
      if(count&&/站点|网站|網站|站點|收录|收錄|链接|連結|\bsites?\b/u.test(q)&&!topic){
        return checked(exact(total,SITE_SECTIONS),SITE_ENTRIES.length);
      }
      if(count&&topic)return topicList(topic,null,q);
      if(/(?:双人|两人|两个人|同屏|兩人|雙人|two.player|2.player)/u.test(q)){
        const shared=docs.filter(d=>d.section==='arcade'&&/双人|两人|两个人|同屏|兩人|雙人|two.player|two people|same keyboard/iu.test(d.summary));
        if(shared.length)return selection(shared,q);
      }
      if(/飞行模拟器|飞机游戏|飛行模擬器|飛機遊戲/u.test(q)&&!about&&topic!=='notes'&&!/哪.{0,4}(?:款|种|架)|机型/u.test(q)){
        const plane=docs.find(d=>d.card&&d.section==='arcade'&&/flight simulator/iu.test(d.title));
        if(plane)return selection([plane],q);
      }
      if(topic==='arcade'||topic==='tools'){
        // 先检索用户明确说出的用途，再考虑返回整个栏目。
        const detail=simple.replace(/这里|本站|网站|哪[几些]|有?[什甚][么麼]|[好可]玩|小?[游遊][戏戲]|工具|推荐|几个|帮我|一点|适合|能玩|[我的想有能吗呢啊呀]/gu,'').trim();
        if(detail.length>=2&&/[\p{Script=Han}]/u.test(detail)){
          const hits=rank(detail,topic,docs.filter(d=>d.section===topic));
          if(hits.length)return selection(hits,q);
        }
      }
      if(topic==='notes'&&/推荐|推薦|随机|随便|几篇|哪些|目录|列表|list|what|any|有哪些|所有/u.test(q)&&!/(?:关于|關於|有关|有關|讲|介紹|介绍|about)/u.test(q))return topicList('notes',null,q);
      if(group)return topicList(group[0],group[1],q);
      if(topic&&/哪(?:些|几)|推荐|推薦|有什么|有什麼|好玩|给我|看看|想玩|想看|想读|想讀|列出|全部|目录|有哪些|what|suggest|recommend|show me|list|any|quels|どんな|추천/u.test(q)&&
          !/(?:叫做?|名为|名為|包含|有没有|适合|可以|能帮|能做|支持|关于|用于|两人|双人|多人|named|called|\bfor\b|that can)/u.test(q))return topicList(topic,null,q);
      const specific=topic==='notes'||/怎么逗|换表情|小\s*g.{0,8}(?:轨道|表情)|飞机|飛機|机型|几点说早上好|问候语|搜索框|随便逛逛|flight simulator|c172|b738|a320/u.test(q);
      if(specific){
        const related=rank(q,'notes',notes);
        if(related.length)return selection(related,q);
      }
      if(!topic&&!local&&/^(?:你(?:能|会|知道|了解)?|请|给我|帮我|和我|能不能|一起)?(?:写|讲|算|聊|编|翻译|解释|取|起|生成|告诉我一个|假设)|我的(?:名字|代号|昵称)|my (?:name|nickname)/u.test(q))return plain;
      if(local&&!topic&&/知道|什么|什麼|怎么|怎样|介绍|介紹|做啥|功能|用处|用來|了解|有啥|干嘛|聊聊|哪里|哪裡|认识|tell me|about|what|purpose|does|どんな|뭐|sert/u.test(q)&&!/(?:找到|叫做?|名为|名為|有没有|在哪|是否|支持|联系|查找|搜索|关于|called|named|can i find)/u.test(q))return overview();
      if(local||topic||/查找|有没有|哪[些个款]|能不能|哪里|在哪|想用|想要|推荐|可以用|搜|找|能打开|画.{0,3}图|双人|两个人|两人|多人|想玩|how (?:do|can) i|where|find|recommend|suggest|which/u.test(q)||/^[\w.+-]{2,24}$/u.test(q)){
        const scope=docs.filter(d=>topic?(topic==='notes'?d.section==='articles':d.section===topic):d.section!=='pages');
        const found=rank(q.replace(site,''),topic,scope);
        if(found.length)return selection(found,q);
        if(local||topic)return missing();
      }
      if(local||/这是什么站|这是哪里|介绍.*网站|网站是干嘛的|你在哪个网站|what site is this|このサイト|이 사이트/u.test(q))return overview();
      return plain;
    }
    function lookup(text,previous){
      let answer=retrieve(text,previous);
      // 只用条目明确写出的能力筛选。没有说明的站点不推断它在本地处理文件。
      if(!answer.unknown&&onDevice.test(text)&&answer.refs.some(d=>d.card)){
        const local=answer.refs.filter(d=>d.card&&/本地|本機|无需上传|不用上传|locally|in.browser/iu.test(d.summary));
        if(!local.length)return missing();
        answer=selection(local,text);
      }
      // 需要结合目的给建议、改写或比较时，模型收到真实条目和当前问题。
      if(answer.direct&&answer.refs.some(d=>d.card)){
        answer.quote=answer.direct;
        // 单项推荐由模型选择，再用该条目自己的说明解释。比较、改写等仍可自由回答。
        answer.pick=answer.refs.every(d=>d.card)&&
          /推荐一(?:个|款)|推薦一(?:個|款)|帮我选|帮我挑|选哪|哪(?:一?个|款).{0,10}适合|recommend one|which one/iu.test(text)&&
          !/比较|对比|区别|比較|區別|compare|difference/iu.test(text);
      }
      if(answer.direct&&!answer.unknown&&/如何选|帮我选|用.{0,5}(?:句|字)|总结|概括|详细|说明原因|细说|適合|适合|比较|比較|对比|區別|区别|有什么不同|有什么差别|为什么|解釋|解释|选哪|讲了什么|讲什么|推荐一(?:个|款)|推薦一(?:個|款)|不想|帮我挑|怎么选|recommend one|in one sentence|why|which one|prefer|better|explain|compare|difference|résume|違い|理由|차이/iu.test(text)){
        answer.direct=null;
        answer.focused=true;
      }
      return answer;
    }
    return {lookup};
  }
  function chosenCard(match,output){
    const value=normalize(output);
    const hits=match.refs.filter(d=>d.card&&contains(value,normalize(d.title)));
    if(hits.length)return hits.length===1?hits[0]:null;
    const number=value.match(/^([123])\.?$/u)?.[1];
    return number?match.refs[Number(number)-1]:null;
  }
  // 如果小模型答非所问或另编了工具名，界面改为显示明确标注的原始条目。
  function supported(match,output){
    if(!match?.quote)return true;
    const value=normalize(output);
    const source=normalize([match.identity,...match.facts,match.quote].join(' '));
    if(/https?:\/\/|www\./u.test(value))return false;
    if(match.required){
      const required=normalize(match.required);
      if(!value.includes(required))return false;
      // 连同原名一起编造别称、给网站改名或错报数字时也要回退。
      for(const [,quoted] of output.matchAll(/[“「『《"«]([^”」』》"»\n]+)[”」』》"»]/gu)){
        if(!source.includes(normalize(quoted)))return false;
      }
      for(const [,alias] of value.matchAll(/(?:名为|名為|名叫|叫做|称为|网站叫|站名是|站长是|作者是|named |called )\s*([^\s,，。.!！]+)/gu)){
        if(!alias.startsWith(required))return false;
      }
      const numbers=text=>text.match(/\d+(?:\.\d+)*/gu)||[];
      const known=new Set(numbers(match.facts.join(' ')));
      if(numbers(value).some(n=>!known.has(n)))return false;
    }else if(!match.refs.some(d=>value.includes(normalize(d.title))))return false;
    if(currentLang.startsWith('zh')){
      return (value.match(/[a-z][a-z0-9_-]{2,}/gu)||[]).every(word=>source.includes(word));
    }
    return true;
  }
  return {create,say,supported,chosenCard};
})();
