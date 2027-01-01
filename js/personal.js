// 固定站点标识与显示语言分开。仅保存目录中已有的站点，收藏数据不能注入外部链接。
window.Personal = (() => {
  if (!window.Cabin) return;
  const {button, icon, toggle, tr, panel} = Cabin;
  const labels = {
    favorites:['个人收藏夹','個人收藏夾','My favorites','お気に入り','내 즐겨찾기','Mes favoris'],
    layout:['自定义首页','自訂首頁','Customize home','ホームを編集','홈 편집','Personnaliser l’accueil'],
    detail:['排序、显示与置顶','排序、顯示與置頂','Arrange, hide and pin','並べ替え・表示・固定','정렬, 표시 및 고정','Ordre, affichage et épinglage'],
    folders:['文件夹','資料夾','Folders','フォルダー','폴더','Dossiers'],
    folder:['文件夹名称','資料夾名稱','Folder name','フォルダー名','폴더 이름','Nom du dossier'],
    add:['新建文件夹','新增資料夾','New folder','新規作成','새 폴더','Nouveau dossier'],
    find:['搜索站点并收藏','搜尋站點並收藏','Find a site to save','サイトを検索して追加','사이트 검색 및 저장','Rechercher un site à ajouter'],
    save:['收藏','收藏','Save','追加','저장','Ajouter'],
    remove:['取消收藏','取消收藏','Remove favorite','お気に入りから外す','즐겨찾기 해제','Retirer des favoris'],
    open:['在新标签页打开','在新分頁開啟','Open in new tab','新しいタブで開く','새 탭에서 열기','Ouvrir dans un nouvel onglet'],
    copy:['复制链接','複製連結','Copy link','リンクをコピー','링크 복사','Copier le lien'],
    done:['已收藏','已收藏','Saved','追加しました','저장됨','Ajouté'],
    removed:['已取消收藏','已取消收藏','Removed','削除しました','삭제됨','Retiré'],
    undo:['撤销','復原','Undo','戻す','실행 취소','Annuler'],
    move:['移动到','移動至','Move to','移動先','이동','Déplacer vers'],
    delete:['删除空文件夹','刪除空資料夾','Delete empty folder','空のフォルダーを削除','빈 폴더 삭제','Supprimer le dossier vide'],
    rename:['重命名','重新命名','Rename','名前を変更','이름 변경','Renommer'],
    cancel:['取消','取消','Cancel','キャンセル','취소','Annuler'],
    all:['全部','全部','All','すべて','전체','Tous'],
    inbox:['未分类','未分類','Unfiled','未分類','미분류','Sans dossier'],
    pin:['置顶到首页','釘選至首頁','Pin to home','ホームに固定','홈에 고정','Épingler à l’accueil'],
    unpin:['取消置顶','取消釘選','Unpin','固定を解除','고정 해제','Détacher'],
    pins:['我的置顶','我的釘選','Pinned','固定済み','고정 항목','Mes épingles'],
    groups:['置顶合集','釘選合集','Pinned collections','固定したコレクション','고정한 모음','Collections épinglées'],
    back:['返回置顶栏','返回釘選列','Back to pins','固定欄に戻る','고정 목록으로 돌아가기','Revenir aux épingles'],
    up:['上移','上移','Move up','上へ','위로','Monter'],
    down:['下移','下移','Move down','下へ','아래로','Descendre'],
    sort:['拖动排序，或使用上下箭头。','拖曳排序，或使用上下箭頭。','Drag to arrange or use the arrow buttons.','ドラッグまたは上下ボタンで並べ替えます。','드래그하거나 위아래 버튼으로 정렬하세요.','Faites glisser ou utilisez les flèches.'],
    none:['悬停或用 Tab 选中卡片后点星标，也可以右键选择「收藏」。触屏上直接点星标。','懸停或用 Tab 選取卡片後按星號，也可以按右鍵選擇「收藏」。觸控螢幕可直接點星號。','Hover or focus a card to reveal its star, or right-click and choose Save. On touch screens, tap the star.','カードにマウスを重ねるか Tab で選び、星を押します。右クリックの「追加」も使えます。タッチ画面では星をタップします。','카드에 마우스를 올리거나 Tab으로 선택한 다음 별을 누르세요. 오른쪽 클릭 후 저장해도 됩니다. 터치 화면에서는 별을 바로 누르세요.','Survolez une carte ou sélectionnez-la avec Tab pour voir son étoile. Un clic droit permet aussi de l’ajouter. Sur écran tactile, touchez l’étoile.'],
    touchSave:['轻点网站右上角的星标，就能在这里找到它。','點一下網站右上角的星號，就能在這裡找到它。','Tap the star on a site to save it here.','サイトの右上の星をタップすると、ここに保存されます。','사이트 오른쪽 위의 별을 누르면 여기에 저장됩니다.','Touchez l’étoile d’un site pour le retrouver ici.'],
    empty:['在「全部」中选一项，移入这个文件夹。','在「全部」中選一項，移入這個資料夾。','Choose an item in All and move it here.','「すべて」から項目をここへ移動できます。','전체에서 항목을 선택해 여기로 옮기세요.','Déplacez un favori ici depuis « Tous ».'],
    local:['只保存在当前浏览器。','只儲存在目前瀏覽器。','Saved only in this browser.','このブラウザ内だけに保存します。','이 브라우저에만 저장돼요.','Stocké uniquement dans ce navigateur.'],
    temporary:['存储不可用，这次更改只在当前页面有效。','儲存無法使用，此變更僅在本頁有效。','Storage unavailable. Changes last until reload.','保存できません。再読み込みで元に戻ります。','저장할 수 없어요. 새로고침하면 사라집니다.','Stockage indisponible. Modifications temporaires.'],
    invalid:['换个没用过的名字，最多 32 个字。','換個未用過的名稱，最多 32 個字。','Use a unique name up to 32 characters.','別の名前を32文字以内で入力してください。','32자 이내의 새 이름을 입력하세요.','Choisissez un nom unique de 32 caractères maximum.'],
    hero:['问候与小 G','問候與小 G','Welcome and G','挨拶と G','인사와 G','Accueil et G'],
    reset:['恢复默认布局','還原預設佈局','Reset layout','初期配置に戻す','기본 배치 복원','Rétablir la disposition'],
    hint:['在收藏夹点图钉，就会出现在首页。','在收藏夾點圖釘，就會出現在首頁。','Use a pin in Favorites to show a site on your home page.','お気に入りのピンを押すとホームに表示されます。','즐겨찾기에서 핀을 누르면 홈에 표시됩니다.','Épinglez un favori pour le retrouver sur l’accueil.']
  };
  const say = id => tr(labels[id]);
  const paths = {
    star:'M12 2.6l3 6 6.6 1-4.8 4.7 1.2 6.6-6-3.1-6 3.1 1.2-6.6-4.8-4.7 6.6-1Z',
    pin:'M15 3l6 6m-1-1-6 6v4L6 10h4l6-6M3 21l7-7',
    up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',remove:'M6 6l12 12M6 18 18 6',
    grip:'M5 8h14M5 13h14M5 18h14',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
    open:'M6 18 18 6M7 6h11v11',
    copy:'M9 9h11v12H9zM5 15H3V3h11v2',
    grid:'M3 4h18v6H3zM3 14h7v6H3zM14 14h7v6h-7z'
  };
  const catalog = new Map(SITE_ENTRIES.map(it=>[it.id,it]));
  const byCard = new Map(SITE_ENTRIES.map(it=>[it.card,it]));
  // 筛选会暂时把卡片移出 DOM。每个站点只保留最近一次渲染的星标，同步这些未显示的卡片。
  const stars=new Map();
  let closeMenu;
  const key='site_personal_v1', blocks=['hero','pins','collection','journal'];
  const empty=()=>({folders:[],items:[],order:blocks.slice(),hide:[]});
  const validName = name => typeof name==='string' && name===name.trim() && name.length>0 &&
    name.length<=32 && !/[\u0000-\u001f\u007f]/.test(name);
  const unique = a => Array.isArray(a) && a.length===new Set(a).size;
  function valid(value) {
    return !!value && unique(value.folders) && value.folders.length<=164 && value.folders.every(validName) &&
      unique(value.order) && value.order.length===blocks.length && value.order.every(id=>blocks.includes(id)) &&
      unique(value.hide) && value.hide.every(id=>blocks.includes(id)) &&
      Array.isArray(value.items) && value.items.length<=catalog.size &&
      unique(value.items.map(it=>it?.id)) && value.items.every(it=>it && catalog.has(it.id) &&
        (it.folder===''||value.folders.includes(it.folder)) && typeof it.pin==='boolean');
  }
  function read() {
    try {
      const data=JSON.parse(safeGet(key));
      if (Array.isArray(data?.items)) data.items=data.items.filter(it=>catalog.has(it?.id));
      if (valid(data)) return data;
    } catch {}
    return empty();
  }
  let state=read(), stored=true;
  const find = id=>state.items.find(item=>item.id===id);
  const save = (id,folder='')=>state.items.push({id,pin:false,folder});
  const title = id=>tx(catalog.get(id).card.title);
  const home = document.querySelector('.home-content');
  const nodes = Object.fromEntries(blocks.map(id=>[id,home.querySelector('.'+id)]));
  const footer = home.querySelector('.home-footer');
  const groups = element('section','pinned-collections');
  groups.hidden=true;
  footer.before(groups);
  nodes.pins=element('section','personal-pins');
  nodes.pins.hidden=true;
  nodes.collection.before(nodes.pins);
  const mini=element('div','personal-quick');
  mini.hidden=true;
  home.prepend(mini);
  const openFavorites=()=>Cabin.show('favorites');
  const homeStar=button('',openFavorites,'home-star');
  homeStar.append(icon(paths.star),element('span','home-star-name'),element('span','home-star-count'));
  const total=home.querySelector('.collection-total');
  const shortcuts=element('div','personal-tools');
  total.before(shortcuts);
  shortcuts.append(total,homeStar);
  function command(label,fn,art,style='personal-icon') {
    const b=button('',fn,style);
    b.setAttribute('aria-label',label); b.dataset.hint=label; b.append(icon(paths[art]));
    return b;
  }
  function launch(id,style) {
    const entry=catalog.get(id);
    const direct=entry.card.url;
    const link=direct ? externalLink(style,direct) : button('',()=>{
      if (panel.open) panel.close();
      Cards.reveal(entry);
    },style);
    link.dataset.siteId=id;
    link.append(element('span','',title(id)),icon(direct?paths.open:'M9 5l7 7-7 7'));
    return link;
  }
  function childLinks(id,links) {
    const list=element('div','collection-links');
    list.setAttribute('role','group');
    list.setAttribute('aria-label',title(id));
    if(links.length>12) list.classList.add('compact');
    for (const {url,label} of links) {
      const link=externalLink('collection-link',url);
      link.textContent=label;
      list.append(link);
    }
    return list;
  }
  function renderPin(id,index) {
    const links=Collections.shortcuts(catalog.get(id).card);
    if (!links.length) return launch(id,'personal-pin');
    // 置顶栏保留原顺序。长合集直接排在首页正文后，避免把分类和文章挤出首屏。
    const row=element('section','pinned-group');
    row.id='pinned-group-'+index;
    row.dataset.siteId=id;
    row.setAttribute('aria-label',title(id));
    const list=childLinks(id,links);
    const jump=button(title(id),()=>{
      const target = row === groups.querySelector('.pinned-group') ? groups : row;
      target.scrollIntoView({block:'start',behavior:'instant'});
      const first = list.firstElementChild;
      first.focus({preventScroll:true});
      first.scrollIntoView({block:'nearest',behavior:'instant'});
      Motion.reveal(row);
    },'personal-pin pin-jump');
    jump.dataset.siteId=id;
    jump.setAttribute('aria-controls',row.id);
    jump.append(icon(paths.down));
    const label=element('div','pinned-heading');
    const h=element('h3');
    h.append(launch(id,'pin-origin'));
    const back=command(say('back')+' · '+title(id),()=>{
      jump.scrollIntoView({block:'center',behavior:'instant'});
      jump.focus({preventScroll:true});
      Motion.pop(jump.querySelector('svg'));
    },'up','pin-return');
    label.append(h,element('span','cat-count',links.length));
    row.append(label,list,back);
    groups.append(row);
    return jump;
  }
  function renderHome() {
    closeMenu?.();
    const pinned=state.items.filter(it=>it.pin);
    const pinList=element('div','personal-pins-list');
    const heading=element('h2','',say('groups'));
    heading.prepend(icon(paths.grid));
    groups.setAttribute('aria-label',say('groups'));
    groups.replaceChildren(heading);
    pinned.forEach(({id},index)=>pinList.append(renderPin(id,index)));
    const head=button(say('pins'),openFavorites,'pin-heading');
    head.prepend(icon(paths.pin));
    nodes.pins.replaceChildren(head,pinList);
    nodes.pins.setAttribute('aria-label',say('pins'));
    groups.hidden=state.hide.includes('pins') || groups.childElementCount===1;
    let next=groups;
    for (const id of state.order.slice().reverse()) {
      const node=nodes[id];
      node.hidden=state.hide.includes(id) || (id==='pins'&&!pinned.length);
      if (node.nextElementSibling!==next) home.insertBefore(node,next);
      next=node;
    }
    mini.hidden=!nodes.hero.hidden;
    mini.replaceChildren(button(say('layout'),()=>Cabin.show('layout')),
      button(Cabin.titleOf('guide')||'G',()=>Cabin.show('guide')),button(t('search').input,()=>Search.open()));
    homeStar.dataset.hint=say('favorites');
    homeStar.querySelector('.home-star-name').textContent=tr(['收藏夹','收藏夾','Favorites','お気に入り','즐겨찾기','Favoris']);
    homeStar.setAttribute('aria-label',say('favorites')+' · '+state.items.length);
    homeStar.classList.toggle('has-items',!!state.items.length);
    homeStar.lastChild.textContent=state.items.length||'';
    for (const b of stars.values()) mark(b);
  }
  function commit() {
    try {localStorage.setItem(key,JSON.stringify(state));stored=true;} catch {stored=false;}
    renderHome();
  }
  function mark(b) {
    const id=b.dataset.saveSite, saved=!!find(id);
    const label=say(saved?'remove':'save')+' · '+title(id);
    b.dataset.hint=label; b.setAttribute('aria-label',label); b.setAttribute('aria-pressed',saved);
  }
  function makeStar(id) {
    const b=command('',()=>{
      const old=find(id);
      const at=state.items.indexOf(old);
      if (old) state.items.splice(at,1);
      else save(id);
      commit();
      Motion.pop(b.querySelector('svg'),old ? -9 : 15);
      if (panel.open) return;
      if (!stored) return Cabin.notice(say('temporary'));
      if (!old) return Cabin.notice(say('done')+' · '+title(id),openFavorites);
      Cabin.notice(say('removed')+' · '+title(id),()=>{
        if (!find(id)) {
          if(!state.folders.includes(old.folder)) old.folder='';
          state.items.splice(at,0,old); commit();
        }
      },say('undo'));
    },'star','save-site');
    b.dataset.saveSite=id;
    stars.set(id,b);
    mark(b); return b;
  }
  function wrap(card,node) {
    const item=byCard.get(card);
    if(!item) return node;
    const box=element('div','saved-slot');
    node.dataset.siteId=item.id;
    box.append(node,makeStar(item.id));
    return box;
  }

  // 右键与键盘共用同一个菜单。收藏整组时展示组名，子链接始终打开或复制所选的具体地址。
  function showMenu(event) {
    const slot=event.target.closest?.('.saved-slot');
    if (!slot || event.defaultPrevented) return;
    event.preventDefault();
    if (slot.querySelector('.site-context')) return closeMenu?.(true);
    closeMenu?.();
    const star=slot.querySelector('[data-save-site]');
    const id=star.dataset.saveSite;
    const source=event.target.closest('.save-site,.split-item,.link-card') || slot.firstElementChild;
    const url=source.href || catalog.get(id).card.url;
    const menu=element('div','site-context');
    menu.setAttribute('role','menu');
    menu.setAttribute('aria-label',title(id));
    menu.append(element('strong','',title(id)));
    const controller=new AbortController();
    const {signal}=controller;
    const close=closeMenu=(restore=false)=>{
      controller.abort();
      menu.remove();
      closeMenu=null;
      if (restore) source.focus({preventScroll:true});
    };
    const items=[];
    function option(label,art,run) {
      const item=run ? button('',run,'site-option') : externalLink('site-option',url);
      item.setAttribute('role','menuitem');
      item.tabIndex=-1;
      item.append(icon(paths[art]),element('span','',say(label)));
      item.addEventListener('click',()=>close(true),true);
      items.push(item); menu.append(item);
    }
    option(find(id)?'remove':'save','star',()=>star.click());
    if (url) {
      option('open','open');
      option('copy','copy',()=>copyLink(url));
    }
    option('favorites','grid',openFavorites);
    // 在原卡片的位置显示操作。长名称和多语言按钮允许换行，不覆盖相邻站点。
    const back=button('',()=>close(true),'site-dismiss');
    back.setAttribute('aria-label',t('modal_close'));
    back.tabIndex=-1;
    back.append(icon('M6 6l12 12M6 18L18 6'));
    menu.append(back);
    slot.append(menu);
    items[0].focus({preventScroll:true});
    menu.scrollIntoView({block:'nearest',behavior:'instant'});
    Motion.reveal(menu);
    const outside=e=>{if (!menu.contains(e.target)) close()};
    for (const event of ['pointerdown','focusin']) {
      document.addEventListener(event,outside,{capture:true,signal});
    }
    for (const event of ['blur','resize','popstate','hashchange']) {
      window.addEventListener(event,()=>close(),{signal});
    }
    menu.addEventListener('keydown',e=>{
      if (e.key==='Tab') return close(true);
      const index=items.indexOf(e.target), n=items.length;
      const next={ArrowUp:(index+n-1)%n,ArrowLeft:(index+n-1)%n,ArrowDown:(index+1)%n,ArrowRight:(index+1)%n,Home:0,End:n-1}[e.key];
      if (next!==undefined) items[next].focus();
      else if (e.key==='Escape') close(true);
      else if (e.key===' ') e.target.click();
      else if (e.key==='Enter') return;
      else return close(true);
      e.preventDefault();
      e.stopPropagation();
    });
  }
  document.addEventListener('contextmenu',e=>{
    // 触屏长按、选择文字和 Shift + 右键保留系统菜单。
    if (e.shiftKey || e.pointerType==='touch' || InputMode.touch || window.getSelection()?.toString()) return;
    showMenu(e);
  });
  document.addEventListener('keydown',e=>{
    if (e.key==='ContextMenu' || (e.shiftKey && e.key==='F10')) showMenu(e);
  });
  // 手柄直接支持触摸和鼠标。上移、下移按钮提供等价的键盘入口。
  function sorter(list,items,move) {
    const rows=[...list.children];
    rows.forEach((row,index)=>{
      const grip=element('span','sort-handle');
      grip.setAttribute('aria-hidden','true'); grip.append(icon(paths.grip));
      row.prepend(grip);
      const group=element('div','sort-buttons');
      for (const dir of [-1,1]) {
        const action=dir===1?'down':'up';
        const b=command(say(action)+' · '+row.dataset.name,()=>move(index,index+dir,action),action);
        b.dataset.step=action;
        b.disabled=!items[index+dir]; group.append(b);
      }
      row.insertBefore(group,row.querySelector('.collection-links'));
      grip.onpointerdown=e=>{
        if (!e.isPrimary || e.button!==0 || items.length<2) return;
        e.preventDefault(); grip.setPointerCapture(e.pointerId);
        const scroller=list.closest('#cabinBody');
        const startY=e.clientY, startScroll=scroller.scrollTop;
        const origin=row.offsetTop, bottom=list.offsetHeight-row.offsetHeight;
        const midpoints=rows.map(el=>el.offsetTop+el.offsetHeight/2);
        const startOffset=row.getBoundingClientRect().top-list.getBoundingClientRect().top-origin;
        Motion.cancel(row);
        row.classList.add('is-moving');
        let dest=index, dy=0;
        const clear=()=>rows.forEach(item=>item.classList.remove('sort-before','sort-after'));
        grip.onpointermove=ev=>{
          if(ev.pointerId!==e.pointerId) return;
          const bound=scroller.getBoundingClientRect();
          if(ev.clientY<bound.top+25) scroller.scrollTop-=12;
          if(ev.clientY>bound.bottom-25) scroller.scrollTop+=12;
          const delta=ev.clientY-startY+scroller.scrollTop-startScroll+startOffset;
          dy=motionQuery.matches?0:Math.max(-origin, Math.min(bottom-origin,delta));
          row.style.translate='0 '+dy+'px';
          const y=ev.clientY-list.getBoundingClientRect().top;
          let target=dest;
          while(target>0 && y<(midpoints[target-1]+midpoints[target])/2) target--;
          while(target<rows.length-1 && y>(midpoints[target]+midpoints[target+1])/2) target++;
          if(target===dest) return;
          dest=target; clear();
          if(dest!==index) rows[dest].classList.add(dest>index?'sort-after':'sort-before');
        };
        const finish=ev=>{
          if(ev.pointerId!==e.pointerId) return;
          row.classList.remove('is-moving'); clear();
          grip.onpointermove=grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=null;
          if(ev.type==='pointerup' && index!==dest) return move(index,dest);
          row.style.removeProperty('translate');
          if(dy) {
            Motion.play(row,[{translate:'0 '+dy+'px',easing:'cubic-bezier(.22,1.22,.36,1)'},{translate:'0 0'}],310);
          }
        };
        grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=finish;
      };
    });
  }
  function finishSort(list,index,action) {
    const row=list.children[index];
    const b=row.querySelector('[data-step="'+action+'"]:enabled') || row.querySelector('button:enabled,a');
    b?.focus({preventScroll:true}); row.scrollIntoView({block:'nearest'});
  }

  function buildFavorites(box) {
    let filter=null, pending, undo;
    const strip=element('div','personal-filters');
    const finder=element('div','favorite-finder');
    const field=element('label','favorite-field');
    const query=element('input','favorite-query');
    query.type='search';query.autocomplete='off';
    query.placeholder=say('find');
    query.setAttribute('aria-label',query.placeholder);
    field.append(icon(paths.search),query);
    const hits=element('div','favorite-hits');
    const status=element('span','favorite-status');
    status.setAttribute('role','status');
    hits.id='favoriteHits';
    query.setAttribute('aria-controls',hits.id);
    finder.append(field,status,hits);
    const actions=element('div','folder-tools');
    const editor=element('form','folder-edit');
    const flash=element('div','personal-flash'); flash.setAttribute('role','status');
    const intro=element('div','personal-note');
    const list=element('div','personal-list');
    const privacy=element('p','cabin-hint');
    const editHome=button(say('layout'),()=>Cabin.show('layout'),'personal-link');
    box.append(strip,finder,actions,editor,flash,intro,list,privacy,editHome);
    const options=()=>['',...state.folders];
    // 不离开收藏夹也能保存到当前文件夹。合集的子项指回所属站点，不重复收藏。
    function suggest() {
      hits.replaceChildren();
      status.textContent='';
      if (!query.value.trim()) return;
      for (const {card,title:matched} of Search.sites(query.value)) {
        const {id,section}=byCard.get(card);
        const name=title(id);
        const item=button('',()=>{
          if (find(id)) return;
          save(id,filter||'');
          query.value='';
          commit();draw();
          flash.textContent=(stored?say('done')+' · '+name:say('temporary'));
          if (!InputMode.touch) query.focus({preventScroll:true});
        },'favorite-hit');
        item.disabled=!!find(id);
        const info=element('span','',name);
        info.append(element('small','',matched===name?t('nav_'+section):matched));
        item.append(info,icon(paths.star),element('span','',say(item.disabled?'done':'save')));
        hits.append(item);
      }
      status.textContent=hits.childElementCount ? t('search').tip.replace('{n}',hits.childElementCount) : t('search').none;
      if (!hits.childElementCount) hits.append(element('p','personal-note',t('search').none));
    }
    query.addEventListener('input',()=>{
      if (!flash.querySelector('button')) flash.replaceChildren();
      suggest();
    });
    finder.addEventListener('keydown',e=>{
      if (!query.value || e.isComposing) return;
      if (e.key==='Escape') {
        query.value='';suggest();query.focus();
      } else if (e.key==='Enter' && e.target===query) {
        if (!e.repeat) hits.querySelector('button:first-child:enabled')?.click();
      } else if (e.key==='ArrowDown' || e.key==='ArrowUp') {
        const rows=[query,...hits.querySelectorAll('button:enabled')];
        const i=rows.indexOf(e.target);
        rows[(i+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length].focus();
      } else return;
      e.preventDefault();e.stopPropagation();
    });
    function drawTabs() {
      strip.replaceChildren();
      for(const name of [null,...options()]) {
        const n=name===null ? state.items.length : state.items.filter(it=>it.folder===name).length;
        const tab=button(name===null?say('all'):name||say('inbox'),()=>{
          filter=name; editor.replaceChildren(); draw();
          Motion.reveal(list);
          strip.querySelector('[aria-pressed=true]')?.focus();
        },'folder-tab');
        tab.append(element('small','',n));
        tab.setAttribute('aria-pressed',name===filter); strip.append(tab);
      }
      actions.replaceChildren();
      if(state.folders.length<164) actions.append(button('+ '+say('add'),()=>edit(false),'personal-link'));
      if(filter) {
        actions.append(button(say('rename'),()=>edit(true),'personal-link'));
        if(!state.items.some(it=>it.folder===filter)) {
          actions.append(button(say('delete'),()=>{
            state.folders=state.folders.filter(f=>f!==filter);filter=null;
            editor.replaceChildren();commit();draw();strip.firstChild.focus();
          },'personal-link'));
        }
      }
    }
    function edit(rename) {
      const input=element('input','folder-name');
      input.maxLength=32; input.required=true; input.placeholder=say('folder');
      input.setAttribute('aria-label',input.placeholder);
      input.value=rename?filter:'';
      const submit=element('button','cabin-action cabin-primary',say(rename?'rename':'add'));
      const cancel=button(say('cancel'),()=>{editor.replaceChildren();actions.firstChild?.focus();},'personal-link');
      input.oninput=()=>input.setCustomValidity('');
      editor.replaceChildren(input,submit,cancel);
      Motion.reveal(editor);
      input.focus(); input.select();
      editor.onsubmit=e=>{
        e.preventDefault();
        const name=input.value.trim();
        if (!validName(name) || [say('all'),say('inbox'),...state.folders].includes(name)) {
          input.setCustomValidity(say('invalid'));input.reportValidity();return;
        }
        if(rename){
          state.folders[state.folders.indexOf(filter)]=name;
          for(const item of state.items) if(item.folder===filter) item.folder=name;
        } else state.folders.push(name);
        filter=name; commit();editor.replaceChildren();draw();
        strip.querySelector('[aria-pressed=true]')?.focus();
      };
    }
    function draw(focus,act) {
      const scroll=box.scrollTop;
      drawTabs();
      suggest();
      const shown=state.items.filter(it=>filter===null || it.folder===filter);
      intro.textContent=shown.length>1?say('sort'):'';
      list.replaceChildren();
      if(!shown.length){
        const message=element('div','favorites-empty');
        message.append(icon(paths.star),element('p','',say(state.items.length ? 'empty' : InputMode.touch ? 'touchSave' : 'none')));
        if(!state.items.length) {
          for (const id of SITE_SECTIONS) message.append(button(t('nav_'+id),()=>{
            panel.close();go(SLIDE_KEYS.indexOf(id));
          },'cabin-action'));
        } else message.append(button(say('all'),()=>strip.firstChild.click()));
        list.append(message);
      }
      for (const it of shown) {
        const row=element('div','personal-row favorite-row');
        const info=element('div','favorite-copy');
        row.dataset.name=title(it.id);
        row.dataset.siteId=it.id;
        const destination=launch(it.id,'favorite-open');
        const category=element('small','',t('nav_'+catalog.get(it.id).section));
        info.append(destination,category);
        if(state.folders.length) {
          const picker=element('select','move-favorite');
          picker.setAttribute('aria-label',say('move')+' · '+row.dataset.name);
          for(const name of options()) picker.append(new Option(name||say('inbox'),name,false,name===it.folder));
          picker.onchange=()=>{
            it.folder=picker.value;commit();editor.replaceChildren();draw();
            const index=Math.min(shown.indexOf(it),list.children.length-1);
            (list.children[index].querySelector('select')||strip.querySelector('[aria-pressed=true]'))?.focus();
          };
          info.append(picker);
        }
        const pin=command(say(it.pin?'unpin':'pin')+' · '+row.dataset.name,()=>{
          it.pin=!it.pin;
          if(it.pin) state.hide=state.hide.filter(id=>id!=='pins');
          commit();draw(shown.indexOf(it),'pin');
          Motion.pop(list.children[shown.indexOf(it)].querySelector('[data-act=pin] svg'),12);
        },'pin');
        pin.dataset.act='pin';pin.setAttribute('aria-pressed',it.pin);
        const del=command(say('remove')+' · '+row.dataset.name,()=>{
          const index=state.items.indexOf(it);
          pending=state.items.splice(index,1)[0];
          undo=button(say('undo'),()=>{
            if(pending&&!find(pending.id)) {
              if(!state.folders.includes(pending.folder)) pending.folder='';
              state.items.splice(index,0,pending);
              pending=null; commit();flash.replaceChildren();Motion.reorder(list,draw);strip.firstChild.focus();
            }
          },'personal-link');
          flash.replaceChildren(element('span','',say('removed')+' · '+title(it.id)),undo);
          commit();Motion.reorder(list,draw);undo.focus();
          Motion.reveal(flash);
        },'remove');
        del.dataset.act='remove';
        row.append(info,pin,del);
        const links=Collections.shortcuts(catalog.get(it.id).card);
        if (links.length) row.append(childLinks(it.id,links));
        list.append(row);
      }
      if(shown.length) sorter(list,shown,(from,to,step)=>{
        const ids=state.items.map((it,i)=>shown.includes(it)?i:-1).filter(i=>i>=0);
        shown.splice(to,0,shown.splice(from,1)[0]);
        ids.forEach((pos,i)=>state.items[pos]=shown[i]);
        commit();Motion.reorder(list,()=>{draw();finishSort(list,to,step)});
      });
      privacy.textContent=say(stored?'local':'temporary');
      box.scrollTop=scroll;
      if(act)list.children[focus]?.querySelector('[data-act="'+act+'"]')?.focus({preventScroll:true});
    }
    draw();
  }
  function buildLayout(box) {
    const hint=element('p','personal-note',say('sort'));
    const list=element('div','personal-list layout-list');
    const privacy=element('p','cabin-hint');
    const manage=button(say('favorites'),openFavorites,'cabin-action cabin-primary');
    const reset=button(say('reset'),()=>{state.order=blocks.slice();state.hide=[];commit();Motion.reorder(list,draw);});
    const actions=element('div','layout-tools');
    actions.append(manage,reset);
    box.append(hint,list,element('p','personal-note',say('hint')),actions,privacy);
    const names={hero:say('hero'),pins:say('pins'),collection:home.querySelector('[data-collection-label]').textContent,journal:t('journal_title')};
    function draw(){
      list.replaceChildren();
      state.order.forEach(id=>{
        const row=element('div','personal-row');
        row.dataset.module=id; row.dataset.name=names[id];
        const control=toggle(names[id],!state.hide.includes(id),value=>{
          state.hide=state.hide.filter(v=>v!==id);
          if(!value) state.hide.push(id);
          commit();privacy.textContent=say(stored?'local':'temporary');
        });
        row.append(control); list.append(row);
      });
      sorter(list,state.order,(from,to,step)=>{
        const [id]=state.order.splice(from,1); state.order.splice(to,0,id);
        commit();Motion.reorder(list,()=>{draw();finishSort(list,to,step)});
      });
      privacy.textContent=say(stored?'local':'temporary');
    }
    draw();
  }
  window.addEventListener('storage',e=>{
    if(e.key!==key&&e.key!==null) return;
    state=read();renderHome();
    if(panel.open && ['favorites','layout'].includes(panel.dataset.page)) Cabin.show(panel.dataset.page);
  });
  Cabin.add('favorites',{title:()=>say('favorites'),detail:()=>say('done')+' '+state.items.length+' · '+say('folders')+' '+state.folders.length,
    icon:paths.star,color:'#b56010',aliases:['收藏夹','收藏站点','文件夹','置顶','favorites','favourites'],build:buildFavorites,refresh:renderHome});
  Cabin.add('layout',{title:()=>say('layout'),detail:()=>say('detail'),icon:paths.grid,color:'#126abb',
    aliases:['自定义首页','首页布局','排序','隐藏模块','customize','layout'],build:buildLayout});
  return {key,valid,wrap,makeStar,catalog,launch,refresh:renderHome};
})();
