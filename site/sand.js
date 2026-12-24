// A metal plate covered in sand, on the graphics card. Every grain has a position and moves on its own.
// The plate either rings on a note (sand gathers where it keeps still, Chladni's figures) or settles into a drawing.
// A change always travels as a ring: grains the ring has passed follow the new order, the others still follow the old one.
const { hex } = GLK;

const HASH = `vec2 r2(vec2 p,float t){ uvec3 x=uvec3(uvec2(p*8192.),uint(t*997.)); x=((x>>8U)^x.yzx)*1103515245U; x=((x>>8U)^x.yzx)*1103515245U; x=((x>>8U)^x.yzx)*1103515245U; return vec2(x.xy)/4294967295.; }`;

const MOVE = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D uPos, uDrawA, uDrawB;
uniform vec3 uA, uB;      // before and after the ring: note n, note m, 1 when drawing
uniform vec2 uAsp;
uniform vec4 uRing;       // x, y, radius, strength
uniform vec4 uHand;       // x, y, and how far the pointer moved
uniform vec4 uBow;        // x, y, -, pressure
uniform vec4 uBox[6]; uniform float uSoft[6], uEdge; uniform int uN;
uniform float uT, uDt, uVib;
${HASH}
float wave(vec2 nm,vec2 p){ vec2 q=(p+uAsp)*.5; const float P=3.14159; return cos(nm.x*P*q.x)*cos(nm.y*P*q.y)-cos(nm.y*P*q.x)*cos(nm.x*P*q.y); }
void main(){
  vec4 s=texture(uPos,uv); vec2 p=s.xy, goalA=texture(uDrawA,uv).xy, goalB=texture(uDrawB,uv).xy;
  vec2 r=r2(uv,uT)-.5, k=r2(uv.yx,uT+3.7)-.5; float own=.55+.9*fract(uv.x*917.3+uv.y*331.7), luck=.5*(fract(uv.y*77.7+uv.x*31.)+fract(uv.x*193.1+uv.y*57.3));
  vec2 away=p-uRing.xy; float R=length(away); bool passed=R<uRing.z; vec3 S=passed?uB:uA; vec2 goal=passed?goalB:goalA;

  if(S.z<.5){
    float e=.004, a=wave(S.xy,p); vec2 g=vec2(wave(S.xy,p+vec2(e,0.))-wave(S.xy,p-vec2(e,0.)),wave(S.xy,p+vec2(0.,e))-wave(S.xy,p-vec2(0.,e)))/(2.*e);
    float m=max(0.,abs(a)-.03-.3*fract(uv.x*51.7+uv.y*977.1)*fract(uv.y*13.3+uv.x*71.9));
    p+=(-sign(a)*g/(length(g)+3.)*min(m*.95,.34)*own+(r+k)*min(m,.8)*.62)*uVib*uDt;
  } else {
    vec2 d=goal-p; float L=length(d), rate=1.-exp(-uDt*uVib*3.1*own);
    p+=d*rate+(r+k)*min(L*.55,.26)*uVib*uDt*4.2*smoothstep(0.,.02,L)+vec2(-d.y,d.x)*.35*rate;
  }
  // the ring throws grains forward as it goes by
  p+=(away/(R+.02)*.95+(r+k)*.9)*exp(-pow((R-uRing.z)*10.,2.))*uRing.w*uDt*1.7;
  // a hand drawn through the sand leaves a furrow
  float reach=dot(uHand.zw,uHand.zw);
  if(reach>0.){ vec2 q=p-(uHand.xy-uHand.zw); q-=uHand.zw*clamp(dot(q,uHand.zw)/reach,0.,1.); float b=exp(-dot(q,q)*620.); p+=(q/(length(q)+.004)*(.02+.03*luck)+uHand.zw*.12+(r+k)*.02)*b; }
  if(uBow.w>0.){ vec2 q=p-uBow.xy; float b=exp(-dot(q,q)*70.)*uBow.w; p+=(q/(length(q)+.02)*.2+(r+k)*.5)*b*uDt*3.; }
  // anything lying on the plate pushes the sand aside, and the edge of that sand is loose
  for(int i=0;i<6;i++){ if(i>=uN)break; vec2 q=p-uBox[i].xy, h=uBox[i].zw, w=abs(q)-h+uEdge; float d=length(max(w,0.))+min(max(w.x,w.y),0.)-uEdge, room=.004+uSoft[i]*luck;
    if(d<room){ vec2 n=(w.x>0.&&w.y>0.)?normalize(w):(w.x>w.y?vec2(1.,0.):vec2(0.,1.)); vec2 sg=vec2(q.x<0.?-1.:1.,q.y<0.?-1.:1.); p+=n*sg*(room-d)*(1.-exp(-uDt*13.)); } }
  p+=(uAsp*1.02-abs(p))*sign(p)*step(uAsp*1.02,abs(p));
  o=vec4(p,s.z,1.);
}`;

const GRAIN_V = `#version 300 es
precision highp float; uniform sampler2D uPos; uniform vec2 uAsp; uniform float uSize; uniform int uS; out vec4 c;
void main(){ vec4 s=texelFetch(uPos,ivec2(gl_VertexID%uS,gl_VertexID/uS),0); gl_Position=vec4(s.xy/uAsp,0.,1.); gl_PointSize=uSize*(.75+.6*s.z); c=vec4(.55+.45*s.z,fract(s.z*91.7),0.,0.); }`;
const GRAIN_F = `#version 300 es
precision highp float; in vec4 c; out vec4 o; void main(){ vec2 q=gl_PointCoord*2.-1.; float a=max(0.,1.-dot(q,q)); o=vec4(a*c.x,a*c.x*c.y,0.,1.); }`;

// Light comes from the top left. The amount of sand is its height, so heaps have a lit side and a shadow.
const LIGHT = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D uD; uniform vec2 uRes, uAsp, uMode, uLight; uniform vec3 uPlate, uDark, uPale; uniform vec4 uRing; uniform float uVib, uT, uDraw, uPx;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float H(vec2 u){ return 1.-exp(-texture(uD,u).r*.62); }
void main(){
  vec2 px=uPx/uRes, p=(uv*2.-1.)*uAsp; vec4 d=texture(uD,uv); float h=H(uv);
  vec2 q=(p+uAsp)*.5; const float P=3.14159; float w=(cos(uMode.x*P*q.x)*cos(uMode.y*P*q.y)-cos(uMode.y*P*q.x)*cos(uMode.x*P*q.y))*(1.-uDraw);
  float brush=vn(vec2(p.x*3.,p.y*420.))*.5+vn(vec2(p.x*9.,p.y*900.))*.5, sheen=exp(-pow(length((p-uLight)*vec2(.7,1.)),2.)*.75);
  vec3 plate=uPlate*(.62+.95*sheen)*(.94+.12*brush); plate+=uPlate*w*w*.34*uVib*(.6+.4*sin(uT*46.)); plate*=1.-.34*smoothstep(.6,1.25,length(p/uAsp));
  float R=length(p-uRing.xy)-uRing.z; plate+=(uPlate*1.5+.02)*(exp(-pow(R*9.,2.))+.45*exp(-pow((R+.16)*12.,2.)))*uRing.w*(.75+.5*brush);
  float sh=0.; for(int i=1;i<=4;i++) sh+=H(uv+vec2(-1.7,2.3)*px*float(i)); plate*=1.-min(sh*.17,.52);
  float gx=H(uv+vec2(px.x,0.))-H(uv-vec2(px.x,0.)),gy=H(uv+vec2(0.,px.y))-H(uv-vec2(0.,px.y)); vec3 n=normalize(vec3(-gx*2.4,-gy*2.4,.62));
  float lit=max(0.,dot(n,normalize(vec3(-.62,.72,.5)))), tone=d.g/max(d.r,.001);
  vec3 sand=mix(uDark,uPale,tone*.75+.12); sand*=.42+1.02*lit; sand+=uPale*.7*pow(h1(floor(uv*uRes/uPx)),26.)*.6;
  o=vec4(pow(mix(plate,sand,smoothstep(.1,.62,h)),vec3(.94)),1.);
}`;

