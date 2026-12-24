const { clamp, mix, smooth, hex, damp, reduce } = GLK; const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LOGO_OF = { React: 'react', TypeScript: 'ts', FastAPI: 'fastapi', PostgreSQL: 'postgres' };
const FIG = { crochet: ['3,7', '#5c1440'], soon1: ['2,7', '#33301a'], soon2: ['3,10', '#1c353a'], soon3: ['5,9', '#3d2a14'] };
$('#work').outerHTML = PROJECTS.map((p, i) => `<section class="job ${i % 2 ? 'flip' : ''}" id="${p.id}" data-fig="${FIG[p.id][0]}" data-plate="${FIG[p.id][1]}"><div class="pin"><live-screen class="keep" project="${p.id}" eager></live-screen><div class="txt keep"><h2>${p.name}</h2><p class="what">${p.what}</p><p>${p.text}</p>${p.soon ? '' : `<div class="stack" role="img" aria-label="Built with ${p.stack.join(', ')}">${p.stack.map((s) => `<svg viewBox="0 0 24 24"><path d="${LOGOS[LOGO_OF[s]].d}"/></svg>`).join('')}</div>`}<a class="btn" href="${p.url}"${p.soon ? '' : ' target="_blank" rel="noopener"'}>${p.soon ? 'Tell me when it’s ready' : 'Visit the site'}</a></div></div></section>`).join('');
const IDS = ['html', 'css', 'js', 'ts', 'tailwind', 'react', 'figma', 'php', 'python', 'cpp', 'mysql', 'postgres', 'oracle', 'linux', 'bash', 'git', 'github', 'claude', 'leetcode', 'gsap', 'three'];
$('#logos').innerHTML = IDS.map((k) => `<li><i data-id="${k}"></i><span>${LOGOS[k].name}</span></li>`).join('');
$$('[data-mail]').forEach((a) => (a.href = `mailto:${PROFILE.email}`)); $$('[data-git]').forEach((a) => (a.href = PROFILE.github));

const cv = $('#plate'), gl = GLK.start(cv); if (!gl) { window.READY = true; throw new Error('WebGL2 is not available'); }
const small = Math.min(innerWidth, innerHeight) < 600, S = small ? 360 : 540, COUNT = S * S;
const RND = `vec2 r2(vec2 p,float t){ uvec3 x=uvec3(uvec2(p*8192.),uint(t*997.)); x=((x>>8U)^x.yzx)*1103515245U; x=((x>>8U)^x.yzx)*1103515245U; x=((x>>8U)^x.yzx)*1103515245U; return vec2(x.xy)/4294967295.; }`;
// ---------- the plate: where it moves, sand cannot stay. It gathers along the lines that keep still. ----------
const simP = GLK.program(gl, `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uPos, uAim; uniform vec2 uMode, uAsp; uniform float uT, uDt, uVib, uAimK; uniform vec4 uBox[6]; uniform int uN; uniform vec4 uBow;
${RND}
float wave(vec2 p){ vec2 q=(p+uAsp)*.5; const float P=3.14159; return cos(uMode.x*P*q.x)*cos(uMode.y*P*q.y)-cos(uMode.y*P*q.x)*cos(uMode.x*P*q.y); }
void main(){ vec4 s=texture(uPos,uv); vec2 p=s.xy; vec2 r=r2(uv,uT)-.5; vec2 k=r2(uv.yx,uT+3.7)-.5; float own=.55+.9*fract(uv.x*917.3+uv.y*331.7);
  float e=.004; float a=wave(p); vec2 g=vec2(wave(p+vec2(e,0.))-wave(p-vec2(e,0.)),wave(p+vec2(0.,e))-wave(p-vec2(0.,e)))/(2.*e); float m=max(0.,abs(a)-.03-.3*fract(uv.x*51.7+uv.y*977.1)*fract(uv.y*13.3+uv.x*71.9)); vec2 dir=-sign(a)*g/(length(g)+3.);
  vec2 v=dir*min(m*.95,.34)*own+(r+k)*min(m,.8)*.62; vec2 A=p+v*uVib*uDt;
  vec2 d=texture(uAim,uv).xy-p; float L=length(d); float rate=1.-exp(-uDt*uVib*3.1*own); vec2 B=p+d*rate+(r+k)*min(L*.55,.26)*uVib*uDt*4.2*smoothstep(0.,.02,L)+vec2(-d.y,d.x)*.35*rate;
  p=mix(A,B,uAimK);
  // cards lying on the plate push the sand aside
  for(int i=0;i<6;i++){ if(i>=uN)break; vec2 c=uBox[i].xy,h=uBox[i].zw+.004+.02*fract(uv.y*77.7+uv.x*31.)*fract(uv.y*77.7+uv.x*31.); vec2 q=p-c; if(abs(q.x)<h.x&&abs(q.y)<h.y){ vec2 z=h-abs(q); if(z.x<z.y) p.x=c.x+sign(q.x)*h.x; else p.y=c.y+sign(q.y)*h.y; } }
  if(uBow.w>0.){ vec2 q=p-uBow.xy; float b=exp(-dot(q,q)*70.)*uBow.w; p+=(q/(length(q)+.02)*.2+(r+k)*.5)*b*uDt*3.; }
  p+=(uAsp*1.02-abs(p))*sign(p)*step(uAsp*1.02,abs(p)); o=vec4(p,s.z,1.); }`);
