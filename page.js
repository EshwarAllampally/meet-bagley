// One small 3D world, and a camera that travels through it as you scroll. The words are the objects: they are said, sorted and typed.
// T is where we are in the story, in beats. Nothing here plays by itself except the made-up voice.
// The engine is in world.js.
let T = 0, opening = calm ? 9 : 0;

function note(title, lines) { // one side of the cube
  const n = 500, [x, y] = spot(n, n); art.fillStyle = '#fff'; art.font = '650 30px Onest, sans-serif'; art.globalAlpha = .7; art.fillText(title, x + 40, y + 72); art.globalAlpha = 1; art.font = '600 47px Onest, sans-serif'; lines.forEach((l, i) => art.fillText(l, x + 40, y + 146 + i * 61)); return [x, y, n];
}

/* ---------- places: each has its own floor ---------- */
const PLACES = [['#0a3a3f', '#f1fbf8'], ['#f4ead9', '#17302f'], ['#ff7650', '#2a0b14'], ['#a5d6ef', '#0d2d42'], ['#cbb8f7', '#23124f'], ['#ffd766', '#3b1e02'], ['#ffb9cd', '#480c2a'], ['#bfe6c6', '#0c3325'], ['#2b3a9e', '#fff3d6'], ['#421331', '#fff0e2']].map(([f, ink]) => ({ floor: rgb(f), ink })); let gapX = 120; sky = PLACES[0].floor;
const at = i => i * gapX;

/* ---------- the sentence ---------- */
const TALK = [['um', ''], ['hey', 'Hey'], ['Priya', 'Priya,'], 'the', 'demo', 'is', 'on', ['Thursday', ''], ['no wait', ''], 'Friday', 'at', ['three', '3.'], ['can', 'Can'], 'you', ['uh', ''], 'book', 'the', 'big', ['room', 'room?']].map(t => typeof t === 'string' ? [t, t] : t);
const NOISE = ['um', 'uh', 'like', 'no wait', 'so', 'er', 'I mean', 'hmm', 'you know', 'sorry', 'where was I', 'um', 'anyway']; // the first screen has more of it
const DEEP = 1.5, ROW = 1.74, TRIM = .32; let words = [], heap = [], tidyUp = {}, said = {}, typed = {};
function lay(list, most, gap) { // like text in a box: left to right, then the next line
  let x = 0, z = 0, wide = 0; const spots = list.map(w => { if (x && x + w > most) { x = 0; z += ROW; } const s = { x: x + w / 2, z }; x += w + gap; wide = Math.max(wide, x - gap); return s; });
  spots.forEach(s => { s.x -= wide / 2; s.z -= z / 2; }); return { spots, wide, deep: z + DEEP };
}
function arrange() {
  words = TALK.map(([raw, tidy]) => ({ raw: letter(raw), tidy: tidy && letter(tidy), bad: !tidy }));
  said = lay(words.map(w => w.raw.wide), phone ? 10.5 : 25, .2); said.spots.forEach((s, i) => words[i].from = s);
  const kept = words.filter(w => !w.bad); tidyUp = lay(kept.map(w => w.tidy.wide), phone ? 10.5 : 21, .12); tidyUp.spots.forEach((s, i) => kept[i].to = s);
  typed = lay(kept.map(w => w.tidy.wide - TRIM * 2), phone ? 9.6 : 17.5, 0); typed.spots.forEach((s, i) => kept[i].end = s); // the same words, set like type
  // The heap on the first screen: planks thrown on top of each other. Each one lands on whatever is already under it.
  const tops = new Map(), key = (x, z) => Math.round(x * 2) + ',' + Math.round(z * 2), spread = phone ? [4, 7] : [15, 4.4], mess = [...words.map(w => ({ raw: w.raw, bad: w.bad })), ...Array.from({ length: phone ? 30 : 46 }, (_, i) => ({ raw: letter(NOISE[i % NOISE.length]), bad: true }))];
  heap = [...mess.keys()].map(i => i * 23 % mess.length).map((i, n) => {
    const w = mess[i], half = w.raw.wide / 2; let best = null; // of many places it could land, it takes the lowest, near the middle
    for (let t = 0; t < 34; t++) {
      const a = rnd(n * 53 + t * 7) * Math.PI * 2, r = Math.sqrt(rnd(n * 17 + t * 29)), x = Math.cos(a) * r * spread[0], z = Math.sin(a) * r * spread[1], ry = (rnd(n * 5 + t) - .5) * 1.3, cells = [];
      for (let u = -half; u <= half; u += .4) for (let v = -.75; v <= .75; v += .375) cells.push(key(x + u * Math.cos(ry) + v * Math.sin(ry), z - u * Math.sin(ry) + v * Math.cos(ry)));
      const y = Math.max(0, ...cells.map(c => tops.get(c) || 0)), cost = y + r * 1.5; if (!best || cost < best.cost) best = { x, z, ry, y, cells, cost };
    }
    const { x, z, ry, y, cells } = best; cells.forEach(c => tops.set(c, y + .72)); return { w, x, y: y + .36, z, ry, rx: y ? (rnd(i) - .5) * .1 : 0, rz: y ? (rnd(i + 9) - .5) * .1 : 0, n };
  });
}

