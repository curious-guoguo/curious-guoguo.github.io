// 只在打开页面、切页和操作期间测量。使用相邻绘制帧的间隔，不采集设备信息。
(() => {
  if (!CSS.supports('backdrop-filter', 'blur(1px)') &&
      !CSS.supports('-webkit-backdrop-filter', 'blur(1px)')) return;

  const root = document.documentElement;
  const opaque = matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)');
  const period = 600;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let pauses = 0, motionAfter = 0;
  function resetAmbient() {
    delete root.dataset.ambient;
    pauses = motionAfter = 0;
  }
  const saved = typeof safeGet === 'function' ? safeGet('site_glass') : null;
  let preference = ['full', 'lite'].includes(saved) ? saved : 'auto';
  window.glassQuality = {
    get preference() { return preference; },
    select(value) {
      if (!['auto', 'full', 'lite'].includes(value) || preference === value) return;
      preference = value;
      resetAmbient();
      if (typeof safeSet === 'function') safeSet('site_glass', value);
      retryAt = retries = 0;
      resume();
    }
  };
  let frame = null, timer, last, since, count, late, remaining;
  let skippedPause = false;
  let good = 0, poor = 0, retryAt = 0, retries = 0;

  function reset(now) {
    last = since = now;
    late = count = 0;
  }

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    clearTimeout(timer);
    frame = null;
    good = poor = 0;
  }

  function measure(now) {
    if (last === undefined) reset(now);
    // 冷启动时编译图形效果或系统暂停，可能使单帧覆盖整个采样窗口。
    // 一轮测量只排除一次长停顿。连续长帧仍参与判断，避免慢设备卡在完整档。
    if (!skippedPause && now - last >= period / 2) {
      since += now - last;
      last = now;
      skippedPause = true;
    }
    if (now > last) {
      if (now - last > 27) late++;
      count++;
      last = now;
    }
    const elapsed = now - since;
    if (elapsed >= period) {
      const fps = count * 1000 / elapsed;
      const missed = late / count;
      good = fps >= 54 && missed <= .08 ? good + 1 : 0;
      poor = fps < 45 || missed >= .22 ? poor + 1 : 0;
      reset(now);
      remaining--;

      // 分开升、降档阈值。一次加载慢、偶尔丢一帧或帧率在临界值附近都不会闪烁。
      const level = root.dataset.glass;
      // 优先保留手指和指针下的折射。先停循环动画，再用下一段真实帧判断材质是否太重。
      if (level === 'full' && poor === 1 && !root.dataset.ambient && !reduced.matches) {
        root.dataset.ambient = 'still';
        pauses++;
        // 首次暂停后只要连续流畅就可重试。频繁停顿则延长等待，到后续操作时再复测。
        motionAfter = now + Math.min(60000, (pauses - 1) * 15000);
        // 下一次回调对应的仍是暂停前提交的那一帧。
        reset(undefined);
        remaining = Math.max(remaining, 4);
      } else if (level === 'full' && root.dataset.ambient === 'still' && good >= 3 && now >= motionAfter) {
        delete root.dataset.ambient;
        good = 0;
        remaining = Math.max(remaining, 2);
      } else if (level === 'full' && !root.dataset.ambient && good >= 4) {
        pauses = 0;
      }
      if (level !== 'lite' && poor >= 2) {
        root.dataset.glass = 'lite';
        stop();
        // 首次降档后主动复测一次。若完整效果再次拖慢页面，延长冷却，等下次操作再试。
        retries++;
        retryAt = performance.now() + Math.min(30000, retries * 6000);
        if (retries === 1) timer = setTimeout(check, 6010);
        return;
      }
      if (level !== 'full' && good >= (level === 'lite' ? 3 : 2)) {
        root.dataset.glass = 'full';
        good = poor = 0;
        remaining = 3; // 完整材质绘制后再确认一次。
      }
      if (remaining <= 0) return stop();
    }
    frame = requestAnimationFrame(measure);
  }

  function check() {
    // 延迟加载脚本和初始化期间的长帧不能代表交互帧率。首屏就绪时会重新请求采样。
    if (root.classList.contains('first-surface') || root.classList.contains('starting')) return;
    if (preference !== 'auto' || opaque.matches || document.hidden || performance.now() < retryAt) return;
    remaining = 4;
    if (frame !== null) return;
    clearTimeout(timer);
    skippedPause = false;
    reset(undefined);
    frame = requestAnimationFrame(measure);
  }

  function resume() {
    stop();
    if (opaque.matches) {
      resetAmbient();
      delete root.dataset.glass;
      retryAt = retries = 0;
    } else if (preference !== 'auto') {
      root.dataset.glass = preference;
    } else if (!document.hidden) {
      // 首屏和持续处于 45–53 fps 的设备也有玻璃，持续卡顿才降档。
      if (!root.dataset.glass || !retryAt) root.dataset.glass = 'full';
      timer = setTimeout(check, Math.max(350, retryAt - performance.now() + 10));
    }
  }

  opaque.addEventListener('change', resume);
  document.addEventListener('visibilitychange', resume);
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', e => { if (e.persisted) resume(); });
  for (const type of ['scroll', 'pointerdown', 'pointerover', 'keydown', 'resize']) {
    window.addEventListener(type, check, { passive: true, capture: true });
  }
  // 在同一个控件里持续移动也会重绘高光，无需每个坐标都启动一次采样。
  let lastMove = -Infinity;
  window.addEventListener('pointermove', () => {
    if (preference !== 'auto' || reduced.matches || opaque.matches) return;
    const now = performance.now();
    if (now - lastMove < 900) return;
    lastMove = now;
    check();
  }, { passive: true });
  window.checkGlass = () => {
    if (preference !== 'auto' || opaque.matches || document.hidden) return;
    if (performance.now() < retryAt) return;
    clearTimeout(timer);
    if (root.classList.contains('starting')) timer = setTimeout(check, 600);
    else check();
  };
  resume();
})();