export function createSand(canvas, { side, size: grainSize }) {
  const gl = GLK.start(canvas);
  if (!gl) return null;
  if (!gl.getExtension('EXT_color_buffer_float')) { document.documentElement.classList.add('no-gl'); return null; }
  const COUNT = side * side, move = GLK.program(gl, MOVE), grain = GLK.program(gl, GRAIN_F, GRAIN_V), light = GLK.program(gl, LIGHT), empty = gl.createVertexArray();
  let w = 1, h = 1, asp = [1, 1], dpr = 1, front, back, heap, grainNow = grainSize;
  const drawings = new Map(), queue = [];

  const points = (data) => GLK.tex(gl, { data, w: side, h: side, internal: gl.RGBA32F, format: gl.RGBA, type: gl.FLOAT }, { filter: gl.NEAREST });
  function buffer(data) {
    const tex = points(data), fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex, fb, w: side, h: side };
  }
  // sand spread evenly over the whole plate
  function spread() {
    const d = new Float32Array(COUNT * 4);
    for (let i = 0; i < COUNT; i++) { d[i * 4] = ((Math.floor(i / side) / side) * 2 - 1 + Math.random() * .01) * asp[0]; d[i * 4 + 1] = (Math.random() * 2 - 1) * asp[1]; d[i * 4 + 2] = Math.random(); }
    return d;
  }
  // one handful, dropped at a point given in pixels
  function handful(x, y) {
    const d = new Float32Array(COUNT * 4), [cx, cy] = toPlate(x, y);
    for (let i = 0; i < COUNT; i++) { const a = Math.random() * 6.2832; let r; do r = Math.random(); while (Math.random() > r * (1 - r) * 4); r = r * .8 + (Math.random() < .03 ? Math.random() * .3 : 0); d[i * 4] = cx + Math.cos(a) * r; d[i * 4 + 1] = cy + Math.sin(a) * r * .94; d[i * 4 + 2] = Math.random(); }
    return d;
  }
  // Gives every grain a place inside a drawing. Grains keep to their own part of the plate, so a change reads as a flow.
  function places(draw) {
    const k = Math.min(1, 900 / w), W = Math.round(w * k), Hh = Math.round(h * k), c = GLK.canvas(W, Hh), x = c.getContext('2d', { willReadFrequently: true });
    x.scale(k, k); draw(x);
    const px = x.getImageData(0, 0, W, Hh).data, ink = [];
    for (let i = 0; i < W; i++) for (let j = 0; j < Hh; j++) if (px[(j * W + i) * 4 + 3] > 110) ink.push(j * W + i);
    if (!ink.length) return { data: spread(), grain: grainSize };
    const out = new Float32Array(COUNT * 4), M = ink.length;
    for (let col = 0; col < side; col++) {
      const from = Math.floor(col / side * M), part = ink.slice(from, Math.max(from + 1, Math.floor((col + 1) / side * M))).sort((a, b) => a - b), n = part.length;
      for (let row = 0; row < side; row++) {
        const v = part[Math.min(n - 1, Math.floor((row + Math.random()) / side * n))], i = (row * side + col) * 4;
        let X = (v % W + Math.random()) / W, Y = (Math.floor(v / W) + Math.random()) / Hh;
        if (Math.random() < .035) { const z = Math.pow(Math.random(), 2) * .1; X += (Math.random() - .5) * z; Y += (Math.random() - .5) * z; } // a few always miss
        out[i] = (X * 2 - 1) * asp[0]; out[i + 1] = (1 - Y * 2) * asp[1];
      }
    }
    return { data: out, grain: Math.min(3, Math.max(grainSize, Math.sqrt(M / (k * k) / COUNT) * 2.45)) }; // big letters need bigger grains to be covered
  }
  const toPlate = (x, y) => [(x / w * 2 - 1) * asp[0], (1 - y / h * 2) * asp[1]];
  const make = (name) => { const i = queue.findIndex((q) => q[0] === name); if (i < 0) return; const [, draw] = queue.splice(i, 1)[0]; const p = places(draw); if (drawings.has(name)) gl.deleteTexture(drawings.get(name).tex); drawings.set(name, { tex: points(p.data), grain: p.grain }); };
  const drawing = (name) => { make(name); return drawings.get(name) || drawings.get('all'); };

  return {
    gl, toPlate,
    get asp() { return asp; },
    resize(width, height, ratio) {
      w = width; h = height; dpr = ratio; asp = w > h ? [w / h, 1] : [1, h / w];
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      if (heap) heap.free(); heap = GLK.target(gl, canvas.width, canvas.height, 'rg');
      for (const d of drawings.values()) gl.deleteTexture(d.tex); drawings.clear(); queue.length = 0;
      drawings.set('all', { tex: points(spread()), grain: grainSize });
    },
    // a lighter picture for a slow phone; the drawings themselves don't change
    detail(ratio) { dpr = ratio; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); heap.free(); heap = GLK.target(gl, canvas.width, canvas.height, 'rg'); },
    lay(x, y) { const d = x === undefined ? spread() : handful(x, y); if (x !== undefined) drawings.set('heap', { tex: points(d), grain: grainSize }); for (const b of [front, back]) if (b) { gl.deleteTexture(b.tex); gl.deleteFramebuffer(b.fb); } front = buffer(d); back = buffer(d); },
    // register a drawing; it is worked out when it is needed, or one at a time while nothing else happens
    set(name, draw) { const i = queue.findIndex((q) => q[0] === name); if (i >= 0) queue.splice(i, 1); queue.push([name, draw]); },
    prepare() { if (queue.length) make(queue[0][0]); return queue.length; },
    step(o) {
      const side3 = (s) => (s.mode ? [...s.mode, 0] : [1, 2, 1]);
      move.set({ uPos: front, uDrawA: drawing(o.from.draw || 'all').tex, uDrawB: drawing(o.to.draw || 'all').tex, uA: side3(o.from), uB: side3(o.to), uAsp: asp, uRing: o.ring, uHand: o.hand, uBow: o.bow, uBox: o.boxes, uN: o.count, uSoft: o.soft, uEdge: .03, uT: o.t % 50, uDt: o.dt, uVib: o.vib }).draw(back);
      [front, back] = [back, front];
    },
    paint(o) {
      grainNow = GLK.damp(grainNow, drawing(o.to.draw || 'all').grain, 2.2, o.dt);
      gl.bindFramebuffer(gl.FRAMEBUFFER, heap.fb); gl.viewport(0, 0, heap.w, heap.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      grain.set({ uPos: front, uAsp: asp, uSize: grainNow * dpr, uS: side }); gl.bindVertexArray(empty); gl.drawArrays(gl.POINTS, 0, COUNT); gl.bindVertexArray(null); gl.disable(gl.BLEND);
      light.set({ uD: heap, uRes: [canvas.width, canvas.height], uAsp: asp, uMode: o.to.mode || [1, 2], uLight: [-.55 * asp[0], .5 * asp[1]], uPlate: o.plate, uDark: o.dark, uPale: o.pale, uRing: o.ring, uVib: o.vib, uT: o.t, uDraw: o.to.mode ? 0 : 1, uPx: dpr }).draw(null);
    },
  };
}
export const rgb = hex;