/* ---------- the polite email: one plank for every piece ---------- */
const MAIL = [['del', 'I am writing to follow up on'], ['ins', 'This is'], ['same', 'my'], ['del', 'last three emails'], ['ins', 'fourth email'], ['same', 'about the boiler.'], ['same', 'It is still broken.'], ['del', 'I would be very grateful if'], ['ins', 'Send'], ['same', 'somebody'], ['del', 'could'], ['ins', 'to'], ['same', 'look at it'], ['del', 'at your earliest convenience.']];
const NOTES = [['To a friend', ['hi Sam, sorry,', 'running 10 minutes', 'late. start without', 'me and i’ll catch up']], ['At work', ['Hi Sam, sorry,', 'running 10 minutes', 'late. Start without', 'me and I’ll catch up']], ['By email', ['Hi Sam,', 'Sorry, I am running', '10 minutes late.', 'Start without me', 'and I will catch up.']]]; let sides = [], planks = [];

/* ---------- colours ---------- */
const BRICK = pair('#fff3e2 #d9a184'), LOUD = pair('#ff8157 #a83312'), DEEPER = pair('#17666b #0b383d'), MINT = pair('#a8efe2 #2c8a8b'), DARK = pair('#4a1322 #22060e'), PAPER = pair('#ffffff #e8d3c9'), INK = rgb('#2a0b14'), CREAM = rgb('#fff3e2');
const HILL = ['#e6dac5 #cdbda1', '#7fd6cb #2c8a8b', '#1f8f90 #0c5458', '#ff8157 #b83c17'].map(pair), KEY = pair('#2a3f3e #101f1f'), KEYDOWN = pair('#19a5a0 #0a5d5e');

