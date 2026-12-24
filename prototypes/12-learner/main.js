const { clamp, mix, smooth, hex, damp, reduce } = GLK; const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PAL = ['#f6f4ee', '#1f3fbf', '#f27fa5', '#e8432b', '#f6b41a', '#0f8f62', '#16130f', '#a9c2f0'], INKNAME = ['White', 'Blue', 'Pink', 'Red', 'Yellow', 'Green', 'Black', 'Light blue'];
const LOGO_OF = { React: 'react', TypeScript: 'ts', FastAPI: 'fastapi', PostgreSQL: 'postgres' };
const IDS = ['html', 'css', 'js', 'ts', 'tailwind', 'figma', 'react', 'php', 'python', 'cpp', 'mysql', 'postgres', 'oracle', 'linux', 'bash', 'git', 'github', 'claude', 'leetcode'];
$('#work').outerHTML = PROJECTS.map((p) => `<section class="job" id="${p.id}" data-pic="${p.id}"><div class="pin"><live-screen project="${p.id}" eager></live-screen><div class="paper"><h2>${p.name}</h2><p class="what">${p.what}</p><p>${p.text}</p>${p.soon ? '' : `<div class="stack" role="img" aria-label="Built with ${p.stack.join(', ')}">${p.stack.map((s) => `<svg viewBox="0 0 24 24"><path d="${LOGOS[LOGO_OF[s]].d}"/></svg>`).join('')}</div>`}<a class="btn" href="${p.url}"${p.soon ? '' : ' target="_blank" rel="noopener"'}>${p.soon ? 'Tell me when it’s ready' : 'Visit the site'}</a></div></div></section>`).join('');
$('#names').innerHTML = IDS.map((k, i) => `<li><button type="button" aria-pressed="false" data-i="${i}">${LOGOS[k].name}</button></li>`).join('');
$$('[data-mail]').forEach((a) => (a.href = `mailto:${PROFILE.email}`)); $$('[data-git]').forEach((a) => (a.href = PROFILE.github));

const cv = $('#art'), gl = GLK.start(cv); if (!gl) { window.READY = true; throw new Error('WebGL2 is not available'); }
let NET = {}; // one set of snapshots for wide screens, one for tall ones
async function load(kind) { if (NET[kind]) return NET[kind]; const [m, b] = await Promise.all([fetch(`${kind}.json`).then((r) => r.json()), fetch(`${kind}.bin`).then((r) => r.arrayBuffer())]); const q = new Int16Array(b), W = m.snaps.map((_, i) => { const o = new Float32Array(5248), s = m.scale[i] / 32767; for (let k = 0; k < 5248; k++) o[k] = q[i * 5248 + k] * s; return o; }); const of = {}; m.snaps.forEach(([n, step, loss], i) => (of[n] ||= []).push({ i, step, loss, w: W[i] })); return (NET[kind] = { of, B: Float32Array.from(m.B) }); }

