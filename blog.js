// The story. Twelve chapters, each on its own tile, and the twelve tiles are Bagley's logo. The engine is in world.js.
// T is where we are, in beats. A chapter lasts LONG beats: the camera stays for STAY of them, then travels.
let T = 0, L = 110, opening = calm ? 9 : 0; const LONG = 1.62, STAY = 1.1, BEATS = LONG * 12 + 1.75, GAP = .93; sky = rgb('#3d2a5f');

/* ---------- the tiles ---------- */
const ROOM = [['#2b1740', '#ffe9d2'], ['#ffdc7a', '#3a2606'], ['#ff7650', '#2a0b14'], ['#f8b4c9', '#480c2a'], ['#ff9f43', '#3a1500'], ['#0f4a4f', '#f1fbf8'], ['#a5d6ef', '#0d2d42'], ['#f7e6cf', '#33160a'], ['#26338a', '#fff3d6'], ['#cbb8f7', '#23124f'], ['#17121f', '#efe6f5'], ['#bfe6c6', '#0c3325']].map(([f, ink]) => ({ floor: rgb(f), ink }));
const TONE = ['#a4ece4', '#55c1ba', '#2f8a8d', '#f6f2ea'].map(rgb), WALK = [3, 2, 7, 6, 11, 10, 0, 1, 4, 5, 8, 9]; // around the outside, then in
// A tile as a slanted box: where its middle is, how it is turned, and how far it leans. Sides are 1 long.
const TILE = WALK.map(n => {
  const t = Mark.tiles[n], turn = ([x, y]) => [x * Math.cos(t.turn) - y * Math.sin(t.turn), x * Math.sin(t.turn) + y * Math.cos(t.turn)], p = t.pts.map(turn), c = turn(t.c), u = [p[1][0] - p[0][0], p[1][1] - p[0][1]], v = [p[3][0] - p[0][0], p[3][1] - p[0][1]], across = q => -u[1] * q[0] + u[0] * q[1];
  return { c, out: [c[0] / t.dist, c[1] / t.dist], dist: t.dist, tone: t.tone, n: t.n, ry: Math.atan2(-u[1], u[0]), skew: (v[0] * u[0] + v[1] * u[1]) / across(v), deep: Math.abs(across(v)) / 2, sides: [[-u[1], u[0]], [-v[1], v[0]]] };
});
const LOW = [0, 5, 7, 9, 1, 4, 8, 10, 2, 3, 6, 11], voiceOf = t => bins[LOW[t.n]];
const slab = (x, y, z, t, size, half, col, o) => box(x, y, z, size / 2 * GAP, half, size * t.deep * GAP, col, { ry: t.ry, skew: t.skew, ...o });
const at = k => [TILE[k].c[0] * L, TILE[k].c[1] * L];

/* ---------- building blocks for the scenes ---------- */
let OX = 0, OZ = 0, SC = 1; const b = (x, y, z, a, h, c, col, o) => box(OX + x * SC, y * SC, OZ + z * SC, a * SC, h * SC, c * SC, col, o);
const NAMES = ['so, listen', 'Voxa', 'hold a key', 'talk', 'it types', 'Home', 'Insights', 'Dictionary', 'Snippets', 'Style', 'Settings', 'Speak. It types.', 'Hey Sam, are we still meeting at six?', '7:58 PM', 'slack', 'Meetings', 'Hands-free', 'Teams', 'Tones', 'Calendar', 'Scratchpad', 'Slack bot', 'Undo', 'Email', 'History', 'Sharing', 'no', 'on', 'off', 'Bagley', 'See you at six.', 'Bring the big speaker.', 'remove the last sentence', 'Don’t be late.', 'pass', 'See changes', 'flat', 'chopped', 'whining', 'It', 'works', 'very', 'well.', 'Thank', 'you.'];
const flatWord = (x, y, z, t, col, { s = 1, wide, ...o } = {}) => { const l = letter(t); b(x, y, z, l.wide / 2 * s, .35 * s, .75 * s, col, { ink: CREAM, art: l.uv, on: 1, ...o }); };
const tallWord = (x, y, z, t, col, { s = 1, thick = .5, ...o } = {}) => { const l = letter(t); b(x, y, z, l.wide / 2 * s, .75 * s, thick * s, col, { ink: CREAM, art: l.uv, on: 2, ...o }); };
const CREAM = rgb('#fff3e2'), INK = rgb('#23101a'), BRICK = pair('#fff3e2 #d9a184'), MINT = pair('#a8efe2 #2c8a8b'), CORAL = pair('#ff8157 #a83312'), PLUM = pair('#4a1322 #22060e'), TEAL = pair('#19a5a0 #0a5d5e');
const grey = (a, k) => tint(a, [BLACK, BLACK], k), arc = q => Math.sin(clamp(q) * Math.PI), beat_ = (hz, off = 0) => calm ? .5 : .5 + .5 * Math.sin(time * hz + off);
// Where things come to rest when they are thrown in a heap: each lands on what is already there.
function pile(wides, spread, seed, hole = 0) {
  const tops = new Map(), id = (x, z) => Math.round(x * 2) + ',' + Math.round(z * 2);
  return wides.map((wide, n) => { let best; for (let t = 0; t < 26; t++) {
    const a = rnd(seed + n * 53 + t * 7) * Math.PI * 2, r = Math.sqrt(rnd(seed + n * 17 + t * 29)) * (1 - hole) + hole, x = Math.cos(a) * r * spread[0], z = Math.sin(a) * r * spread[1], ry = (rnd(seed + n * 5 + t) - .5) * 1.1, cells = [];
    for (let u = -wide / 2; u <= wide / 2; u += .4) for (let v = -.75; v <= .75; v += .375) cells.push(id(x + u * Math.cos(ry) + v * Math.sin(ry), z - u * Math.sin(ry) + v * Math.cos(ry)));
    const y = Math.max(0, ...cells.map(c => tops.get(c) || 0)), cost = y + r; if (!best || cost < best.cost) best = { x, z, ry, y, cells, cost };
  } best.cells.forEach(c => tops.set(c, best.y + .72)); return { x: best.x, y: best.y + .36, z: best.z, ry: best.ry }; });
}