/* ---------- what stands in each place ---------- */
function drawHeap() {
  const X = at(0); for (const p of heap) {
    const col = p.w.bad ? (p.n % 3 ? LOUD : DEEPER) : p.n % 3 ? BRICK : MINT, fall = clamp((opening - p.n * .024) / .62), drop = (1 - land(fall)) * 26; if (fall <= 0) continue;
    box(X + p.x, p.y + drop, p.z, p.w.raw.wide / 2, .35, .75, col, { ry: p.ry + (1 - fall) * (rnd(p.n) - .5) * 3, rx: p.rx + (1 - fall) * 1.6 * (rnd(p.n + 4) - .5), rz: p.rz, ink: p.w.bad ? CREAM : rgb('#0b2a2d'), art: p.w.raw.uv, on: 1 });
  }
}
function key(x, z, wide, down, art, { col = KEY, lit = KEYDOWN, ink = CREAM, base } = {}) {
  const c = tint(col, lit, down), y = 1.9 - down * 1.25; box(x, .3, z, wide / 2 + .35, .3, 2.6, base || tint(c, [BLACK, BLACK], .45)); box(x, y, z, wide / 2, .7, 2.25, c, {}); box(x, y + .82, z, wide / 2 - .35, .16, 1.9, tint(c, [CREAM, CREAM], .1), { ink, art, on: 1 });
}
const caps = {}; // the letters on the keys, in cells with the shape of the key's top
function drawKeys() {
  const X = at(1), down = ease(T, 1.12, 1.3) * (1 - ease(T, 2.12, 2.25)), up = ease(T, 1.24, 1.55) * (1 - ease(T, 2.2, 2.5)), S = 1.15, [cols, rows] = phone ? [28, 44] : [58, 40];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = (c - cols / 2 + .5) * S, z = (r - rows / 2 + .5) * S; if (Math.abs(x) < 6.9 && Math.abs(z) < 3.15) continue; const soft_ = rim(x, z, cols * S / 2, rows * S / 2, c * 57 + r); if (!soft_) continue;
    const d = Math.hypot(Math.max(0, Math.abs(x) - 6), Math.max(0, Math.abs(z) - 2.4) * 1.15), far = Math.max(0, 1 - d / (phone ? 17 : 24)), band = .5 + .5 * Math.sin(Math.atan2(z, x * .8) * 1.5 + .6), v = heard(band, d * 1.35) * far * up;
    const wave = calm ? 0 : Math.max(0, Math.sin((part(T, 1.18, 1.42) * 34 - d) * .55)) * far * (part(T, 1.18, 1.24) * (1 - part(T, 1.36, 1.46))) * .8, h = (.1 + v * 7.5 + wave + rnd(c * 71 + r) * .14) * soft_, e = clamp(v * 1.75 + wave * .2) * 3, i = Math.min(2, Math.floor(e));
    box(X + x, h / 2, z, S / 2 - .035, h / 2, S / 2 - .035, tint([PLACES[1].floor, PLACES[1].floor], tint(HILL[i], HILL[i + 1], i === 2 ? clamp((e - 2.35) * 6) : e - i), soft_), { shade: 0 });
  }
  key(X - 3.45, 0, 6.1, down, caps.ctrl); key(X + 3.45, 0, 6.1, down, caps.alt);
}
function drawSentence() {
  const X = at(2), X0 = at(1), goes = part(T, 3.06, 3.42), close = ease(T, 3.18, 3.52), typing = ease(T, 3.66, 4.02), N = words.length;
  words.forEach((w, i) => {
    const fly = part(T, 2.14 + i * .012, 2.4 + i * .015); if (fly <= 0) return; const q = soft(fly), s = w.from, wide = w.raw.wide / 2;
    if (w.bad) { // thrown out, one after another
      const t = part(goes, i / N * .45, i / N * .45 + .55), side = rnd(i) > .5 ? 1 : -1, mark = ease(T, 2.72, 2.86); if (t >= 1) return;
      return box(mix(X0 + (rnd(i) - .5) * 9, X + s.x, q) + t * side * 9, .36 + Math.sin(fly * Math.PI) * 13 + t * 9 - t * t * 4, s.z + t * t * 34, wide, .35, .75, tint(BRICK, DARK, mark), { rx: t * 5 + (1 - q) * 5 * (rnd(i + 2) - .5), ry: t * 2 * side + (1 - q) * 3 * (rnd(i + 5) - .5), ink: mark > .5 ? CREAM : INK, art: w.raw.uv, on: 1 });
    }
    const flip = w.raw !== w.tidy ? part(T, 3.2 + i * .008, 3.44 + i * .008) : 0, now = flip > .5 ? w.tidy : w.raw, half = mix(wide, w.tidy.wide / 2, close) - TRIM * typing, trim = TRIM / w.tidy.wide * typing, a = now.uv, art = trim ? [mix(a[0], a[2], trim), a[1], mix(a[2], a[0], trim), a[3]] : a, col = tint(BRICK, [PAPER[0], PAPER[0]], typing);
    box(mix(mix(X0 + (rnd(i) - .5) * 9, X + s.x, q), X + mix(w.to.x, w.end.x, typing), close), .36 + Math.sin(close * Math.PI) * (i % 3) * .8 + Math.sin(fly * Math.PI) * 13 + Math.sin(flip * Math.PI) * 2.4 + typing * .2, mix(s.z, mix(w.to.z, w.end.z, typing), close), half, .35, .75, col, { rx: soft(flip) * Math.PI * 2 + (1 - q) * 5 * (rnd(i + 2) - .5), ry: (1 - q) * 3 * (rnd(i + 5) - .5), ink: INK, art, on: 1, shade: 1 - typing });
  });
  if (typing > 0) { // the bricks sink into a message box, and only the letters are left
    const a = typed.wide / 2 + 1, c = typed.deep / 2 + 1.9, z = -.1, y = mix(-.8, .31, typing), last = typed.spots.at(-1), tail = words.at(-1).tidy.wide / 2 - TRIM; box(X + a - .95, y + .36, z + c - .85, .55, .1, .45, KEYDOWN, { ink: CREAM, art: caps.go, on: 1, shade: 0 });
    box(X, y - .1, z, a, .42, c, PAPER); box(X, y + .33, z - c + .62, a, .03, .62, pair('#f3e4dc #f3e4dc'), { shade: 0 }); box(X - a + caps.priya.ratio * .62, y + .37, z - c + .62, caps.priya.ratio * .62, .02, .62, pair('#f3e4dc #f3e4dc'), { ink: INK, art: caps.priya.uv, on: 1, shade: 0 });
    if (typing > .95) box(X + last.x + tail - .02, .94, last.z, .045, .02, .56, pair(calm || time % 1.1 < .62 ? '#00898c #00898c' : '#ffffff #ffffff'), { shade: 0 });
  }
}
const SIDE = ['#ffffff #dfeaf0', '#11405e #0c3049', '#ffd955 #e6bb33', '#ff8157 #d9572f'].map(pair);
function drawCube() {
  const X = at(3), R = 5, n = 10; for (let r = 0; r < n; r++) {
    const wait = r * .018, turn = ease(T, 5.42 + wait, 5.66 + wait) + ease(T, 5.92 + wait, 6.16 + wait) - (1 - ease(T, 4.56 + wait, 4.94 + wait)) * 1.4, y = (n - r - .5) * (R * 2 / n) + .5 + (calm ? 0 : Math.sin(time * 1.1) * .16), h = R / n;
    box(X, y, 0, R - .06, h, R - .06, pair('#7fb3d1 #3d7396'), { ry: -turn * Math.PI / 2 });
    for (let s = 0; s < 4; s++) { const a = (s - turn) * Math.PI / 2, [px, py, size] = sides[Math.min(s, 2)], v = size / n; box(X + Math.sin(a) * R, y, Math.cos(a) * R, R, h, .05, SIDE[s], { ry: a, ink: s === 1 ? rgb('#ffffff') : rgb('#0d2d42'), art: s < 3 ? uv(px, py + r * v, size, v) : NONE, on: s < 3 ? 2 : 0, shade: 0 }); }
  }
}
const PLANK = { same: pair('#6a4bc4 #2f1b6b'), del: pair('#ff8157 #a83312'), ins: pair('#8ff0c4 #2f9a72') };
function drawTower() {
  const X = at(4), h = .62; let y = 0; for (let i = MAIL.length - 1; i >= 0; i--) {
    const [kind] = MAIL[i], p = planks[i], k = MAIL.length - i, mark = kind === 'del' ? ease(T, 7.16, 7.3) : 1, out = kind === 'del' ? ease(T, 7.36 + rnd(i) * .3, 7.62 + rnd(i) * .3) : 0, come = kind === 'ins' ? ease(T, 7.74 + rnd(i + 1) * .16, 7.98 + rnd(i + 1) * .16) : 1; if (come <= 0) continue;
    const there = kind === 'ins' ? come : 1 - part(out, .3, .9), drop = (1 - land(part(T, 6.5 + k * .022, 6.8 + k * .022))) * 30, sway = calm ? 0 : Math.sin(time * 1.2 + y * .2) * y * .012 * (1 - ease(T, 7.6, 8.1));
    if (out < 1) box(X + sway + out * 46 + (1 - come) * 46, y + h * there + drop, (rnd(i + 7) - .5) * .5, p.ratio * h * .98, h * Math.max(.2, there) - .03, 2.1, tint(PLANK.same, PLANK[kind], mark), { ry: (rnd(i + 2) - .5) * .09 * (1 - ease(T, 7.7, 8.1)) - out * .25, ink: kind === 'same' ? CREAM : mark > .5 ? INK : CREAM, art: p.uv, on: 2 });
    y += h * 2 * there;
  }
}
const WHEAT = ['#ffe08a #dba02a', '#f0ab22 #b8770e'].map(pair), CROP = pair('#7a4312 #48250a'), RIGHT = pair('#19a5a0 #08595b');
function drawCrop() {
  const X = at(5), S = 1.3, [cols, rows] = phone ? [24, 36] : [44, 32], right = ease(T, 9.4, 9.62);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = (c - cols / 2 + .5) * S, z = (r - rows / 2 + .5) * S; if (Math.abs(x) < 9.6 && z > -2.3 && z < 3) continue; const left = rim(x, z, cols * S / 2, rows * S / 2, c * 57 + r); if (!left) continue; const wind = calm ? .5 : .5 + .5 * Math.sin(x * .24 - time * 1.6 + z * .16), h = (.5 + wind * .85 + rnd(c * 37 + r * 3) * .6) * left * (z > 0 && Math.abs(x) < 11 ? clamp((z - 1) / 9, .28) : 1); box(X + x, h / 2, z, S / 2 - .04, h / 2, S / 2 - .04, tint([PLACES[5].floor, PLACES[5].floor], tint(WHEAT[0], WHEAT[1], 1 - wind * .75 - rnd(r * 31 + c) * .25), left), { shade: 0 }); }
  [['c', 'G'], ['r', 'r'], ['o', 'o'], ['p', 'q']].forEach(([a, b], i) => { // turn a p around and it is a q
    const spin = a === b ? 0 : part(T, 9.22 + i * .03, 9.5 + i * .03), hop = a === b ? Math.sin(part(T, 9.5 + i * .02, 9.64 + i * .02) * Math.PI) * .9 : Math.sin(spin * Math.PI) * 2.6, half = 2.1; box(X + (i - 1.5) * 4.55, half + hop, .3, half, half, half, tint(CROP, RIGHT, a === b ? right : ease(spin, .4, .6)), { ry: (soft(spin) < .5 ? soft(spin) : soft(spin) - 1) * Math.PI, ink: CREAM, art: (spin > .5 ? caps[b] : caps[a]).uv, on: 2 });
  });
}
// A snippet: two words, and a folded strip opens out of them.
const STRIP = ['12 Hill Road', 'Flat 4, green door', 'The bell is broken.', 'Knock like you mean it.'], ROSE = pair('#a3174f #5c0a2c'); let strip = [], trigger = null, today = null;
function drawStrip() {
  const X = at(6), fall = part(T, 10.2, 10.46), hit = Math.sin(part(T, 10.62, 10.76) * Math.PI), deep = 2.5; if (fall <= 0) return;
  box(X, .75 + (1 - land(fall)) * 26 - hit * .35, -4.6, trigger.ratio * 1.12, .7, 1.12, ROSE, { rx: (1 - fall) * 2, ry: (1 - fall) * 1.4, ink: CREAM, art: trigger.uv, on: 1 });
  let z = -3.4, y = .16; strip.forEach((p, k) => {
    const open = part(T, 10.7 + k * .1, 10.98 + k * .13), grow = ease(open, 0, .35); if (!open) return; const lean = (1 - soft(open)) * 1.35 * (k % 2 ? -1 : 1), d = deep * grow, dz = Math.cos(lean) * d, dy = Math.sin(lean) * d;
    box(X, y + dy / 2, z + dz / 2, 8, .14, d / 2, tint(pair('#ffffff #e79ab4'), pair('#fff0f4 #e79ab4'), k % 2), { rx: -lean, ink: rgb('#480c2a'), art: p.uv, on: 1 }); z += dz; y += dy;
  });
}
// Every day you talked is a tower. The newest one is still growing.
const TOWN = ['#a9d9b4 #7db98c', '#4fb286 #24704f', '#137058 #073c2f', '#ff8157 #b83c17'].map(pair);
function drawTown() {
  const X = at(7), S = phone ? 1.5 : 1.45, [weeks, days] = phone ? [8, 11] : [22, 7], n = weeks * days;
  for (let w = 0; w < weeks; w++) for (let d = 0; d < days; d++) {
    const i = w * days + d, last = i === n - 1, r = rnd(i * 3 + 5), quiet = !last && r < .16, tall = quiet ? .12 : last ? 9.2 : .5 + (.25 + .75 * rnd(i * 7 + 2)) * (1.2 + w / weeks * 5.6), up = land(part(T, 11.95 + i / n * .75, 12.15 + i / n * .75)), h = Math.max(.1, tall * up) / 2, e = clamp(tall / 7.2) * 2, k = Math.min(1, Math.floor(e));
    box(X + (w - weeks / 2 + .5) * S, h, (d - days / 2 + .5) * S, S / 2 - .1, h, S / 2 - .1, last ? TOWN[3] : quiet ? TOWN[0] : tint(TOWN[k], TOWN[k + 1], e - k));
  }
  const drop = part(T, 12.92, 13.12); if (drop > 0) box(X + (weeks / 2 - .5) * S, 9.7 + (1 - land(drop)) * 24, (days / 2 - .5) * S, today.wide / 2, .75, .55, BRICK, { ry: .12 + (1 - drop) * 2, ink: INK, art: today.uv, on: 2 });
}
// The free plan: every block is a minute, sixty to an hour. Two hours for each of Groq's two listening models.
const FREE = [['#c4f5ec #2f9a94', '#5fd6c8 #1c7a7a'], ['#ffb08c #c24a28', '#ff8157 #a83312']].map(a => a.map(pair)), SPENT = pair('#3c4cb4 #26348c'); let signs = [], square = false; // two by two where there is little width
function drawFree() {
  const X = at(8), S = .82, wide = 6 * S, deep = 10 * S, G = 1.1;
  for (let h = 0; h < 4; h++) {
    const x0 = square ? (h % 2 - .5) * (wide + G) : (h - 1.5) * (wide + G), z0 = square ? (h < 2 ? -.5 : .5) * (deep + G) : 0, second = h > 1; box(X + x0, .1, z0, wide / 2 + .22, .1, deep / 2 + .22, pair('#22308a #16205f'));
    for (let i = 0; i < 60; i++) {
      const c = i % 6, r = Math.floor(i / 6), n = h * 60 + i, up = land(part(T, 13.35 + n * .0022, 13.6 + n * .0022)); if (up <= 0) continue;
      const used = second ? 0 : ease(T, 14.72 + (n / 120) * .55, 14.78 + (n / 120) * .55), wake = second ? .3 + .7 * ease(T, 15.05 + (n - 120) * .002, 15.2 + (n - 120) * .002) : 1, x = (c - 2.5) * S, z = (r - 4.5) * S, v = heard(rnd(n), Math.hypot(x, z) * 1.2 + h * 2) * wake * (1 - used), t = (.35 + wake * .5 + v * 2.6 + rnd(n + 3) * .25) * (1 - used) + .16;
      box(X + x0 + x, .2 + t / 2 + (1 - up) * 22, z0 + z, S / 2 - .045, t / 2, S / 2 - .045, tint(tint(...FREE[+second], clamp(v * 1.4)), SPENT, used));
    }
  }
  signs.forEach((l, i) => { const fall = part(T, 15.42 + i * .14, 15.66 + i * .14); if (fall > 0) box(X + (square ? 0 : (i - .5) * 11.4), (square ? 1.7 + (1 - i) * 1.9 : 1.15) + (1 - land(fall)) * 24, square ? deep + G + 1.1 : deep / 2 + 1.7, l.wide / 2 * 1.25, .94, .5, BRICK, { ry: (1 - fall) * 2, ink: INK, art: l.uv, on: 2 }); });
}
const NIGHT = ['#5c1d3f #34102a', '#dc5a43 #7a2230', '#ffc873 #c46a2c'].map(pair); let pressed = 0;
function drawNight() {
  const X = at(9), S = 1.3, [cols, rows] = phone ? [25, 46] : [60, 34];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = (c - cols / 2 + .5) * S, z = (r - rows / 2 + .5) * S; if (Math.abs(x) < 6 && Math.abs(z) < 3.2) continue; const left = rim(x, z, cols * S / 2, rows * S / 2, c * 57 + r); if (!left) continue;
    const quiet = clamp((ask.sy + (x * Math.sin(ask.yaw) + z * Math.cos(ask.yaw)) * Math.sin(ask.pitch) * ask.scale - ask.foot - 10) / 110), d = Math.hypot(Math.max(0, Math.abs(x) - 5), Math.max(0, Math.abs(z) - 2.4)), v = heard(.5 + .5 * Math.sin(Math.atan2(z, x) * 1.5 + .6), d * 1.5) * Math.max(0, 1 - d / 26), h = .3 + v * (2.2 + pressed * 3) * left * quiet + rnd(c * 71 + r) * .5 * left, e = clamp(v * 1.2 + rnd(r * 13 + c) * .12) * 2 * quiet, i = Math.min(1, Math.floor(e)); box(X + x, h / 2, z, S / 2 - .04, h / 2, S / 2 - .04, tint([PLACES[9].floor, PLACES[9].floor], tint(NIGHT[i], NIGHT[i + 1], e - i), left), { shade: 0 });
  }
  key(X, 0, 10, pressed * .8, caps.ask, { col: pair('#fff3e2 #e0a07c'), lit: pair('#ffd98f #cf7f3c'), ink: rgb('#421331'), base: pair('#8a2c46 #571a34') });
}

