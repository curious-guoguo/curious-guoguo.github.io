/* =========================================================
   extra-3517.js —— 3.5.19 卡片副标题 + 悬停长说明
   1) 卡片默认只显示完整说明的第一个短句，最多一行；
   2) 游乐场 / 百宝箱的卡片，鼠标悬停或键盘聚焦时
      在卡片旁浮出完整说明，移开即收起；
   3) 用自定义浮层代替浏览器原生 title，避免两套提示同时出现。
   不改 data.js / data-long.js / app.js / style.css。
   加载顺序：… → search-close.js → 本文件。
   3.5.19 · extra-3517.js · 2026-12-13
   ========================================================= */

window.__SITE_VERSION = '3.5.19';
window.__SITE_VERSION_DATE = '2026-12-13';

(function initShortCardDesc() {
  var CSS = [
    '.link-card .desc{display:-webkit-box;-webkit-box-orient:vertical;',
    '-webkit-line-clamp:1;overflow:hidden;max-height:1.55em;}',
    '.card-hover-tip{position:fixed;z-index:9000;box-sizing:border-box;',
    'max-width:340px;min-width:210px;padding:11px 13px;border-radius:12px;',
    'border:1px solid rgba(255,255,255,.14);background:rgba(12,17,29,.96);',
    'color:#dfe7f5;font-size:13px;line-height:1.65;letter-spacing:.01em;',
    'text-align:left;white-space:normal;overflow-wrap:anywhere;',
    'box-shadow:0 10px 28px rgba(0,0,0,.28);opacity:0;visibility:hidden;',
    'transform:translateY(4px);transition:opacity .14s ease,transform .14s ease,visibility .14s;',
    'pointer-events:none;}',
    '.card-hover-tip.on{opacity:1;visibility:visible;transform:translateY(0);}',
    'html[data-theme="light"] .card-hover-tip{background:rgba(255,255,255,.98);',
    'color:#1d2a40;border-color:rgba(30,60,100,.16);',
    'box-shadow:0 10px 28px rgba(40,60,90,.16);}',
    '@media (hover:none),(pointer:coarse){.card-hover-tip{display:none!important;}}',
  ].join('');

  var style = document.createElement('style');
  style.id = 'shortCardDescStyle';
  style.textContent = CSS;
  document.head.appendChild(style);

  function shortText(full) {
    if (!full) return '';
    var cut = full.split(/[，,。.;；:：]/)[0].trim();
    return cut.length >= 4 ? cut : full;
  }

  function sectionOf(card) {
    var box = card && card.closest ? card.closest('.card-container') : null;
    return box ? box.dataset.cards : '';
  }

  function sourceOf(card) {
    if (!card) return null;
    var desc = card.querySelector('.desc');
    if (desc) {
      var full = desc.getAttribute('data-full') || desc.textContent.trim();
      return full ? { el: desc, full: full } : null;
    }
    var sub = card.querySelector('.split-sub');
    if (sub) {
      var subFull = sub.getAttribute('data-full') || sub.textContent.trim();
      return subFull ? { el: sub, full: subFull } : null;
    }
    return null;
  }

  function decorate() {
    var changed = false;
    document.querySelectorAll('.link-card').forEach(function (card) {
      [card.querySelector('.desc'), card.querySelector('.split-sub')].forEach(function (el) {
        if (!el) return;
        var full = el.getAttribute('data-full') || el.textContent.trim();
        if (!full) return;
        if (!el.getAttribute('data-full')) el.setAttribute('data-full', full);
        var short = shortText(full);
        if (short && el.textContent !== short) {
          el.textContent = short;
          changed = true;
        }
        if (el.hasAttribute('title')) el.removeAttribute('title');
      });
      if (card.hasAttribute('title')) card.removeAttribute('title');
    });
    if (changed && typeof window.__reflowCards === 'function') {
      window.__reflowCards();
    }
  }

  var tip = document.createElement('div');
  tip.className = 'card-hover-tip';
  tip.id = 'cardHoverTip';
  tip.setAttribute('role', 'tooltip');
  document.body.appendChild(tip);

  var activeCard = null;

  function canHover() {
    return !window.matchMedia || window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  }

  function hide() {
    if (activeCard && activeCard.getAttribute('aria-describedby') === 'cardHoverTip') {
      activeCard.removeAttribute('aria-describedby');
    }
    activeCard = null;
    tip.classList.remove('on');
  }

  function show(card) {
    if (!card || !canHover()) return;
    var section = sectionOf(card);
    if (section !== 'arcade' && section !== 'tools') return;
    var source = sourceOf(card);
    if (!source || !source.full) return;
    var visible = source.el.textContent.trim();
    if (source.full === visible && source.full.length < 24) return;

    activeCard = card;
    tip.textContent = source.full;
    tip.classList.add('on');

    var rect = card.getBoundingClientRect();
    var margin = 12;
    var gap = 10;
    var width = tip.offsetWidth;
    var height = tip.offsetHeight;
    var left = Math.min(Math.max(margin, rect.left), window.innerWidth - width - margin);
    var top = rect.top - height - gap;
    if (top < margin) top = rect.bottom + gap;
    if (top + height > window.innerHeight - margin) {
      top = Math.max(margin, rect.top - height - gap);
    }
    tip.style.left = Math.round(left) + 'px';
    tip.style.top = Math.round(top) + 'px';
    card.setAttribute('aria-describedby', 'cardHoverTip');
  }

  document.addEventListener('mouseover', function (event) {
    var card = event.target && event.target.closest ? event.target.closest('.link-card') : null;
    if (!card) {
      if (!event.target || !event.target.closest || !event.target.closest('.card-hover-tip')) hide();
      return;
    }
    if (card !== activeCard) show(card);
  });

  document.addEventListener('mouseout', function (event) {
    var card = event.target && event.target.closest ? event.target.closest('.link-card') : null;
    if (!card || card !== activeCard) return;
    if (event.relatedTarget && card.contains(event.relatedTarget)) return;
    hide();
  });

  document.addEventListener('focusin', function (event) {
    var card = event.target && event.target.closest ? event.target.closest('.link-card') : null;
    if (card) show(card);
  });

  document.addEventListener('focusout', function (event) {
    var card = event.target && event.target.closest ? event.target.closest('.link-card') : null;
    if (card && card === activeCard) hide();
  });

  document.addEventListener('click', hide, true);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') hide();
  }, true);
  window.addEventListener('scroll', hide, true);
  window.addEventListener('resize', hide);
  window.addEventListener('hashchange', hide);

  var originalRender = window.renderCards;
  if (typeof originalRender === 'function') {
    window.renderCards = function () {
      var result = originalRender.apply(this, arguments);
      setTimeout(function () {
        decorate();
        hide();
      }, 0);
      return result;
    };
  }

  decorate();
})();
