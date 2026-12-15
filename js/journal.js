// 小记只在站内打开。作品和搜索示例都复用已有的卡片与入口。
const Journal = (() => {
  const notes = SITE_DATA.notes;
  const reader = document.querySelector('.reader');
  const body = reader.querySelector('.reader-body');
  const close = reader.querySelector('.reader-close');
  const list = document.getElementById('noteList');
  const angle = document.getElementById('orbitAngle');
  const flight = SITE_ENTRIES.find(item => item.card.url?.endsWith('/flightsim2/'));
  const flightButton = reader.querySelector('button[data-note="flight"]');
  let current = 0;

  function updateAngle() {
    reader.querySelector('.orbit').style.transform = 'rotate(' + angle.value + 'deg)';
    angle.nextElementSibling.value = angle.value + '°';
    angle.setAttribute('aria-valuetext', angle.value + '°');
  }

  function show(index) {
    current = (index + notes.length) % notes.length;
    const note = notes[current];
    const { title, paragraphs } = tx(note.text);
    for (const part of reader.querySelectorAll('[data-note]')) {
      part.hidden = part.dataset.note !== note.id || (part === flightButton && !flight);
    }
    document.getElementById('noteTitle').textContent = title;
    document.getElementById('noteParagraphs').replaceChildren(...paragraphs.map(p => element('p', '', p)));
    document.getElementById('noteIndex').textContent = (current + 1) + ' / ' + notes.length;
    if (!reader.open) reader.showModal();
    else if (document.activeElement.closest('[hidden]')) close.focus({ preventScroll: true });
    body.scrollTop = 0;
  }

  function refresh() {
    close.setAttribute('aria-label', t('modal_close'));
    list.replaceChildren(...notes.map((note, index) => {
      const button = element('button', 'note-link');
      button.type = 'button';
      button.setAttribute('aria-haspopup', 'dialog');
      const art = element('span', 'thumb thumb-' + note.id);
      const arrow = element('span', 'note-chevron', '›');
      arrow.setAttribute('aria-hidden', 'true');
      const { title, caption } = tx(note.text);
      const label = element('span', 'note-label');
      label.append(element('span', 'note-long', title), element('span', 'note-short', caption));
      button.append(art, label, arrow);
      button.addEventListener('click', () => show(index));
      return button;
    }));
    document.querySelector('.project').hidden = !flight;
    if (flight) {
      document.getElementById('projectName').textContent = tx(flight.card.title);
      document.getElementById('projectSummary').textContent = tx(flight.card.desc);
    }
    if (reader.open) show(current);
  }

  function locateFlight() {
    if (reader.open) reader.close();
    if (flight) Cards.reveal(flight);
  }

  angle.addEventListener('input', updateAngle);
  updateAngle();
  close.addEventListener('click', () => reader.close());
  reader.addEventListener('click', event => { if (event.target === reader) reader.close(); });
  reader.addEventListener('keydown', event => {
    if (event.target === angle || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    if (!event.repeat) show(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });

  // 只响应正文和插画上的单指横划，纵向阅读、选字与轨道滑块使用原生手势。
  let swipe = null;
  body.addEventListener('pointerdown', event => {
    swipe = null;
    if (!event.isPrimary || event.pointerType !== 'touch' || event.target.closest('button, .angle-control')) return;
    if (!window.getSelection()?.isCollapsed) return;
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp };
  });
  body.addEventListener('pointercancel', () => { swipe = null; });
  body.addEventListener('pointerup', event => {
    const start = swipe;
    swipe = null;
    if (!start || event.pointerId !== start.id || event.timeStamp - start.time > 650) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < Math.max(50, 1.8 * Math.abs(dy)) || !window.getSelection()?.isCollapsed) return;
    show(current + (dx < 0 ? 1 : -1));
  });
  document.getElementById('previousNote').addEventListener('click', () => show(current - 1));
  document.getElementById('nextNote').addEventListener('click', () => show(current + 1));
  document.getElementById('readFlight').addEventListener('click', () => show(notes.findIndex(n => n.id === 'flight')));
  document.getElementById('openFlight').addEventListener('click', locateFlight);
  flightButton.addEventListener('click', locateFlight);
  reader.querySelector('button[data-note="search"]').addEventListener('click', () => {
    reader.close();
    Search.open('PSD');
  });

  return { refresh };
})();
