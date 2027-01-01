// 全站快捷键统一在这里分发，输入法、可编辑区和模态框优先处理按键。
(() => {
  const help = document.querySelector('.xk-help');
  const search = document.getElementById('polishSearchDialog');
  const closeHelp = help.querySelector('.xk-close');
  const dismissHelp = Motion.bindDialog(help,closeHelp);

  window.showShortcutHelp = showHelp;
  document.getElementById('paneHelp').addEventListener('click', () => { Sidebar.hide(); showHelp(); });
  function showHelp() {
    const words = t(InputMode.touch ? 'touch_guide' : 'shortcuts');
    help.classList.toggle('touch-guide', InputMode.touch);
    closeHelp.setAttribute('aria-label', t('modal_close'));
    help.querySelector('.xk-title').textContent = words.title;
    help.querySelector('.xk-foot').textContent = words.foot;
    help.querySelector('.xk-rows').replaceChildren(...words.rows.flatMap(([key, label]) => [
      element('span', 'xk-k', key), element('span', 'xk-d', label)
    ]));
    Sidebar.present(help);
  }

  function moveFocus(event) {
    const current = event.target.closest('.link-card, .vote-card');
    if (!current || current !== document.activeElement || !current.closest('.slide.active')) return;
    event.preventDefault();
    const center = el => {
      const rect = el.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    };
    const origin = center(current);
    let best = null;
    let bestScore = Infinity;
    for (const el of slides[idx].querySelectorAll('.link-card, .vote-card')) {
      if (el === current || el.tabIndex < 0 || !el.offsetParent) continue;
      const point = center(el);
      const dx = point.x - origin.x;
      const dy = point.y - origin.y;
      const eligible = {
        ArrowRight: dx > 8 && Math.abs(dy) < dx * 1.8,
        ArrowLeft: dx < -8 && Math.abs(dy) < -dx * 1.8,
        ArrowDown: dy > 8,
        ArrowUp: dy < -8
      };
      const score = Math.abs(dx) + Math.abs(dy) * 1.8;
      if (eligible[event.key] && score < bestScore) {
        bestScore = score;
        best = el;
      }
    }
    best?.focus();
  }

  const sequence = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
  const keys = [];
  function checkEgg(key) {
    keys.push(key);
    if (keys.length > sequence.length) keys.shift();
    const konami = keys.join('|') === sequence.join('|');
    if (!konami && !keys.join('').endsWith('guoguo')) return;
    keys.length = 0;
    if (konami) return Festivals.celebrate('↑↑↓↓←→←→BA 彩蛋已触发');
    Festivals.unlock();
    Festivals.play({ id: 'egg_word', emojis: ['🍀', '✨', '💫'], effect: 'happy', brightness: 1.3 });
    toast('口令正确，隐藏彩蛋已解锁');
  }

  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.altKey) return;
    const key = event.key.toLowerCase();
    const modal = document.querySelector('dialog[open], .fatal-error-overlay');
    const side = modal && (modal.id === 'navDrawer' || modal.hasAttribute('data-docked'));
    if (event.ctrlKey || event.metaKey) {
      if (key === 'k' && (!modal || modal === search || side)) {
        event.preventDefault();
        if (!event.repeat) Search.toggle();
      }
      return;
    }
    if (modal === help && key === '?' && !event.repeat) { dismissHelp(); return; }
    if (side && /^[1-8/]$/.test(key) && !event.shiftKey && !event.target.matches('input, textarea, select, [contenteditable]')) {
      event.preventDefault();
      if (event.repeat) return;
      if (key === '/') Search.toggle();
      else go(Number(key)-1);
      return;
    }
    if (modal) return;
    const target = event.target;
    if (target.matches?.('input, textarea, select') || target.isContentEditable) return;
    if (!event.repeat) checkEgg(key);
    if (key.startsWith('arrow')) return moveFocus(event);
    if ((key === 'enter' || key === ' ') && target.matches?.('.link-card[role="button"]:not(#trapCard)')) {
      event.preventDefault();
      target.click();
      return;
    }
    if (event.repeat) return;
    if (key === '?') showHelp();
    else if (key === '/') Search.toggle();
    else if (event.shiftKey) return;
    else if (/^[1-8]$/.test(key)) go(Number(key) - 1);
    else if (key === 'r') Cards.random();
    else if (key === 'g') Cards.random('arcade');
    else if (key === 'b' && !keys.join('|').endsWith(sequence.slice(0, -1).join('|'))) Cards.random('tools');
    else if (key === 'c') sharePage();
    else if (key === 't') toggleTheme();
    else return;
    event.preventDefault();
  });
})();