// ---------- the network, as a shader ----------
// One small program runs one layer at a time. The ten groups of four neurons sit side by side as tiles of one texture.
const waveP = GLK.program(gl, `#version 300 es
precision highp float; out vec4 o; uniform vec2 uB[4], uSpan, uLo, uAt, uDir, uPush; uniform float uCos;
void main(){ vec2 p=((gl_FragCoord.xy-uAt)/uLo*2.-1.)*uSpan, d=p-uPush; p-=uDir*exp(-dot(d,d)*7.); vec4 w=vec4(dot(p,uB[0]),dot(p,uB[1]),dot(p,uB[2]),dot(p,uB[3])); o=uCos>.5?cos(w):sin(w); }`);
const layerP = GLK.program(gl, `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uIn; uniform mat4 uM[10]; uniform vec4 uZ; uniform vec2 uAt, uLo; uniform float uLast;
void main(){ ivec2 p=ivec2(gl_FragCoord.xy-uAt), s=ivec2(uLo); vec4 v=uZ; for(int i=0;i<10;i++) v+=uM[i]*texelFetch(uIn,p+ivec2(i%5,i/5)*s,0); o=uLast>.5?v:sin(v); }`);
const da = new Float32Array(5248); let tiles = null; const place = new Int32Array(5248);
{ let k = 0; for (let l = 0; l < 4; l++) { const w = l < 3 ? 40 : 8, base = [0, 1600, 3200, 4800][l]; for (let i = 0; i < 40; i++) for (let j = 0; j < w; j++) place[k++] = base + ((j >> 2) * 10 + (i >> 2)) * 16 + (i & 3) * 4 + (j & 3); for (let j = 0; j < w; j++) place[k++] = 5120 + l * 40 + j; } }
const cur = new Float32Array(5248);
function think(push, dir) {
  for (let k = 0; k < 5248; k++) da[place[k]] = cur[k]; const { w, h } = lo, tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.quadBuf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  waveP.set({ uSpan: span, uLo: [w, h], uDir: dir, uPush: push }); gl.bindFramebuffer(gl.FRAMEBUFFER, tiles[0].fb);
  for (let j = 0; j < 10; j++) { const x = (j % 5) * w, y = (j / 5 | 0) * h; gl.viewport(x, y, w, h); gl.uniform2f(waveP.U.uAt.loc, x, y); gl.uniform1f(waveP.U.uCos.loc, j > 4 ? 1 : 0); gl.uniform2fv(waveP.U.uB.loc, net.B.subarray((j % 5) * 8, (j % 5) * 8 + 8)); tri(); }
  for (let l = 0; l < 4; l++) { layerP.set({ uIn: tiles[l % 2].tex, uLo: [w, h], uLast: l > 2 ? 1 : 0 }); if (l < 3) gl.bindFramebuffer(gl.FRAMEBUFFER, tiles[1 - l % 2].fb);
    for (let j = 0; j < (l < 3 ? 10 : 2); j++) { const x = l < 3 ? (j % 5) * w : 0, y = l < 3 ? (j / 5 | 0) * h : 0; if (l > 2) gl.bindFramebuffer(gl.FRAMEBUFFER, lo.f[j]); gl.viewport(x, y, w, h); gl.uniform2f(layerP.U.uAt.loc, x, y); gl.uniformMatrix4fv(layerP.U.uM.loc, false, da, [0, 1600, 3200, 4800][l] + j * 160, 160); gl.uniform4fv(layerP.U.uZ.loc, da, 5120 + l * 40 + j * 4, 4); tri(); } }
}

// ---------- from eight scores per pixel to cut paper ----------
const paper = GLK.program(gl, `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uA, uC; uniform vec2 uLo, uRes; uniform vec3 uPal[8]; uniform float uPx;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
void both(vec2 u, out float s[8]){ vec2 q=u*uLo-.5,i=floor(q),f=q-i; vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=2./3.-f*f*(2.-f)*.5,w3=f*f*f/6.,w2=1.-w0-w1-w3; vec2 g0=w0+w1,g1=w2+w3; vec4 t=vec4(i-.5+w1/g0,i+1.5+w3/g1)/uLo.xyxy+vec4(0.); t=(vec4(i-1.+w1/g0,i+1.+w3/g1)+.5)/uLo.xyxy;
  vec4 a=(texture(uA,t.xy)*g0.x+texture(uA,t.zy)*g1.x)*g0.y+(texture(uA,t.xw)*g0.x+texture(uA,t.zw)*g1.x)*g1.y, c=(texture(uC,t.xy)*g0.x+texture(uC,t.zy)*g1.x)*g0.y+(texture(uC,t.xw)*g0.x+texture(uC,t.zw)*g1.x)*g1.y; for(int k=0;k<4;k++){s[k]=a[k];s[k+4]=c[k];} }
vec3 gouache(int k, vec2 p){ float an=float(k)*.83+.3; vec2 d=vec2(cos(an),sin(an)); vec2 q=vec2(dot(p,d)*.012,dot(p,vec2(-d.y,d.x))*.13); float s=vn(q+float(k)*17.)*.6+vn(q*vec2(2.7,2.9)+3.)*.4; return uPal[k]*(.955+.085*s)+(h2(p)-.5)*.018; }
void main(){ float s[8]; both(uv,s); int b=0,c=1; float m=-1e9,n=-1e9; for(int k=0;k<8;k++){ if(s[k]>m){n=m;c=b;m=s[k];b=k;} else if(s[k]>n){n=s[k];c=k;} }
  float d=m-n; float w=max(fwidth(d),1e-4); float e=clamp(.5+d/w*.5,0.,1.); vec2 px=uv*uRes/uPx; vec3 col=mix(gouache(c,px),gouache(b,px),e);
  // paper has thickness: a sheet further up the pile drops a shadow on the ones below
  vec2 off=vec2(-3.4,5.2)*uPx/uRes; vec4 A=texture(uA,uv+off), C=texture(uC,uv+off); float mm=-1e9; int bb=0; for(int k=0;k<4;k++){ if(A[k]>mm){mm=A[k];bb=k;} } for(int k=0;k<4;k++){ if(C[k]>mm){mm=C[k];bb=k+4;} } int rk[8]=int[8](5,3,4,6,7,2,1,0);
  if(rk[bb]>rk[b]) col*=mix(1.,.74,e*smoothstep(0.,.8,mm-(bb<4?texture(uA,uv+off)[b<4?b:0]:C[b<4?0:b-4])));
  o=vec4(col,1.); }`);
