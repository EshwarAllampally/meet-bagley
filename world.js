// The small 3D engine both pages use: a voice, lettering, boxes, and one way of drawing them. No library.
// index.html adds page.js, blog.html adds blog.js, and invite.html adds invite.js.
const $ = id => document.getElementById(id), all = (q, e = document) => [...e.querySelectorAll(q)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, RAD = Math.PI / 180;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, soft = t => t * t * (3 - 2 * t), part = (v, a, b) => clamp((v - a) / (b - a)), ease = (v, a, b) => soft(part(v, a, b));
const land = t => t < .72 ? (t / .72) ** 2 : 1 - .09 * Math.sin((t - .72) / .28 * Math.PI); // falls, and bounces once
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t)), pair = s => s.split(' ').map(rgb);
const rnd = k => { const x = Math.sin(k * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const TALL = '(max-width: 760px), (max-aspect-ratio: 1/1)'; // phones, and tablets held upright
let W = 1, H = 1, phone = false, time = 0;

/* ---------- a voice: made up, or the visitor's ---------- */
const bins = new Float32Array(12), goal = new Float32Array(12), past = Array.from({ length: 64 }, () => new Float32Array(12)); let mic = null, loud = 0, sylable = 0, pushAt = 0, slip = 0;
function listen(dt) {
  if (mic) {
    mic.ear.getFloatTimeDomainData(mic.wave); mic.ear.getFloatFrequencyData(mic.spectrum); let sum = 0; for (const x of mic.wave) sum += x * x;
    const v = clamp(Math.sqrt(sum / mic.wave.length) * 9), edge = i => 110 * (4800 / 110) ** (i / 12) / (mic.rate / 1024);
    for (let i = 0; i < 12; i++) { let m = -120; for (let b = Math.max(1, Math.floor(edge(i))); b <= edge(i + 1) + 1; b++) m = Math.max(m, mic.spectrum[b]); goal[i] = clamp((m + 80 + i * 1.6) / 46) * clamp(v * 2.4); }
  } else if ((sylable -= dt) < 0) { // syllables with two strong bands, in phrases with a breath between them
    sylable = .1 + Math.random() * .13; const talking = time % 4.6 < 3.9 && Math.random() > .1, a = 1 + Math.random() * 3, b = 5 + Math.random() * 4.5, v = .55 + Math.random() * .45;
    for (let i = 0; i < 12; i++) goal[i] = talking ? v * Math.max(Math.exp(-((i - a) ** 2) / 1.7), .85 * Math.exp(-((i - b) ** 2) / 2.2)) : 0;
  }
  loud = 0; for (let i = 0; i < 12; i++) { bins[i] += (goal[i] - bins[i]) * (1 - Math.exp(-dt / (goal[i] > bins[i] ? .05 : .17))); loud = Math.max(loud, bins[i]); }
  pushAt += dt; while (pushAt > .062) { pushAt -= .062; const old = past.pop(); old.set(bins); past.unshift(old); } slip = pushAt / .062;
}
// How loud it was in one band (0 to 1, low to high) and at one moment (steps ago).
function heard(x, ago) {
  const at = clamp(x) * 11, i = Math.min(10, Math.floor(at)), f = soft(at - i), r = Math.max(0, ago - 1 + slip), n = Math.min(62, Math.floor(r)), g = r - n, a = past[n], b = past[n + 1];
  return mix(mix(a[i], a[i + 1], f), mix(b[i], b[i + 1], f), g);
}

/* ---------- lettering: every word is drawn once, into one picture ---------- */
const SHEET = 2048, SHEET_H = 3072, art = document.createElement('canvas').getContext('2d'), cells = {}; art.canvas.width = SHEET; art.canvas.height = SHEET_H; let penX = 0, penY = 0, penH = 0;
const spot = (w, h) => { if (penX + w > SHEET) { penX = 0; penY += penH + 4; penH = 0; } const r = [penX, penY]; penX += w + 4; penH = Math.max(penH, h); return r; };
const uv = (x, y, w, h) => [x / SHEET, y / SHEET_H, (x + w) / SHEET, (y + h) / SHEET_H];
// A word on a brick. Its cell has the brick's shape: wide is how many units it needs for a brick 1.5 deep.
function letter(text, { size = 78, weight = 650, pad = 34, tall = 114, face = 'Onest' } = {}) {
  const id = text + size + face; if (cells[id]) return cells[id]; art.font = `${weight} ${size}px ${face}, sans-serif`; art.textBaseline = 'alphabetic'; art.fillStyle = '#fff';
  const w = Math.ceil(art.measureText(text).width) + pad * 2, [x, y] = spot(w, tall); art.fillText(text, x + pad, y + tall / 2 + size * .33); return cells[id] = { uv: uv(x, y, w, tall), wide: w / tall * 1.5, ratio: w / tall };
}

/* ---------- boxes ---------- */
const SIZE = 25, MAX = 5200, data = new Float32Array(MAX * SIZE); let count = 0; const NONE = [0, 0, 0, 0], BLACK = [0, 0, 0];
// Middle, half sizes, turns (x, y, z), a bright and a dark colour, lettering, which face it is on (1 top, 2 front), whether it casts a shadow, and how far it leans over (for the tiles of the logo).
function box(x, y, z, a, b, c, col, { rx = 0, ry = 0, rz = 0, ink = BLACK, art = NONE, on = 0, shade = 1, skew = 0 } = {}) {
  if (count >= MAX) return; const o = count++ * SIZE; data[o] = x; data[o + 1] = y; data[o + 2] = z; data[o + 3] = a; data[o + 4] = b; data[o + 5] = c; data[o + 6] = rx; data[o + 7] = ry; data[o + 8] = rz;
  data.set(col[0], o + 9); data.set(col[1], o + 12); data.set(ink, o + 15); data.set(art, o + 18); data[o + 22] = on; data[o + 23] = shade; data[o + 24] = skew;
}

const tint = (a, b, t) => [blend(a[0], b[0], t), blend(a[1], b[1], t)];
// How much of a field is left this far out: 1 in the middle, 0 at a ragged rim.
const rim = (x, z, a, b, k) => clamp((1 - Math.hypot(x / a, z / b)) * 3.2 + (rnd(k) - .5) * .5);
const pointer = { x: 0, y: 0 };

/* ---------- the camera ---------- */
const project = (p, yaw, pitch) => { const c = Math.cos(yaw), s = Math.sin(yaw), z = p[0] * s + p[2] * c; return [p[0] * c - p[2] * s, p[1] * Math.cos(pitch) - z * Math.sin(pitch)]; };
function look(from, to, yaw, pitch, [x, y, z], [a, b, c], [l, t, r, u]) {
  yaw *= RAD; pitch *= RAD; const P = []; for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) P.push(project([i * a, j * b, k * c], yaw, pitch)); const w = Math.max(...P.map(p => p[0])), h = Math.max(...P.map(p => p[1]));
  return { from, to, yaw, pitch, at: [x, y, z], scale: Math.min((r - l) / 2 / w, (u - t) / 2 / h), sx: (l + r) / 2, sy: (t + u) / 2 };
}

/* ---------- drawing ---------- */
const stage = $('stage'), gl = location.search !== '?text' && stage.getContext('webgl2', { antialias: true, alpha: false, stencil: true }); let prog, U = {}, vbo;
if (!gl) document.documentElement.className = 'plain';
function ready() {
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, '#version 300 es\nprecision highp float;' + src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; }; prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, `layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 mid;layout(location=3)in vec3 half_;layout(location=4)in vec3 rot;layout(location=5)in vec3 lit;layout(location=6)in vec3 dim;layout(location=7)in vec3 ink;layout(location=8)in vec4 art;layout(location=9)in vec3 opt;
    uniform vec4 cam;uniform vec4 pos;uniform vec2 size;uniform vec2 eye;uniform float shadow;out vec3 col;out vec3 ic;out vec2 uv;out float on;
    vec3 turn(vec3 v){float c=cos(rot.z),s=sin(rot.z);v.xy=vec2(v.x*c-v.y*s,v.x*s+v.y*c);c=cos(rot.x);s=sin(rot.x);v.yz=vec2(v.y*c-v.z*s,v.y*s+v.z*c);c=cos(rot.y);s=sin(rot.y);v.xz=vec2(v.x*c+v.z*s,-v.x*s+v.z*c);return v;}
    void main(){vec3 b=p*half_;b.x+=b.z*opt.z;vec3 w=mid+turn(b),m=turn(n);if(shadow>.5){float y=max(w.y,0.);w=vec3(w.x+y*.62,.02,w.z-y*.3);if(opt.y<.5)w=vec3(1e6);}
    vec3 r=w-pos.xyz;float x=r.x*cam.x-r.z*cam.y,z=r.x*cam.y+r.z*cam.x,y=r.y*cam.z-z*cam.w,d=r.y*cam.w+z*cam.z;vec2 s=eye+vec2(x,-y)*pos.w;
    gl_Position=vec4(s.x/size.x*2.-1.,1.-s.y/size.y*2.,-d/3000.,1);float k=clamp(m.y,0.,1.)+clamp(m.z,0.,1.)*.62;col=mix(dim,lit,min(k,1.));ic=ink;
    on=(opt.x>1.5?step(.5,n.z):opt.x>.5?step(.5,n.y):0.);vec2 q=opt.x>1.5?vec2(p.x,-p.y):p.xz;uv=mix(art.xy,art.zw,q*.5+.5);}`));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'in vec3 col;in vec3 ic;in vec2 uv;in float on;uniform sampler2D tex;uniform float shadow;out vec4 o;void main(){o=shadow>.5?vec4(.02,.05,.1,.2):vec4(mix(col,ic,on>.5?texture(tex,uv).a:0.),1);}'));
  gl.linkProgram(prog); gl.useProgram(prog); for (const n of ['cam', 'pos', 'size', 'eye', 'shadow']) U[n] = gl.getUniformLocation(prog, n);
  const cube = []; for (const [n, a, b] of [[[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, 1]]]) for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) cube.push(...n.map((x, i) => x + a[i] * u + b[i] * v), ...n);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cube), gl.STATIC_DRAW); [0, 1].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); });
  vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); [[2, 3, 0], [3, 3, 3], [4, 3, 6], [5, 3, 9], [6, 3, 12], [7, 3, 15], [8, 4, 18], [9, 3, 22]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, SIZE * 4, o * 4); gl.vertexAttribDivisor(i, 1); });
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art.canvas); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const sharp = gl.getExtension('EXT_texture_filter_anisotropic'); if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
}
let view = null, sky = [0, 0, 0];
function paint() {
  gl.viewport(0, 0, stage.width, stage.height); gl.clearColor(...sky, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * SIZE);
  gl.uniform4f(U.cam, Math.cos(view.yaw), Math.sin(view.yaw), Math.cos(view.pitch), Math.sin(view.pitch)); gl.uniform4f(U.pos, ...view.at, view.scale); gl.uniform2f(U.size, W, H); gl.uniform2f(U.eye, view.sx, view.sy);
  gl.uniform1f(U.shadow, 0); gl.disable(gl.BLEND); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, count);
  gl.uniform1f(U.shadow, 1); gl.enable(gl.BLEND); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.depthMask(false); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, count); gl.depthMask(true); gl.disable(gl.STENCIL_TEST);
}

