// The invite: a parcel that opens only with the right link. The engine is in world.js.
// The link ends in #key, or #key/Name. A browser never sends that part anywhere, and it is what unlocks invite-lock.js.
let T = 0, opening = calm ? 9 : 0, open = false, burst = 9;
const plain = !gl, [secret = '', who = ''] = location.hash.slice(1).split('/'), friend = (() => { try { return decodeURIComponent(who).normalize('NFC').replace(/[^\p{L}\p{M} .’'-]/gu, '').trim().slice(0, 18); } catch { return ''; } })();
const onWindows = /Windows/.test(navigator.userAgent);

async function unlock() {
  const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  try { const key = await crypto.subtle.importKey('raw', bytes(secret), 'AES-GCM', false, ['decrypt']); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(LOCK.iv) }, key, bytes(LOCK.box)))); } catch { return null; }
}
function show(gift) {
  open = !!gift; document.documentElement.classList.toggle('locked', !open); all('.open').forEach(e => { e.hidden = !open; }); all('.shut').forEach(e => { e.hidden = open; });
  all('a.keep').forEach(a => { a.href = a.getAttribute('href') + location.hash; });
  if (!open) { document.title = 'Bagley: this parcel needs an invite'; if (secret) { $('shutTitle').textContent = 'This key doesn’t fit'; $('shutText').firstChild.textContent = 'Part of the link may be missing, or I’ve changed the lock. For a new one, '; } return; }
  if (friend) $('hello').textContent = friend + ', you’re invited';
  const size = `Bagley ${gift.version}, ${gift.size}, for Windows 10 and 11.`, go = $('send');
  if (onWindows) { $('about').textContent = size + ' It comes from my Google Drive.'; go.href = gift.url; go.addEventListener('click', () => { burst = 0; $('yours').textContent = 'On its way'; $('about').textContent = 'Google Drive opened in a new tab. Remember the three buttons: Download anyway, More info, Run anyway.'; }); return; }
  // Not a Windows PC, so the big key sends the link there instead.
  $('yours').textContent = 'Now take it to your PC'; $('about').textContent = 'Bagley runs only on Windows. Send yourself this link, and open it there.'; go.firstElementChild.textContent = 'Send this link to my PC'; go.href = location.href;
  go.addEventListener('click', async e => {
    e.preventDefault(); burst = 0; try { if (navigator.share) await navigator.share({ title: 'Bagley', url: location.href }); else { await navigator.clipboard.writeText(location.href); $('about').textContent = 'The link is copied. Paste it somewhere your PC can see it.'; } } catch (x) { if (x.name !== 'AbortError') $('about').textContent = 'That didn’t work. Copy the address at the top of your browser instead.'; }
  });
}
// Links within the page must not replace the key in the address, or a reload would lock it again.
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const to = document.querySelector(a.getAttribute('href')); to.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); if (a.classList.contains('skip')) $('send').focus({ preventScroll: true }); });
addEventListener('hashchange', () => location.reload());

/* ---------- places and colours ---------- */
const PLACES = [['#0a3a3f', '#f1fbf8'], ['#ffd766', '#3b1e02'], ['#a5d6ef', '#0d2d42'], ['#421331', '#fff0e2']].map(([f, ink]) => ({ floor: rgb(f), ink })); let gapX = 120; sky = PLACES[0].floor; const at = i => i * gapX;
const CREAM = rgb('#fff3e2'), INK = rgb('#2a0b14'), CARD = pair('#e2b57e #9a6a36'), LID = pair('#efc896 #9a6a36'), RIBBON = pair('#ff7650 #b23c1c'), TAG = pair('#fff3e2 #d9a184'), TONE = ['#a4ece4 #3a9e9b', '#55c1ba #1d6f73', '#2f8a8d #12494d', '#f6f2ea #b9ad98'].map(pair);
const MINT = pair('#a8efe2 #2c8a8b'), CORAL = pair('#ff8157 #a83312'), TEAL = pair('#19a5a0 #0a5d5e'), BRASS = pair('#a3174f #5c0a2c'), dim = (c, k) => tint(c, [BLACK, BLACK], k);
const HILLS = [['#12494d #0c3a3e', '#1b7277 #0f4c50', '#3fb3ac #1c7a7a'], ['#ffe08a #e3ab35', '#f0ab22 #b8770e', '#ff8157 #b83c17'], ['#c2e4f6 #7fb3d1', '#5fa3c9 #2f6e94', '#ff8157 #b83c17'], ['#5c1d3f #34102a', '#dc5a43 #7a2230', '#ffc873 #c46a2c']].map(h => h.map(pair));

