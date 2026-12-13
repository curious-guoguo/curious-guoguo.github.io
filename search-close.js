/* =========================================================
   search-close.js —— 搜索面板的可见关闭按钮与焦点回位（3.5.12）
   search.js 保留原有的打开、筛选、回车跳转与高亮逻辑；
   这一层只在面板打开后补一个「×」，并在关闭时把焦点还给打开它的按钮。
   ========================================================= */

(function initSearchClose() {
  const LABELS = {
    'zh-CN': '关闭搜索',
    'zh-TW': '關閉搜尋',
    en: 'Close search',
    ja: '検索を閉じる',
    ko: '검색 닫기',
    fr: 'Fermer la recherche',
  };
  const CSS = `
.ps-close{flex:0 0 auto;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;
  padding:0;border:0;border-radius:8px;background:transparent;color:rgba(200,218,255,.45);cursor:pointer;
  transition:color .2s ease,background .2s ease;}
.ps-close svg{width:16px;height:16px;}
.ps-close:hover{color:#fff;background:rgba(255,255,255,.1);}
.ps-close:focus-visible{outline:2px solid rgba(150,180,255,.7);outline-offset:2px;}
html[data-theme="light"] .ps-close{color:rgba(50,70,105,.45);}
html[data-theme="light"] .ps-close:hover{color:#16223a;background:rgba(40,80,140,.08);}
@media (max-width:560px){
  .ps-kbd{display:none;}
}`;
  const style = document.createElement('style');
  style.id = 'searchCloseStyle';
  style.textContent = CSS;
  document.head.appendChild(style);

  let opener = null;
  let wasOpen = false;

  const insideSearch = (el) => !!(el && el.closest && el.closest('.polish-search'));
  const panel = () => document.querySelector('.polish-search');
  const isOpen = () => {
    const p = panel();
    return !!(p && p.classList.contains('on'));
  };
  const label = () => {
    const lang = document.documentElement.lang || 'zh-CN';
    return LABELS[lang] || LABELS[lang.split('-')[0]] || LABELS['zh-CN'];
  };

  function remember() {
    const active = document.activeElement;
    if (active && active !== document.body && !insideSearch(active)) opener = active;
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

  function updateLabel(root) {
    const btn = root && root.querySelector('.ps-close');
    if (!btn) return;
    const text = label();
    btn.setAttribute('aria-label', text);
    btn.title = text;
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
    updateLabel(p);
    const on = p.classList.contains('on');
    if (on && !wasOpen) {
      if (!opener || !opener.isConnected) remember();
      updateLabel(p);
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
