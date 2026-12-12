/* =========================================================
   search.js —— 站内搜索（纯增强层，不改动 app.js / polish.js）
   Ctrl / ⌘ + K 或点「站内收藏」卡里的放大镜打开；
   输入后列出匹配的站点，回车或点一下跳过去并让那张卡闪一下。
   ========================================================= */

(function injectSearchStyle() {
  if (document.getElementById('searchStyle')) return;
  const st = document.createElement('style');
  st.id = 'searchStyle';
  st.textContent = `
/* 「站内收藏」卡右端的放大镜：和卡里其它文字同一套色，不抢眼 */
.ps-open{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;
  margin-left:2px;padding:0;border:0;border-radius:7px;background:none;cursor:pointer;
  color:rgba(206,222,255,.5);transition:color .2s ease,background .2s ease;}
.ps-open svg{width:15px;height:15px;}
.ps-open:hover{color:#fff;background:rgba(255,255,255,.1);}
.ps-open:focus-visible{outline:2px solid rgba(150,180,255,.7);outline-offset:2px;}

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
.ps-item .ps-sec{flex:0 0 auto;font-size:.72rem;color:rgba(200,218,255,.38);letter-spacing:.03em;}
.ps-item.on{background:rgba(255,255,255,.08);}
.ps-item.on .ps-sec{color:rgba(200,218,255,.6);}
.ps-none{padding:1rem .7rem;font-size:.86rem;color:rgba(200,218,255,.45);}
.ps-tip{padding:.5rem 1rem .7rem;font-size:.72rem;color:rgba(200,218,255,.34);
  border-top:1px solid rgba(255,255,255,.06);}
html[data-theme="light"] .ps-open{color:rgba(46,64,96,.55);}
html[data-theme="light"] .ps-open:hover{color:#0d1a2c;background:rgba(20,40,70,.08);}
html[data-theme="light"] .polish-search{background:rgba(232,238,248,.6);}
html[data-theme="light"] .ps-box{background:rgba(255,255,255,.97);
  border-color:rgba(255,255,255,.9);
  box-shadow:0 26px 70px rgba(60,90,140,.22), inset 0 1px 0 rgba(255,255,255,1);}
html[data-theme="light"] .ps-row{border-bottom-color:rgba(40,70,110,.1);}
html[data-theme="light"] .ps-input{color:#16223a;}
html[data-theme="light"] .ps-input::placeholder{color:rgba(50,70,105,.4);}
html[data-theme="light"] .ps-kbd{color:rgba(50,70,105,.45);border-color:rgba(40,70,110,.16);}
html[data-theme="light"] .ps-item .ps-title{color:#1b2b47;}
html[data-theme="light"] .ps-item .ps-sec{color:rgba(50,70,105,.45);}
html[data-theme="light"] .ps-item.on{background:rgba(40,80,140,.08);}
html[data-theme="light"] .ps-none{color:rgba(50,70,105,.5);}
html[data-theme="light"] .ps-tip{color:rgba(50,70,105,.4);border-top-color:rgba(40,70,110,.08);}
@media (max-width:560px){
  .polish-search{padding-top:9vh;}
  .ps-item .ps-sec{display:none;}
}`;
  document.head.appendChild(st);
})();