/* ---------- the ground: small blocks that move with a voice ---------- */
// ring: 0 to 1 while a wave runs outwards. calmAt: screen height under which the text sits, so the ground stays low there.
function ground(p, hole, [w, d], ring = 0, power = 1, quiet) {
  const X = at(p), S = 1.3, [cols, rows] = phone ? [25, 42] : [54, 34], F = [PLACES[p].floor, PLACES[p].floor];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = (c - cols / 2 + .5) * S, z = (r - rows / 2 + .5) * S; if (Math.abs(x) < w && Math.abs(z) < d) continue; const left = rim(x, z, cols * S / 2, rows * S / 2, c * 57 + r); if (!left) continue;
    const far = Math.hypot(Math.max(0, Math.abs(x) - w), Math.max(0, Math.abs(z) - d) * 1.1), k = quiet ? quiet(x, z) : 1, v = heard(.5 + .5 * Math.sin(Math.atan2(z, x * .8) * 1.5 + .6), far * 1.4) * Math.max(0, 1 - far / (phone ? 17 : 24)) * power, wave = calm || ring <= 0 || ring >= 1 ? 0 : Math.exp(-((far - ring * 34) ** 2) / 7) * (1 - ring) * 2.4;
    const front = z > 0 && Math.abs(x) < w + 3 ? clamp((z - d) / 9, .06) : 1, h = .08 + (v * 3.4 + wave) * left * k * front + rnd(c * 71 + r) * .34 * left, e = clamp(v * 1.3 + wave * .3 + rnd(r * 13 + c) * .14) * 2 * k, i = Math.min(1, Math.floor(e)); box(X + x, h / 2, z, S / 2 - .04, h / 2, S / 2 - .04, tint(F, tint(HILLS[p][i], HILLS[p][i + 1], e - i), left), { shade: 0 });
  }
}