// ---------- drawings ----------
const INK = 100;
// Kufam for Latin and Arabic. The Tifinagh typeface only comes in regular, so it is drawn thicker and a little further apart.
function pen(x, text, font) {
  x.font = font.replace('$', INK); x.textBaseline = 'alphabetic';
  if (!font.includes('Tifinagh')) { x.fillText(text, 0, 0); return; }
  x.lineWidth = 7.5; x.lineJoin = x.lineCap = 'round'; let at = 0;
  for (const c of text) { x.strokeText(c, at, 0); x.fillText(c, at, 0); at += x.measureText(c).width + 7; }
}
// The real edges of what is on a canvas. Browsers report the wrong height for variable fonts, and draw them differently when large, so this looks at the pixels.
function edges(c, x) {
  const W = c.width, H = c.height, d = x.getImageData(0, 0, W, H).data; let l = W, r = -1, t = H, b = -1;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 110) { if (i < l) l = i; if (i > r) r = i; if (j < t) t = j; if (j > b) b = j; }
  return r < l ? null : { x: l, y: t, w: r - l + 1, h: b - t + 1 };
}
function write(text, font, kx, ky) {
  const c = GLK.canvas(INK * (text.length * 1.25 + 1) * kx, INK * 2.7 * ky), x = c.getContext('2d', { willReadFrequently: true });
  x.scale(kx, ky); x.translate(INK * .5, INK * 1.7); pen(x, text, font); return { c, e: edges(c, x) || { x: 0, y: 0, w: c.width, h: c.height } };
}
const known = new Map(), shape = (text, font) => { const key = font + text; if (!known.has(key)) { const { e } = write(text, font, 1, 1); known.set(key, { w: e.w, h: e.h }); } return known.get(key); };
// Rows of huge letters that fill a box. Every row takes the full width; the whole may stretch a little to use the height.
export const fill = (rows, box, { stretch = 1.12, gap = .07, even = 9 } = {}) => (x) => {
  const list = rows.map(([text, font]) => { const e = shape(text, font); return { text, font, e, k: box.w / e.w }; }), least = Math.min(...list.map((r) => r.k)), space = gap * box.w * (list.length - 1);
  for (const r of list) r.k = Math.min(r.k, least * even); // a short word next to a long one must not shout
  const tall = list.reduce((s, r) => s + r.e.h * r.k, 0), fit = (box.h - space) / tall, kx = Math.min(1, fit), ky = Math.min(stretch, fit);
  let top = box.y + (box.h - tall * ky - space) / 2;
  for (const { text, font, e, k } of list) {
    const px = x.getTransform().a, big = write(text, font, k * kx * px, k * ky * px), w = e.w * k * kx;
    x.drawImage(big.c, big.e.x, big.e.y, big.e.w, big.e.h, box.x + (box.w - w) / 2, top, w, e.h * k * ky);
    top += e.h * k * ky + gap * box.w;
  }
};
