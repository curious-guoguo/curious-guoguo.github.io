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