(function initSiteSearch() {
  const T = {
    zh:      { ph: '搜索站里的站点…', none: '没找到，换个词试试', tip: '↑ ↓ 选 · Enter 打开 · Esc 关', label: '搜索' },
    'zh-TW': { ph: '搜尋站裡的站點…', none: '沒找到，換個詞試試', tip: '↑ ↓ 選 · Enter 打開 · Esc 關', label: '搜尋' },
    en:      { ph: 'Search the sites…', none: 'Nothing here. Try another word.', tip: '↑ ↓ pick · Enter open · Esc close', label: 'Search' },
    ja:      { ph: 'サイトを検索…', none: '見つかりません。別の言葉で', tip: '↑ ↓ 選択 · Enter 開く · Esc 閉じる', label: '検索' },
    ko:      { ph: '사이트 검색…', none: '찾지 못했어요. 다른 단어로', tip: '↑ ↓ 선택 · Enter 열기 · Esc 닫기', label: '검색' },
    fr:      { ph: 'Chercher un site…', none: 'Rien trouvé. Essayez un autre mot.', tip: '↑ ↓ choisir · Enter ouvrir · Esc fermer', label: 'Rechercher' },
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
  const sectionName = (k) => {
    try { const s = t('nav_' + k); if (s && s !== 'nav_' + k) return s; } catch (_) {}
    return FALLBACK[k] || k;
  };
  const titleOf = (c) => {
    if (typeof c.title === 'string') return c.title;
    if (c.title) return c.title[lang()] || c.title.zh || '';
    return '';
  };

  // 全部站点摊平成一维，带上所属合集
  function pool() {
    const out = [];
    let cards = {};
    try { cards = (typeof SITE_DATA !== 'undefined' && SITE_DATA.cards) ? SITE_DATA.cards : {}; } catch (_) {}
    SECTIONS.forEach((k) => {
      (cards[k] || []).forEach((c) => {
        const title = titleOf(c);
        if (!title) return;
        out.push({ section: k, title, url: c.url || '' });
      });
    });
    return out;
  }

  let refs = null;
  let items = [];
  let cursor = 0;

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
        '<div class="ps-list" role="listbox"></div>' +
        '<div class="ps-tip"></div>' +
      '</div>';
    document.body.appendChild(wrap);

    const input = wrap.querySelector('.ps-input');
    const list = wrap.querySelector('.ps-list');
    const tip = wrap.querySelector('.ps-tip');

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

    refs = { wrap, input, list, tip };
  }

  function render(q) {
    const all = pool();
    const key = (q || '').trim().toLowerCase();
    items = key
      ? all.filter((it) => it.title.toLowerCase().indexOf(key) >= 0 || it.url.toLowerCase().indexOf(key) >= 0)
      : all.slice(0, MAX);
    // 前缀命中的排前面，这样打两个字母就能命中想找的那个
    if (key) {
      items.sort((a, b) => {
        const A = a.title.toLowerCase().indexOf(key) === 0 ? 0 : 1;
        const B = b.title.toLowerCase().indexOf(key) === 0 ? 0 : 1;
        return A - B || a.title.length - b.title.length;
      });
    }
    items = items.slice(0, MAX);
    cursor = 0;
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
      name.textContent = it.title;
      const sec = document.createElement('span');
      sec.className = 'ps-sec';
      sec.textContent = sectionName(it.section);
      row.appendChild(name);
      row.appendChild(sec);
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
    refs.input.placeholder = tr('ph');
    refs.tip.textContent = tr('tip');
    refs.input.value = '';
    render('');
    refs.wrap.classList.add('on');
    setTimeout(() => refs.input.focus({ preventScroll: true }), 30);
  }

  function close() {
    if (!refs) return;
    refs.wrap.classList.remove('on');
    refs.input.blur();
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

  // 入口：塞进「站内收藏」卡右端的一个放大镜，不新增卡片、不动三卡间距
  function mountButton() {
    const stats = document.querySelector('.polish-panel-stats');
    if (!stats || stats.querySelector('.ps-open')) return !!stats;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ps-open';
    btn.setAttribute('aria-label', tr('label') + ' (Ctrl+K)');
    btn.title = tr('label') + ' · Ctrl / ⌘ + K';
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><line x1="16.5" y1="16.5" x2="21" y2="21"></line></svg>';
    btn.addEventListener('click', open);
    stats.appendChild(btn);
    return true;
  }

  // polish.js 是在自己那轮才把卡片插进来的，这里等它出现（最多等 6 秒）
  let tries = 0;
  const timer = setInterval(() => {
    tries += 1;
    if (mountButton() || tries > 40) clearInterval(timer);
  }, 150);

  // 换语言后放大镜的 aria 文案跟着换
  document.addEventListener('click', (e) => {
    const b = (e.target && e.target.closest) ? e.target.closest('button[data-lang]') : null;
    if (!b) return;
    setTimeout(() => {
      const btn = document.querySelector('.ps-open');
      if (btn) btn.setAttribute('aria-label', tr('label') + ' (Ctrl+K)');
    }, 120);
  }, true);
})();