const dotP = GLK.program(gl, `#version 300 es
precision highp float; in vec4 c; out vec4 o; void main(){ vec2 q=gl_PointCoord*2.-1.; float a=max(0.,1.-dot(q,q)); o=vec4(a*c.x,a*c.x*c.y,0.,1.); }`, `#version 300 es
precision highp float; uniform sampler2D uPos; uniform vec2 uAsp; uniform float uSize; uniform int uS; out vec4 c; void main(){ ivec2 i=ivec2(gl_VertexID%uS,gl_VertexID/uS); vec4 s=texelFetch(uPos,i,0); gl_Position=vec4(s.xy/uAsp,0.,1.); gl_PointSize=uSize*(.75+.6*s.z); c=vec4(.55+.45*s.z,fract(s.z*91.7),0.,0.); }`);
const lookP = GLK.program(gl, `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uD; uniform vec2 uRes, uAsp, uMode, uLight; uniform vec3 uPlate; uniform float uVib, uT, uAimK, uPx;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float H(vec2 u){ return 1.-exp(-texture(uD,u).r*.62); }
void main(){ vec2 px=uPx/uRes; vec2 p=(uv*2.-1.)*uAsp; vec4 d=texture(uD,uv); float h=H(uv);
  vec2 q=(p+uAsp)*.5; const float P=3.14159; float w=(cos(uMode.x*P*q.x)*cos(uMode.y*P*q.y)-cos(uMode.y*P*q.x)*cos(uMode.x*P*q.y))*(1.-uAimK);
  float brush=vn(vec2(p.x*3.,p.y*420.))*.5+vn(vec2(p.x*9.,p.y*900.))*.5; float sheen=exp(-pow(length((p-uLight)*vec2(.7,1.)),2.)*.75); vec3 plate=uPlate*(.62+.95*sheen)*(.94+.12*brush); plate+=uPlate*w*w*.34*uVib*(.6+.4*sin(uT*46.)); plate*=1.-.34*smoothstep(.6,1.25,length(p/uAsp));
  float sh=0.; for(int i=1;i<=4;i++) sh+=H(uv+vec2(-1.7,2.3)*px*float(i)); plate*=1.-min(sh*.17,.52);
  float gx=H(uv+vec2(px.x,0.))-H(uv-vec2(px.x,0.)),gy=H(uv+vec2(0.,px.y))-H(uv-vec2(0.,px.y)); vec3 n=normalize(vec3(-gx*2.4,-gy*2.4,.62)); float lit=max(0.,dot(n,normalize(vec3(-.62,.72,.5)))); float tone=d.g/max(d.r,.001);
  vec3 sand=mix(vec3(.98,.58,.27),vec3(1.,.9,.7),tone*.75+.12); sand*=.42+1.02*lit; sand+=vec3(.9,.7,.5)*pow(h1(floor(uv*uRes/uPx)),26.)*.55;
  vec3 col=mix(plate,sand,smoothstep(.1,.62,h)); o=vec4(pow(col,vec3(.94)),1.); }`);