let lo = null, vw = 1, vh = 1, dpr = 1, kind = 'L', net = null, span = [1, 1];
function mrt(w, h) { if (lo) [...lo.g, ...tiles].forEach((x) => x.free()); const g = [GLK.target(gl, w, h), GLK.target(gl, w, h)]; tiles = [0, 1].map(() => GLK.target(gl, w * 5, h * 2, 'rgba', gl.NEAREST)); lo = { g, f: g.map((x) => x.fb), t: g.map((x) => x.tex), w, h }; }
const SPAN = { L: [1.6, 1], P: [.8, 1.6] };
async function size() {
  vw = document.documentElement.clientWidth; vh = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = vw * dpr; cv.height = vh * dpr; kind = vw / vh < 1 ? 'P' : 'L'; net = await load(kind);
  const [sx, sy] = SPAN[kind], a = vw / vh, A = sx / sy; span = a > A ? [sx, sx / a] : [sy * a, sy]; const k = Math.sqrt(230000 / (vw * vh)); mrt(Math.round(vw * k), Math.round(vh * k)); sheetBox(); live = null; dirty = true;
}

// ---------- which numbers to show for this scroll position ----------
const lenis = reduce.matches ? null : new Lenis({ lerp: .1 }); window.lenis = lenis; let dirty = true, live = null, liveInfo = null, pick = -1, forget = 0, hold = false, t0 = 0, birth = reduce.matches ? 1 : 0, shown = null; const wob = new Float32Array(5248).map(() => (Math.random() - .5) * 2);
const secs = $$('section'); let plan = [];
function layout() { plan = []; const add = (y, name, sec) => plan.push({ y, name, sec }); for (const s of secs) { const y = s.offsetTop, h = s.offsetHeight - innerHeight; if (s.dataset.pic) add(y, s.dataset.pic, s), h > innerHeight * .4 && add(y + h, s.dataset.pic, s); if ('logos' in s.dataset) IDS.forEach((k, i) => { const u = h / IDS.length; add(y + u * (i + .18), 'logo-' + k, s); add(y + u * (i + .82), 'logo-' + k, s); }); if ('words' in s.dataset) ['arabic', 'tamazight', 'french', 'english'].forEach((k, i) => { const u = h / 4; add(y + u * (i + .25), k, s); add(y + u * (i + .92), k, s); }); } }
const logName = (n) => ({ hero: 'my name', blank: 'a blank sheet', arabic: 'سلام', tamazight: 'ⴰⵣⵓⵍ', french: 'Salut', english: 'Hello' }[n] || (n.startsWith('logo-') ? LOGOS[n.slice(5)].name : PROJECTS.find((p) => p.id === n)?.name) || n);
function choose(y, dt) {
  const of = net.of, last = (n) => of[n][of[n].length - 1]; let i = plan.findIndex((p) => p.y > y); if (i < 0) i = plan.length; const a = plan[Math.max(0, i - 1)], b = plan[Math.min(plan.length - 1, i)]; let from, to, f, name = a.name, info = last(a.name);
  if (a.name === 'hero' && b.name === 'hero' && birth < 1) { const s = of.hero, k = birth * (s.length - 1), j = Math.min(s.length - 2, Math.floor(k)); return { from: s[j].w, to: s[j + 1].w, f: k - j, name: 'hero', step: mix(s[j].step, s[j + 1].step, k - j), loss: mix(s[j].loss, s[j + 1].loss, k - j) }; }
  if (a.name === b.name || a === b) return { from: info.w, to: info.w, f: 0, name, step: info.step, loss: info.loss };
  const m = clamp((y - a.y) / (b.y - a.y)), S = of[b.name]; name = b.name;
  if (S.length === 1 || a.name.startsWith('logo-')) { from = info.w; to = last(b.name).w; f = smooth(.12, .88, m); return { from, to, f, name: f < .5 ? a.name : name, step: 3600, loss: last(f < .5 ? a.name : name).loss }; }
  // walk along the real training run, from what it knew to what it learns next
  const path = [{ w: info.w, step: 0, loss: S[0].loss }, ...S], k = Math.pow(m, .8) * (path.length - 1), j = Math.min(path.length - 2, Math.floor(k)); f = k - j; return { from: path[j].w, to: path[j + 1].w, f, name, step: mix(path[j].step, path[j + 1].step, f), loss: mix(path[j].loss, path[j + 1].loss, f) };
}
const nums = (n) => Math.round(n).toLocaleString('en-US'), log = $('#log');

