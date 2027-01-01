// 只记录站内文章的编号和进度。读者来稿、草稿和搜索词不进入阅读中心。
if (window.Cabin) window.Library = (() => {
  const { tr, button, toggle, icon } = Cabin;
  const notes = SITE_DATA.notes;
  const ids = notes.map(note=>note.id);
  const key = 'site_reading_v1';
  const words = {
    title: ['阅读中心','閱讀中心','Reading room','読書室','독서실','Espace lecture'],
    all: ['全部','全部','All','すべて','전체','Tout'],
    later: ['稍后读','稍後讀','Saved','あとで','저장','À lire'],
    done: ['已读','已讀','Read','既読','읽음','Lus'],
    fresh: ['未读','未讀','Unread','未読','안 읽음','À découvrir'],
    reading: ['在读','閱讀中','Reading','途中','읽는 중','En cours'],
    resume: ['继续阅读','繼續閱讀','Continue','続きから','이어 읽기','Reprendre'],
    pinned: ['已收藏','已收藏','Saved','保存済み','저장됨','Enregistré'],
    finish: ['读完了','讀完了','Mark as read','既読にする','다 읽음','Marquer comme lu'],
    reset: ['清除进度','清除進度','Clear progress','進捗を消去','진도 지우기','Effacer la progression'],
    confirm: ['确认清除进度？收藏会保留。','確定清除進度？收藏會保留。','Clear progress? Saved articles will stay.','進捗を消しますか？保存した記事は残ります。','진도를 지울까요? 저장한 글은 유지돼요.','Effacer la progression ? Les favoris seront conservés.'],
    yes: ['清除','清除','Clear','消去','지우기','Effacer'],
    no: ['取消','取消','Cancel','キャンセル','취소','Annuler'],
    remember: ['记住阅读位置','記住閱讀位置','Remember my place','読んだ位置を記憶','읽은 위치 기억','Mémoriser ma position'],
    help: ['下次打开首页时，给最近没读完的一篇留个位置。收藏和进度只存在这个浏览器。','下次開啟首頁時，保留一篇最近沒讀完的文章。收藏和進度只存在這個瀏覽器。','Your last unfinished article gets a spot on Home next visit. Reading data stays in this browser.','次回はホームに読みかけの記事がひとつ並びます。記録はこのブラウザだけに保存します。','다음 방문 때 마지막으로 읽던 글을 홈에 남겨 둬요. 기록은 이 브라우저에만 저장돼요.','À votre retour, l’accueil garde une place pour votre dernière lecture. Les données restent dans ce navigateur.'],
    empty: ['这里暂时没有文章。','這裡暫時沒有文章。','No articles here yet.','該当する記事はありません。','아직 글이 없어요.','Aucun article ici pour le moment.'],
    blocked: ['浏览器未允许保存，记录仅在当前页面有效。','瀏覽器不允許儲存，紀錄僅在本頁有效。','Storage is unavailable. Changes last only on this page.','保存できないため、このページ内だけで記録します。','저장할 수 없어 이 페이지에서만 유지돼요.','Stockage indisponible. La progression reste sur cette page.']
  };
  const word = k => tr(words[k]);
  const reader = document.querySelector('.reader');
  const body = reader.querySelector('.reader-body');
  const controls = element('div','reading-actions');
  const later = button('',() => { if (current) { pin(current); syncActions(); } });
  const done = button('',() => {
    if (!current) return;
    clearTimeout(dwell);
    const r = records[current];
    r.percent = r.percent === 100 ? 0 : 100;
    r.at = Date.now();
    persist();
    syncActions();
  });
  controls.append(later,done);
  document.getElementById('noteTitle').after(controls);
  const records = Object.create(null);
  let remember = safeGet('site_reading_auto') !== 'off';
  let persistent = true, current, dwell, pending, scrollJob, lastPosition = 0;
  function restore() {
    let stored;
    try { stored = JSON.parse(localStorage.getItem(key) || '{}'); }
    catch { persistent = false; }
    for (const id of ids) {
      const item = stored?.[id];
      records[id] = {
        saved: item?.saved === true,
        percent: Number.isFinite(item?.percent) ? Math.max(0,Math.min(100,Math.round(item.percent))) : 0,
        at: Number.isFinite(item?.at) ? item.at : 0
      };
    }
  }
  restore();
  function persist() {
    try { localStorage.setItem(key,JSON.stringify(records)); persistent = true; }
    catch { persistent = false; }
    decorate();
    document.dispatchEvent(new Event('readingchange'));
  }
  function pin(id) {
    records[id].saved = !records[id].saved;
    persist();
  }
  const countRead = () => ids.filter(id => records[id].percent === 100).length;
  const started = id => Boolean(remember && records[id]?.percent);
  const recent = () => remember && ids.filter(id=>started(id)&&records[id].percent<100)
    .sort((a,b)=>records[b].at-records[a].at)[0];
  function status(r) {
    return r.percent === 100 ? word('done') : r.percent ? word('reading')+' '+r.percent+'%' : word('fresh');
  }
  function decorate() {
    for(const node of document.querySelectorAll('.note-link[data-id], .directory-entry[data-id]')) {
      const r = records[node.dataset.id];
      if (!r) continue;
      node.setAttribute('aria-description',status(r)+(r.saved?' · '+word('pinned'):''));
      const marker = r.percent === 100 ? '✓' : r.percent ? r.percent+'%' : r.saved ? '★' : '';
      if (marker) node.dataset.mark = marker;
      else delete node.dataset.mark;
    }
  }
  function syncActions() {
    const r = records[current];
    if (!r) return;
    later.textContent = (r.saved ? '★ ' : '☆ ') + word(r.saved ? 'pinned' : 'later');
    later.setAttribute('aria-pressed',String(r.saved));
    done.textContent = (r.percent === 100 ? '✓ ':'') + word(r.percent === 100 ? 'done' : 'finish');
    done.setAttribute('aria-pressed',String(r.percent === 100));
  }
  function commit() {
    clearTimeout(scrollJob);
    if (!pending || !current || !remember) return;
    const r = records[current];
    if (r.percent!==100) {
      r.percent = pending;
      r.at = Date.now();
      persist(); syncActions();
    }
    pending = 0;
  }
  function end() {
    clearTimeout(dwell);
    commit();
    pending = 0;
    current = null;
  }
  function start(id) {
    end();
    current = id;
    syncActions();
    const percent = records[id].percent;
    if (remember && percent > 1 && percent < 100) body.scrollTop = Math.round((body.scrollHeight - body.clientHeight)*percent/100);
    lastPosition = body.scrollTop;
    // 匆匆点开又关掉不计入。无需滚动的短文可手动标记读完。
    dwell = setTimeout(()=>{
      if (!remember || !reader.open || document.hidden || current!==id || records[id].percent===100) return;
      pending = records[id].percent || 1;
      commit();
    },2500);
  }
  body.addEventListener('scroll', () => {
    if (!current || !reader.open || body.hidden || !remember || lastPosition===body.scrollTop || records[current].percent===100) return;
    lastPosition = body.scrollTop;
    const range = body.scrollHeight-body.clientHeight;
    if (range<=2) return;
    pending = lastPosition >= range-2 ? 100 : Math.min(99,Math.max(1,Math.round(100*lastPosition/range)));
    clearTimeout(scrollJob);
    scrollJob = setTimeout(commit,180);
  },{passive:true});
  reader.addEventListener('close',()=>{if(!reader.open)end()});
  window.addEventListener('pagehide',commit);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)commit()});
  window.addEventListener('storage',e=>{
    if(e.key===key) {restore();decorate();syncActions()}
    if(e.key==='site_reading_auto')setRemember(e.newValue!=='off');
  });

  // 阅读中心、设置和全部板块共用同一个阅读偏好。
  function setRemember(value) {
    remember = value;
    for (const row of document.querySelectorAll('[data-reading-auto]')) {
      row.setAttribute('aria-checked',String(remember));
    }
    Journal.resetPicks();
  }
  function rememberSwitch() {
    const row = toggle(word('remember'),remember,value=>{
      setRemember(value);
      safeSet('site_reading_auto',value?'on':'off');
    });
    row.dataset.readingAuto = '';
    return row;
  }

  function build(box) {
    let filter = 'all';
    const summary = element('div','shelf-summary');
    const filters = element('div','shelf-filters');
    const list = element('div','shelf-list');
    const info = element('p','cabin-hint');
    const erase = element('div','shelf-erase');
    function render() {
      const n = countRead();
      const ring = element('strong','shelf-ring', Math.round(n*100/ids.length)+'%');
      ring.style.setProperty('--read', 100*n/ids.length+'%');
      const sub = element('div');
      const last = recent();
      sub.append(element('strong','',last ? word('resume') : word('done')+' '+n+' / '+ids.length));
      if (last) {
        const jump = button(tx(notes[ids.indexOf(last)].text).title+' ›',()=>{Cabin.panel.close();Journal.openNote(ids.indexOf(last))},'shelf-jump');
        sub.append(jump);
      }
      summary.replaceChildren(ring,sub);
      for(const b of filters.children) b.setAttribute('aria-pressed',String(b.dataset.filter===filter));
      const rows = ids.filter(id => {
        const r=records[id];
        return filter==='all'||filter==='reading'&&r.percent&&r.percent<100||filter==='later'&&r.saved||filter==='done'&&r.percent===100;
      }).sort((a,b)=>Number(b===last)-Number(a===last));
      list.replaceChildren();
      for(const id of rows) {
        const i=ids.indexOf(id),r=records[id],label=tx(notes[i].text).title;
        const row=element('div','shelf-row');
        row.dataset.id=id;
        const action=button('',()=>{Cabin.panel.close();Journal.openNote(i)},'shelf-open');
        const text=element('span');
        text.append(element('strong','',label),element('small','',status(r)));
        action.append(element('span','thumb thumb-'+id),text);
        const star=button('',()=>{
          pin(id); render();
          const selected=list.querySelector('[data-id="'+id+'"] .shelf-star');
          (selected||filters.querySelector('[aria-pressed=true]')).focus({preventScroll:true});
          if (selected) Motion.pop(selected.querySelector('svg'),15);
          else Motion.reveal(list);
        },'cabin-round dialog-round shelf-star');
        star.setAttribute('aria-pressed',String(r.saved));
        star.setAttribute('aria-label',word('later')+' · '+label);
        star.append(icon('M12 3l2.8 5.7L21 10l-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 10l6.2-1.3z'));
        row.append(action,star);
        list.append(row);
      }
      if(!rows.length)list.append(element('p','shelf-empty',word('empty')));
      info.textContent=word(persistent?'help':'blocked');
    }
    for (const type of ['all','reading','later','done']) {
      const b=button(word(type),()=>{
        if (filter===type) return;
        filter=type; render(); Motion.reveal(list);
      },'shelf-filter');
      b.dataset.filter=type;
      filters.append(b);
    }
    const autosave = rememberSwitch();
    const reset=button(word('reset'),()=>{
      const cancel=button(word('no'),()=>{erase.replaceChildren(reset);reset.focus()});
      const ok=button(word('yes'),()=>{
        for(const r of Object.values(records)){r.percent=0;r.at=0}
        persist(); Journal.resetPicks();render();erase.replaceChildren(reset);reset.focus();
      });
      erase.replaceChildren(element('span','cabin-hint',word('confirm')),cancel,ok);
      cancel.focus();
    });
    erase.append(reset);
    box.append(summary,Cabin.readingLinks(),filters,list,autosave,info,erase);
    render();
  }
  Cabin.add('library',{title:()=>word('title'),detail:()=>word('done')+' '+countRead()+' / '+ids.length,
    icon:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',color:'#1767ee',build,
    aliases:['稍后读','收藏文章','阅读进度','继续阅读','閱讀中心','reading','bookmarks']});
  return {start, end, started, decorate, recent, countRead, rememberSwitch};
})();

