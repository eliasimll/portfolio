import * as THREE from '../../shared/vendor/three.min.js';
import { SVGLoader } from '../../shared/vendor/svg-loader.min.js';
import * as CANNON from '../../shared/vendor/cannon.min.js';

const { PROJECTS, PROFILE, LOGOS, STACK, STACK_LIST, PROJECT_LOGOS, logoSvg, Lenis } = window;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)); const mix = (a, b, t) => a + (b - a) * t;
const outExpo = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t)); const inOut = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const small = innerWidth < 820; const INK = '#1c1526';

/* ---------- content ---------- */
const SET = { hero: '#cfd3e4', crochet: '#ecbcc4', soon1: '#d9d5c9', soon2: '#2c3136', soon3: '#e9bd3a', tools: '#b8cbbf', tongues: '#1c5558', blank: '#cfd3e4' };
const INKS = { crochet: '#4b1230', soon1: '#1c1b18', soon2: '#eef0ee', soon3: '#231c04' };
$('#work').outerHTML = PROJECTS.map((p, i) => `
  <section class="print" id="${i ? p.id : 'work'}" data-set="${p.id}" style="--ink:${INKS[p.id]};--paper:${SET[p.id]}">
    <div class="stick"><div class="col"><h2 data-ink>${p.name}</h2><p class="txt">${p.text}</p>
      ${p.soon ? '' : `<p class="facts" role="img" aria-label="Built with ${PROJECT_LOGOS[p.id].map((k) => LOGOS[k].name).join(', ')}">${PROJECT_LOGOS[p.id].map((k) => logoSvg(k)).join('')}</p>`}
      <div class="row"><a class="pill" href="${p.url}"${p.soon ? '' : ' target="_blank" rel="noopener"'}>${p.soon ? 'Tell me when it’s ready' : 'Visit the site'}</a>
      <label class="feed"><span>Wind the print</span><input type="range" min="0" max="1000" value="0" aria-label="Scroll through the ${p.name} home page"></label></div>
    </div></div><div class="grab" data-feed="${p.id}"></div>
  </section>`).join('');
$('#stack').innerHTML = Object.entries(STACK).map(([g, ids]) => `<div><dt>${g}</dt><dd>${ids.map((k) => (k === 'leetcode' ? '150+ LeetCode problems' : LOGOS[k].name)).join(', ')}</dd></div>`).join('');
$$('[data-mail]').forEach((a) => { a.href = `mailto:${PROFILE.email}`; }); $$('[data-git]').forEach((a) => { a.href = PROFILE.github; });

/* ---------- headings: every letter carries its own weight ---------- */
const heads = $$('[data-ink]').map((el) => {
  const text = el.textContent; const base = +getComputedStyle(el).fontWeight; el.setAttribute('aria-label', text); if (el.tagName === 'P') el.setAttribute('role', 'text');
  el.innerHTML = text.split(' ').map((w) => `<span class="w" aria-hidden="true">${[...w].map((c) => `<span class="c">${c}</span>`).join('')}</span>`).join(' ');
  return { el, base, chars: $$('.c', el).map((c) => ({ c, w: reduce ? base : 1, t: base })), on: false, t0: 0 };
});
const io = new IntersectionObserver((es) => es.forEach((e) => { const h = heads.find((q) => q.el === e.target); h.on = e.isIntersecting; if (e.isIntersecting) { h.t0 = h.t0 || performance.now(); } else if (!reduce) { h.t0 = 0; h.chars.forEach((q) => { q.w = 1; }); } }), { threshold: 0.25 });
heads.forEach((h) => io.observe(h.el));
// freeze the line breaks so letters can gain weight without the text reflowing
function lockLines() { heads.forEach((h) => { h.el.querySelectorAll('br').forEach((b) => b.remove()); h.el.style.whiteSpace = ''; h.chars.forEach((q) => { q.c.style.fontWeight = h.base; }); const ws = $$('.w', h.el); let y = ws[0].offsetTop; const br = []; ws.forEach((w) => { if (w.offsetTop > y + 4) { br.push(w); y = w.offsetTop; } }); br.forEach((w) => w.before(document.createElement('br'))); h.el.style.whiteSpace = 'nowrap'; }); }

