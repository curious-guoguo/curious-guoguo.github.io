const Festivals = (() => {
  // 节日卡与隐藏关。轻点小 G、键盘口令和长按共用解锁逻辑。
  let isUnlocked = false;

  function refresh() {
    cardsHolder.replaceChildren();
    if (isUnlocked) SITE_DATA.festivals.forEach(renderFestivalCard);
    else initHolidays();
    syncVisibility();
  }

  function unlock() {
    if (isUnlocked) return;
    isUnlocked = true;
    SITE_DATA.festivals.forEach(renderFestivalCard);
    syncVisibility();
    if (idx === HIDDEN_IDX) playSprings(idx);
  }

  function celebrate(message) {
    unlock();
    play({ id: 'egg_konami', emojis: ['🎉', '✨', '🎊'], effect: 'firework', brightness: 1.5 });
    toast(message);
  }

  /* =========================================================
     音频合成
     ========================================================= */
  class AudioSynth {
    constructor() { this.ctx = null; this.currentNodes = []; }
    init() {
      try {
        if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (this.ctx.state === 'suspended') this.ctx.resume();
      } catch (e) { this.ctx = null; }
    }
    stop() { this.currentNodes.forEach(n => { try { n.stop(); } catch (e) {} }); this.currentNodes = []; }
    playTone(freq, duration, type = 'square', startTime = 0) {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator(); const gain = this.ctx.createGain();
      osc.type = type; osc.frequency.value = freq;
      const now = this.ctx.currentTime + startTime;
      gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(0.1, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(now); osc.stop(now + duration);
      this.currentNodes.push(osc);
      osc.onended = () => { this.currentNodes = this.currentNodes.filter(n => n !== osc); };
    }
    close() { if (this.ctx) { try { this.ctx.close(); } catch (e) {} this.ctx = null; } }
  }
  const synth = new AudioSynth();
  window.addEventListener('pagehide', () => synth.close());

  const NOTES = { 'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88, 'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00, 'B5': 987.77 };

  function playJingleBells() {
    synth.init(); synth.stop();
    const seq = [['E5', .25], ['E5', .25], ['E5', .5], ['E5', .25], ['E5', .25], ['E5', .5], ['E5', .25], ['G5', .25], ['C5', .5], ['D5', .25], ['E5', 1.0], ['F5', .25], ['F5', .25], ['F5', .25], ['F5', .25], ['F5', .25], ['E5', .25], ['E5', .25], ['E5', .25], ['E5', .25], ['D5', .25], ['D5', .25], ['E5', .25], ['D5', .5], ['G5', .5]];
    let t = 0; for (let [note, dur] of seq) { synth.playTone(NOTES[note], dur, 'square', t); t += dur; }
  }
  function playSpookySound() { synth.init(); synth.stop(); synth.playTone(150, .5, 'sawtooth', 0); synth.playTone(130, .5, 'sawtooth', .5); synth.playTone(100, 1.0, 'sawtooth', 1.0); }
  function playHappySound() { synth.init(); synth.stop(); synth.playTone(NOTES['C5'], .15, 'sine', 0); synth.playTone(NOTES['E5'], .15, 'sine', .15); synth.playTone(NOTES['G5'], .3, 'sine', .3); }
  function playFireworkSound() { synth.init(); synth.stop(); synth.playTone(800, .2, 'triangle', 0); synth.playTone(600, .3, 'triangle', .2); }

  const EFFECT_MAP = {
    firework: playFireworkSound,
    happy: playHappySound,
    spooky: playSpookySound,
    jingle: playJingleBells
  };

  /* =========================================================
     节日卡片
     ========================================================= */
  const trapCard = document.getElementById('trapCard');
  const trapProgress = document.getElementById('trapProgress');
  const cardsHolder = document.getElementById('festival-cards-holder');

  function initHolidays() {
    if (!cardsHolder) return;
    const today = new Date();
    SITE_DATA.festivals.filter(f => f.check(today)).forEach(f => {
      renderFestivalCard(f);
    });
  }
  let lastHolidayCheckDay = new Date().toDateString();
  setInterval(() => {
    const today = new Date().toDateString();
    if (today === lastHolidayCheckDay) return;
    lastHolidayCheckDay = today;
    if (!isUnlocked) refresh();
  }, 60 * 1000);

  function renderFestivalCard(f) {
    if (!cardsHolder) return;
    if (document.getElementById(`card-${f.id}`)) return;
    const card = document.createElement('div');
    card.id = `card-${f.id}`;
    card.className = 'link-card';
    const nameStr = tx(f.name);
    const descStr = tx(f.desc);
    if (f.isEscape) {
      card.style.position = 'fixed';
      card.style.zIndex = '9999';
      card.style.width = '200px';
      card.style.display = 'none';
      card.style.left = '0';
      card.style.top = '0';
      card.style.willChange = 'transform';
      card.style.transform = `translate3d(${Math.max(20, window.innerWidth - 240)}px, ${Math.max(20, window.innerHeight - 160)}px, 0)`;
      card.innerHTML = `<div class="link-title" style="color: #c4a0ff;">${nameStr}</div><div class="desc">${descStr}</div>`;
      card.dataset.ready = '1';
    } else {
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.innerHTML = `<div class="link-title" style="color: #ff9d00;">${nameStr}</div><div class="desc">${descStr}</div>`;
      card.addEventListener('click', () => play(f));
    }
    cardsHolder.appendChild(card);
  }

  /* 愚人节卡片仅在「隐藏关」页显示 */
  function syncVisibility() {
    const card = document.getElementById('card-april_fool');
    if (!card) return;
    card.style.display = (idx === HIDDEN_IDX && card.dataset.ready === '1') ? 'block' : 'none';
    if (idx === HIDDEN_IDX) requestAnimationFrame(startEscapeLoop);
  }

  let brightnessToken = 0;
  function play(f) {
    synth.stop(); window.setBgBrightness(1.0);
    const existingOverlay = document.querySelector('.effect-overlay');
    if (existingOverlay) existingOverlay.remove();
    if (f.effect && EFFECT_MAP[f.effect]) EFFECT_MAP[f.effect]();
    if (typeof f.brightness === 'number') window.setBgBrightness(f.brightness);
    if (!f.emojis || f.emojis.length === 0) return;

    const token = ++brightnessToken;
    const overlay = document.createElement('div');
    overlay.className = 'effect-overlay';
    document.body.appendChild(overlay);
    const animClass = f.bounce ? 'bouncing-emoji' : 'falling-emoji';
    const frag = document.createDocumentFragment();
    const COUNT = 60;
    for (let i = 0; i < COUNT; i++) {
      const span = document.createElement('span');
      span.className = animClass;
      span.textContent = f.emojis[Math.floor(Math.random() * f.emojis.length)];
      if (f.bounce) {
        span.style.left = '-50px';
        span.style.top = '0px';
        span.style.animationDuration = (Math.random() * 1 + 1.5).toFixed(2) + 's';
      } else {
        span.style.left = Math.random() * 100 + 'vw';
        span.style.fontSize = (Math.random() * 2 + 1).toFixed(2) + 'rem';
        span.style.animationDuration = (Math.random() * 2 + 2).toFixed(2) + 's';
      }
      span.style.animationDelay = (i * 0.05).toFixed(2) + 's';
      span.style.animationFillMode = 'forwards';
      frag.appendChild(span);
    }
    overlay.appendChild(frag);
    setTimeout(() => {
      if (!overlay.isConnected) return;
      overlay.style.opacity = '0';
      setTimeout(() => {
        if (!overlay.isConnected) return;
        overlay.remove();
        if (token === brightnessToken) window.setBgBrightness(1.0);
      }, 1000);
    }, 6000);
  }

  /* =========================================================
     隐藏彩蛋
     ========================================================= */
  let pressTimer = null, progressInterval = null, pressStartTime = 0;
  let isLongPressed = false;
  let activePointerId = null;
  let pointerStartX = 0, pointerStartY = 0, pointerMoved = false;

  function cancelTrapPress() {
    clearTimeout(pressTimer);
    clearInterval(progressInterval);
    if (trapProgress) trapProgress.style.width = '0%';
  }
  function startTrapPress() {
    cancelTrapPress();
    isLongPressed = false;
    pressStartTime = Date.now();
    if (trapProgress) trapProgress.style.width = '0%';
    const start = Date.now();
    progressInterval = setInterval(() => {
      if (trapProgress) trapProgress.style.width = Math.min(((Date.now() - start) / 3000) * 100, 100) + '%';
    }, 20);
    pressTimer = setTimeout(() => {
      isLongPressed = true;
      clearInterval(progressInterval);
      if (trapProgress) trapProgress.style.width = '100%';
      if (!isUnlocked) {
        unlock();
        toast(t('toast_eggs_unlocked'));
      }
      setTimeout(() => { if (trapProgress) trapProgress.style.width = '0%'; }, 300);
    }, 3000);
  }
  function endTrapPress() {
    clearTimeout(pressTimer);
    clearInterval(progressInterval);
    if (!isLongPressed) {
      if (trapProgress) trapProgress.style.width = '0%';
      if (Date.now() - pressStartTime < 3000) triggerRandomEvent();
    }
  }
  if (trapCard) {
    trapCard.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      activePointerId = e.pointerId;
      pointerStartX = e.clientX; pointerStartY = e.clientY;
      pointerMoved = false;
      startTrapPress();
    });
    trapCard.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activePointerId) return;
      if (Math.hypot(e.clientX - pointerStartX, e.clientY - pointerStartY) > 10) {
        pointerMoved = true;
        cancelTrapPress();
      }
    });
    trapCard.addEventListener('pointerup', (e) => {
      if (e.pointerId !== activePointerId) return;
      activePointerId = null;
      if (pointerMoved) return;
      endTrapPress();
    });
    trapCard.addEventListener('pointercancel', () => { activePointerId = null; cancelTrapPress(); });
    trapCard.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') {
        if (!isLongPressed) cancelTrapPress();
        activePointerId = null;
      }
    });
    trapCard.addEventListener('contextmenu', e => e.preventDefault());
    trapCard.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); startTrapPress(); }
    });
    trapCard.addEventListener('keyup', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); endTrapPress(); }
    });
  }

  let enteredFullscreen = false;
  function triggerRandomEvent() {
    const rickroll = 'https://www.bilibili.com/video/BV1GJ411x7h7';
    const rand = Math.floor(Math.random() * 4);
    const reqFullscreen = () => {
      const el = document.documentElement;
      if (document.fullscreenElement) return;
      let p = null;
      if (el.requestFullscreen) p = el.requestFullscreen();
      else if (el.webkitRequestFullscreen) p = el.webkitRequestFullscreen();
      if (p && p.then) p.then(() => { enteredFullscreen = true; }).catch(() => {});
      else enteredFullscreen = true;
    };
    if (rand === 0) {
      const w = window.open(rickroll, '_blank');
      if (!w) toast(t('toast_popup_blocked'));
    } else if (rand === 1 || rand === 2) {
      reqFullscreen();
      showErrorOverlay(rand === 1 ? 'blue' : 'mac');
    } else showErrorOverlay('404');
  }

  function showErrorOverlay(type) {
    if (document.querySelector('.fatal-error-overlay')) return;
    const overlay = document.createElement('div');
    overlay.className = 'fatal-error-overlay';
    let html = '';
    if (type === 'blue') {
      overlay.classList.add('blue-screen');
      html = `<h1>:(</h1><p>${t('err_blue')}</p>`;
    } else if (type === 'mac') {
      overlay.classList.add('mac-screen');
      html = `<div class="mac-spinner"></div><p>${t('err_mac')}</p>`;
    } else {
      overlay.classList.add('screen-404');
      html = `<h1>404</h1><p>${t('err_404')}</p>`;
    }
    overlay.innerHTML = html;
    let closed = false;
    const closeOverlay = () => {
      if (closed) return;
      closed = true;
      overlay.style.animation = 'none';
      overlay.style.transition = 'opacity .35s ease';
      overlay.style.opacity = '0';
      document.removeEventListener('keydown', onKey);
      setTimeout(() => {
        overlay.remove();
        if (enteredFullscreen && document.fullscreenElement) document.exitFullscreen().catch(() => {});
        enteredFullscreen = false;
      }, 360);
    };
    const onKey = (e) => { if (e.key === 'Escape' || e.key === 'Enter') closeOverlay(); };
    overlay.addEventListener('click', closeOverlay);
    document.addEventListener('keydown', onKey);
    setTimeout(closeOverlay, 8000);
    document.body.appendChild(overlay);
    overlay.tabIndex = 0;
    overlay.focus();
  }

  /* =========================================================
     愚人节逃跑
     ========================================================= */
  let mouseX = 0, mouseY = 0, currentAngle = Math.PI, isEscaping = false;
  let escapeGeneration = 0;
  function startEscapeLoop() {
    if (isEscaping) return;
    const eggEscape = document.getElementById('card-april_fool');
    if (!eggEscape || eggEscape.style.display === 'none' || !eggEscape.isConnected) return;
    if (mouseX === 0 && mouseY === 0) { mouseX = window.innerWidth / 2; mouseY = window.innerHeight * 0.6; }
    isEscaping = true;
    const generation = ++escapeGeneration;
    const w = eggEscape.offsetWidth || 200;
    const h = eggEscape.offsetHeight || 90;
    function update() {
      if (generation !== escapeGeneration) return;
      const el = document.getElementById('card-april_fool');
      if (!el || el.style.display === 'none' || !el.isConnected || document.hidden || !el.closest('.slide.active')) {
        isEscaping = false; return;
      }
      const centerX = window.innerWidth / 2, centerY = window.innerHeight / 2;
      let dx = mouseX - centerX, dy = mouseY - centerY;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) { dx = 1; dy = 0; }
      const mouseAngle = Math.atan2(dy, dx), targetAngle = mouseAngle + Math.PI;
      let deltaAngle = targetAngle - currentAngle;
      while (deltaAngle > Math.PI) deltaAngle -= Math.PI * 2;
      while (deltaAngle < -Math.PI) deltaAngle += Math.PI * 2;
      currentAngle += deltaAngle * 0.08;
      const R = Math.min(window.innerWidth, window.innerHeight) * 0.5;
      const targetCx = mouseX + Math.cos(currentAngle) * R;
      const targetCy = mouseY + Math.sin(currentAngle) * R;
      const margin = 8;
      const left = Math.min(Math.max(targetCx - w / 2, margin), window.innerWidth - w - margin);
      const top = Math.min(Math.max(targetCy - h / 2, margin), window.innerHeight - h - margin);
      el.style.transition = 'none';
      el.style.transform = `translate3d(${left}px, ${top}px, 0)`;
      el.style.opacity = '1';
      requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }
  function restartEscapeLoop() {
    if (!isEscaping) return;
    isEscaping = false;
    startEscapeLoop();
  }
  let escapeResizeTimer = null;
  window.addEventListener('resize', () => {
    if (!isEscaping) return;
    clearTimeout(escapeResizeTimer);
    escapeResizeTimer = setTimeout(restartEscapeLoop, 150);
  });

  // 鼠标移动时躲避。触屏只响应完成的点击，手指按下和滚动都不追踪。
  window.addEventListener('pointermove', (e) => {
    if (!InputMode.mouse) return;
    mouseX = e.clientX; mouseY = e.clientY; startEscapeLoop();
  }, { passive: true });
  window.addEventListener('click', (e) => {
    if (!InputMode.touch || !e.detail || !e.target.closest('.slide.active')) return;
    mouseX = e.clientX; mouseY = e.clientY; startEscapeLoop();
  }, { passive: true });

  return { refresh, unlock, syncVisibility, play, celebrate };
})();
