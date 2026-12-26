/* ============================================================
   The one animated moment: a runner crosses the finish line above
   "Let's talk". It follows the scroll, and stands still (already
   finished) for visitors who prefer reduced motion.
   ============================================================ */
(() => {
  const cv = document.querySelector('#finish-run');
  if (!cv || !window.Path2D) return;
  const clamp = (a, b, x) => Math.min(b, Math.max(a, x));
  const accent = '#ff5b1f';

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
          this.draw(c, gx - shift, ground(gx), h, gx, lean(gx), accent, 0.42 * (1 - age) ** 1.6);
        }
        this.draw(c, world - shift, ground(world), h, world, lean(world), fill, 1);
      },
    };
  })();

  const LINE = 0.8; // where the finish line stands, as a share of the width
  function draw(p) {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight, c = cv.getContext('2d');
    if (cv.width !== Math.round(w * dpr)) cv.width = Math.round(w * dpr);
    if (cv.height !== Math.round(h * dpr)) cv.height = Math.round(h * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    const ink = getComputedStyle(cv).color, y = h - 6, x = (-0.05 + 0.92 * p) * w, s = 6;
    c.fillStyle = ink;
    for (let r = 0; (r + 1) * s < h - 6; r++) c.fillRect(Math.round(LINE * w) + (r % 2 ? s : 0), y - (r + 1) * s, s, s);
    c.lineWidth = 2;
    c.globalAlpha = 0.3; c.strokeStyle = ink;
    c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
    c.globalAlpha = 1; c.strokeStyle = accent;
    c.beginPath(); c.moveTo(0, y); c.lineTo(Math.max(0, x), y); c.stroke();
    runner.trail(c, x, 0, h - 24, () => y, ink);
  }

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let queued = false;
  const update = () => {
    queued = false;
    const r = cv.getBoundingClientRect();
    if (r.top > innerHeight || r.bottom < 0) return;
    // Finished when the strip is 45% down the screen, or at the very end of the page
    const left = document.documentElement.scrollHeight - innerHeight - scrollY;
    const run = Math.min(innerHeight * 0.55, innerHeight - r.top + left);
    draw(still.matches ? 1 : clamp(0, 1, (innerHeight - r.top) / run));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();
})();