const dotVao = gl.createVertexArray(); let vw, vh, asp, dpr, A, B, dens, aims = {}; const jobs = [];
function seed() { const d = new Float32Array(COUNT * 4); for (let i = 0; i < COUNT; i++) { d[i * 4] = ((i / S | 0) / S * 2 - 1 + Math.random() * .01) * asp[0]; d[i * 4 + 1] = (Math.random() * 2 - 1) * asp[1]; d[i * 4 + 2] = Math.random(); } return d; }
const f32 = (data) => GLK.tex(gl, { data, w: S, h: S, internal: gl.RGBA32F, format: gl.RGBA, type: gl.FLOAT }, { filter: gl.NEAREST });
function wrap(data) { const t = f32(data), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { tex: t, fb, w: S, h: S }; }
// Give every grain a place inside a drawing. Grains keep to their own part of the plate, so the move reads as a flow and not as static.
function aim(draw) {
  const k = Math.min(1, 900 / vw), W = Math.round(vw * k), Hh = Math.round(vh * k), c = GLK.canvas(W, Hh), x = c.getContext('2d', { willReadFrequently: true }); x.scale(k, k); draw(x); const d = x.getImageData(0, 0, W, Hh).data; let list = []; for (let i = 0; i < W; i++) for (let j = 0; j < Hh; j++) { const a = d[(j * W + i) * 4 + 3]; if (a > 110) list.push(j * W + i); } const M = list.length, out = new Float32Array(COUNT * 4); if (!M) return f32(seed());
  const loose = .035; for (let col = 0; col < S; col++) { const a = Math.floor(col / S * M), b = Math.max(a + 1, Math.floor((col + 1) / S * M)), part = list.slice(a, b).sort((p, q) => p - q), n = part.length; for (let r = 0; r < S; r++) { const v = part[Math.min(n - 1, Math.floor((r + Math.random()) / S * n))], i = (r * S + col) * 4; let X = (v % W + Math.random()) / W, Y = (Math.floor(v / W) + Math.random()) / Hh; if (Math.random() < loose) { const z = Math.pow(Math.random(), 2) * .1; X += (Math.random() - .5) * z; Y += (Math.random() - .5) * z; } out[i] = (X * 2 - 1) * asp[0]; out[i + 1] = (1 - Y * 2) * asp[1]; } }
  return f32(out);
}
const fit = (s, font, w, h, cx, cy) => (x) => { x.font = font.replace('$', 200); const m = x.measureText(s), W = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, Hh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, k = Math.min(w / W, h / Hh); x.save(); x.translate(cx - W * k / 2, cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 * k); x.scale(k, k); if (font.includes('Tifinagh')) { x.lineWidth = 17; x.lineJoin = x.lineCap = 'round'; x.strokeText(s, m.actualBoundingBoxLeft, 0); } x.fillText(s, m.actualBoundingBoxLeft, 0); x.restore(); };
function figures() {
  const t = vw < vh, K = "800 $px 'Kufam'", T = "400 $px 'Noto Sans Tifinagh'"; const W = vw * (t ? .88 : .86), mid = t ? vh * .42 : vh * .47;
  const logos = (x) => $$('#logos i').forEach((e) => { const r = e.getBoundingClientRect(), p = e.closest('.pin').getBoundingClientRect(), s = Math.min(r.width * .8, r.height * .8); x.save(); x.translate(r.left + r.width / 2 - s / 2, r.top - p.top + r.height / 2 - s / 2); x.scale(s / 24, s / 24); x.fill(new Path2D(LOGOS[e.dataset.id].d)); x.restore(); });
  return { hero: fit('Elias', K, W, vh * .52, vw / 2, t ? vh * .33 : vh * .37), logos, ar: fit('أهلا', K, W * .8, vh * .56, vw / 2, mid), zgh: fit('ⴰⵣⵓⵍ', T, W * .9, vh * .42, vw / 2, mid), fr: fit('Salut', K, W, vh * .56, vw / 2, mid), en: fit('Hello', K, W, vh * .56, vw / 2, mid) };
}
function size(first) {
  vw = document.documentElement.clientWidth; vh = innerHeight; asp = vw > vh ? [vw / vh, 1] : [1, vh / vw]; dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.5); cv.width = vw * dpr; cv.height = vh * dpr; if (dens) dens.free(); dens = GLK.target(gl, cv.width, cv.height, 'rg');
  if (first) { const d = seed(); A = wrap(d); B = wrap(d); } for (const k in aims) gl.deleteTexture(aims[k]); aims = {}; aims.all = f32(seed()); const F = figures(); jobs.length = 0; for (const k in F) jobs.push([k, F[k]]); need(cur.name);
}
const need = (k) => { const i = jobs.findIndex((j) => j[0] === k); if (i >= 0) { const [n, d] = jobs.splice(i, 1)[0]; aims[n] = aim(d); } };