/* ---------- 0: the parcel ---------- */
const TILES = Mark.tiles.map(t => { // the logo's tiles as slanted boxes, as in blog.js
  const turn = ([x, y]) => [x * Math.cos(t.turn) - y * Math.sin(t.turn), x * Math.sin(t.turn) + y * Math.cos(t.turn)], q = t.pts.map(turn), c = turn(t.c), u = [q[1][0] - q[0][0], q[1][1] - q[0][1]], v = [q[3][0] - q[0][0], q[3][1] - q[0][1]], across = w => -u[1] * w[0] + u[0] * w[1];
  return { c, out: [c[0] / t.dist, c[1] / t.dist], dist: t.dist, tone: t.tone, n: t.n, ry: Math.atan2(-u[1], u[0]), skew: (v[0] * u[0] + v[1] * u[1]) / across(v), deep: Math.abs(across(v)) / 2 };
}), LOW = [0, 5, 7, 9, 1, 4, 8, 10, 2, 3, 6, 11];
let tag = null; const PW = 4.6, PH = 2.9, PD = 3.5;
function padlock(x, y, z, s, up, col) {
  box(x, y, z, 1.9 * s, 1.55 * s, .75 * s, col); box(x, y + .15 * s, z + .77 * s, .3 * s, .3 * s, .03, pair('#2a0b14 #2a0b14'), { shade: 0 }); box(x, y - .4 * s, z + .77 * s, .14 * s, .42 * s, .03, pair('#2a0b14 #2a0b14'), { shade: 0 });
  const h = 1.15 * s, top = y + 1.55 * s + up * 1.1 * s, STEEL = pair('#fff3e2 #a9988a'); for (const d of [-1, 1]) box(x + d * 1.15 * s, top + h * .5, z, .28 * s, h * (d < 0 || up < .05 ? 1 : .55), .3 * s, STEEL); box(x, top + h * 1.5, z, 1.43 * s, .28 * s, .3 * s, STEEL);
}
function parcel() {
  const X = at(0), land_ = part(opening, .15, .85), drop = (1 - land(land_)) * 30, untie = ease(T, .46, .74), lift = ease(T, .74, 1.02), gone = ease(T, 1, 1.3);
  ground(0, 0, [PW + .7, PD + .7], part(opening, .58, 1.9), clamp(opening - .9) * (open ? 1 : .35)); if (land_ <= 0) return;
  // Something inside knocks now and then, until it is let out.
  const beat = time % 3.4, knock = calm || lift || land_ < 1 ? 0 : [0, .26, .52].reduce((s, k) => s + Math.max(0, 1 - Math.abs(beat - k - .1) * 11), 0) * (T > .3 ? 1.5 : 1), jump = knock * .34 + drop, tilt = knock * .035 * (Math.floor(time / 3.4) % 2 ? 1 : -1);
  const y = PH + jump, o = { rz: tilt }; box(X, .2 + jump, 0, PW, .2, PD, dim(CARD, .55), o); box(X, y, -PD, PW, PH, .14, dim(CARD, .3), o); box(X, y, PD, PW, PH, .14, CARD, o); for (const s of [-1, 1]) box(X + s * PW, y, 0, .14, PH, PD, s < 0 ? dim(CARD, .12) : CARD, o);
  for (const s of [-1, 1]) { const a = mix(Math.PI, -.7, lift), len = PW - .05; box(X + s * (PW + Math.cos(a) * len / 2), PH * 2 + Math.sin(a) * len / 2 + jump, 0, len / 2, .13, PD, LID, { rz: s * a }); }
  if (!open) { padlock(X, y - .2, PD + 1, 1.15, 0, RIBBON); return; }
  if (untie < 1) { // the ribbon slides off, and the bow flies away
    const u = untie * untie * 26; box(X - u, y, PD + .2, PW * .16, PH + .1, .08, RIBBON, { ...o, shade: 0 }); box(X, PH * 2 + .22 + jump + u * .9, 0, PW * .16, .09, PD + .26, RIBBON, { rx: untie * 1.6 }); box(X + u, PH * 2 + .27 + jump + u * .4, 0, PW + .24, .09, .7, RIBBON, { ry: untie }); for (const s of [-1, 1]) box(X + s * (PW + .2) + s * u, y, 0, .08, PH + .1, .7, RIBBON, { shade: 0 });
    for (const [s, a] of [[-1, .5], [1, .5], [-1, -.35], [1, -.35]]) box(X + s * (1.15 + (a < 0 ? .3 : 0)) + s * u * .5, PH * 2 + (a > 0 ? 1.05 : .5) + jump + u * 1.1, a > 0 ? 0 : .9, 1.15, .16, .5, dim(RIBBON, a > 0 ? 0 : .12), { rz: s * a * (1 + untie * 5), ry: s * untie * 4 + (a > 0 ? 0 : -s * .5) }); box(X, PH * 2 + .75 + jump + u * 1.2, 0, .5, .45, .55, dim(RIBBON, .1), { rz: untie * 5 });
  }
  const long = Math.min(1, 7.6 / tag.wide); box(X + PW - .55 - tag.wide / 2 * long, PH * .98 + jump, PD + .5, tag.wide / 2 * long, .75 * long, .16, TAG, { rz: -.05 + tilt + (calm ? 0 : Math.sin(time * 1.3) * .015), ink: INK, art: tag.uv, on: 2 });
  if (lift <= .3) return; // the logo comes out, one tile after another, and stays in the air
  const L = 3.9; TILES.forEach((t, i) => {
    const q = part(T, .84 + i * .022, 1.16 + i * .024), k = soft(q); if (q <= 0) return; const v = bins[LOW[t.n]] * k, air = calm ? 0 : .16 * (1 - Math.cos(time * 1.7)) * t.dist * k, out = air + v * .8, up = mix(3, 9.2, k) + Math.sin(q * Math.PI) * 7 + v * 1.1 + (calm ? 0 : Math.sin(time * 1.3 + i) * .14 * k), s = mix(.35, 1, k), [d1, d2] = [t.c[0] * L * k + t.out[0] * out, t.c[1] * L * k + t.out[1] * out];
    box(X + d1, up, d2 - gone * .4, L / 2 * .93 * s, .42 * s, L * t.deep * .93 * s, tint(TONE[t.tone], [CREAM, CREAM], v * .25), { ry: t.ry + (1 - k) * 6 * (rnd(i) - .5), rx: (1 - k) * 5, skew: t.skew });
  });
}