/* ---------- the camera: every stop fits its subject into the free part of the screen ---------- */
let stops = [], ask = null;
function camera(t) {
  let i = 0; while (i < stops.length - 1 && t >= stops[i + 1].from) i++; const a = stops[i], b = stops[i + 1]; if (!b || t <= a.to) return { ...a };
  const q = ease(t, a.to, b.from), far = Math.abs(a.at[0] - b.at[0]) > 1 ? Math.sin(q * Math.PI) : 0, both = Math.min(.6, W * (phone ? .92 : .72) / gapX / Math.sqrt(a.scale * b.scale)); // halfway, both places are in view
  return { yaw: mix(a.yaw, b.yaw, q), pitch: mix(a.pitch, b.pitch, q), at: a.at.map((v, k) => mix(v, b.at[k], q)), scale: Math.exp(mix(Math.log(a.scale), Math.log(b.scale), q)) * both ** far, sx: mix(mix(a.sx, b.sx, q), W * .5, far), sy: mix(mix(a.sy, b.sy, q), H * .55, far) };
}

// Which place is under a point of the screen? The header takes its colour from it.
const under = (x, y) => { const X = (x - view.sx) / view.scale, z = (y - view.sy) / view.scale / Math.sin(view.pitch); return clamp(Math.round((view.at[0] + X * Math.cos(view.yaw) + z * Math.sin(view.yaw)) / gapX), 0, 9); };