/* ---------- 0: two chairs and a lamp ---------- */
const WARM = rgb('#ffb457');
function chairs() {
  const come = k => (1 - land(clamp((opening - k * .16) / .6))) * 24, floor = ROOM[0].floor, S = 1.25;
  for (let r = -7; r <= 7; r++) for (let c = -11; c <= 11; c++) { const x = c * S, z = r * S, l = clamp(1 - Math.hypot(x / 13, z / 8.4)) * clamp(opening - .9); if (l > .03) b(x, .03 + rnd(r * 31 + c) * .1 * l, z, S / 2 - .04, .06, S / 2 - .04, tint([floor, floor], pair('#ffc27a #ffc27a'), Math.round(l * 6) / 6 * .62), { shade: 0 }); }
  for (const [s, col, k] of [[-1, pair('#ff7650 #a8341a'), 0], [1, pair('#2fa39d #0c5458'), 1]]) { const y = come(k), x = s * 7; b(x, 1.5 + y, 0, 2.1, .7, 2, col); b(x + s * 2, 3.3 + y, 0, .55, 2.5, 2.3, col); for (const z of [-2, 2]) b(x + s * .1, 2.3 + y, z, 2, .95, .4, grey(col, .12)); b(x, .4 + y, 0, 1.7, .4, 1.6, grey(col, .55)); }
  const y = come(2); b(0, .2 + y, -3.4, 1.1, .2, 1.1, pair('#6b4a7d #3a2450')); b(0, 4.4 + y, -3.4, .14, 4.2, .14, pair('#8d6aa0 #4a3060')); b(0, 9 + y, -3.4, 1.7, 1.05, 1.7, pair('#ffd99a #ffb457'), { shade: 0 }); b(0, 10.1 + y, -3.4, 1.1, .12, 1.1, pair('#fff0cf #ffcf7c'), { shade: 0 });
  for (let i = 0; i < 12; i++) b((i - 5.5) * .62, .5 + bins[i] * 1.9, .6, .22, .3 + bins[i] * 1.9, .22, tint(pair('#ffd9a0 #c98035'), CORAL, bins[i])); // what one of them is saying
  if (opening > 1.3) tallWord(-5.6, 7.7 + (calm ? 0 : Math.sin(time * 1.6) * .2) + (1 - land(clamp((opening - 1.3) / .5))) * 9, .4, 'so, listen', BRICK, { ink: INK, ry: .1 });
}

/* ---------- 1: a box with a good idea in it ---------- */
function crate(t) {
  const CARD = pair('#cf9f68 #855a2b'), shut = pair('#dcb07a #855a2b'), drop = (1 - land(part(t, .44, .66))) * 26, open = ease(t, .7, .88), h = 3.1, w = 4.4, d = 3.1, shake = calm ? 0 : Math.sin(time * 34) * .1 * part(t, .62, .66) * (1 - part(t, .7, .76));
  if (drop < 25.9) {
  b(shake, .2 + drop, 0, w, .2, d, grey(CARD, .6)); b(shake, h + drop, -d, w, h, .14, grey(CARD, .25)); b(shake - w, h + drop, 0, .14, h, d, grey(CARD, .1)); b(shake + w, h + drop, 0, .14, h, d, CARD); b(shake, h + drop, d, w, h, .14, CARD); tallWord(shake, h + drop, d + .1, 'Voxa', CARD, { s: 1.7, thick: .06, ink: rgb('#4a2c10'), shade: 0 });
  for (const s of [-1, 1]) { const a = mix(Math.PI, -.55, open), len = w - .1, x = Math.cos(a) * len / 2, y = Math.sin(a) * len / 2; b(shake + s * (w + x), h * 2 + y + drop, 0, len / 2, .1, d, shut, { rz: s * a }); }
  }
  // the whole idea, in three steps; they make room when the box lands
  [['hold a key', -5, -3.6, -1.5, 6.6, TEAL], ['talk', -.4, .2, 6.5, 5.2, CORAL], ['it types', 4.4, 4, 8.6, .2, pair('#7f55d8 #3a1f7d')]].forEach(([text, x0, z0, x1, z1, col], i) => { const come = land(part(t, -.3 + i * .15, -.06 + i * .15)), q = part(t, .46, .62), k = soft(q); if (come <= 0) return; const s = mix(2, 1.35, k); flatWord(mix(x0, x1, k), .35 * s + (1 - come) * 22 + arc(q) * 3, mix(z0, z1, k), text, col, { s, ry: .12 * k }); });
  if (open > .3) for (let i = 0; i < 12; i++) { const v = bins[i] * open; b((i - 5.5) * .66, 4 + v * 3, 0, .24, 1.4 + v * 3, .24, tint(pair('#ffb39a #c24a28'), CORAL, v), { shade: 0 }); }
}

