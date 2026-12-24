const { clamp, mix, smooth, hex, damp, reduce } = GLK; const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LOGO_OF = { React: 'react', TypeScript: 'ts', FastAPI: 'fastapi', PostgreSQL: 'postgres' };
const JOBC = { crochet: ['#d3125b', '#ffc9d6', '#5a0f33'], soon1: ['#141414', '#f1eee6', '#ffb800'], soon2: ['#f4c534', '#17140a', '#ffffff'], soon3: ['#0f7f6c', '#f1eee6', '#0b1f1b'] };
$('#work').outerHTML = PROJECTS.map((p, i) => `<section class="job ${i % 2 ? 'flip' : ''}" id="${p.id}" data-c1="${JOBC[p.id][0]}" data-c2="${JOBC[p.id][1]}" data-hot="${JOBC[p.id][2]}"><h2 class="word" data-w="400" style="--n:${p.name.length}">${p.name}</h2><live-screen project="${p.id}" eager></live-screen><div class="box"><p class="what">${p.what}</p><p>${p.text}</p>${p.soon ? '' : `<div class="stack" role="img" aria-label="Built with ${p.stack.join(', ')}">${p.stack.map((s) => `<svg viewBox="0 0 24 24"><path d="${LOGOS[LOGO_OF[s]].d}"/></svg>`).join('')}</div>`}<a class="btn" href="${p.url}"${p.soon ? '' : ' target="_blank" rel="noopener"'}>${p.soon ? 'Tell me when it’s ready' : 'Visit the site'}</a></div></section>`).join('');
const IDS = ['html', 'css', 'js', 'ts', 'tailwind', 'react', 'figma', 'php', 'python', 'cpp', 'mysql', 'postgres', 'oracle', 'linux', 'bash', 'git', 'github', 'claude', 'leetcode', 'gsap', 'three'];
$('#logos').innerHTML = IDS.map((k) => `<figure><svg viewBox="0 0 24 24" data-id="${k}" aria-hidden="true"><path d="${LOGOS[k].d}"/></svg><figcaption>${LOGOS[k].name}</figcaption></figure>`).join('');
$$('[data-mail]').forEach((a) => (a.href = `mailto:${PROFILE.email}`)); $$('[data-git]').forEach((a) => (a.href = PROFILE.github));

const cv = $('#lines'), gl = GLK.start(cv); if (!gl) { window.READY = true; throw new Error('WebGL2 is not available'); }
const NT = 10, NB = 7; // drawn shapes and plain boxes that can send out lines at the same time
const P = GLK.program(gl, `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D ${Array.from({ length: NT }, (_, i) => 'uT' + i).join(',')}; uniform vec4 uE[${NT}], uB[${NB}]; uniform vec4 uQ[${NT}]; uniform vec3 uC1[${NT + NB}], uC2[${NT + NB}], uHot[${NT + NB}]; uniform float uBand[${NT}], uBr; uniform int uN, uM; uniform vec2 uV; uniform float uY, uLam, uFlow, uPx, uGrow; uniform vec4 uPtr; uniform vec4 uPulse[4];
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
void main(){ vec2 W=vec2(uv.x*uV.x,(1.-uv.y)*uV.y+uY); float d=1e5, best=1e5; int id=0; float K=uLam*3.2;
${Array.from({ length: NT }, (_, i) => `  if(uN>${i}){ vec2 q=(W-uE[${i}].xy)/uE[${i}].zw, c=clamp(q,.004,.996); float s=texture(uT${i},vec2(c.x,1.-c.y)).r*uQ[${i}].x+length((q-c)*uE[${i}].zw); s=mix(length(W-uE[${i}].xy-uE[${i}].zw*.5)*uQ[${i}].z,s,uQ[${i}].y)+uQ[${i}].w; if(s<best){best=s;id=${i};} d=smin(d,s,K); }`).join('\n')}
  for(int i=0;i<${NB};i++){ if(i>=uM)break; vec2 q=abs(W-uB[i].xy)-uB[i].zw+uBr; float s=length(max(q,0.))+min(max(q.x,q.y),0.)-uBr; if(s<best){best=s;id=${NT}+i;} d=smin(d,s,K); }
  vec2 z=W-uPtr.xy; float pd=length(z)+uPtr.w; d=smin(d,pd,K*1.6);
  for(int i=0;i<4;i++){ float a=uPulse[i].z; if(a>0.){ float r=length(W-uPulse[i].xy)-uPulse[i].w; d+=a*exp(-r*r/(uLam*uLam*14.))*uLam*1.7; } }
  float g=9.; float ph=d>0.?g*log(1.+d/(g*uLam)):d/uLam; vec3 c1,c2,hot; float band; 
  c1=uC1[id];c2=uC2[id];hot=uHot[id]; band=id<${NT}?uBand[id]:0.;
  float f=ph-uFlow, w=fwidth(ph)*.85+1e-4; float s=abs(fract(f)-.5)*2.; float line=smoothstep(.5-w,.5+w,s); w=min(w,.5);
  vec3 col=mix(c1,c2,line); float inb=smoothstep(w,-w,ph-band); vec3 bc=mix(hot,c2,line); col=mix(col,bc,inb); if(id<${NT}&&uQ[id].x>0.) { float solid=smoothstep(w,-w,ph); col=mix(col,hot,solid*step(.5,uQ[id].y)*step(band,50.)*step(uBand[id],1.4)); }
  if(id>=${NT}) { float solid=smoothstep(w,-w,ph); col=mix(col,vec3(1.),solid); }
  o=vec4(col,1.); }`);