/* ---------- sizes ---------- */
const BEATS = 16.8; let beat = 1, storyTop = 0;
function measure() {
  const w = document.documentElement.clientWidth, h = stage.clientHeight, was = phone; if (w === W && h === H && stops.length) { storyTop = $('hero').getBoundingClientRect().top + scrollY; return; }
  W = w; H = h; phone = matchMedia(TALL).matches; square = phone || H < 520; const d = Math.min(2, devicePixelRatio || 1); stage.width = Math.round(W * d); stage.height = Math.round(H * d); if (!words.length || was !== phone) arrange();
  beat = H * (phone ? .72 : .82); document.documentElement.style.setProperty('--beat', beat + 'px'); document.documentElement.style.setProperty('--beats', BEATS); storyTop = $('hero').getBoundingClientRect().top + scrollY;
  const cap = all('#hero .cap').map(e => e.offsetTop + e.offsetHeight), svh = document.querySelector('#hero .pin').offsetHeight, m = W * .045, free = (i, foot, top = 0) => [m, Math.max(cap[i], top) + (phone ? 16 : 22), W - m, svh - foot], bar = phone ? 92 : 104, X = at;
  const make = () => {
    const side = i => phone ? free(i, 24) : [W * .46, H * .13, W - m * .6, svh - H * .06];
    stops = [
      look(-1, .42, phone ? -20 : -10, phone ? 50 : 46, [X(0), 1, 0], [phone ? 5.6 : 16.5, 1.3, phone ? 7.8 : 5.2], free(0, phone ? 26 : 10)),
      look(.95, 2.1, -26, 42, [X(1), 1.4, 0], [phone ? 7.4 : 9.5, 2, phone ? 7.5 : 4.4], free(2, bar)),
      look(2.6, 3.06, phone ? -13 : -9, 58, [X(2), .4, 0], [said.wide / 2 + .3, .5, said.deep / 2 + .3], free(3, bar)),
      look(3.4, 3.66, phone ? -13 : -9, 58, [X(2), .4, 0], [tidyUp.wide / 2 + .3, .5, tidyUp.deep / 2 + .3], free(4, bar)),
      look(4.04, 4.6, 0, 90, [X(2), .4, -.1], [typed.wide / 2 + 1.1, .5, typed.deep / 2 + 2], free(5, bar)),
      look(5.08, 6.5, -24, 20, [X(3), 5.5, 0], [5.3, 5.1, 5.3], side(6)),
      look(7, 8.42, -22, 16, [X(4), 6.4, 0], [7.4, 6.6, 2], side(7)),
      look(8.95, 10, -20, 26, [X(5), 2.4, .3], [9.3, 2.9, 2.4], free(8, H * .1)),
      look(10.56, 11.6, phone ? -10 : -16, 50, [X(6), .6, .6], [8.1, .9, 6.1], phone ? free(10, 40) : [W * .47, H * .13, W - m * .6, svh - H * .06]),
      look(12.3, 13.2, phone ? -34 : -28, phone ? 34 : 30, [X(7), phone ? 4.6 : 4.4, 0], phone ? [7.2, 4.6, 8.6] : [16.5, 4.6, 5.2], phone ? free(11, 26) : [W * .1, H * .15, W - m, svh - 30]),
      look(14, 99, square ? -14 : -12, square ? 50 : 40, [X(8), 1.2, square ? .8 : .9], square ? [6.1, 2, 10.4] : [12.4, 2.2, 5.8], H < 520 && W > H ? [W * .54, 52, W - m, svh - 12] : free(14, phone ? 24 : 26, Math.max(cap[12], cap[13])))];
    const c = document.querySelector('#ask .cap'); ask = look(0, 0, -24, 42, [X(9), 1.2, 0], [phone ? 6.3 : 8.5, 2, 3], [m, c.offsetTop + c.offsetHeight + 20, W - m, svh - 40]); ask.foot = c.offsetTop + c.offsetHeight;
  };
  // The floors are as far apart as the widest view needs, so two are never seen together at a stop.
  gapX = 100; make(); gapX = Math.max(...[...stops, ask].map(s => (W * Math.cos(s.yaw) + H * 1.35 / Math.sin(s.pitch) * Math.abs(Math.sin(s.yaw))) / s.scale)) * 1.15 + 4; make();
}

