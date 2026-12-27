// 三种合集共用一个对话框。只有链接和内容格式因来源而异。
const Collections = (() => {
  const dialog = document.querySelector('.boardgames-overlay');
  const panel = dialog.querySelector('.boardgames-panel');
  const grid = dialog.querySelector('.boardgames-grid');
  const close = dialog.querySelector('.boardgames-close');
  let opener;
  let animation;

  function gameLink(game, url, cover) {
    const link = externalLink('poki-game', url);
    if (game.img) {
      const img = element('img', cover ? 'poki-game-cover' : '');
      if (cover) link.classList.add('has-cover');
      img.alt = '';
      img.loading = 'lazy';
      img.addEventListener('error', () => img.remove(), { once: true });
      img.src = game.img;
      link.append(img);
    } else {
      link.classList.add('no-img');
      link.append(element('span', 'poki-game-tile', game.emoji || '🎮'));
    }
    link.append(element('span', 'poki-game-name', game.name), element('span', 'poki-game-desc', tx(game.desc)));
    return link;
  }

  const sources = {
    boardgames: {
      title: 'hullqin_modal_title',
      render: () => SITE_DATA.boardGames.map(game => {
        const link = externalLink('boardgames-item', 'https://game.hullqin.cn/' + game.path);
        link.textContent = game.name;
        return link;
      })
    },
    poki: {
      title: 'poki_modal_title',
      render: () => SITE_DATA.pokiGames.map(game =>
        gameLink(game, `https://poki.com/${LANG_META[currentLang].poki}/g/${game.slug}`, false))
    },
    bloxd: {
      title: 'bloxd_modal_title',
      render: () => SITE_DATA.bloxdGames.map(game => gameLink(game, 'https://bloxd.io/' + game.path, true))
    }
  };

  function open(trigger) {
    const key = trigger.dataset.action;
    const source = sources[key];
    if (!source || dialog.open) return;
    opener = trigger;
    const from = trigger.getBoundingClientRect();
    dialog.querySelector('h3').textContent = t(source.title);
    close.setAttribute('aria-label', t('modal_close'));
    grid.classList.toggle('poki-grid', key !== 'boardgames');
    grid.replaceChildren(...source.render());
    dialog.showModal();
    grid.scrollTop = 0;
    dialog.classList.add('show');
    if (prefersReduced || !panel.animate) return;
    const to = panel.getBoundingClientRect();
    const start = `translate(${from.left - to.left}px, ${from.top - to.top}px) `
      + `scale(${from.width / to.width}, ${from.height / to.height})`;
    animation = panel.animate([
      { transformOrigin: 'top left', transform: start, opacity: 0 },
      { transformOrigin: 'top left', transform: 'none', opacity: 1 }
    ], { duration: 395, easing: 'cubic-bezier(.22,1.095,.34,1)' });
  }

  function dismiss() {
    if (!animation || prefersReduced) return dialog.close();
    if (animation.playbackRate < 0) return;
    dialog.classList.remove('show');
    animation.reverse();
    animation.playbackRate = -1.45;
    animation.onfinish = () => dialog.close();
  }

  close.addEventListener('click', dismiss);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dismiss();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dismiss();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    animation = null;
    dialog.classList.remove('show');
    grid.replaceChildren();
    // 打开弹窗时合集会失焦收起，原按钮此时在 inert 子树中。先聚焦合集，再回到按钮。
    const focusLost = document.activeElement === document.body || dialog.contains(document.activeElement);
    if (opener?.closest('.slide.active') && focusLost) {
      opener.closest('.split-card')?.focus({ preventScroll: true });
      opener.focus({ preventScroll: true });
    }
    opener = null;
  });

  return { open };
})();
