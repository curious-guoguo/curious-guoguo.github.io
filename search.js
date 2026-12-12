/* =========================================================
   search.js —— 增强层二：站内搜索 + 卡片图标兜底（3.5.1 搜索入口与设置同款胶囊）
   Ctrl / ⌘ + K、/ 或点齿轮旁的「搜索」胶囊打开（手机上在「站内收藏」卡右端）；
   输入后列出匹配的站点（标题、网址和当前语言的说明文字都参与），
   回车或点一下跳过去并让那张卡闪一下。
   空搜索时先把最近打开的几个排在前面。
   顺带兜一层：卡片 favicon 抓不到时换成域名首字母色块。
   ========================================================= */

(function injectSearchStyle() {
  if (document.getElementById('searchStyle')) return;
  const st = document.createElement('style');
  st.id = 'searchStyle';
  st.textContent = `
/* 搜索入口：默认是卡内小胶囊，挪到齿轮旁边时换成更高的胶囊 */
.ps-open{display:inline-flex;align-items:center;gap:6px;height:27px;
  margin-left:2px;padding:0 11px 0 9px;border-radius:999px;cursor:pointer;
  border:1px solid rgba(150,190,255,.45);background:rgba(110,155,255,.24);
  color:#eaf2ff;font:inherit;font-size:.75rem;font-weight:600;letter-spacing:.04em;
  transition:color .2s ease,background .2s ease,border-color .2s ease;}
.ps-open svg{width:15px;height:15px;flex:0 0 auto;}
.ps-open:hover{color:#fff;background:rgba(130,175,255,.4);border-color:rgba(185,212,255,.7);}
.ps-open:active{background:rgba(150,190,255,.5);}
.ps-open:focus-visible{outline:2px solid rgba(150,180,255,.7);outline-offset:2px;}
/* 贴在齿轮旁时完全照设置胶囊的配方：同底色、同描边、同模糊、同投影、同圆角 */
.ps-open.ps-fixed{position:fixed;z-index:60;margin:0;left:0;top:0;height:50px;min-width:96px;
  gap:8px;padding:0 16px;font-size:.8rem;letter-spacing:.06em;border-radius:23px;
  color:#fff;background:rgba(255,255,255,.08);
  -webkit-backdrop-filter:blur(24px) saturate(180%);backdrop-filter:blur(24px) saturate(180%);
  border-color:rgba(255,255,255,.15);
  box-shadow:0 10px 30px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.35);}
.ps-open.ps-fixed:hover{background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.26);}

/* 「随便逛逛」也挪到这条顶栏：和齿轮、搜索同一颗胶囊 */
body .polish-dice.ps-top{position:fixed;z-index:60;margin:0;display:inline-flex;align-items:center;justify-content:center;
  height:50px;min-width:118px;padding:0 18px;border-radius:23px;
  border:1px solid rgba(255,255,255,.15);border-bottom:1px solid rgba(255,255,255,.15);
  background:rgba(255,255,255,.08);color:#fff;font:inherit;font-size:.8rem;font-weight:600;letter-spacing:.06em;
  -webkit-backdrop-filter:blur(24px) saturate(180%);backdrop-filter:blur(24px) saturate(180%);
  box-shadow:0 10px 30px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.35);}
body .polish-dice.ps-top:hover{color:#fff;background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.26);transform:none;}
body .polish-dice.ps-top:active{transform:scale(.97);}
body .polish-dice.ps-top:focus-visible{outline-offset:3px;border-radius:23px;}
html[data-theme="light"] body .polish-dice.ps-top{background:rgba(255,255,255,.58);border-color:rgba(255,255,255,.85);color:#1e3a6a;
  -webkit-backdrop-filter:blur(28px) saturate(200%);backdrop-filter:blur(28px) saturate(200%);
  box-shadow:0 20px 60px rgba(80,110,180,.14),0 4px 16px rgba(80,110,180,.06),
    inset 0 1px 0 #fff,inset 0 -1px 0 rgba(180,200,240,.22);}
html[data-theme="light"] body .polish-dice.ps-top:hover{background:rgba(255,255,255,.74);color:#16223a;}
.polish-panel-dice.ps-host-hidden{display:none;}

/* 搜索面板：和两张小卡同一套液态玻璃，只压一层暗底把页面退后 */
.polish-search{position:fixed;inset:0;z-index:9999;display:none;
  align-items:flex-start;justify-content:center;padding:13vh 20px 20px;
  background:rgba(4,7,14,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);}
.polish-search.on{display:flex;}
.ps-box{width:min(600px,100%);max-height:70vh;display:flex;flex-direction:column;overflow:hidden;
  border-radius:20px;background:rgba(20,26,44,.96);
  border:1px solid rgba(255,255,255,.14);
  box-shadow:0 30px 80px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.28);}
.ps-row{display:flex;align-items:center;gap:10px;padding:.85rem 1rem;
  border-bottom:1px solid rgba(255,255,255,.08);}
.ps-filters{display:flex;align-items:center;gap:6px;padding:.5rem 1rem .55rem;
  overflow-x:auto;border-bottom:1px solid rgba(255,255,255,.06);scrollbar-width:none;}
.ps-filters::-webkit-scrollbar{display:none;}
.ps-filter{appearance:none;flex:0 0 auto;padding:2px 9px;border-radius:999px;cursor:pointer;
  border:1px solid rgba(255,255,255,.12);background:transparent;
  color:rgba(200,218,255,.55);font:inherit;font-size:.72rem;letter-spacing:.02em;white-space:nowrap;}
.ps-filter:hover{color:rgba(235,245,255,.9);border-color:rgba(255,255,255,.24);}
.ps-filter.on{color:#fff;background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.22);}
.ps-filter:focus-visible{outline:2px solid rgba(150,180,255,.7);outline-offset:1px;}
.ps-filter .ps-count{font-size:.66rem;opacity:.55;font-variant-numeric:tabular-nums;}
.ps-ico{width:17px;height:17px;flex:0 0 auto;color:rgba(200,218,255,.45);}
.ps-input{flex:1 1 auto;min-width:0;border:0;background:none;outline:none;
  font:inherit;font-size:.95rem;color:#e6efff;letter-spacing:.01em;}
.ps-input::placeholder{color:rgba(200,218,255,.36);}
.ps-kbd{flex:0 0 auto;font-size:.68rem;letter-spacing:.06em;color:rgba(200,218,255,.4);
  border:1px solid rgba(255,255,255,.14);border-radius:5px;padding:1px 5px;}
.ps-list{overflow-y:auto;padding:.4rem;}
.ps-item{display:flex;align-items:baseline;gap:.6rem;padding:.52rem .7rem;border-radius:10px;
  cursor:pointer;}
.ps-item .ps-title{flex:1 1 auto;font-size:.9rem;color:rgba(226,238,255,.9);
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.ps-hl{color:#fff;font-weight:650;background:none;}
.ps-item .ps-sec{flex:0 0 auto;font-size:.72rem;color:rgba(200,218,255,.38);letter-spacing:.03em;}
.ps-item .ps-sec.is-recent{color:rgba(158,200,255,.8);}
.ps-item.on{background:rgba(255,255,255,.08);}
.ps-item.on .ps-sec{color:rgba(200,218,255,.6);}
.ps-none{padding:1rem .7rem;font-size:.86rem;color:rgba(200,218,255,.45);}
.ps-tip{padding:.5rem 1rem .7rem;font-size:.72rem;color:rgba(200,218,255,.34);
  border-top:1px solid rgba(255,255,255,.06);}
html[data-theme="light"] .ps-open{color:#1a3a6a;background:rgba(90,140,220,.16);
  border-color:rgba(60,110,180,.35);}
html[data-theme="light"] .ps-open:hover{color:#0d1a2c;background:rgba(90,140,220,.28);border-color:rgba(60,110,180,.55);}
html[data-theme="light"] .ps-open.ps-fixed{background:rgba(255,255,255,.58);border-color:rgba(255,255,255,.85);
  color:#1e3a6a;-webkit-backdrop-filter:blur(28px) saturate(200%);backdrop-filter:blur(28px) saturate(200%);
  box-shadow:0 20px 60px rgba(80,110,180,.14),0 4px 16px rgba(80,110,180,.06),
    inset 0 1px 0 #fff,inset 0 -1px 0 rgba(180,200,240,.22);}
html[data-theme="light"] .ps-open.ps-fixed:hover{background:rgba(255,255,255,.74);border-color:#fff;}
html[data-theme="light"] .polish-search{background:rgba(232,238,248,.6);}
html[data-theme="light"] .ps-box{background:rgba(255,255,255,.97);
  border-color:rgba(255,255,255,.9);
  box-shadow:0 26px 70px rgba(60,90,140,.22), inset 0 1px 0 rgba(255,255,255,1);}
html[data-theme="light"] .ps-row{border-bottom-color:rgba(40,70,110,.1);}
html[data-theme="light"] .ps-filters{border-bottom-color:rgba(40,70,110,.08);}
html[data-theme="light"] .ps-filter{color:rgba(50,70,105,.58);border-color:rgba(40,70,110,.14);}
html[data-theme="light"] .ps-filter:hover{color:#16223a;border-color:rgba(40,70,110,.28);}
html[data-theme="light"] .ps-filter.on{color:#16223a;background:rgba(40,80,140,.08);border-color:rgba(40,70,110,.2);}
html[data-theme="light"] .ps-filter .ps-count{opacity:.48;}
html[data-theme="light"] .ps-input{color:#16223a;}
html[data-theme="light"] .ps-input::placeholder{color:rgba(50,70,105,.4);}
html[data-theme="light"] .ps-kbd{color:rgba(50,70,105,.45);border-color:rgba(40,70,110,.16);}
html[data-theme="light"] .ps-item .ps-title{color:#1b2b47;}
html[data-theme="light"] .ps-hl{color:#123;}
html[data-theme="light"] .ps-item .ps-sec{color:rgba(50,70,105,.45);}
html[data-theme="light"] .ps-item .ps-sec.is-recent{color:rgba(40,100,190,.8);}
html[data-theme="light"] .ps-item.on{background:rgba(40,80,140,.08);}
html[data-theme="light"] .ps-none{color:rgba(50,70,105,.5);}
html[data-theme="light"] .ps-tip{color:rgba(50,70,105,.4);border-top-color:rgba(40,70,110,.08);}
@media (max-width:560px){
  .polish-search{padding-top:9vh;}
  .ps-filter{padding-left:6px;padding-right:6px;}
  .ps-item .ps-sec{display:none;}
}
/* 窄屏把文字收起来，只留图标（边框还在，仍然看得出是按钮） */
@media (max-width:720px){
  .ps-open{width:26px;padding:0;justify-content:center;}
  .ps-open-t{display:none;}
  .ps-open.ps-fixed{min-width:0;width:42px;height:42px;padding:0;justify-content:center;border-radius:21px;}
}
/* 面板打开时把后面的页面冻住，滚轮不会带着背景跑 */
html.ps-lock,html.ps-lock body{overflow:hidden;}`;
  document.head.appendChild(st);
})();