/* ---------- 2: the first version stands, then falls ---------- */
let wall = [];
function makeWall() {
  const add = (text, x, y, col, ink = INK, half) => wall.push({ text, x, y, col, ink, half: half ?? letter(text).wide / 2 }), PALE = pair('#fff6ef #e0b8a6'), SIDE = pair('#e8d8d4 #a98a88');
  wall = []; ['Home', 'Insights', 'Dictionary', 'Snippets', 'Style', 'Settings'].forEach((s, i) => add(s, -6.9, 9.6 - i * 1.7, i ? SIDE : PALE, INK, 2.6)); add('Speak. It types.', 2.4, 9.6, PALE, INK, 6.4);
  for (let i = 0; i < 5; i++) { add('7:58 PM', -2.2, 7.9 - i * 1.7, SIDE, INK, 1.8); add(i % 2 ? 'slack' : 'Hey Sam, are we still meeting at six?', 4.3, 7.9 - i * 1.7, PALE, INK, 4.5); }
  pile(wall.map(w => w.half * 2), [8.5, 4.2], 40).forEach((p, i) => { wall[i].rest = p; });
}
function firstTry(t) {
  const lean = calm ? 0 : Math.sin(time * 9) * .05 * part(t, .3, .46) * (1 - part(t, .46, .5)); b(0, .25, 0, 10, .25, 1.4, PLUM);
  wall.forEach((w, i) => {
    const l = letter(w.text), up = land(part(t, -.45 + i * .018, -.2 + i * .018)), q = part(t, .46 + rnd(i) * .1, .76 + rnd(i) * .12), k = land(q), fit = Math.min(1, w.half * 2 / l.wide), a = l.uv; if (up <= 0) return;
    const x = mix(w.x + lean * w.y * 3, w.rest.x, soft(q)), y = mix(w.y - .1 + (1 - up) * 24, w.rest.y, k), z = mix(0, w.rest.z + 1.5, soft(q));
    b(x, y, z, w.half, .75, .36, w.col, { rx: -Math.PI / 2 * soft(clamp(q * 1.3)), ry: w.rest.ry * soft(q), rz: lean });
    // the lettering keeps its own width, on a thin plate in front
    const c = soft(clamp(q * 1.3)), up2 = Math.sin(c * Math.PI / 2) * .37, fwd = Math.cos(c * Math.PI / 2) * .37, ry = w.rest.ry * soft(q), off = -w.half + l.wide * fit / 2; b(x + off * Math.cos(ry) + fwd * Math.sin(ry), y + up2, z - off * Math.sin(ry) + fwd * Math.cos(ry), l.wide * fit / 2, .75 * fit, .02, w.col, { rx: -Math.PI / 2 * c, ry, ink: w.ink, art: a, on: 2, shade: 0 });
  });
}

/* ---------- 3: the big table ---------- */
const LIST = [['Meetings', 0], ['Hands-free', 1], ['Snippets', 1], ['Dictionary', 1], ['Teams', 0], ['Tones', 1], ['Undo', 1], ['Calendar', 0], ['Scratchpad', 1], ['Slack bot', 0], ['History', 1], ['Email', 0], ['Insights', 1], ['Sharing', 0]];
function table(t) {
  const cols = phone ? 2 : 3, rows = Math.ceil(LIST.length / cols), PX = 6.3, PZ = 2.15; b(0, .15, 0, cols * PX / 2 + .4, .15, rows * PZ / 2 + .3, pair('#d9668b #8f2a4e'));
  LIST.forEach(([text, keep], i) => {
    const c = i % cols, r = Math.floor(i / cols), x0 = (c - (cols - 1) / 2) * PX, z0 = (r - (rows - 1) / 2) * PZ, when = .54 + i * .03, look_ = ease(t, when, when + .06), come = land(part(t, -.4 + i * .02, -.15 + i * .02)), q = keep ? 0 : part(t, when + .04, when + .24), col = tint(BRICK, keep ? MINT : PLUM, look_), l = letter(text); if (come <= 0 || q >= 1) return;
    b(x0 + q * 32, .7 + (1 - come) * 22 + arc(part(t, when, when + .12)) * 1.1 + arc(q * .8) * 9, z0 + q * 7 * (rnd(i) - .3), 2.95, .4, .92, col, { rz: -q * 6, rx: q * 3, ink: keep || look_ < .5 ? INK : CREAM, art: NONE }); if (!q) b(x0, 1.11 + (1 - come) * 22 + arc(part(t, when, when + .12)) * 1.1, z0, l.wide / 2, .01, .75, col, { ink: keep || look_ < .5 ? INK : CREAM, art: l.uv, on: 1, shade: 0 });
  });
}