/* ---------- studio ---------- */
const canvas = $('#set'); let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch (e) { console.info('3D is unavailable.', e.message); }
const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(26, 1, 1, 90); const GAP = 26, H = small ? 8.1 : 7.95;
const order = ['hero', ...PROJECTS.map((p) => p.id), 'tools', 'tongues', 'blank']; const X = Object.fromEntries(order.map((k, i) => [k, i * GAP])); const G = {};
order.forEach((k) => { const g = new THREE.Group(); g.position.x = X[k]; scene.add(g); G[k] = g; });
if (renderer) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; }
scene.add(new THREE.HemisphereLight(0xffffff, 0xf0edf3, 1.8));
const sun = new THREE.DirectionalLight(0xfffcf7, 2.05); sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.radius = 7; sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.03; sun.shadow.intensity = 0.62; Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -9, near: 1, far: 46 }); scene.add(sun, sun.target);
const shade = (o) => new THREE.ShadowMaterial({ opacity: o, color: 0x180a1c });
// one seamless sweep: floor, curve, wall
const cyc = new THREE.PlaneGeometry(44, 40, 1, 160); { const a = cyc.attributes.position, r = 3.2, z0 = -0.2; for (let i = 0; i < a.count; i++) { const s = 20 - a.getY(i) - 24; if (s > 0) a.setXYZ(i, a.getX(i), 0, z0 + s); else { const t = Math.min(-s / r, Math.PI / 2), up = Math.max(0, -s - r * Math.PI / 2); a.setXYZ(i, a.getX(i), r - r * Math.cos(t) + up, z0 - r * Math.sin(t)); } } cyc.computeVertexNormals(); }
const floor = new THREE.Mesh(cyc, shade(0.2)); floor.material.side = THREE.DoubleSide; floor.receiveShadow = true; scene.add(floor);

const texLoader = new THREE.TextureLoader(); const maxA = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 1;
const prep = (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxA; return t; };
const rollMat = new THREE.MeshStandardMaterial({ color: 0xf4f1f3, roughness: 0.9 }); const rodMat = new THREE.MeshStandardMaterial({ color: 0x2b2533, roughness: 0.35, metalness: 0.4 });

/* a sheet of paper: hangs from a roll, meets the floor, runs forward and curls. Rebuilt each frame from its bend angles. */
class Sheet {
  constructor(group, { w, x, z, map, length, run = 2.1, curl = 2.3, wrap = false }) {
    Object.assign(this, { w, x, z, Lt: length, run, curl, feed: 0, bulge: 0, out: 1, n: 90 }); const n = this.n;
    this.g = new THREE.BufferGeometry(); this.pos = new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3); this.nor = new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3); this.uv = new THREE.BufferAttribute(new Float32Array((n + 1) * 4), 2);
    const idx = []; for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } this.g.setIndex(idx); this.g.setAttribute('position', this.pos); this.g.setAttribute('normal', this.nor); this.g.setAttribute('uv', this.uv); this.g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, 4, 0), 14);
    if (map) { map.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; }
    this.front = new THREE.Mesh(this.g, new THREE.MeshLambertMaterial({ map, shadowSide: THREE.DoubleSide })); const back = new THREE.Mesh(this.g, new THREE.MeshLambertMaterial({ color: 0xfaf7f9, side: THREE.BackSide })); this.front.castShadow = true; back.receiveShadow = true; this.front.receiveShadow = true;
    this.roll = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, w * 1.002, 36), rollMat); this.roll.rotation.z = Math.PI / 2; this.roll.position.set(x, H + 0.02, z - 0.3); this.roll.castShadow = true;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, w + 0.5, 16), rodMat); rod.rotation.z = Math.PI / 2; rod.position.copy(this.roll.position); group.add(this.front, back, this.roll, rod);
    this.full = H - 0.9 + 1.41 + run + curl; this.update();
  }
  get max() { return Math.max(0, this.Lt - this.full + 0.4); }
  update() {
    const { n, w, x, z } = this; const len = Math.max(0.02, this.full * this.out); const ds = len / n, R = 0.9, s0 = H - R, arc = R * Math.PI / 2; let y = H, zz = z; const p = this.pos.array, q = this.nor.array, u = this.uv.array;
    for (let i = 0; i <= n; i++) {
      const s = i * ds; const c = clamp((s - (len - this.curl)) / this.curl); const th = clamp((s - s0) / arc) * Math.PI / 2 + c * c * 4.7; const sn = Math.sin(th), cs = Math.cos(th); if (i) { y -= cs * ds; zz += sn * ds; }
      const b = this.bulge * Math.sin(Math.PI * clamp(s / s0)) ** 2; const v = 1 - (this.feed + s) / this.Lt; const k = i * 6, m = i * 4; p[k] = x - w / 2; p[k + 3] = x + w / 2; p[k + 1] = p[k + 4] = y + 0.012; p[k + 2] = p[k + 5] = zz + b; q[k] = q[k + 3] = 0; q[k + 1] = q[k + 4] = sn; q[k + 2] = q[k + 5] = cs; u[m] = 0; u[m + 2] = 1; u[m + 1] = u[m + 3] = v;
    }
    this.pos.needsUpdate = this.nor.needsUpdate = this.uv.needsUpdate = true; this.roll.rotation.x = -this.feed / 0.3;
  }
}