// ---------- pointer: push the paint around, hold to forget ----------
let px = 0, py = 0, mx = 0, my = 0, dx = 0, dy = 0; const toP = (x, y) => [(x / vw * 2 - 1) * span[0], (1 - y / vh * 2) * span[1]];
addEventListener('pointermove', (e) => { const [x, y] = toP(e.clientX, e.clientY); if (e.pointerType === 'mouse' && !drawing) { dx = clamp(dx + (x - mx) * .55, -.42, .42); dy = clamp(dy + (y - my) * .55, -.42, .42); } mx = x; my = y; });
addEventListener('pointerdown', (e) => { if (!e.button && !e.target.closest('a,button,live-screen,#sheet')) hold = true; }); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => (hold = false));
$('#names').addEventListener('pointerover', (e) => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse') pick = +b.dataset.i; }); $('#names').addEventListener('pointerleave', () => (pick = -1)); $('#names').addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) pick = +e.target.dataset.i; }); $('#names').addEventListener('focusout', () => (pick = -1));
$('#names').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const s = $('#tools'), u = (s.offsetHeight - innerHeight) / IDS.length, y = s.offsetTop + u * (+b.dataset.i + .5); pick = -1; lenis ? lenis.scrollTo(y, { duration: .9 }) : scrollTo(0, y); });

// ---------- live lesson ----------
const sheet = $('#sheet'); let drawing = null, ink = 3, worker = null; const GW = () => (kind === 'L' ? [320, 200] : [160, 320]);
$('.inks').innerHTML = [3, 1, 4, 2, 5, 6].map((c) => `<button type="button" role="radio" aria-checked="${c === ink}" aria-label="${INKNAME[c]}" data-c="${c}" style="background:${PAL[c]}"></button>`).join('');
$('.inks').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; ink = +b.dataset.c; $$('.inks button').forEach((x) => x.setAttribute('aria-checked', x === b)); });
function sheetBox() { const R = kind === 'L' ? [-.32, .82, 1.44, -.82] : [-.68, 1.51, .68, .07]; const X = (x) => (x / span[0] + 1) / 2 * vw, Y = (y) => (1 - y / span[1]) / 2 * vh; Object.assign(sheet.style, { left: X(R[0]) + 'px', top: Y(R[1]) + 'px', width: X(R[2]) - X(R[0]) + 'px', height: Y(R[3]) - Y(R[1]) + 'px' }); }
function lesson() { // start from what the network paints now, as a grid of colour labels
  const [w, h] = GW(), [sx, sy] = SPAN[kind], S = net.of.blank[net.of.blank.length - 1].w, T = new Uint8Array(w * h), H = 40; const a = new Float32Array(H), b = new Float32Array(H);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = ((x + .5) / w * 2 - 1) * sx, Y = (1 - (y + .5) / h * 2) * sy; for (let i = 0; i < 20; i++) { const q = X * net.B[i * 2] + Y * net.B[i * 2 + 1]; a[i] = Math.sin(q); a[i + 20] = Math.cos(q); } for (let l = 0; l < 3; l++) { const o = l * 1640; for (let j = 0; j < H; j++) b[j] = S[o + 1600 + j]; for (let i = 0; i < H; i++) for (let j = 0; j < H; j++) b[j] += a[i] * S[o + i * H + j]; for (let j = 0; j < H; j++) a[j] = Math.sin(b[j]); } let best = -1e9; for (let j = 0; j < 8; j++) { let v = S[4920 + 320 + j]; for (let i = 0; i < H; i++) v += a[i] * S[4920 + i * 8 + j]; if (v > best) { best = v; T[y * w + x] = j; } } }
  worker ||= new Worker(new URL('worker.js', import.meta.url)); worker.onmessage = ({ data }) => { live = data.w; liveInfo = data; dirty = true; }; worker.postMessage({ w: S.slice(), B: net.B, T, gw: w, gh: h, sx, sy }); live = S; liveInfo = { n: 0, loss: 0 }; worker.kind = kind;
}
function dab(e) { const [w, h] = GW(), [sx, sy] = SPAN[kind], [x, y] = toP(e.clientX, e.clientY), gx = (x / sx + 1) / 2 * w, gy = (1 - y / sy) / 2 * h, cells = [], pts = [], r = kind === 'L' ? 7 : 7; const [ox, oy] = drawing.at || [gx, gy], n = Math.max(1, Math.ceil(Math.hypot(gx - ox, gy - oy) / 3)); for (let k = 1; k <= n; k++) { const cx = mix(ox, gx, k / n), cy = mix(oy, gy, k / n); pts.push([cx | 0, cy | 0]); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const a = (cx + i) | 0, b = (cy + j) | 0; if (i * i + j * j <= r * r && a >= 0 && b >= 0 && a < w && b < h) cells.push([b * w + a, ink]); } } drawing.at = [gx, gy]; worker.postMessage({ cells, pts }); }
sheet.addEventListener('pointerdown', (e) => { if (e.button) return; if (!live || worker?.kind !== kind) lesson(); drawing = {}; sheet.setPointerCapture(e.pointerId); dab(e); e.preventDefault(); }); sheet.addEventListener('pointermove', (e) => drawing && dab(e)); for (const n of ['pointerup', 'pointercancel']) sheet.addEventListener(n, () => (drawing = null));