// ---------- sound: a bowed plate, only ever started by the visitor ----------
let ac = null, out, voices = [], muted = false; function audio() { if (ac) { ac.resume(); return; } ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; out.connect(f); f.connect(ac.destination); const len = ac.sampleRate * 1.6, ir = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); } const rv = ac.createConvolver(); rv.buffer = ir; const w = ac.createGain(); w.gain.value = .35; f.connect(rv); rv.connect(w); w.connect(ac.destination); voices = [[1, 'sine', .5], [1.004, 'triangle', .22], [2.01, 'sine', .2], [2.76, 'sine', .11], [5.4, 'sine', .035]].map(([k, t, g]) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = t; a.gain.value = g; o.connect(a); a.connect(out); o.start(); return { o, k }; }); }
const pitch = (n, m) => 52 * Math.pow(n * n + m * m, .56); function tone(level, n, m) { if (!ac) return; const t = ac.currentTime; out.gain.setTargetAtTime(muted ? 0 : level * .26, t, level > .01 ? .05 : .35); if (n) voices.forEach((v) => v.o.frequency.setTargetAtTime(pitch(n, m) * v.k, t, .035)); }

// ---------- what the sand should be doing ----------
const lenis = reduce.matches ? null : new Lenis({ lerp: .1 }); window.lenis = lenis; const secs = $$('section'); const parse = (f) => (/^\d/.test(f) ? { name: f, mode: f.split(',').map(Number) } : { name: f });
let spread = false, cur = { name: 'hero' }, shown = [1, 2], vib = 0, energy = 2.2, bow = null, bowV = 0, free = 0, lastY = scrollY, aimK = 1, plate = hex(secs[0].dataset.plate), quiet = 0, frame = 0;
const modeAt = (x, y) => { const a = 1 + Math.round(clamp(x / vw) * 8), b = 2 + Math.round((1 - clamp(y / vh)) * 10); return a === b ? [a, b + 1] : [a, b]; };
cv.addEventListener('pointerdown', (e) => { if (e.button) return; audio(); bow = { x: e.clientX, y: e.clientY }; bowV = .5; free = 3; cur.play = modeAt(e.clientX, e.clientY); if (e.pointerType === 'mouse') cv.setPointerCapture(e.pointerId); tone(.55, ...cur.play); });
cv.addEventListener('pointermove', (e) => { if (!bow) return; const d = Math.hypot(e.clientX - bow.x, e.clientY - bow.y); bow = { x: e.clientX, y: e.clientY }; bowV = Math.min(1, bowV + d * .012); free = 3; cur.play = modeAt(e.clientX, e.clientY); tone(.35 + bowV * .65, ...cur.play); });
const lift = () => { if (bow) { bow = null; tone(0); } }; for (const n of ['pointerup', 'pointercancel']) addEventListener(n, lift); let step = 0; const TUNE = [[2, 5], [3, 5], [4, 7], [3, 8], [5, 9], [2, 7], [6, 9], [1, 6]];
$('#play').addEventListener('click', () => { audio(); cur.play = TUNE[step++ % TUNE.length]; free = 3.4; bowV = 1; tone(.8, ...cur.play); clearTimeout($('#play').t); $('#play').t = setTimeout(() => tone(0), 900); });
$('#mute').addEventListener('click', (e) => { muted = !muted; e.target.textContent = muted ? 'Turn sound on' : 'Turn sound off'; if (muted) tone(0); });

