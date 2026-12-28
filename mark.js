// Bagley's logo: twelve flat tiles on an isometric grid, in three folded bands of three plus three gems.
// It breathes while resting and shows what Bagley is doing. Colours and movement were chosen in motion-lab.html.
const Mark = (() => {
  const S3 = Math.sqrt(3) / 2, TAU = Math.PI * 2, UNIT = 37, GAP = 3.4, SOFT = 1.6, LOOP = 4.6, WORK = 1.7;
  // Kinds of work, with the seconds one round takes: work (Turn) connecting, hear (Ripple) speech to text, write (Fold) rewriting, think (Iris) Ask Bagley.
  const ROUND = { work: WORK, hear: 1.5, write: 2, think: 2.1 };
  // Three shades by the way a tile faces (up, left, right), then the gems.
  const DARK = ['#a4ece4', '#55c1ba', '#2f8a8d', '#f6f2ea'], LIGHT = ['#0d4a53', '#1a7178', '#358f92', '#0f2432'];
  const STATES = { wait: '#8f887d', ask: '#c3a5ff', work: '#ecc987', done: '#93d69b', error: '#ff8f6b' };
  const clamp = v => Math.max(0, Math.min(1, v)), wave = q => (1 - Math.cos(TAU * clamp(q))) / 2, ease = q => q < .5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2, away = (dt, s) => 1 - Math.exp(-dt / s);
  const rotate = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const WHITE = [255, 255, 255], NIGHT = rgb('#1b1a18'), tones = h => [[WHITE, .3], [WHITE, 0], [NIGHT, .36], [WHITE, .72]].map(([to, t]) => mix(rgb(h), to, t));
  const PAINT = { dark: DARK.map(rgb), light: LIGHT.map(rgb), ...Object.fromEntries(Object.entries(STATES).map(([k, v]) => [k, tones(v)])), workLight: tones('#a8741a') }; // gold is too pale on a light page

  const SHAPES = [[[0, 0], [1, .5], [1, 1.5], [0, 1]], [[0, 0], [0, 1], [-1, 1.5], [-1, .5]], [[-2, 0], [-1, .5], [-1, 1.5], [-2, 1]], [[0, 1], [1, 1.5], [0, 2], [-1, 1.5]]];
  const TILES = [0, 1, 2].flatMap(band => SHAPES.map((shape, k) => {
    const pts = shape.map(([x, y]) => [x * S3, y]), c = pts.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]), dist = Math.hypot(...c), turn = band * TAU / 3;
    const slope = i => { const [a, b] = [rotate(pts[i], turn), rotate(pts[i + 1], turn)]; return Math.round(((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + 360) % 180) / 60 - .5) % 3; }, edges = [slope(0), slope(1)];
    const w = rotate(c, turn);
    return { k, band, at: (Math.atan2(w[1], w[0]) / TAU + 1.25) % 1, n: band * 4 + k, pts, c, dist, out: c.map(v => v / dist), turn, gem: k === 3, outer: k > 1, tone: k === 3 ? 3 : !edges.includes(1) ? 0 : edges.includes(0) ? 1 : 2 };
  }));
  // Moves every edge inwards, for an even gap. Every tile is a rhomb with its corners in the same order.
  function inset(p, d) {
    let area = 0; p.forEach(([x, y], i) => { const [a, b] = p[(i + 1) % 4]; area += x * b - a * y; });
    const q = Math.sign(area) * d, normal = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(a[1] - b[1]) / l, (b[0] - a[0]) / l]; };
    return p.map((b, i) => { const m = normal(p[(i + 3) % 4], b), o = normal(b, p[(i + 1) % 4]), k = q / (1 + m[0] * o[0] + m[1] * o[1]); return [b[0] + (m[0] + o[0]) * k, b[1] + (m[1] + o[1]) * k]; });
  }

  // How each tile moves. s: seconds in this state, v: its slice of the voice, all: loudness.
  // out: away from the middle, size: growth, swing: turn around the middle, light: lighter or darker, fold: folded like paper, slide: sideways.
  const late = (p, d) => (p - d * .34) / .66, round = (s, k) => (s / ROUND[k] % 1) / .88;
  const POSES = {
    rest: (t, s) => ({ out: .25 * t.dist * wave((s / LOOP % 1) / .86) ** (t.gem ? .75 : t.outer ? 1.1 : 1.8) }),
    note: () => ({}),
    wait: (t, s) => ({ size: -.2 - .07 * Math.sin(s * 5.2 - t.dist * 1.6), out: -.09 * t.dist }),
    listen: (t, s, v, all) => ({ out: t.outer ? .2 * all + .36 * v : .13 * v + .05 * all, size: (t.outer ? .04 : -.13) * v, light: .16 * v }),
    ask: (t, s, v, all) => ({ out: t.outer ? .14 + .2 * all + .26 * v : .06 + .1 * v, size: t.outer ? 0 : -.12 * v, swing: .2 * Math.sin(s * 2.1 - (t.gem ? .7 : t.outer ? .35 : 0)), light: .14 * v }),
    work: (t, s) => { const p = (s / WORK % 1) / .88; return { out: .17 * t.dist * wave((p - (t.gem ? .17 : 0)) / .66), size: -.08 * wave(p) }; },
    hear: (t, s) => { const e = wave((round(s, 'hear') - t.at * .58) / .42); return { size: -.34 * e, out: .05 * e, light: .22 * e }; },
    write: (t, s) => { const e = wave(late(round(s, 'write'), t.band / 2)); return { fold: .34 * e, out: t.gem ? .1 * e : 0, light: (t.k === 1 ? -.25 : .18) * e }; },
    think: (t, s) => { const p = round(s, 'think'); return { swing: .34 * wave(late(p, t.gem ? .3 : t.outer ? .15 : 0)), out: (t.gem ? .5 : t.outer ? .3 : .12) * wave(p) ** .8 }; },
    drift: (t, s) => { const f = s / LOOP; return { out: .1 * t.dist * (1.4 + Math.sin(TAU * (f * (1 + t.n % 2) + t.n * .37))), slide: .06 * Math.sin(TAU * (f + t.n * .61)), size: -.05 * (1 + Math.sin(TAU * (f + t.n * .23))) }; },
    done: (t, s) => ({ out: .34 * t.dist * Math.exp(-6.5 * s), swing: -.35 * Math.exp(-6.5 * s) }),
    error: (t, s) => ({ out: (t.gem ? .3 : .15 * t.dist) * (1 - Math.exp(-7 * s)), swing: .13 * Math.exp(-5 * s) * Math.sin(s * 20) })
  };
  const LOW_TO_HIGH = [0, 5, 7, 9, 1, 4, 8, 10, 2, 3, 6, 11]; // low sounds move the inner tiles, high ones the gems

  const lightPage = matchMedia('(prefers-color-scheme: light)'), calm = matchMedia('(prefers-reduced-motion: reduce)'); let ticking = 0, last = 0;
  return class Mark {
    static tiles = TILES; // the shapes, for the story page
    static inks = { ...STATES };
    // Moves every <i data-mark="state"> on the page, for as long as there are any.
    static wake() { if (!ticking && document.querySelector('[data-mark]')) ticking = requestAnimationFrame(Mark.tick); }
    static tick(t) {
      const all = document.querySelectorAll('[data-mark]'); ticking = all.length ? requestAnimationFrame(Mark.tick) : 0; if (t - last < 25) return;
      const dt = Math.min(.1, (t - last) / 1000); last = t;
      for (const e of all) (e._mark ??= new Mark(e, e.offsetWidth || 20)).step(dt, { state: e.dataset.mark, theme: e.dataset.page !== 'dark' && lightPage.matches ? 'light' : 'dark', still: calm.matches });
    }
    constructor(el, size) {
      this.el = el; this.gap = Math.max(GAP, 84 / size) / UNIT / 2; this.now = TILES.map(() => ({ out: 0, size: 0, swing: 0, light: 0, fold: 0, slide: 0 })); this.spin = this.base = this.clock = 0; this.breath = 0;
      el.innerHTML = `<svg class="mark" viewBox="-100 -100 200 200" aria-hidden="true">${'<path/>'.repeat(12)}</svg>`; this.paths = [...el.querySelectorAll('path')];
    }
    // Draws the next moment. Everything eases towards its goal, so any change of state is smooth.
    step(dt, { state = 'rest', theme = 'dark', bins, level = 0, still = false }) {
      // Work often changes kind within a blink. Show a new kind only once it lasts, and each for long enough to be seen.
      if (state !== this.state && ROUND[state] && ROUND[this.state]) { this.held = this.next === state ? this.held + dt : 0; this.next = state; if (this.held < .2 || this.clock < .7) state = this.state; } else this.next = null;
      if (state !== this.state) { this.state = state; this.clock = 0; this.base = Math.ceil(this.spin / 120 - .05) * 120; }
      this.clock += dt; this.breath += dt;
      const s = this.clock, turning = state === 'work' && !still, turns = Math.floor(s / WORK), near = still ? 1 : away(dt, .055), slow = still || !this.ink ? 1 : away(dt, .11);
      this.spin += ((turning ? this.base + 120 * (turns + ease(clamp((s / WORK - turns) / .88))) : this.base) - this.spin) * (still ? 1 : away(dt, turning ? .03 : .11));
      const breath = still || state === 'wait' || state === 'drift' || ROUND[state] ? 0 : .11 * wave(this.breath / 3.6 % 1), paint = ROUND[state] ? PAINT[theme === 'light' ? 'workLight' : 'work'] : PAINT[state] || PAINT[theme]; this.ink ??= TILES.map(t => paint[t.tone]);
      TILES.forEach((t, i) => {
        const pose = still ? {} : POSES[state](t, s, bins?.[LOW_TO_HIGH[t.n]] || 0, level), now = this.now[i];
        for (const k in now) now[k] += ((pose[k] || 0) + (k === 'out' ? breath * t.dist : 0) - now[k]) * near;
        const turn = t.turn + this.spin * Math.PI / 180 + now.swing, f = ([x, y]) => [x * (1 - now.fold), y + now.fold], c0 = f(t.c), side = [-t.out[1], t.out[0]];
        const d = inset(t.pts, this.gap + SOFT / UNIT / 2).map(f).map(p => rotate([0, 1].map(a => (c0[a] + (p[a] - c0[a]) * (1 + now.size) + t.out[a] * now.out + side[a] * now.slide) * UNIT), turn).map(v => v.toFixed(2)).join(' '));
        this.ink[i] = mix(this.ink[i], paint[t.tone], slow); const c = hex(mix(this.ink[i], now.light < 0 ? NIGHT : WHITE, clamp(Math.abs(now.light)))), e = this.paths[i];
        e.setAttribute('d', 'M' + d.join('L') + 'Z'); e.setAttribute('fill', c); e.setAttribute('stroke', c); e.setAttribute('stroke-width', SOFT); e.setAttribute('stroke-linejoin', 'round');
      });
    }
  };
})();