/* ---------- 1: the key and the lock ---------- */
const KEYMAP = ['.#####.........', '##...##........', '#.....#........', '#.....#########', '#.....#...#.#..', '##...##...#.#..', '.#####.........']; let groq = null;
function lock() {
  const X = at(1), S = .82, slide = ease(T, 3.32, 3.6), turn = ease(T, 3.64, 3.9), up = land(part(T, 3.9, 4.08)), Y = 3.5, a = -turn * Math.PI / 2, came = land(part(T, 2.56, 2.86)); ground(1, 0, [10.5, 2.6], part(T, 3.9, 4.6), .35 + up * .75);
  if (came > 0) { const x = X + 6.4, y = Y + (1 - came) * 28, col = tint(BRASS, TEAL, up); box(x, y - .3, 0, 3.1, 3.1, 1.7, col); const w = groq.wide / 2 * 1.3; box(x, y - .3, 1.76, w, .75 * 1.3, .05, col, { ink: CREAM, art: groq.uv, on: 2, shade: 0 }); const top = y + 2.8 + up * 1.5, STEEL = pair('#fff3e2 #b79f8d'); for (const s of [-1, 1]) { const foot = s > 0 ? top + up * .7 : y + 2.7; box(x + s * 1.9, (foot + top + 2) / 2, 0, .42, (top + 2 - foot) / 2, .45, STEEL); } box(x, top + 2.1, 0, 2.32, .42, .45, STEEL); }
  let i = 0; KEYMAP.forEach((row, r) => [...row].forEach((ch, c) => { if (ch !== '#') return; const n = i++, fall = land(part(T, 2.62 + c * .014 + rnd(n) * .08, 2.92 + c * .014 + rnd(n) * .08)); if (fall <= 0) return; const y = (3 - r) * S, x = (c - 14) * S + 1.2 + slide * 3.5;
    box(X + x, Y + y * Math.cos(a) + (1 - fall) * 26, y * -Math.sin(-a), S / 2 - .02, S / 2 - .02, .5, tint(MINT, pair('#ffffff #9adfd2'), (r + c) % 2 * .35), { rx: -a, rz: (1 - fall) * 3 * (rnd(n + 4) - .5) }); }));
}

/* ---------- 2: three buttons, pressed one after another ---------- */
const PRESS = [['Download anyway', 6.12], ['More info', 6.5], ['Run anyway', 6.88]], CAP = {}, KEY = pair('#ffffff #9fc3d8');
function key(x, y0, z, wide, down, art, { col = KEY, lit = TEAL, glow = down, ink = INK, base } = {}) {
  const c = tint(col, lit, clamp(glow)), y = y0 + 1.9 - Math.min(1, down) * 1.15; box(x, y0 + .3, z, wide / 2 + .35, .3, 2.6, base || dim(c, .4)); box(x, y, z, wide / 2, .7, 2.25, c); box(x, y + .82, z, wide / 2 - .35, .16, 1.9, tint(c, [CREAM, CREAM], .1), { ink, art, on: 1 });
}
function buttons() {
  const X = at(2), out = phone ? .6 : 3.2; ground(2, 0, [phone ? 8.4 : 11.4, 8.9], part(T, 6.98, 7.7), .5); PRESS.forEach(([label, t], i) => {
    const fall = part(T, 5.3 + i * .12, 5.58 + i * .12); if (fall <= 0) return; const push = Math.sin(part(T, t, t + .16) * Math.PI) * .4, on = ease(T, t, t + .09), x = X + (i - 1) * out, z = (i - 1) * 5.7, y = (1 - land(fall)) * 28, wide = 12.6;
    key(x, y - push * .4, z, wide, on * .62 + push, CAP[label], { glow: on, ink: blend(INK, CREAM, on) }); const n = CAP[i + 1], q = land(part(T, 5.5 + i * .12, 5.74 + i * .12)); if (q > 0 && !phone) box(x - wide / 2 - 1.9, 1 + (1 - q) * 20, z, 1, 1, 1, tint(CORAL, TEAL, on), { ink: CREAM, art: n, on: 1 });
  });
}

/* ---------- 3: the big key ---------- */
let pressed = 0, hover = false, ask = null;
function night() {
  const X = at(3); ground(3, 0, [phone ? 6.6 : 7.4, 3.2], part(burst, .05, 1.5), 1 + pressed * .8, (x, z) => ask.low ? clamp((x + 10) / 5) : clamp((ask.sy + (x * Math.sin(ask.yaw) + z * Math.cos(ask.yaw)) * Math.sin(ask.pitch) * ask.scale - ask.foot - 10) / 110));
  key(X, 0, 0, 12, pressed * .8, CAP[onWindows ? 'Download' : 'Send to PC'], { col: pair('#fff3e2 #e0a07c'), lit: pair('#ffd98f #cf7f3c'), ink: rgb('#421331'), base: pair('#8a2c46 #571a34') });
  if (burst < 2.6 && !calm) for (let i = 0; i < 48; i++) { const a = rnd(i) * 6.283, v = 5 + rnd(i + 7) * 9, t = burst, y = 2.6 + (15 + rnd(i + 3) * 13) * t - 21 * t * t; if (y < 0) continue; const tile = TILES[i % 12]; box(X + Math.cos(a) * v * t, y, Math.sin(a) * v * t, .62, .16, 1.24 * tile.deep, i % 5 ? TONE[tile.tone] : CORAL, { ry: tile.ry + t * 5 * (rnd(i + 1) - .5), rx: t * 9 * (rnd(i + 2) - .5), skew: tile.skew }); }
}

