const { clamp, mix, smooth, hex, damp, reduce } = GLK; const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LOGO_OF = { React: 'react', TypeScript: 'ts', FastAPI: 'fastapi', PostgreSQL: 'postgres' };
$('#work').outerHTML = PROJECTS.map((p, i) => `<section class="job ${i % 2 ? 'flip' : ''} ${i > 2 ? 'deepish' : ''}" id="${p.id}" data-name="${p.name}"><live-screen project="${p.id}" eager></live-screen><div class="txt"><h2 class="p">${p.name}</h2><p class="p what">${p.what}</p><p class="p">${p.text}</p>${p.soon ? '' : `<div class="stack" role="img" aria-label="Built with ${p.stack.join(', ')}">${p.stack.map((s) => `<i data-logo="${LOGO_OF[s]}"></i>`).join('')}</div>`}<a class="p pill" href="${p.url}"${p.soon ? '' : ' target="_blank" rel="noopener"'}>${p.soon ? 'Tell me when it’s ready' : 'Visit the site'}</a></div></section>`).join('');
$$('[data-mail]').forEach((a) => (a.href = `mailto:${PROFILE.email}`)); $$('[data-git]').forEach((a) => (a.href = PROFILE.github));

// ---------- things that float ----------
const BOARDS = ['html', 'css', 'js', 'ts', 'tailwind', 'react', 'figma', 'php', 'python', 'cpp', 'mysql', 'postgres', 'oracle', 'linux', 'bash', 'git', 'github', 'claude', 'leetcode'];
const FOAM = ['#ff5a3c', '#ffd23f', '#ff8fb8', '#ffffff', '#b8f04a', '#ff9a2e'];
$('#boards').innerHTML = BOARDS.map((k, i) => `<i class="float" data-kind="board" data-id="${k}" data-c="${FOAM[(i * 5 + (i / 6 | 0)) % 6]}" aria-hidden="true"></i>`).join('') + `<p style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">${BOARDS.map((k) => LOGOS[k].name).join(', ')}</p>`;
const seg = (n, r0, r1, cols) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, P = (r, t) => `${50 + Math.cos(t) * r} ${50 + Math.sin(t) * r}`; return `<path fill="${cols[i % cols.length]}" d="M${P(r0, a)}L${P(r1, a)}A${r1} ${r1} 0 0 1 ${P(r1, b)}L${P(r0, b)}A${r0} ${r0} 0 0 0 ${P(r0, a)}Z"/>`; }).join('');
const ART = {
  ring: () => `<svg viewBox="0 0 100 100">${seg(8, 24, 49, ['#ff4a3a', '#fff'])}<circle cx="50" cy="50" r="36.5" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="25" stroke-dasharray="60 170" transform="rotate(10 50 50)"/><path d="M18 34A36 36 0 0 1 48 13.500" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" opacity=".9"/></svg>`,
  ball: () => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="#fff"/>${['#ff4a3a', '#ffd23f', '#1f6bff'].map((c, i) => `<path fill="${c}" d="M44 40Q${20} ${14} 26 7A49 49 0 0 1 64 3Q58 20 50 38Z" transform="rotate(${i * 120} 50 50)"/>`).join('')}<circle cx="47" cy="44" r="8" fill="#fff"/><path d="M50 99A49 49 0 0 0 99 50Q84 86 50 99Z" fill="#04245c" opacity=".16"/><path d="M14 36Q20 20 34 13" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`,
  lilo: () => `<svg viewBox="0 0 100 44"><rect x=".5" y=".5" width="99" height="43" rx="9" fill="#ff8fb8"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="24" y="${3 + i * 7.800}" width="73" height="6" rx="3" fill="${i % 2 ? '#fff' : '#ffd23f'}"/>`).join('')}<rect x="4" y="4" width="16" height="36" rx="7" fill="#fff"/><path d="M26 41H94" stroke="#7a1744" stroke-opacity=".25" stroke-width="2" stroke-linecap="round"/></svg>`,
  duck: () => `<svg viewBox="0 0 100 100"><path d="M50 4C80 4 95 34 95 60C95 84 76 97 50 97C24 97 5 84 5 60C5 34 20 4 50 4Z" fill="#ffd21f"/><path d="M22 52Q18 80 40 88Q34 70 40 50ZM78 52Q82 80 60 88Q66 70 60 50Z" fill="#f2b400"/><circle cx="50" cy="34" r="23" fill="#ffe04a"/><path d="M40 16Q50 4 60 16Q50 20 40 16Z" fill="#ff7a1f"/><circle cx="41" cy="27" r="3.600" fill="#06205c"/><circle cx="59" cy="27" r="3.600" fill="#06205c"/><path d="M50 92L58 99H42Z" fill="#f2b400"/></svg>`,
  board: (e) => { const w = /#ff5a3c/.test(e.dataset.c) ? '#fff' : '#06205c'; return `<svg viewBox="0 0 80 110"><path d="M40 1C66 1 79 20 79 44V98Q79 109 68 109H12Q1 109 1 98V44C1 20 14 1 40 1Z" fill="${e.dataset.c}"/><path d="M1 90V98Q1 109 12 109H68Q79 109 79 98V90Q79 100 68 100H12Q1 100 1 90Z" fill="#04245c" opacity=".18"/><path d="M12 38Q15 15 38 11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/><g transform="translate(17 33) scale(1.917)" fill="${w}"><path d="${LOGOS[e.dataset.id].d}"/></g></svg><span>${LOGOS[e.dataset.id].name}</span>`; },
};
const floats = $$('.float').map((e) => { e.innerHTML = ART[e.dataset.kind](e); return { e, kind: e.dataset.kind, x: 0, y: 0, vx: 0, vy: 0, a: Math.random() * 6, va: 0, hx: 0, hy: 0, r: 40, sec: e.closest('section'), ph: Math.random() * 9 }; });

const cv = $('#water'), gl = GLK.start(cv); if (!gl) { window.READY = true; throw new Error('WebGL2 is not available'); }
const NOISE = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} vec2 h22(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.7));}`;
// ---------- the surface: a height field that keeps its place in the pool while the page scrolls ----------
const simP = GLK.program(gl, `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uW; uniform vec2 uPx, uAsp; uniform float uShift, uDamp; uniform vec4 uDrop[8]; uniform vec4 uSeg; uniform float uPow;
void main(){ vec2 u=uv+vec2(0.,uShift); if(u.y<0.||u.y>1.){o=vec4(0.);return;} vec2 c=texture(uW,u).rg; float s=texture(uW,u+vec2(uPx.x,0.)).r+texture(uW,u-vec2(uPx.x,0.)).r+texture(uW,u+vec2(0.,uPx.y)).r+texture(uW,u-vec2(0.,uPx.y)).r;
  float v=c.g+(s*.25-c.r)*1.55; v*=uDamp; float h=(c.r+v)*.9985; vec2 q=uv*uAsp; for(int i=0;i<8;i++){ float r=uDrop[i].z; if(r>0.){ float d=length(q-uDrop[i].xy*uAsp)/r; h-=uDrop[i].w*exp(-d*d*3.); } }
  if(uPow>0.){ vec2 a=uSeg.xy*uAsp,b=uSeg.zw*uAsp,e=b-a; float t=clamp(dot(q-a,e)/max(dot(e,e),1e-7),0.,1.); float d=length(q-a-e*t)/.026; h-=uPow*exp(-d*d); } o=vec4(clamp(h,-3.,3.),clamp(v,-3.,3.),0.,1.); }`);
// ---------- what you see looking straight down ----------
const poolP = GLK.program(gl, `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uW, uA, uB, uS0, uS1; uniform vec2 uV, uSim; uniform float uY, uH, uStrip, uSh, uT, uNight, uEdge, uTile, uK0, uK1, uStill; uniform vec4 uR0, uR1, uF[24], uLane, uSlide; uniform int uN; uniform vec3 uCol[6];
${NOISE}
vec3 water(float y){ float k=clamp(y/uH,0.,1.)*5.; int i=int(min(k,4.)); return mix(uCol[i],uCol[i+1],smoothstep(0.,1.,k-float(i))); }
float net(vec2 p,float t){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),h=h22(i+g); vec2 r=g+.5+.42*sin(t+6.2831*h)-f; float d=dot(r,r); if(d<a){b=a;a=d;}else if(d<b)b=d; } return sqrt(b)-sqrt(a); }
float caus(vec2 p,float t){ p+=vec2(sin(p.y*1.3+t*.6),cos(p.x*1.1-t*.5))*.28; float a=net(p,t*.9),b=net(p*1.37+4.,-t*.75); return exp(-a*8.5)*.75+exp(-b*8.)*.55+exp(-(a+b)*5.)*.9; }
vec2 swell(vec2 w,float t){ vec2 g=vec2(0.); g+=vec2(.8,.6)*cos(dot(w,vec2(.8,.6))*.021+t*1.1); g+=vec2(-.6,.8)*cos(dot(w,vec2(-.6,.8))*.029+t*1.35); g+=vec2(.2,-.98)*cos(dot(w,vec2(.2,-.98))*.041-t*1.7)*.7; g+=vec2(.95,-.3)*cos(dot(w,vec2(.95,-.3))*.056+t*1.9)*.5; g+=vec2(.5,.86)*cos(dot(w,vec2(.5,.86))*.09+t*2.7)*.3; return g; }
float box(vec2 p,vec4 r,float s){ vec2 c=abs(p-r.xy-r.zw*.5)-r.zw*.5; return 1.-smoothstep(0.,s,max(c.x,c.y)); }
vec4 ground(vec2 f){ float i=(f.y-uStrip*uSh)/uSh; vec2 u=vec2(f.x/uV.x,1.-fract(i)); return i<0.?vec4(0.):i<1.?texture(uA,u):i<2.?texture(uB,u):vec4(0.); }
void main(){ vec2 W=vec2(uv.x*uV.x,(1.-uv.y)*uV.y+uY); float deep=clamp(W.y/uH,0.,1.);
  float hl=texture(uW,uv-vec2(uSim.x,0.)).r,hr=texture(uW,uv+vec2(uSim.x,0.)).r,hd=texture(uW,uv-vec2(0.,uSim.y)).r,hu=texture(uW,uv+vec2(0.,uSim.y)).r; vec2 g=vec2(hr-hl,-(hu-hd));
  float calm=1.-max(box(W,uR0,46.)*uK0,box(W,uR1,46.)*uK1); vec2 sw=swell(W,uT)*uStill; vec2 off=(sw*mix(1.35,2.,deep)+g*mix(150.,260.,deep))*mix(.05,1.,calm); vec2 F=W+off;
  // four swimming lanes, each sliding at its own pace
  if(F.y>uLane.x&&F.y<uLane.x+uLane.y*4.){ int l=int((F.y-uLane.x)/uLane.y); F.x-=uSlide[l]; }
  vec2 T=F/uTile, id=floor(T), q=fract(T); vec2 fw=fwidth(T); float grout=1.-smoothstep(.0,.06+fw.x,q.x)*smoothstep(0.,.06+fw.x,1.-q.x)*smoothstep(0.,.06+fw.x,q.y)*smoothstep(0.,.06+fw.x,1.-q.y); float var=h1(id);
  vec3 wc=water(W.y); vec3 tile=vec3(.93+.13*var); vec3 flr=wc*tile;
  // a mosaic border runs down both walls
  vec2 Q=W+off; float qy=floor(Q.y/uTile); float ex=min(Q.x-uEdge,uV.x-uEdge-Q.x)/uTile, ci=floor(ex); float zz=abs(mod(qy,4.)-2.); float band=(ci-1.==zz)?1.:0., gold=(ci-1.==abs(mod(qy+2.,4.)-2.)&&band<.5)?1.:0.; if(uTile>18.){ flr=mix(flr,vec3(.03,.15,.5)*tile,band*.94); flr=mix(flr,vec3(1.,.8,.2)*tile,gold); }
  vec4 pt=ground(F); vec3 pc=pt.rgb/max(pt.a,.001); flr=mix(flr,pc*(.93+.1*var),pt.a); flr=mix(flr,flr*.8+wc*.06,grout*.62);
  // light, broken into a moving net by the surface
  float sh=0.; vec2 so=vec2(26.,40.)*mix(.6,1.7,deep); for(int i=0;i<24;i++){ if(i>=uN)break; vec2 d=(F-so-uF[i].xy)/uF[i].zw; sh=max(sh,1.-smoothstep(.72,1.18,length(d))); }
  float c=caus(F*.0098/mix(1.,1.35,deep)+g*1.6,uT*.85+3.); c=mix(.28,c,uStill<.5?.6:1.); float day=1.-uNight; float lit=mix(.9,.55,uNight)+c*mix(.44,.24,deep)*(day*.9+.1)*(1.-sh)*mix(.35,1.,calm); lit*=1.-sh*.34*day;
  vec3 col=flr*lit*mix(vec3(1.),vec3(1.04,1.02,.92),c*day);
  vec2 s0=(F-uR0.xy)/uR0.zw,s1=(F-uR1.xy)/uR1.zw; bool a=uR0.z>0.&&s0.x>0.&&s0.x<1.&&s0.y>0.&&s0.y<1.,b=uR1.z>0.&&s1.x>0.&&s1.x<1.&&s1.y>0.&&s1.y<1.;
  if(a||b){ vec3 s=a?texture(uS0,vec2(s0.x,1.-s0.y)).rgb:texture(uS1,vec2(s1.x,1.-s1.y)).rgb; col=s*(mix(.9,.97,1.-calm)+c*.16*calm)*(1.-sh*.3)*mix(vec3(1.),wc+.35,.16*calm); }
  // underwater lamps after sunset
  if(uNight>.01){ vec3 glow=vec3(0.); for(int i=0;i<6;i++){ float y=uH-uV.y*(.24+.36*float(i/2)); vec2 L=vec2(i%2==0?uEdge:uV.x-uEdge,y); float d=length((F-L)*vec2(1.,1.25))/min(uV.y,uV.x*1.15); glow+=vec3(.35,.85,1.)*exp(-d*3.1)*1.25+vec3(1.,.97,.8)*exp(-d*d*900.)*3.2; } vec3 n=col*vec3(.34,.46,.8)+(col*1.7+vec3(.0,.12,.2))*glow*(.62+c*.7); n=mix(n,pc*(1.02+c*.12),pt.a*.86); if(a||b) n=col*.92; col=mix(col,n,uNight); }
  // sky on the surface: glints and foam
  vec2 nn=sw*.05+g*3.4; float glint=pow(clamp(1.-length(nn-vec2(.075,-.095))*7.5,0.,1.),5.)*.5+smoothstep(.05,.22,length(g))*.5; col+=glint*mix(vec3(1.),vec3(.35,.6,.9),uNight)*mix(.12,1.,calm)*.62; col+=wc*.05*(1.-uNight);
  // lane ropes float on top
  if(W.y>uLane.x-30.&&W.y<uLane.x+uLane.y*4.+30.){ float k=floor((W.y-uLane.x)/uLane.y+.5); float y=uLane.x+k*uLane.y+(sin(W.x*.011+uT*1.3+k)*3.+texture(uW,uv).r*26.)*uStill; float u=(W.x+sin(uT*.5+k)*5.*uStill)/17.; float disc=abs(fract(u)-.5)*2.; float hgt=8.5*sqrt(max(0.,1.-pow(disc,6.))); float m=1.-smoothstep(hgt-1.2,hgt+.4,abs(W.y-y)); vec3 rc=mod(floor(u)+k*3.,10.)<5.?vec3(1.,.3,.2):vec3(1.); rc*=.78+.3*smoothstep(8.,-8.,W.y-y)-.2*disc*disc; float sd=1.-smoothstep(4.,15.,abs(W.y-y-13.)); col*=1.-sd*.24*(1.-m); col=mix(col,rc*mix(1.,.72,uNight),m); }
  // the deck
  float e=min(W.x,uV.x-W.x), ye=min(W.y+uV.y*.0,uH-W.y); float edge=min(uEdge,uV.x*.1); float dk=min(e-edge,uH-uV.y*.05-W.y); if(uTile>18.) dk=min(dk,W.y-uV.y*.05);
  float shd=smoothstep(26.,0.,dk)*step(0.,dk); col*=1.-shd*.42; float cop=min(edge*.34,22.); vec2 D=W/62.; vec2 di=floor(D+vec2(mod(floor(D.y),2.)*.5,0.)); vec2 df=fract(D+vec2(mod(floor(D.y),2.)*.5,0.)); float jt=smoothstep(.0,.03,df.x)*smoothstep(0.,.03,1.-df.x)*smoothstep(0.,.03,df.y)*smoothstep(0.,.03,1.-df.y); vec3 deck=mix(vec3(1.,.67,.62),vec3(1.,.73,.66),h1(di))*mix(.84,1.,jt); vec3 stone=vec3(1.,.965,.93)*(.97+.03*h1(floor(W/3.))); vec3 dd=mix(deck*(1.-.18*smoothstep(-cop-14.,-cop,dk)),stone,smoothstep(-cop-1.,-cop,dk)); dd*=mix(vec3(1.),vec3(.42,.4,.72),uNight); col=mix(dd,col,smoothstep(-.7,.7,dk));
  o=vec4(col+(h1(gl_FragCoord.xy)-.5)*.01,1.); }`);

let vw, vh, dpr, H, simA, simB, strips = [], SH = 1; const blank = GLK.tex(gl, GLK.canvas(2, 2)); const queue = [];
const screens = $$('live-screen').map((el) => { const c = GLK.canvas(8, 8); return { el, c, x: c.getContext('2d'), img: el.querySelector('img'), at: -1, tex: null, calm: 0, r: [0, 0, 0, 0] }; });
const COL = ['#6fe6ec', '#45d4e6', '#1fb9dc', '#0a72bd', '#0a4fa3', '#0b2f8c'].flatMap(hex);
function rectOf(e) { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height }; }
function paintStrip(i) { // paint one screenful of the pool floor
  const k = clamp(dpr, 1.25, 1.75), c = GLK.canvas(vw * k, SH * k), x = c.getContext('2d'), y0 = i * SH; const vis = (e) => { const r = rectOf(e); return r.y < y0 + SH + 40 && r.y + r.h > y0 - 40; };
  screens.forEach((s) => { const r = rectOf(s.el), b = Math.max(10, vw * .011); x.fillStyle = '#06205c'; x.fillRect((r.x - b) * k, (r.y - b - y0) * k, (r.w + 2 * b) * k, (r.h + 2 * b) * k); x.lineWidth = 2.5 * k; x.strokeStyle = '#ffffff'; x.strokeRect((r.x - b * 1.7) * k, (r.y - b * 1.7 - y0) * k, (r.w + 3.4 * b) * k, (r.h + 3.4 * b) * k); });
  const ink = (e) => getComputedStyle(e).getPropertyValue('--ink').trim().replace('var(--navy)', '#06205c').replace('var(--white)', '#ffffff');
  $$('.pill').filter(vis).forEach((a) => { const r = rectOf(a), n = ink(a); x.beginPath(); x.roundRect(r.x * k, (r.y - y0) * k, r.w * k, r.h * k, r.h * k / 2); if (a.classList.contains('ghost')) { x.strokeStyle = n; x.lineWidth = 3 * k; x.stroke(); } else { x.fillStyle = a.closest('.deep') ? '#ffe14a' : n; x.fill(); } });
  GLK.paintText(x, $$('.p').filter(vis), 0, y0 - scrollY, k, (e) => { const p = e.closest('.pill'); if (p && !p.classList.contains('ghost')) return p.closest('.deep') || ink(e) !== '#06205c' ? '#06205c' : '#ffffff'; return ink(e); });
  $$('[data-logo]').filter(vis).forEach((e) => { const r = rectOf(e), s = r.h * k; x.save(); x.translate(r.x * k, (r.y - y0) * k); x.scale(s / 24, s / 24); x.fillStyle = ink(e); x.fill(new Path2D(LOGOS[e.dataset.logo].d)); x.restore(); });
  strips[i] = GLK.tex(gl, c, { tex: strips[i], pre: true });
}
function feed(s) { if (!s.img.complete || !s.img.naturalWidth) return; const v = s.el.view, y = v.scrollTop; if (Math.abs(y - s.at) < .25) return; const k = s.img.naturalWidth / Math.max(1, v.clientWidth); s.at = y; s.x.drawImage(s.img, 0, y * k, s.img.naturalWidth, v.clientHeight * k, 0, 0, s.c.width, s.c.height); s.tex = GLK.tex(gl, s.c, { tex: s.tex }); }
let lane = [-1e6, 1, 0, 0];
function size() {
  vw = document.documentElement.clientWidth; vh = innerHeight; dpr = Math.min(devicePixelRatio || 1, 1.6); cv.width = vw * dpr; cv.height = vh * dpr; H = document.documentElement.scrollHeight; SH = vh; const n = Math.ceil(H / SH) + 1; strips.forEach((t) => t && gl.deleteTexture(t)); strips = Array(n).fill(null); queue.length = 0; for (let i = 0; i < n; i++) queue.push(i);
  const sw = vw > 700 ? 288 : 150, sh_ = Math.round(sw * vh / vw); [simA, simB].forEach((s) => s && s.free()); simA = GLK.target(gl, sw, sh_, 'rg'); simB = GLK.target(gl, sw, sh_, 'rg');
  screens.forEach((s) => { const r = rectOf(s.el), k = clamp(dpr, 1.25, 1.75); s.r = [r.x, r.y, r.w, r.h]; s.c.width = r.w * k; s.c.height = r.h * k; s.at = -1; });
  const l = $$('.lanes li').map(rectOf); lane = [l[0].y, l[0].h, 0, 0];
  const b = rectOf($('#boards')), cols = vw < 700 ? 4 : 7, rows = Math.ceil(19 / cols); let bi = 0;
  floats.forEach((f) => { const S = rectOf(f.sec); if (f.kind === 'board') { const i = bi++, w = Math.min(b.w / cols * .56, b.h / rows * .5); f.w = w; f.h = w * 1.375; f.hx = b.x + b.w * ((i % cols) + .5 + ((i / cols | 0) % 2 ? .18 : -.12)) / cols; f.hy = b.y - S.y + b.h * ((i / cols | 0) + .5) / rows; } else { const st = getComputedStyle(f.e), s = +st.getPropertyValue('--s') * (vw < 700 ? 1.7 : 1) * vw / 100; f.w = s; f.h = f.kind === 'lilo' ? s * .44 : s; f.hx = +st.getPropertyValue('--x') * vw / 100; f.hy = +st.getPropertyValue('--y') * vh / 100; } f.top = S.y; if (!f.set) { f.x = f.hx; f.y = f.hy; f.set = 1; f.a = (Math.random() - .5) * .5; } f.r = (f.w + f.h) / 4; f.e.style.width = f.w + 'px'; f.e.style.height = f.h + 'px'; f.e.style.transform = `translate(${f.x - f.w / 2}px,${f.y - f.h / 2}px) rotate(${f.a}rad)`; });
}

// ---------- hands in the water ----------
const lenis = reduce.matches ? null : new Lenis({ lerp: .09 }); window.lenis = lenis; const drops = []; let ptr = null, seg4 = [0, 0, 0, 0], pow = 0, held = null, over = null;
const toUV = (x, y) => [x / vw, 1 - y / vh]; const drop = (x, y, r, w) => drops.push([...toUV(x, y), r, w]);
addEventListener('pointermove', (e) => { const q = toUV(e.clientX, e.clientY); if (ptr) { seg4 = [ptr[0], ptr[1], q[0], q[1]]; const v = Math.hypot(e.clientX - ptr[2], e.clientY - ptr[3]); pow = Math.min(.24, pow + v * .0042) * (over ? .15 : 1); floats.forEach((f) => { if (f === held) return; const d = Math.hypot(f.x - e.clientX, f.top + f.y - scrollY - e.clientY); if (d < f.r + 70) { const k = (1 - d / (f.r + 70)) * .3; f.vx += (e.clientX - ptr[2]) * k * 6; f.vy += (e.clientY - ptr[3]) * k * 6; f.va += (e.clientX - ptr[2]) * k * .02; } }); } ptr = [...q, e.clientX, e.clientY]; if (held) { held.x = e.clientX - held.dx; held.y = e.clientY + scrollY - held.top - held.dy; held.hx = held.x; held.hy = held.y; } });
addEventListener('pointerdown', (e) => { const n = e.target.closest('.float'); if (n && e.pointerType === 'mouse') { held = floats.find((f) => f.e === n); held.dx = e.clientX - held.x; held.dy = e.clientY + scrollY - held.top - held.y; n.setPointerCapture(e.pointerId); } if (!e.target.closest('live-screen,a')) drop(e.clientX, e.clientY, .05, .9); }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => (held = null));
screens.forEach((s) => { s.el.addEventListener('pointerenter', () => (over = s)); s.el.addEventListener('pointerleave', () => over === s && (over = null)); });

const secs = $$('section'); const M = (y) => mix(.9, 5, clamp(y / (H - vh))).toFixed(1) + ' m';
await document.fonts.ready; await Promise.all([["400 40px 'Bagel Fat One'", 'Elias'], ["800 40px 'Baloo Bhaijaan 2'", 'مرحبا'], ["400 40px 'Noto Sans Tifinagh'", 'ⴰⵣⵓⵍ'], ["560 20px 'Wix Madefor Text'", 'a']].map((a) => document.fonts.load(...a)));
size(); const nav = $('#depths'); nav.innerHTML = secs.map((s) => `<a href="#${s.id}" title="${s.dataset.name}" aria-label="${s.dataset.name}, ${M(s.offsetTop)} deep">${M(s.offsetTop)}</a>`).join('');
nav.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a || !lenis) return; e.preventDefault(); lenis.scrollTo(a.hash, { duration: 1.8 }); history.replaceState(null, '', a.hash); });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(size, 140); }); let lastY = scrollY, t0 = 0, splash = reduce.matches ? 9 : 0, slide = [0, 0, 0, 0];
GLK.loop((dt, t) => {
  lenis && lenis.raf(performance.now()); const y = scrollY, dy = y - lastY; lastY = y; const still = reduce.matches ? 0 : 1;
  const a = Math.max(0, Math.floor(y / SH)); for (const i of [a, a + 1]) if (strips[i] === null) paintStrip(i); if (queue.length) { const i = queue.shift(); if (strips[i] === null) paintStrip(i); }
  // the opening: somebody has just dived in
  if (splash < 2.2) { const b = splash; splash += dt; if (b < .35 && y < vh) for (let i = 0; i < 2; i++) drop(vw * (.5 + (Math.random() - .5) * .34), vh * (.36 + (Math.random() - .5) * .22), .05 + Math.random() * .06, 1.5 - b * 2); else if (Math.random() < .12 && y < vh) drop(vw * (.2 + Math.random() * .6), vh * (.15 + Math.random() * .5), .02, .5); }
  if (still && Math.random() < dt * .7) drop(Math.random() * vw, Math.random() * vh, .014, .18); if (still && Math.abs(dy) > 3) { const s = Math.min(1, Math.abs(dy) / 60); drop(vw * (.12 + Math.random() * .76), dy > 0 ? vh * .97 : vh * .03, .05, .3 * s); }
  for (const f of floats) { if (f !== held) { const n = still; f.vx += (f.hx - f.x) * dt * 1.5 + Math.sin(t * .6 + f.ph) * dt * 9 * n; f.vy += (f.hy - f.y) * dt * 1.5 + Math.cos(t * .5 + f.ph * 1.7) * dt * 9 * n; f.va += (Math.sin(t * .4 + f.ph) * .22 - f.a) * dt * 1.4; const k = Math.exp(-dt * 1.15); f.vx *= k; f.vy *= k; f.va *= k; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt; }
    const sy = f.top + f.y - y; f.vis = sy > -f.h * 1.5 && sy < vh + f.h * 1.5; if (f.vis) { const sp = Math.hypot(f.vx, f.vy) * dt + (f === held ? 2 : 0); if (still && sp > .8 && Math.random() < .35) drop(f.x, sy, f.r / vh * .9, Math.min(.2, sp * .03)); f.e.style.transform = `translate(${f.x - f.w / 2}px,${f.y - f.h / 2}px) rotate(${f.a}rad) scale(${1 + Math.sin(t * 1.4 + f.ph) * .012 * n1(still)})`; } }
  for (let i = 0; i < floats.length; i++) for (let j = i + 1; j < floats.length; j++) { const p = floats[i], q = floats[j]; if (!p.vis || !q.vis || p.sec !== q.sec) continue; const X = q.x - p.x, Y = q.y - p.y, d = Math.hypot(X, Y) || 1, m = (p.r + q.r) * .98; if (d < m) { const s = (m - d) / d * .5; if (p !== held) { p.x -= X * s; p.y -= Y * s; p.vx -= X * s * 3; p.vy -= Y * s * 3; } if (q !== held) { q.x += X * s; q.y += Y * s; q.vx += X * s * 3; q.vy += Y * s * 3; } } }
  const D = drops.splice(0, 8), dd = new Float32Array(32); D.forEach((d, i) => dd.set(d, i * 4)); const N = still ? 2 : 0; for (let i = 0; i < N; i++) { simP.set({ uW: simA, uPx: [1 / simA.w, 1 / simA.h], uAsp: [vw / vh, 1], uShift: i ? 0 : -dy / vh, uDamp: .988, uDrop: i ? new Float32Array(32) : dd, uSeg: seg4, uPow: i ? 0 : pow }).draw(simB);[simA, simB] = [simB, simA]; } pow = 0;
  const near = screens.filter((s) => s.r[1] < y + vh + 60 && s.r[1] + s.r[3] > y - 60).slice(0, 2); near.forEach(feed); screens.forEach((s) => { const mid = 1 - clamp(Math.abs(s.r[1] + s.r[3] / 2 - y - vh / 2) / vh); s.calm = damp(s.calm, over === s || s.el.matches(':focus-within') ? 1 : .3 + .45 * mid, 4, dt); });
  const fl = floats.filter((f) => f.vis).slice(0, 24), F = new Float32Array(96); fl.forEach((f, i) => F.set([f.x, f.top + f.y, f.w * .5, f.h * .5], i * 4));
  const lp = (y + vh * .5 - lane[0]) / (lane[1] * 4), sl = vw < 700 ? .05 : .13; for (let i = 0; i < 4; i++) slide[i] = still * (clamp(lp - .5, -.75, .75) * vw * sl * [1.1, -.9, 1.4, -1.2][i] + Math.sin(t * .5 + i * 2) * vw * .006);
  $$('.float span').forEach(() => 0);
  const night = smooth(H - vh * 2.5, H - vh * 1.25, y); poolP.set({ uW: simA, uA: strips[a] || blank, uB: strips[a + 1] || blank, uS0: near[0]?.tex || blank, uS1: near[1]?.tex || blank, uV: [vw, vh], uSim: [1 / simA.w, 1 / simA.h], uY: y, uH: H, uStrip: a, uSh: SH, uT: still ? t : 4, uNight: night, uEdge: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--edge')) * (vw / vh < 1 ? 1 : vw / 100), uTile: vw / vh < 1 ? 16 : Math.max(20, vw / 62), uK0: near[0]?.calm || 0, uK1: near[1]?.calm || 0, uStill: still, uR0: near[0]?.tex ? near[0].r : [0, 0, 0, 0], uR1: near[1]?.tex ? near[1].r : [0, 0, 0, 0], uF: F, uLane: lane, uSlide: slide, uN: fl.length }); gl.uniform3fv(poolP.U.uCol.loc, COL); poolP.draw(null);
  if (Math.abs(dy) > .5 || !t0) { t0 = 1; let c = 0; secs.forEach((s, i) => { if (y > s.offsetTop - vh * .5) c = i; }); $$('a', nav).forEach((n, i) => (i === c ? n.setAttribute('aria-current', 'true') : n.removeAttribute('aria-current'))); }
  window.READY = true;
});
function n1(x) { return x; }
