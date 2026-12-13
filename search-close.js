/* =========================================================
   search-close.js —— 搜索面板的可见关闭按钮、焦点回位与可访问性（3.5.16）
   search.js 保留原有的打开、筛选、回车跳转与高亮逻辑；
   这一层补「×」、关闭后焦点回到打开处、搜索框 / 面板的六语名称，
   把空搜索的提示从「8 条建议」改成当前板块的真实站点总数，
   在游乐场 / 百宝箱 / 友情链接页打开搜索时预选当前板块，
   并让筛选胶囊在输入关键词时显示各板块的真实命中数。
   ========================================================= */

window.__SITE_VERSION = '3.5.16';
window.__SITE_VERSION_DATE = '2026-12-13';

(function initSearchClose() {
  const LABELS = {
    zh: {
      close: '关闭搜索',
      dialog: '站内搜索',
      input: '搜索站点',
      home: '首页',
      emptyTip: '{n} 个站点 · 输入关键词查找 · Esc 关',
    },
    'zh-TW': {
      close: '關閉搜尋',
      dialog: '站內搜尋',
      input: '搜尋站點',
      home: '首頁',
      emptyTip: '{n} 個站點 · 輸入關鍵詞搜尋 · Esc 關',
    },
    en: {
      close: 'Close search',
      dialog: 'Site search',
      input: 'Search sites',
      home: 'Home',
      emptyTip: '{n} sites · type to search · Esc close',
    },
    ja: {
      close: '検索を閉じる',
      dialog: 'サイト内検索',
      input: 'サイトを検索',
      home: 'ホーム',
      emptyTip: '{n} サイト · キーワードを入力 · Esc 閉じる',
    },
    ko: {
      close: '검색 닫기',
      dialog: '사이트 검색',
      input: '사이트 검색',
      home: '홈',
      emptyTip: '{n}개 사이트 · 검색어를 입력하세요 · Esc 닫기',
    },
    fr: {
      close: 'Fermer la recherche',
      dialog: 'Recherche dans le site',
      input: 'Rechercher un site',
      home: 'Accueil',
      emptyTip: '{n} sites · tapez pour chercher · Esc fermer',
    },
  };
  const CSS = `
.ps-close{flex:0 0 auto;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;
  padding:0;border:0;border-radius:8px;background:transparent;color:rgba(200,218,255,.45);cursor:pointer;
  transition:color .2s ease,background .2s ease;}
.ps-close svg{width:16px;height:16px;}
.ps-close:hover{color:#fff;background:rgba(255,255,255,.1);}
.ps-close:focus-visible{outline:2px solid rgba(150,180,255,.7);outline-offset:2px;}
html[data-theme='light'] .ps-close{color:rgba(50,70,105,.45);}
html[data-theme='light'] .ps-close:hover{color:#16223a;background:rgba(40,80,140,.08);}
@media (max-width:560px){
  .ps-kbd{display:none;}
}`;
  const style = document.createElement('style');
  style.id = 'searchCloseStyle';
  style.textContent = CSS;
  document.head.appendChild(style);

  let opener = null;
  let wasOpen = false;

  const scopeKey = () => {
    const h = (location.hash || '').replace(/^#/, '');
    return (h === 'arcade' || h === 'tools' || h === 'links') ? h : '';
  };

  const insideSearch = (el) => !!(el && el.closest && el.closest('.polish-search'));
  const panel = () => document.querySelector('.polish-search');
  const isOpen = () => {
    const p = panel();
    return !!(p && p.classList.contains('on'));
  };
  const langKey = () => {
    const lang = document.documentElement.lang || 'zh-CN';
    if (LABELS[lang]) return lang;
    if (lang === 'zh-CN' || lang === 'zh') return 'zh';
    return 'zh';
  };
  const tr = (key) => {
    const dict = LABELS[langKey()] || LABELS.zh;
    return dict[key] || LABELS.zh[key] || key;
  };

  function remember() {
    const active = document.activeElement;
    if (active && active !== document.body && !insideSearch(active)) {
      opener = active;
      return;
    }
    // 从页面空白处用 Ctrl / ⌘ + K 或 / 打开时，关闭后回到能看到的主入口
    if (!opener || !opener.isConnected) {
      opener = document.querySelector('.ps-open') || null;
    }
  }

  function addClose(row) {
    if (!row || row.querySelector('.ps-close')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ps-close';
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
        '<line x1="6" y1="6" x2="18" y2="18"></line><line x1="18" y1="6" x2="6" y2="18"></line>' +
      '</svg>';
    btn.addEventListener('click', () => {
      const ev = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      document.dispatchEvent(ev);
    });
    row.appendChild(btn);
  }

  function updatePanel(p) {
    if (!p) return;
    if (!p.id) p.id = 'polishSearchDialog';
    p.setAttribute('aria-label', tr('dialog'));

    const input = p.querySelector('.ps-input');
    if (input) input.setAttribute('aria-label', tr('input'));

    const close = p.querySelector('.ps-close');
    if (close) {
      close.setAttribute('aria-label', tr('close'));
      close.title = tr('close');
    }

    const openBtn = document.querySelector('.ps-open');
    if (openBtn) {
      openBtn.setAttribute('aria-haspopup', 'dialog');
      openBtn.setAttribute('aria-controls', p.id);
      openBtn.setAttribute('aria-expanded', p.classList.contains('on') ? 'true' : 'false');
    }

    const logo = document.getElementById('siteLogo');
    if (logo) logo.setAttribute('aria-label', tr('home'));
  }

  function countFor(sec) {
    const cards = (window.SITE_DATA && window.SITE_DATA.cards) || {};
    const keys = sec === 'all' ? ['arcade', 'tools', 'links'] : [sec];
    return keys.reduce((n, key) => n + ((cards[key] || []).length), 0);
  }

  function titleOf(card) {
    if (typeof card.title === 'string') return card.title;
    if (card.title) return card.title[langKey()] || card.title.zh || '';
    return '';
  }

  function descOf(card) {
    if (!card.desc) return '';
    if (typeof card.desc === 'string') return card.desc;
    return card.desc[langKey()] || card.desc.zh || card.desc.en || '';
  }

  // 和 search.js 使用同一套匹配字段：标题、URL、当前语言的说明文字。
  // 输入关键词后，筛选胶囊显示该板块的命中数；清空后恢复板块总数。
  function countMatches(sec, query) {
    if (!query) return countFor(sec);
    const cards = (window.SITE_DATA && window.SITE_DATA.cards) || {};
    const keys = sec === 'all' ? ['arcade', 'tools', 'links'] : [sec];
    return keys.reduce((n, key) => n + (cards[key] || []).filter((card) => {
      const title = titleOf(card).toLowerCase();
      const url = String(card.url || '').toLowerCase();
      const desc = descOf(card).toLowerCase();
      return title.indexOf(query) >= 0 || url.indexOf(query) >= 0 || desc.indexOf(query) >= 0;
    }).length, 0);
  }

  function syncFilterCounts(p) {
    if (!p) return;
    const input = p.querySelector('.ps-input');
    if (!input) return;
    const query = input.value.trim().toLowerCase();
    p.querySelectorAll('.ps-filter').forEach((btn) => {
      const count = btn.querySelector('.ps-count');
      if (!count) return;
      const next = String(countMatches(btn.dataset.sec || 'all', query));
      if (count.textContent !== next) count.textContent = next;
    });
  }

  // search.js 的结果提示使用固定的复数模板；英文 / 法文命中 1 条时顺手改成单数。
  function fixResultTip(p) {
    if (!p) return;
    const tip = p.querySelector('.ps-tip');
    if (!tip) return;
    const lang = langKey();
    if (lang !== 'en' && lang !== 'fr') return;
    const text = tip.textContent || '';
    const plural = lang === 'en' ? 'results' : 'résultats';
    const prefix = '1 ' + plural;
    if (text.indexOf(prefix) !== 0) return;
    const single = lang === 'en' ? 'result' : 'résultat';
    const next = '1 ' + single + text.slice(prefix.length);
    if (next !== text) tip.textContent = next;
  }

  // 空搜索时 search.js 只列最多 8 个建议，原提示会说「8 个结果」；
  // 这里改成当前筛选板块的真实站点总数，避免看起来像全站只有 8 个站。
  function fixEmptyTip(p) {
    if (!p || !p.classList.contains('on')) return;
    const input = p.querySelector('.ps-input');
    const tip = p.querySelector('.ps-tip');
    if (!input || !tip || input.value.trim()) return;
    const active = p.querySelector('.ps-filter.on');
    const sec = (active && active.dataset.sec) || 'all';
    const text = tr('emptyTip').replace('{n}', String(countFor(sec)));
    if (tip.textContent !== text) tip.textContent = text;
  }

  function bindTip(p) {
    if (!p || p.dataset.psTipBound) return;
    p.dataset.psTipBound = '1';
    const input = p.querySelector('.ps-input');
    if (input) {
      input.addEventListener('input', () => {
        syncFilterCounts(p);
        fixEmptyTip(p);
        fixResultTip(p);
      });
    }
    // search.js 点筛选时会重绘胶囊（数字回到板块总数），这里在它之后补一次命中数。
    p.addEventListener('click', (e) => {
      if (!e.target.closest || !e.target.closest('.ps-filter')) return;
      setTimeout(() => {
        syncFilterCounts(p);
        fixEmptyTip(p);
        fixResultTip(p);
      }, 0);
    });
  }

  // 在板块页打开搜索时，先把筛选落到当前板块；想搜全站再点「全部」。
  function syncScope(p) {
    const key = scopeKey();
    if (!key) return;
    const btn = p.querySelector('.ps-filter[data-sec=' + JSON.stringify(key) + ']');
    if (btn && !btn.classList.contains('on')) {
      btn.click();
      syncFilterCounts(p);
      fixEmptyTip(p);
    }
  }

  function restore() {
    const target = opener;
    opener = null;
    if (!target || !target.isConnected || target === document.body) return;
    setTimeout(() => {
      try { target.focus({ preventScroll: true }); } catch (_) {}
    }, 0);
  }

  function tick() {
    const p = panel();
    if (!p) return;
    const row = p.querySelector('.ps-row');
    addClose(row);
    bindTip(p);
    updatePanel(p);
    syncFilterCounts(p);
    fixEmptyTip(p);
    fixResultTip(p);
    const on = p.classList.contains('on');
    if (on && !wasOpen) {
      if (!opener || !opener.isConnected) remember();
      updatePanel(p);
      syncScope(p);
    }
    if (!on && wasOpen) restore();
    wasOpen = on;
  }

  // 记录打开搜索前的焦点；面板里的输入框获得焦点时不要覆盖它
  document.addEventListener('focusin', (e) => {
    if (!insideSearch(e.target)) opener = e.target === document.body ? opener : e.target;
  }, true);

  // 键盘打开时，search.js 的 handler 先执行，这里补记一次当前焦点
  document.addEventListener('keydown', (e) => {
    if (!isOpen() && ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K') || e.key === '/')) {
      remember();
    }
  }, true);

  // 点击搜索胶囊时也记一次，防止 focusin 尚未发生
  document.addEventListener('click', (e) => {
    if (!isOpen() && e.target && e.target.closest && e.target.closest('.ps-open')) remember();
  }, true);

  try {
    new MutationObserver(tick).observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'lang'],
    });
  } catch (_) {}
  tick();
})();