/* hero: five strips, each a specimen of one letter. They wind until the row reads Elias. */
const strips = []; const ROWS = 9, LINE = 5; const sw = small ? 0.75 : 2.32, sg = small ? 0.075 : 0.3, ch = sw * 1.26; const rowY = small ? 5.35 : 4.95;
function buildHero() {
  [...'Elias'].forEach((c, k) => {
    const cw = 330, cc = Math.round(cw * 1.26); const cv = document.createElement('canvas'); cv.width = cw; cv.height = cc * ROWS; const g = cv.getContext('2d'); g.fillStyle = '#fffdfe'; g.fillRect(0, 0, cv.width, cv.height); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const looks = [[100, ''], [900, 'italic'], [300, '', 1], [1000, ''], [200, 'italic'], [640, ''], [100, 'italic', 1], [1000, 'italic'], [400, '', 1]]; const tint = ['#d9d3e2', '#c9c1d6', '#e2dcea', '#d2cbdd', '#c4bbd3'];
    looks.forEach(([wt, it, up], r) => { const j = r === LINE ? r : (r + k * 2) % ROWS === LINE ? (LINE + 1) % ROWS : (r + k * 2) % ROWS; const [a, b, u] = r === LINE ? looks[LINE] : looks[j]; g.font = `${b} ${a} ${Math.round(cc * 0.98)}px Ysabeau`; g.fillStyle = r === LINE ? INK : tint[(r + k) % 5]; g.fillText(u ? c.toUpperCase() : c, cw / 2, cc * (r + 0.86)); });
    const t = prep(new THREE.CanvasTexture(cv)); const s = new Sheet(G.hero, { w: sw, x: (k - 2) * (sw + sg), z: small ? 0 : [0, 0.5, -0.35, 0.3, -0.1][k], map: t, length: ch * ROWS, wrap: true, run: 0.35 + (k * 37 % 5) * 0.2, curl: 1.6 + (k * 17 % 4) * 0.25 }); s.home = ch * (LINE + 0.5) - (H - rowY); s.k = k; s.spin = 0; s.from = 0; s.t0 = 0; s.out = reduce ? 1 : 0.02; strips.push(s);
  });
}
const kick = (s, now, turns = 1, dur = 1900) => { if (now - s.t0 < s.dur * 0.75) return; s.t0 = now; s.dur = dur; s.from = turns * ROWS * ch; };

/* four long prints, each with its phone version hanging in front */
const prints = {};
PROJECTS.forEach((p, i) => {
  const right = i % 2 === 0; const w = small ? 2.75 : 5.3, pw = small ? 1.05 : 2.15; const td = prep(texLoader.load(`../../shared/shots/${p.id}-d.webp`)), tm = prep(texLoader.load(`../../shared/shots/${p.id}-m.webp`));
  const a = new Sheet(G[p.id], { w, x: small ? (right ? 0.32 : -0.32) : (right ? 0.75 : -0.75), z: -0.4, map: td, length: w * p.d[1] / p.d[0] }); const b = new Sheet(G[p.id], { w: pw, x: small ? (right ? -1.32 : 1.32) : (right ? -2.95 : 2.95), z: small ? 0.8 : 1.35, map: tm, length: pw * p.m[1] / p.m[0], run: 1, curl: 1.8 });
  prints[p.id] = { a, b, k: 0, user: 0, v: 0, input: $(`#${i ? p.id : 'work'} input`) };
});