/* ---------- 4: nine logos, and one opinion ---------- */
const NINE = ['..o....|o.o.www|ooo..w.|ooo..w.|ooo..w.|o.o.www|..o....', '.wwwww.|w.....w|w.www.w|w.w.o.w|w...o.w|.wwwww.|.w.....', 'o.www..|o.w..w.|o.w..w.|o.www..|o.w..w.|o.w..w.|o.www..', '.wwwww.|w..o..w|w.ooo.w|wwwowww|w.www.w|w..w..w|.wwwww.', '.wwwww.|w..o..w|w.o.o.w|wooooow|w.w.w.w|w..w..w|.wwwww.', '.oo.oo.|o.....o|o.www.o|..www..|o.www.o|o.....o|.oo.oo.', '..w.w..|w.wow.w|w.wow.w|w.wow.w|w.wow.w|w.wow.w|..w.w..', '..www..|ww...ww|w.o.o.w|w.ooo.w|w.o.o.w|ww...ww|w.www..', 'o.wwww.|o.w...w|o.w..w.|o.www..|o.w..w.|o.w...w|o.wwww.'].map(s => s.split('|'));
function nine(t) {
  const G = 4.7, p = part(t, .68, 1.05) * 9, name = land(part(t, -.35, -.08)), off = part(t, .4, .52), now = Math.floor(p), f = p - now, PAD = pair('#2b211b #100b08'), O = pair('#ff8a3c #b34a10');
  if (name > 0 && off < 1) tallWord(0, 1.9 + (1 - name) * 24 + off * off * 26, 0, 'Bagley', pair('#fff3e2 #cf8c55'), { s: 2.5, thick: .5, ink: rgb('#3a1500') });
  NINE.forEach((art_, i) => {
    const x = (i % 3 - 1) * G, z = (Math.floor(i / 3) - 1) * G, come = land(part(t, .44 + i * .014, .58 + i * .014)), hit = i < now ? 1 : i === now ? part(f, .4, .5) : 0, y = (1 - come) * 24; if (come <= 0) return; const flat = mix(1, .12, hit), wide = 1.9 * (1 + hit * .12);
    b(x, .45 * flat + y, z, wide, .45 * flat, wide, tint(PAD, O, 0)); if (hit < 1) art_.forEach((row, r) => [...row].forEach((c, k) => { if (c !== '.') b(x + (k - 3) * .44, (.9 + .3) * flat + y, z + (r - 3) * .44, .22, .3 * flat, .22, c === 'o' ? O : BRICK, { shade: 0 }); }));
    if (hit === 1) flatWord(x, .14, z, 'no', PAD, { s: 1.25, ry: (rnd(i) - .5) * .5, ink: rgb('#ff9f43'), shade: 0 });
  });
  if (t > .6 && t < 1.17) { const spot_ = i => [((i % 3) - 1) * G, (Math.floor(i / 3) - 1) * G], i = Math.min(8, now), a = spot_(i), prev = i ? spot_(i - 1) : [a[0] - 9, a[1] - 7], go = p > 0 ? ease(f, 0, .3) : 0, down = p >= 9 ? 0 : part(f, .3, .46) * (1 - part(f, .6, .8)), into = 1 - ease(t, .6, .68), out = part(t, 1.07, 1.17); b(mix(prev[0], a[0], p >= 9 ? 1 : go), mix(6, 2.1, soft(down)) + (out + into) * 26, mix(prev[1], a[1], p >= 9 ? 1 : go), 1.95, 1.7, 1.95, pair('#fff3e2 #cf8c55')); }
}

/* ---------- 5: twelve pieces that listen ---------- */
function twelve(t) {
  const U = 4.5; TILE.forEach((s, i) => { const q = ease(t, -.4 + i * .035, -.02 + i * .04), far = 1 - q, v = voiceOf(s) * ease(t, .45, .6), breathe = calm ? 0 : .06 * (1 - Math.cos(time * 1.7)) * s.dist, k = U * (1 + far * 2.4 * (1 + rnd(i))), o = (breathe + v * .3) * U, y = .75 + arc(q) * 7 * rnd(i + 3) + far * 13 + v * 2.6, x = s.c[0] * k + s.out[0] * o, z = s.c[1] * k + s.out[1] * o, c = blend(TONE[s.tone], rgb('#ffffff'), v * .3); if (q > 0) slab(OX + x * SC, y * SC, OZ + z * SC, s, U * SC * (1 - far * .3), (.7 + v * .5) * SC, [c, blend(c, rgb('#052a2f'), .62)], { ry: s.ry + far * 2, rx: far * 2 * (rnd(i) - .5) }); });
}

/* ---------- 6: on, off, on, off ---------- */
let sparks = [];
function repeating(t) {
  const N = sparks.length, e = part(t, .56, 1.06) * (N + 6), busy = part(t, .54, .58) * (1 - part(t, 1.06, 1.12)), jump = calm ? .5 : Math.sin(time * 44) > 0 ? 1 : 0, down = Math.max(jump * busy, arc(part(t, .1, .22)), arc(part(t, .3, .42))), l = letter('Hands-free'), col = tint(pair('#fdfefe #8db4c9'), pair('#ff8157 #a83312'), down), y = 2 - down * .95;
  b(0, .35, 0, 5.4, .35, 2.7, pair('#2c5a75 #143448')); b(0, y, 0, 4.9, .75, 2.3, col); b(0, y + .86, 0, 4.5, .13, 1.95, col); b(0, y + 1, 0, l.wide / 2 * 1.5, .01, 1.1, col, { ink: down > .5 ? CREAM : rgb('#0d2d42'), art: l.uv, on: 1, shade: 0 });
  sparks.forEach((p, i) => { const q = clamp((e - i) / 6); if (q <= 0) return; const s = soft(q); flatWord(p.x * s, mix(2.4, p.y, q) + arc(q) * (6 + rnd(i) * 5), p.z * s, i % 2 ? 'off' : 'on', i % 2 ? pair('#1b4a66 #0b2536') : MINT, { ry: p.ry + (1 - q) * 6, rx: (1 - q) * 4, ink: i % 2 ? CREAM : INK }); });
}

