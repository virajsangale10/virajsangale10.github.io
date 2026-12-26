/* ============================================================
   Motion layer (GSAP + Lenis). Runs after site.js has built the page.
   One idea: a trail map that calms into running-track lanes as you
   scroll, with one runner and one orange line travelling through it.

   Skipped completely when the visitor prefers reduced motion, or if the
   libraries didn't load: the page then works as a normal static page.
   ============================================================ */
(() => {
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText || !window.Lenis) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.defaults({ ease: 'expo.out', duration: 1.2 });

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const { clamp, interpolate: mix } = gsap.utils;
  const RACE_KM = 21.1; // the page is a half marathon from top to bottom
  root.classList.add('gs');

  /* ---------- Colours come from the stylesheet, so dark mode just works ---------- */
  const color = {};
  const readColors = () => {
    const s = getComputedStyle(root);
    ['ink', 'paper', 'accent', 'soft'].forEach(k => { color[k] = s.getPropertyValue('--' + k).trim(); });
  };
  readColors();
  const repaint = []; // things to redraw when the colour scheme changes
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { readColors(); repaint.forEach(f => f()); });

  /* ---------- Smooth scrolling (wheel and links; touch stays native) ---------- */
  const lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  new MutationObserver(() => document.body.classList.contains('locked') ? lenis.stop() : lenis.start())
    .observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    const to = a && document.getElementById(a.hash.slice(1));
    if (!to || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    const top = to.id === 'home' ? 0 : to.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(to).scrollMarginTop);
    lenis.scrollTo(top, { duration: 1.6, easing: t => 1 - Math.pow(1 - t, 4) });
    to.tabIndex = -1;
    to.focus({ preventScroll: true });
  });

  /* ============================================================
     The map: contour lines drawn on the GPU behind the page.
     order 0 = hills, order 1 = the bend of a running track.
     ============================================================ */
  const BOLD = innerWidth < 900 ? 0.4 : 0.75;
  // route = how strongly the orange line shows: bold in the opening, quiet behind text
  const field = { order: 0, reveal: 0, route: BOLD, calm: 1, mx: 0, my: 0, heat: 0 };
  (function map() {
    const cv = document.createElement('canvas');
    cv.id = 'field';
    cv.setAttribute('aria-hidden', 'true');
    const gl = cv.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    const VS = `#version 300 es
      void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
    const FS = `#version 300 es
      precision highp float;
      uniform vec2 res, mouse; uniform vec3 ink, accent;
      uniform float time, order, reveal, travel, heat, px, bold;
      out vec4 o;
      vec3 perm(vec3 x){ return mod((x * 34. + 1.) * x, 289.); }
      float noise(vec2 v){ // simplex noise
        const vec4 C = vec4(.211324865, .366025404, -.577350269, .024390244);
        vec2 i = floor(v + dot(v, C.yy)), a = v - i + dot(i, C.xx);
        vec2 s = a.x > a.y ? vec2(1, 0) : vec2(0, 1);
        vec4 b = a.xyxy + C.xxzz; b.xy -= s; i = mod(i, 289.);
        vec3 p = perm(perm(i.y + vec3(0., s.y, 1.)) + i.x + vec3(0., s.x, 1.));
        vec3 m = max(.5 - vec3(dot(a, a), dot(b.xy, b.xy), dot(b.zw, b.zw)), 0.); m *= m; m *= m;
        vec3 x = 2. * fract(p * C.www) - 1., h = abs(x) - .5, g = x - floor(x + .5);
        m *= 1.79284291 - .85373472 * (g * g + h * h);
        return 130. * dot(m, vec3(g.x * a.x + h.x * a.y, g.yz * b.xz + h.yz * b.yw));
      }
      void main(){
        vec2 s = (gl_FragCoord.xy - .5 * res) / res.y;
        vec2 p = s + vec2(0., -travel);
        float hills = noise(p * .75 + vec2(time * .012, 3.)) * .62 + noise(p * 1.7 + vec2(9., time * .018)) * .2;
        vec2 m = s - mouse;
        hills += heat * .3 * exp(-dot(m, m) * 11.);
        float lanes = (length(s - vec2(.35, -1.75)) - 1.75) * 1.05;
        float h = mix(hills, lanes, order) * 8.;
        float w = fwidth(h), k = floor(h + .5);
        float d = abs(h - k) / max(w, 1e-5) / px;
        float thin = 1. - smoothstep(.25, 1.15, d), route = 1. - smoothstep(.7, 1.7, d);
        float index = mod(k, 4.) == 0. ? 1. : .55;     // every fourth line is heavier, as on a map
        float is = k == 1. ? 1. : 0.;                  // one line is the route
        float r = length(s - vec2(.3, .1));
        float show = smoothstep(reveal, reveal - .35, r);
        float a = mix(thin * index, route * bold, is) * show;
        vec3 c = mix(ink, accent, is);
        a *= mix(.11 + bold * .11, 1., is);
        o = vec4(c * a, a);
      }`;
    const prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([type, src]) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
    });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    document.body.prepend(cv);
    gl.useProgram(prog);
    const u = {};
    ['res', 'mouse', 'ink', 'accent', 'time', 'order', 'reveal', 'travel', 'heat', 'px', 'bold'].forEach(n => { u[n] = gl.getUniformLocation(prog, n); });
    const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
    const paint = () => { gl.uniform3fv(u.ink, rgb(color.ink)); gl.uniform3fv(u.accent, rgb(color.accent)); };
    paint();
    repaint.push(paint);

    let quality = Math.min(devicePixelRatio || 1, 1.75);
    const size = () => {
      const w = Math.round(cv.clientWidth * quality), h = Math.round(cv.clientHeight * quality);
      if (cv.width === w && cv.height === h) return;
      cv.width = w; cv.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(u.res, w, h);
      gl.uniform1f(u.px, Math.max(1, quality));
    };
    size();
    addEventListener('resize', size);

    const mouse = { x: 0.4, y: 0.1, heat: 0 };
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      addEventListener('pointermove', e => { mouse.x = (e.clientX - innerWidth / 2) / innerHeight; mouse.y = (innerHeight / 2 - e.clientY) / innerHeight; mouse.heat = 1; }, { passive: true });
      root.addEventListener('pointerleave', () => { mouse.heat = 0; });
    }
    let frame = 0, slow = 0, live = true, last = '';
    const covered = () => !$('#sheet').hidden;
    gsap.ticker.add((t, dt) => {
      // On a slow device: first draw fewer pixels, then stop the idle drift
      slow = dt > 30 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 40) { slow = 0; if (quality > 0.8) { quality = Math.max(0.75, quality * 0.65); size(); } else live = false; }
      const ease = 1 - Math.exp(-dt / 220);
      field.mx += (mouse.x - field.mx) * ease;
      field.my += (mouse.y - field.my) * ease;
      field.heat += (mouse.heat - field.heat) * ease;
      const bold = field.route * field.calm;
      const now = [scrollY, bold, field.order, field.reveal, field.mx.toFixed(3), field.my.toFixed(3), field.heat.toFixed(2)].join();
      const moving = now !== last;
      if (covered() || (!moving && (!live || frame++ % 2))) return; // the drift is slow: half rate is enough
      last = now;
      gl.uniform1f(u.time, live ? t : 0);
      gl.uniform1f(u.order, field.order);
      gl.uniform1f(u.reveal, field.reveal);
      gl.uniform1f(u.travel, (scrollY / innerHeight) * 0.16);
      gl.uniform2f(u.mouse, field.mx, field.my);
      gl.uniform1f(u.heat, field.heat);
      gl.uniform1f(u.bold, bold);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
  })();

  /* ============================================================
     The runner: a jointed silhouette. Its pose depends only on the
     distance covered, so the feet plant instead of sliding, and the
     earlier poses stay behind like a time-lapse photograph.
     ============================================================ */
  const runner = (() => {
    // One stride. t, hip, knee, foot pitch (degrees); foot lands at t = 0
    const GAIT = [[0, 28, 14, -12], [0.12, 12, 36, 0], [0.25, -6, 34, 20], [0.36, -24, 16, 52], [0.48, -20, 62, 95], [0.6, 12, 104, 105], [0.74, 44, 92, 60], [0.86, 46, 44, 2]];
    const N = GAIT.length, POSES = 72;
    const at = (t, c) => { // periodic Catmull-Rom through the key poses
      t = ((t % 1) + 1) % 1;
      let i = N - 1;
      while (GAIT[i][0] > t) i--;
      const T = j => GAIT[((j % N) + N) % N][0] + Math.floor(j / N), V = j => GAIT[((j % N) + N) % N][c];
      const t0 = T(i), t1 = T(i + 1), s = (t - t0) / (t1 - t0), h = t1 - t0;
      const m0 = (V(i + 1) - V(i - 1)) / (T(i + 1) - T(i - 1)) * h, m1 = (V(i + 2) - V(i)) / (T(i + 2) - T(i)) * h;
      const s2 = s * s, s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * V(i) + (s3 - 2 * s2 + s) * m0 + (3 * s2 - 2 * s3) * V(i + 1) + (s3 - s2) * m1;
    };
    const rad = Math.PI / 180;
    const go = ([x, y], deg, len) => [x + Math.sin(deg * rad) * len, y + Math.cos(deg * rad) * len]; // 0 = straight down, + = forward
    const limb = (path, a, b, ra, rb) => { // tapered capsule
      const n = Math.atan2(b[1] - a[1], b[0] - a[0]), k = Math.acos(clamp(-1, 1, (ra - rb) / Math.hypot(b[0] - a[0], b[1] - a[1])));
      const q = new Path2D();
      q.arc(a[0], a[1], ra, n + k, n - k + Math.PI * 2);
      q.arc(b[0], b[1], rb, n - k, n + k);
      q.closePath();
      path.addPath(q);
    };
    const poses = Array.from({ length: POSES }, (_, i) => {
      const t = i / POSES, path = new Path2D();
      const legs = [0, 0.5].map(o => {
        const hip = at(t + o, 1), knee = at(t + o, 2), pitch = at(t + o, 3);
        const k = go([0, 0], hip, 24), a = go(k, hip - knee, 24);
        return { k, a, toe: [a[0] + Math.cos(pitch * rad) * 9, a[1] + Math.sin(pitch * rad) * 9 + 1.2] };
      });
      const low = Math.max(...legs.flatMap(l => [l.a[1] + 2.6, l.toe[1] + 1.7]));
      const air = [0.37, 0.87].map(s => (t - s) / 0.13).find(x => x > 0 && x < 1);
      const hipY = -low - (air ? Math.sin(air * Math.PI) * 4.5 : 0);
      const up = ([x, y]) => [x, y + hipY];
      legs.forEach(l => {
        limb(path, up([0, 0]), up(l.k), 5.7, 3.8);
        limb(path, up(l.k), up(l.a), 3.9, 2.2);
        limb(path, up(l.a), up(l.toe), 2.5, 1.7);
      });
      const chest = go(up([0, -1]), 171, 26), neck = go(up([0, 0]), 171, 33), head = [neck[0] + 2.6, neck[1] - 8.2];
      limb(path, up([0, -1]), chest, 5.6, 6.7);
      limb(path, chest, head, 3, 2.6);
      const skull = new Path2D();
      skull.ellipse(head[0], head[1], 5.2, 6.4, 0.2, 0, Math.PI * 2);
      path.addPath(skull);
      const sh = go(up([0, 0]), 171, 29);
      [0, 0.5].forEach(o => {
        const swing = -12 - 37 * Math.cos((t + o - 0.8) * Math.PI * 2);
        const e = go(sh, swing, 15.5), hand = go(e, swing + 92 - swing * 0.25, 14);
        limb(path, sh, e, 3.3, 2.5);
        limb(path, e, hand, 2.5, 2);
      });
      return path;
    });
    const STRIDE = 2.05; // ground covered per cycle, in body heights
    return {
      gap: h => (h * STRIDE) / 7, // distance between two ghosts
      draw(c, x, y, h, distance, tilt, fill, alpha) {
        const t = distance / (h * STRIDE), k = Math.round((((t % 1) + 1) % 1) * POSES) % POSES;
        c.save();
        c.translate(x, y);
        c.rotate(tilt);
        c.scale(h / 100, h / 100);
        c.globalAlpha = alpha;
        c.fillStyle = fill;
        c.fill(poses[k]);
        c.restore();
      },
      // The runner plus the poses it left behind. ground(x) is the height of the ground at world x
      trail(c, world, shift, h, ground, fill, count = 16) {
        const gap = this.gap(h), lean = x => Math.atan2(ground(x + 6) - ground(x - 6), 12) * 0.5;
        const first = Math.floor(world / gap);
        for (let i = count; i >= 0; i--) {
          const gx = (first - i) * gap, age = (world - gx) / (gap * count);
          if (age <= 0.02 || age >= 1 || gx < 0) continue;
          this.draw(c, gx - shift, ground(gx), h, gx, lean(gx), color.accent, 0.42 * (1 - age) ** 1.6);
        }
        this.draw(c, world - shift, ground(world), h, world, lean(world), fill, 1);
      },
    };
  })();

  function fit(cv) {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight, c = cv.getContext('2d');
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    return { c, w, h };
  }
  const newCanvas = cls => { const cv = document.createElement('canvas'); cv.className = cls; cv.setAttribute('aria-hidden', 'true'); return cv; };

  // A strip the runner crosses as it moves up the screen
  function strip(cv, { from, to, end, ink, line }) {
    let p = 0;
    const draw = () => {
      const { c, w, h } = fit(cv);
      const y = h - 14, x = mix(from, to, p) * w, size = h - 30;
      c.lineWidth = 1;
      c.globalAlpha = 0.35;
      c.strokeStyle = ink();
      c.beginPath(); c.moveTo(0, y + 0.5); c.lineTo(w, y + 0.5); c.stroke();
      c.globalAlpha = 1;
      if (line) { // the finish: a narrow chequered band across the lane
        const s = 6, fx = Math.round(line * w);
        c.fillStyle = ink();
        for (let r = 0; r * s < h - 14; r++) c.fillRect(fx + (r % 2 ? s : 0), y - (r + 1) * s, s, s);
      }
      c.strokeStyle = color.accent;
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, y); c.lineTo(Math.max(0, x), y); c.stroke();
      runner.trail(c, x, 0, size, () => y, ink());
    };
    const st = ScrollTrigger.create({ trigger: cv, start: 'top bottom', end, scrub: true, onUpdate: s => { p = s.progress; draw(); }, onRefresh: s => { p = s.progress; draw(); } });
    repaint.push(draw);
    return () => { st.kill(); repaint.splice(repaint.indexOf(draw), 1); cv.remove(); };
  }

  /* ============================================================
     Projects on a laptop: the page travels sideways along the course
     ============================================================ */
  function course() {
    const work = $('#work'), route = $('#route'), home = [...work.children];
    const stage = document.createElement('div');
    stage.className = 'course-stage';
    stage.append(...home);
    const cv = newCanvas('');
    stage.append(cv);
    work.append(stage);
    work.classList.add('course');
    const cps = $$('#route .cp'), texts = $$('#route .cp-text'), imgs = cps.map(c => c.querySelector('img'));
    let W, H, vw, base, cw, spots, size;
    const hill = x => base - 22 * Math.sin(x / 330 + 0.6) - 9 * Math.sin(x / 121 + 2);

    function build() {
      vw = root.clientWidth; H = innerHeight;
      size = clamp(84, 124, H * 0.13);
      base = H - 58;
      cw = Math.min(1040, vw * 0.7);
      const head = $('.work-head'), headBottom = head.offsetTop + head.offsetHeight;
      const room = base - 32 - size - headBottom;             // between the heading and the runner's head
      const h = Math.min(room - 34, (cw * 0.59) / 1.5, 440);
      const top = headBottom + (room - h) * 0.55;
      const lead = parseFloat(getComputedStyle(head).paddingLeft), step = cw + vw * 0.13;
      spots = cps.map((cp, i) => {
        gsap.set(cp, { width: cw, height: h, x: lead + i * step, y: top });
        return { x: lead + i * step, mark: lead + i * step + cw * 0.295, foot: top + h };
      });
      W = lead + (cps.length - 1) * step + cw + (vw - cw) / 2;
      route.style.width = W + 'px';
    }
    build();

    let p = 0;
    function draw() {
      const shift = p * (W - vw), world = shift + vw * mix(0.05, 0.86, p);
      gsap.set(route, { x: -shift });
      const { c } = fit(cv);
      const ridge = (a, b) => { c.beginPath(); for (let x = a; x < b; x += 6) c.lineTo(x, hill(x + shift)); c.lineTo(b, hill(b + shift)); c.stroke(); };
      c.strokeStyle = color.ink; c.lineWidth = 1.25; c.globalAlpha = 0.4;
      ridge(0, vw);
      spots.forEach((s, i) => { // a thin plumb line from each project down to its checkpoint
        const x = s.mark - shift, y = hill(s.mark), done = clamp(0, 1, (world - s.mark) / 60);
        if (x < -40 || x > vw + 40) return;
        c.globalAlpha = 0.4; c.strokeStyle = color.ink; c.lineWidth = 1;
        c.beginPath(); c.moveTo(x, s.foot + 14); c.lineTo(x, y); c.stroke();
        c.globalAlpha = 1;
        c.fillStyle = color.paper; c.strokeStyle = done ? color.accent : color.ink; c.lineWidth = 1.5;
        c.beginPath(); c.arc(x, y, 5 + done * 2, 0, 7); c.fill(); c.stroke();
        if (done) { c.fillStyle = color.accent; c.beginPath(); c.arc(x, y, 7 * done, 0, 7); c.fill(); }
      });
      c.globalAlpha = 1; c.strokeStyle = color.accent; c.lineWidth = 2;
      ridge(0, world - shift);
      runner.trail(c, world, shift, size, hill, color.ink, 18);
      cps.forEach((cp, i) => { // the project nearest the middle is in focus
        const off = (spots[i].x + cw / 2 - shift - vw / 2) / vw, far = clamp(0, 1, (Math.abs(off) - 0.18) / 0.6);
        gsap.set(cp, { scale: 1 - far * 0.07 });
        gsap.set(texts[i], { opacity: 1 - far * 0.8, x: off * 60 });
        if (imgs[i]) gsap.set(imgs[i], { scale: 1.035, xPercent: clamp(-1.7, 1.7, off * -2.6), transformOrigin: '50% 0' });
      });
    }
    const st = ScrollTrigger.create({
      trigger: stage, start: 'top top', end: () => '+=' + (W - vw), pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 1,
      onToggle: s => gsap.to(field, { calm: s.isActive ? 0 : 1, duration: 0.8 }), // here the runner's own line is the route
      onRefreshInit: build, onRefresh: s => { p = s.progress; draw(); }, onUpdate: s => { p = s.progress; draw(); },
    });
    draw();
    repaint.push(draw);
    // Tabbing to a project that is off to the side brings it into view
    const focus = e => {
      const i = cps.indexOf(e.target.closest('.cp'));
      if (i < 0 || !e.target.matches(':focus-visible')) return;
      lenis.scrollTo(st.start + clamp(0, 1, (spots[i].x + cw / 2 - vw / 2) / (W - vw)) * (st.end - st.start), { duration: 0.9 });
    };
    route.addEventListener('focusin', focus);
    return () => {
      route.removeEventListener('focusin', focus);
      repaint.splice(repaint.indexOf(draw), 1);
      st.kill(true);
      field.calm = 1;
      gsap.set([route, ...cps, ...texts, ...imgs.filter(Boolean)], { clearProps: 'all' });
      work.append(...home);
      stage.remove();
      work.classList.remove('course');
    };
  }

  /* ---------- How I work: a tangled line that straightens out, step by step ---------- */
  function tangle() {
    const steps = $$('#steps li');
    const box = document.createElement('div');
    box.className = 'tangle';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<svg><path/><circle r="6"/></svg>';
    $('#steps').before(box);
    const path = box.querySelector('path'), dot = box.querySelector('circle');
    let len = 0, w = 0;
    const lit = steps.map(() => -1);
    const shape = () => {
      w = box.clientWidth;
      const h = box.clientHeight, amp = h * 0.46, pts = [];
      for (let i = 0; i <= 900; i++) {
        const s = i / 900, calm = Math.pow(clamp(0, 1, 1 - s / 0.8), 1.35), a = s * 58;
        const x = s * w + calm * amp * 1.25 * (Math.sin(a) + 0.45 * Math.sin(a * 0.43 + 1) + 0.6);
        const y = h / 2 + calm * amp * (0.72 * Math.cos(a * 1.13) + 0.28 * Math.sin(a * 0.61 + 2));
        pts.push(x.toFixed(1) + ' ' + y.toFixed(1));
      }
      path.setAttribute('d', 'M' + pts.join('L'));
      len = path.getTotalLength();
      path.style.strokeDasharray = len;
    };
    const draw = p => {
      path.style.strokeDashoffset = len * (1 - p);
      const e = path.getPointAtLength(len * p);
      dot.setAttribute('cx', e.x); dot.setAttribute('cy', e.y);
      steps.forEach((li, i) => {
        const o = 0.22 + 0.78 * clamp(0, 1, (p - (i / steps.length) * 0.92) * 7);
        if (o !== lit[i]) li.style.opacity = lit[i] = o;
      });
    };
    shape();
    // The first half of the length is all tangle: spend less scroll there
    const pace = gsap.parseEase('sine.out');
    ScrollTrigger.create({ trigger: box, start: 'top 88%', end: 'top 26%', scrub: true, onRefreshInit: shape, onRefresh: s => draw(pace(s.progress)), onUpdate: s => draw(pace(s.progress)) });
  }

  /* ============================================================
     Everything that plays as you scroll
     ============================================================ */
  function scenes() {
    // Distance covered, in the header
    const km = document.createElement('div');
    km.className = 'km';
    km.setAttribute('aria-hidden', 'true');
    km.innerHTML = `<b>0.0</b> / ${RACE_KM} km`;
    $('#top-cv').before(km);
    const bar = document.createElement('i');
    bar.className = 'km-line';
    $('.top').append(bar);
    const n = km.firstChild;
    const track = s => { n.textContent = (s.progress * RACE_KM).toFixed(1); bar.style.transform = `scaleX(${s.progress})`; };
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: track, onRefresh: track });

    const mm = gsap.matchMedia();
    const roomy = '(min-width: 900px) and (min-height: 620px)';
    mm.add(roomy, course);
    mm.add('not all and (min-width: 900px), not all and (min-height: 620px)', () => {
      const cv = newCanvas('strobe');
      $('.work-head').after(cv);
      const stop = strip(cv, { from: -0.05, to: 1.12, end: 'top 12%', ink: () => color.ink });
      $$('.cp').forEach(cp => {
        const shot = cp.querySelector('.cp-shot'), img = cp.querySelector('img');
        gsap.from(shot, { clipPath: 'inset(0% 0% 100% 0% round 14px)', duration: 1.3, clearProps: 'clipPath', scrollTrigger: { trigger: cp, start: 'top 84%', once: true } });
        if (img) gsap.fromTo(img, { scale: 1.1, transformOrigin: '50% 0' }, { scale: 1, ease: 'none', scrollTrigger: { trigger: cp, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      return stop;
    });

    // The story about you lights up at reading pace
    const story = SplitText.create('#about', { type: 'words' });
    gsap.fromTo(story.words, { opacity: 0.16 }, { opacity: 1, ease: 'none', duration: 0.4, stagger: 0.1, scrollTrigger: { trigger: '#about', start: 'top 82%', end: 'bottom 52%', scrub: true } });

    // Headings rise out of the line they sit on
    $$('.sec h2').forEach(h => SplitText.create(h, {
      type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true,
      onSplit: s => gsap.from(s.lines, { yPercent: 112, stagger: 0.09, scrollTrigger: { trigger: h, start: 'top 90%', once: true } }),
    }));

    // Numbers count up to exactly the text that was there
    $$('.stat b').forEach((b, i) => {
      const text = b.textContent, o = { p: 0 };
      gsap.to(o, { p: 1, duration: 1.8, delay: i * 0.08, scrollTrigger: { trigger: b, start: 'top 94%', once: true },
        onUpdate: () => { b.textContent = o.p === 1 ? text : text.replace(/\d+(\.\d+)?/g, (m, d) => (m * o.p).toFixed(d ? d.length - 1 : 0)); } });
    });

    tangle();

    // Rows and small text: one quiet entrance everywhere
    const rows = '.job, .edu, .sk, .off > *, .stat span';
    gsap.set(rows, { opacity: 0, y: 26 });
    ScrollTrigger.batch(rows, { start: 'top 93%', once: true, onEnter: b => gsap.to(b, { opacity: 1, y: 0, stagger: 0.07, overwrite: true, clearProps: 'transform' }) });

    gsap.fromTo(field, { route: BOLD }, { route: 0.14, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom 45%', scrub: true } });
    // The map calms down into track lanes while you read how I work
    gsap.fromTo(field, { order: 0 }, { order: 1, ease: 'sine.inOut', immediateRender: false, scrollTrigger: { trigger: '#approach', start: 'top 75%', end: 'center 45%', scrub: true } });

    // Finish line: the runner comes home, then the name of the section rises
    const cv = newCanvas('strobe');
    $('#contact').prepend(cv);
    strip(cv, { from: -0.05, to: 0.84, line: 0.8, end: 'clamp(top 25%)', ink: () => getComputedStyle($('#contact')).color });
    const talk = SplitText.create('#contact h2', { type: 'chars', mask: 'chars', charsClass: 'ch' });
    gsap.timeline({ scrollTrigger: { trigger: '#contact h2', start: 'clamp(top 92%)', once: true } })
      .from(talk.chars, { yPercent: 115, stagger: 0.035, duration: 1.3 })
      .from('.c-row', { opacity: 0, y: 24, stagger: 0.05, duration: 1, clearProps: 'transform' }, 0.25);

    // Opening a job eases open, then everything below is measured again
    $$('.job').forEach(d => d.addEventListener('toggle', () => {
      const ul = d.querySelector('ul');
      gsap.killTweensOf(ul);
      gsap.set(ul, { clearProps: 'all' });
      if (d.open) gsap.from(ul, { height: 0, paddingBottom: 0, opacity: 0, duration: 0.8, clearProps: 'all', onComplete: () => ScrollTrigger.refresh() });
      else ScrollTrigger.refresh();
    }));
  }

  /* ---------- Opening: the map spreads out and the name rises ---------- */
  function opening() {
    const name = SplitText.create('.hero h1', { type: 'chars', charsClass: 'ch' });
    gsap.timeline()
      .to(field, { reveal: 2.6, duration: 2.6, ease: 'power2.out' }, 0)
      .from(name.chars, { yPercent: 125, stagger: 0.04, duration: 1.3 }, 0.1)
      .from('.hero-top > *', { opacity: 0, y: 14, stagger: 0.08, duration: 0.9 }, 0.45)
      .from('.photo', { clipPath: 'inset(100% 0% 0% 0% round 14px)', duration: 1.5, clearProps: 'clipPath' }, 0.35)
      .from('.hero-main > *', { opacity: 0, y: 26, stagger: 0.08, duration: 1.1 }, 0.55);
    gsap.fromTo('.photo img', { scale: 1.2, yPercent: 0 }, { scale: 1.06, yPercent: 4, ease: 'none', scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true } });
    const [a, b] = $$('.hero h1 .l');
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true } }).to(a, { xPercent: -7 }, 0).to(b, { xPercent: 7 }, 0);
  }

  // Text is measured when it is split, so wait for the fonts (but never for long)
  Promise.race([document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, 900))]).then(() => {
    opening();
    scenes();
    ScrollTrigger.refresh();
  });
})();