await size(); layout(); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(async () => { await size(); layout(); }, 150); }); document.fonts.ready.then(layout);
const pal = PAL.flatMap(hex); let sel = -1, word = null, mark = new Float32Array(5248);
GLK.loop((dt, t) => {
  lenis && lenis.raf(performance.now()); if (birth < 1) birth = Math.min(1, birth + dt * (.16 + .2 * birth));
  const y = scrollY, tools = $('#tools'), inTools = y > tools.offsetTop - 40 && y < tools.offsetTop + tools.offsetHeight - innerHeight + 40; let c = choose(y, dt);
  if (inTools && pick >= 0) { const w = net.of['logo-' + IDS[pick]][0] || net.of['logo-html'].at(-1), W = net.of['logo-' + IDS[pick]].at(-1); c = { from: W.w, to: W.w, f: 0, name: 'logo-' + IDS[pick], step: 3600, loss: W.loss, ease: 1 }; }
  if (c.name === 'blank' && live && c.f === 0) c = { from: live, to: live, f: 0, name: 'live', step: liveInfo.n, loss: liveInfo.loss };
  forget = damp(forget, hold ? 1 : 0, hold ? 1.6 : 2.4, dt); if (forget < .002) forget = 0;
  // follow the wanted numbers with a little inertia, so jumps become morphs
  const r = c.name === 'live' || birth < 1 ? 1 : 1 - Math.exp(-dt * (pick >= 0 && inTools ? 7 : 14)); let moved = 0; for (let k = 0; k < 5248; k++) { const g = c.from[k] + (c.to[k] - c.from[k]) * c.f; mark[k] = shown ? mark[k] + (g - mark[k]) * r : g; const v = mark[k] + (forget ? wob[k] * forget * (.34 + .1 * Math.sin(t * 1.7 + k)) : 0); moved += Math.abs(v - cur[k]); cur[k] = v; } shown = c;
  dx = damp(dx, 0, 4.2, dt); dy = damp(dy, 0, 4.2, dt); px = damp(px, mx, 16, dt); py = damp(py, my, 16, dt); if (Math.abs(dx) + Math.abs(dy) > .002) dirty = true;
  if (moved > .02 || dirty) { think([px, py], [dx, dy]); paper.set({ uA: lo.t[0], uC: lo.t[1], uLo: [lo.w, lo.h], uRes: [cv.width, cv.height], uPx: dpr }); gl.uniform3fv(paper.U.uPal.loc, pal); paper.draw(null); dirty = false; }
  const msg = forget > .25 ? 'Forgetting…' : c.name === 'live' ? (c.step ? `Learning your drawing: step ${nums(c.step)}, error ${c.loss.toFixed(2)}` : 'Waiting for your drawing') : c.step < 3595 ? `Learning ${logName(c.name)}: step ${nums(c.step)}, error ${c.loss.toFixed(2)}` : `Knows ${logName(c.name)}`; if (log.textContent !== msg) log.textContent = msg;
  const s = c.name.startsWith('logo-') ? IDS.indexOf(c.name.slice(5)) : -1; if (s !== sel) { $$('#names button').forEach((b, i) => b.setAttribute('aria-pressed', i === s)); sel = s; }
  const w = plan.length && ['arabic', 'tamazight', 'french', 'english'].includes(c.name) && (c.step > 500 || c.f === 0) ? c.name : null; if (w !== word) { $$('.tag').forEach((g) => g.classList.toggle('on', g.dataset.word === w)); word = w; }
  window.READY = true;
});
