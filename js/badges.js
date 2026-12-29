// 成就只记录已解锁的种类，不使用账号、访问路径或时间戳。
(() => {
  if (!window.Cabin) return;
  const { tr, button, icon, toggle } = Cabin;
  const texts = {
    title:['星际成就','星際成就','Space badges','星のバッジ','우주 배지','Badges cosmiques'],
    gained:['已解锁','已解鎖','Unlocked','獲得済み','획득','Débloqué'],
    locked:['待解锁','待解鎖','Locked','未獲得','미획득','À débloquer'],
    store:['在此浏览器记住成就','在此瀏覽器記住成就','Remember badges here','このブラウザーに記録','이 브라우저에 배지 저장','Mémoriser les badges ici'],
    note:['只保存徽章，不记录访问时间。关闭后暂停解锁。','只儲存徽章，不記錄造訪時間。關閉後暫停解鎖。','Only badges are saved. Turn off to pause earning them.','バッジの種類のみ保存します。オフにすると獲得を一時停止します。','배지만 저장하며 끄면 새 배지 획득을 일시 중지해요.','Seuls les badges sont enregistrés. Désactivez pour suspendre leur attribution.'],
    session:['储存不可用，本次有效。','無法儲存，僅本次有效。','Storage unavailable. This session only.','今回は保存できません。','이번에만 적용돼요.','Stockage indisponible. Session actuelle uniquement.'],
    clear:['清空成就','清空成就','Clear badges','バッジを消去','배지 지우기','Effacer les badges'],
    sure:['确定清空？','確定清空？','Clear all badges?','すべて消去しますか？','모두 지울까요?','Tout effacer ?'],
    cancel:['取消','取消','Cancel','キャンセル','취소','Annuler']
  };
  const text=k=>tr(texts[k]);
  const medals=[
    ['pilot','#3858dc','M5 7h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3M12 7V3m-2 0h4m-7 9v2m10-2v2m-7 2q2 2 4 0',
     ['最佳搭子','最佳搭檔','Co-pilot','名コンビ','우주 단짝','Copilote'],
     ['连续点小 G 五下','連點小 G 五下','Tap G five times in a row','G を 5 回続けてタップ','꼬마 G 다섯 번 연속 누르기','Touchez G cinq fois de suite']],
    ['time','#9653cc','M3 4v6h6M3.4 10a9 9 0 1 1 2 8M12 7v5l4 2',
     ['时间旅人','時間旅人','Time traveller','時の旅人','시간 여행자','Voyage dans le temps'],
     ['拖动时光机，对比两个版本','拖動時光機，對照兩個版本','Move the divider between two versions','2 つの版をスライダーで比較','두 버전 사이의 경계선 움직이기','Comparez deux versions avec le curseur']],
    ['orbit','#077e88','M3 6q4-2 9 1 5-3 9-1v13q-4-2-9 1-5-3-9-1zM12 7v13',
     ['初次着陆','初次著陸','First landing','初着陸','첫 착륙','Premier alunissage'],
     ['读完一篇神秘文章','讀完一篇神秘文章','Finish one site article','記事を 1 篇読み終える','글 한 편 다 읽기','Terminez un article']],
    ['reader','#c16318','M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
     ['星图收藏家','星圖收藏家','Star collector','星の収集家','별 수집가','Collection d’étoiles'],
     ['读完全部神秘文章','讀完全部神秘文章','Finish every site article','全記事を読み終える','모든 글 다 읽기','Terminez tous les articles']],
    ['secret','#a34181','M12 2l9 7-9 13L3 9zM3 9h18M12 2L8 9l4 13 4-13z',
     ['秘密航线','祕密航線','Hidden route','秘密の航路','비밀 항로','Route secrète'],
     ['找到并打开隐藏关','找到並開啟隱藏關','Open the hidden section','隠しエリアを訪れる','숨겨진 공간 방문하기','Visitez la section cachée']],
    ['sky','#1372b7','M6 17a4 4 0 1 1 0-8 6 6 0 0 1 12 1 3.5 3.5 0 1 1 0 7H6M7 20l-1 2m7-2-1 2m7-2-1 2',
     ['云端漫步','雲端漫步','Cloud walker','雲の散歩','구름 산책','Promenade céleste'],
     ['给壁纸添一种天气','替桌布加上天氣','Add weather to your wallpaper','壁紙に天気を加える','배경에 날씨 추가하기','Ajoutez la météo au fond']]
  ];
  const key='site_badges_v1', pref='site_badges_enabled';
  let enabled=safeGet(pref)!=='off', storage=true, earned=new Set();
  function restore() {
    let data;
    earned.clear();
    try { data=JSON.parse(localStorage.getItem(key)||'[]'); } catch { storage=false; }
    if (Array.isArray(data)) earned = new Set(medals.filter(([id])=>data.includes(id)).map(([id])=>id));
  }
  function save() {
    try { localStorage.setItem(key,JSON.stringify([...earned])); storage=true; } catch { storage=false; }
  }
  restore();
  const stats=()=>text('gained')+' '+earned.size+' / '+medals.length;
  function unlock(id) {
    if (!enabled || earned.has(id)) return;
    const item=medals.find(row=>row[0]===id);
    if (!item) return;
    earned.add(id);
    save();
    // 彩蛋和阅读器已有自己的反馈，不叠加两层提示。
    if (id!=='pilot' && !document.querySelector('dialog[open]')) {
      Cabin.notice(text('gained')+' · '+tr(item[3]),()=>Cabin.show('badges'));
    }
  }
  document.addEventListener('probecelebration',()=>unlock('pilot'));
  document.addEventListener('versioncompare',()=>unlock('time'));
  document.addEventListener('skyselected',()=>unlock('sky'));
  document.addEventListener('readingchange',()=>{
    const n=window.Library?.countRead() || 0;
    if(n)unlock('orbit');
    if(n && n===SITE_DATA.notes.length)unlock('reader');
  });
  const secret=document.getElementById('other-slide');
  new MutationObserver(()=>{if(secret.classList.contains('active'))unlock('secret')})
    .observe(secret,{attributes:true,attributeFilter:['class']});
  window.addEventListener('storage',e=>{
    if (e.key===key||e.key===null) restore();
    if (e.key===pref||e.key===null) enabled=e.newValue!=='off';
    if ((e.key===key||e.key===pref||e.key===null)&&Cabin.panel.open&&Cabin.panel.dataset.page==='badges') Cabin.refresh();
  });
  function build(box) {
    const top=element('div','medals-meter');
    const count=element('strong','',stats());
    const rail=element('progress');
    rail.max=medals.length; rail.value=earned.size; rail.setAttribute('aria-label',text('gained'));
    top.append(count,rail);
    const list=element('ul','medals');
    for(const [id,color,path,name,help] of medals){
      const item=element('li','medal');
      item.dataset.medal=id;
      item.dataset.earned=String(earned.has(id));
      const art=element('span','medal-art');
      art.style.setProperty('--color',color);
      art.append(icon(path));
      const desc=element('div');
      desc.append(element('strong','',tr(name)),element('small','',tr(help)));
      const status=element('span','medal-state',earned.has(id)?'✓':'○');
      status.setAttribute('role','img');
      status.setAttribute('aria-label',text(earned.has(id)?'gained':'locked'));
      item.append(art,desc,status);
      list.append(item);
    }
    const remember=toggle(text('store'),enabled,on=>{enabled=on;safeSet(pref,on?'on':'off')});
    remember.id='medalsEnabled';
    const actions=element('div','medals-actions');
    const clear=button(text('clear'),()=>{
      const cancel=button(text('cancel'),()=>{actions.replaceChildren(clear);clear.focus()});
      const confirm=button(text('sure'),()=>{
        earned.clear();save();Cabin.refresh();
        document.getElementById('medalsEnabled').focus({preventScroll:true});
      });
      actions.replaceChildren(cancel,confirm); cancel.focus();
    });
    if(earned.size)actions.append(clear);
    box.append(top,list,remember,element('p','cabin-hint',text(storage?'note':'session')),actions);
  }
  Cabin.add('badges',{title:()=>text('title'),detail:stats,icon:'M6 3h12v6a6 6 0 1 1-12 0zM6 5H2v2q0 5 5 5m11-7h4v2q0 5-5 5m-5 3v6m-5 0h10',
    color:'#b06516',aliases:['成就','徽章','奖杯','勋章','achievements','badges'],build});
})();