/* solid logos */
const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -19, 0) }); world.allowSleep = true; world.defaultContactMaterial.friction = 0.35; world.defaultContactMaterial.restitution = 0.22; const things = []; const bx = small ? 1.75 : 4.1;
function buildLogos() {
  const plane = (p, q) => { const b = new CANNON.Body({ mass: 0, shape: new CANNON.Plane() }); b.position.set(...p); b.quaternion.setFromEuler(...q); world.addBody(b); };
  plane([0, 0, 0], [-Math.PI / 2, 0, 0]); plane([-bx, 0, 0], [0, Math.PI / 2, 0]); plane([bx, 0, 0], [0, -Math.PI / 2, 0]); plane([0, 0, -1.05], [0, 0, 0]); plane([0, 0, 1.15], [0, Math.PI, 0]);
  const loader = new SVGLoader(); const S = (small ? 1.12 : 1.95) / 24;
  STACK_LIST.forEach((id, i) => {
    const data = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${LOGOS[id].d}"/></svg>`); const shapes = data.paths.flatMap((p) => p.toShapes()); const g = new THREE.ExtrudeGeometry(shapes, { depth: 5, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.16, bevelSegments: 2, curveSegments: 10 });
    g.scale(S, -S, S); const ix = g.index; const pa = g.attributes.position; if (!ix) for (let k = 0; k < pa.count; k += 3) { ['position', 'normal', 'uv'].forEach((n) => { const at = g.attributes[n], sz = at.itemSize; for (let c = 0; c < sz; c++) { const t = at.array[(k + 1) * sz + c]; at.array[(k + 1) * sz + c] = at.array[(k + 2) * sz + c]; at.array[(k + 2) * sz + c] = t; } }); }
    g.computeVertexNormals(); g.computeBoundingBox(); const s = new THREE.Vector3(), c = new THREE.Vector3(); g.boundingBox.getSize(s); g.boundingBox.getCenter(c); g.translate(-c.x, -c.y, -c.z);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: LOGOS[id].hex, roughness: 0.42, metalness: 0.02 })); m.castShadow = m.receiveShadow = true; G.tools.add(m);
    const b = new CANNON.Body({ mass: 1, shape: new CANNON.Box(new CANNON.Vec3(s.x / 2, s.y / 2, s.z / 2)), sleepSpeedLimit: 0.12, sleepTimeLimit: 0.8, linearDamping: 0.05, angularDamping: 0.12 }); b.angularFactor.set(0.12, 0.12, 1); world.addBody(b); things.push({ m, b, i });
  });
  const hand = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, shape: new CANNON.Sphere(small ? 0.5 : 0.8) }); hand.position.set(0, -40, 0); world.addBody(hand); things.hand = hand; reset();
  if (reduce) { things.forEach(({ b }) => b.wakeUp()); for (let i = 0; i < 420; i++) world.step(1 / 60); things.down = true; }
}
function reset() { things.down = false; things.forEach(({ b, i }) => { const c = small ? 3 : 5; b.position.set(((i % c) - (c - 1) / 2) * (bx * 1.55 / c), 11 + Math.floor(i / c) * 2.3 + (i % 3) * 0.4, (i % 2 ? 0.52 : -0.42)); b.velocity.setZero(); b.angularVelocity.set(0, 0, (i * 11 % 7) - 3); b.quaternion.setFromEuler((i % 3 - 1) * 0.08, (i % 5 - 2) * 0.09, (i * 2.1) % 1.6 - 0.8); b.sleep(); }); }

