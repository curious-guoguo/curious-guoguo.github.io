// 只在用户打开后监听指针。设备倾斜需在本次访问中单独开启，角度不保存、不发送。
(() => {
  if (!window.Cabin) return;
  const {tr,button,toggle}=Cabin;
  const words={
    title:['安装与离线','安裝與離線','Install & offline','インストールとオフライン','설치 및 오프라인','Installation et hors ligne'],
    effects:['动效与视差','動效與視差','Motion & parallax','動きと視差','모션과 시차','Animations et parallaxe'],
    name:['添加到桌面','加入主畫面','Add to home screen','ホーム画面に追加','홈 화면에 추가','Ajouter à l’accueil'],
    install:['安装小站','安裝小站','Install app','インストール','앱 설치','Installer'],
    installed:['正在应用中打开','已在應用程式開啟','Running as an app','アプリで表示中','앱에서 실행 중','Ouvert dans l’appli'],
    added:['已安装到设备','已安裝至裝置','App installed','インストール済み','설치 완료','Application installée'],
    help:['也可以打开浏览器菜单或分享菜单，选择「安装」或「添加到主屏幕」。','也可以從瀏覽器選單或分享選單選取「安裝」或「加入主畫面」。','You can also look for Install or Add to Home Screen in the browser or share menu.','ブラウザーまたは共有メニューの「インストール」や「ホーム画面に追加」も使えます。','브라우저 또는 공유 메뉴에서 설치나 홈 화면에 추가를 찾아보세요.','Cherchez Installer ou Sur l’écran d’accueil dans le menu du navigateur ou de partage.'],
    ready:['离线内容已就绪','離線內容已就緒','Offline content ready','オフライン利用可能','오프라인 준비 완료','Contenu hors ligne prêt'],
    wait:['正在保存离线内容…','正在儲存離線內容…','Saving offline content…','オフライン用に保存中…','오프라인 저장 중…','Enregistrement hors ligne…'],
    unavailable:['当前无法保存离线内容','目前無法儲存離線內容','Offline storage unavailable','オフライン保存は利用できません','오프라인 저장을 사용할 수 없어요','Stockage hors ligne indisponible'],
    offline:['可离线打开首页、站内搜索和内置文章。留言、来稿、实时天气和外部网站需要联网。','可離線開啟首頁、站內搜尋及內建文章。留言、來稿、即時天氣及外部網站需連線。','Home, search and built-in articles work offline. Messages, reader posts, live weather and external sites need a connection.','ホーム、検索、内蔵記事はオフラインで利用できます。コメント、投稿、天気、外部サイトには接続が必要です。','홈, 검색, 기본 글은 오프라인에서도 이용할 수 있어요. 방명록, 기고, 실시간 날씨, 외부 사이트는 인터넷이 필요해요.','L’accueil, la recherche et les articles intégrés sont disponibles hors ligne. Les messages, contributions, sites externes et la météo en direct nécessitent Internet.'],
    motion:['首页空间视差','首頁空間視差','Home parallax','ホームの視差','홈 시차 효과','Parallaxe à l’accueil'],
    pointer:['鼠标移动时，小 G、轨道和星空会前后错动。','滑鼠移動時，小 G、軌道和星空會前後錯動。','Move the pointer to shift G, the orbit and the stars at different depths.','ポインターを動かすと G と軌道、星空が異なる距離で動きます。','마우스를 움직이면 꼬마 G와 궤도, 별들이 서로 다른 거리만큼 움직여요.','Déplacez le pointeur pour faire bouger G, l’orbite et les étoiles à différentes profondeurs.'],
    tilt:['本次允许设备倾斜','本次允許裝置傾斜','Use tilt this visit','今回だけ傾きを使用','이번 방문에 기울기 사용','Utiliser l’inclinaison cette fois'],
    denied:['未收到方向数据，仍可用鼠标体验。','未收到方向資料，仍可用滑鼠體驗。','No orientation data. You can still use a mouse.','向きのデータがありません。マウスでも体験できます。','방향 데이터가 없어요. 마우스를 사용할 수 있어요.','Aucune donnée d’orientation. La souris reste utilisable.'],
    paused:['轻量档、暂停环境动画或系统减少动态时，视差会暂停。','輕量模式、暫停環境動畫或系統減少動態時，視差會暫停。','Parallax pauses in Lite mode, with ambient motion paused or with reduced motion.','軽量モード、背景停止中、視差効果を減らす設定では一時停止します。','가벼운 모드, 배경 일시 중지 또는 동작 줄이기 설정에서는 시차 효과가 멈춰요.','La parallaxe s’arrête en mode léger ou si les animations sont suspendues ou réduites.']
  };
  const say=k=>tr(words[k]);
  const root=document.documentElement, home=document.querySelector('.home');
  const reduced=motionQuery;
  const standalone=matchMedia('(display-mode: standalone)');
  const key='site_parallax', secure=window.isSecureContext&&/^https?:$/.test(location.protocol);
  let enabled=safeGet(key)==='on', active=false, tilt=false, first, pending, timer, request=0, error=false;
  let installEvent, installed=false, appState='unavailable', notify;
  const app=()=>standalone.matches||navigator.standalone===true;
  const paused=()=>reduced.matches||root.hasAttribute('data-still')||root.dataset.glass!=='full'||root.dataset.ambient==='still';
  const layers=[document.querySelector('.starfield'),home.querySelector('.orbit'),home.querySelector('.probe')].filter(Boolean);
  function center(){
    cancelAnimationFrame(pending);pending=0;
    for(const el of layers)el.style.removeProperty('translate');
  }
  const clamp=n=>Math.max(-1,Math.min(1,n));
  function move(x,y){
    if(!active||document.querySelector('dialog[open]:not([data-closing])'))return;
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      pending=0;
      for(const el of layers){
        const d=el.matches('.probe')?11:el.matches('.orbit')?5:-7;
        el.style.translate=(d*clamp(x)).toFixed(2)+'px '+(d*clamp(y)).toFixed(2)+'px';
      }
    });
  }
  function point(e) {
    if(e.pointerType==='mouse'||e.pointerType==='pen')move(2*e.clientX/innerWidth-1,2*e.clientY/innerHeight-1);
  }
  function orient(e) {
    if(!tilt||!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return;
    clearTimeout(timer);
    if(!first)first=[e.gamma,e.beta];
    const x=(e.gamma-first[0])/18,y=(e.beta-first[1])/18;
    const a=(screen.orientation?.angle??0)*Math.PI/180;
    move(x*Math.cos(a)+y*Math.sin(a),y*Math.cos(a)-x*Math.sin(a));
  }
  function follow() {
    clearTimeout(timer);
    window.removeEventListener('deviceorientation',orient);
    first=null;
    if(!tilt||!active)return;
    window.addEventListener('deviceorientation',orient,{passive:true});
    timer=setTimeout(()=>{if(!first&&active&&tilt){tilt=false;error=true;follow();notify?.()}},5000);
  }
  function sync() {
    const now=enabled&&!paused()&&!document.hidden&&home.classList.contains('active');
    if(now!==active){
      active=now;
      root.toggleAttribute('data-depth',active);
      if(active)document.addEventListener('pointermove',point,{passive:true});
      else{document.removeEventListener('pointermove',point);center()}
      follow();
    }
    notify?.();
  }
  function set(value) {
    enabled=value;safeSet(key,value?'on':'off');
    if(!value){request++;tilt=false;error=false;follow()}
    sync();
  }
  async function allow(value) {
    const turn=++request;
    error=false;
    if(!value){tilt=false;follow();center();notify?.();return;}
    try {
      if (typeof window.DeviceOrientationEvent!=='function')throw Error('no sensor');
      const ask=window.DeviceOrientationEvent.requestPermission;
      if(ask&&(await ask.call(DeviceOrientationEvent))!=='granted')throw Error('denied');
      if(turn!==request||!enabled)return;
      tilt=true;
    }catch{if(turn!==request)return;tilt=false;error=true}
    follow();notify?.();
  }
  const watch=new MutationObserver(sync);
  watch.observe(home,{attributes:true,attributeFilter:['class']});
  watch.observe(root,{attributes:true,attributeFilter:['data-glass','data-ambient','data-still']});
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('pointerleave',center);
  window.addEventListener('blur',center);
  window.addEventListener('orientationchange',()=>{first=null;center()});
  window.addEventListener('storage',e=>{
    if(e.key===key||e.key===null){enabled=e.newValue==='on';if(!enabled){request++;tilt=false}sync()}
  });
  sync();

  // 新版本的离线文件全部准备好才显示就绪。浏览器不支持时仍能正常浏览。
  let available=false;
  try{available=secure&&!!navigator.serviceWorker}catch{}
  if(available) {
    appState='wait';
    const deadline=setTimeout(()=>{if(appState==='wait')status('unavailable')},40000);
    function status(state){
      clearTimeout(deadline);
      appState=state;
      notify?.();
    }
    async function prepare() {
      try {
        const registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
        const announce=()=>{
          const worker=registration.active;
          if(!worker)return;
          try {
            const channel=new MessageChannel();
            const timeout=setTimeout(()=>channel.port1.close(),5000);
            channel.port1.onmessage=e=>{
              clearTimeout(timeout);
              channel.port1.close();
              if(registration.active!==worker)return;
              if(e.data?.version!==SITE_DATA.version){
                if(appState==='ready')status('unavailable');
                return;
              }
              status(e.data.ready?'ready':'unavailable');
            };
            worker.postMessage({type:'shell-version'},[channel.port2]);
          }catch{status('unavailable')}
        };
        navigator.serviceWorker.addEventListener('controllerchange',announce);
        const pending=registration.installing;
        if(pending)pending.addEventListener('statechange',()=>{
          if(pending.state==='redundant'&&appState!=='ready')status('unavailable');
        });
        if(registration.active)announce();
        else navigator.serviceWorker.ready.then(announce);
      }catch{status('unavailable')}
    }
    if(document.readyState==='complete')prepare();
    else window.addEventListener('load',prepare,{once:true});
  }
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();installEvent=event;notify?.();
  });
  window.addEventListener('appinstalled',()=>{installed=true;installEvent=null;notify?.()});
  standalone.addEventListener('change',()=>notify?.());
  function build(box) {
    const intro=element('div','app-heading');
    const logo=element('img');logo.src='logo.svg';logo.alt='';logo.width=56;logo.height=56;
    const copy=element('div');
    const status=element('p','cabin-hint');status.setAttribute('role','status');
    copy.append(element('strong','','curious-guoguo'),status);
    intro.append(logo,copy);
    const install=button(say('install'),async()=>{
      const event=installEvent;
      if(!event)return;
      installEvent=null;notify?.();
      try{await event.prompt();await event.userChoice}catch{}
      notify?.();
    },'cabin-action cabin-primary app-install');
    const help=element('p','cabin-hint app-help');
    box.append(intro,install,help,element('p','cabin-hint app-note',say('offline')));
    notify=()=>{
      status.textContent=say(appState);
      help.textContent=say(app()?'installed':installed?'added':'help');
      install.hidden=app()||installed||!installEvent;
    };
    notify();return ()=>{notify=null};
  }
  function motionSettings(box) {
    const motion=toggle(say('motion'),enabled,set);
    motion.id='motionSwitch';
    const sensor=toggle(say('tilt'),tilt,allow);
    sensor.id='tiltSwitch';
    const detail=element('p','cabin-hint');
    detail.id='motionStatus';
    detail.setAttribute('role','status');
    sensor.setAttribute('aria-describedby',detail.id);
    const view=element('div','app-motion');
    const pause=window.GlassMotion?.toggle();
    const mark=(button,path)=>{
      button.prepend(Cabin.icon(path));
      view.append(button);
    };
    if (pause) mark(pause,'M9 8v8m6-8v8m7-4a10 10 0 1 0-20 0 10 10 0 1 0 20 0');
    mark(motion,'m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5');
    mark(sensor,'M7 3h10v18H7zM12 18h.1M3 8a12 12 0 0 0 0 8M21 8a12 12 0 0 1 0 8');
    box.append(view,element('p','cabin-hint',say('pointer')),detail);
    notify=()=>{
      if (pause) pause.setAttribute('aria-checked',String(root.hasAttribute('data-still')));
      motion.setAttribute('aria-checked',String(enabled));
      sensor.hidden=!enabled||!secure||(!navigator.maxTouchPoints&&typeof window.DeviceOrientationEvent?.requestPermission!=='function');
      sensor.setAttribute('aria-checked',String(tilt));
      sensor.disabled=paused();
      detail.textContent=error?say('denied'):say('paused');
    };
    notify();return ()=>{notify=null};
  }
  Cabin.add('space',{title:()=>say('title'),detail:()=>say(app()?'installed':installed?'added':'name'),
    icon:'M4 4h16a1 1 0 0 1 1 1v11H3V5a1 1 0 0 1 1-1M8 21h8m-4-5v5m0-14v6m-3-3 3 3 3-3',color:'#136a9e',
    aliases:['添加到主屏幕','桌面应用','安装','离线','PWA','install','offline'],build});
  Cabin.add('motion',{title:()=>say('effects'),detail:()=>say('motion')+' · '+say('tilt'),
    icon:'M3 12h4l3-9 4 18 3-9h4',color:'#6952cc',
    aliases:['动效','动画','視差','视差','环境动画','倾斜','运动','motion','tilt','parallax','animation'],build:motionSettings});
})();
