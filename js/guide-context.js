// 站内向导只引用现有目录和按钮。追问会改变当前选择，不会自动访问网站或修改设置。
window.GuideContext = (() => {
  if(!window.Cabin)return;
  const labels={
    intro:['可以问我「怎么收藏网站」，或告诉我你想找什么。','可以問我「怎麼收藏網站」，或告訴我想找什麼。','Ask how to save a site or tell me what you’re looking for.','サイトの保存方法を聞いたり、探しているものを教えてね。','사이트 저장 방법을 묻거나 찾고 있는 걸 알려 주세요.','Demande comment ajouter un site aux favoris ou dis-moi ce que tu cherches.'],
    images:['找图片工具','找圖片工具','Find image tools','画像ツール','이미지 도구','Outils image'],
    game:['推荐小游戏','推薦小遊戲','Suggest games','ゲームを探す','게임 추천','Des jeux'],
    more:['换一批','換一批','More results','次の候補','다른 결과','Autres résultats'],
    first:['从头看','從頭看','First results','最初に戻る','처음부터','Retour au début'],
    describe:['它能做什么？','它能做什麼？','What does it do?','何ができる？','어떤 기능이야?','À quoi ça sert ?'],
    compare:['有什么区别？','有什麼區別？','Compare them','違いは？','차이가 뭐야?','Les comparer'],
    next:['下一个','下一個','Next one','次へ','다음','Suivant'],
    previous:['上一个','上一個','Previous one','前へ','이전','Précédent'],
    choose:['想看哪一个？可以说「第二个」。','想看哪一個？可以說「第二個」。','Which one? Try “the second”.','どれにする？「2番目」でも選べるよ。','어느 걸 볼까요? “두 번째”라고 해 보세요.','Lequel ? Tu peux dire « le deuxième ».'],
    outside:['这一组只有 {n} 项，请选其中一个。','這組只有 {n} 項，請選其中一個。','Choose from these {n} results.','この {n} 件から選んでね。','이 {n}개 중에서 선택해 주세요.','Choisis parmi ces {n} résultats.'],
    none:['先找个站点或让我推荐一篇文章吧。','先找個網站，或讓我推薦一篇文章吧。','Find a site or ask me for an article first.','先にサイトか記事を探してね。','먼저 사이트나 글을 찾아 보세요.','Commence par chercher un site ou un article.'],
    follow:['点下面的按钮确认。','點下方按鈕確認。','Use the button below to confirm.','下のボタンで確定してね。','아래 버튼으로 확인하세요.','Confirme avec le bouton ci-dessous.'],
    article:['这篇讲什么？','這篇講什麼？','What is it about?','どんな内容？','무슨 내용이야?','Ça parle de quoi ?'],
    results:['可以接着问「第二个呢？」','可以接著問「第二個呢？」','Try “What about the second?”','「2番目は？」と聞いてみて。','“두 번째는?”이라고 물어보세요.','Demande « Et le deuxième ? »']
  };
  const say=k=>Cabin.tr(labels[k]);
  const ranks=[
    /第一|第1(?!\d)|^一$|^1$|\b(first|1st|premier|première)\b|1番|一番|첫\s*번|첫째/u,
    /第二(?!十)|第2(?!\d)|^二$|^2$|\b(second|2nd|deuxième|deuxieme|seconde?)\b|2番|二番|두\s*번|둘째/u,
    /第三(?!十)|第3(?!\d)|^三$|^3$|\b(third|3rd|troisième|troisieme)\b|3番|三番|세\s*번|셋째/u,
    /第[四五六七八九十]|第\d+|^\d+$|\bfourth\b/u
  ];
  const groups=[
    ['tools','image',/^(?:图片|圖片|修图|修圖|绘图|繪圖|图像|圖像|设计|設計)(?:类|類|处理|處理|编辑|編輯|设计|設計)?(?:工具|网站|網站|软件|軟體)?$|^(?:photo|image|design) (?:editing )?tools?$|画像ツール|이미지 도구|outils? (?:d’|d')?image/u],
    ['tools','dev',/^(?:开发|開發|编程|程式|代码|代碼)(?:工具|网站|網站)?$|^(?:dev|coding|programming) tools?$/u],
    ['tools','file',/^(?:文件|檔案|文档)(?:转换|轉換|格式)(?:工具)?$|^file converters?$/u],
    ['tools','utility',/^(?:效率|实用|實用)(?:类|類)?工具$|^productivity tools?$/u],
    ['tools','text',/^(?:文本|文字|写作|寫作|翻译|翻譯)(?:处理|處理)?工具$|^text tools?$/u],
    ['tools','net',/^(?:网络|網絡|網路|测速|測速)工具$|^network tools?$/u],
    ['arcade','collection',/^(?:游戏合集|遊戲合集|游戏网站|遊戲網站|游戏集合|遊戲集合|game collections?)$/u],
    ['arcade','create',/^(?:创作|創作|创造|創造|创意|創意)(?:类|類)?(?:游戏|遊戲)?$|^creative games?$/u],
    ['arcade','puzzle',/^(?:益智|解谜|解謎)(?:类|類)?(?:小游戏|小遊戲|遊戲|游戏)?$|^puzzle games?$/u],
    ['arcade','board',/^(?:桌游|桌遊|棋牌)(?:类|類)?(?:游戏|遊戲)?$|^board games?$/u],
    ['arcade','sandbox',/^沙盒(?:游戏|遊戲)?$|^sandbox games?$/u],
    ['arcade','action',/^动作(?:游戏)?$|^動作(?:遊戲)?$|^action games?$/u],
    ['arcade','casual',/^休闲(?:游戏)?$|^休閒(?:遊戲)?$|^casual games?$/u],
    ['arcade',null,/^(?:玩|小游戏|小遊戲|遊戲|游戏|游乐场|遊樂場|games?|arcade|ゲームを探す|ゲーム|게임 추천|게임|des jeux|jeux)$/u],
    ['tools',null,/^(?:工具|工具站|百宝箱|百寶箱|tools|ツール|도구|outils)$/u],
    ['links',null,/^(?:友链|友鏈|友情链接|友情連結|friends|links|リンク|친구|amis)$/u]
  ];
  const simplify=s=>s.normalize('NFKC').trim().toLowerCase().replace(/[?？!！。.,，~～]+$/gu,'').trim();
  const same=(s,key)=>s===simplify(say(key));
  function followIntent(text){
    const s=simplify(text);
    if(s.length>45||/^(?:搜索|搜尋|搜|查找|找一下|search |find )/u.test(s))return;
    const number=ranks.findIndex(r=>r.test(s));
    const more=same(s,'more')||/^(?:再来几个|還有嗎|还有吗|还有呢|還有呢|还有别的吗|换一组|換一組|下一批|更多|再推荐几个|more|show more|others|ほかには|もっと|더 보기|encore)$/u.test(s);
    const again=same(s,'first');
    const next=same(s,'next')||/^(?:再来一个|再來一個|换一个|換一個|换个|下一篇|下一条|下一條|再来一篇|再來一篇|下一个呢|下一個呢|next|another|next article|次の|다음 거|un autre résultat)$/u.test(s);
    const prev=same(s,'previous')||/^(?:上一个呢|前一个|上一個呢|上一篇|上一篇呢|上一条|上一條|previous|previous one|previous article|前の|이전 거|le précédent)$/u.test(s);
    const compare=same(s,'compare')||/^(?:它们|它們|这几个|這幾個|这三个|这两个)?(?:有什么区别|有什麼區別|区别|比較|比較一下|比较一下|有啥区别|有什么不同|有什么差别|有什么不一样|对比一下)$|^compare|^what.s the difference/u.test(s);
    const info=same(s,'article')||same(s,'describe')||/^(?:(?:那|这个|這個|它|这篇|這篇|这篇文章|那篇|这个网站|这款|這款|刚才那个|剛才那個|刚才的|具体|具体点|详细|详细点|详细一点|详细介绍|介紹一下|介绍一下|打开|打開|选|選|看|就|要|用)){1,3}(?:呢|吧|是什么|是什麼|是干嘛的|能干嘛|是做什么的|有什么用|有什么功能|怎么用|讲的什么|讲什么|在说什么|主要讲什么|的内容|的功能|在哪里|怎么样|可以做什么|能做什么|能做什麼)?$|^(?:详细说说|展开说说|说说看|具体说说|详情|文章简介|讲的什么|讲什么|tell me more|what is it|open it|what does it do|what is it about|describe it|詳しく|どんな記事|자세히|en savoir plus|décris-le)$/iu.test(s);
    if(number<0&&!more&&!again&&!next&&!prev&&!compare&&!info)return;
    return {number,more,again,next,prev,compare,info};
  }
  function create({action,ask,leave,compact,read,prompt,settings,option}){
    let context=null;
    const reset=()=>{context=null};
    function chip(key){
      // 早先消息里的「换一批」「比较」始终指向那条消息展示的结果。
      const snapshot=context&&{...context};
      return action('follow-'+key,say(key),()=>{
        context=snapshot&&{...snapshot};
        ask(say(key));
      });
    }
    const label=hit=>hit.title+' · '+hit.section;
    const link=hit=>action('hit',label(hit),leave(hit.visit));
    const oneLine=s=>Array.from(s||'').length>144?Array.from(s).slice(0,143).join('')+'…':s;
    function present(index){
      const c=context;
      c.index=index;
      const hit=c.hits[index];
      const actionButton=hit.action?hit.action():link(hit);
      const summary=oneLine(hit.summary||hit.section);
      const choices=[hit.title+(summary?' · '+summary:''),actionButton];
      if(c.kind==='article')choices.push(prompt('next'),option('library'));
      else if(c.hits.length>1)choices.push(chip('previous'),chip('next'));
      return choices;
    }
    function showBatch(from,message){
      const c=context;
      c.offset=from;c.index=-1;
      const rows=c.hits.slice(from,from+3);
      const end=from+rows.length;
      const prefix=c.hits.length>3?(from+1)+'–'+end+' / '+c.hits.length+' · ':'';
      const response=[message||prefix+(rows.length>1?say('results'):rows[0].title+' · '+oneLine(rows[0].summary)),...rows.map(link)];
      if(rows.length>1)response.push(chip('compare'));
      if(c.hits.length>3)response.push(chip(end===c.hits.length?'first':'more'));
      return response;
    }
    function search(text){
      const query=compact(text);
      const term=query.replace(/^(?:(?:帮我|幫我|请|請)?(?:搜索|搜一下|搜尋|查找|找一下|找找|搜|找|打开|打開)|(?:search(?: for)?|find|chercher|recherche)\s+)\s*[:：]?\s*/u,'')
        .replace(/\s*(?:在哪里|在哪儿|在哪裡|在哪|怎么用|怎麼用|是什么|是什麼)$/u,'').trim();
      const simple=term.replace(/^(?:我想要?|我要|帮我|幫我|给我|給我|请|請)?(?:看看|推荐|推薦|玩|找|来|來|看)?(?:一些|几款|幾款|几个|幾個|一款|一个|一個)?/u,'')
        .replace(/^(?:show me|suggest|recommend|give me)\s+(?:some\s+)?/u,'');
      const group=groups.find(([, ,exp])=>exp.test(simple));
      const options=group?{section:group[0],category:group[1],limit:200}:{limit:60};
      const hits=Search.suggest(group?'':term,options);
      return results(hits);
    }
    function results(hits,message){
      if(!hits.length)return;
      context={kind:'results',hits};
      return showBatch(0,message);
    }
    function rememberArticle(note){
      const data=tx(note.text);
      context={kind:'article',offset:0,index:0,hits:[{
        id:'note/'+note.id,title:data.title,summary:data.paragraphs?.[0]||data.caption,action:()=>read(note)
      }]};
      return chip('article');
    }
    function rememberSetting(kind){
      const values=kind==='theme'?['auto','light','dark']:['tide','aurora','sunset'];
      context={kind:'settings',index:-1,offset:0,hits:values.map(v=>({
        title:t(kind+'_'+v),summary:say('follow'),
        action:()=>{
          const [group,status]=settings(kind);
          const selected=group.querySelector('[data-guide-action="'+v+'"]');
          group.replaceChildren(selected,status);
          return group;
        }
      }))};
    }
    function follow(text){
      const intent=followIntent(text);
      if(!intent)return;
      const {number,more,again,next,prev,compare}=intent;
      const c=context;
      if(!c)return [say('none'),chip('images'),prompt('article')];
      if(c.kind==='article'&&(next||more))return 'article';
      if(c.kind==='article'&&prev)return 'prior';
      const n=c.hits.length;
      const start=c.offset;
      if((more||again)&&c.kind==='results')return showBatch(again?0:start+3>=n?0:start+3);
      const batch=c.hits.slice(start,start+3);
      if(number>=0){
        if(number>=batch.length)return [say('outside').replace('{n}',batch.length),...batch.map(h=>h.action?h.action():link(h))];
        return present(start+number);
      }
      if(next||prev){
        const base=c.index>=0?c.index:start;
        const index=(base+(prev?-1:1)+n)%n;
        c.offset=Math.floor(index/3)*3;
        return present(index);
      }
      if(compare&&c.kind==='results'){
        return [batch.map(h=>h.title+' · '+oneLine(h.summary||h.section)).join('\n\n'),...batch.map(link)];
      }
      if(c.index>=0||batch.length===1)return present(c.index>=0?c.index:start);
      return [say('choose'),...batch.map(h=>h.action?h.action():link(h))];
    }
    function snapshot(){
      if(!context)return;
      return {ids:context.hits.map(h=>h.id).filter(Boolean),offset:context.offset,index:context.index};
    }
    return {reset,follow,search,results,rememberArticle,rememberSetting,snapshot};
  }
  return {create,say,followIntent,groupFor:q=>groups.find(([, ,exp])=>exp.test(simplify(q)))?.slice(0,2)};
})();
