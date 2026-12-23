import * as THREE from '../../shared/vendor/three.min.js';

const { gsap, ScrollTrigger, Lenis, PROJECTS, PROFILE } = window;
gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/* ---------- content ---------- */
$('#projects').outerHTML = PROJECTS.map((p) => `
  <section class="camp" id="${p.id}" data-stop="${p.id}">
    <article class="sheet">
      <live-screen project="${p.id}" view="d"></live-screen>
      <live-screen class="phone" project="${p.id}" view="m"></live-screen>
      <div class="cap"><h2>${p.name}</h2><a class="go" href="${p.url}"${p.soon ? '' : ' target="_blank" rel="noopener"'}>${p.soon ? 'Tell me when it’s ready' : 'Visit the site'}</a>
      <p>${p.text}</p></div>
    </article>
  </section>`).join('');
$$('[data-mail]').forEach((a) => { a.href = `mailto:${PROFILE.email}`; });
$$('[data-git]').forEach((a) => { a.href = PROFILE.github; });
const LAYERS = [
  ['Interface', '#8fc65a', '#6fa63d', ''], ['Design', '#3b9a63', '#2a7c4d', ''], ['Server', '#cfc04a', '#ada02f', ''], ['Data', '#e2ae45', '#c28d27', 'SQL, on three engines'],
  ['System', '#d9793f', '#b85c26', ''], ['Workflow', '#c25a6b', '#9d4153', ''], ['Algorithms', '#40356e', '#2c2352', '150+ LeetCode problems solved'],
];
$('#strata').innerHTML = LAYERS.map(([n, c, d, note]) => `<li style="--c:${c};--d:${d}"><div><b>${n}</b>${note ? `<span>${note}</span>` : ''}</div><ul class="pebbles">${window.STACK[n].map((id, i) => `<li><i class="peb p${(i * 2 + n.length) % 5}" style="--b:${window.LOGOS[id].hex}">${window.logoSvg(id)}</i><span>${window.LOGOS[id].name}</span></li>`).join('')}</ul></li>`).join('');
// torn-paper edges between the strata
$$('.strata > li').forEach((li, k) => {
  let d = 'M0 46'; for (let x = 0; x <= 1000; x += 25) d += `L${x} ${(24 + Math.sin(x * 0.011 + k * 2.1) * 13 + Math.sin(x * 0.047 + k) * 5).toFixed(1)}`;
  li.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 1000 46" preserveAspectRatio="none" aria-hidden="true"><path d="${d}L1000 46Z" fill="${getComputedStyle(li).getPropertyValue('--d')}" transform="translate(0 -7)"/><path d="${d}L1000 46Z" fill="${getComputedStyle(li).getPropertyValue('--c')}"/></svg>`);
});

/* ---------- the land ---------- */
const perm = (() => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const p = [...Array(256).keys()]; for (let i = 255; i; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p.concat(p); })();
const grad = (h, x, y) => ((h & 1) ? -x : x) * ((h & 4) ? 1 : 0.6) + ((h & 2) ? -y : y) * ((h & 4) ? 0.6 : 1);
function noise(x, y) {
  const X = Math.floor(x), Y = Math.floor(y); const fx = x - X, fy = y - Y; const a = X & 255, b = Y & 255;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const g = (i, j) => grad(perm[perm[(a + i) & 255] + ((b + j) & 255)], fx - i, fy - j);
  return mix(mix(g(0, 0), g(1, 0), u), mix(g(0, 1), g(1, 1), u), v);
}
const ridged = (x, y) => { let s = 0, a = 0.5, f = 1, w = 1; for (let i = 0; i < 5; i++) { let n = 1 - Math.abs(noise(x * f, y * f) * 1.7); n *= n * w; w = clamp(n * 1.6); s += n * a; a *= 0.5; f *= 2.07; } return s; };
const fbm = (x, y) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < 4; i++) { s += noise(x * f, y * f) * a; a *= 0.5; f *= 2.1; } return s; };