(function initSiteSearch() {
  const T = {
    zh:      { ph: '搜索站里的站点…', none: '没找到，换个词试试', tip: '{n} 个结果 · ↑ ↓ 选 · Enter 打开 · Esc 关', shown: '显示前 {m} 个', label: '搜索', recent: '最近打开', all: '全部' },
    'zh-TW': { ph: '搜尋站裡的站點…', none: '沒找到，換個詞試試', tip: '{n} 個結果 · ↑ ↓ 選 · Enter 打開 · Esc 關', shown: '顯示前 {m} 個', label: '搜尋', recent: '最近打開', all: '全部' },
    en:      { ph: 'Search the sites…', none: 'Nothing here. Try another word.', tip: '{n} results · ↑ ↓ pick · Enter open · Esc close', shown: 'showing {m}', label: 'Search', recent: 'Recent', all: 'All' },
    ja:      { ph: 'サイトを検索…', none: '見つかりません。別の言葉で', tip: '{n} 件 · ↑ ↓ 選択 · Enter 開く · Esc 閉じる', shown: '先頭{m}件を表示', label: '検索', recent: '最近', all: 'すべて' },
    ko:      { ph: '사이트 검색…', none: '찾지 못했어요. 다른 단어로', tip: '{n}개 결과 · ↑ ↓ 선택 · Enter 열기 · Esc 닫기', shown: '상위 {m}개 표시', label: '검색', recent: '최근', all: '전체' },
    fr:      { ph: 'Chercher un site…', none: 'Rien trouvé. Essayez un autre mot.', tip: '{n} résultats · ↑ ↓ choisir · Enter ouvrir · Esc fermer', shown: '{m} premiers affichés', label: 'Rechercher', recent: 'Récent', all: 'Tout' },
  };
  const SECTIONS = ['arcade', 'tools', 'links'];
  const FALLBACK = { arcade: '游乐场', tools: '百宝箱', links: '友情链接' };
  const MAX = 8;

  const lang = () => {
    try {
      const l = (typeof currentLang === 'string') ? currentLang : 'zh';
      return T[l] ? l : 'zh';
    } catch (_) { return 'zh'; }
  };
  const tr = (k) => (T[lang()] || T.zh)[k];
  const tipText = (n) => tr('tip').replace('{n}', String(n));
  const sectionName = (k) => {
    try { const s = t('nav_' + k); if (s && s !== 'nav_' + k) return s; } catch (_) {}
    return FALLBACK[k] || k;
  };
  const titleOf = (c) => {
    if (typeof c.title === 'string') return c.title;
    if (c.title) return c.title[lang()] || c.title.zh || '';
    return '';
  };
  // 说明文字也跟着当前语言走，搜索时能按中文 / 英文描述找站点
  const descOf = (c) => {
    if (!c || !c.desc) return '';
    if (typeof c.desc === 'string') return c.desc;
    return c.desc[lang()] || c.desc.zh || c.desc.en || '';
  };

  // 最近打开：只记 URL 与分区，标题每次按当前语言现取
  const RECENT_KEY = 'site_recent';
  const RECENT_MAX = 5;
  function readRecent() {
    try {
      const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      return Array.isArray(raw) ? raw.filter((x) => x && (x.u || x.t)) : [];
    } catch (_) { return []; }
  }
  function markRecent(it) {
    try {
      if (!it) return;
      const key = it.url || it.title;
      const list = readRecent().filter((x) => (x.u || x.t) !== key);
      list.unshift({ u: it.url || '', t: it.title, s: it.section });
      localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, RECENT_MAX)));
    } catch (_) {}
  }
  // 全部站点摊平成一维，带上所属合集
  function pool() {
    const out = [];
    let cards = {};
    try { cards = (typeof SITE_DATA !== 'undefined' && SITE_DATA.cards) ? SITE_DATA.cards : {}; } catch (_) {}
    SECTIONS.forEach((k) => {
      (cards[k] || []).forEach((c) => {
        const title = titleOf(c);
        if (!title) return;
        out.push({ section: k, title, url: c.url || '', desc: descOf(c) });
      });
    });
    return out;
  }

  let refs = null;
  let items = [];
  let cursor = 0;
  let filter = 'all';

  function buildOverlay() {
    const wrap = document.createElement('div');
    wrap.className = 'polish-search';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.innerHTML =
      '<div class="ps-box">' +
        '<div class="ps-row">' +
          '<svg class="ps-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
            'stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><line x1="16.5" y1="16.5" x2="21" y2="21"></line></svg>' +
          '<input class="ps-input" type="text" autocomplete="off" spellcheck="false" />' +
          '<span class="ps-kbd">esc</span>' +
        '</div>' +
        '<div class="ps-filters" role="group"></div>' +
        '<div class="ps-list" role="listbox"></div>' +
        '<div class="ps-tip"></div>' +
      '</div>';
    document.body.appendChild(wrap);

    const input = wrap.querySelector('.ps-input');
    const list = wrap.querySelector('.ps-list');
    const tip = wrap.querySelector('.ps-tip');
    const filters = wrap.querySelector('.ps-filters');

    ['all'].concat(SECTIONS).forEach((key) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ps-filter';
      b.dataset.sec = key;
      b.addEventListener('click', () => {
        filter = key;
        syncFilters();
        render(input.value);
        input.focus({ preventScroll: true });
      });
      filters.appendChild(b);
    });

    input.addEventListener('input', () => render(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); if (items[cursor]) openItem(items[cursor]); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
    });
    wrap.addEventListener('mousedown', (e) => { if (e.target === wrap) close(); });
    list.addEventListener('click', (e) => {
      const row = e.target && e.target.closest ? e.target.closest('.ps-item') : null;
      if (!row) return;
      const i = Number(row.dataset.i);
      if (items[i]) openItem(items[i]);
    });

    refs = { wrap, input, list, tip, filters };
    syncFilters();
  }

  function syncFilters() {
    if (!refs || !refs.filters) return;
    const counts = { all: 0 };
    SECTIONS.forEach((k) => { counts[k] = 0; });
    pool().forEach((it) => {
      counts.all += 1;
      if (counts[it.section] !== undefined) counts[it.section] += 1;
    });
    Array.from(refs.filters.children).forEach((b) => {
      const key = b.dataset.sec;
      b.textContent = '';
      b.appendChild(document.createTextNode((key === 'all' ? tr('all') : sectionName(key)) + ' '));
      const c = document.createElement('span');
      c.className = 'ps-count';
      c.textContent = String(counts[key] || 0);
      b.appendChild(c);
      const on = filter === key;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  // 命中字母加粗提亮，扫一眼就知道为什么列出来
  function paint(el, text, key) {
    el.textContent = '';
    if (!key) { el.textContent = text; return; }
    const low = text.toLowerCase();
    const at = low.indexOf(key);
    if (at < 0) { el.textContent = text; return; }
    el.appendChild(document.createTextNode(text.slice(0, at)));
    const m = document.createElement('span');
    m.className = 'ps-hl';
    m.textContent = text.slice(at, at + key.length);
    el.appendChild(m);
    el.appendChild(document.createTextNode(text.slice(at + key.length)));
  }

  function render(q) {
    const all = pool().filter((it) => filter === 'all' || it.section === filter);
    const key = (q || '').trim().toLowerCase();
    let total = 0;
    if (key) {
      items = all.filter((it) => it.title.toLowerCase().indexOf(key) >= 0 ||
        it.url.toLowerCase().indexOf(key) >= 0 ||
        it.desc.toLowerCase().indexOf(key) >= 0);
      total = items.length;
    } else {
      // 空搜索先给最近打开，再用其余站点补满，不额外加分组的视觉噪音
      const byUrl = new Map(all.map((x) => [x.url, x]));
      const seen = new Set();
      items = [];
      readRecent().forEach((r) => {
        const hit = byUrl.get(r.u) || all.find((x) => x.title === r.t);
        if (hit && !seen.has(hit.url)) {
          seen.add(hit.url);
          items.push({ section: hit.section, title: hit.title, url: hit.url, recent: true });
        }
      });
      all.forEach((x) => {
        if (items.length >= MAX || seen.has(x.url)) return;
        seen.add(x.url);
        items.push(x);
      });
      total = Math.min(items.length, MAX);
      items = items.slice(0, MAX);
    }
    // 标题命中优先于说明文字命中；前缀再优先，短标题靠前
    if (key) {
      const score = (it) => {
        const title = it.title.toLowerCase();
        if (title === key) return 0;
        if (title.indexOf(key) === 0) return 1;
        if (title.indexOf(key) >= 0) return 2;
        if (it.url.toLowerCase().indexOf(key) >= 0) return 3;
        return 4;
      };
      items.sort((a, b) => {
        return score(a) - score(b) || a.title.length - b.title.length;
      });
    }
    items = items.slice(0, MAX);
    cursor = 0;
    const more = total > items.length ? ' · ' + tr('shown').replace('{m}', String(items.length)) : '';
    refs.tip.textContent = tipText(total) + more;
    refs.list.innerHTML = '';
    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'ps-none';
      empty.textContent = tr('none');
      refs.list.appendChild(empty);
      return;
    }
    items.forEach((it, i) => {
      const row = document.createElement('div');
      row.className = 'ps-item' + (i === 0 ? ' on' : '');
      row.dataset.i = String(i);
      row.setAttribute('role', 'option');
      const name = document.createElement('span');
      name.className = 'ps-title';
      paint(name, it.title, key);
      const sec = document.createElement('span');
      sec.className = 'ps-sec' + (it.recent ? ' is-recent' : '');
      sec.textContent = it.recent ? tr('recent') : sectionName(it.section);
      row.appendChild(name);
      row.appendChild(sec);
      // 鼠标划过也跟着走，和键盘上下选同一套高亮
      row.addEventListener('mouseenter', () => {
        cursor = i;
        Array.from(refs.list.children).forEach((el, k) => el.classList.toggle('on', k === i));
      });
      refs.list.appendChild(row);
    });
  }

  function move(d) {
    if (!items.length) return;
    cursor = (cursor + d + items.length) % items.length;
    Array.from(refs.list.children).forEach((el, i) => el.classList.toggle('on', i === cursor));
    const on = refs.list.children[cursor];
    if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
  }

  function openItem(it) {
    markRecent(it);
    close();
    const target = '#' + it.section;
    if (location.hash !== target) location.hash = target;
    setTimeout(() => {
      const body = document.querySelector('.slide.active .slide-body');
      if (!body) return;
      const hit = Array.from(body.querySelectorAll('.link-card'))
        .find((el) => el.textContent.indexOf(it.title) >= 0);
      if (!hit) return;
      hit.scrollIntoView({ block: 'center', behavior: 'smooth' });
      hit.classList.add('polish-hit');
      setTimeout(() => hit.classList.remove('polish-hit'), 1700);
    }, 620);
  }

  function open() {
    if (!refs) buildOverlay();
    filter = 'all';
    refs.input.placeholder = tr('ph');
    syncFilters();
    refs.tip.textContent = tipText(0);
    refs.input.value = '';
    render('');
    refs.wrap.classList.add('on');
    document.documentElement.classList.add('ps-lock');
    setTimeout(() => refs.input.focus({ preventScroll: true }), 30);
  }

  function close() {
    if (!refs) return;
    refs.wrap.classList.remove('on');
    refs.input.blur();
    document.documentElement.classList.remove('ps-lock');
  }

  // 快捷键：Ctrl / ⌘ + K 开关
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      if (refs && refs.wrap.classList.contains('on')) close();
      else open();
      return;
    }
    if (e.key === 'Escape' && refs && refs.wrap.classList.contains('on')) close();
  }, true);

  // 单个 / 也能开搜索（在输入框里打字时不抢）
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const el = e.target;
    if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
    if (refs && refs.wrap.classList.contains('on')) return;
    e.preventDefault();
    open();
  }, true);

  // 入口：桌面贴在设置齿轮右边，手机仍放在「站内收藏」卡里；两边都只在首页出现
  let btnEl = null;
  let syncTimer = null;

  function paintBtn() {
    if (!btnEl) return;
    btnEl.setAttribute('aria-label', tr('label') + ' (Ctrl+K)');
    btnEl.title = tr('label') + ' · Ctrl / ⌘ + K';
    const t = btnEl.querySelector('.ps-open-t');
    if (t) t.textContent = tr('label');
  }

  function createButton() {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ps-open';
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><line x1="16.5" y1="16.5" x2="21" y2="21"></line></svg>' +
      '<span class="ps-open-t"></span>';
    btn.addEventListener('click', open);
    btnEl = btn;
    paintBtn();
    return btn;
  }

  // 桌面：按齿轮的位置算坐标，跟着齿轮走，不写死像素
  function placeFixed() {
    const menu = document.getElementById('settingsMenu');
    const icon = menu && menu.querySelector('.settings-icon');
    if (!menu || !icon) return false;
    if (btnEl.parentNode !== document.body) document.body.appendChild(btnEl);
    btnEl.classList.add('ps-fixed');
    const r = menu.getBoundingClientRect();
    const ir = icon.getBoundingClientRect();
    if (!r.width || !ir.height) return false;
    btnEl.style.left = Math.round(r.right + 10) + 'px';
    btnEl.style.top = Math.round(ir.top + ir.height / 2 - btnEl.offsetHeight / 2) + 'px';
    return true;
  }

  // 窄屏：设置齿轮藏起来了，就退回「站内收藏」卡右端
  function placeInCard() {
    const stats = document.querySelector('.polish-panel-stats');
    if (!stats) return false;
    if (btnEl.parentNode !== stats) stats.appendChild(btnEl);
    btnEl.classList.remove('ps-fixed');
    btnEl.style.left = '';
    btnEl.style.top = '';
    return true;
  }

  // 「随便逛逛」：桌面跟着顶栏排到搜索右边，窄屏放回它自己的小卡
  let diceBtn = null;
  let diceHost = null;

  function mountDice() {
    const host = document.querySelector('.polish-panel-dice');
    // 从桌面缩回窄屏时，按钮已经被挪到 body，host 里找不到它；
    // 这时要认住已有的 diceBtn，才能把它放回卡里，而不是让卡空着、按钮留在屏外。
    const d = (host && host.querySelector('.polish-dice')) || diceBtn;
    if (!host || !d) return false;
    diceHost = host;
    diceBtn = d;
    return true;
  }

  function placeDiceTop() {
    if (!mountDice() || !btnEl) return false;
    if (diceBtn.parentNode !== document.body) document.body.appendChild(diceBtn);
    diceBtn.classList.add('ps-top');
    diceHost.classList.add('ps-host-hidden');
    const r = btnEl.getBoundingClientRect();
    if (!r.width) return false;
    diceBtn.style.left = Math.round(r.right + 10) + 'px';
    diceBtn.style.top = Math.round(r.top) + 'px';
    return true;
  }

  function placeDiceInCard() {
    if (!mountDice()) return false;
    if (diceBtn.parentNode !== diceHost) diceHost.insertBefore(diceBtn, diceHost.firstChild);
    diceBtn.classList.remove('ps-top');
    diceBtn.style.left = '';
    diceBtn.style.top = '';
    if (diceHost) diceHost.classList.remove('ps-host-hidden');
    return true;
  }

  function sync() {
    if (!btnEl) createButton();
    const wide = window.matchMedia('(min-width: 769px)').matches;
    let ok = wide ? placeFixed() : placeInCard();
    if (!ok) ok = wide ? placeInCard() : placeFixed();
    const menu = document.getElementById('settingsMenu');
    const home = wide ? !!(menu && menu.classList.contains('show')) : true;
    const show = ok && home;
    btnEl.style.display = show ? '' : 'none';
    if (show) btnEl.removeAttribute('aria-hidden');
    else btnEl.setAttribute('aria-hidden', 'true');

    // 随便逛逛：桌面只在首页的顶栏出现，窄屏跟着小卡走
    const diceTop = wide && show && placeDiceTop();
    if (!diceTop) placeDiceInCard();
    if (diceBtn) {
      const diceShow = wide ? show : true;
      diceBtn.style.display = diceShow ? '' : 'none';
      if (diceShow) diceBtn.removeAttribute('aria-hidden');
      else diceBtn.setAttribute('aria-hidden', 'true');
    }
    return ok;
  }

  // polish.js 是在自己那轮才把卡片插进来的，先等它（最多 6 秒）
  let tries = 0;
  const timer = setInterval(() => {
    tries += 1;
    if ((sync() && diceBtn) || tries > 40) clearInterval(timer);
  }, 150);

  // 字体、图片就位后高度可能变一次，收尾再对一遍，避免首屏偏上
  window.addEventListener('load', () => sync());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => sync()).catch(() => {});
  window.addEventListener('resize', () => {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(sync, 120);
  });
  window.addEventListener('hashchange', () => sync());
  // 设置面板只在首页显形，它的类名一变就跟着同步显隐
  try {
    const menu = document.getElementById('settingsMenu');
    if (menu) new MutationObserver(() => sync()).observe(menu, { attributes: true, attributeFilter: ['class'] });
  } catch (_) {}

  // 换语言后按钮文案跟着换，位置也重算（齿轮宽度会变）
  document.addEventListener('click', (e) => {
    const b = (e.target && e.target.closest) ? e.target.closest('button[data-lang]') : null;
    if (!b) return;
    setTimeout(() => { paintBtn(); sync(); }, 140);
  }, true);
})();