/* ---------- 7: its name is the switch ---------- */
function calling(t) {
  const PAGE = pair('#ffffff #c9a987'), LINE = pair('#ffd9b0 #b9804e'), S = 1.3, left = -8.6, called = land(part(t, .56, .72)), hear = ease(t, .7, .76), ask = part(t, .76, .84), away = part(t, .84, 1.02), done = ease(t, .98, 1.08);
  b(0, .2, 0, 10, .2, 5.4, PAGE);
  [['See you at six.', -3.4], ['Bring the big speaker.', -.9], ['remove the last sentence', 1.6]].forEach(([text, z], i) => {
    const q = part(t, [-.3, -.06, .2][i], [-.08, .16, .42][i]), wide = letter(text).wide / 2 * S, gone = i === 1 ? away : 0, order = i === 2; if (q <= 0 || gone >= 1 || order && done >= 1) return;
    const s = S * (order ? 1 - done : 1); flatWord(left + wide + gone * gone * 34, .4 + .35 * S + (1 - land(q)) * 20 + (order ? arc(ask) * 2.4 : 0) + arc(gone * .8) * 8, z, text, order ? tint(LINE, CORAL, hear) : LINE, { s, ink: order && hear > .5 ? CREAM : INK, rx: gone * 5, rz: -gone * 4 });
  });
  const more = part(t, 1.0, 1.1); if (more > 0) flatWord(left + letter('Don’t be late.').wide / 2 * S, .4 + .35 * S + (1 - land(more)) * 20, -.9, 'Don’t be late.', LINE, { s: S, ink: INK }); // and back to typing
  if (called > 0) tallWord(5.4, 1.95 + (1 - called) * 24 + arc(part(t, .76, .86)) * .8, -4, 'Bagley', TEAL, { s: 1.95 + .1 * beat_(7) * hear * (1 - done), thick: .5, ry: -.08 });
}

/* ---------- 8: midnight, and it worked ---------- */
function midnight(t) {
  const S = 1.25, [cols, rows] = phone ? [22, 26] : [28, 24], up = ease(t, -.2, .3), GOLD = ['#3f50bd #1d2872', '#ff8157 #a5352a', '#ffd25e #c4872a'].map(pair), F = ROOM[8].floor, rise = ease(t, -.1, .75), R = 5;
  for (let j = 0; j <= R * 2; j++) { const y = j - R, half = Math.sqrt(Math.max(0, (R + .3) ** 2 - y * y)); b(0, y * 1.05 + mix(-7, 7.6, rise), -6.4, half * 1.05, .53, .5, pair('#ffd86b #f0b53c'), { shade: 0 }); } // the moon, in rows
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = (c - cols / 2 + .5) * S, z = (r - rows / 2 + .5) * S + 1; if (Math.abs(x) < 7.4 && z > -3 && z < 8.6) continue; const k = rim(x, z, cols * S / 2, rows * S / 2, c * 57 + r); if (!k) continue;
    const d = Math.hypot(x, z), v = heard(.5 + .5 * Math.sin(Math.atan2(z, x) * 1.5), d * 1.1) * up, h = (.15 + v * (z < 0 ? 4.4 : 1.7) + rnd(c * 71 + r) * .3) * k * (z > 0 && Math.abs(x) < 10 ? .35 : 1), e = clamp(v * 1.5) * 2, i = Math.min(1, Math.floor(e)); b(x, h / 2, z, S / 2 - .04, h / 2, S / 2 - .04, tint([F, F], tint(GOLD[i], GOLD[i + 1], e - i), k), { shade: 0 }); }
  const s = 1.75; [['It', -4.35, 2], ['works', .95, 2], ['very', -2.75, 1], ['well.', 2.65, 1], ['Thank', -2.2, 0], ['you.', 3.4, 0]].forEach(([w, x, row], i) => { const q = part(t, -.06 + i * .04, .2 + i * .04); if (q > 0) tallWord(x * soft(q), mix(-1, 1.32 + row * 2.66, soft(q)) + arc(q) * 4, mix(5, 0, soft(q)), w, row ? BRICK : CORAL, { s, thick: .55, ink: row ? INK : CREAM, ry: (1 - soft(q)) * 5 }); });
  // the one word I couldn't say
  const up2 = part(t, .56, .68), hush = land(part(t, .7, .82)); if (up2 > 0) tallWord(0, 1.2 * land(up2) + (1 - land(up2)) * 22, 6.9, 'Bagley', TEAL, { s: 1.5, thick: .4 }); if (hush > 0) b(0, 1.25 + (1 - hush) * 22, 6.95, 3.7, 1.25, .62, pair('#0d0a14 #050308'), { shade: 0 });
}

/* ---------- 9: a real mouse ---------- */
const ARROW = ['X', 'XX', 'XoX', 'XooX', 'XoooX', 'XooooX', 'XoooooX', 'XooooooX', 'XoooooooX', 'XoooooXXXX', 'XooXooX', 'XoX XooX', 'XX  XooX', 'X    XooX', '     XooX', '      XX'], passes = [];
function stillNothing(t) {
  const push_ = calm ? .5 : Math.max(0, Math.sin(time * 5.2)) ** .6, y = mix(5, 2.05, push_), near = push_ > .75, col = tint(pair('#ffffff #b19ce0'), pair('#ffe08a #c79220'), near ? 1 : .55), l = letter('See changes'), S = .62;
  b(-2, .75, 1.6, 6.2, .75, 1.7, col); b(-3.1, 1.51, 1.6, l.wide / 2 * 1.45, .01, 1.09, col, { ink: INK, art: l.uv, on: 1, shade: 0 });
  ARROW.forEach((row, r) => [...row].forEach((c, k) => { if (c !== ' ') b(2.1 + k * S, y + .5, 1.7 + r * S, S / 2, c === 'X' ? .4 : .34, S / 2, c === 'X' ? pair('#1c0f3d #0b0520') : pair('#ffffff #c9b9f0')); }));
  passes.forEach((p, i) => { const q = part(t, .5 + i * .015, .66 + i * .015); if (q > 0) flatWord(p.x, p.y + (1 - land(q)) * 22, p.z, 'pass', i % 3 ? pair('#8ff0c4 #2f9a72') : pair('#58cf9d #1f7a57'), { ry: p.ry, ink: INK }); });
}