const blankS = GLK.tex(gl, { data: new Float32Array([1]), w: 1, h: 1, internal: gl.R16F, format: gl.RED, type: gl.FLOAT });

// ---------- shapes that send out lines ----------
let vw, vh, dpr, H, shapes = [], boxes = [];
const absR = (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height }; };
function field(w, h, draw, max = 560) { const pad = Math.max(w, h) * .06 + 6, W = w + 2 * pad, HH = h + 2 * pad, k = max / Math.max(W, HH), c = GLK.canvas(W * k, HH * k), x = c.getContext('2d', { willReadFrequently: true }); x.scale(k, k); x.translate(pad, pad); draw(x); const s = GLK.sdf(c); return { tex: GLK.sdfTex(gl, s), pad, w: W, h: HH, q: 1 / k }; }
// five letters drawn as single strokes: the lines around them do the rest
const GLYPH = {
  e: [1, 1, (x) => { x.moveTo(0, .5); x.lineTo(1, .5); x.arc(.5, .5, .5, 0, .24 * Math.PI, true); }], l: [.01, 1.62, (x) => { x.moveTo(0, 0); x.lineTo(0, 1.62); }], i: [.01, 1.46, (x) => { x.moveTo(0, .46); x.lineTo(0, 1.46); x.moveTo(0, 0); x.lineTo(0, .005); }],
  a: [1, 1, (x) => { x.arc(.5, .5, .5, 0, 6.2832); x.moveTo(1, 0); x.lineTo(1, 1); }], s: [.74, 1, (x) => { x.moveTo(.7, 0); x.lineTo(.27, 0); x.arc(.27, .25, .25, -Math.PI / 2, Math.PI / 2, true); x.lineTo(.47, .5); x.arc(.47, .75, .25, -Math.PI / 2, Math.PI / 2); x.lineTo(.02, 1); }],
};
const HOT = ['#e4007c', '#ff5a13', '#00a05a', '#0a4dff', '#ffb400'];
function size() {
  vw = document.documentElement.clientWidth; vh = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = vw * dpr; cv.height = vh * dpr; H = document.documentElement.scrollHeight; shapes.forEach((s) => gl.deleteTexture(s.tex)); shapes = [];
  const tall = vw / vh < 1, rows = tall ? [['e', 'l', 'i'], ['a', 's']] : [['e', 'l', 'i', 'a', 's']], gap = .54; let u = 1e9; for (const r of rows) u = Math.min(u, vw * (tall ? .82 : .84) / (r.reduce((a, g) => a + GLYPH[g][0], 0) + (r.length - 1) * gap + .4)); u = Math.min(u, vh * (tall ? .17 : .33)); let n = 0; const top = tall ? vh * .13 : vh * .4 - u * .82;
  rows.forEach((r, ri) => { const tot = r.reduce((a, g) => a + GLYPH[g][0], 0) + (r.length - 1) * gap; let x = tall ? vw * .09 + u * .2 : (vw - tot * u) / 2; const base = top + 1.62 * u + ri * u * 1.62; for (const g of r) { const [w, h, d] = GLYPH[g], f = field(w * u, h * u, (c) => { c.lineWidth = Math.max(1.5, u * .012); c.lineCap = 'round'; c.beginPath(); c.save(); c.scale(u, u); d(c); c.restore(); c.stroke(); }, 420); shapes.push({ ...f, x: x - f.pad, y: base - h * u - f.pad, kind: 'letter', n, c1: '#0b0b12', c2: '#ffffff', hot: HOT[n], band: 2.5, dx: 0, dy: 0, vx: 0, vy: 0 }); x += (w + gap) * u; n++; } }); LAM.hero = u * .076;
  for (const e of $$('.word')) { const own = e.closest('[data-c1]'), r = absR(e), cs = getComputedStyle(e), fs = parseFloat(cs.fontSize); const lines = []; { const rg = document.createRange(), t = e.firstChild; for (const m of t.data.matchAll(/\S+/g)) { rg.setStart(t, m.index); rg.setEnd(t, m.index + m[0].length); const b = rg.getBoundingClientRect(); const L = lines.find((l) => Math.abs(l.y - b.top) < 4); if (L) { L.s += ' ' + m[0]; } else lines.push({ s: m[0], x: b.left - e.getBoundingClientRect().left, y: b.top, o: b.top - e.getBoundingClientRect().top }); } }
    const f = field(r.w, r.h, (c) => { c.font = `${e.dataset.w} ${fs}px ${cs.fontFamily}`; c.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing; const asc = c.measureText('x').fontBoundingBoxAscent; lines.forEach((l) => c.fillText(l.s, l.x, l.o + asc)); }, 1100); shapes.push({ ...f, x: r.x - f.pad, y: r.y - f.pad, kind: 'word', c1: own.dataset.c1, c2: own.dataset.c2, hot: own.dataset.hot || own.dataset.ink || own.dataset.c1, band: 1.25 }); }
  { const g = $('#logos'), r = absR(g), own = g.closest('section'), rowsY = [...new Set($$('svg', g).map((s) => Math.round(absR(s).y)))]; // one drawn shape per row of logos
    for (const ry of rowsY) { const L = $$('svg', g).filter((s) => Math.round(absR(s).y) === ry), a = absR(L[0]); const f = field(r.w, a.h, (c) => L.forEach((s) => { const q = absR(s); c.save(); c.translate(q.x - r.x, 0); c.scale(q.w / 24, q.w / 24); const p = new Path2D(LOGOS[s.dataset.id].d); c.lineWidth = 9; c.lineJoin = c.lineCap = 'round'; c.stroke(p); c.fill(p); c.restore(); }), 1500); shapes.push({ ...f, x: r.x - f.pad, y: ry - f.pad, kind: 'logos', c1: own.dataset.c1, c2: own.dataset.c2, hot: own.dataset.c2, band: .001 }); } }
  boxes = $$('.box,live-screen,figcaption').map((e) => { const r = absR(e), own = e.closest('[data-c1]'); return { x: r.x + r.w / 2, y: r.y + r.h / 2, w: r.w / 2, h: r.h / 2, c1: own.dataset.c1, c2: own.dataset.c2, fig: e.tagName === 'FIGCAPTION' }; }).filter((b) => !b.fig);
  for (const s of [...shapes, ...boxes]) for (const k of ['c1', 'c2', 'hot']) if (s[k]) s[k] = hex(s[k]);
}
const LAM = { hero: 20 };
const lenis = reduce.matches ? null : new Lenis({ lerp: .095 }); window.lenis = lenis;
await document.fonts.ready; await Promise.all([["400 40px 'Outfit'", 'Elias'], ["500 40px 'Noto Kufi Arabic'", 'أهلا'], ["400 40px 'Noto Sans Tifinagh'", 'ⴰⵣⵓⵍ']].map((a) => document.fonts.load(...a))); size(); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(size, 160); });