/* ---------- the camera ---------- */
let stops = []; function camera(t) {
  let i = 0; while (i < stops.length - 1 && t >= stops[i + 1].from) i++; const a = stops[i], b = stops[i + 1]; if (!b || t <= a.to) return { ...a };
  const q = ease(t, a.to, b.from), far = Math.abs(a.at[0] - b.at[0]) > 1 ? Math.sin(q * Math.PI) : 0, both = Math.min(.6, W * (phone ? .92 : .72) / gapX / Math.sqrt(a.scale * b.scale));
  return { yaw: mix(a.yaw, b.yaw, q), pitch: mix(a.pitch, b.pitch, q), at: a.at.map((v, k) => mix(v, b.at[k], q)), scale: Math.exp(mix(Math.log(a.scale), Math.log(b.scale), q)) * both ** far, sx: mix(mix(a.sx, b.sx, q), W * .5, far), sy: mix(mix(a.sy, b.sy, q), H * .55, far) };
}
const under = (x, y) => { const X = (x - view.sx) / view.scale, z = (y - view.sy) / view.scale / Math.sin(view.pitch); return clamp(Math.round((view.at[0] + X * Math.cos(view.yaw) + z * Math.sin(view.yaw)) / gapX), 0, 3); };
const BEATS = 7.7; let beat = 1, storyTop = 0;
function measure() {
  const w = document.documentElement.clientWidth, h = stage.clientHeight; if (w === W && h === H && stops.length) { storyTop = $('hero').getBoundingClientRect().top + scrollY; return; }
  W = w; H = h; phone = matchMedia(TALL).matches; const low = H < 520 && W > H, d = Math.min(2, devicePixelRatio || 1); stage.width = Math.round(W * d); stage.height = Math.round(H * d); beat = H * (phone ? .72 : .82); document.documentElement.style.setProperty('--beat', beat + 'px'); document.documentElement.style.setProperty('--beats', open ? BEATS : 0); storyTop = $('hero').getBoundingClientRect().top + scrollY;
  const cap = all('#hero .cap').map(e => e.offsetTop + e.offsetHeight), svh = document.querySelector('#hero .pin').offsetHeight, m = W * .045, free = (...i) => low ? [W * .5, 58, W - m, svh - 14] : [m, Math.max(...i.map(k => cap[k])) + (phone ? 18 : 24), W - m, svh - (phone ? 34 : 30)];
  const side = i => phone || low ? free(i) : [W * .43, H * .11, W - m * .6, svh - H * .05];
  const make = () => {
    stops = [look(-1, .3, phone ? -26 : -24, 30, [at(0), 3.4, .3], [PW + .3, 3.6, PD + .4], free(open ? 1 : 0)), look(1.36, 2.2, -14, 56, [at(0), 6.6, 0], [8.2, 4.6, 7.2], side(2)), look(3.1, 5.04, phone ? -14 : -20, 24, [at(1), 3.9, 0], [phone ? 9.8 : 10.6, 4.9, 2], free(3, 4)), look(5.9, 99, phone ? -10 : -16, 50, [at(2), 1.2, 0], [phone ? 7.4 : 11.6, 1.6, 8.6], phone || low ? free(5) : [W * .48, H * .11, W - m * .6, svh - H * .05])];
    const c = document.querySelector('#ask .cap'), foot = c.offsetTop + c.offsetHeight; ask = look(0, 0, -24, 42, [at(3), 1.2, 0], [phone ? 7 : 9, 2, 3], low ? [W * .5, 58, W - m, svh - 20] : [m, foot + 20, W - m, svh - 40]); ask.foot = foot; ask.low = low;
  };
  gapX = 100; make(); gapX = Math.max(...[...stops, ask].map(s => (2 * Math.max(s.sx, W - s.sx) * Math.cos(s.yaw) + H * 1.35 / Math.sin(s.pitch) * Math.abs(Math.sin(s.yaw))) / s.scale)) * 1.15 + 4; make();
}