/* ---------- 10: a voice ---------- */
function speak(t) {
  const N = 28, flat = 1 - ease(t, .6, .66), whine = ease(t, .76, .82), chop = ease(t, .6, .66) * (1 - whine), gone = part(t, .95, 1.12), COLD = pair('#8d7ba6 #43365a'), CUT = pair('#ff8157 #8f2f18'), HIGH = pair('#ff5f9e #8a1d4e');
  for (let i = 0; i < N; i++) {
    const x = (i - (N - 1) / 2) * .86, g = Math.floor(i / 4), v = calm ? .5 : .5 + .5 * Math.sin(time * 9 + i * .5), talk_ = heard(rnd(g), Math.abs(i - N / 2) * .4), fall = clamp((gone - rnd(i) * .4) / .6), come = ease(t, -.4 + i * .008, -.15 + i * .008); if (come <= 0) continue;
    const y = 6 + chop * (rnd(g + 3) - .5) * 5 + whine * Math.sin(i * .62 + (calm ? 0 : time * 13)) * 2.1, h = flat * 1.1 + chop * (1 + talk_ * 1.6) + whine * (.55 + v * .5), dead = 1 - fall; if (fall >= 1) { b(x + (rnd(i) - .5) * 2, .14, (rnd(i + 5) - .5) * 5, .33, .14, .5, grey(COLD, .45), { ry: rnd(i) * 3 }); continue; }
    b(x + chop * (g - 3) * .45, mix(y, .3, fall * fall) * come, chop * (rnd(g) - .5) * 2.6, .33, Math.max(.15, h * dead), .8, tint(tint(COLD, CUT, chop), HIGH, whine), { ry: chop * (rnd(g + 8) - .5) * .7, rz: fall * 3 * (rnd(i) - .5) });
  }
  const say = t < .62 ? 'flat' : t < .78 ? 'chopped' : 'whining'; if (t > -.05 && gone < .5) tallWord(0, 1.1 - gone * 6, 4.6, say, pair('#efe6f5 #6f5c8a'), { s: 1.35, ink: INK, rz: whine * (calm ? 0 : Math.sin(time * 13) * .05) });
}

/* ---------- 11: a few people ---------- */
const HOMES = [[0, .4, 1.5, '#ff7650 #a8341a'], [-6.4, -3.2, 1, '#8a63e0 #42247f'], [6.2, -3.6, 1.05, '#2fa39d #0c5458'], [-5.8, 4.2, .95, '#ffb03b #a8650e'], [6.3, 3.6, 1.1, '#e65a8c #8a1d4e']];
function village(t) {
  HOMES.forEach(([x, z, s, c], i) => {
    const come = land(part(t, i ? .5 + i * .06 : -.35, i ? .68 + i * .06 : -.1)), y = (1 - come) * 24, col = pair(c), lit = i ? ease(t, .72 + i * .06, .77 + i * .06) : ease(t, -.05, .05); if (i) for (let j = 1; j < 9; j++) { const on = ease(t, .46 + i * .06 + j * .01, .52 + i * .06 + j * .01); if (on) b(x * j / 9, .1 * on, z * j / 9 + .8, .32, .12 * on, .32, pair('#fff3e2 #9cc7a4')); } if (come <= 0) return;
    b(x, 1.5 * s + y, z, 1.9 * s, 1.5 * s, 1.6 * s, BRICK); b(x, 3 * s + y, z, 1.45 * s, 1.45 * s, 1.56 * s, col, { rz: Math.PI / 4 }); b(x + 1.1 * s, 5 * s + y, z - .5 * s, .3 * s, .9 * s, .3 * s, grey(col, .3));
    for (const dx of [-.85, .85]) b(x + dx * s, 1.7 * s + y, z + 1.62 * s, .45 * s, .5 * s, .04, tint(pair('#7a5a48 #7a5a48'), pair('#ffd25e #ffd25e'), lit), { shade: 0 }); // the lights come on
    for (let j = 0; j < 3; j++) { const v = bins[(i * 3 + j * 2) % 12] * lit; if (v > .05) b(x + (1.1 + (j - 1) * .42) * s, 6 * s + v * 1.1 + y, z - .5 * s, .15 * s, v * 1.1, .15 * s, TEAL, { shade: 0 }); } // and somebody talks
  });
}

const AFTER = { 2: .2, 10: .7 }; // the moment each scene shows in the last view, if it isn't its end
const SCENES = [chairs, crate, firstTry, table, nine, twelve, repeating, calling, midnight, stillNothing, speak, village];