/* rings of type */
const rings = [];
function buildRings() {
  const R = small ? [1.42, 1.62, 1.3, 1.52] : [2.55, 2.95, 2.3, 2.75], h = small ? 0.84 : 1.5; const f = { la: 'Ysabeau', ar: '"Readex Pro"', tf: '"Noto Sans Tifinagh"' };
  [['Hello', f.la, '#fffdfe', INK], ['Bonjour', f.la, '#e8b0bb', '#4b1230'], ['ⴰⵣⵓⵍ', f.tf, '#f1c64a', '#3a1c05'], ['مرحبا', f.ar, '#fffdfe', '#1c5558']].forEach(([word, font, paper, ink], i) => {
    const r = R[i], L = 2 * Math.PI * r; const W = 4096, Hh = Math.round(W * h / L); const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; const g = cv.getContext('2d'); g.fillStyle = paper; g.fillRect(0, 0, W, Hh); g.fillStyle = ink; g.textBaseline = 'alphabetic'; const wts = font === f.la ? [200, 900, 400, 1000] : font === f.ar ? [250, 700, 400, 700] : [400]; const px = Hh * (font === f.la ? 0.86 : font === f.ar ? 0.68 : 0.62);
    const words = []; let total = 0, n = 0; while (total < W * 0.985 || n % wts.length) { g.font = `${n % 4 === 2 && font === f.la ? 'italic ' : ''}${wts[n % wts.length]} ${px}px ${font}`; const w = g.measureText(word).width + px * 0.3; if (total + w > W * 1.12 && n) break; words.push([g.font, w]); total += w; n++; if (n > 40) break; }
    const k = W / total; let x = 0; words.forEach(([ft, w]) => { g.font = ft; g.save(); g.scale(k, 1); g.fillText(word, (x + px * 0.15), Hh * (font === f.la ? 0.77 : font === f.ar ? 0.68 : 0.72)); g.restore(); x += w; });
    const t = prep(new THREE.CanvasTexture(cv)); const geo = new THREE.CylinderGeometry(r, r, h, 96, 1, true); const o = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.88, shadowSide: THREE.DoubleSide })); const inn = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: paper, roughness: 0.95, side: THREE.BackSide })); inn.material.color.multiplyScalar(0.86);
    const gr = new THREE.Group(); o.castShadow = true; o.receiveShadow = inn.receiveShadow = true; gr.add(o, inn); gr.position.y = h / 2 + (3 - i) * (h + (small ? 0.09 : 0.15)) + 0.02; G.tongues.add(gr); rings.push({ gr, a: i * 1.3, dir: i % 2 ? -1 : 1, i });
  });
}

/* the blank sheet: real ink */
let blank, bctx, btex;
function buildBlank() {
  const w = small ? 3.1 : 5.6, L = H - 0.9 + 1.41 + 2.1 + 2.3; const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * L / w); bctx = cv.getContext('2d'); bctx.fillStyle = '#fffefe'; bctx.fillRect(0, 0, cv.width, cv.height); btex = prep(new THREE.CanvasTexture(cv)); btex.generateMipmaps = false; btex.minFilter = THREE.LinearFilter;
  bctx.strokeStyle = '#b9b2c4'; bctx.lineWidth = 2.5; const m = 46, l = 34; const by = Math.round(cv.height * (H - 1.1) / L); [[m, 150, 1, 1], [cv.width - m, 150, -1, 1], [m, by, 1, -1], [cv.width - m, by, -1, -1]].forEach(([x, y, a, b]) => { bctx.beginPath(); bctx.moveTo(x - a * 6, y); bctx.lineTo(x - a * l, y); bctx.moveTo(x, y - b * 6); bctx.lineTo(x, y - b * l); bctx.stroke(); });
  bctx.strokeStyle = bctx.fillStyle = INK; bctx.lineCap = bctx.lineJoin = 'round'; blank = new Sheet(G.blank, { w, x: 0, z: 0, map: btex, length: L });
}

/* ---------- choreography ---------- */
const VIEW = { hero: [0, 0.135], crochet: [0.21, 0], soon1: [-0.21, 0], soon2: [0.21, 0], soon3: [-0.21, 0], tools: [0.2, 0], tongues: [-0.2, 0], blank: [0.21, 0] }; // where the subject sits, in widths from centre
const VIEWM = { hero: 0.19, crochet: 0.245, soon1: 0.245, soon2: 0.245, soon3: 0.245, tools: -0.05, tongues: 0.0, blank: 0.235 };
let marks = []; const secs = $$('[data-set]'); const topOf = (el) => el.getBoundingClientRect().top + scrollY;
const measure = () => { marks = secs.map((el) => { const t = topOf(el); return { k: el.dataset.set, a: t, b: Math.max(t, t + el.offsetHeight - innerHeight) }; }); };
const col = Object.fromEntries(order.map((k) => [k, new THREE.Color(SET[k])])); const tmpC = new THREE.Color();
function pose(y) {
  let i = marks.length - 1; while (i > 0 && y < marks[i].a) i--; const m = marks[i], n = marks[i + 1]; const hold = clamp((y - m.a) / Math.max(1, m.b - m.a)); const go = n && y > m.b ? inOut(clamp((y - m.b) / Math.max(1, n.a - m.b))) : 0; const q = n || m;
  return { k: m.k, q: q.k, hold, go, x: mix(X[m.k], X[q.k], go), sx: mix(VIEW[m.k][0], VIEW[q.k][0], go), sy: small ? mix(VIEWM[m.k], VIEWM[q.k], go) : mix(VIEW[m.k][1], VIEW[q.k][1], go), back: mix(m.k === 'hero' ? 1 : 0, q.k === 'hero' ? 1 : 0, go) };
}

