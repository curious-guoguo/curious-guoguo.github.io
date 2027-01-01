// 站内检索与本地生成共用一个对话框。所有外部操作都须点击确定，聊天不会写入存储。
(() => {
  if (!window.Cabin) return;
  const { tr, button, icon, panel } = Cabin;
  const words = {
    title: ['问小 G','問小 G','Ask G','G に聞く','G에게 묻기','Parler à G'],
    detail: ['站内向导与本地 AI','站內導覽與本機 AI','Site guide & local AI','サイト案内とローカル AI','사이트 안내와 로컬 AI','Guide et IA locale'],
    welcome: ['嗨，搭子！今天想逛哪里？','嗨，夥伴！今天想逛哪裡？','Hey, space pal! Where to?','やあ！今日はどこに行く？','안녕, 우주 친구! 어디로 갈까?','Salut, copilote ! On va où ?'],
    tip: ['告诉我站名，或试试下面这几句。','告訴我網站名稱，或試試下面這幾句。','Give me a site name or try a suggestion.','サイト名を入力するか、下の質問を選んでね。','사이트 이름을 입력하거나 아래 질문을 골라 봐.','Donne-moi un nom de site ou essaie une suggestion.'],
    local: ['站内向导 · 问题只在本页处理，退出即清空','站內導覽 · 問題只在本頁處理，離開即清空','Local guide · Questions disappear when you leave','サイト内案内 · 質問は端末内だけで処理し、終了時に消去','로컬 안내 · 질문은 여기서만 처리하고 나가면 지워요','Guide local · Questions effacées en quittant le guide'],
    input: ['输入站名，或问问小 G…','輸入網站名稱，或問問小 G…','Enter a site or ask G…','サイト名や質問を入力…','사이트 이름이나 질문 입력…','Un site, une question…'],
    send: ['发送','送出','Send','送信','보내기','Envoyer'],
    article: ['推荐一篇文章','推薦一篇文章','Pick an article','おすすめの記事','글 추천해 줘','Un article au hasard'],
    next: ['换一篇','換一篇','Another one','別の記事','다른 글','Un autre'],
    resume: ['接着上次读','接著上次讀','Continue reading','続きを読む','이어 읽기','Reprendre ma lecture'],
    unfinished: ['上次读到这里。点标题就能接着看。','上次讀到這裡。點標題就能接著看。','Here’s where you left off. Tap to continue.','前に読んだのはこの記事。続きをどうぞ。','마지막으로 읽던 글이야. 눌러서 계속 읽어 봐.','Voici ta dernière lecture. Touche le titre pour continuer.'],
    empty: ['暂时没有读到一半的文章。我挑了一篇给你。','目前沒有讀到一半的文章。我挑了一篇給你。','No unfinished articles. Here’s one to try.','読みかけの記事はないよ。これを読んでみる？','읽다 만 글이 없어서 하나 골라 봤어.','Aucune lecture en cours. Essaie cet article.'],
    machine: ['看看老主页','看看舊首頁','See the old home page','昔のホームを見たい','예전 홈은 어땠어?','Voir l’ancien accueil'],
    history: ['从 1.0.0 开始，挑任意两个版本，拖动分界线就能对比。','從 1.0.0 開始，挑任意兩個版本，拖曳分隔線就能比較。','Pick any two versions since 1.0.0 and drag the divider to compare.','1.0.0 以降の好きな 2 つの版を選び、境界を動かして比較できるよ。','1.0.0부터 두 버전을 골라 경계선을 움직여 비교해 봐.','Choisis deux versions depuis la 1.0.0 et déplace le séparateur.'],
    glass: ['怎么调液态玻璃？','怎麼調液態玻璃？','Adjust Liquid Glass','ガラスの調整方法','유리 효과 조절','Régler le verre'],
    material: ['玻璃当前为「{mode}」。在「外观 → 玻璃细调」可以调色、模糊和折射。自动模式持续掉帧时会减轻特效，保留边缘高光。','玻璃目前為「{mode}」。可在「外觀 → 玻璃微調」調整色調、模糊與折射。自動模式持續掉幀時會減少特效，保留邊緣高光。','Glass is on {mode}. Adjust tint, blur and refraction in Glass details. Auto keeps edge highlights when it reduces effects.','現在は「{mode}」。色、ぼかし、屈折を調節できるよ。自動で負荷を下げても縁の光は残るよ。','현재 유리는 {mode} 모드야. 색과 흐림, 굴절을 조절해 봐. 자동 모드는 효과를 줄여도 가장자리 빛을 유지해.','Verre en mode {mode}. Règle la teinte, le flou et la réfraction. En mode auto, les reflets restent visibles même si les effets diminuent.'],
    opaque: ['当前浏览器或系统显示偏好限制了透明效果。你仍然可以换主题。','目前瀏覽器或系統顯示偏好限制了透明效果。仍可切換主題。','Your browser or display preferences limit transparency. You can still change themes.','ブラウザーや表示設定で透明度が制限されています。テーマは変更できます。','브라우저나 화면 설정에서 투명 효과를 제한하고 있어. 테마는 바꿀 수 있어.','Le navigateur ou les réglages limitent la transparence. Le thème reste modifiable.'],
    appearance: ['点一个选项就能切换，随时可以改回来。','點選即可切換，隨時可以改回來。','Pick an option. You can change it back any time.','選ぶと切り替わるよ。いつでも戻せるよ。','원하는 걸 눌러 봐. 언제든 되돌릴 수 있어.','Choisis une option. Tu peux toujours revenir en arrière.'],
    sites: ['这里收了 {n} 个站点。选个分类，或者直接告诉我站名。','這裡收錄了 {n} 個網站。可選分類，也可以告訴我站名。','There are {n} sites. Pick a section or give me a name.','サイトは {n} 件。分類を選ぶか名前を教えてね。','사이트가 {n}개야. 분류를 고르거나 이름을 알려 줘.','Il y a {n} sites. Choisis une catégorie ou donne-moi un nom.'],
    weather: ['天气壁纸可手动选择。想跟随当地天气，先搜索城市再选中它。','天氣桌布可手動選取。想跟隨當地天氣，先搜尋並選取城市。','Pick a sky. To follow live weather, search for a city and select it.','空を選べるよ。天気と連動するなら都市を検索して選んでね。','하늘을 골라 봐. 실제 날씨를 보려면 도시를 검색하고 선택해 줘.','Choisis un ciel ou recherche et sélectionne une ville pour suivre sa météo.'],
    offline: ['看到「离线内容已就绪」后，断网也能搜站点、读内置文章、问小 G。','看到「離線內容已就緒」後，離線也能搜尋、閱讀及詢問小 G。','Once offline content is ready, you can search, read built-in articles and ask G without a connection.','保存が終わればオフラインでも検索、記事の閲覧、G への質問ができるよ。','오프라인 준비가 끝나면 검색, 기본 글 읽기, G에게 질문하기가 가능해.','Une fois le contenu prêt, tu peux chercher, lire les articles intégrés et parler à G hors ligne.'],
    changed: ['好啦，已选「{value}」。','好啦，已選「{value}」。','Done! Selected {value}.','「{value}」にしたよ。','{value}(으)로 설정했어.','Tu as choisi « {value} ».'],
    bored: ['我有点无聊','我有點無聊','Surprise me','暇だな','심심해','Surprends-moi'],
    secret: ['交给你一个任务，连点我的机器人头像 5 下，看我会做什么！','交給你一個任務，連點我的機器人頭像 5 下，看我會做什麼！','Try tapping the robot on Home five times in a row!','ホームのロボットを 5 回続けてタップしてみて！','홈에서 로봇을 연달아 다섯 번 눌러 봐!','Touche le robot cinq fois de suite sur l’accueil !'],
    try: ['去试试','去試試','Try it','試す','해 보기','Essayer'],
    night: ['晚安，搭子！我替你看着星星。','晚安，夥伴！我替你看著星星。','Good night, pal! I’ll watch the stars.','おやすみ！星は見守っておくね。','잘 자! 별은 내가 지켜볼게.','Bonne nuit ! Je veille sur les étoiles.'],
    choose: ['要去这里吗？','要去這裡嗎？','Is this where you want to go?','ここに行ってみる？','여기로 가 볼까?','On y va ?'],
    found: ['我在站里找到了这些。','我在站內找到了這些。','Here’s what I found on this site.','サイト内で見つけたよ。','사이트에서 찾은 결과야.','Voici ce que j’ai trouvé sur le site.'],
    missing: ['我还没找到匹配的内容。换个短点的站名或关键词试试？','我還沒找到符合的內容。換個短一點的站名或關鍵字試試？','No match here yet. Try a shorter site name or keyword.','見つからなかったよ。短いサイト名やキーワードで試してね。','찾지 못했어. 짧은 사이트 이름이나 키워드로 다시 해 봐.','Aucun résultat. Essaie un nom ou un mot-clé plus court.'],
    bug: ['可以去 GitHub 公开反馈。只预填版本号，这里的对话不会带过去。','可前往 GitHub 公開回報。只預填版本號，不會帶入對話。','GitHub reports are public. Only the version is prefilled. This chat stays here.','GitHub の報告は公開されるよ。版番号だけを入力し、会話は送らないよ。','GitHub 신고는 공개돼. 버전만 미리 입력하고 대화는 보내지 않아.','Le signalement GitHub est public. Seule la version est préremplie. La discussion reste ici.'],
    post: ['草稿留在这个浏览器里。确认在 GitHub 发布后，来稿会公开显示。','草稿保留在此瀏覽器。確認在 GitHub 發布後，來稿會公開顯示。','Drafts stay in this browser. Posts are public after you submit on GitHub.','下書きはブラウザーに保存され、GitHub で投稿すると公開されるよ。','초안은 이 브라우저에 남고 GitHub에 제출하면 공개돼.','Les brouillons restent ici. Les articles sont publics après envoi sur GitHub.']
  };
  const say = key => tr(words[key]);
  const bubble = 'M7 19l-4 2 1-4a9 9 0 1 1 3 2ZM8 11.5h.1m3.9 0h.1m3.9 0h.1';
  const launch = button('', () => Cabin.show('guide'), 'guide-launch');
  const label = element('span');
  launch.id = 'askG';
  launch.setAttribute('aria-haspopup','dialog');
  launch.setAttribute('aria-controls',panel.id);
  launch.append(icon(bubble),label);
  function refresh() {
    label.textContent = say('title');
    launch.setAttribute('aria-label',say('title'));
    launch.dataset.hint = say('detail');
  }
  refresh();
  document.querySelector('.home .illustration').append(launch);

  const labels = {article:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
    resume:'M4 13a8 8 0 1 0 2-6l-3 3m0-5v5h5m4-3v5l3 2', machine:'M4 12a8 8 0 1 0 2-5l-3 3m0-5v5h5m4-3v5l3 2',
    glass:'M12 2Q4 11 5 15a7 7 0 0 0 14 0q1-4-7-13ZM8 14q0 3 3 4',
    bored:'M12 2l2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3Z'};
  const compact = text => text.normalize('NFKC').trim().toLowerCase().replace(/[?？!！。.,，~～]+$/gu,'').trim();
  const topics = [
    ['bottom',/底栏|底欄|底列|底部(?:的)?(?:导航|圖示|图标|菜单|菜单栏)|手机.{0,8}(?:横滑|横向拖|图标没有字|文字不见)|bottom (?:navigation|bar|tabs?)|tab bar|下部のバー|下のバー|하단 (?:탭|막대)|barre (?:du bas|inférieure)/],
    ['sidebar',/侧边栏|侧栏|側邊欄|側欄|快捷栏|导航栏|導航欄|切换页面|切換頁面|怎么换页|设置在哪|設定在哪|其他入口|\bsidebar\b|switch pages|サイドバー|사이드바|volet latéral/],
    ['sites',/(?:多少|几个|幾個).*(?:站点|站點|网站|網站)|(?:站点|站點|网站|網站).*(?:数量|數量|多少)|how many sites|サイト数|사이트 몇|combien de sites/],
    ['resume',/接着读|接著讀|读到哪|讀到哪|没读完|未读完|繼續看|繼續讀|继续(阅读|看|读)|续读|再開|続き|이어 읽|continue reading|resume reading|reprendre/],
    ['article',/推荐.*(篇|文|读)|推薦.*(篇|文|讀)|来一篇|看一篇|随机.*文章|換一篇|换一篇|想读|想看文章|おすすめの記事|글 추천|(?:pick|suggest|recommend|random).*article|another one|un article|autre article/],
    ['machine',/时光机|時光機|老主页|旧主页|以前的主页|以前的首頁|老版|旧版|舊版|版本对比|版本對比|time machine|old (site|home|version)|タイムマシン|昔の|타임머신|예전 홈|ancien accueil|machine à remonter/],
    ['glass',/玻璃|折射|帧率|幀率|掉帧|掉幀|模糊程度|glass|refraction|ガラス|유리|verre|réfraction/],
    ['sky',/天气|天氣|下雪|下雨|星空|weather|天気|날씨|météo/],
    ['paper',/壁纸|桌布|壁紙|極光|极光|晚霞|潮汐|wallpaper|aurora|sunset|배경|fond d.écran/],
    ['theme',/主题|主題|外观|外觀|深色|黑夜|浅色|淺色|跟随系统|跟隨系統|夜间模式|夜間模式|主题色|暗色|\b(?:theme|dark|light mode|appearance)\b|テーマ|ダーク|ライトモード|테마|다크 모드|thème|mode sombre/],
    ['motion',/动效|動效|环境动画|環境動畫|视差|視差|动画|動畫|倾斜|parallax|ambient motion|視差|시차|parallaxe/],
    ['controls',/玻璃细调|玻璃微調|控制中心|control cent(?:er|re)|コントロールセンター|제어 센터|centre de contrôle/],
    ['space',/离线|離線|安装|安裝|添加到桌面|offline|install|\bpwa\b|オフライン|インストール|오프라인|설치|hors ligne/],
    ['library',/读了多少|读过几篇|閱讀進度|阅读中心|閱讀中心|阅读进度|閲覧履歴|稍后读|稍後讀|读了几篇|收藏的文章|reading room|bookmarks|読書室|독서실|espace lecture/],
    ['favorites',/收藏夹|收藏夾|收藏站点|收藏網站|我的置顶|我的釘選|favou?rites|お気に入り|즐겨찾기|favoris/],
    ['layout',/首页布局|首頁佈局|自定义首页|自訂首頁|编辑首页|調整首頁|customi[sz]e home|home layout|ホームを編集|홈 편집|personnaliser l.accueil/],
    ['badges',/成就|勋章|徽章|badge|achievement|実績|업적/],
    ['roadmap',/路线图|路線圖|提建议|提建議|开发计划|roadmap|road map|suggestion|ロードマップ|로드맵|feuille de route/],
    ['bug',/\bbugs?\b|故障|报错|反馈|回報問題|问题反馈|不具合|バグ|버그|signaler|bogue/],
    ['post',/来稿|來稿|投稿|新建文章|写文章|寫文章|写作|草稿|读者|讀者|reader posts|write|submit|draft|기고|투고|écrire|contributions/],
    ['guestbook',/留言|访客簿|訪客簿|guestbook|guest book|message board|ゲストブック|방명록|livre d.or/],
    ['news',/更新|新功能|新消息|新版本|update|what.s new|changelog|最新|업데이트|새 소식|nouveautés|mise à jour/],
    ['notes',/神秘文章|全部文章|文章目录|文章目錄|^文章$|^articles?$|^notes$|記事一覧|모든 글|les articles/],
    ['bored',/无聊|無聊|彩蛋|没事干|陪我玩|bored|surprise me|暇だ|심심|surprends/],
    ['night',/晚安|我睡了|good night|おやすみ|잘 자|bonne nuit/],
    ['hello',/^(?:嗨|你好|您好|早安|早上好|小\s*g|hi|hello|hey|bonjour|salut|안녕|こんにちは|在吗|在嗎|帮助|幫助|help)(?:呀|啊|哦|你|小\s*g| g)?$|你是谁|你是誰|你会什么|你會什麼|你能做|what can you do|who are you/]
  ];
  function intent(text) {
    const query = compact(text);
    const prompt = ['article','resume','machine','glass','bored','next'].find(key => compact(say(key)) === query);
    if (prompt) return prompt === 'next' ? 'article' : prompt;
    if (/^(?:帮我|幫我|请|請)?(?:搜索|搜一下|搜尋|查找|找一下|找找|搜|找)|^(?:search(?: for)?|find|chercher|recherche)\s+/u.test(query)) return 'search';
    return topics.find(([,expression]) => expression.test(query))?.[0] || 'search';
  }
  let showLocal=null;
  function build(box) {
    const log = element('div','guide-log');
    log.setAttribute('role','log');
    log.setAttribute('aria-label',say('title'));
    log.tabIndex = 0;
    const form = element('form','guide-form');
    const field = element('input');
    field.id = 'guideInput';
    field.type = 'text';
    field.maxLength = 160;
    field.enterKeyHint = 'send';
    field.autocomplete = 'off';
    field.spellcheck = false;
    field.placeholder = say('input');
    field.setAttribute('aria-label',say('input'));
    const send = element('button','guide-send');
    send.type = 'submit';
    send.disabled = true;
    send.setAttribute('aria-label',say('send'));
    send.append(icon('M12 20V4m-7 7 7-7 7 7'));
    field.addEventListener('input',()=>{send.disabled=!field.value.trim()});
    const hint = element('p','cabin-hint guide-hint',say('local'));
    form.append(field,send);
    box.append(log,form,hint);
    const leave = fn => () => { panel.close(); fn(); };
    const action = (name,label,fn) => {
      const el = button(label,fn,'guide-choice');
      el.dataset.guideAction = name;
      return el;
    };
    const option = id => {
      const title = Cabin.titleOf(id);
      return title && action(id,title,()=>Cabin.show(id));
    };
    const search = () => action('search', t('search').input, leave(()=>Search.open()));
    const notes = SITE_DATA.notes;
    const read = note => action('article',tx(note.text).title,leave(()=>Journal.openNote(notes.indexOf(note))));
    const suggested = new Set();
    const articles=[];
    let last;
    function pick() {
      if (suggested.size === notes.length) suggested.clear();
      const rest = notes.filter(n=>!suggested.has(n.id) && (notes.length<2 || n.id!==last));
      const fresh = rest.filter(n=>!window.Library?.started(n.id));
      const choices = fresh.length ? fresh : rest;
      const note = choices[Math.floor(Math.random()*choices.length)];
      last = note.id; suggested.add(last);
      return note;
    }
    function askGuide(text){
      chat?.showGuide();
      ask(text);
    }
    const prompt = key => {
      const el = action('prompt-'+key,say(key),()=>askGuide(say(key)));
      if (labels[key]) el.prepend(icon(labels[key]));
      return el;
    };
    function suggestions() {
      const quick=(key,path)=>{
        const name=GuideContext.say(key);
        const el=action('prompt-'+key,name,()=>askGuide(name));
        el.prepend(icon(path));return el;
      };
      const preferences=action('settings',t('settings_label'),leave(()=>openPane('settings')));
      preferences.prepend(icon('M4 7h5m4 0h7M4 17h9m4 0h3M13 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0'));
      return [preferences,prompt('article'),...(window.GuideContext?[quick('images','M4 4h16v16H4zM4 15l5-5 6 6 3-3 2 2M15 8h.1'),quick('game',labels.bored)]:[]),
        prompt(window.Library?.recent()?'resume':'machine'),prompt('glass')];
    }
    function settings(kind) {
      const theme = kind === 'theme';
      const options = theme ? ['auto','light','dark'] : ['tide','aurora','sunset'];
      const selected = () => theme ? themePreference : document.documentElement.dataset.wallpaper || 'tide';
      const group = element('div','guide-options');
      group.dataset.kind = kind;
      const result = element('p','guide-status');
      result.setAttribute('role','status');
      const sync = () => {
        const matches = log.querySelectorAll('.guide-options[data-kind="'+kind+'"]');
        for (const row of group.isConnected ? matches : [group]) {
          for (const el of row.querySelectorAll('button')) el.setAttribute('aria-pressed',String(el.dataset.guideAction===selected()));
        }
      };
      for (const value of options) {
        const name = t(kind+'_'+value);
        const el = action(value,name,()=>{
          if (theme) applyTheme(value);
          else document.querySelector('#settingsMenu button[data-paper="'+value+'"]')?.click();
          sync();
          result.textContent = say('changed').replace('{value}',name);
        });
        group.append(el);
      }
      sync();
      return [group,result];
    }

    let chat,knowledge;
    const context=window.GuideContext?.create({action,ask:askGuide,leave,compact,read,prompt,settings,option});
    // 未加载模型时也使用同一份站内资料。打开入口、切换模式等动作都只由读者点击触发。
    function fromSite(match){
      if(context&&match.cursor&&!match.cursor.all){
        const hits=knowledge.entries(match.cursor).map(d=>({...d,section:d.label}));
        if(hits.length)return context.results(hits,match.direct);
      }
      const buttons=match.refs.map(({id,title,visit})=>{
        if(id==='model'&&chat)return action('local-ai',title,chat.showAI);
        const key={'other-actions':'other',releases:'news'}[id]||id.replace(/^cabin\//u,'');
        const stay=id.startsWith('cabin')||id==='guide';
        return action(key,title,stay?visit:leave(visit));
      });
      return [match.direct,...buttons];
    }
    function answer(question) {
      const follow=context?.follow(question);
      if(Array.isArray(follow))return follow;
      if(chat && /^(?:本地\s*ai|本机模型|本機\s*ai|离线\s*ai|local ai|qwen|ローカル\s*ai|로컬\s*ai|ia locale)$/iu.test(compact(question))){
        return [say('choose'),action('local-ai',GuideChat.aiTitle(),chat.showAI)];
      }
      context?.reset();
      const key = follow?'article':intent(question);
      // 首页给出的六语示例是明确的操作请求，避免把随机推荐误当成同名文章或游戏。
      const example = compact(question);
      if (!follow && context && ['images','game'].some(id=>compact(GuideContext.say(id))===example)) {
        const batch=context.search(question);
        if (batch) return batch;
      }
      const recommend = key==='article' && example===compact(say('article'));
      if(!follow&&!recommend&&window.SiteKnowledge){
        knowledge??=SiteKnowledge.create();
        const match=knowledge.lookup(question,null,false);
        const ref=match.refs[0];
        const preferGuide=['theme','paper','glass','post','bug','resume','bored','article','night'].includes(key);
        const directory=match.menu;
        const specific=match.refs.length===1&&ref.id.startsWith('note/');
        const shortcut=['reminder','remember','model'].includes(ref?.id);
        if(match.direct&&!match.unknown&&(!preferGuide||directory||specific||shortcut))return fromSite(match);
      }else if(!follow&&!recommend){
        const location=Cabin.sectionAnswer(question);
        if(location)return [location.text];
      }
      switch (key) {
        case 'bottom': return [t('bottom_help')];
        case 'sidebar': return [t('sidebar_help'),
          action('settings',t('settings_label'),leave(()=>openPane('settings'))),
          action('appearance',t('settings_theme'),leave(()=>openPane('appearance'))),
          action('other',t('nav_other'),leave(()=>openPane('other')))];
        case 'hello': return [say('welcome'), ...suggestions(),prompt('bored')];
        case 'night': return [say('night')];
        case 'bored':
          return [say('secret'),action('try',say('try'),leave(()=>{
            go(0);
            const robot = document.getElementById('littleG');
            robot.focus({preventScroll:true});
            robot.scrollIntoView({block:'nearest'});
          })),option('badges'),prompt('article')];
        case 'article':
        case 'resume': {
          const resume = key === 'resume' && notes.find(n=>n.id===window.Library?.recent());
          if(follow==='prior'&&articles.length>1)articles.pop();
          const note = follow==='prior'&&articles.length?articles.at(-1):resume||pick();
          if(articles.at(-1)!==note)articles.push(note);
          if(articles.length>8)articles.shift();
          last=note.id;
          suggested.add(note.id);
          return [resume ? say('unfinished') : key==='resume' ? say('empty') : tx(note.text).caption,
            read(note),context?.rememberArticle(note),prompt('next'),option('library')];
        }
        case 'sites': return [say('sites').replace('{n}',SITE_ENTRIES.length),...SITE_SECTIONS.map(id=>
          action(id,t('nav_'+id)+' · '+SITE_DATA.cards[id].length,leave(()=>go(SLIDE_KEYS.indexOf(id)))))];
        case 'notes': return [say('choose'),action('notes',t('journal_title'),leave(Journal.openDirectory)),option('library')];
        case 'machine': return [say('history'),option('machine')];
        case 'news': {
          const current = SITE_DATA.releases?.[0];
          return [current ? current.version+' · '+tx(current.text).title : SITE_DATA.version,
            current && action('news',tx(SITE_DATA.releaseLabels),leave(()=>ReleaseNotes.open())),option('roadmap')];
        }
        case 'guestbook': return [say('choose'),action('guestbook',t('nav_guestbook'),leave(()=>go(SLIDE_KEYS.indexOf('guestbook'))))];
        case 'post': return [say('post'),action('letters',t('letters').title,leave(()=>Journal.openMail('letters'))),
          action('write',t('letters').write,leave(()=>Journal.openMail('write')))];
        case 'bug': {
          const report = externalLink('guide-choice',document.querySelector('#settingsMenu .bug-report').href);
          report.rel='noopener noreferrer';
          report.textContent=t('bug_report')+' ↗';
          return [say('bug'),report];
        }
        case 'glass': {
          const level = document.documentElement.dataset.glass;
          return [level ? say('material').replace('{mode}',t('glass_'+level)) : say('opaque'),option('controls')];
        }
        case 'theme':
        case 'paper':
          context?.rememberSetting(key);
          return [say('appearance'),...settings(key),option('controls')];
        case 'library':
        case 'layout':
        case 'favorites':
        case 'roadmap':
        case 'motion':
        case 'controls':
        case 'badges':
          return [Cabin.detailOf(key) || say('choose'),option(key)];
        case 'sky': return [say('weather'),option(key)];
        case 'space': return [say('offline'),option(key)];
      }
      const batch=context?.search(question);
      if(batch)return batch;
      const term = compact(question)
        .replace(/^(?:(?:帮我|幫我|请|請)?(?:搜索|搜一下|搜尋|查找|找一下|找找|搜|找|打开|打開)|(?:search(?: for)?|find|chercher|recherche)\s+)\s*[:：]?\s*/u,'')
        .replace(/\s*(?:在哪里|在哪儿|在哪裡|在哪|怎么用|怎麼用|是什么|是什麼)$/u,'').trim();
      const hits = Search.suggest(term);
      return hits.length ? [say('found'),...hits.map(h=>action('hit',h.title+' · '+h.section,leave(h.visit)))]
        : [say('missing'),search(),prompt('article'),chat&&action('local-ai',GuideChat.aiTitle(),chat.showAI)];
    }
    const greeting = element('div','guide-greeting');
    const avatar = element('span','island-avatar');
    avatar.setAttribute('aria-hidden','true');
    const caption = element('div');
    caption.append(element('strong','',say('welcome')),element('p','',window.GuideContext?.say('intro')||say('tip')));
    greeting.append(avatar,caption);
    const starters = element('div','guide-starters');
    starters.append(...suggestions());
    log.append(greeting,starters);
    function addTurn(question,message,actions){
      const turn = element('div','guide-turn');
      const user = element('p','guide-question',question);
      user.dir='auto';
      const reply = element('div','guide-reply');
      const choices = actions.filter(Boolean);
      if (!choices.length && actions.length) choices.push(search());
      const content=element('p','',message);
      content.dir='auto';
      reply.append(content,...choices);
      turn.append(user,reply);
      log.append(turn);
      Motion.reveal(user,1);
      Motion.reveal(reply,0,55);
      // 长对话只保留最近八次提问，离开面板时会销毁整个记录。
      if (log.childElementCount > 10) log.children[2].remove();
      log.scrollTop = log.scrollHeight;
      if (turn.offsetHeight > log.clientHeight) reply.scrollIntoView({block:'start'});
      if (document.activeElement !== field && document.documentElement.dataset.input === 'keyboard') {
        (reply.querySelector('button,a')||field).focus({preventScroll:true});
      }
      return {turn,content};
    }
    function ask(text) {
      if(chat?.submit(text))return;
      const question = text.trim().slice(0,160);
      if (!question) return;
      const [message,...actions] = answer(question);
      addTurn(question,message,actions);chat?.sync();
    }
    chat=window.GuideChat?.attach({box,log,greeting,starters,form,field,send,hint,ask,addTurn,
      fromGuide:()=>context?.snapshot(),
      reset:()=>{suggested.clear();articles.length=0;last=null;context?.reset()},
      defaultHint:say('local'),sendName:say('send'),inputName:say('input')});
    showLocal=chat?.showAI;
    form.addEventListener('submit',e=>{
      e.preventDefault();
      if(e.isComposing||field.matches(':disabled'))return;
      const text = field.value;
      field.value='';
      send.disabled=true;
      ask(text);
    });
    const focus = requestAnimationFrame(()=>{
      if(field.isConnected&&!form.hidden && (matchMedia('(pointer:fine)').matches || document.documentElement.dataset.input==='keyboard')) field.focus({preventScroll:true});
    });
    return () => {
      cancelAnimationFrame(focus);
      showLocal=null;chat?.shutdown();
      field.value='';
      log.replaceChildren();
    };
  }
  if(window.GuideModel&&window.GuideChat)window.GuideAccess={
    aiTitle:GuideChat.aiTitle,tip:say,openAI(from){Cabin.show('guide',from);showLocal?.()}
  };
  Cabin.add('guide',{title:()=>say('title'),detail:()=>say('detail'),icon:bubble,color:'#5a55df',
    aliases:['问小 G','小 G 智能助手','小G','助手','向导','問小 G','ask g','guide','assistant'],refresh,build});
})();
