import { patches, SIZE } from './scene.js';
const { clamp, mix, smooth, hex, damp, reduce } = GLK; const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LOGO_OF = { React: 'react', TypeScript: 'ts', FastAPI: 'fastapi', PostgreSQL: 'postgres' };

// ---------- the poster of each viewpoint, first as ordinary HTML ----------
$('#top').insertAdjacentHTML('afterend', PROJECTS.map((p, i) => `<section class="shot work ${i % 2 ? 'flip' : ''}" id="${p.id}" data-name="${p.name}">
  <live-screen project="${p.id}" eager></live-screen>
  <div class="txt"><h2 class="p">${p.name}</h2><p class="p what">${p.what}</p><p class="p">${p.text}</p>${p.soon ? '' : `<div class="stack" role="img" aria-label="Built with ${p.stack.join(', ')}">${p.stack.map((s) => `<i data-logo="${LOGO_OF[s]}"></i>`).join('')}</div>`}<a class="p pill" href="${p.url}"${p.soon ? '' : ' target="_blank" rel="noopener"'}>${p.soon ? 'Tell me when it’s ready' : 'Visit the site'}</a></div></section>`).join(''));
const STACK = ['html', 'css', 'js', 'ts', 'tailwind', 'react', 'figma', 'php', 'python', 'cpp', 'mysql', 'postgres', 'oracle', 'linux', 'bash', 'git', 'github', 'claude', 'leetcode', 'gsap', 'three'];
$('#logos').innerHTML = STACK.map((k) => `<li><i data-logo="${k}"></i><span class="p">${LOGOS[k].name}</span></li>`).join('');
$$('[data-mail]').forEach((a) => (a.href = `mailto:${PROFILE.email}`)); $$('[data-git]').forEach((a) => (a.href = PROFILE.github));

// paper: colour of the plaster. sky: colour of the shadows. ink: painted text. yaw in degrees around the building.
const LOOK = [
  { yaw: 14, paper: '#fff6ef', sky: '#a99ee8', sun: 1.0, ink: '#ff3417', body: '#17070c' },
  { yaw: 58, paper: '#ffc3d6', sky: '#c06fb4', sun: 1.0, ink: '#8d1244', body: '#4a0a28', a: '#e02663', b: '#fff4f0' },
  { yaw: 104, paper: '#eef0ea', sky: '#8fa3b8', sun: 1.0, ink: '#17181a', body: '#17181a', a: '#17181a', b: '#b9bdb4' },
  { yaw: 152, paper: '#8fd9cf', sky: '#4f8f9a', sun: 1.0, ink: '#0b3a3a', body: '#0b3a3a', a: '#0b3a3a', b: '#eafff9' },
  { yaw: 204, paper: '#cdb8ff', sky: '#5a3f9e', sun: .95, ink: '#2b1466', body: '#2b1466', a: '#2b1466', b: '#f4eeff' },
  { yaw: 250, paper: '#ffc814', sky: '#e07a1c', sun: 1.02, ink: '#17120a', body: '#17120a', band: '#fff4d6' },
  { yaw: 296, paper: '#18a86e', sky: '#075c56', sun: 1.05, ink: '#ffffff', body: '#ffffff', light: 1 },
  { yaw: 346, paper: '#ff4a26', sky: '#b01c3c', sun: 1.06, ink: '#ffffff', body: '#ffffff', band: '#1c0710' },
].map((l) => ({ ...l, P: hex(l.paper).map((x) => x ** 2.2), S: hex(l.sky).map((x) => x ** 2.2) }));
const shots = $$('.shot'), N = shots.length;
$('#dots').innerHTML = shots.map((s) => `<a href="#${s.id}" aria-label="${s.dataset.name}" title="${s.dataset.name}"></a>`).join('');

// ---------- matrices ----------
const persp = (fy, a, n, f) => { const t = 1 / Math.tan(fy / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; };
const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const orbit = ({ yaw, pitch, dist, tx = 0, ty = 0, tz = 0 }) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), R = [cy, 0, -sy], U = [-sy * sp, cp, -cy * sp], B = [sy * cp, sp, cy * cp], e = [tx + B[0] * dist, ty + B[1] * dist, tz + B[2] * dist], d = (v) => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]); return [R[0], U[0], B[0], 0, R[1], U[1], B[1], 0, R[2], U[2], B[2], 0, d(R), d(U), d(B), 1]; };

