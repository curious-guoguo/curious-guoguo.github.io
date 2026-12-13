/* =========================================================
   extra-3517.js —— 3.5.17 卡片副标题层
   卡片默认只显示完整说明的第一个短句，最多一行；
   鼠标悬停整张卡片时用原生 title 显示完整说明。
   不改 data.js / data-long.js / app.js / style.css。
   加载顺序：… → search-close.js → 本文件。
   3.5.17 · extra-3517.js · 2026-12-13
   ========================================================= */

window.__SITE_VERSION = '3.5.17';
window.__SITE_VERSION_DATE = '2026-12-13';

(function initShortCardDesc() {
  var CSS = '.link-card .desc{display:-webkit-box;-webkit-box-orient:vertical;' +
    '-webkit-line-clamp:1;overflow:hidden;max-height:1.55em;}';
  var style = document.createElement('style');
  style.id = 'shortCardDescStyle';
  style.textContent = CSS;
  document.head.appendChild(style);

  function shortText(full) {
    if (!full) return '';
    var cut = full.split(/[，,。.;；:：]/)[0].trim();
    return cut.length >= 4 ? cut : full;
  }

  function decorate() {
    var changed = false;
    document.querySelectorAll('.link-card').forEach(function (card) {
      var desc = card.querySelector('.desc');
      if (desc) {
        var full = desc.getAttribute('data-full') || desc.textContent.trim();
        if (full) {
          if (!desc.getAttribute('data-full')) desc.setAttribute('data-full', full);
          var short = shortText(full);
          if (short && desc.textContent !== short) {
            desc.textContent = short;
            changed = true;
          }
          desc.title = full;
          card.title = full;
        }
      }
      var sub = card.querySelector('.split-sub');
      if (sub) {
        var subFull = sub.getAttribute('data-full') || sub.textContent.trim();
        if (subFull) {
          if (!sub.getAttribute('data-full')) sub.setAttribute('data-full', subFull);
          var subShort = shortText(subFull);
          if (subShort && sub.textContent !== subShort) {
            sub.textContent = subShort;
            changed = true;
          }
          sub.title = subFull;
          card.title = subFull;
        }
      }
    });
    if (changed && typeof window.__reflowCards === 'function') {
      window.__reflowCards();
    }
  }

  var originalRender = window.renderCards;
  if (typeof originalRender === 'function') {
    window.renderCards = function () {
      var result = originalRender.apply(this, arguments);
      setTimeout(decorate, 0);
      return result;
    };
  }

  decorate();
})();