const ptr = { x: 0, y: 0, nx: 0, ny: 0, sx: 0, sy: 0, moved: 0, wheel: 0, on: false };
addEventListener('pointermove', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.nx = (e.clientX / innerWidth) * 2 - 1; ptr.ny = (e.clientY / innerHeight) * 2 - 1; ptr.moved = performance.now(); ptr.on = e.pointerType === 'mouse'; }, { passive: true });
addEventListener('wheel', () => { ptr.wheel = performance.now(); }, { passive: true, capture: true });
let lenis = null; if (!reduce) { lenis = new Lenis({ lerp: 0.09 }); window.__lenis = lenis; }
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const el = $(a.getAttribute('href')); if (!el) return; e.preventDefault(); if (lenis) lenis.scrollTo(topOf(el) + 2, { duration: 2, easing: (t) => 1 - (1 - t) ** 4 }); else scrollTo(0, topOf(el) + 2); });

// winding a print: slider, drag, or wheel once the pointer has moved onto it
$$('[data-feed]').forEach((el) => {
  const p = prints[el.dataset.feed]; let d = null, act = false; const max = () => p.a.max || 1; p.input.addEventListener('input', () => { p.user = p.input.value / 1000 - p.base; });
  el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && performance.now() - ptr.wheel > 180) act = true; if (d) { const dy = d.y - e.clientY; d.y = e.clientY; p.v = dy / 105 / max(); p.user += p.v; } }); el.addEventListener('pointerleave', () => { act = false; });
  el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; d = { y: e.clientY }; el.setPointerCapture(e.pointerId); }); const up = () => { d = null; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', (e) => { if (!act || e.ctrlKey) return; const t = p.base + p.user; if ((e.deltaY > 0 && t >= 0.999) || (e.deltaY < 0 && t <= 0.001)) return; e.preventDefault(); e.stopPropagation(); p.user = clamp(t + e.deltaY / 105 / max()) - p.base; }, { passive: false });
});

const ray = new THREE.Raycaster(); const v2 = new THREE.Vector2(); const drawEl = $('[data-draw]'); let pen = null;
const hitUv = (e) => { v2.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(v2, cam); const h = ray.intersectObject(blank.front)[0]; return h ? [h.uv.x * bctx.canvas.width, (1 - h.uv.y) * bctx.canvas.height] : null; };
drawEl.addEventListener('pointerdown', (e) => { if (!blank) return; pen = hitUv(e); drawEl.setPointerCapture(e.pointerId); if (pen) { bctx.beginPath(); bctx.arc(pen[0], pen[1], 5, 0, 7); bctx.fill(); btex.needsUpdate = true; } });
drawEl.addEventListener('pointermove', (e) => { if (!pen) return; const q = hitUv(e); if (!q) { return; } const sp = Math.hypot(q[0] - pen[0], q[1] - pen[1]); bctx.lineWidth = mix(bctx.lineWidth, clamp(15 - sp * 0.16, 4, 14), 0.3); bctx.beginPath(); bctx.moveTo(...pen); bctx.lineTo(...q); bctx.stroke(); pen = q; btex.needsUpdate = true; });
['pointerup', 'pointercancel'].forEach((n) => drawEl.addEventListener(n, () => { pen = null; }));

