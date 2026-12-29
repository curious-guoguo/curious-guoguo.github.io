// 用确定的帧间隔覆盖升降档，不受执行测试的机器负载影响。
const assert = require('node:assert/strict');
const test = require('node:test');
const vm = require('node:vm');
const path = require('node:path');
const code = require('node:fs').readFileSync(path.join(__dirname, '../js/quality.js'), 'utf8');

function simulate({ opaque = false, supported = true } = {}) {
  let now = 0, id = 0;
  const handlers = {};
  const frames = new Map(), timers = new Map();
  const addEventListener = (type, fn) => { handlers[type] = fn; };
  const fire = (name, options = {}) => handlers[name]?.(options);
  const window = { addEventListener };
  const root = { dataset: {}, classList: { contains: () => false } };
  const document = { documentElement: root, hidden: false, addEventListener };
  const query = { matches: opaque, addEventListener };
  vm.runInNewContext(code, {
    window, document, CSS: { supports: () => supported }, matchMedia: () => query,
    performance: { now: () => now },
    requestAnimationFrame(fn) { frames.set(++id, fn); return id; },
    cancelAnimationFrame(key) { frames.delete(key); },
    setTimeout(fn, delay) { timers.set(++id, { fn, at: now + delay }); return id; },
    clearTimeout(key) { timers.delete(key); }
  });
  function advance(ms, fps = 60) {
    for (let i = 0; i < Math.round(ms * fps / 1000); i++) {
      now += 1000 / fps;
      for (const [key, { fn, at }] of timers) {
        if (at <= now) { timers.delete(key); fn(); }
      }
      assert.ok(frames.size <= 1, '同一时刻只允许一次采样');
      for (const [key, fn] of [...frames]) {
        frames.delete(key);
        fn(now);
      }
    }
  }
  return {
    advance, fire, preferences: query, document,
    level: () => root.dataset.glass, activate: () => window.checkGlass?.(),
    select: mode => window.glassQuality?.select(mode), choice: () => window.glassQuality?.preference,
    waiting: () => frames.size + timers.size
  };
}

test('稳定的 60、90 和 120 帧都能启用完整材质，空闲后停止采样', () => {
  for (const fps of [60, 90, 120]) {
    const p = simulate();
    p.activate();
    assert.equal(p.level(), 'full');
    p.advance(800, fps);
    assert.equal(p.level(), 'full');
    p.advance(700, fps);
    assert.equal(p.level(), 'full');
    p.advance(3000, fps);
    assert.equal(p.waiting(), 0);
  }
});

test('短暂卡顿和临界帧率不会让样式来回切换', () => {
  const p = simulate();
  p.activate();
  p.advance(3200, 50);
  assert.equal(p.level(), 'full');
  p.fire('pointerdown');
  p.advance(4000, 60);
  assert.equal(p.level(), 'full');
  p.fire('keydown');
  p.advance(480, 25);
  p.advance(2400, 60);
  p.fire('resize');
  p.advance(3200, 50);
  assert.equal(p.level(), 'full');
  assert.equal(p.waiting(), 0);
});

test('滚动时持续掉帧降档，冷却后重新测量，反复掉帧时等待实际操作', () => {
  const p = simulate();
  p.activate();
  p.advance(4000);
  for (let step = 0; step < 15; step++) {
    p.fire('scroll');
    p.advance(100, 30);
  }
  assert.equal(p.level(), 'lite');
  p.advance(5500);
  p.activate();
  assert.equal(p.level(), 'lite');
  p.advance(2900);
  assert.equal(p.level(), 'full');
  p.advance(1700, 25);
  assert.equal(p.level(), 'lite');
  p.advance(16000);
  assert.equal(p.level(), 'lite');
  assert.equal(p.waiting(), 0);
  p.fire('scroll');
  p.advance(2200);
  assert.equal(p.level(), 'full');
});

test('低帧率首次加载自动降档，后台不误判，前台重新采样', () => {
  const p = simulate();
  p.activate();
  p.advance(1500, 30);
  assert.equal(p.level(), 'lite');
  p.document.hidden = true;
  p.fire('visibilitychange');
  p.fire('scroll');
  assert.equal(p.waiting(), 0);
  p.advance(60000, 1);
  p.document.hidden = false;
  p.fire('visibilitychange');
  p.advance(3000);
  assert.equal(p.level(), 'full');
  p.fire('pagehide');
  assert.equal(p.waiting(), 0);
  p.fire('pageshow', { persisted: true });
  p.advance(800, 15);
  assert.equal(p.level(), 'full');
});