/* ---------- each frame ---------- */
const caps = all('#hero .cap.open').map(e => ({ e, from: +e.dataset.from, to: +e.dataset.to })), brand = new Mark($('brand'), 32); let smooth = -1, light = true, last = 0;
function draw(dt) {
  smooth = smooth < 0 || calm ? scrollY : smooth + (scrollY - smooth) * (1 - Math.exp(-dt / .09)); if (Math.abs(scrollY - smooth) < .3) smooth = scrollY; T = open ? clamp((smooth - storyTop) / beat, 0, BEATS) : 0; if (T > .05) opening = 9;
  for (const c of caps) set(c.e, 'on', open && T >= c.from && T < c.to); if (!open) set(document.querySelector('.cap.shut'), 'on', true);
  const dusk = open ? $('ask').getBoundingClientRect().top : H, end = dusk < H, facts = open ? $('facts').getBoundingClientRect().top : H; set($('top'), 'away', facts < 60); if (facts <= 0) return;
  view = end ? { ...ask, sy: ask.sy + dusk } : camera(T); if (!calm && !phone) { view.yaw += pointer.x * 3.2 * RAD; view.pitch += pointer.y * 1.8 * RAD; }
  count = 0; PLACES.forEach((p, i) => box(at(i) + (i ? i === 3 ? gapX * 2 : 0 : -gapX * 2), -.5, 0, gapX / 2 + (i && i < 3 ? 0 : gapX * 2), .5, gapX * 20, [p.floor, p.floor], { shade: 0 }));
  if (end) night(); else { if (T < 2.75) parcel(); if (T > 2.3 && T < 5.6) lock(); if (T > 5.05) buttons(); } paint();
  [under(W * .06, 36), under(W * .94, 36)].forEach((p, i) => { const e = $('top').children[i], ink = PLACES[p].ink; if (e.dataset.ink !== ink) { e.dataset.ink = ink; e.style.color = ink; } if (!i) light = p === 0 || p === 3; }); const mid = PLACES[under(W / 2, H * .3)].ink; if ($('hero').dataset.ink !== mid) { $('hero').dataset.ink = mid; $('hero').style.color = mid; }
  if (end) { const b = [[-6, 1.4, -2.25], [6, 1.4, -2.25], [-6, -.6, 2.25], [6, -.6, 2.25]].map(p => project(p, ask.yaw, ask.pitch)).map(([x, y]) => [ask.sx + x * ask.scale, ask.sy - y * ask.scale]), xs = b.map(p => p[0]), ys = b.map(p => p[1]); $('send').style.cssText = `left:${Math.min(...xs)}px;top:${Math.min(...ys)}px;width:${Math.max(...xs) - Math.min(...xs)}px;height:${Math.max(...ys) - Math.min(...ys)}px`; }
  pressed += ((hover || burst < .25 ? 1 : 0) - pressed) * (1 - Math.exp(-dt / .07));
}
for (const [e, v] of [['pointerenter', 1], ['pointerleave', 0], ['focus', 1], ['blur', 0]]) $('send').addEventListener(e, () => { hover = !!v; });
function frame(ms) { requestAnimationFrame(frame); const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; time += calm ? 0 : dt; opening += dt; burst += dt; follow(); if (!calm) listen(dt); draw(dt); brand.step(dt, { state: 'rest', theme: light ? 'dark' : 'light', still: calm }); }
for (let i = 0; i < 90; i++) { time += .05; listen(.05); }
unlock().then(async gift => {
  show(gift); if (plain) return; await Promise.all(['650 40px Onest', '400 40px Hedvig'].map(f => document.fonts.load(f))).catch(() => {});
  const cap = (text, ratio, size) => { const [x, y] = spot(200 * ratio, 200); art.font = `650 ${size}px Onest, sans-serif`; art.fillStyle = '#fff'; art.textAlign = 'center'; art.fillText(text, x + 100 * ratio, y + 100 + size * .34); art.textAlign = 'left'; CAP[text] = uv(x, y, 200 * ratio, 200); };
  tag = letter('for ' + (friend || 'you'), { size: 74 }); groq = letter('Groq'); for (const [t] of PRESS) cap(t, 11.9 / 3.8, 68); cap('Download', 11.3 / 3.8, 96); cap('Send to PC', 11.3 / 3.8, 96); for (const n of [1, 2, 3]) cap(n, 1, 130); ready(); measure(); new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure); requestAnimationFrame(frame);
});