/* ---------- used by both pages ---------- */
const set = (e, c, on) => { if (e.classList.contains(c) !== on) e.classList.toggle(c, on); };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { pointer.tx = e.clientX / W * 2 - 1; pointer.ty = e.clientY / H * 2 - 1; } }, { passive: true });

const follow = () => { for (const k of ['x', 'y']) pointer[k] += ((pointer['t' + k] || 0) - pointer[k]) * .05; };
/* ---------- the microphone, only if asked ---------- */
if (!navigator.mediaDevices && $('micline')) $('micline').hidden = true; // browsers only allow the microphone on a secure address
if ($('mic')) $('mic').onclick = async () => {
  if (mic) { mic.stream.getTracks().forEach(t => t.stop()); mic.ctx.close(); mic = null; $('mic').textContent = 'Try it with your voice'; $('micnote').textContent = 'The microphone is off again.'; return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), ctx = new AudioContext(), ear = ctx.createAnalyser(); ear.fftSize = 1024; ear.smoothingTimeConstant = .5; ctx.createMediaStreamSource(stream).connect(ear);
    mic = { stream, ctx, ear, rate: ctx.sampleRate, wave: new Float32Array(1024), spectrum: new Float32Array(512) }; $('mic').textContent = 'Turn the microphone off'; $('micnote').textContent = 'That’s you.';
  } catch { $('micnote').textContent = 'No microphone, or your browser said no.'; }
};
