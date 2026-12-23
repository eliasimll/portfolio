(() => {
  const { gsap, ScrollTrigger, Lenis, PROJECTS, PROFILE } = window; gsap.registerPlugin(ScrollTrigger);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement; const small = () => innerWidth < 820;
  const C = { madder: '#b0122b', wine: '#4d0819', indigo: '#232f86', saffron: '#f5a90f', wool: '#fbeeda', leaf: '#0d7a58', rose: '#ee6b93', night: '#141b45', black: '#1d0a12' };
  const LOOK = {
    crochet: { g: C.rose, ink: '#3a0416', name: C.wool, a: C.wine, b: C.saffron, c: C.wool, lines: ['Crochet', 'by Nes'] },
    soon1: { g: C.leaf, ink: C.wool, name: C.saffron, a: C.black, b: C.wool, c: C.madder, lines: ['Coming', 'soon'] },
    soon2: { g: C.saffron, ink: '#33240a', name: C.indigo, a: C.black, b: C.wool, c: C.leaf, lines: ['Bien', 'tôt'] },
    soon3: { g: C.indigo, ink: C.wool, name: C.wool, a: C.saffron, b: C.wool, c: C.rose, lines: ['Almost', 'there'] },
  };

  /* ---------- content ---------- */
  $('#work').outerHTML = PROJECTS.map((p, i) => `
    <section class="proj ${i % 2 ? 'flip' : ''}" id="${i ? p.id : 'work'}" data-band="proj" data-p="${p.id}" style="--ink:${LOOK[p.id].ink}">
      <div class="shot"><live-screen project="${p.id}" view="d"></live-screen></div>
      <div class="side"><h2 class="vh">${p.name}</h2><div class="woven-name" aria-hidden="true"></div>
        <div class="patch"><p class="what">${p.what}</p><p>${p.text}</p></div>
        <p class="acts"><a class="tab light" href="${p.url}"${p.soon ? '' : ' target="_blank" rel="noopener"'}>${p.soon ? 'Tell me when it’s ready' : 'Visit the site'}</a></p></div>
    </section>`).join('');
  $$('[data-mail]').forEach((a) => { a.href = `mailto:${PROFILE.email}`; }); $$('[data-git]').forEach((a) => { a.href = PROFILE.github; });

  // punched cards: every letter is its real 8-bit code, holes are cut right through the card
  const LOGOS = window.LOGOS, IDS = window.STACK_LIST; const label = (id) => (id === 'leetcode' ? 'LeetCode 150+' : LOGOS[id].name);
  $('#punch').innerHTML = IDS.map((id, k) => {
    const s = label(id);
    const w = s.length * 17 + 34; let d = `M14 0H${w}V176H0V14Z`;
    [...s].forEach((ch, i) => { const code = ch.charCodeAt(0); for (let b = 0; b < 8; b++) if ((code >> (7 - b)) & 1) { const x = 19 + i * 17, y = 42 + b * 16; d += `M${x} ${y - 5}a5 5 0 1 0 .01 0Z`; } });
    return `<li><button class="card" type="button" aria-pressed="${k === 0}" data-word="${id}"><svg viewBox="0 0 ${w} 176" role="img" aria-label="${s}"><path fill-rule="evenodd" d="${d}"/><text x="18" y="24">${s}</text></svg></button></li>`;
  }).join('');
  $('#punch').insertAdjacentHTML('afterend', '<div id="sample" aria-hidden="true"></div><div id="frieze" aria-hidden="true"></div>');
  document.body.insertAdjacentHTML('beforeend', `<svg id="shuttle" viewBox="0 0 150 34" aria-hidden="true"><path d="M0 17C22 3 44 0 75 0s53 3 75 17c-22 14-44 17-75 17S22 31 0 17Z" fill="#c98544"/><path d="M0 17C22 3 44 0 75 0s53 3 75 17c-24-8-46-10-75-10S24 9 0 17Z" fill="#e9b473"/><rect x="38" y="9" width="74" height="16" rx="8" fill="#5b2a12"/><rect x="46" y="10.500" width="58" height="13" rx="3" fill="#f5a90f"/><path d="M50 11v12M55 11v12M60 11v12M65 11v12M70 11v12M75 11v12M80 11v12M85 11v12M90 11v12M95 11v12M100 11v12" stroke="#b87400" stroke-width="1.200"/></svg>`);

  /* ---------- the painter: one pixel of this canvas is one stitch ---------- */
  const pat = document.createElement('canvas'); const g = pat.getContext('2d', { willReadFrequently: true });
  let cell = 6, N = 240, M = 100, endPx = 0;
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const tmp = document.createElement('canvas'); const tg = tmp.getContext('2d', { willReadFrequently: true });
  function weave(text, x, y, w, h, color, { font = '900 200px Anybody', stretch = false, align = 'center', px = 0, stroke = 0, stretchCss = '', ctx = g, shade = '' } = {}) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (w < 2 || h < 2) return;
    const fam = px ? font.replace(/\d+px/, `${px}px`) : font; tmp.width = w; tmp.height = h; tg.font = fam; if (tg.fontStretch !== undefined && stretchCss) tg.fontStretch = stretchCss;
    tg.textBaseline = 'alphabetic'; const m = tg.measureText(text); const bw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight + stroke, bh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + stroke;
    let sx = px ? 1 : w / bw, sy = px ? 1 : h / bh; if (!px && !stretch) sx = sy = Math.min(sx, sy);
    const ox = align === 'left' ? 0 : align === 'right' ? w - bw * sx : (w - bw * sx) / 2, oy = px ? 0 : (h - bh * sy) / 2;
    tg.setTransform(sx, 0, 0, sy, Math.round(ox), Math.round(oy)); tg.fillStyle = '#fff'; const tx = m.actualBoundingBoxLeft + stroke / 2, ty = m.actualBoundingBoxAscent + stroke / 2; tg.fillText(text, tx, ty);
    if (stroke) { tg.strokeStyle = '#fff'; tg.lineWidth = stroke; tg.lineJoin = 'miter'; tg.strokeText(text, tx, ty); }
    tg.setTransform(1, 0, 0, 1, 0, 0); const d = tg.getImageData(0, 0, w, h).data;
    const put = (dx, dy, c) => { ctx.fillStyle = c; for (let j = 0; j < h; j++) { let s = -1; for (let i = 0; i <= w; i++) { const on = i < w && d[(j * w + i) * 4 + 3] > 118; if (on && s < 0) s = i; if (!on && s >= 0) { ctx.fillRect(x + s + dx, y + j + dy, i - s, 1); s = -1; } } } };
    if (shade) { put(2, 2, shade); put(1, 1, shade); } put(0, 0, color);
  }
  // a technology mark, stitch by stitch
  function weaveLogo(id, x, y, size, color) {
    const q = Math.round(size); tmp.width = q; tmp.height = q; tg.setTransform(q / 24, 0, 0, q / 24, 0, 0); tg.fillStyle = '#fff'; tg.fill(new Path2D(LOGOS[id].d)); tg.setTransform(1, 0, 0, 1, 0, 0);
    const d = tg.getImageData(0, 0, q, q).data; g.fillStyle = color; for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) if (d[(j * q + i) * 4 + 3] > 112) g.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1);
  }
  const lum = (h) => { const n = parseInt(h.slice(1), 16); return (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255; };
  // motif bands, all mirrored around the centre warp
  const mirror = (y, h, f) => { const c = N / 2; for (let j = 0; j < h; j++) for (let i = 0; i < c; i++) { const k = f(i, j); if (k) { g.fillStyle = k; g.fillRect(c + i, y + j, 1, 1); g.fillRect(c - 1 - i, y + j, 1, 1); } } };
  const motif = {
    zig: (y, h, a, b, p = 12) => mirror(y, h, (i, j) => { const t = Math.abs((i % (p * 2)) - p); const v = j - t * (h - 4) / p; return v >= 0 && v < 4 ? a : v >= 4 && b ? b : ''; }),
    lozenge: (y, h, cs, p = h) => mirror(y, h, (i, j) => { const d = Math.abs(((i + p / 2) % p) - p / 2 + 0.5) + Math.abs(j - h / 2 + 0.5); const k = Math.floor((h / 2 - d) / Math.max(2, Math.round(h / 2 / cs.length))); return k >= 0 && d < h / 2 ? cs[Math.min(cs.length - 1, k)] : ''; }),
    teeth: (y, h, a, up = true) => mirror(y, h, (i, j) => { const t = Math.floor(Math.abs((i % (h * 2)) - h + 0.5)); return (up ? h - 1 - j : j) <= h - 1 - t ? a : ''; }),
    comb: (y, h, a) => mirror(y, h, (i, j) => (j < 2 || i % 4 < 2 ? a : '')),
    check: (y, h, a, b) => mirror(y, h, (i, j) => ((Math.floor(i / 3) + Math.floor(j / 3)) % 2 ? a : b)),
  };
  const border = (y, a, b, c, ground) => { // a full braid between two sections, 34 rows, centred on y
    y = Math.round(y) - 17; rect(0, y, N, 34, ground); rect(0, y, N, 2, b); motif.teeth(y + 2, 6, b, false); motif.lozenge(y + 9, 16, [a, c, b], 20); motif.teeth(y + 26, 6, b, true); rect(0, y + 32, N, 2, b);
  };
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.left / cell), y: Math.round((r.top + scrollY) / cell), w: Math.round(r.width / cell), h: Math.round(r.height / cell) }; };
  const imgs = {}; const loadImg = (id) => new Promise((res) => { const i = new Image(); i.onload = () => { imgs[id] = i; res(); }; i.onerror = res; i.src = `../../shared/shots/${id}-d.webp`; });
  const spools = [];

  function paint() {
    const s = small(); N = s ? 104 : Math.round(Math.min(280, Math.max(200, innerWidth / 6)) / 2) * 2; cell = root.clientWidth / N; root.style.setProperty('--cell', `${cell}px`); root.style.setProperty('--band', s ? 52 : 46); root.style.setProperty('--frieze', s ? 6 * 34 : 3 * 40);
    $$('.woven-name').forEach((e) => e.style.setProperty('--rows', 46));
    // hero composition, in rows
    const H = Math.round($('.hero').clientHeight / cell); const foot = $('.hero-foot'); const footRows = Math.ceil(foot.offsetHeight / cell); const loomRow = Math.round(H * (s ? 0.9 : 0.865)); const footY = loomRow - footRows - (s ? 8 : 6); foot.style.top = `${footY * cell}px`;
    M = Math.min(4000, Math.ceil(root.scrollHeight / cell)); pat.width = N; pat.height = M;
    const bands = $$('[data-band]').map((el) => ({ el, k: el.dataset.band, ...box(el) }));
    const ground = { hero: C.madder, story: C.indigo, cards: C.saffron, tongues: C.leaf, end: C.madder };
    bands.forEach((b) => rect(0, b.y, N, b.h + 1, b.k === 'proj' ? LOOK[b.el.dataset.p].g : ground[b.k]));

    // hero
    const top = s ? 16 : 13; rect(0, 0, N, top - 3, C.wine); motif.lozenge(1, top - 5, [C.saffron, C.madder, C.wool], top + 3); rect(0, top - 3, N, 1, C.saffron);
    const pad = s ? 5 : 8, two = s ? 24 : 26; const nameH = footY - top - two - (s ? 14 : 11);
    weave('ELIAS', pad, top + 1, N - pad * 2, nameH, C.wool, { font: '900 200px Anybody', stretchCss: 'ultra-expanded', stretch: true, shade: C.wine });
    const ty = top + nameH + (s ? 6 : 5); const half = N / 2; rect(0, ty, half, two, C.saffron); rect(half, ty, half, two, C.indigo);
    motif.comb(ty - 1, 2, C.wool); motif.comb(ty + two - 1, 2, C.wool);
    weave('ⵉⵍⵢⴰⵙ', 6, ty + 5, half - 12, two - 9, C.wine, { font: '400 200px "Noto Sans Tifinagh"', stroke: s ? 5 : 8 });
    weave('إلياس', half + 6, ty + 3, half - 12, two - 6, C.wool, { font: '400 200px Rakkas' });

    // borders between bands
    const pal = { story: [C.saffron, C.wool, C.madder, C.wine], cards: [C.madder, C.wool, C.wine, C.madder], tongues: [C.saffron, C.wool, C.madder, C.wine], end: [C.saffron, C.wool, C.leaf, C.wine] };
    bands.slice(1).forEach((b) => { const k = b.k === 'proj' ? (({ a, b: bb, c }) => [bb, C.wool, c, a])(LOOK[b.el.dataset.p]) : pal[b.k]; border(b.y, k[0], k[1], k[2], k[3]); });
    const st = bands.find((b) => b.k === 'story'); motif.zig(st.y + 30, 16, C.saffron, '', 12); motif.zig(st.y + 38, 16, C.rose, '', 12); motif.zig(st.y + st.h - 44, 16, C.leaf, '', 12);

    // projects: the page itself, woven, inside a stitched frame
    bands.filter((b) => b.k === 'proj').forEach((b) => {
      const L = LOOK[b.el.dataset.p]; const shot = $('.shot', b.el); const r = box(shot); const f = 3; rect(r.x - 1, r.y - 1, r.w + 2, r.h + 2, L.a); for (let i = 0; i < r.w; i += 4) { rect(r.x + i, r.y + 1, 2, 1, L.b); rect(r.x + i, r.y + r.h - 2, 2, 1, L.b); } for (let i = 0; i < r.h; i += 4) { rect(r.x + 1, r.y + i, 1, 2, L.b); rect(r.x + r.w - 2, r.y + i, 1, 2, L.b); }
      const im = imgs[b.el.dataset.p]; const iw = r.w - f * 2, ih = r.h - f * 2; if (im) { g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, im.width, im.width * ih / iw, r.x + f, r.y + f, iw, ih); }
      const sc = $('live-screen', shot), o = shot.getBoundingClientRect(); Object.assign(sc.style, { left: `${(r.x + f) * cell - o.left}px`, top: `${(r.y + f) * cell - (o.top + scrollY)}px`, width: `${iw * cell}px`, height: `${ih * cell}px` });
      const n = box($('.woven-name', b.el)); L.lines.forEach((t, i) => weave(t, n.x, n.y + i * 21, Math.min(n.w + 8, N - n.x), 25, L.name, { font: '400 25px "Jersey 25"', px: 25, align: 'left', shade: L.name === C.wool ? L.a : '' }));
      if (!s) { const m = Math.round(b.y + b.h - 40); motif.zig(m, 12, L.b, '', 10); }
    });

    sample = box($('#sample')); sampleBase();
    // patchwork of marks, each on its own brand colour
    { const r = box($('#frieze')); const cols = s ? 3 : 6, rowsN = Math.ceil(IDS.length / cols), w = N / cols, h = r.h / rowsN; const q = Math.min(w, h) - (s ? 12 : 13);
      IDS.forEach((id, i) => { const x = Math.round((i % cols) * w), y = r.y + Math.round(Math.floor(i / cols) * h), x2 = Math.round(((i % cols) + 1) * w), y2 = r.y + Math.round((Math.floor(i / cols) + 1) * h); const c = LOGOS[id].hex; const ink = lum(c) > 0.62 ? C.wine : C.wool; rect(x, y, x2 - x, y2 - y, c);
        for (let k = 2; k < x2 - x - 2; k += 4) { rect(x + k, y + 2, 2, 1, ink); rect(x + k, y2 - 3, 2, 1, ink); } for (let k = 2; k < y2 - y - 2; k += 4) { rect(x + 2, y + k, 1, 2, ink); rect(x2 - 3, y + k, 1, 2, ink); }
        weaveLogo(id, (x + x2 - q) / 2, (y + y2 - q) / 2, q, ink); }); }
    // languages: four full-width words
    const words = [['العربية', C.leaf, C.wool, '400 200px Rakkas', 0], ['ⵜⴰⵎⴰⵣⵉⵖⵜ', C.saffron, C.wine, '400 200px "Noto Sans Tifinagh"', s ? 7 : 12], ['Français', C.indigo, C.wool, '900 200px Anybody', 0], ['English', C.rose, C.wine, '900 200px Anybody', 0]];
    $$('.tongues li').forEach((li, i) => { const r = box(li), w = words[i]; rect(0, r.y, N, r.h, w[1]); motif.teeth(r.y + r.h - 5, 5, words[i + 1] ? words[i + 1][1] : C.madder, true); const p = s ? 6 : 16; const lab = s ? 13 : 0; weave(w[0], p, r.y + (i ? 5 : s ? 8 : 20), N - p * 2 - (s ? 0 : 40), r.h - 16 - (i ? 0 : s ? 3 : 14) - lab, w[2], { font: w[3], stroke: w[4], align: i ? 'left' : 'right' }); });

    const e = bands.find((b) => b.k === 'end'); endPx = (e.y + Math.round(e.h * 0.84)) * cell; const er = Math.round(endPx / cell); motif.zig(er - 34, 14, C.saffron, '', 12); motif.lozenge(er - 17, 14, [C.wool, C.wine, C.saffron], 18); rect(0, er - 2, N, 2, C.wool);
    upload();
  }
  let sample = null, word = IDS[0];
  function sampleBase() { if (!sample) return; const { y, h } = sample; rect(0, y, N, h, C.wine); motif.teeth(y - 5, 5, C.wine, true); motif.teeth(y + h, 5, C.wine, false); motif.check(y + 2, 3, C.madder, C.wine); motif.check(y + h - 5, 3, C.madder, C.wine); drawWord(N); }
  function drawWord(cols) { const { y, h } = sample; const s = small(); const p = s ? 5 : 16; g.save(); g.beginPath(); g.rect(0, y, cols, h); g.clip(); rect(0, y + 6, N, h - 12, C.wine); const q = h - 15; weaveLogo(word, p, y + 7, q, C.wool); weave(label(word), p + q + 6, y + 9, N - p * 2 - q - 6, h - 18, C.saffron, { font: '900 200px Anybody', align: 'left' }); g.restore(); }

  /* ---------- the cloth ---------- */
  const canvas = $('#cloth'); const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) { root.classList.add('nogl'); $('#shuttle').remove(); }
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;uniform vec2 uRes,uM;uniform float uDpr,uCell,uScroll,uFront,uTime,uZoom,uEnd,uPress;uniform vec2 uSize;uniform sampler2D uTex;
  float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  vec3 dye(vec2 c){return texture2D(uTex,(floor(c)+.5)/uSize).rgb;}
  const float PASS=14.;
  void main(){
    vec2 px=vec2(gl_FragCoord.x,uRes.y*uDpr-gl_FragCoord.y)/uDpr;vec2 ctr=uRes*vec2(.5,.36);px=(px-ctr)/uZoom+ctr;
    vec2 dm=px-uM;float md=exp(-dot(dm,dm)/16000.)*uPress;px-=dm*md*.10;
    vec2 pg=vec2(px.x,px.y+uScroll);vec2 g=pg/uCell;
    float fr=uFront/uCell;float pass=floor(fr/PASS);float t=fract(fr/PASS);float dir=mod(pass,2.);float sx=dir<.5?t:1.-t;float X=px.x/uRes.x;
    float ahead=dir<.5?(sx-X):(X-sx);float edge=pass*PASS+PASS*smoothstep(0.,.07,ahead);edge=min(edge,uEnd/uCell);
    float big=noise(pg*.0045)+.5*noise(pg*.011);
    vec3 col;
    if(floor(g.y)+.5<edge){
      float row=floor(g.y);float off=mod(row,2.)*.5;float u=fract(g.x*.5+off),v=fract(g.y);vec3 c=dye(g);
      float a=u*2.-1.,b=v*2.-1.;float hu=sqrt(max(0.,1.-a*a)),hv=sqrt(max(0.,1.-b*b));
      vec3 n=normalize(vec3(a*.95,b*1.05,.62+hu*hv*.5));vec3 L=normalize(vec3(-.45,-.75,.75)+vec3(-dm/900.,0.)*.8*uPress);
      float lam=max(0.,dot(vec3(n.x,n.y,n.z),L));
      float ply=sin((g.x*.5+off)*18.85+v*5.2)*.5+.5;
      col=c*(.50+.78*lam);col*=.93+.12*ply;col*=mix(.55,1.,smoothstep(.0,.55,hu*hv));
      col*=.955+.09*noise(vec2(row*.21,g.x*.018));col*=.92+.11*big;
      col+=pow(lam,9.)*.045;
      float d=(edge-g.y);col*=1.-.32*exp(-d*.55);
      col*=1.+md*.16;
    } else {
      vec2 q=g;float below=(g.y-edge)*uCell;float fin=step(uEnd-1.,uFront);
      vec3 back=mix(vec3(.17,.02,.07),dye(vec2(g.x,g.y)),.13*(1.-fin));back*=.75+.3*big;
      float knot=0.;
      if(fin>.5){float grp=floor(q.x/8.)*8.+4.;float k=smoothstep(0.,58.,below);float open=smoothstep(66.,150.,below);float l=(q.x-grp)*(1.+k*2.4-open*1.5);q.x=grp+l;if(abs(l)>4.)q.x=-99.;vec2 kc=vec2((g.x-grp)*uCell,below-62.);knot=1.-smoothstep(uCell*1.5,uCell*1.75,length(kc*vec2(1.,.8)));if(below>190.+30.*hash(vec2(grp,3.)))q.x=-99.;}
      float id=floor(q.x);float w=sin(uTime*34.+id*1.7+g.y*.05)*md*1.5;q.x+=w;float f=fract(q.x)*2.-1.;
      float sh=smoothstep(.95,.45,abs(fract(q.x-.32)*2.-1.));back*=1.-sh*.5*step(0.,q.x);
      float th=1.-smoothstep(.50,.64,abs(f));float cyl=sqrt(max(0.,1.-f*f*2.2));
      float tw=sin(g.y*3.6+f*2.+id)*.5+.5;vec3 wool=vec3(1.,.92,.79)*(.56+.56*cyl)*(.86+.18*tw)*(.86+.2*hash(vec2(id,1.)));
      float shed=mod(id,2.);wool*=mix(1.,.82,shed);wool*=.55+.45*smoothstep(0.,46.,below);
      col=mix(back,wool,th*step(0.,q.x));col=mix(col,vec3(.98,.88,.74)*(.72+.3*big),knot);
      col*=1.-.55*exp(-below*.05)*(1.-fin);
    }
    vec2 vg=gl_FragCoord.xy/(uRes*uDpr)-.5;col*=1.-dot(vg,vg)*.34;
    gl_FragColor=vec4(col,1.);
  }`;
  let U = {}, prog;
  if (gl) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
    ['uRes', 'uM', 'uDpr', 'uCell', 'uScroll', 'uFront', 'uTime', 'uZoom', 'uEnd', 'uPress', 'uSize'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
  }
  function upload() { if (gl) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pat); }
  function uploadSample() { if (gl && sample) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, sample.y, gl.RGBA, gl.UNSIGNED_BYTE, g.getImageData(0, sample.y, N, sample.h)); }

  // pointing at a card reweaves the sample strip, column by column
  let strip = null;
  $$('.card').forEach((b) => {
    const go = () => { if (word === b.dataset.word || !sample) return; word = b.dataset.word; $$('.card').forEach((x) => x.setAttribute('aria-pressed', x === b)); if (strip) strip.kill(); const o = { c: 0 }; strip = gsap.to(o, { c: N, duration: reduce ? 0 : 0.7, ease: 'power2.inOut', onUpdate: () => { drawWord(Math.round(o.c)); uploadSample(); } }); };
    b.addEventListener('pointerenter', go); b.addEventListener('click', go); b.addEventListener('focus', go);
  });

  /* ---------- run ---------- */
  let lenis = null; if (!reduce) { lenis = new Lenis({ lerp: 0.09 }); window.__lenis = lenis; lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  const nav = [['Name', '#page', C.madder], ['Why a loom', '.story', C.indigo], ...PROJECTS.map((p, i) => [p.name, i ? `#${p.id}` : '#work', LOOK[p.id].g]), ['Skills', '#skills', C.saffron], ['Languages', '#languages', C.leaf], ['Contact', '#contact', C.wool]];
  $('.bobbins').innerHTML = nav.map(([n, h, c]) => `<a href="${h[0] === '.' ? '#' : h}" data-to="${h}" style="--c:${c}" aria-label="${n}"><i></i><span>${n}</span></a>`).join('');
  document.addEventListener('click', (e) => { const a = e.target.closest('a[data-to],a[href^="#"]'); if (!a) return; const el = $(a.dataset.to || a.getAttribute('href')); if (!el) return; e.preventDefault(); if (lenis) lenis.scrollTo(el, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) }); else el.scrollIntoView(); });

  const st = { front: 0, zoom: reduce ? 1 : 11, intro: reduce ? 1 : 0 }; const M0 = { x: -999, y: -999, tx: -999, ty: -999, p: 0, tp: 0 };
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; if (M0.tx < -900) { M0.x = e.clientX; M0.y = e.clientY; } M0.tx = e.clientX; M0.ty = e.clientY; M0.tp = 1; }); document.addEventListener('pointerleave', () => { M0.tp = 0; });
  const shuttle = $('#shuttle'); let vw = 0, vh = 0, dpr = 1; let frames = 0, fT = performance.now(); const t0 = fT;
  function size() { vw = root.clientWidth; vh = canvas.clientHeight || innerHeight; dpr = Math.min(devicePixelRatio, small() ? 2 : 1.75); canvas.width = vw * dpr; canvas.height = vh * dpr; if (gl) gl.viewport(0, 0, canvas.width, canvas.height); }
  let bandsEl = [], onCloth = [];
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden || !gl) return;
    const loom = innerHeight * (small() ? 0.9 : 0.865); const want = Math.min(endPx, (scrollY + loom) * st.intro); st.front += (Math.max(want, st.front) - st.front) * (st.intro < 1 || reduce ? 1 : 0.16);
    M0.x += (M0.tx - M0.x) * 0.12; M0.y += (M0.ty - M0.y) * 0.12; M0.p += (M0.tp - M0.p) * 0.08;
    gl.uniform2f(U.uRes, vw, vh); gl.uniform2f(U.uM, M0.x, M0.y); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uCell, cell); gl.uniform1f(U.uScroll, scrollY); gl.uniform1f(U.uFront, st.front); gl.uniform1f(U.uTime, reduce ? 0 : (now - t0) / 1000); gl.uniform1f(U.uZoom, st.zoom); gl.uniform1f(U.uEnd, endPx); gl.uniform1f(U.uPress, reduce ? 0 : M0.p); gl.uniform2f(U.uSize, N, M); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const P = 14 * cell, k = Math.floor(st.front / P), t = st.front / P - k, dir = k % 2; const sx = (dir ? 1 - t : t) * vw; const sy = (k + 0.62) * P - scrollY; const cx = vw / 2, cy = vh * 0.36; const w = shuttle.clientWidth;
    shuttle.style.transform = `translate3d(${(sx - cx) * st.zoom + cx - w / 2}px,${(sy - cy) * st.zoom + cy - 17}px,0) rotate(${dir ? -4 : 4}deg)`; shuttle.style.visibility = st.front >= endPx - 1 || st.zoom > 3 ? 'hidden' : 'visible';
    onCloth.forEach((o) => { const c = Math.min(o.h, Math.max(0, Math.round(o.b - k * P))); if (c === o.c) return; o.c = c; o.el.style.clipPath = c ? `inset(-20px -20px ${c}px -20px)` : ''; o.el.style.visibility = c >= o.h ? 'hidden' : ''; });
    let near = 0; bandsEl.forEach((b, i) => { if (b.y <= scrollY + innerHeight * 0.5) near = i; }); if (near !== frame.n) { frame.n = near; $$('.bobbins a').forEach((a, i) => (i === near ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }
    if (++frames === 60) { window.__fps = Math.round(60000 / (now - fT)); frames = 0; fT = now; }
  }
  function layout() { size(); paint(); onCloth = $$('.story h2,.story p,.patch,.side .acts,.cards>h2,.tongues span,.end>*').map((el) => { el.style.clipPath = ''; const r = el.getBoundingClientRect(); return { el, h: Math.ceil(r.height), b: r.bottom + scrollY, c: -1 }; }); bandsEl = $$('[data-band]').map((e) => ({ y: e.getBoundingClientRect().top + scrollY })); ScrollTrigger.refresh(); }

  const fonts = ['400 25px "Jersey 25"', '900 40px Anybody', '400 40px Rakkas', '400 40px "Noto Sans Tifinagh"', '400 16px "Readex Pro"'];
  Promise.all([...fonts.map((f, i) => document.fonts.load(f, ['Aa', 'Aa', 'Aaإ', 'ⵣ', 'Aa'][i]).catch(() => 0)), ...PROJECTS.map((p) => loadImg(p.id))]).then(() => {
    layout(); requestAnimationFrame(frame); let rz; let lw = innerWidth; addEventListener('resize', () => { if (small() && innerWidth === lw) return; lw = innerWidth; clearTimeout(rz); rz = setTimeout(() => { st.front = 0; layout(); }, 160); });
    if (!reduce) {
      gsap.timeline().to(st, { intro: 1, duration: 2.5, ease: 'power2.inOut' }, 0).to(st, { zoom: 1, duration: 2.5, ease: 'expo.inOut' }, 0).from('.hero-foot', { clipPath: 'inset(0 100% 0 0)', duration: 0.9, ease: 'power3.inOut' }, 2);
      $$('.shot live-screen').forEach((s) => gsap.fromTo(s, { '--r': 0 }, { '--r': 1, duration: 1.3, ease: 'power2.inOut', scrollTrigger: { trigger: s.parentElement, start: 'center 58%', toggleActions: 'play none none reverse' } }));
      gsap.from('.card', { y: -120, rotation: () => gsap.utils.random(-14, 14), clipPath: 'inset(0 0 100% 0)', stagger: 0.05, duration: 0.8, ease: 'expo.out', clearProps: 'clipPath,transform', scrollTrigger: { trigger: '#punch', start: 'top 74%' } });
    } else $$('.shot live-screen').forEach((s) => s.style.setProperty('--r', 1));
  });
  if (!gl) $$('.shot live-screen').forEach((s) => s.style.setProperty('--r', 1));
})();