/* ---------- each frame ---------- */
const caps_ = all('#hero .cap').map(e => ({ e, from: +e.dataset.from, to: +e.dataset.to })), logo = new Mark($('logo'), 42), brand = new Mark($('brand'), 32), g2 = $('bars').getContext('2d'); let smooth = -1, bar = 'rest', light = true;
function draw(dt) {
  smooth = smooth < 0 || calm ? scrollY : smooth + (scrollY - smooth) * (1 - Math.exp(-dt / .09)); if (Math.abs(scrollY - smooth) < .3) smooth = scrollY;
  T = clamp((smooth - storyTop) / beat, 0, BEATS); const facts = $('facts').getBoundingClientRect(), night = $('ask').getBoundingClientRect().top, end = night < H, thanks = $('thanks').getBoundingClientRect().top, covered = facts.top <= 0 && facts.bottom >= H || thanks <= 0; if (T > .05) opening = 9;
  for (const c of caps_) set(c.e, 'on', T >= c.from && T < c.to); set($('top'), 'away', facts.top < 60 && facts.bottom > 60 || thanks < 60);
  bar = T < 1.14 ? 'rest' : T < 1.28 ? 'wait' : T < 2.14 ? 'listen' : T < 3 ? 'hear' : T < 3.95 ? 'write' : 'done'; set($('pill'), 'on', T > .72 && T < 4.68); set($('pill'), 'done', bar === 'done'); if (covered) return;
  view = end ? { ...ask, sy: ask.sy + night } : camera(T); // the last place moves with its text
  if (!calm && !phone) { const flat = Math.sin(view.pitch) > .97 ? 0 : 1; view.yaw += pointer.x * 3.2 * RAD * flat; view.pitch += pointer.y * 1.8 * RAD * flat; }
  count = 0; PLACES.forEach((p, i) => box(at(i) + (i ? i === 9 ? gapX * 2 : 0 : -gapX * 2), -.5, 0, gapX / 2 + (i === 0 ? gapX * 2 : i === 9 ? gapX * 2 : 0), .5, gapX * 20, [p.floor, p.floor], { shade: 0 }));
  if (end) drawNight(); else { if (T < 1) drawHeap(); if (T > .4 && T < 2.65) drawKeys(); if (T > 2.1 && T < 5.1) drawSentence(); if (T > 4.55 && T < 7.05) drawCube(); if (T > 6.48 && T < 9) drawTower(); if (T > 8.4 && T < 10.6) drawCrop(); if (T > 10.1 && T < 12.4) drawStrip(); if (T > 11.55 && T < 14.1) drawTown(); if (T > 13.3) drawFree(); }
  paint();
  const inks = [under(W * .06, 36), under(W * .94, 36)]; inks.forEach((p, i) => { const ink = PLACES[p].ink; if ($('top').children[i].dataset.ink !== ink) { $('top').children[i].dataset.ink = ink; $('top').children[i].style.color = ink; } }); light = [0, 8, 9].includes(inks[0]);
  { const mid = PLACES[under(W / 2, H * .3)].ink; if ($('hero').style.color !== mid) $('hero').style.color = mid; }
  if (end) { const b = [[-5, 2.6, -2.25], [5, 2.6, -2.25], [-5, .6, 2.25], [5, .6, 2.25]].map(p => project([p[0], p[1] - 1.2, p[2]], ask.yaw, ask.pitch)).map(([x, y]) => [ask.sx + x * ask.scale, ask.sy - y * ask.scale]), xs = b.map(p => p[0]), ys = b.map(p => p[1]); $('send').style.cssText = `left:${Math.min(...xs)}px;top:${Math.min(...ys)}px;width:${Math.max(...xs) - Math.min(...xs)}px;height:${Math.max(...ys) - Math.min(...ys)}px`; }
  pressed += ((hover ? 1 : 0) - pressed) * (1 - Math.exp(-dt / .07));
}
let hover = false; for (const [e, v] of [['pointerenter', 1], ['pointerleave', 0], ['focus', 1], ['blur', 0]]) $('send').addEventListener(e, () => { hover = !!v; });
function little(dt) {
  brand.step(dt, { state: 'rest', theme: light ? 'dark' : 'light', still: calm }); if (T < .6 || T > 4.8) return; const on = bar === 'listen';
  logo.step(dt, { state: bar, theme: 'dark', bins, level: loud, still: calm }); g2.clearRect(0, 0, 132, 44); g2.fillStyle = on ? '#f6f2ea' : bar === 'rest' || bar === 'wait' ? '#8f887d' : '#ecc987';
  for (let i = 0; i < 11; i++) { const f = Math.abs(i - 5) / 5, v = on ? loud * (1 - f * f * .72) * (.72 + .28 * Math.sin(time * 10.5 + i * 1.9)) : bar === 'hear' || bar === 'write' ? .12 + .34 * Math.max(0, Math.sin(time * 5.9 - i * .55)) : 0, h = Math.max(5, v * 44); g2.beginPath(); g2.roundRect(i * 12 + 3.5, (44 - h) / 2, 5, h, 2.5); g2.fill(); }
}