const cv = $('#view'), gl = GLK.start(cv, { antialias: true, depth: true }); if (!gl) { window.READY = true; throw new Error('WebGL2 is not available'); }
// ---------- mesh ----------
const verts = []; for (const p of patches) for (const [k, [s, t]] of p.tris.entries()) {
  const n = p.smooth ? p.smooth[s] : p.n; verts.push(...p.o.map((x, i) => x + p.u[i] * s + p.v[i] * t), (p.ax + Math.min(p.w - .5, Math.max(.5, s * p.w))) / SIZE, (p.ay + Math.min(p.h - .5, Math.max(.5, t * p.h))) / SIZE, ...n);
}
// open ground past the baked square, lit like the middle of the plaza at noon
{ const g = patches[0], u = (g.ax + 6) / SIZE, v = (g.ay + 6) / SIZE, q = (x0, z0, x1, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z1], [x1, z0], [x0, z0]].forEach(([x, z]) => verts.push(x, -.01, z, u, v, 0, 1, 0)); const R = 170; q(-R, -R, R, -46); q(-R, 46, R, R); q(-R, -46, -46, 46); q(46, -46, R, 46); }
const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
[[0, 3, 0], [1, 2, 12], [2, 3, 20]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 32, o); }); gl.bindVertexArray(null); const COUNT = verts.length / 8;
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec2 l; layout(location=2) in vec3 n; uniform mat4 uM; out vec3 wp; out vec2 lu; out vec3 nn; void main(){wp=p;lu=l;nn=n;gl_Position=uM*vec4(p,1.);}`;
const depthP = GLK.program(gl, '#version 300 es\nprecision highp float;out vec4 o;void main(){o=vec4(1.);}', VS);
const main = GLK.program(gl, `#version 300 es
precision highp float; precision highp sampler2D; in vec3 wp; in vec2 lu; in vec3 nn; out vec4 o;
uniform sampler2D uLight, uPosA, uPosB, uScrA, uScrB, uDepA, uDepB; uniform mat4 uPA, uPB; uniform vec4 uRA, uRB; uniform float uOnA, uOnB, uSun, uGrain; uniform vec3 uPaper, uSky, uBack;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
// Throw a poster from its viewpoint onto whatever that viewpoint can see. Returns premultiplied paint, and how much it glows on its own.
vec4 throwOn(mat4 M, sampler2D pos, sampler2D scr, sampler2D dep, vec4 R, float on, inout float glow){
  if(on<=0.) return vec4(0.); vec4 c=M*vec4(wp,1.); if(c.w<=0.) return vec4(0.); vec3 q=c.xyz/c.w*.5+.5;
  vec2 g=fwidth(q.xy); if(q.x<=.0||q.x>=1.||q.y<=.0||q.y>=1.) return vec4(0.);
  vec2 e1=vec2(1./1536.,0.); float d=max(texture(dep,q.xy).r,max(max(texture(dep,q.xy+e1).r,texture(dep,q.xy-e1).r),max(texture(dep,q.xy+e1.yx).r,texture(dep,q.xy-e1.yx).r))); float vis=smoothstep(.0009,.0002,q.z-d); if(vis<=0.) return vec4(0.);
  vec4 k=texture(pos,q.xy); vec2 s=(q.xy-R.xy)/R.zw; if(R.z>0.){ vec2 e=fwidth(s); float in_=smoothstep(-e.x,e.x,s.x)*smoothstep(-e.x,e.x,1.-s.x)*smoothstep(-e.y,e.y,s.y)*smoothstep(-e.y,e.y,1.-s.y); vec4 z=vec4(texture(scr,clamp(s,0.,1.)).rgb,1.); k=mix(k,z,in_); glow=max(glow,in_*vis); }
  float w=vn(wp.xz*.55+wp.y*.7)*.75+vn(wp.xz*2.7+wp.yy*3.)*.25; float a=smoothstep(w-.06,w+.06,on*1.14-.07); return k*vis*a;
}
void main(){
  vec3 L=texture(uLight,lu).rgb; float sun=L.r, sky=L.g, bo=L.b/1.4; float gr=vn(wp.xz*38.+wp.y*41.)*.5+vn(wp.xz*9.+wp.y*8.)*.5;
  vec3 light=vec3(1.,.95,.88)*sun*1.05*uSun+uSky*(sky*.62+.05)+uPaper*bo*.42; vec3 col=uPaper*light*(.955+.09*gr);
  float glow=0.; vec4 a=throwOn(uPA,uPosA,uScrA,uDepA,uRA,uOnA,glow), b=throwOn(uPB,uPosB,uScrB,uDepB,uRB,uOnB,glow); vec4 k=b+a*(1.-b.a);
  float lum=dot(light,vec3(.3,.55,.15)); vec3 paintLight=mix(mix(light,vec3(lum),.6)*.68+.42, vec3(.72+.3*smoothstep(.1,.9,lum)), glow); float far=smoothstep(26.,46.,length(wp.xz)); col=mix(col,uBack,far); k*=1.-smoothstep(90.,150.,length(wp.xz)); col=mix(col, pow(k.rgb/max(k.a,.001),vec3(2.2))*paintLight, k.a);
  col*=1.34; col/=pow(1.+pow(col,vec3(5.)),vec3(.2)); col=pow(col,vec3(1./2.2)); o=vec4(col+(h2(gl_FragCoord.xy)-.5)*.012,1.);
}`, VS);
const light = GLK.tex(gl, await GLK.image('light.webp'), { flip: false });

// ---------- posters: HTML layout painted onto a canvas, then thrown on the walls ----------
let vw = 1, vh = 1, dpr = 1, aspect = 1, FOV = .72, cams = [];
const poster = shots.map(() => null), depth = shots.map(() => null);
const screens = shots.map((s) => { const el = $('live-screen', s); if (!el) return null; const c = GLK.canvas(8, 8); return { el, c, x: c.getContext('2d'), img: el.querySelector('img'), at: -1, tex: null, rect: [0, 0, 0, 0] }; });
function bars(seed) { return (c, w, h, l) => { let r = seed; const next = () => (r = (r * 16807) % 2147483647) / 2147483647, t = Math.max(w, h) * .052; for (let y = t * .6; y < h; y += t * 1.75) for (let x = -next() * t * 3; x < w;) { const n = t * (1.6 + next() * 6); c.fillStyle = next() < .24 ? l.b : l.a; c.fillRect(x, y, n, t); x += n + t * .55; } }; }
const SHAPE = {
  crochet(c, w, h, l, R) { const x = R.x + (w > h ? -w * .02 : R.w * .5), y = w > h ? h * .3 : h * .56, r = Math.max(w, h) * .43; for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? l.b : l.a; c.beginPath(); c.arc(x, y, r * (1 - i / 9), 0, 7); c.fill(); } },
  // lines somebody has blacked out, big enough to cover a wall
  soon1: bars(3), soon2: bars(11), soon3: bars(23),
};
function drawLogo(c, id, r, k, col) { const s = Math.min(r.width, r.height) * k; if (!s) return; c.save(); c.translate((r.left + r.width / 2) * k - s / 2, (r.top + r.height / 2) * k - s / 2); c.scale(s / 24, s / 24); c.fillStyle = col; c.fill(new Path2D(LOGOS[id].d)); c.restore(); }
function paint(i) {
  const s = shots[i], l = LOOK[i], k = Math.min(Math.max(dpr, 1.25), 1.75), c = GLK.canvas(vw * k, vh * k), x = c.getContext('2d'), w = c.width, h = c.height; const sc = screens[i]; let R = { x: 0, y: 0, w: 0, h: 0 };
  if (sc) { const r = sc.el.getBoundingClientRect(); R = { x: r.left * k, y: r.top * k, w: r.width * k, h: r.height * k }; sc.rect = [r.left / vw, 1 - r.bottom / vh, r.width / vw, r.height / vh]; sc.c.width = R.w; sc.c.height = R.h; sc.at = -1; }
  if (SHAPE[s.id]) { SHAPE[s.id](x, w, h, l, R); const t = $('.txt', s).getBoundingClientRect(), m = vw > vh ? 1.6 * vw / 100 : 4 * vw / 100; x.fillStyle = l.panel || l.paper; x.fillRect((t.left - m) * k, (t.top - m) * k, (t.width + 2 * m) * k, (t.height + 2 * m) * k); x.fillStyle = l.ink; x.fillRect(R.x - 10 * k, R.y - 10 * k, R.w + 20 * k, R.h + 20 * k); }
  $$('[data-band]', s).forEach((e) => { const r = e.getBoundingClientRect(), m = Math.max(18, vw * .02); x.fillStyle = l.band || l.ink; x.fillRect(0, (r.top - m) * k, w, h); });
  $$('.pill', s).forEach((a) => { const r = a.getBoundingClientRect(); x.beginPath(); x.roundRect(r.left * k, r.top * k, r.width * k, r.height * k, r.height * k / 2); const end = s.id === 'contact'; if (a.classList.contains('ghost')) { x.lineWidth = 2.5 * k; x.strokeStyle = l.body; x.stroke(); } else { x.fillStyle = end ? '#ff4a26' : l.panel ? '#e4212c' : l.ink; x.fill(); } });
  GLK.paintText(x, $$('.p', s), 0, 0, k, (el) => (el.closest('.pill') ? (el.closest('.ghost') || l.panel ? l.body : el.closest('#contact') ? '#1c0710' : l.paper) : /^H\d|^B$/.test(el.tagName) ? l.ink : l.body));
  $$('[data-logo]', s).forEach((e) => drawLogo(x, e.dataset.logo, e.getBoundingClientRect(), k, e.closest('.work') ? l.body : l.ink));
  poster[i] = GLK.tex(gl, c, { tex: poster[i], pre: true, mip: true });
}
function feed(i, force) { const s = screens[i]; if (!s || !s.img.complete || !s.img.naturalWidth) return; const v = s.el.view, k = s.img.naturalWidth / Math.max(1, v.clientWidth), y = v.scrollTop; if (!force && Math.abs(y - s.at) < .25) return; s.at = y; s.x.drawImage(s.img, 0, y * k, s.img.naturalWidth, v.clientHeight * k, 0, 0, s.c.width, s.c.height); s.tex = GLK.tex(gl, s.c, { tex: s.tex }); }
function depthOf(i) {
  if (!depth[i]) { const n = 1536, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, n, n); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); depth[i] = { tex: t, fb, n, fresh: false }; }
  const d = depth[i]; if (!d.fresh) { gl.bindFramebuffer(gl.FRAMEBUFFER, d.fb); gl.viewport(0, 0, d.n, d.n); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); depthP.set({ uM: cams[i].M }); gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, COUNT); gl.bindVertexArray(null); gl.disable(gl.POLYGON_OFFSET_FILL); d.fresh = true; }
  return d.tex;
}

function size() {
  vw = innerWidth; vh = innerHeight; dpr = Math.min(devicePixelRatio || 1, 1.75); aspect = vw / vh; cv.width = vw * dpr; cv.height = vh * dpr;
  const tall = aspect < 1; FOV = tall ? .86 : .7;
  cams = LOOK.map((l, i) => { const c = { yaw: l.yaw * Math.PI / 180, pitch: tall ? .5 : .47, dist: tall ? 34 : 25.5 + (i % 2) * 1.5, tx: 0, ty: tall ? 1.6 : 2.6, tz: 0 }; return { ...c, M: mul(persp(FOV, aspect, 4, 120), orbit(c)) }; });
  depth.forEach((d) => d && (d.fresh = false)); shots.forEach((_, i) => paint(i)); screens.forEach((_, i) => feed(i, true));
  document.body.style.height = `${(N - 1) * STEP * vh + vh}px`; window.lenis?.resize?.();
}
const STEP = 1.9, HOLD = .3; // screens of scrolling between viewpoints, and the share of it spent standing still

// ---------- walking ----------
const lenis = reduce.matches ? null : new Lenis({ lerp: .085 }); window.lenis = lenis;
const goTo = (i) => { const y = i * STEP * innerHeight; lenis ? lenis.scrollTo(y, { duration: 1.4 + .25 * Math.abs(i - pos), lock: false }) : scrollTo(0, y); };
$$('#dots a').forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); goTo(i); history.replaceState(null, '', a.hash); }));
shots.forEach((s, i) => s.addEventListener('focusin', () => { if (Math.abs(pos - i) > .3) goTo(i); }));
let pos = 0, side = 0, lift = 0, tSide = 0, tLift = 0, grab = null, px = 0, py = 0, idle = 9, intro = reduce.matches ? 1 : 0, lastOn = -1;
addEventListener('pointermove', (e) => { if (grab) { tSide = clamp(grab.s - (e.clientX - grab.x) / innerWidth * 2.6, -1.9, 1.9); tLift = clamp(grab.l + (e.clientY - grab.y) / innerHeight * .9, -.42, .5); grab.moved = Math.hypot(e.clientX - grab.x, e.clientY - grab.y) > 6; if (grab.moved) $('#hint').classList.add('off'); } else if (e.pointerType === 'mouse') { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; idle = 0; } });
addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('a,live-screen,#dots')) return; grab = { x: e.clientX, y: e.clientY, s: tSide, l: tLift }; document.documentElement.style.cursor = 'grabbing'; document.documentElement.style.userSelect = document.documentElement.style.webkitUserSelect = 'none'; });
const drop = () => { grab = null; tSide = tLift = 0; document.documentElement.style.cursor = ''; }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
const ease = (t) => (t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2), soft = (t) => t * t * (3 - 2 * t), lerp3 = (a, b, t) => a.map((x, i) => mix(x, b[i], t));

await document.fonts.ready; await Promise.all([["800 40px 'Host Grotesk'", 'Elias'], ["800 40px 'Noto Kufi Arabic'", 'العربية'], ["400 40px 'Noto Sans Tifinagh'", 'ⵜⴰⵎⴰⵣⵉⵖⵜ']].map((a) => document.fonts.load(...a)));
size(); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(size, 120); });
screens.forEach((s, i) => s && s.img.decode().then(() => feed(i, true)).catch(() => {}));

GLK.loop((dt, t) => {
  lenis && lenis.raf(performance.now()); pos = clamp(scrollY / (STEP * innerHeight), 0, N - 1); const a = Math.min(N - 2, Math.floor(pos)), f = pos - a; idle += dt;
  let m = clamp((f - HOLD / 2) / (1 - HOLD)); if (reduce.matches) m = f < .5 ? 0 : 1; const e = soft(m), A = cams[a], B = cams[a + 1], air = Math.sin(Math.PI * m);
  if (intro < 1) intro = Math.min(1, intro + dt / 3.1); const iu = 1 - ease(clamp(intro * 1.12 - .12));
  const follow = idle < 1.4 && !grab && !reduce.matches ? 1 : 0; side = damp(side, tSide + (grab ? 0 : px * .035 * follow), grab ? 9 : 3.6, dt); lift = damp(lift, tLift - (grab ? 0 : py * .018 * follow), grab ? 9 : 3.6, dt);
  const c = { yaw: mix(A.yaw, B.yaw, e) + side - iu * 1.15, pitch: clamp(mix(A.pitch, B.pitch, e) - air * .3 + lift - iu * .34, .05, 1.35), dist: mix(A.dist, B.dist, e) - air * (aspect < 1 ? 9 : 6.5) - iu * 7 + Math.abs(side) * 1.5, tx: 0, ty: mix(A.ty, B.ty, e) + air * 1.2, tz: 0 };
  const near = m < .5 ? a : a + 1, still = Math.min(m, 1 - m) < .02 && Math.abs(side) < .12 && iu < .02;
  const on = still ? near : -1; if (on !== lastOn) { shots.forEach((s, i) => s.classList.toggle('on', i === on)); lastOn = on; }
  $$('#dots a').forEach((d, i) => (i === near ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'))); $('#dots').classList.toggle('light', !!LOOK[near].light); if (pos > .2) $('#hint').classList.add('off');
  feed(a); feed(a + 1); const dA = depthOf(a), dB = depthOf(a + 1);
  const P = lerp3(LOOK[a].P, LOOK[a + 1].P, e), S = lerp3(LOOK[a].S, LOOK[a + 1].S, e), back = P.map((x, i) => x * (.8 + S[i] * .56));
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); const bg = back.map((x) => { x *= 1.34; return (x / (1 + x ** 5) ** .2) ** (1 / 2.2); }); gl.clearColor(...bg, 1); gl.enable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  main.set({ uM: mul(persp(FOV, aspect, 1, 160), orbit(c)), uLight: light, uPosA: poster[a], uPosB: poster[a + 1], uScrA: screens[a]?.tex || light, uScrB: screens[a + 1]?.tex || light, uDepA: dA, uDepB: dB, uPA: A.M, uPB: B.M, uRA: screens[a]?.tex ? screens[a].rect : [0, 0, 0, 0], uRB: screens[a + 1]?.tex ? screens[a + 1].rect : [0, 0, 0, 0], uOnA: 1 - smooth(.62, .97, m), uOnB: smooth(.03, .38, m), uSun: mix(LOOK[a].sun, LOOK[a + 1].sun, e), uPaper: P, uSky: S, uBack: back });
  gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, COUNT); gl.bindVertexArray(null); window.READY = true;
});
