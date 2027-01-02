// 公开的只有静态首页截图。旧站脚本、统计和作者资料不会在访客浏览器里执行。
(() => {
  if (!window.Cabin) return;
  const { tr, button, icon } = Cabin;
  const shots = [
    ["1.0.0","1.0.0"],
    ["2.0.0","2.0.0"],
    ["2.1.0","2.1.0"],
    ["3.0.0","3.0.0"],
    ["3.1.0","3.1.0"],
    ["3.2.0","3.2.0"],
    ["3.3.0","3.3.0"],
    ["3.4.2","3.4.2"],
    ["3.5.19","3.5.19"],
    ["3.5.20","3.5.20"],
    ["3.5.21","3.5.21"],
    ["4.0.0","4.0.0"],
    ["4.1.0","4.1.0"],
    ["4.2.0","4.2.0"],
    ["4.2.1","4.2.1"],
    ["4.3.0","4.3.0"],
    ["4.4.0","4.4.0"],
    ["4.4.1","4.4.0"],
    ["4.4.2","4.4.0"],
    ["4.4.3","4.4.3"],
    ["4.5.0","4.5.0"],
    ["4.5.1","4.5.0"],
    ["5.0.0","5.0.0"],
    ["5.0.1","5.0.1"],
    ["5.0.2","5.0.2"],
    ["5.0.3","5.0.3"],
    ["5.0.4","5.0.4"],
    ["5.1.0","5.1.0"],
    ["5.1.1","5.1.1"],
    ["5.2.0","5.2.0"],
    ["5.3.0","5.2.0"],
    ["5.3.1","5.2.0"],
    ["5.4.0","5.1.1"],
    ["5.5.0","5.2.0"],
    ["5.5.1","5.5.1"],
    ["5.5.2","5.5.2"],
    ["5.6.0","5.6.0"],
    ["5.6.1","5.6.1"],
    ["5.7.0","5.7.0"],
    ["5.8.0","5.8.0"],
    ["5.8.1","5.8.1"],
    ["5.9.0","5.9.0"],
    ["5.10.0","5.10.0"],
    ["5.10.1","5.10.0"],
    ["5.11.0","5.11.0"],
    ["5.12.0","5.12.0"],
    ["5.13.0","5.13.0"],
    ["5.14.0","5.14.0"],
    ["5.15.0","5.15.0"],
    ["5.15.1","5.15.1"],
    ["5.16.0","5.15.0"],
    ["5.17.0","5.17.0"],
    ["5.18.0","5.18.0"],
    ["5.19.0","5.19.0"],
    ["6.0.0","6.0.0"],
    ["6.1.0","6.1.0"],
    ["6.1.1","6.1.1"],
    ["6.2.0","6.2.0"],
    ["6.2.1","6.2.1"],
    ["6.2.2","6.2.2"],
    ["6.2.3","6.2.3"],
    ["6.4.0","6.4.0"],
    ["6.4.1","6.4.0"],
    ["6.4.2","6.4.0"],
    ["6.5.0","6.5.0"],
    ["6.6.0","6.6.0"],
    ["6.6.1","6.6.1"],
    ["6.7.0","6.7.0"],
    ["6.8.0","6.8.0"],
    ["7.0.0","7.0.0"],
    ["7.1.0","7.1.0"],
    ["7.2.0","7.2.0"],
    ["7.2.1","7.2.1"],
    ["7.2.2","7.2.2"]
  ];
  const count = shots.length;
  const words = {
    title:['小站时光机','小站時光機','Time machine','タイムマシン','타임머신','Machine à remonter le temps'],
    intro:['对比 {n} 个版本','比較 {n} 個版本','Compare {n} versions','全 {n} 版から選んで比較','{n}개 버전 비교','Comparer {n} versions'],
    browse:['时间轴','時間軸','Timeline','タイムライン','타임라인','Chronologie'],
    compare:['双屏对比','雙畫面對照','Compare','比較','비교','Comparer'],
    select:['选择版本','選擇版本','Version','バージョン','버전 선택','Version'],
    left:['左侧版本','左側版本','Left version','左のバージョン','왼쪽 버전','Version de gauche'],
    right:['右侧版本','右側版本','Right version','右のバージョン','오른쪽 버전','Version de droite'],
    swap:['左右互换','左右對調','Swap sides','左右を入れ替え','좌우 바꾸기','Inverser les côtés'],
    prev:['上一版','上一版','Previous version','前のバージョン','이전 버전','Version précédente'],
    next:['下一版','下一版','Next version','次のバージョン','다음 버전','Version suivante'],
    full:['打开原图','開啟原圖','Full size','原寸表示','원본 크기','Taille réelle'],
    drag:['左右拖动中线对比，也能用方向键。','左右拖動中線對照，也可用方向鍵。','Drag the divider or use the arrow keys.','境界をドラッグするか、矢印キーで比較できます。','가운데 선을 드래그하거나 방향키로 비교해 보세요.','Faites glisser la ligne ou utilisez les flèches.'],
    same:['这两版的首页截图相同，换一版试试。','兩版的首頁截圖相同，換一版試試。','These versions share the same home image. Try another.','この 2 版の画像は同じです。別の版もお試しください。','홈 화면이 같아요. 다른 버전을 선택해 보세요.','Ces deux versions ont la même image. Essayez-en une autre.'],
    error:['这张截图没加载出来','此截圖無法載入','Could not load this image','画像を読み込めません','이미지를 불러올 수 없어요','Image indisponible'],
    retry:['重试','再試一次','Retry','再試行','다시 시도','Réessayer'],
    offline:['旧版首页静态快照 · 署名统一为 curious-guoguo','舊版首頁靜態快照 · 署名統一為 curious-guoguo','Archived home screens · credited to curious-guoguo','過去のホーム画面 · 表示名は curious-guoguo に統一','홈 화면 기록 · 표시 이름은 curious-guoguo로 통일','Captures des anciennes pages · signature curious-guoguo']
  };
  const say = key => tr(words[key]).replace('{n}', count);
  const clock = 'M3 4v6h6M3.3 10a9 9 0 1 1 1.8 7.8M12 7v5l3 2';
  const file = i => 'assets/archive/' + shots[i][1] + '.webp';
  const label = i => 'v' + shots[i][0];
  function caption(i) {
    const version = shots[i][0];
    const entry = (SITE_DATA.releases || []).find(r => r.version === version);
    if (entry) return tx(entry.text).title;
    const [major, minor] = version.split('.');
    const rows = [...document.querySelectorAll('.timeline li')];
    const match = value => rows.find(row => row.querySelector('strong').textContent === value);
    const row = match(major + '.' + minor) || match(major + '.0');
    return row?.querySelector('span').textContent || label(i);
  }
  function glyph(key, d, fn) {
    const b = button('',fn,'cabin-round dialog-round');
    b.dataset.hint = say(key);
    b.setAttribute('aria-label',b.dataset.hint);
    b.append(icon(d));
    return b;
  }
  function range(max, name) {
    const input = element('input');
    input.type = 'range';
    input.min = '0';
    input.max = max;
    input.setAttribute('aria-label', say(name));
    return input;
  }
  function picker(name, choose) {
    const node = element('select');
    node.setAttribute('aria-label', say(name));
    shots.forEach((row,i) => node.add(new Option(label(i),i)));
    node.onchange = () => choose(Number(node.value));
    return node;
  }
  let compare = true, a = 1, b = count - 1, split = 50;
  function build(box) {
    const head = element('div','machine-head');
    const choices = element('div','machine-tabs');
    const gallery = button(say('browse'), () => mode(false));
    const both = button(say('compare'), () => mode(true));
    choices.append(gallery,both);
    const total = element('span','machine-count');
    head.append(choices,total);

    const bar = element('div','machine-tools');
    const prev = glyph('prev','M14 6l-6 6 6 6', () => select(a - 1));
    const next = glyph('next','M10 6l6 6-6 6', () => select(a + 1));
    const first = picker('left', select);
    const second = picker('right', i => { b = i; update(); Motion.reveal(description.lastChild,1); });
    const swap = glyph('swap','M3 8h18l-4-4M21 16H3l4 4', () => {
      [a,b]=[b,a]; update();
      Motion.pop(swap.firstChild,12);
      Motion.reveal(description.firstChild,1);
      Motion.reveal(description.lastChild,-1);
    });
    const full = externalLink('cabin-action',file(a));
    full.append(icon('M14 4h6v6M20 4l-9 9M9 5H4v15h15v-5'),element('span','',say('full')));
    bar.append(prev,first,next,swap,second,full);
    const view = element('div','machine-view');
    const left = element('img','machine-left'), right = element('img','machine-right');
    const separator = element('div','machine-divider');
    separator.append(icon('M9 7l-5 5 5 5M15 7l5 5-5 5'));
    const handle = range(100,'drag');
    handle.className = 'machine-split';
    const errors = element('div','machine-error');
    const retry = button(say('retry'), () => {
      for (const img of [left,right]) if (!img.hidden && img.complete && !img.naturalWidth) img.src = img.src;
      errors.hidden = true;
    });
    errors.append(element('span','',say('error')),retry);
    function checkImages() {
      const active = compare ? [left,right] : [left];
      errors.hidden = !active.some(el => el.complete && !el.naturalWidth);
      view.classList.toggle('pending', active.some(el => !el.complete));
    }
    for (const img of [left,right]) {
      img.draggable = false;
      img.width = 1280;
      img.height = 800;
      img.onload = img.onerror = checkImages;
    }
    function assign(img, i) {
      img.alt = label(i) + ' · ' + caption(i);
      if (img.getAttribute('src') !== file(i)) img.src = file(i);
    }
    function move() {
      view.style.setProperty('--split',split+'%');
      handle.value = split;
      handle.setAttribute('aria-valuetext', label(a)+' '+split+'%, '+label(b)+' '+(100 - split)+'%');
    }
    handle.oninput = () => { split = Number(handle.value); move(); };
    handle.onchange = () => {
      if (compare && a !== b) document.dispatchEvent(new Event('versioncompare'));
    };
    view.append(right,left,separator,handle,errors);
    const description = element('div','machine-desc');
    description.setAttribute('aria-live','polite');
    const hint = element('p','cabin-hint');
    const strip = element('div','machine-strip');
    const position = range(count - 1,'browse');
    position.className = 'machine-position';
    position.oninput = () => select(Number(position.value),false);
    const marks = element('div','machine-marks');
    const stops = ['1.0.0','2.0.0','3.0.0','4.0.0','4.5.0','5.0.0',shots[count-1][0]];
    const pins = [];
    for (const v of stops) {
      const i = shots.findIndex(row => row[0] === v);
      if (i < 0) continue;
      const pin = button(v.replace(/\.0$/, ''), () => select(i),'machine-mark');
      pin.dataset.hint = label(i) + ' · ' + caption(i);
      pin.setAttribute('aria-label',pin.dataset.hint);
      pin.dataset.index = i;
      pins.push(pin);
      marks.append(pin);
    }
    strip.append(position,marks);
    box.append(head,bar,view,description,strip,hint,element('p','machine-credit',say('offline')));

    function select(i, animate = true) {
      const old = a;
      a = Math.min(count - 1, Math.max(0,i));
      update();
      if (animate && old !== a) Motion.reveal(description.firstChild,Math.sign(a-old));
    }
    function update() {
      first.value = a; second.value = b;
      prev.disabled = a === 0;
      next.disabled = a === count - 1;
      total.textContent = compare ? say('intro') : (a+1) + ' / ' + count;
      full.href = file(a);
      assign(left,a);
      if (compare) assign(right,b);
      checkImages();
      move();
      description.replaceChildren();
      const add = i => {
        const item = element('p');
        item.append(element('strong','',label(i)),document.createTextNode(caption(i)));
        description.append(item);
      };
      add(a);
      if (compare) add(b);
      hint.textContent = say(file(a) === file(b) ? 'same' : 'drag');
      position.value = a;
      position.setAttribute('aria-valuetext',label(a));
      for (const pin of pins) pin.setAttribute('aria-pressed', Number(pin.dataset.index) === a ? 'true':'false');
    }
    function mode(on) {
      const changed = on !== compare;
      compare = on;
      gallery.setAttribute('aria-pressed', String(!on));
      both.setAttribute('aria-pressed', String(on));
      prev.hidden = next.hidden = strip.hidden = full.hidden = on;
      swap.hidden = second.hidden = right.hidden = separator.hidden = handle.hidden = hint.hidden = !on;
      first.setAttribute('aria-label',say(on ? 'left':'select'));
      view.classList.toggle('comparing',on);
      description.classList.toggle('comparing',on);
      update();
      if (changed) {
        Motion.reveal(bar,on ? 1 : -1);
        Motion.reveal(description);
      }
    }
    mode(compare);
    return () => { for (const img of [left,right]) img.onload = img.onerror = null; };
  }
  Cabin.add('machine', { title:()=>say('title'), detail:()=>say('intro'), icon:clock,
    color:'#7454db', aliases:['旧版','版本对比','历史','时间轴','archive','time machine','时光机'],build });
})();