test('无滤镜支持或要求不透明时跳过采样，系统偏好变化立即生效', () => {
  const absent = simulate({ supported: false });
  absent.activate();
  assert.equal(absent.waiting(), 0);
  const p = simulate({ opaque: true });
  p.activate();
  p.fire('keydown');
  assert.equal(p.waiting(), 0);
  p.preferences.matches = false;
  p.fire('change');
  p.advance(2400);
  assert.equal(p.level(), 'full');
  p.preferences.matches = true;
  p.fire('change');
  assert.equal(p.waiting(), 0);
  assert.equal(p.level(), undefined);
});

test('手动档位不受采样影响，系统不透明偏好优先，自动模式可重新降档', () => {
  const p = simulate();
  p.select('lite');
  p.fire('scroll');
  p.advance(4000, 120);
  assert.equal(p.level(), 'lite');
  assert.equal(p.waiting(), 0);
  p.select('full');
  p.fire('scroll');
  p.advance(5000, 18);
  assert.equal(p.level(), 'full');
  assert.equal(p.waiting(), 0);
  p.preferences.matches = true;
  p.fire('change');
  p.select('lite');
  assert.equal(p.level(), undefined);
  p.preferences.matches = false;
  p.fire('change');
  assert.equal(p.level(), 'lite');
  p.select('auto');
  assert.equal(p.choice(), 'auto');
  p.advance(2600, 20);
  assert.equal(p.level(), 'lite');
  p.activate();
  p.advance(8800, 90);
  assert.equal(p.level(), 'full');
});

test('单次超长停顿不应连同恢复期触发降档，连续长帧仍要降档', () => {
  const p = simulate();
  p.activate();
  p.advance(17, 60);
  p.advance(1900, 1000 / 1900);
  p.advance(635, 35);
  assert.equal(p.level(), 'full');
  p.advance(3400, 60);
  assert.equal(p.level(), 'full');
  assert.equal(p.waiting(), 0);
  p.activate();
  p.advance(17, 60);
  p.advance(4200, 1000 / 700);
  assert.equal(p.level(), 'lite');
});

test('先暂停装饰，帧率恢复就保留折射；反复卡顿时避免频繁开关动画', () => {
  const p = simulate();
  const scene = () => p.document.documentElement.dataset.ambient;
  p.activate();
  p.advance(730, 30);
  assert.equal(p.level(), 'full');
  assert.equal(scene(), 'still');
  p.advance(2150, 60);
  assert.equal(p.level(), 'full');
  assert.equal(scene(), undefined);
  p.fire('scroll');
  p.advance(1050, 25);
  assert.equal(p.level(), 'full');
  assert.equal(scene(), 'still');
  p.advance(5500, 60);
  assert.equal(p.level(), 'full');
  assert.equal(scene(), 'still');
  assert.equal(p.waiting(), 0);
  p.advance(14500);
  p.fire('pointerdown');
  p.advance(3500);
  assert.equal(scene(), undefined);
  assert.equal(p.waiting(), 0);
});

test('操作持续卡顿时继续降档，手动选择或系统限制会取消自动暂停', () => {
  const p = simulate();
  const scene = () => p.document.documentElement.dataset.ambient;
  p.activate();
  p.advance(1550, 25);
  assert.equal(p.level(), 'lite');
  p.select('full');
  assert.equal(p.level(), 'full');
  assert.equal(scene(), undefined);
  p.select('auto');
  p.activate();
  p.advance(800, 24);
  assert.equal(scene(), 'still');
  p.preferences.matches = true;
  p.fire('change');
  assert.equal(scene(), undefined);
  assert.equal(p.level(), undefined);
  assert.equal(p.waiting(), 0);
});

test('在同一控件中持续移动也能检测卡顿，手动模式和停手后不轮询', () => {
  const p = simulate();
  p.activate();
  p.advance(4500);
  assert.equal(p.waiting(), 0);
  for (let i = 0; i < 100; i++) p.fire('pointermove');
  assert.equal(p.waiting(), 1);
  p.advance(750, 30);
  assert.equal(p.level(), 'full');
  assert.equal(p.document.documentElement.dataset.ambient, 'still');
  p.advance(900, 30);
  assert.equal(p.level(), 'lite');
  p.select('full');
  p.fire('pointermove');
  assert.equal(p.waiting(), 0);
  p.select('auto');
  p.advance(5200);
  assert.equal(p.waiting(), 0);
});

test('启动阶段不把脚本和字体加载耗时计入帧率，启动后仍能响应持续慢帧', () => {
  const p = simulate();
  let starting = true;
  p.document.documentElement.classList.contains = name => starting && name === 'starting';
  p.fire('pointerover');
  p.advance(4000, 20);
  assert.equal(p.level(), 'full');
  assert.equal(p.document.documentElement.dataset.ambient, undefined);
  p.activate(); // init 中的 activateSlide
  starting = false;
  p.advance(2400, 20);
  assert.equal(p.level(), 'lite');
});