let last = 0;
function frame(ms) { requestAnimationFrame(frame); const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; time += calm ? 0 : dt; opening += dt; follow(); if (!calm || mic) listen(dt); draw(dt); little(dt); }
for (let i = 0; i < 90; i++) { time += .05; listen(.05); }
if (gl) Promise.all(['650 40px Onest', '600 40px Onest', '400 40px Hedvig'].map(f => document.fonts.load(f))).finally(() => {
  phone = matchMedia(TALL).matches; arrange(); const cap = (text, ratio, size) => { const [x, y] = spot(200 * ratio, 200); art.font = `650 ${size}px Onest, sans-serif`; art.fillStyle = '#fff'; art.textAlign = 'center'; art.fillText(text, x + 100 * ratio, y + 100 + size * .34); art.textAlign = 'left'; return uv(x, y, 200 * ratio, 200); };
  caps.ctrl = cap('Ctrl', 5.4 / 3.8, 96); caps.alt = cap('Alt', 5.4 / 3.8, 96); caps.ask = cap('Say hi', 9.3 / 3.8, 96); caps.go = cap('↑', 1.2, 120); caps.priya = letter('Priya', { size: 58 });
  for (const c of 'cGropq') { const [x, y] = spot(220, 220); art.font = '750 210px Onest, sans-serif'; art.textAlign = 'center'; art.fillText(c, x + 110, y + ('pq'.includes(c) ? 142 : c === 'G' ? 186 : 168)); art.textAlign = 'left'; caps[c] = { uv: uv(x, y, 220, 220) }; }
  sides = NOTES.map(([t, l]) => note(t, l)); strip = STRIP.map(t => { const [x, y] = spot(1020, 160); art.font = '600 74px Onest, sans-serif'; art.fillText(t, x + 48, y + 106); return { uv: uv(x, y, 1020, 160) }; }); trigger = letter('my address', { size: 72 }); today = letter('today', { size: 74 }); signs = ['200 dictations', '200 clean-ups'].map(t => letter(t)); planks = MAIL.map(([, t]) => letter(t, { size: 60, weight: 600, pad: 44, tall: 100 })); ready(); measure(); new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure); requestAnimationFrame(frame);
});
