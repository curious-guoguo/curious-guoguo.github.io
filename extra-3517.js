/* =========================================================
   extra-3517.js —— 3.5.19 卡片副标题 + 悬停展开
   1) 卡片默认只显示完整说明的第一个短句，最多一行；
   2) 游乐场 / 百宝箱的卡片，鼠标悬停或键盘聚焦时
      卡片自身向下长高，显示完整说明；移开或失焦后收回；
   3) 不再使用浮层，也不再保留原生 title，避免两套提示同时出现。
   不改 data.js / data-long.js / app.js / style.css。
   加载顺序：… → search-close.js → 本文件。
   3.5.19 · extra-3517.js · 2026-12-13
   ========================================================= */

window.__SITE_VERSION = '3.5.19';
window.__SITE_VERSION_DATE = '2026-12-13';

(function initCardDescExpand() {
  var CSS = [
    '.link-card .desc,.link-card .split-sub{display:-webkit-box;',
    '-webkit-box-orient:vertical;-webkit-line-clamp:1;overflow:hidden;',
    'max-height:1.55em;transition:max-height .2s ease;}',
    '.link-card.is-desc-open .desc,.link-card.is-desc-open .split-sub{',
    'display:block;-webkit-line-clamp:unset;overflow:visible;max-height:30em;}',
    '@media (prefers-reduced-motion:reduce){',
    '.link-card .desc,.link-card .split-sub{transition:none;}}',
  ].join('');

  var style = document.createElement('style');
  style.id = 'cardDescExpandStyle';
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
      card.classList.remove('is-desc-open');
    });
    if (changed && typeof window.__reflowCards === 'function') {
      window.__reflowCards();
    }
  }

  var activeCard = null;
  var closeTimer = null;

  function canHover() {
    if (!window.matchMedia) return true;
    return !window.matchMedia('(hover:none) and (pointer:coarse)').matches;
  }

  function closeCard() {
    if (!activeCard) return;
    var card = activeCard;
    activeCard = null;
    card.classList.remove('is-desc-open');
    var source = sourceOf(card);
    if (!source) return;
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () {
      if (!card.classList.contains('is-desc-open') && source.el) {
        source.el.textContent = shortText(source.full);
      }
    }, 220);
  }

  function openCard(card) {
    if (!card || card === activeCard) return;
    var section = sectionOf(card);
    if (section !== 'arcade' && section !== 'tools') return;
    var source = sourceOf(card);
    if (!source || !source.full) return;
    closeCard();
    clearTimeout(closeTimer);
    source.el.textContent = source.full;
    card.classList.add('is-desc-open');
    activeCard = card;
  }

  document.addEventListener('mouseover', function (event) {
    var card = event.target && event.target.closest ? event.target.closest('.link-card') : null;
    if (!card) {
      closeCard();
      return;
    }
    if (card !== activeCard && canHover()) openCard(card);
  });

  document.addEventListener('mouseout', function (event) {
    var card = event.target && event.target.closest ? event.target.closest('.link-card') : null;
    if (!card || card !== activeCard) return;
    if (event.relatedTarget && card.contains(event.relatedTarget)) return;
    closeCard();
  });

  document.addEventListener('focusin', function (event) {
    var card = event.target && event.target.closest ? event.target.closest('.link-card') : null;
    if (card) openCard(card);
  });

  document.addEventListener('focusout', function (event) {
    var card = event.target && event.target.closest ? event.target.closest('.link-card') : null;
    if (card && card === activeCard) {
      if (event.relatedTarget && card.contains(event.relatedTarget)) return;
      closeCard();
    }
  });

  document.addEventListener('click', function () {
    closeCard();
  }, true);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeCard();
  }, true);
  window.addEventListener('resize', closeCard);
  window.addEventListener('hashchange', closeCard);

  var originalRender = window.renderCards;
  if (typeof originalRender === 'function') {
    window.renderCards = function () {
      closeCard();
      var result = originalRender.apply(this, arguments);
      setTimeout(decorate, 0);
      return result;
    };
  }

  decorate();
})();