/* ---------- the camera ---------- */
let stops = [];
const near = [ // yaw, pitch, middle height, half sizes
  [-12, 26, 5.2, 0, [10, 5.2, 4]], [22, 34, 3.4, 1.2, [9.2, 3.6, 5]], [-20, 26, 5.2, 1, [10, 5.4, 3]], [14, 46, .6, 0, [9.6, .8, 5.6]], [-24, 46, 1.4, 0, [6.8, 1.4, 6.8]], [0, 58, 1.6, 0, [8.6, 1.8, 9.8]],
  [-18, 46, 1.4, 0, [10.8, 1.4, 7.6]], [16, 40, 1.8, -.2, [10.2, 2, 5.6]], [-14, 24, 6.8, 1.9, [8.6, 8.4, 5.4]], [-20, 46, 2, 1.8, [9, 2, 7.4]], [18, 26, 4.8, 1, [12.6, 4.8, 3]], [20, 34, 2.8, 0, [9, 3.2, 6]]];
function camera(t) {
  let i = 0; while (i < stops.length - 1 && t >= stops[i + 1].from) i++; const a = stops[i], c = stops[i + 1]; if (!c || t <= a.to) return { ...a };
  const q = ease(t, a.to, c.from), move = c.at.map((v, k) => v - a.at[k]), [dx, dy] = project(move, mix(a.yaw, c.yaw, .5), mix(a.pitch, c.pitch, .5)), near_ = Math.hypot(...move) > 1 && c.scale > .5 * a.scale, far = near_ ? Math.sin(q * Math.PI) : 0, both = Math.min(.6, Math.min(W * .74 / Math.max(1, Math.abs(dx)), H * .66 / Math.max(1, Math.abs(dy))) / Math.sqrt(a.scale * c.scale)); // halfway, both tiles are in view
  return { yaw: mix(a.yaw, c.yaw, q), pitch: mix(a.pitch, c.pitch, q), at: a.at.map((v, k) => v + move[k] * (near_ ? q : ease(q, 0, .6))), scale: Math.exp(mix(Math.log(a.scale), Math.log(c.scale), q)) * both ** far, sx: mix(mix(a.sx, c.sx, q), W * .5, far), sy: mix(mix(a.sy, c.sy, q), H * .55, far) };
}
const caps = all('.cap').map(e => { const [k, a, z] = e.dataset.at.split(' ').map(Number); return { e, k, from: k * LONG + a, to: k * LONG + z }; });
let beat = 1, storyTop = 0;
function measure() {
  const w = document.documentElement.clientWidth, h = stage.clientHeight; storyTop = $('hero').getBoundingClientRect().top + scrollY; if (w === W && h === H && stops.length) return;
  W = w; H = h; phone = matchMedia(TALL).matches; const d = Math.min(2, devicePixelRatio || 1); stage.width = Math.round(W * d); stage.height = Math.round(H * d);
  beat = H * (phone ? .96 : 1.04); document.documentElement.style.setProperty('--beat', beat + 'px'); document.documentElement.style.setProperty('--beats', BEATS); storyTop = $('hero').getBoundingClientRect().top + scrollY;
  const svh = document.querySelector('.pin').offsetHeight, m = W * .045, foot = k => Math.max(...caps.filter(c => c.k === k && !c.e.classList.contains('foot')).map(c => c.e.offsetTop + c.e.offsetHeight)), low = document.querySelector('.foot').offsetHeight;
  const make = () => {
    stops = near.flatMap(([yaw, pitch, y, z, half], k) => { const [x0, z0] = at(k), size = k === 3 && phone ? [6.6, .8, 7.8] : half, s = look(k * LONG - .02 - (k ? 0 : 1), k * LONG + (k ? STAY : .8), yaw, pitch, [x0, y, z0 + z], size, k === 0 || phone ? [m, foot(k) + (phone ? 12 : 4), W - m, svh - (phone ? 50 : 16)] : [W * .43, H * .12, W - m * .5, svh - H * .05]);
      if (k !== 2) return s; s.to = k * LONG + .46; return [s, look(k * LONG + .74, k * LONG + STAY, -26, 42, [x0, 1.2, z0 + 1.6], [10, 1.3, 5], phone ? [m, foot(k) + 12, W - m, svh - 50] : [W * .43, H * .12, W - m * .5, svh - H * .05])]; });
    const end = LONG * 12, room = svh - low - (phone ? 26 : 34), free = !phone && room - foot(12) < svh * .42 ? [W * .5, 56, W - m, svh - 14] : [m, foot(12) + 10, W - m, room]; stops.push(look(end - .05, end + .72, -14, 52, [0, 0, 0], [L * 1.45, L * .03, L * 1.62], free), look(end + 1.35, 99, 0, 90, [0, 0, 0], [L * 1.9, L * .03, L * 2.24], free));
  };
  // Tiles are as big as the widest view needs, so at every stop you only see the one you are on.
  L = 110; make(); let need = 60; stops.slice(0, 13).forEach((s, i) => { const k = i < 3 ? i : i - 1; for (const x of [0, W]) for (const y of [0, H]) { const X = (x - s.sx) / s.scale, Z = ((y - s.sy) / s.scale - s.at[1] * Math.cos(s.pitch)) / Math.sin(s.pitch), c = Math.cos(s.yaw), n = Math.sin(s.yaw), p = [X * c + Z * n, -X * n + Z * c + s.at[2] - at(k)[1]]; for (const [a, e] of TILE[k].sides) need = Math.max(need, Math.abs(p[0] * a + p[1] * e) / (Math.sqrt(3) / 4 * GAP)); } }); L = need * 1.04; make();
}
// Which chapter's tile is under a point of the screen? -1 between two tiles.
function under(x, y) {
  const X = (x - view.sx) / view.scale, Z = ((y - view.sy) / view.scale - view.at[1] * Math.cos(view.pitch)) / Math.sin(view.pitch), c = Math.cos(view.yaw), n = Math.sin(view.yaw), wx = view.at[0] + X * c + Z * n, wz = view.at[2] - X * n + Z * c;
  return TILE.findIndex((t, k) => { const [x0, z0] = at(k); return t.sides.every(([a, e]) => Math.abs((wx - x0) * a + (wz - z0) * e) < L * Math.sqrt(3) / 4 * GAP); });
}