const SHORE = 172, END = 196, TOP = 23.08;
const pathX = (z) => (10 * Math.sin(z * 0.047) + 6 * Math.sin(z * 0.019)) * smooth(0, 26, z);
const pathH = (z) => (z < 0 ? TOP + z * 0.62 : z < SHORE ? TOP * Math.pow(1 - z / SHORE, 1.35) + 0.12 : -(z - SHORE) * 0.16);
function land(x, z) {
  const d = Math.abs(x - pathX(Math.max(0, z))); const base = pathH(z); const high = clamp(base / TOP);
  const coast = smooth(SHORE + 6, SHORE - 46, z);
  const side = mix(-0.5, 0.06, smooth(6, 64, z)) * d + mix(0, 0.0016, smooth(40, 90, z)) * d * d * coast;
  const rough = (ridged(x * 0.034 + 3, z * 0.034) - 0.42) * mix(4, 17, smooth(0.12, 0.8, high)) * mix(0.25, 1, coast) + fbm(x * 0.12, z * 0.12) * 1.6 * coast;
  const edge = smooth(0.7, mix(3.5, 11, smooth(4, 46, z)), d);
  const shore = z > SHORE - 30 ? fbm(x * 0.045 + 9, z * 0.03) * 7 * smooth(3, 30, d) * smooth(SHORE - 30, SHORE, z) : 0;
  return base + (side + rough) * edge + shore;
}

let gl = null;
try { gl = buildScene(); } catch (e) { document.documentElement.classList.add('nogl'); console.info('3D is unavailable, showing the flat version.', e.message); }

