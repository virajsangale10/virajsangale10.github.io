/* ============================================================
   Race-day animations (GSAP). Runs after site.js has built the page.
   Skipped completely when the visitor prefers reduced motion, or if
   GSAP didn't load: the page then works as a normal static page.
   ============================================================ */
(() => {
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText || !window.Physics2DPlugin) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger, SplitText, Physics2DPlugin);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const clamp = gsap.utils.clamp;
  const rand = gsap.utils.random;
  const RACE_KM = 21.1; // the page is a half marathon from top to bottom
  const COLORS = ['#ff5b1f', '#2f6bff', '#0e9f8c', '#8b5cf6', '#ffc93c'];
  root.classList.add('gs');

  const el = (cls, html = '', parent) => {
    const d = document.createElement('div');
    d.className = cls;
    d.innerHTML = html;
    d.setAttribute('aria-hidden', 'true');
    if (parent) parent.append(d);
    return d;
  };

  /* ---------- The runner: a jointed figure whose legs follow scroll speed ---------- */
  const leg = n => `<g data-j="thigh${n}" data-at="27 38"><path d="M0 0V14"/><g data-j="shin${n}" data-at="0 14"><path d="M0 0V14h5"/></g></g>`;
  const arm = n => `<g data-j="arm${n}" data-at="32 21"><path d="M0 0V10"/><g data-j="fore${n}" data-at="0 10"><path d="M0 0V9"/></g></g>`;
  const RUNNER = `<svg viewBox="0 0 60 72" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <g data-body><g opacity=".5">${arm('B')}${leg('B')}</g>
    <path class="singlet" d="M32 21L27 37" stroke-width="9"/><circle cx="37" cy="9" r="6" fill="currentColor" stroke="none"/>
    <path class="singlet" d="M31.5 7.5h11" stroke-width="2.5"/>${leg('A')}${arm('A')}</g></svg>`;
  const runners = [];
  function makeRunner(cls, parent) {
    const box = el('runner ' + cls, RUNNER, parent);
    const j = {};
    box.querySelectorAll('[data-j]').forEach(g => { j[g.dataset.j] = { g, at: g.dataset.at }; });
    const r = { box, j, body: box.querySelector('[data-body]') };
    runners.push(r);
    return r;
  }
  function pose(r, phase, power) {
    const turn = (name, deg) => r.j[name].g.setAttribute('transform', `translate(${r.j[name].at}) rotate(${deg.toFixed(1)})`);
    [['A', 0], ['B', Math.PI]].forEach(([n, shift]) => {
      const s = Math.sin(phase + shift), c = Math.cos(phase + shift);
      turn('thigh' + n, -8 - 44 * power * s);
      turn('shin' + n, 10 + 78 * power * Math.max(0, c));
      turn('arm' + n, 48 * power * s);
      turn('fore' + n, -40 - 50 * power);
    });
    r.body.setAttribute('transform', `translate(0 ${(-4 * power * Math.abs(Math.cos(phase))).toFixed(1)}) rotate(${(8 * power).toFixed(1)} 27 60)`);
  }

  /* ---------- Race tracker: km counter and runner along the bottom ---------- */
  const hud = el('hud', '<i class="hud-line"></i>', document.body);
  const hudRunner = makeRunner('hud-runner', hud);
  const hudKm = el('hud-km', '0.0 km', hud);
  const hudLine = hud.querySelector('.hud-line');
  let speed = 0, phase = 0, dir = 1;
  const race = ScrollTrigger.create({ start: 0, end: 'max' });
  const speedHooks = [];
  gsap.ticker.add((t, dt) => {
    const v = race.getVelocity();
    speed += (clamp(0, 1, Math.abs(v) / 1600) - speed) * 0.12;
    if (Math.abs(v) > 40) dir = v > 0 ? 1 : -1;
    phase += dt * (0.004 + speed * 0.017);
    const power = 0.4 + speed * 0.6;
    runners.forEach(r => { if (r.box.isConnected) { pose(r, phase, power); r.box.firstChild.style.transform = `scaleX(${dir})`; } });
    const p = race.progress, w = innerWidth;
    const x = 8 + p * (w - 60);
    hudRunner.box.style.transform = `translateX(${x}px)`;
    hudKm.style.transform = `translateX(${p > 0.5 ? x - 78 : x + 48}px)`;
    hudKm.textContent = (p * RACE_KM).toFixed(1) + ' km';
    hudLine.style.transform = `scaleX(${(x + 20) / w})`;
    speedHooks.forEach(f => f(v, dt));
  });

  /* ---------- Two crossing bands that speed up and lean with the scroll ---------- */
  const words = $$('#steps b').map(b => b.textContent);
  const bands = el('bands');
  $('.stats-wrap').after(bands);
  [1, -1].forEach((way, i) => {
    const text = words.map(w => `<span>${w.replace(/[&<>]/g, '')}</span><i>${i ? '✦' : '→'}</i>`).join('');
    const track = el('band-track', `<p>${text}</p>`.repeat(4), el('band band-' + i, '', bands));
    const skew = gsap.quickTo(track, 'skewX', { duration: 0.4, ease: 'power3' });
    let x = 0;
    speedHooks.push((v, dt) => {
      const len = track.firstChild.offsetWidth;
      if (!len) return;
      x = gsap.utils.wrap(-len, 0, x - way * dir * dt * (0.06 + Math.min(1.6, Math.abs(v) / 1500)));
      gsap.set(track, { x });
      skew(clamp(-22, 22, v / 90));
    });
  });

  /* ---------- Confetti ---------- */
  function confetti(x, y, count) {
    const layer = el('confetti', '', document.body);
    for (let i = 0; i < count; i++) {
      const c = document.createElement('i');
      c.style.background = COLORS[i % COLORS.length];
      layer.append(c);
      gsap.set(c, { x, y, rotation: rand(0, 360), scale: rand(0.6, 1.5) });
      gsap.to(c, { duration: rand(1.8, 3.2), rotationX: rand(-900, 900), rotation: '+=' + rand(-500, 500),
        physics2D: { velocity: rand(350, 1150), angle: rand(-155, -25), gravity: 900 } });
    }
    gsap.to(layer, { opacity: 0, delay: 2.4, duration: 0.8, onComplete: () => layer.remove() });
  }

  /* ---------- Start line: 3, 2, 1, GO (once per visit, any input skips it) ---------- */
  function countdown(done) {
    let seen = false;
    try { seen = !!sessionStorage.getItem('raced'); sessionStorage.setItem('raced', '1'); } catch (e) { /* storage blocked */ }
    if (seen || scrollY > 50 || location.hash || !$('#sheet').hidden) return done();
    const gate = el('gate', '<div class="lane"></div>'.repeat(6) + '<b class="gate-n"></b>', document.body);
    const n = gate.querySelector('b'), lanes = gate.querySelectorAll('.lane');
    const tl = gsap.timeline({ onComplete: () => { gate.remove(); skips.forEach(k => removeEventListener(k, skip)); } });
    ['3', '2', '1'].forEach(c => tl.set(n, { textContent: c })
      .fromTo(n, { scale: 3, opacity: 0, rotation: rand(-25, 25) }, { scale: 1, opacity: 1, rotation: 0, duration: 0.2, ease: 'power4.out' })
      .to(n, { scale: 0.5, opacity: 0, duration: 0.14, ease: 'power2.in' }, '+=0.06'));
    tl.addLabel('go').set(n, { textContent: 'GO!', color: '#fff' })
      .fromTo(n, { scale: 0.3, opacity: 0, skewX: 0 }, { scale: 1.5, opacity: 1, skewX: -14, duration: 0.25, ease: 'back.out(3)' })
      .to(n, { x: () => innerWidth * 1.3, duration: 0.45, ease: 'power3.in' }, '+=0.1')
      .to(lanes, { xPercent: 101, duration: 0.6, ease: 'power4.inOut', stagger: { each: 0.05, from: 'random' } }, '<0.05')
      .add(done, '<0.3');
    const skip = () => { if (tl.time() < tl.labels.go) tl.seek('go'); tl.timeScale(2); };
    const skips = ['pointerdown', 'wheel', 'touchstart', 'keydown'];
    skips.forEach(k => addEventListener(k, skip, { passive: true }));
  }

  /* ---------- Hero ---------- */
  function hero() {
    const h1 = SplitText.create('.hero h1', { type: 'chars', charsClass: 'ch' });
    const start = gsap.timeline({ paused: true, defaults: { ease: 'back.out(1.8)' } });
    start.from(h1.chars, { y: () => rand(-420, 420), x: () => rand(-300, 500), rotation: () => rand(-220, 220), scale: () => rand(0.2, 3), opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.035 })
      .from('.hero .hand', { scale: 0, rotation: -40, transformOrigin: '0 100%', duration: 0.6 }, 0.35)
      .from('.hero-role, .hero-bio, .status, .cta', { x: -70, opacity: 0, duration: 0.6, stagger: 0.07, ease: 'power3.out' }, 0.4)
      .from('.photo', { rotationY: 100, rotation: 25, scale: 0.5, opacity: 0, transformPerspective: 900, duration: 1.1 }, 0.25)
      .from('.about', { y: 120, rotation: 14, opacity: 0, duration: 0.8 }, 0.65)
      .add(() => {
        // Scroll away and the name blows apart; scroll back and it reassembles
        gsap.timeline({ scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom 15%', scrub: 0.6 } })
          .fromTo(h1.chars, { x: 0, y: 0, rotation: 0, scale: 1 }, { x: () => rand(-200, 420), y: () => rand(-380, 60), rotation: () => rand(-260, 260), scale: () => rand(0.4, 2.2), ease: 'power2.in', immediateRender: false }, 0.12)
          .fromTo('.hero-side', { y: 0 }, { y: -90, ease: 'none', immediateRender: false }, 0);
      });
    return start;
  }

  /* ---------- Numbers count up to exactly the text that was there ---------- */
  function countUp(b) {
    const text = b.textContent, o = { p: 0 };
    const draw = () => { b.textContent = o.p === 1 ? text : text.replace(/\d+(\.\d+)?/g, (m, d) => (m * o.p).toFixed(d ? d.length - 1 : 0)); };
    gsap.to(o, { p: 1, duration: 1.6, ease: 'power3.out', onUpdate: draw, scrollTrigger: { trigger: b, start: 'top 95%', once: true } });
  }

  /* ---------- Projects on a wide screen: the page turns sideways and the runner takes the hills ---------- */
  function course() {
    const work = $('#work'), route = $('#route');
    const home = [...work.childNodes];
    const stage = document.createElement('div');
    stage.className = 'course-stage';
    stage.append(...home);
    work.append(stage);
    work.classList.add('course');
    const far = el('course-far', '', stage);
    const ground = el('course-ground', '', route);
    const runner = makeRunner('course-runner', stage);
    const cps = $$('#route .cp');
    const poles = cps.map(cp => el('pole', '', cp));
    let W, H, vw, base, hit;
    const hill = x => base - 30 * Math.sin(x / 210) - 15 * Math.sin(x / 83 + 1);
    const ridge = (w, f, step = 12) => { let d = ''; for (let x = 0; x <= w; x += step) d += `${d ? 'L' : 'M'}${x} ${f(x).toFixed(1)}`; return d; };

    function build() {
      vw = root.clientWidth; H = innerHeight; base = H - 105 - Math.max(0, H - 900) * 0.4;
      const cw = 430, gap = 170, lead = vw * 0.34;
      W = Math.max(vw + 600, lead + cps.length * (cw + gap) + vw * 0.22);
      route.style.width = W + 'px';
      const headBottom = $('#work h2').offsetTop + $('#work h2').offsetHeight + 22;
      hit = [];
      cps.forEach((cp, i) => {
        const left = lead + i * (cw + gap), px = left + cw / 2;
        const top = Math.max(headBottom, hill(px) - cp.offsetHeight - 135 - (i % 2 ? 0 : 45));
        gsap.set(cp, { left, top, width: cw });
        poles[i].style.height = Math.max(0, hill(px) - top - cp.offsetHeight + 6) + 'px';
        hit.push(px);
      });
      const line = ridge(W, hill);
      ground.innerHTML = `<svg width="${W}" height="${H}"><path class="g-fill" d="${line}V${H}H0Z"/><path class="g-line" d="${line}"/><path class="g-run" d="${line}"/></svg>`;
      const fw = vw * 1.6;
      far.innerHTML = `<svg width="${fw}" height="${H}"><path d="${ridge(fw, x => base - 90 - 60 * Math.sin(x / 170) - 32 * Math.sin(x / 61))}V${H}H0Z"/></svg>`;
      far.style.width = fw + 'px';
    }
    build();
    const on = cps.map(() => false);
    function render(self) {
      const p = self.progress, shift = p * (W - vw);
      gsap.set(route, { x: -shift });
      gsap.set(far, { x: -p * vw * 0.6 });
      const sx = vw * (0.08 + 0.78 * p), wx = sx + shift;
      const slope = Math.atan2(hill(wx + 8) - hill(wx - 8), 16) * 57.3;
      gsap.set(runner.box, { x: sx - 45, y: hill(wx) - 101, rotation: slope * 0.6 });
      const run = ground.querySelector('.g-run');
      if (run) run.style.clipPath = `inset(-20px ${W - wx}px -20px 0)`;
      hit.forEach((h, i) => {
        const now = wx > h;
        if (now === on[i]) return;
        on[i] = now;
        cps[i].classList.toggle('passed', now);
        // The sign swings on its pole as the runner goes by
        gsap.fromTo(cps[i], { rotation: now ? 7 : -7 }, { rotation: 0, duration: 1.4, ease: 'elastic.out(1.1,.3)', overwrite: 'auto' });
      });
    }
    const st = ScrollTrigger.create({
      trigger: stage, start: 'top top', end: () => '+=' + (W - vw), pin: true, scrub: true, invalidateOnRefresh: true, refreshPriority: 1,
      onRefreshInit: build, onRefresh: render, onUpdate: render,
      onToggle: s => hud.classList.toggle('away', s.isActive),
    });
    render(st);
    // Tabbing to a project that is off to the side brings it into view
    const focus = e => {
      const cp = e.target.closest('.cp');
      if (!cp || !e.target.matches(':focus-visible')) return;
      const p = clamp(0, 1, (cp.offsetLeft + 215 - vw / 2) / (W - vw));
      scrollTo({ top: st.start + p * (st.end - st.start), behavior: 'smooth' });
    };
    route.addEventListener('focusin', focus);
    return () => {
      route.removeEventListener('focusin', focus);
      st.kill(true);
      runners.splice(runners.indexOf(runner), 1);
      [far, ground, runner.box, ...poles].forEach(n => n.remove());
      gsap.killTweensOf(cps);
      gsap.set([route, ...cps], { clearProps: 'all' });
      cps.forEach((cp, i) => { cp.classList.remove('passed'); cp.style.setProperty('--c', COLORS[i % 4]); });
      work.append(...home);
      stage.remove();
      work.classList.remove('course');
      hud.classList.remove('away');
    };
  }

  /* ---------- Everything that plays as you scroll ---------- */
  function scrollScenes() {
    const mm = gsap.matchMedia();
    const roomy = '(min-width: 900px) and (min-height: 640px)';
    mm.add(roomy, course);
    mm.add('not all and (min-width: 900px), not all and (min-height: 640px)', () => {
      $$('.cp').forEach((cp, i) => {
        gsap.from(cp.querySelector('.cp-card'), { rotationY: i % 2 ? 55 : -55, rotationX: 25, z: -300, opacity: 0, transformPerspective: 900, transformOrigin: i % 2 ? '100% 50%' : '0 50%',
          ease: 'power2.out', clearProps: 'transform', duration: 0.9, scrollTrigger: { trigger: cp, start: 'top 88%', once: true } });
        gsap.from(cp.querySelector('.cp-km'), { x: 90, opacity: 0, duration: 0.6, ease: 'back.out(2)', scrollTrigger: { trigger: cp, start: 'top 88%', once: true } });
      });
    });

    $$('.stat b').forEach(countUp);
    $$('.sec h2').forEach(h => {
      const s = SplitText.create(h, { type: 'words,chars', charsClass: 'ch' });
      gsap.from(s.chars, { yPercent: 130, rotation: () => rand(-50, 50), scale: 0.3, opacity: 0, duration: 0.7, ease: 'back.out(2.2)', stagger: 0.018, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
    });

    // How I work: a stacked deck that deals itself out
    mm.add('(min-width: 1081px)', () => {
      const list = $('#steps'), cards = $$('#steps li');
      gsap.from(cards, { x: (i, c) => list.offsetWidth / 2 - c.offsetLeft - c.offsetWidth / 2, y: 90, rotation: i => (i - 2) * 9, scale: 0.8, ease: 'back.out(1.2)', stagger: 0.05,
        scrollTrigger: { trigger: list, start: 'top 95%', end: 'top 45%', scrub: 0.8, invalidateOnRefresh: true } });
    });
    mm.add('(max-width: 1080px)', () => {
      $$('#steps li').forEach((li, i) => gsap.from(li, { x: i % 2 ? 140 : -140, rotation: i % 2 ? 10 : -10, opacity: 0, duration: 0.8, ease: 'back.out(1.5)', scrollTrigger: { trigger: '#steps', start: 'top ' + (85 - i * 8) + '%', once: true } }));
    });

    $$('.job, .edu').forEach(j => gsap.from(j, { rotationX: -75, y: 60, opacity: 0, transformPerspective: 800, transformOrigin: '50% 0', duration: 0.9, ease: 'back.out(1.6)', clearProps: 'transform', scrollTrigger: { trigger: j, start: 'top 92%', once: true } }));
    $$('.sk').forEach(g => gsap.from(g.querySelectorAll('span'), { x: () => rand(-220, 220), y: () => rand(-160, 200), rotation: () => rand(-180, 180), scale: 0, duration: 1, ease: 'back.out(1.4)', stagger: 0.03, scrollTrigger: { trigger: g, start: 'top 90%', once: true } }));
    $$('.off > *').forEach((c, i) => gsap.from(c, { x: i % 2 ? 160 : -160, rotation: i % 2 ? 12 : -12, opacity: 0, duration: 0.9, ease: 'back.out(1.5)', clearProps: 'transform', scrollTrigger: { trigger: c, start: 'top 90%', once: true } }));

    /* Finish line: waving flag, tape that snaps, confetti */
    const flag = $('.flag');
    const strips = Math.ceil(Math.max(screen.width, innerWidth) / 28);
    flag.innerHTML = '<i></i>'.repeat(strips);
    flag.classList.add('waving');
    gsap.to(flag.children, { y: 12, duration: 0.7, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: 0.06 }, scrollTrigger: { trigger: flag, start: 'top bottom', toggleActions: 'play pause resume pause' } });

    const tape = el('tape', '<div><span>FINISH · FINISH · FINISH · FINISH · FINISH</span></div><div><span>FINISH · FINISH · FINISH · FINISH · FINISH</span></div>', $('#contact'));
    const talk = SplitText.create('#contact h2', { type: 'words,chars', charsClass: 'ch' });
    const [l, r] = tape.children;
    gsap.timeline({ scrollTrigger: { trigger: '#contact h2', start: 'clamp(top 72%)', once: true } })
      .to(tape, { scaleY: 1.25, y: 14, duration: 0.18, ease: 'power2.in' })
      .add(() => { const b = tape.getBoundingClientRect(); confetti(innerWidth / 2, b.top, innerWidth < 900 ? 55 : 130); })
      .to(l, { xPercent: -120, y: 260, rotation: -50, duration: 1.1, ease: 'power2.in' })
      .to(r, { xPercent: 120, y: 260, rotation: 50, duration: 1.1, ease: 'power2.in' }, '<')
      .from(talk.chars, { y: 160, scale: 0, rotation: () => rand(-120, 120), duration: 1.1, ease: 'elastic.out(1,.5)', stagger: 0.05 }, '<')
      .from('.c-row', { y: 70, rotationX: -80, opacity: 0, transformPerspective: 700, duration: 0.7, ease: 'back.out(1.7)', stagger: 0.07, clearProps: 'transform' }, '<0.2')
      .set(tape, { display: 'none' });

    // On the dark footer the tracker switches to light ink (on phones it sits above the tab bar)
    ScrollTrigger.create({ trigger: '#contact', start: () => 'top bottom-=' + (innerHeight - hud.getBoundingClientRect().top + 40), end: 'max', onEnter: () => hud.classList.add('night'), onLeaveBack: () => hud.classList.remove('night') });

    // Opening or closing a job changes the page height
    $$('.job').forEach(d => d.addEventListener('toggle', () => ScrollTrigger.refresh()));
  }

  /* ---------- Mouse: photo tilts, buttons pull towards the cursor ---------- */
  function pointer() {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const img = $('.photo img');
    if (img) {
      const box = $('.photo');
      const rx = gsap.quickTo(box, 'rotationX', { duration: 0.6 }), ry = gsap.quickTo(box, 'rotationY', { duration: 0.6 });
      gsap.set(img, { scale: 1.12 });
      const ix = gsap.quickTo(img, 'x', { duration: 0.8 }), iy = gsap.quickTo(img, 'y', { duration: 0.8 });
      $('#home').addEventListener('mousemove', e => {
        const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        rx(-y * 22); ry(x * 26); ix(-x * 26); iy(-y * 26);
      });
    }
    $$('.cta .btn, .top-cv, .btn.ig').forEach(b => {
      b.classList.add('magnet');
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.35, y: (e.clientY - r.top - r.height / 2) * 0.45, duration: 0.3 });
      });
      b.addEventListener('mouseleave', () => gsap.to(b, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,.35)' }));
    });
  }

  /* Letters are measured when split, so wait for the fonts (but never for long) */
  let begun = false, intro;
  const begin = () => {
    if (begun) return;
    begun = true;
    intro = hero();
    intro.progress(0.0001).pause(); // hold everything at the start pose behind the gate
    scrollScenes();
    ScrollTrigger.refresh();
    countdown(() => { intro.play(); intro.call(pointer, null, '>'); });
  };
  Promise.race([document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, 900))]).then(begin);
})();