await document.fonts.ready; await Promise.all([["800 40px 'Kufam'", 'Elias أهلا'], ["400 40px 'Noto Sans Tifinagh'", 'ⴰⵣⵓⵍ']].map((a) => document.fonts.load(...a))); size(true); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { size(); energy = 2; quiet = 0; }, 160); });
function stepSim(dt, t, boxes, mode) { simP.set({ uPos: A, uAim: spread ? aims.all : aims[cur.name] || aims.hero, uMode: mode, uAsp: asp, uT: t % 50, uDt: dt, uVib: vib, uAimK: aimK, uBox: boxes.flat, uN: boxes.n, uBow: bow ? [(bow.x / vw * 2 - 1) * asp[0], (1 - bow.y / vh * 2) * asp[1], 0, bowV] : [0, 0, 0, 0] }).draw(B);[A, B] = [B, A]; }
GLK.loop((dt, t) => {
  lenis && lenis.raf(performance.now()); const y = scrollY, dy = Math.abs(y - lastY); lastY = y; let k = 0; secs.forEach((s, i) => { if (y > s.offsetTop - vh * .5) k = i; }); const want = parse(secs[k].dataset.fig);
  if (want.name !== cur.name) { cur = { ...want }; energy = 2.4; need(cur.name); secs.forEach((s, i) => s.classList.toggle('on', i === k)); } else if (jobs.length && frame % 12 === 0) need(jobs[0][0]); frame++;
  free = Math.max(0, free - (bow ? 0 : dt)); bowV = damp(bowV, bow ? .3 : 0, 3, dt); if (free > 0 && !bow && free < .1) energy = 2.2; energy = Math.max(0, energy - dt * .72);
  const playing = free > 0 && cur.play, mode = playing ? cur.play : cur.mode || shown; if (!playing && cur.mode) shown = cur.mode; spread = cur.mode && !playing && energy > 1.35; aimK = playing ? 0 : cur.mode && !spread ? 0 : 1; // the plate either rings on a note or settles into a drawing
  vib = clamp(Math.min(1, energy * 1.4) + (playing ? .55 + bowV * .9 : 0) + Math.min(.5, dy * .012), 0, 1.7);
  const rects = $$('.keep').filter((e) => !e.closest('.say:not(.on)')).map((e) => e.getBoundingClientRect()).filter((r) => r.bottom > -20 && r.top < vh + 20 && r.width).slice(0, 6), flat = new Float32Array(24); const m = small ? 8 : 16; rects.forEach((r, i) => flat.set([((r.left + r.width / 2) / vw * 2 - 1) * asp[0], (1 - (r.top + r.height / 2) / vh * 2) * asp[1], (r.width / 2 + m) / vw * 2 * asp[0], (r.height / 2 + m) / vh * 2 * asp[1]], i * 4));
  const P = hex(secs[k].dataset.plate), moved = P.some((v, i) => Math.abs(v - plate[i]) > .002); plate = plate.map((v, i) => damp(v, P[i], 3.2, dt)); quiet = vib > .001 || dy || moved ? 0 : quiet + 1; if (quiet > 3 && window.READY) return;
  if (small) rects.forEach((r, i) => { flat[i * 4] = 0; flat[i * 4 + 2] = asp[0] * 1.2; }); const box = { flat, n: aimK && !spread ? 0 : rects.length }; /* sand on its way to a drawing may slide under the words */ if (reduce.matches && energy > 0) { vib = 1.4; if (cur.mode && !playing) { spread = true; aimK = 1; for (let i = 0; i < 40; i++) stepSim(.03, t + i * .53, { flat, n: 0 }, mode); spread = false; aimK = 0; box.n = rects.length; } for (let i = 0; i < (aimK ? 110 : 170); i++) stepSim(.03, t + i * .37, box, mode); energy = 0; vib = 0; } else { stepSim(dt, t, box, mode); if (vib > .5) stepSim(dt * .7, t + 9.3, box, mode); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, dens.fb); gl.viewport(0, 0, dens.w, dens.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); dotP.set({ uPos: A, uAsp: asp, uSize: (small ? 1.5 : 1.75) * dpr, uS: S }); gl.bindVertexArray(dotVao); gl.drawArrays(gl.POINTS, 0, COUNT); gl.bindVertexArray(null); gl.disable(gl.BLEND);
  lookP.set({ uD: dens, uRes: [cv.width, cv.height], uAsp: asp, uMode: mode, uLight: [-.55 * asp[0], .5 * asp[1]], uPlate: plate, uVib: reduce.matches ? 0 : vib, uT: t, uAimK: aimK, uPx: dpr }).draw(null); window.READY = true;
});
