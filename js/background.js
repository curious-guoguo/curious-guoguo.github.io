/* =========================================================
   WebGL 背景
   ========================================================= */
(function initWebGL() {
  window.setBgBrightness = () => {};
  window.setBgTheme = () => {};

  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return;

  const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
  const precision = hp && hp.precision > 0 ? 'highp' : 'mediump';

  const vsSource = `
    attribute vec2 position;
    void main() { gl_Position = vec4(position, 0.0, 1.0); }
  `;
  const fsSource = `
    precision ${precision} float;
    uniform float u_time;
    uniform vec2 u_resolution;
    uniform float u_brightness;
    uniform float u_theme;

    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }
    float snoise(vec2 v) {
        const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
        vec2 i  = floor(v + dot(v, C.yy) );
        vec2 x0 = v -   i + dot(i, C.xx);
        vec2 i1;
        i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        vec4 x12 = x0.xyxy + C.xxzz;
        x12.xy -= i1;
        i = mod289(i);
        vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 )) + i.x + vec3(0.0, i1.x, 1.0 ));
        vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
        m = m*m ; m = m*m ;
        vec3 x = 2.0 * fract(p * C.www) - 1.0;
        vec3 h = abs(x) - 0.5;
        vec3 ox = floor(x + 0.5);
        vec3 a0 = x - ox;
        m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
        vec3 g;
        g.x  = a0.x  * x0.x  + h.x  * x0.y;
        g.yz = a0.yz * x12.xz + h.yz * x12.yw;
        return 130.0 * dot(m, g);
    }

    void main() {
        vec2 uv = gl_FragCoord.xy / u_resolution.xy;
        uv.x *= u_resolution.x / u_resolution.y;
        float t = u_time * 0.15;

        vec2 p1 = vec2(0.2 + 0.15 * sin(t), 0.8 + 0.15 * cos(t));
        vec2 p2 = vec2(0.8 + 0.15 * cos(t*0.8), 0.2 + 0.15 * sin(t*0.9));
        vec2 p3 = vec2(0.5 + 0.2 * sin(t*0.7), 0.5 + 0.2 * cos(t*0.6));

        vec3 c1 = vec3(0.17, 0.30, 1.0);
        vec3 c2 = vec3(0.61, 0.30, 0.86);
        vec3 c3 = vec3(0.0, 0.7, 0.84);

        float d1 = length(uv - p1);
        float d2 = length(uv - p2);
        float d3 = length(uv - p3);

        float noise = snoise(uv * 3.0 + t * 2.0) * 0.1;

        vec3 baseDark = vec3(0.02, 0.03, 0.05);
        vec3 baseLight = vec3(0.88, 0.91, 0.97);
        vec3 color = mix(baseDark, baseLight, u_theme);

        float glowAmt = mix(1.0, 0.60, u_theme);
        color += c1 * smoothstep(0.7, 0.0, d1 + noise) * 0.6 * glowAmt;
        color += c2 * smoothstep(0.8, 0.0, d2 - noise) * 0.5 * glowAmt;
        color += c3 * smoothstep(0.6, 0.0, d3 + noise) * 0.4 * glowAmt;

        float vignette = smoothstep(1.2, 0.3, length(uv - vec2(0.5)));
        vignette = mix(vignette, mix(0.88, 1.0, vignette), u_theme);
        color *= vignette;
        color *= u_brightness;

        gl_FragColor = vec4(color, 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('Shader compile failed:', gl.getShaderInfoLog(s));
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  let program = null, uTime = null, uRes = null, uBrightness = null, uTheme = null;
  let vbo = null;
  let elapsed = 0, lastTime = 0;
  let targetBrightness = 1.0, currentBrightness = 1.0;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let targetTheme = resolveTheme(themePreference) === 'light' ? 1 : 0;
  let currentTheme = targetTheme;

  let rafId = null;
  let glLost = false;
  let visible = !document.hidden;

  function buildResources() {
    const vs = compile(gl.VERTEX_SHADER, vsSource);
    const fs = compile(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) { if (vs) gl.deleteShader(vs); if (fs) gl.deleteShader(fs); return false; }
    program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link failed:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      program = null;
      return false;
    }
    gl.useProgram(program);
    if (vbo) { gl.deleteBuffer(vbo); vbo = null; }
    const positions = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
    vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
    const posAttr = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(posAttr);
    gl.vertexAttribPointer(posAttr, 2, gl.FLOAT, false, 0, 0);
    uTime = gl.getUniformLocation(program, 'u_time');
    uRes = gl.getUniformLocation(program, 'u_resolution');
    uBrightness = gl.getUniformLocation(program, 'u_brightness');
    uTheme = gl.getUniformLocation(program, 'u_theme');
    return true;
  }
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  function startLoop() { if (rafId === null) { lastTime = 0; rafId = requestAnimationFrame(render); } }
  function stopLoop() { if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } }
  function render(time) {
    rafId = null;
    if (!visible || glLost || !program) return;
    if (lastTime) elapsed += Math.min((time - lastTime) / 1000, 0.1);
    lastTime = time;
    const step = reduceMotion.matches ? 1 : .05;
    currentBrightness += (targetBrightness - currentBrightness) * step;
    currentTheme += (targetTheme - currentTheme) * step;
    gl.uniform1f(uBrightness, currentBrightness);
    gl.uniform1f(uTime, elapsed);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTheme, currentTheme);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    if (!reduceMotion.matches) rafId = requestAnimationFrame(render);
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault(); glLost = true; stopLoop();
    program = null; vbo = null; uTime = uRes = uBrightness = uTheme = null;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    program = null; vbo = null; uTime = uRes = uBrightness = uTheme = null;
    if (buildResources()) { resize(); glLost = false; lastTime = 0; startLoop(); }
  });
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { resize(); startLoop(); }, 100);
  });
  // 减少动态效果时只在偏好、尺寸或亮度变化时重绘一帧。
  reduceMotion.addEventListener('change', startLoop);
  window.setBgBrightness = (val) => { targetBrightness = val; startLoop(); };
  window.setBgTheme = (isLight) => { targetTheme = isLight ? 1 : 0; startLoop(); };
  document.addEventListener('visibilitychange', () => {
    visible = !document.hidden;
    if (!visible) stopLoop();
    else if (!glLost && program) startLoop();
  });
  window.addEventListener('pagehide', stopLoop);
  window.addEventListener('pageshow', (e) => { if (e.persisted && !glLost && program) startLoop(); });

  if (!buildResources()) return;
  resize();
  startLoop();
})();
