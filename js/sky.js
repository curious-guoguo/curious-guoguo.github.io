// 手动天气和昼夜只读取本地时钟。联网仅在搜索或明确选择城市后开启。
(() => {
  if (!window.Cabin) return;
  const {tr, button}=Cabin;
  const labels = {
    title:['天气壁纸','天氣桌布','Weather wallpaper','天気の壁紙','날씨 배경','Fond météo'],
    off:['原壁纸','原桌布','Original','元の壁紙','기본','Original'],
    day:['跟随昼夜','跟隨晝夜','Local time','現地時間','현지 시간','Heure locale'],
    sun:['晴空','晴空','Sunny','晴れ','맑음','Soleil'],
    stars:['星夜','星夜','Starry','星空','별밤','Nuit étoilée'],
    cloud:['薄云','薄雲','Cloudy','曇り','구름','Nuages'],
    rain:['细雨','細雨','Rain','小雨','비','Pluie'],
    snow:['飘雪','飄雪','Snow','雪','눈','Neige'],
    dusk:['黄昏','黃昏','Dusk','夕暮れ','노을','Crépuscule'],
    follow:['跟随城市天气','跟隨城市天氣','Follow a city','都市の天気に合わせる','도시 날씨 연동','Suivre une ville'],
    search:['搜索','搜尋','Search','検索','검색','Chercher'],
    city:['城市名','城市名稱','City name','都市名','도시 이름','Nom de ville'],
    forget:['移除城市','移除城市','Remove city','都市を解除','도시 삭제','Retirer la ville'],
    privacy:['搜索时发送城市名给 Open-Meteo。点选后在本机记住城市，每 30 分钟用城市坐标更新天气。切回上方任一模式即可移除。','搜尋時將城市名傳給 Open-Meteo。選取後在本機記住城市，每 30 分鐘以城市座標更新天氣。點上方任一模式即可移除。','Search sends the city name to Open-Meteo. Select a city to save it here and use its coordinates every 30 minutes. Any preset removes it.','検索で都市名を Open-Meteo に送ります。選んだ都市をこの端末に記憶し、都市の座標で 30 分ごとに更新します。上の設定で解除できます。','검색 시 도시 이름을 Open-Meteo에 보내요. 선택한 도시는 여기 저장하고 도시 좌표로 30분마다 갱신해요. 위 모드를 고르면 삭제돼요.','La recherche envoie le nom à Open-Meteo. La ville choisie est enregistrée ici et ses coordonnées servent aux mises à jour toutes les 30 minutes. Un préréglage la retire.'],
    none:['没找到城市，试试完整名称。','找不到城市，試試完整名稱。','No matches. Try the full name.','都市名を確認してください。','전체 이름으로 검색해 보세요.','Aucun résultat. Essayez le nom complet.'],
    error:['暂时连不上天气服务，仍可手动选择。','暫時無法連上天氣服務，仍可手動選擇。','Weather unavailable. Presets still work.','天気を取得できません。手動選択は可能です。','날씨를 불러올 수 없어요. 직접 선택해 보세요.','Météo indisponible. Les préréglages restent disponibles.'],
    waiting:['查询中…','查詢中…','Checking…','取得中…','조회 중…','Recherche…'],
    last:['上次更新','上次更新','Last update','前回の更新','최근 업데이트','Dernière mise à jour'],
    retry:['重试','重試','Retry','再試行','다시 시도','Réessayer'],
    credit:['天气与地名数据','天氣與地名資料','Weather & places','天気と地名','날씨 및 지명','Météo et lieux']
  };
  const say=k=>tr(labels[k]);
  const modes=['off','day','sun','stars','cloud','dusk','rain','snow'];
  const key='site_sky_v1', lifetime=30*60*1000;
  const root=document.documentElement;
  const sky=element('div','sky-layer');
  sky.hidden=true;
  sky.setAttribute('aria-hidden','true');
  sky.append(element('i'),element('i'));
  document.querySelector('.bg-base').after(sky);
  let state={mode:'off'}, timer, flight, repaint, problem=false;
  function valid(c) {
    return !!c && typeof c.name==='string' && c.name.length>0 && c.name.length<=96 &&
      Number.isFinite(c.lat)&&Math.abs(c.lat)<=90&&Number.isFinite(c.lon)&&Math.abs(c.lon)<=180;
  }
  function restore() {
    state={mode:'off'};
    let s;
    try {s=JSON.parse(safeGet(key));}catch{return;}
    if(modes.includes(s?.mode))state.mode=s.mode;
    if(s?.mode==='city'&&valid(s.city)){
      state={mode:'city',city:s.city};
      if(modes.slice(2).includes(s.sky)&&Number.isFinite(s.temp)&&Number.isFinite(s.at)&&s.at>0&&s.at<=Date.now()){
        Object.assign(state,{sky:s.sky,temp:s.temp,at:s.at});
      }
    }
  }
  function save() {
    if(state.mode==='off'){try{localStorage.removeItem(key)}catch{}}
    else safeSet(key,JSON.stringify(state));
  }
  function phase() {
    const h=new Date().getHours();
    return h<6||h>=20?'stars':h<8||h>=17?'dusk':'sun';
  }
  function weather(code,isDay) {
    if(code===0||code===1)return isDay?'sun':'stars';
    if([2,3,45,48].includes(code))return 'cloud';
    if([71,73,75,77,85,86].includes(code))return 'snow';
    if([51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(code))return 'rain';
    throw Error('Unknown weather');
  }
  function current() {
    if(state.mode==='day')return phase();
    if(state.mode==='city')return state.sky && Date.now()-state.at<6*lifetime?state.sky:'off';
    return state.mode;
  }
  function paint() {
    const kind=current();
    sky.hidden=kind==='off';
    sky.dataset.sky=kind;
    sky.classList.toggle('paused',document.hidden);
    repaint?.();
  }
  function abort(){
    clearTimeout(timer);flight?.abort();flight=null;
  }
  async function request(url,controller) {
    const stop=setTimeout(()=>controller.abort(),8500);
    try{
      const response=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
      if(!response.ok)throw Error('unavailable');
      return await response.json();
    }finally{clearTimeout(stop)}
  }
  function sync() {
    clearTimeout(timer);
    paint();
    if(document.hidden)return;
    if(state.mode==='day'){
      const now=new Date();
      timer=setTimeout(sync,(60-now.getMinutes())*60000-now.getSeconds()*1000+300);
      return;
    }
    if(state.mode==='city'&&!flight) {
      const wait=state.at ? state.at+lifetime-Date.now() : 0;
      if (wait>0 && wait<=lifetime)timer=setTimeout(sync,wait+150);
      else loadWeather();
    }
  }
  async function loadWeather(){
    if(!state.city||flight||document.hidden)return;
    const token=flight=new AbortController();
    const {lat,lon}=state.city;
    problem=false;
    repaint?.();
    try {
      const url=new URL('https://api.open-meteo.com/v1/forecast');
      url.search=new URLSearchParams({latitude:lat.toFixed(1),longitude:lon.toFixed(1),current:'temperature_2m,weather_code,is_day',forecast_days:1});
      const {current:data}=await request(url,token);
      if(token!==flight)return;
      if(!Number.isFinite(data?.temperature_2m)||![0,1].includes(data.is_day))throw Error('incomplete');
      const kind=weather(data.weather_code,data.is_day);
      Object.assign(state,{sky:kind,temp:Math.round(data.temperature_2m),at:Date.now()});
      save();
    }catch{if(token===flight)problem=true;}
    finally {
      if(token===flight) {
        flight=null;paint();
        if(!document.hidden)timer=setTimeout(sync,problem?5*60000:lifetime+150);
      }
    }
  }
  function choose(mode,city) {
    abort();
    problem=false;
    state=mode==='city'?{mode,city}:{mode};
    save();
    sync();
    if(mode!=='off')document.dispatchEvent(new Event('skyselected'));
    window.checkGlass?.();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)abort();sync()});
  window.addEventListener('pagehide',abort);
  window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
  window.addEventListener('online',()=>{if(problem)sync()});
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null){abort();problem=false;restore();sync()}});
  function build(box) {
    let search;
    const deck=element('div','sky-modes');
    const form=element('form','sky-form');
    const input=element('input','sky-input');
    input.type='search';input.placeholder=say('city');input.required=true;input.maxLength=64;
    input.setAttribute('aria-label',say('city'));input.autocomplete='off';
    const send=element('button','cabin-action cabin-primary',say('search'));send.type='submit';
    form.append(input,send);
    const info=element('div','sky-info');
    const details=element('span');
    details.setAttribute('role','status');
    const retry=button(say('retry'),()=>{clearTimeout(timer);loadWeather()});
    const forget=button(say('forget'),()=>select('off'));
    info.append(details,retry,forget);
    const results=element('div','sky-results');
    const status=element('div','cabin-hint sky-status');
    status.setAttribute('role','status');
    function stop() {
      search?.abort();search=null;send.disabled=false;status.textContent='';results.replaceChildren();
    }
    function select(mode,city) {
      stop();input.value='';
      choose(mode,city);
      if(mode==='city')forget.focus({preventScroll:true});
    }
    for(const mode of modes){
      const tile=button('',()=>select(mode),'sky-mode');
      tile.dataset.mode=mode;
      const preview=element('span','sky-preview');
      preview.dataset.sky=mode;
      tile.append(preview,element('span','',say(mode)));
      deck.append(tile);
    }
    const note=element('p','cabin-hint sky-privacy',say('privacy'));
    const source=element('p','cabin-hint sky-credit',say('credit')+' · ');
    for (const [name,url] of [['Open-Meteo','https://open-meteo.com/'],['GeoNames','https://www.geonames.org/'],['CC BY 4.0','https://creativecommons.org/licenses/by/4.0/']]){
      const link=externalLink('',url);
      link.textContent=name;source.append(link);
    }
    box.append(deck,element('h3','sky-heading',say('follow')),info,form,status,results,note,source);
    repaint=()=>{
      for(const el of deck.children) el.setAttribute('aria-pressed',String(state.mode===el.dataset.mode));
      info.hidden=state.mode!=='city';
      forget.hidden=info.hidden;
      retry.hidden=!problem||info.hidden;
      details.textContent='';
      if(state.city){
        const lines=[state.city.name];
        if(current()!=='off')lines.push(say(state.sky)+' '+state.temp+'°C',say('last')+' '+new Date(state.at).toLocaleTimeString(document.documentElement.lang,{hour:'2-digit',minute:'2-digit'}));
        if(flight)lines.push(say('waiting'));
        if(problem)lines.push(say('error'));
        details.textContent=lines.join(' · ');
      }
    };
    repaint();
    input.addEventListener('input',stop);
    form.onsubmit=async event=>{
      event.preventDefault();stop();
      const q=input.value.trim();
      if(!q){input.focus();return;}
      send.disabled=true;status.textContent=say('waiting');
      const ctrl=search=new AbortController();
      try{
        const url=new URL('https://geocoding-api.open-meteo.com/v1/search');
        url.search=new URLSearchParams({name:q,count:5,language:currentLang.split('-')[0],format:'json'});
        const data=await request(url,ctrl);
        if(search!==ctrl)return;
        for(const item of (data.results||[])) {
          if(typeof item.name!=='string')continue;
          const name=[...new Set([item.name,item.admin1,item.country].filter(s=>typeof s==='string'&&s))].join(' · ').slice(0,96);
          const city={name,lat:item.latitude,lon:item.longitude};
          if(!valid(city))continue;
          city.lat=+city.lat.toFixed(1);city.lon=+city.lon.toFixed(1);
          results.append(button(city.name,()=>select('city',city)));
        }
        status.textContent=results.childElementCount?'':say('none');
        results.firstElementChild?.focus();
      }catch{if(search===ctrl)status.textContent=say('error');}
      finally{if(search===ctrl){search=null;send.disabled=false}}
    };
    return ()=>{repaint=null;stop()};
  }
  restore();sync();
  Cabin.add('sky',{title:()=>say('title'),detail:()=>state.city?.name||say(state.mode),build,
    icon:'M6 18a4 4 0 1 1 0-8 6 6 0 0 1 12 1 3.5 3.5 0 1 1 0 7H6M4 3l1 2m6-4v2m8 0-2 2',
    color:'#047ab8',aliases:['天气','气象','城市','下雨','下雪','weather','snow','rain']});
})();