let vw = 0, vh = 0; function size() { vw = document.documentElement.clientWidth; vh = canvas.clientHeight || innerHeight; if (renderer) { renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.8 : 1.6)); renderer.setSize(vw, vh, false); } cam.aspect = vw / vh; }
let lastY = 0, vel = 0, prev = performance.now(), start = 0, frames = 0, fT = prev, inkNow = ''; const navA = $$('.bar nav a'); const NAV = { crochet: 0, soon1: 0, soon2: 0, soon3: 0, tools: 1, tongues: 2, blank: 3 };
function frame(now) {
  requestAnimationFrame(frame); if (lenis) lenis.raf(now); if (document.hidden) { prev = now; return; }
  const dt = Math.min(0.05, (now - prev) / 1000); prev = now; const y = scrollY; vel += ((y - lastY) - vel) * 0.12; lastY = y; const P = pose(y); const el = now - start; const wind = reduce ? 0 : clamp(vel / 60, -1, 1);
  ptr.sx += (ptr.nx - ptr.sx) * 0.05; ptr.sy += (ptr.ny - ptr.sy) * 0.05;
  tmpC.copy(col[P.k]).lerp(col[P.q], P.go); document.documentElement.style.setProperty('--bg', `#${tmpC.getHexString()}`); const dom = P.go > 0.5 ? P.q : P.k; const ink = getComputedStyle(secs[order.indexOf(dom)]).getPropertyValue('--ink').trim(); if (ink !== inkNow) { inkNow = ink; document.documentElement.style.setProperty('--now', ink); navA.forEach((a, i) => (NAV[dom] === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }

  // type
  heads.forEach((h) => { if (!h.on) return; const moved = ptr.on && now - ptr.moved < 1500; h.chars.forEach((q, i) => { let t = h.base; if (!reduce) { const age = (now - h.t0 - i * 26) / 900; if (age < 1) t = age < 0 ? 1 : age < 0.45 ? mix(1, 860, age / 0.45) : mix(860, h.base, (age - 0.45) / 0.55); if (moved && age > 1) { const r = q.c.getBoundingClientRect(); const d = Math.hypot(ptr.x - r.left - r.width / 2, (ptr.y - r.top - r.height / 2) * 1.1); t = h.base + (960 - h.base) * Math.exp(-d * d / 9500); } } q.w += (t - q.w) * 0.22; const w = Math.round(q.w / 4) * 4; if (w !== q.s) { q.s = w; q.c.style.fontWeight = clamp(w, 1, 1000); } }); });
  if (!renderer) return;

  order.forEach((k) => { G[k].visible = Math.abs(P.x - X[k]) < 21; });
  if (G.hero.visible) strips.forEach((s) => {
    const a = clamp((el - 200 - s.k * 130) / 1700); s.out = reduce ? 1 : outExpo(a) * 0.985 + 0.015; const q = s.dur ? clamp((now - s.t0) / s.dur) : 1; const roll = s.from * (1 - (1 - (1 - q) ** 4)); const f = s.home - roll + clamp(y / innerHeight, 0, 3) * (3 + s.k * 1.3) * (small ? 0.4 : 1) * (reduce ? 0 : 1); s.fv = f - s.feed; s.feed = f; s.bulge += (clamp(Math.abs(s.fv) * 0.9, 0, 0.55) - s.bulge) * 0.12; s.update();
  });
  if (ptr.on && !reduce && P.k === 'hero' && P.hold < 0.3 && el > 2600 && now - ptr.moved < 60 && ptr.y < vh * 0.8) { const s = strips[clamp(Math.floor((ptr.x / vw - 0.5) * (2 * 21.2 * Math.tan(13 * Math.PI / 180) * cam.aspect) / (sw + sg) + 2.5), 0, 4)]; if (s !== frame.s) { frame.s = s; kick(s, now); } }
  PROJECTS.forEach((p) => { if (!G[p.id].visible) return; const o = prints[p.id]; const here = P.k === p.id ? P.hold : marks.findIndex((m) => m.k === p.id) < marks.findIndex((m) => m.k === P.k) ? 1 : 0; o.base = here * 0.8; o.user = clamp(o.base + o.user) - o.base; const t = o.base + o.user; const pk = o.k; o.k += (t - o.k) * (reduce ? 1 : 0.11); const v = (o.k - pk) * o.a.max; o.a.feed = o.k * o.a.max; o.b.feed = o.k * o.b.max * 0.62; o.a.bulge += (clamp(Math.abs(v) * 1.5 + Math.sin(now / 1700) * 0.035 * (reduce ? 0 : 1), -0.1, 0.6) - o.a.bulge) * 0.09; o.b.bulge += (clamp(Math.abs(v) * 1.3 + Math.sin(now / 1400 + 2) * 0.05 * (reduce ? 0 : 1), -0.1, 0.5) - o.b.bulge) * 0.07; o.a.update(); o.b.update(); if (document.activeElement !== o.input || Math.abs(o.input.value / 1000 - t) > 0.002) o.input.value = Math.round(t * 1000); });
  if (blank && G.blank.visible) { blank.bulge += (clamp(Math.abs(wind) * 0.3, 0, 0.3) - blank.bulge) * 0.08; blank.update(); }
  if (G.tongues.visible) rings.forEach((r) => { r.a += r.dir * dt * (reduce ? 0 : 0.22 + r.i * 0.035) + r.dir * wind * 0.05; r.gr.rotation.y = r.a; });
  if (things.length) {
    const near = Math.abs(P.x - X.tools); if (near < 9 && !things.down) { things.down = true; things.forEach(({ b }) => b.wakeUp()); } if (near > 24 && things.down && !reduce) reset();
    if (G.tools.visible) {
      const hnd = things.hand; if (ptr.on && near < 4 && now - ptr.moved < 900) { v2.set(ptr.nx, -ptr.ny); ray.setFromCamera(v2, cam); const o = ray.ray.origin, d = ray.ray.direction; const t = (0.35 - o.z) / d.z; const hx = o.x + d.x * t - X.tools, hy = Math.max(0.5, o.y + d.y * t); if (hnd.position.y < -5) hnd.position.set(hx, hy, 0.35); hnd.velocity.set(clamp((hx - hnd.position.x) / dt / 2, -24, 24), clamp((hy - hnd.position.y) / dt / 2, -24, 24), 0); if (Math.hypot(hnd.velocity.x, hnd.velocity.y) > 1) things.forEach(({ b }) => { if (b.position.distanceTo(hnd.position) < 2.6) b.wakeUp(); }); } else { hnd.velocity.setZero(); hnd.position.set(0, -40, 0); }
      world.step(1 / 60, dt || 1 / 60, 3); things.forEach(({ m, b }) => { m.position.copy(b.position); m.quaternion.copy(b.quaternion); });
    }
  }
  const px = reduce ? 0 : ptr.sx; const dolly = small ? 21.5 : 19 + P.back * 2.2 + (cam.aspect < 1.5 ? (1.5 - cam.aspect) * 9 : 0); cam.position.set(P.x + px * 0.9 + wind * 0.8, 4.35 - (reduce ? 0 : ptr.sy) * 0.35, dolly); cam.lookAt(P.x + wind * 0.3, 3.75, 0);
  cam.setViewOffset(vw, vh, small ? 0 : -P.sx * vw, P.sy * vh, vw, vh); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  sun.position.set(P.x - 6.5, 13.5, 13); sun.target.position.set(P.x, 3, 0); floor.position.x = P.x; renderer.render(scene, cam);
  if (++frames === 60) { window.__fps = Math.round(60000 / (now - fT)); frames = 0; fT = now; }
}

const need = ['100 40px Ysabeau', '900 40px Ysabeau', 'italic 400 40px Ysabeau', '400 40px "Readex Pro"', '400 40px "Noto Sans Tifinagh"'];
Promise.all(need.map((f, i) => document.fonts.load(f, i === 3 ? 'مرحبا' : i === 4 ? 'ⴰ' : 'Elias').catch(() => 0))).then(() => {
  size(); lockLines(); measure(); if (renderer) { buildHero(); buildLogos(); buildRings(); buildBlank(); } start = performance.now(); if (!reduce) strips.forEach((s, k) => { s.t0 = start + 150 + k * 130; s.dur = 2500; s.from = ROWS * ch * (1 + (k % 2)); });
  let rz, lw = innerWidth; addEventListener('resize', () => { if (small && innerWidth === lw) return; lw = innerWidth; clearTimeout(rz); rz = setTimeout(() => { size(); lockLines(); measure(); }, 120); }); requestAnimationFrame(frame);
});