/* ---------- the clock: when each chapter really happened, 27 December 2026 ---------- */
const HOURS = [, [19, 44, 19, 48], [20, 6, 20, 7], [20, 11, 20, 24], [20, 45, 21, 25], [21, 43, 22, 2], [22, 49, 22, 57], [23, 43, 23, 47], [24, 0, 24, 2], [24, 17, 24, 41], [25, 12, 26, 8]].map(h => [h[0] * 60 + h[1], h[2] * 60 + h[3]]);
function clock() {
  const k = Math.floor(T / LONG), here = T - k * LONG; let s = ''; if (k === 11 && here < STAY + .1) s = 'The next day'; else if (k > 0 && k < 11) { const [a, z] = HOURS[k], next = HOURS[k + 1]?.[0] ?? z, m = Math.floor(here < STAY ? mix(a, z, part(here, .1, STAY - .15)) : mix(z, next, part(here, STAY, LONG))), h = Math.floor(m / 60) % 24; s = (h % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); }
  const e = $('clock'), on = under(W * .08, H - 34), ink = on < 0 ? LIGHT : ROOM[on].ink; if (s && e.textContent !== s) e.textContent = s; set(e, 'on', !!s); if (e.dataset.ink !== ink) { e.dataset.ink = ink; e.style.color = ink; }
}

/* ---------- each frame ---------- */
const brand = new Mark($('brand'), 32), LIGHT = '#f1fbf8'; let smooth = -1, light = true; caps.forEach(c => { c.e.style.color = c.k > 11 ? LIGHT : ROOM[c.k].ink; });
function draw(dt) {
  smooth = smooth < 0 || calm ? scrollY : smooth + (scrollY - smooth) * (1 - Math.exp(-dt / .09)); if (Math.abs(scrollY - smooth) < .3) smooth = scrollY; T = clamp((smooth - storyTop) / beat, 0, BEATS); if (T > .05) opening = 9;
  for (const c of caps) set(c.e, 'on', T >= c.from && T < c.to); view = camera(T); const gone = Math.min(0, document.querySelector('.pin').getBoundingClientRect().top); view.sy += gone; set($('top'), 'away', gone < -8); /* the last picture leaves with its text */ if (!calm && !phone && T < LONG * 12) { view.yaw += pointer.x * 3 * RAD; view.pitch += pointer.y * 1.6 * RAD; }
  const e = T - LONG * 12; count = 0; TILE.forEach((t, k) => {
    const flip = part(e, .74 + k * .035, 1.02 + k * .035), v = e > 1 ? voiceOf(t) * .1 : 0, breathe = calm || e < 1.1 ? 0 : .05 * (1 - Math.cos(time * 1.7)) * t.dist * part(e, 1.1, 1.4), out = (v + breathe) * L, c = blend(ROOM[k].floor, TONE[t.tone], soft(flip)), [x, z] = at(k);
    slab(x + t.out[0] * out, -L * .035 + arc(flip) * L * .16, z + t.out[1] * out, t, L, L * .035, [c, blend(c, sky, .55)], { shade: 0 });
    // from far away, a scene is drawn bigger
    const here = T - k * LONG; SC = clamp(.42 * stops[k < 3 ? k : k + 1].scale / view.scale, 1, L * (k === 8 ? .025 : .034)) * (1 - ease(e, .7 + k * .035, .86 + k * .035)); if (SC > .01 && (e > -.6 || here > -.62 && here < STAY + .5)) { [OX, OZ] = at(k); SCENES[k](e > -.6 && k < 11 ? AFTER[k] ?? 1.3 : here); }
  });
  paint(); clock(); const inks = [under(W * .06, 36), under(W * .94, 36)].map(k => k < 0 || e > .7 ? LIGHT : ROOM[k].ink); inks.forEach((ink, i) => { const h = $('top').children[i]; if (h.dataset.ink !== ink) { h.dataset.ink = ink; h.style.color = ink; } }); light = parseInt(inks[0].slice(1, 3), 16) > 128;
}
let last = 0;
function frame(ms) { requestAnimationFrame(frame); const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; time += calm ? 0 : dt; opening += dt; follow(); if (!calm || mic) listen(dt); draw(dt); brand.step(dt, { state: 'rest', theme: light ? 'dark' : 'light', still: calm }); }
for (let i = 0; i < 90; i++) { time += .05; listen(.05); }
if (gl) Promise.all(['650 40px Onest', '400 40px Hedvig'].map(f => document.fonts.load(f))).finally(() => {
  NAMES.forEach(n => letter(n)); makeWall(); sparks = pile(Array.from({ length: 54 }, (_, i) => letter(i % 2 ? 'off' : 'on').wide), [11.6, 8.4], 7, .74); passes.push(...pile(Array(22).fill(letter('pass').wide), [8.5, 2.6], 21).map(p => ({ ...p, z: p.z - 4.6 })));
  ready(); measure(); new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure); requestAnimationFrame(frame);
});
