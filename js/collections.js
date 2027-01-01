// 游乐场正文、搜索结果和精选弹窗共用游戏清单，语言切换时重新生成目标网址。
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
    bloxd: { title: 'bloxd_modal_title', games: SITE_DATA.bloxdGames, base: () => 'https://bloxd.io/' },
    poki: { title: 'poki_modal_title', games: SITE_DATA.pokiGames,
      base: () => `https://poki.com/${LANG_META[currentLang].poki}/g/` },
    boardgames: { title: 'hullqin_modal_title', games: SITE_DATA.boardGames, base: () => 'https://game.hullqin.cn/' }
  };
  function entries(key) {
    const source = sources[key], base = source.base();
    return source.games.map(game => {
      const path = game.path || game.slug;
      return { game, id:key + '/' + path, url:base + path };
    });
  }
  const byCard = new Map(Object.keys(sources).map(key => [
    SITES.arcade.find(c => c.action === key || c.items?.some(item => item.action === key)), key
  ]));
  function groups() {
    return Array.from(byCard, ([card,key]) => ({ key, card, entries:entries(key) }));
  }
  // 合集的子链接始终取自站点数据。收藏和搜索只保存标识，切换语言后重新解析目标地址。
  function siteURL(item) {
    return item.url.replace('{lang}', LANG_META[currentLang].poki);
  }
  function shortcuts(card) {
    const sites = (card.items || []).filter(item => item.url)
      .map(item => ({ label:tx(item.label), url:siteURL(item) }));
    const key = byCard.get(card);
    if (key) for (const {game,url} of entries(key)) sites.push({ label:game.name, url });
    return sites;
  }

  const directory = document.getElementById('gameDirectory');
  const links = new Map();
  function buildDirectory(bar) {
    links.clear();
    const jump = element('button', 'game-jump', t('game_jump'));
    const count = element('span', 'cat-count');
    jump.type = 'button';
    jump.setAttribute('aria-controls', directory.id);
    jump.append(count);
    // 游戏直达属于栏目标题。切换到没有游戏的分类也不会改变筛选按钮的位置。
    const heading = bar.closest('.slide').querySelector('.sites-heading');
    if (heading) {
      heading.querySelector('.game-jump')?.remove();
      heading.querySelector('.section-favorites').before(jump);
    } else bar.append(jump);
    const header = element('div','games-heading');
    const title = element('h2','',t('game_jump'));
    title.id = 'gameHeading';
    title.tabIndex = -1;
    const back = element('button','game-back',t('game_back'));
    back.type = 'button';
    header.append(title,back);
    directory.replaceChildren(header);
    // 长列表瞬间跳到目标，焦点也跟着移动，避免滚过几十张卡片。
    jump.addEventListener('click', () => {
      directory.scrollIntoView({block:'start',behavior:'instant'});
      title.focus({preventScroll:true});
      Motion.reveal(header);
      const bottom = directory.closest('.slide-body').getBoundingClientRect().bottom;
      const visible = rows.filter(({row}) => !row.hidden && row.getBoundingClientRect().top < bottom);
      visible.forEach(({row},i) => Motion.reveal(row,0,35+i*38));
    });
    back.addEventListener('click', () => {
      bar.closest('.slide-body').scrollTop = 0;
      jump.focus({preventScroll:true});
      Motion.pop(count);
    });
    const rows = groups().map(({key,card,entries}) => {
      const row = element('section','game-group');
      row.dataset.source = key;
      const heading = element('h3','',tx(card.title));
      heading.append(element('span','cat-count',entries.length));
      const list = element('div','game-links');
      for (const { game, id, url } of entries) {
        const link = externalLink('game-link',url);
        link.append(element('span','game-name',game.name));
        if (game.desc) link.append(element('small','game-summary',tx(game.desc)));
        list.append(link);
        links.set(id,link);
      }
      row.append(heading,list);
      directory.append(row);
      return { row, category:card.category, size:entries.length };
    });
    return filter => {
      let n = 0;
      for (const { row, category, size } of rows) {
        row.hidden = filter !== 'all' && filter !== category;
        if (!row.hidden) n += size;
      }
      count.textContent = n;
      jump.hidden = directory.hidden = !n;
    };
  }

  function open(trigger) {
    const key = trigger.dataset.action;
    const source = sources[key];
    if (!source || dialog.open) return;
    opener = trigger;
    const from = trigger.getBoundingClientRect();
    dialog.querySelector('h3').textContent = t(source.title);
    close.setAttribute('aria-label', t('modal_close'));
    grid.classList.toggle('poki-grid', key !== 'boardgames');
    grid.replaceChildren(...entries(key).map(({game,url}) => {
      if (key !== 'boardgames') return gameLink(game, url, key === 'bloxd');
      const link = externalLink('boardgames-item', url);
      link.textContent = game.name;
      return link;
    }));
    dialog.showModal();
    grid.scrollTop = 0;
    dialog.classList.add('show');
    if (motionQuery.matches || !panel.animate) return;
    const to = panel.getBoundingClientRect();
    const start = `translate(${from.left - to.left}px, ${from.top - to.top}px) `
      + `scale(${from.width / to.width}, ${from.height / to.height})`;
    animation = panel.animate([
      { transformOrigin: 'top left', transform: start, opacity: 0 },
      { transformOrigin: 'top left', transform: 'none', opacity: 1 }
    ], { duration: 395, easing: 'cubic-bezier(.22,1.095,.34,1)' });
  }

  function dismiss() {
    if (!animation || motionQuery.matches) return dialog.close();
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
    // 子入口始终可见，关闭后直接回到原按钮。
    const focusLost = document.activeElement === document.body || dialog.contains(document.activeElement);
    if (opener?.closest('.slide.active') && focusLost) {
      opener.focus({ preventScroll: true });
    }
    opener = null;
  });

  return { open, groups, siteURL, shortcuts, buildDirectory, linkFor: id => links.get(id) };
})();
