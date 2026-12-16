// 首页、目录和翻篇共用同一份文章数据。故事的互动只在本页生效。
const Journal = (() => {
  const notes = SITE_DATA.notes;
  const reader = document.querySelector('.reader');
  const body = reader.querySelector('.reader-body');
  const close = reader.querySelector('.reader-close');
  const list = document.getElementById('noteList');
  const allNotes = document.getElementById('allNotes');
  const directory = document.getElementById('noteDirectory');
  const indexButton = document.getElementById('readerIndex');
  const footer = reader.querySelector('footer');
  const angle = document.getElementById('orbitAngle');
  const flight = SITE_ENTRIES.find(item => item.card.url?.endsWith('/flightsim2/'));
  const flightButton = reader.querySelector('button[data-note="flight"]');
  const storyPanel = reader.querySelector('.story-panel');
  const storyLabel = document.getElementById('storyLabel');
  const action = document.getElementById('storyAction');
  const message = document.getElementById('storyMessage');
  const tuner = reader.querySelector('.tuner');
  const frequency = document.getElementById('frequency');
  const revealed = new Set();
  let current = 0;

  function updateStory() {
    const note = notes[current];
    const text = tx(note.text);
    const radio = note.id === 'radio';
    const ready = radio ? frequency.valueAsNumber === 973 : revealed.has(note.id);
    storyLabel.textContent = t('journal_series') + '  ·  ' + String(current + 1).padStart(2, '0');
    action.hidden = radio;
    tuner.hidden = !radio;
    if (radio) {
      const value = (frequency.valueAsNumber / 10).toLocaleString(document.documentElement.lang, { minimumFractionDigits: 1 }) + ' MHz';
      document.getElementById('tunerLabel').textContent = text.action;
      tuner.querySelector('output').value = value;
      frequency.setAttribute('aria-valuetext', value);
    } else {
      action.textContent = ready ? text.undo : text.action;
      action.setAttribute('aria-expanded', String(ready));
    }
    reader.classList.toggle('is-revealed', ready);
    message.textContent = ready ? text.reveal : '';
  }

  function toggleStory() {
    const id = notes[current].id;
    if (id === 'platform' && revealed.has(id)) {
      revealed.clear();
      frequency.value = frequency.defaultValue;
      show(0);
      return;
    }
    if (revealed.has(id)) revealed.delete(id);
    else revealed.add(id);
    updateStory();
    if (message.textContent) message.scrollIntoView({ block: 'nearest' });
  }

  function setDirectory(open) {
    directory.hidden = !open;
    body.hidden = footer.hidden = indexButton.hidden = open;
    reader.setAttribute('aria-labelledby', open ? 'readerHeading' : 'noteTitle');
  }

  function openDirectory() {
    const inReader = reader.open;
    setDirectory(true);
    if (!inReader) reader.showModal();
    directory.scrollTop = 0;
    directory.querySelectorAll('button')[inReader ? current : 0]?.focus();
  }

  function updateAngle() {
    reader.querySelector('.orbit').style.transform = 'rotate(' + angle.value + 'deg)';
    angle.nextElementSibling.value = angle.value + '°';
    angle.setAttribute('aria-valuetext', angle.value + '°');
  }

  function show(index) {
    current = (index + notes.length) % notes.length;
    const note = notes[current];
    const { title, paragraphs } = tx(note.text);
    setDirectory(false);
    storyLabel.hidden = storyPanel.hidden = !note.series;
    if (note.series) updateStory();
    else reader.classList.remove('is-revealed');
    for (const part of reader.querySelectorAll('[data-note]')) {
      part.toggleAttribute('hidden', part.dataset.note !== note.id || (part === flightButton && !flight));
    }
    document.getElementById('noteTitle').textContent = title;
    document.getElementById('noteParagraphs').replaceChildren(...paragraphs.map(p => element('p', '', p)));
    document.getElementById('noteIndex').textContent = (current + 1) + ' / ' + notes.length;
    if (!reader.open) reader.showModal();
    else if (!reader.contains(document.activeElement) || document.activeElement.closest('[hidden]')) {
      close.focus({ preventScroll: true });
    }
    body.scrollTop = 0;
  }

  function refresh() {
    close.setAttribute('aria-label', t('modal_close'));
    allNotes.querySelector('span').textContent = t('journal_all').replace('{n}', notes.length);
    list.replaceChildren(...notes.slice(0, 3).map((note, index) => {
      const button = element('button', 'note-link');
      button.type = 'button';
      button.setAttribute('aria-haspopup', 'dialog');
      const art = element('span', 'thumb thumb-' + note.id);
      const arrow = element('span', 'note-chevron', '›');
      arrow.setAttribute('aria-hidden', 'true');
      const { title, caption } = tx(note.text);
      button.setAttribute('aria-label', title);
      const label = element('span', 'note-label');
      label.append(element('span', 'note-long', title), element('span', 'note-short', caption));
      button.append(art, label, arrow);
      button.addEventListener('click', () => show(index));
      return button;
    }));
    const entries = [];
    notes.forEach((note, index) => {
      if (index === 0 || note.series !== notes[index - 1].series) {
        entries.push(element('h3', '', t(note.series ? 'journal_series' : 'journal_notes')));
      }
      const button = element('button', 'directory-entry');
      button.type = 'button';
      button.dataset.id = note.id;
      const arrow = element('span', 'directory-arrow', '›');
      arrow.setAttribute('aria-hidden', 'true');
      button.append(element('span', 'thumb thumb-' + note.id), element('span', '', tx(note.text).title), arrow);
      button.addEventListener('click', () => show(index));
      entries.push(button);
    });
    directory.replaceChildren(...entries);
    document.querySelector('.project').hidden = !flight;
    if (flight) {
      document.getElementById('projectName').textContent = tx(flight.card.title);
      document.getElementById('projectSummary').textContent = tx(flight.card.desc);
    }
    if (reader.open && directory.hidden) show(current);
  }

  function locateFlight() {
    if (reader.open) reader.close();
    if (flight) Cards.reveal(flight);
  }

  angle.addEventListener('input', updateAngle);
  frequency.addEventListener('input', updateStory);
  frequency.addEventListener('change', () => {
    if (message.textContent) message.scrollIntoView({ block: 'nearest' });
  });
  action.addEventListener('click', toggleStory);
  allNotes.addEventListener('click', openDirectory);
  indexButton.addEventListener('click', openDirectory);
  updateAngle();
  close.addEventListener('click', () => reader.close());
  reader.addEventListener('click', event => { if (event.target === reader) reader.close(); });
  reader.addEventListener('keydown', event => {
    if (!directory.hidden || event.target.matches('input') || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    if (!event.repeat) show(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });

  // 只响应正文和插画上的单指横划，纵向阅读、选字与轨道滑块使用原生手势。
  let swipe = null;
  body.addEventListener('pointerdown', event => {
    swipe = null;
    if (!event.isPrimary || event.pointerType !== 'touch' || event.target.closest('button, label')) return;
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