function buildScene() {
  const canvas = $('#land');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // colours below are authored directly in sRGB
  const small = innerWidth < 820; const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(38, 1, 0.5, 260);
  const col = (h) => new THREE.Vector3(((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255);
  const U = { uT: { value: 0 }, uTime: { value: 0 }, uSun: { value: new THREE.Vector3(-0.55, 0.62, 0.55).normalize() }, uFog: { value: new THREE.Vector2(70, 150) } };
  const lightGLSL = `uniform float uT,uTime;uniform vec3 uSun;uniform vec2 uFog;
    vec3 lit(vec3 c,vec3 n,float s){float l=clamp(dot(normalize(n),uSun)*1.15+.12,0.,1.)*s;vec3 sh=mix(vec3(.58,.64,.94),vec3(.62,.50,.78),uT);vec3 su=mix(vec3(1.06,1.05,1.0),vec3(1.12,.96,.82),uT);return c*mix(sh,su,l);}
    vec3 soft(vec3 c,vec3 n){vec3 q=normalize(n);float l=clamp(dot(q,uSun)*.8+.35,0.,1.);float side=.5+.5*q.x;vec3 sh=mix(vec3(.74,.82,1.),mix(vec3(.80,.72,.94),vec3(.98,.84,.84),side),uT);vec3 su=mix(vec3(1.04),vec3(1.1,1.,.9),uT);return c*mix(sh,su,l);}
    float fog(float d){return 1.-smoothstep(uFog.x,uFog.y,d);}`;

  // terrain
  const W = 170, Z0 = -46, Z1 = 262, nx = small ? 210 : 320, nz = small ? 380 : 580;
  const pos = new Float32Array((nx + 1) * (nz + 1) * 3), raw = new Float32Array((nx + 1) * (nz + 1)); const idx = new Uint32Array(nx * nz * 6);
  for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) {
    const u = (i / nx) * 2 - 1; const x = Math.sign(u) * Math.pow(Math.abs(u), 1.25) * W / 2, z = mix(Z0, Z1, j / nz); const h = land(x, z);
    raw[k] = h; pos[k * 3] = x; pos[k * 3 + 1] = Math.max(h, 0); pos[k * 3 + 2] = z;
  }
  for (let j = 0, q = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.set([a, c, b, b, c, d], q); q += 6; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('h', new THREE.BufferAttribute(raw, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
  const terrain = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: U, transparent: true,
    vertexShader: 'attribute float h;varying float vH;varying vec3 vN,vP;varying float vD;void main(){vH=h;vN=normal;vP=position;vec4 m=modelViewMatrix*vec4(position,1.);vD=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader: `${lightGLSL} varying float vH,vD;varying vec3 vN,vP;
      vec3 ramp(float h){
        vec3 c=vec3(.98,.88,.66);
        c=mix(c,vec3(.68,.84,.42),step(1.,h)); c=mix(c,vec3(.52,.76,.36),step(2.,h)); c=mix(c,vec3(.33,.66,.38),step(4.,h));
        c=mix(c,vec3(.20,.56,.40),step(6.,h)); c=mix(c,vec3(.36,.62,.36),step(8.,h)); c=mix(c,vec3(.72,.74,.36),step(10.,h));
        c=mix(c,vec3(.93,.74,.34),step(12.,h)); c=mix(c,vec3(.91,.60,.34),step(14.,h)); c=mix(c,vec3(.80,.52,.46),step(16.,h));
        c=mix(c,vec3(.76,.68,.86),step(17.,h)); c=mix(c,vec3(.93,.94,1.),step(18.,h)); return c;}
      void main(){
        float a=fog(vD); if(a<.004)discard; vec3 c; float w=fwidth(vH);
        if(vH<=0.){ float wave=sin(uTime*.8+vP.x*.22+vP.z*.1)*.10; float d=-vH*1.25+wave; float b=floor(d*1.6); float f=fract(d*1.6);
          vec3 near=mix(vec3(.36,.86,.84),vec3(.98,.70,.62),uT*.55), deep=mix(vec3(.04,.33,.80),vec3(.30,.20,.62),uT*.75);
          c=mix(near,deep,clamp(b/9.,0.,1.)); c*=mix(1.,1.09,smoothstep(.86,1.,f)); c=mix(c,vec3(1.),(1.-smoothstep(.10,.16,d))*.9);
          float gl=pow(max(0.,sin(vP.x*1.7+sin(vP.z*.9+uTime)*1.6)*sin(vP.z*2.3-uTime*1.3)),14.); c=mix(c,vec3(1.,.95,.8),gl*.55*uT);
        } else {
          float f=fract(vH*2.); w*=2.; float n=smoothstep(.0,.6,1./(w*5.+.001)*.2);
          c=ramp(floor(vH)); c*=1.+.03*(mod(floor(vH*2.),2.)*2.-1.);
          float under=smoothstep(.60,1.,f)*n; float rim=(1.-smoothstep(w*.6,w*1.9,f))*n;
          c=lit(c,vN,1.-under*.55); c=mix(c,vec3(1.),rim*.35);
        }
        gl_FragColor=vec4(c*a,a);}`,
    premultipliedAlpha: true,
  }));
  scene.add(terrain);

  // instanced things sharing one lit shader
  const inst = (geo, list, extra = '') => {
    const m = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({
      uniforms: U, transparent: true, premultipliedAlpha: true,
      vertexShader: `attribute vec3 tint;varying vec3 vC,vN,vL;varying float vD;uniform float uTime;void main(){vC=tint;vL=position;vec4 p=instanceMatrix*vec4(position,1.);${extra}vN=mat3(instanceMatrix)*normal;vec4 m=modelViewMatrix*p;vD=-m.z;gl_Position=projectionMatrix*m;}`,
      fragmentShader: `${lightGLSL} varying vec3 vC,vN,vL;varying float vD;void main(){float a=fog(vD);if(a<.01)discard;vec3 c=soft(vC,vN);gl_FragColor=vec4(c*a,a);}`,
    }), list.length);
    const t = new Float32Array(list.length * 3); const o = new THREE.Object3D();
    list.forEach((e, i) => { o.position.set(e.x, e.y, e.z); o.scale.set(...e.s); o.rotation.set(0, e.r || 0, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); t.set([e.c.x, e.c.y, e.c.z], i * 3); });
    m.geometry.setAttribute('tint', new THREE.InstancedBufferAttribute(t, 3)); m.frustumCulled = false; scene.add(m); return m;
  };
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const trees = []; const greens = [0x1f6b4a, 0x2c8757, 0x16583f, 0x4c9a4e].map(col);
  for (let i = 0; i < 26000 && trees.length < (small ? 1500 : 3400); i++) {
    const x = (rnd() - 0.5) * 120, z = 22 + rnd() * 128; const h = land(x, z); if (h < 2.2 || h > 12.5) continue;
    if (Math.abs(x - pathX(z)) < 1.6 || fbm(x * 0.09, z * 0.09 + 40) < 0.02) continue; const s = 0.55 + rnd() * 0.7;
    trees.push({ x, y: h + s * 0.7, z, s: [s * 0.62, s * 1.7, s * 0.62], c: greens[Math.floor(rnd() * 4)] });
  }
  inst(new THREE.ConeGeometry(0.62, 1, 6), trees);
  const town = []; const walls = [0xffffff, 0xf7f6ff, 0xfff6e6, 0xffffff, 0xdfeaff].map(col); const blue = col(0x2563d9), roof = col(0xf08a5c);
  for (let i = 0; i < 30000 && town.length < (small ? 700 : 1500); i++) {
    const x = pathX(168) + 3 + rnd() * 48 * (rnd() < 0.86 ? 1 : -1), z = 138 + rnd() * 40; const h = land(x, z); if (h < 0.35 || h > 5.4) continue; if (Math.abs(x - pathX(z)) < 1.8) continue;
    const w = 0.55 + rnd() * 0.7, t = 0.7 + rnd() * 1.4 + (rnd() < 0.05 ? 1.6 : 0);
    town.push({ x, y: h + t / 2 - 0.25, z, s: [w, t, w * (0.8 + rnd() * 0.5)], r: Math.round(rnd() * 3) * 0.12, c: walls[Math.floor(rnd() * 5)] });
    if (rnd() < 0.55) town.push({ x, y: h + t - 0.25 + 0.03, z, s: [w * 0.72, 0.08, w * 0.62], c: rnd() < 0.5 ? roof : blue });
    if (rnd() < 0.8) town.push({ x: x + 0.02, y: h + t * 0.5, z: z + w * 0.5, s: [w * 0.22, 0.2, w * 0.35], c: blue });
  }
  inst(new THREE.BoxGeometry(1, 1, 1), town);
  const boats = [...Array(16)].map(() => ({ x: (rnd() - 0.4) * 74, y: 0.55, z: 184 + rnd() * 54, s: [0.62, 1.25, 0.1], r: rnd() * 0.8, c: col(rnd() < 0.3 ? 0xf0224f : 0xffffff) }));
  inst(new THREE.ConeGeometry(0.6, 1, 3), boats, 'p.y+=sin(uTime*1.4+p.x)*.06;p.x+=sin(uTime*.08+p.z)*2.;');
  const puffs = []; [[-24, 18, 14], [21, 21, 4], [30, 17, 34], [-33, 15, 44], [-13, 24.5, -16], [15, 13, 58]].forEach(([x, y, z]) => { for (let i = 0; i < 6; i++) { const s = 1.4 + rnd() * 2; puffs.push({ x: x + (i - 2.5) * 1.9, y: y + rnd() * 0.7, z: z + rnd() * 2, s: [s * 1.25, s * 0.62, s], c: col(0xffffff) }); } });
  inst(new THREE.IcosahedronGeometry(1, 2), puffs, 'p.x+=sin(uTime*.05+p.z*.1)*3.;');

  // flags at each camp
  const camps = [30, 57, 84, 110]; const flags = [];
  camps.forEach((z, i) => { const x = pathX(z) + 1.5, y = land(x, z); const c = parseInt(PROJECTS[i].color.slice(1), 16); flags.push({ x, y: y + 1.6, z, s: [0.09, 3.6, 0.09], c: col(0xffffff) }, { x: x + 0.72, y: y + 2.95, z, s: [1.4, 0.85, 0.06], c: col(c) }); });
  inst(new THREE.BoxGeometry(1, 1, 1, 8, 1, 1), flags, 'p.z+=sin(uTime*4.+p.x*3.)*.10*step(.8,abs(tint.x-1.)+abs(tint.y-1.)+abs(tint.z-1.));');

  // trail and ball
  const P = (z, up = 0.2) => new THREE.Vector3(pathX(z), Math.max(land(pathX(z), z), 0) + up, z);
  const pts = []; for (let z = 0; z <= END; z += 0.8) pts.push(P(z, 0.16)); const seg = 700;
  const curve = new THREE.CatmullRomCurve3(pts); const solid = (hex) => new THREE.ShaderMaterial({ uniforms: { ...U, c: { value: col(hex) } }, transparent: true, premultipliedAlpha: true, vertexShader: 'varying vec3 vN;varying float vD;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 m=modelViewMatrix*vec4(position,1.);vD=-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: `${lightGLSL} uniform vec3 c;varying vec3 vN;varying float vD;void main(){float a=fog(vD);gl_FragColor=vec4(soft(c,vN)*a,a);}` });
  const tubeG = new THREE.TubeGeometry(curve, seg, 0.13, 6); const tube = new THREE.Mesh(tubeG, solid(0xff2a56)); scene.add(tube);
  const steps = []; for (let i = 1; i < 46; i++) { const p = P(END * Math.pow(i / 46, 1.04), 0.18); steps.push({ x: p.x, y: p.y, z: p.z, s: [0.24, 0.24, 0.24], c: col(0xffffff) }); }
  inst(new THREE.IcosahedronGeometry(1, 2), steps);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 24), solid(0xf0224f)); scene.add(ball);

  let vw = 0, vh = 0;
  const size = () => { vw = innerWidth; vh = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.5)); renderer.setSize(vw, vh, false); cam.aspect = vw / vh; };
  size(); addEventListener('resize', size);
  const look = new THREE.Vector3(), eye = new THREE.Vector3();
  return {
    // k = {z, az, r, up, ly, sx, sy}: ball position, camera orbit around it, look height, screen shift
    render(k, time, mouse) {
      U.uTime.value = time; U.uT.value = k.t; U.uSun.value.set(mix(-0.55, 0.35, k.t), mix(0.62, 0.42, k.t), mix(0.55, 0.62, k.t)).normalize(); U.uFog.value.set(mix(70, 95, k.t), mix(150, 185, k.t));
      const b = P(k.z, 0.7); const hop = reduce ? 0 : Math.abs(Math.sin(k.z * 0.9)) * 0.45 * (k.z < SHORE ? 1 : 0); ball.position.set(b.x, b.y + hop + (k.z > SHORE ? Math.sin(time * 1.5) * 0.08 - 0.3 : 0), b.z); ball.rotation.x = k.z * 1.4;
      tubeG.setDrawRange(0, Math.floor(clamp(k.z / END) * seg) * 36);
      const az = k.az + mouse.x * 0.05, port = vw < 820 ? 1.32 : 1; look.set(b.x, b.y + k.ly, b.z);
      eye.set(b.x + Math.sin(az) * k.r * port, b.y + k.up * port + mouse.y * -0.6, b.z + Math.cos(az) * k.r * port);
      eye.y = Math.max(eye.y, land(eye.x, eye.z) + 2.2, 2); cam.position.copy(eye); cam.lookAt(look);
      cam.setViewOffset(vw, vh, vw < 820 ? 0 : k.sx * vw, (vw < 820 ? (k.z < 1 ? 0.02 : k.sy - 0.14) : k.sy) * vh, vw, vh); cam.updateProjectionMatrix();
      renderer.render(scene, cam);
    },
  };
}

/* ---------- camera book ---------- */
const PI = Math.PI;
const book = {
  summit:  { z: 0, az: 0.32, r: 42, up: -3.5, ly: -5.2, sx: -0.05, sy: -0.2, t: 0 },
  crochet: { z: 30, az: 1.05, r: 25, up: 8, ly: 0.5, sx: 0.25, sy: 0.02, t: 0.1 },
  soon1:   { z: 57, az: 2.3, r: 27, up: 10, ly: 0.5, sx: -0.27, sy: 0, t: 0.22 },
  soon2:   { z: 84, az: 3.6, r: 27, up: 10, ly: 0.5, sx: 0.25, sy: 0, t: 0.36 },
  soon3:   { z: 110, az: 4.4, r: 28, up: 11, ly: 0.5, sx: -0.27, sy: 0, t: 0.5 },
  cut:     { z: 134, az: 3.7, r: 30, up: 14, ly: 0, sx: 0, sy: 0, t: 0.62 },
  town:    { z: 160, az: 3.55, r: 34, up: 13, ly: 0, sx: 0.2, sy: 0, t: 0.8 },
  sea:     { z: END, az: PI + 0.18, r: 44, up: 13, ly: 7, sx: 0, sy: 0.06, t: 1 },
};
const stops = $$('[data-stop]'); let marks = [];
const measure = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  marks = stops.map((el) => { const r = el.getBoundingClientRect(); const top = r.top + scrollY; const y = el.dataset.stop === 'summit' ? 0 : top + (r.height - innerHeight) * 0.42; return { y: clamp(y, 0, max), k: book[el.dataset.stop], el }; });
  marks[marks.length - 1].y = max;
};
const keys = Object.keys(book.summit);
const poseAt = (y) => {
  let i = 0; while (i < marks.length - 2 && y > marks[i + 1].y) i++;
  const a = marks[i], b = marks[i + 1]; const u = clamp((y - a.y) / Math.max(1, b.y - a.y)); const s = u * u * (3 - 2 * u); const o = {}; keys.forEach((q) => { o[q] = mix(a.k[q], b.k[q], s); }); return o;
};

/* ---------- elevation profile ---------- */
const HP = (z) => clamp(pathH(z) / TOP);
const jag = (z) => clamp(HP(z) + noise(z * 0.13 + 5, 2) * 0.16 * smooth(0, 14, z) * smooth(SHORE + 6, SHORE - 30, z));
let area = 'M0 60'; for (let i = 0; i <= 100; i++) area += `L${i * 10} ${(58 - jag((i / 100) * END) * 54).toFixed(1)}`; area += 'L1000 60Z';
$('.all').setAttribute('d', area); $('.done').setAttribute('d', area);
const links = [['summit', 'Summit', '#page'], ...PROJECTS.map((p) => [p.id, p.name, `#${p.id}`]), ['cut', 'Skills', '#skills'], ['town', 'Languages', '#languages'], ['sea', 'Contact', '#contact']];
$('#stops').innerHTML = links.map(([k, n, h]) => `<a href="${h}" data-k="${k}" style="left:${(book[k].z / END) * 100}%">${n}</a>`).join('');
const dot = $('#dot'), alt = $('#alt'), done = $('.done');

/* ---------- motion ---------- */
let lenis = null;
if (!reduce) { lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 }); window.__lenis = lenis; lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; const m = marks.find((q) => q.k === book[a.dataset.k]) || marks.find((q) => `#${q.el.id}` === a.getAttribute('href')); if (!m) return;
  e.preventDefault(); if (lenis) lenis.scrollTo(m.y, { duration: 2.2, easing: (t) => 1 - Math.pow(1 - t, 4) }); else scrollTo(0, m.y);
});

if (!reduce) {
  gsap.from('.name span', { yPercent: 85, duration: 1.5, ease: 'expo.out', stagger: 0.07, delay: 0.15 });
  gsap.from('.hero-copy', { clipPath: 'inset(100% 0 0 0)', duration: 1.1, ease: 'expo.out', delay: 0.7 });
  // sheets stand up from the ground, then fold back down behind you
  $$('.sheet').forEach((s, i) => {
    const dir = i % 2 ? 1 : -1;
    gsap.fromTo(s, { rotationX: 74, rotationZ: dir * 5, yPercent: 26, transformPerspective: 1500 }, { rotationX: 0, rotationZ: 0, yPercent: 0, ease: 'power3.out', scrollTrigger: { trigger: s.parentElement, start: 'top 92%', end: 'top 12%', scrub: true } });
    gsap.fromTo($('.phone', s), { y: 190, rotation: dir * -14 }, { y: 0, rotation: 0, ease: 'back.out(1.4)', scrollTrigger: { trigger: s.parentElement, start: 'top 50%', end: 'top 4%', scrub: true } });
  });
  $$('.strata > li').forEach((li, i) => {
    // pebbles roll in along the layer and settle upright
    $$('.pebbles li', li).forEach((p, j) => { const from = 420 + j * 130; gsap.from(p, { x: from, ease: 'power2.out', scrollTrigger: { trigger: li, start: 'top 98%', end: 'center 56%', scrub: 0.4 } }); gsap.from($('.peb', p), { rotation: from * 1.1, ease: 'power2.out', scrollTrigger: { trigger: li, start: 'top 98%', end: 'center 56%', scrub: 0.4 } }); });
    gsap.from($('b', li), { x: i % 2 ? 160 : 80, ease: 'none', scrollTrigger: { trigger: li, start: 'top bottom', end: 'center 55%', scrub: true } });
    gsap.from($$(':scope > svg path', li), { x: i % 2 ? 90 : -90, scaleX: 1.25, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: { trigger: li, start: 'top bottom', end: 'top 20%', scrub: true } });
  });
  const sign = gsap.timeline({ scrollTrigger: { trigger: '.signs', start: 'top 55%', toggleActions: 'play none none reverse' } });
  sign.from('.sign h2,.sign ul,.post', { y: 700, duration: 1, ease: 'expo.out' }).fromTo('.sign', { rotation: -4 }, { rotation: 0, duration: 1.8, ease: 'elastic.out(1.1,.32)' }, 0.45);
  gsap.timeline({ scrollTrigger: { trigger: '.signs', start: 'bottom 165%', end: 'bottom 88%', scrub: true } }).to('.signs .sign', { y: () => innerHeight * 1.3, ease: 'power2.in' }).set('.signs .sign', { autoAlpha: 0 });
  gsap.from('.sea h2,.sea p', { yPercent: 60, clipPath: 'inset(0 0 100% 0)', stagger: 0.08, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.sea', start: 'top 45%', toggleActions: 'play none none reverse' } });
}

const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse.tx = (e.clientX / innerWidth) * 2 - 1; mouse.ty = (e.clientY / innerHeight) * 2 - 1; } });
const nameEl = $('.name'), root = document.documentElement; const nf = new Intl.NumberFormat('en');
let lastAlt = '', cur = null; const t0 = performance.now(); let frames = 0, fpsT = t0;
function frame(now) {
  requestAnimationFrame(frame); if (document.hidden) return;
  mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
  const y = scrollY; const k = poseAt(y); if (reduce) { mouse.x = 0; mouse.y = 0; }
  const covered = $('.ground').getBoundingClientRect(); const hidden = covered.top <= 0 && covered.bottom >= innerHeight;
  if (gl && !hidden) gl.render(k, reduce ? 4 : (now - t0) / 1000, mouse);
  root.style.setProperty('--t', k.t.toFixed(3));
  nameEl.style.transform = `translate3d(${mouse.x * -14}px,${-y * 0.34}px,0)`; nameEl.style.visibility = y > innerHeight * 3 ? 'hidden' : 'visible';
  const m = Math.round(HP(k.z) * 2308); const txt = `${nf.format(m)} m`; if (txt !== lastAlt) { alt.textContent = lastAlt = txt; }
  const u = clamp(k.z / END); dot.style.left = `${u * 100}%`; dot.style.top = `${((58 - jag(k.z) * 54) / 60) * 30}px`; done.style.clipPath = `inset(0 ${(1 - u) * 100}% 0 0)`;
  let near = marks[0]; marks.forEach((q) => { if (Math.abs(q.y - y) < Math.abs(near.y - y)) near = q; });
  if (near !== cur) { cur = near; const key = Object.keys(book).find((q) => book[q] === near.k); $$('#stops a').forEach((a) => { if (a.dataset.k === key) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
  if (++frames === 60) { window.__fps = Math.round(60000 / (now - fpsT)); frames = 0; fpsT = now; }
}
measure(); addEventListener('resize', measure); addEventListener('load', () => { measure(); ScrollTrigger.refresh(); }); document.fonts.ready.then(measure);
requestAnimationFrame(frame);
