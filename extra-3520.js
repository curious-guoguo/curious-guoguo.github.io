/* =========================================================
   extra-3520.js —— 3.5.20 游乐场 / 百宝箱分类
   1) 在各板块卡片上方加一条分类筛选：全部 + 该板块的分类；
   2) 按卡片序号归入一个主分类，筛选时只保留同类并为同类重排；
   3) 六语文案、深浅主题、键盘操作与站内搜索都兼容；
   4) 不改 data.js / data-long.js / app.js / style.css / polish.js。
   加载顺序：… → extra-3517.js → 本文件。
   3.5.20 · extra-3520.js · 2026-12-13
   ========================================================= */

window.__SITE_VERSION = '3.5.20';
window.__SITE_VERSION_DATE = '2026-12-13';

(function initCardCategories() {
  var LABELS = {
    zh: {
      label: '分类', all: '全部', action: '动作', puzzle: '益智', board: '桌游',
      sandbox: '沙盒', create: '创作', casual: '休闲', collection: '合集',
      image: '图像设计', text: '文本语言', dev: '开发代码', file: '文件转换',
      net: '网络检测', utility: '效率工具'
    },
    'zh-TW': {
      label: '分類', all: '全部', action: '動作', puzzle: '益智', board: '桌遊',
      sandbox: '沙盒', create: '創作', casual: '休閒', collection: '合集',
      image: '圖像設計', text: '文字語言', dev: '開發程式', file: '檔案轉換',
      net: '網路檢測', utility: '效率工具'
    },
    en: {
      label: 'Categories', all: 'All', action: 'Action', puzzle: 'Puzzle',
      board: 'Board & Cards', sandbox: 'Sandbox', create: 'Create',
      casual: 'Casual', collection: 'Collections', image: 'Design',
      text: 'Text & Language', dev: 'Dev', file: 'Files', net: 'Network',
      utility: 'Utilities'
    },
    ja: {
      label: 'カテゴリ', all: 'すべて', action: 'アクション', puzzle: 'パズル',
      board: 'ボードゲーム', sandbox: 'サンドボックス', create: 'クリエイト',
      casual: 'カジュアル', collection: 'まとめ', image: 'デザイン',
      text: 'テキスト・言語', dev: '開発', file: 'ファイル',
      net: 'ネットワーク', utility: '便利ツール'
    },
    ko: {
      label: '카테고리', all: '전체', action: '액션', puzzle: '퍼즐',
      board: '보드게임', sandbox: '샌드박스', create: '창작',
      casual: '캐주얼', collection: '모음', image: '디자인',
      text: '텍스트·언어', dev: '개발', file: '파일',
      net: '네트워크', utility: '편의 도구'
    },
    fr: {
      label: 'Catégories', all: 'Tout', action: 'Action', puzzle: 'Réflexion',
      board: 'Jeux de société', sandbox: 'Bac à sable', create: 'Créatif',
      casual: 'Détente', collection: 'Collections', image: 'Design',
      text: 'Texte & langue', dev: 'Développement', file: 'Fichiers',
      net: 'Réseau', utility: 'Utilitaires'
    }
  };

  /* 序号来自卡片的 data-cgI：游乐场 255–335，百宝箱 175–254 */
  var GROUPS = {
    arcade: [
      ['action', [257, 263, 264, 266, 267, 268, 270, 272, 280, 282, 283, 284, 291, 293, 294, 298, 301, 302, 305, 306]],
      ['puzzle', [262, 271, 274, 289, 292, 295, 303, 304, 309, 310, 311, 312, 313, 315, 316, 317, 322, 323, 324, 325, 326, 328]],
      ['board', [269, 273, 277, 285, 286, 287, 288, 314, 318, 321, 327, 329, 330, 331]],
      ['sandbox', [258, 259, 260, 300, 319, 320, 335]],
      ['create', [261, 265, 278, 281, 290, 296, 307, 308]],
      ['casual', [275, 276, 279]],
      ['collection', [255, 256, 297, 299, 332, 333, 334]]
    ],
    tools: [
      ['image', [175, 177, 179, 181, 188, 197, 202, 209, 217, 223, 225, 231, 233, 234, 254]],
      ['text', [180, 187, 190, 216, 224, 228]],
      ['dev', [176, 184, 185, 191, 192, 196, 205, 206, 207, 208, 214, 215, 218, 219, 221, 222, 226, 227, 230, 232, 235, 236, 237, 238, 240, 241, 242, 243, 244, 245, 246, 248, 249, 250]],
      ['file', [183, 189, 200, 201, 220, 229, 239]],
      ['net', [193, 198, 199, 204, 213, 247, 251, 252, 253]],
      ['utility', [178, 182, 186, 194, 195, 203, 210, 211, 212]]
    ]
  };

  var TAXONOMY = {};
  Object.keys(GROUPS).forEach(function (section) {
    var index = {};
    var cats = [];
    GROUPS[section].forEach(function (group) {
      cats.push(group[0]);
      group[1].forEach(function (i) { index[i] = group[0]; });
    });
    TAXONOMY[section] = { cats: cats, index: index };
  });

  var state = { arcade: 'all', tools: 'all' };
  var bars = {};
  var pools = {};

  function langCode() {
    var html = document.documentElement.lang || 'zh-CN';
    if (LABELS[html]) return html;
    var found = Object.keys(LABELS).find(function (k) {
      try { return LANG_META[k] && LANG_META[k].html === html; } catch (_) { return false; }
    });
    if (found) return found;
    try {
      if (typeof currentLang === 'string' && LABELS[currentLang]) return currentLang;
    } catch (_) {}
    return 'zh';
  }

  function containerOf(section) {
    return document.querySelector('.card-container[data-cards="' + section + '"]');
  }

  function allCards(section) {
    var container = containerOf(section);
    var pool = pools[section];
    var out = [];
    if (container) out = out.concat(Array.from(container.querySelectorAll('.link-card')));
    if (pool) out = out.concat(Array.from(pool.querySelectorAll('.link-card')));
    return out;
  }

  function ensurePool(section) {
    if (pools[section]) return pools[section];
    var container = containerOf(section);
    if (!container || !container.parentNode) return null;
    var pool = document.createElement('div');
    pool.className = 'cat-pool';
    pool.hidden = true;
    pool.setAttribute('aria-hidden', 'true');
    pool.dataset.catPool = section;
    if (container.nextSibling) container.parentNode.insertBefore(pool, container.nextSibling);
    else container.parentNode.appendChild(pool);
    pools[section] = pool;
    return pool;
  }

  function tagCards(section) {
    var container = containerOf(section);
    if (!container) return;
    ensurePool(section);
    allCards(section).forEach(function (card) {
      var i = Number(card.dataset.cgI);
      card.dataset.cat = TAXONOMY[section].index[i] || 'all';
      card.dataset.catSection = section;
    });
  }

  function currentLabel(section, key) {
    var dict = LABELS[langCode()] || LABELS.zh;
    return dict[key] || key;
  }

  function countOf(section, key) {
    if (key === 'all') return GROUPS[section].reduce(function (n, g) { return n + g[1].length; }, 0);
    var group = GROUPS[section].find(function (g) { return g[0] === key; });
    return group ? group[1].length : 0;
  }

  function makeButton(section, key, label, count) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'cat-chip' + (state[section] === key ? ' on' : '');
    b.dataset.cat = key;
    b.setAttribute('aria-pressed', String(state[section] === key));
    b.setAttribute('aria-label', label + ' ' + count);
    var text = document.createElement('span');
    text.textContent = label;
    b.appendChild(text);
    var num = document.createElement('span');
    num.className = 'cat-count';
    num.textContent = String(count);
    b.appendChild(num);
    b.addEventListener('click', function () {
      if (state[section] === key) return;
      state[section] = key;
      applyFilter(section);
    });
    return b;
  }

  function renderBar(section) {
    var container = containerOf(section);
    if (!container) return;
    var bar = bars[section];
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'cat-bar';
      bar.dataset.catBar = section;
      bar.setAttribute('role', 'group');
      container.parentNode.insertBefore(bar, container);
      bars[section] = bar;
    }
    var dict = LABELS[langCode()] || LABELS.zh;
    bar.setAttribute('aria-label', dict.label);
    bar.innerHTML = '';
    var lab = document.createElement('span');
    lab.className = 'cat-bar-label';
    lab.textContent = dict.label;
    bar.appendChild(lab);
    bar.appendChild(makeButton(section, 'all', dict.all, countOf(section, 'all')));
    TAXONOMY[section].cats.forEach(function (cat) {
      bar.appendChild(makeButton(section, cat, dict[cat] || cat, countOf(section, cat)));
    });
  }

  function closeOpenCard() {
    var open = document.querySelector('.link-card.is-desc-open');
    if (!open) return;
    try {
      open.dispatchEvent(new MouseEvent('mouseout', { bubbles: true, relatedTarget: document.body }));
    } catch (_) {
      open.classList.remove('is-desc-open');
    }
  }

  function restoreAll(section) {
    var container = containerOf(section);
    if (!container) return;
    var cards = allCards(section);
    if (!cards.length) return;
    var host = container.querySelector(':scope > .cg-col') || container;
    cards.sort(function (a, b) {
      return Number(a.dataset.cgI || 0) - Number(b.dataset.cgI || 0);
    });
    cards.forEach(function (card) { host.appendChild(card); });
  }

  function targetColumns(container) {
    container.classList.remove('card-cols');
    var tpl = getComputedStyle(container).gridTemplateColumns || '';
    container.classList.add('card-cols');
    var n = tpl.split(/\s+/).filter(function (v) { return v && v !== 'none'; }).length;
    return n > 0 ? n : 1;
  }

  /* polish.js 的 columnize 在筛选后会保留第一列旧高度；
     这里按当前列宽重新分一次，保证筛选结果铺满各列。 */
  function layoutSection(section) {
    var container = containerOf(section);
    if (!container || container.querySelector('.split-card.is-split')) return;
    var oldCols = Array.from(container.children).filter(function (el) {
      return el.classList.contains('cg-col');
    });
    var cards = Array.from(container.querySelectorAll('.link-card'));
    if (!cards.length) return;
    cards.sort(function (a, b) {
      return Number(a.dataset.cgI || 0) - Number(b.dataset.cgI || 0);
    });
    var n = Math.min(targetColumns(container), cards.length);
    oldCols.forEach(function (col) { col.remove(); });
    var cols = [];
    for (var i = 0; i < n; i++) {
      var col = document.createElement('div');
      col.className = 'cg-col';
      col.style.paddingTop = '0px';
      cols.push(col);
      container.appendChild(col);
    }
    container.style.setProperty('--cg-cols', String(n));
    container.classList.add('card-cols');
    cards.forEach(function (card) { cols[0].appendChild(card); });
    var gap = parseFloat(getComputedStyle(container).gap || '18') || 18;
    var heights = cards.map(function (card) { return card.getBoundingClientRect().height; });
    if (heights.every(function (h) { return h > 2; })) {
      var acc = cols.map(function () { return 0; });
      cards.forEach(function (card, index) {
        var best = 0;
        for (var k = 1; k < n; k++) if (acc[k] < acc[best] - 0.5) best = k;
        if (card.parentNode !== cols[best]) cols[best].appendChild(card);
        acc[best] += heights[index] + gap;
      });
    } else {
      cards.forEach(function (card, index) { cols[index % n].appendChild(card); });
    }
  }

  function applyFilter(section) {
    var container = containerOf(section);
    if (!container) return;
    ensurePool(section);
    closeOpenCard();
    restoreAll(section);
    var active = state[section];
    var cards = allCards(section);
    var pool = pools[section];
    cards.forEach(function (card) {
      var hit = active === 'all' || card.dataset.cat === active;
      if (hit) {
        if (card.parentNode === pool) {
          var host = container.querySelector(':scope > .cg-col') || container;
          host.appendChild(card);
        }
      } else if (card.parentNode !== pool) {
        pool.appendChild(card);
      }
    });
    renderBar(section);
    layoutSection(section);
  }

  function resetAll() {
    Object.keys(state).forEach(function (section) {
      state[section] = 'all';
      applyFilter(section);
    });
  }

  function updateAll() {
    Object.keys(TAXONOMY).forEach(function (section) {
      tagCards(section);
      renderBar(section);
    });
  }

  function decorateSoon() {
    setTimeout(function () {
      updateAll();
      Object.keys(state).forEach(function (section) {
        if (state[section] !== 'all') applyFilter(section);
      });
    }, 0);
  }

  updateAll();
  setTimeout(updateAll, 120);
  setTimeout(updateAll, 520);

  var originalRender = window.renderCards;
  if (typeof originalRender === 'function') {
    window.renderCards = function () {
      Object.keys(pools).forEach(function (section) {
        if (pools[section]) pools[section].innerHTML = '';
      });
      /* 重渲染会移除旧图标；先摘掉 inline onerror，避免已移除节点再触发空引用 */
      document.querySelectorAll('img[onerror]').forEach(function (img) {
        img.removeAttribute('onerror');
      });
      var result = originalRender.apply(this, arguments);
      decorateSoon();
      return result;
    };
  }

  document.addEventListener('click', function (event) {
    var item = event.target && event.target.closest ? event.target.closest('.ps-item') : null;
    if (item) resetAll();
  }, true);
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter') return;
    var input = event.target && event.target.closest ? event.target.closest('.ps-input') : null;
    if (input) resetAll();
  }, true);

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      Object.keys(state).forEach(function (section) {
        if (state[section] !== 'all') layoutSection(section);
      });
    }, 180);
  });

  try {
    var langObserver = new MutationObserver(function () {
      updateAll();
      Object.keys(state).forEach(function (section) {
        if (state[section] !== 'all') applyFilter(section);
      });
    });
    langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  } catch (_) {}
})();