// 路线图逐项核对发布记录，保留改期的计划。访客主动点击才会前往 GitHub。
if (window.Cabin) (() => {
  const {tr} = Cabin;
  const title=()=>tr(['开发路线图','開發路線圖','Roadmap','開発ロードマップ','개발 로드맵','Feuille de route']);
  const idea=()=>tr(['提个建议','提出建議','Suggest a feature','機能を提案','기능 제안','Proposer une idée']);
  const vote=()=>tr(['为建议投票','為建議投票','Vote on ideas','提案に投票','제안에 투표','Voter']);
  const versions = [
    ['5.14.0','灵动岛与回访提醒','動態島與回訪提醒','Dynamic Island & updates','ダイナミックアイランドと再訪通知','다이내믹 아일랜드와 새 소식','Îlot dynamique et nouveautés'],
    ['5.15.0','阅读中心与路线图','閱讀中心與路線圖','Reading room & roadmap','読書室とロードマップ','독서실과 로드맵','Lecture et feuille de route'],
    ['5.16.0','小站时光机','小站時光機','Time machine','タイムマシン','타임머신','Machine à remonter le temps'],
    ['5.17.0','成就系统与天气壁纸','成就系統與天氣桌布','Achievements & weather','実績と天気の壁紙','업적과 날씨 배경','Badges et météo'],
    ['5.18.0','控制中心与玻璃融合','控制中心與玻璃融合','Control Center & glass merging','コントロールセンターとガラスの融合','제어 센터와 유리 효과','Centre de contrôle et fusion du verre'],
    ['5.19.0','空间视差与桌面安装','空間視差與桌面安裝','Parallax & app installation','視差とアプリのインストール','시차 효과와 앱 설치','Parallaxe et installation'],
    ['6.0.0','小 G 智能助手','小 G 智慧助理','G, your site guide','G の案内機能','꼬마 G 도우미','G, votre guide'],
    ['6.1.0','收藏夹、首页布局与拼音搜索','收藏夾、首頁佈局與拼音搜尋','Favorites, layout & Pinyin','お気に入り・配置・ピンイン','즐겨찾기·홈 편집·병음','Favoris, accueil et pinyin'],
    ['6.2.0','首页重新排版，栏目一步直达','首頁重新排版，欄目一步直達','New layout and direct navigation','ホームの再配置とナビゲーション','홈 화면 개편과 바로가기','Nouvel accueil et accès direct'],
    ['6.4.0','小 G 连续对话与本地 AI','小 G 連續對話與本機 AI','Follow-ups & local AI','G との会話とローカル AI','연속 대화와 로컬 AI','Conversation suivie et IA locale']
  ];
  const plans=[
    ['6.2.0','探索星图与小 G 养成','探索星圖與小 G 養成','Star map & growing with G','星図と G の成長','별 지도와 G 키우기','Carte du ciel et évolution de G'],
    ['6.3.0','主题分享、未来信箱、批注与备份','主題分享、未來信箱、註記與備份','Theme links, future mail, notes & backup','テーマ共有・未来への手紙・メモ・バックアップ','테마 공유·미래 편지·메모·백업','Thèmes, courrier du futur, notes et sauvegarde']
  ];
  const released = new Set((SITE_DATA.releases||[]).map(r=>r.version));
  released.add(SITE_DATA.version);
  const statuses=[
    ['已上线','已上線','Live','公開済み','출시됨','En ligne'],
    ['暂不可用','暫不可用','Unavailable','利用不可','사용 불가','Indisponible'],
    ['计划中','計畫中','Planned','計画中','계획됨','Prévu']
  ];
  function build(box) {
    const list=element('ol','route-plan');
    const past=tr(['原计划','原計畫','Originally','当初の予定','기존 계획','Prévu au départ']);
    [...versions,...plans].forEach(([number,...label],index)=>{
      const planned=index>=versions.length;
      const available=number!=='6.4.0'||(window.GuideContext&&window.GuideAccess?.openAI);
      const state=planned?2:released.has(number)&&available?0:1;
      const row=element('li','plan-step');
      row.dataset.state=state;
      const flag=element('span','plan-flag',tr(statuses[state]));
      const text=element('div');
      text.append(element('small','',planned?past+' '+number:number),element('strong','',tr(label)));
      row.append(text,flag);
      list.append(row);
    });
    const actions=element('div','plan-ideas');
    const issues='https://github.com/curious-guoguo/curious-guoguo.github.io/issues';
    const submit=externalLink('cabin-action cabin-primary',issues+'/new?template=feature.yml');
    const choices=externalLink('cabin-action',issues+'?q='+encodeURIComponent('is:issue is:open label:enhancement'));
    submit.textContent=idea()+' ↗';
    choices.textContent=vote()+' ↗';
    actions.append(submit,choices);
    box.append(list,actions,element('p','cabin-hint',tr([
      '用 GitHub 公开提建议，或在已有建议下点 👍 投票。','用 GitHub 公開提出建議，或在現有建議下點 👍 投票。',
      'Post an idea publicly on GitHub or vote with 👍 on an existing suggestion.',
      'GitHub でアイデアを公開するか、提案に 👍 を付けて投票できます。',
      'GitHub에 아이디어를 공개하거나 기존 제안에 👍로 투표하세요.',
      'Publiez une idée sur GitHub ou votez avec 👍 sur une proposition.'])));
  }
  Cabin.add('roadmap',{title,detail:()=>idea()+' · '+vote(),color:'#7954ed',
    icon:'M6 3v18m0-16h9l4 4-4 4H6M3 21h6',aliases:['roadmap','功能建议','路线图','路线','开发计划'],build});
})();