/* ---------- 卡片图标兜底：favicon 抓不到时用域名首字母色块顶上 ---------- */
(function initCardIconFallback() {
  if (document.getElementById('cardFbStyle')) return;
  const st = document.createElement('style');
  st.id = 'cardFbStyle';
  st.textContent = `
.card-fb{display:inline-flex;align-items:center;justify-content:center;flex:0 0 20px;
  width:20px;height:20px;border-radius:6px;font-size:11px;font-weight:700;line-height:1;
  letter-spacing:0;color:#fff;background:hsl(var(--fb-h,215) 44% 46%);}
html[data-theme="light"] .card-fb{color:hsl(var(--fb-h,215) 46% 26%);
  background:hsl(var(--fb-h,215) 58% 88%);}`;
  document.head.appendChild(st);

  const hueOf = (s) => {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
    return h;
  };

  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!img || img.tagName !== 'IMG' || !img.classList.contains('card-favicon')) return;
    let host = '';
    try { host = new URL(img.currentSrc || img.src).hostname.replace(/^www\./, ''); } catch (_) {}
    const ch = (host.match(/[a-z0-9]/i) || ['·'])[0].toUpperCase();
    // 让 app.js 自己的 onerror 先把兜底图标显示出来，我们再接手替换，
    // 否则图片被摘走时 nextElementSibling 为 null 会抛错
    setTimeout(() => {
      if (!img.isConnected || img.naturalWidth > 0 || !img.parentNode) return;
      // 卡片自带 emoji 兜底时交给它，别叠成两个图标
      const sib = img.nextElementSibling;
      if (sib && sib.classList && sib.classList.contains('card-fallback')) return;
      const tile = document.createElement('span');
      tile.className = 'card-fb';
      tile.setAttribute('aria-hidden', 'true');
      tile.style.setProperty('--fb-h', String(hueOf(host)));
      tile.textContent = ch;
      img.parentNode.replaceChild(tile, img);
    }, 0);
  }, true);
})();