// ---------- pointer and pulses ----------
let mx = -999, my = -999, pr = 999, live = 0, flow = 0, lastY = scrollY, born = reduce.matches ? 1 : 0; const pulses = []; const pulse = (x, y, a = 1) => { pulses.push({ x, y, t: 0, a }); if (pulses.length > 4) pulses.shift(); }; let grab = null;
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx = e.clientX; my = e.clientY; live = 1.6; } if (grab) { grab.dx = e.clientX - grab.ox; grab.dy = e.clientY - grab.oy; } });
document.addEventListener('pointerleave', () => (live = 0));
addEventListener('pointerdown', (e) => { if (e.target.closest('a,live-screen')) return; pulse(e.clientX, e.clientY + scrollY); const y = e.clientY + scrollY; const s = shapes.filter((q) => q.kind === 'letter').map((q) => [Math.hypot(q.x + q.dx + q.w / 2 - e.clientX, q.y + q.dy + q.h / 2 - y), q]).sort((a, b) => a[0] - b[0])[0]; if (s && s[0] < Math.max(s[1].w, s[1].h) * .6 && e.pointerType === 'mouse') { grab = s[1]; grab.ox = e.clientX - grab.dx; grab.oy = e.clientY - grab.dy; document.documentElement.style.cursor = 'grabbing'; } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { grab = null; document.documentElement.style.cursor = ''; });
$$('live-screen').forEach((s) => { let last = 0; s.addEventListener('screenscroll', () => { const t = performance.now(); if (s.touched && t - last > 420) { last = t; const r = absR(s); pulse(r.x + r.w / 2, r.y + r.h / 2, .8); } }); });
const elastic = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(2, -9 * t) * Math.cos(t * 9.4)), fl3 = (n) => new Float32Array(n * 3), A = { C1: fl3(NT + NB), C2: fl3(NT + NB), HT: fl3(NT + NB) };
GLK.loop((dt, t) => {
  lenis && lenis.raf(performance.now()); const y = scrollY, v = (y - lastY) / Math.max(dt, .008); lastY = y; const still = reduce.matches; if (born < 1) born = Math.min(1, born + dt / 2.6);
  if (!still) flow += dt * (.34 + Math.min(2.4, Math.abs(v) / 900)) * (v < -40 ? -1 : 1); live -= dt; pr = damp(pr, live > 0 && !still ? 0 : 420, live > 0 ? 7 : 2.2, dt); if (still) pr = 999;
  const mid = y + vh / 2, near = (s, h) => { const a = s.y - y - vh, b = y - s.y - h; return Math.max(a, b); };
  const S = shapes.map((s) => [near(s, s.h), s]).filter((a) => a[0] < vh * .55).sort((a, b) => a[0] - b[0]).slice(0, NT).map((a) => a[1]), B = boxes.map((b) => [near({ y: b.y - b.h }, b.h * 2), b]).filter((a) => a[0] < vh * .55).sort((a, b) => a[0] - b[0]).slice(0, NB).map((a) => a[1]);
  if (!S.length && !B.length) return; const E = new Float32Array(NT * 4), Q = new Float32Array(NT * 4), BD = new Float32Array(NT), BX = new Float32Array(NB * 4); const cx = vw / 2, cy = shapes[0] ? vh * .4 : 0;
  S.forEach((s, i) => { let ox = 0, oy = 0, m = 1, lift = 0; if (s.kind === 'letter') { if (!still) { const k = clamp(born * 1.5 - .22 - s.n * .06), e = elastic(k); ox = (cx - s.x - s.w / 2) * (1 - e); oy = (cy - s.y - s.h / 2) * (1 - e); m = smooth(.04, .42, k); lift = 0; if (s !== grab) { const X = s.x + s.dx + s.w / 2 - mx, Yy = s.y + s.dy + s.h / 2 - y - my, d = Math.hypot(X, Yy) || 1, f = live > 0 ? Math.exp(-d * d / (vw * vw * .02)) * 900 : 0; s.vx += (X / d * f - s.dx * 46 + Math.cos(t * .8 + s.n) * 60) * dt; s.vy += (Yy / d * f - s.dy * 46 + Math.sin(t * .95 + s.n * 2) * 90) * dt; const q = Math.exp(-dt * 4.2); s.vx *= q; s.vy *= q; s.dx += s.vx * dt; s.dy += s.vy * dt; } ox += s.dx; oy += s.dy; } }
    E.set([s.x + ox, s.y + oy, s.w, s.h], i * 4); Q.set([s.q, m, 1, lift], i * 4); BD[i] = s.band; A.C1.set(s.c1, i * 3); A.C2.set(s.c2, i * 3); A.HT.set(s.hot, i * 3); });
  B.forEach((b, i) => { BX.set([b.x, b.y, b.w, b.h], i * 4); A.C1.set(b.c1, (NT + i) * 3); A.C2.set(b.c2, (NT + i) * 3); A.HT.set(b.c1, (NT + i) * 3); });
  const PU = new Float32Array(16); pulses.forEach((p, i) => { p.t += dt; const a = Math.exp(-p.t * 1.1) * p.a * (still ? 0 : 1); PU.set([p.x, p.y, a < .02 ? 0 : a, p.t * vh * .8], i * 4); });
  const base = Math.max(9, Math.min(vw, vh * 1.6) * .0125), lam = mix(LAM.hero, base, smooth(vh * .5, vh * 1.3, y)); const o = { uE: E, uQ: Q, uB: BX, uBand: BD, uN: S.length, uM: B.length, uV: [vw, vh], uY: y, uLam: lam, uFlow: flow % 1, uPx: dpr, uBr: vw / vh < 1 ? 24 : 30, uPtr: [mx, my + y, 0, pr], uPulse: PU }; for (let i = 0; i < NT; i++) o['uT' + i] = S[i]?.tex || blankS;
  P.set(o); gl.uniform3fv(P.U.uC1.loc, A.C1); gl.uniform3fv(P.U.uC2.loc, A.C2); gl.uniform3fv(P.U.uHot.loc, A.HT); P.draw(null); window.READY = true;
});
