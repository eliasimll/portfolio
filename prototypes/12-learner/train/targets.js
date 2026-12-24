// Every picture the network learns, drawn as flat cut paper in eight colours. L is 1600x1000, P is 800x1600.
const PAL = ['#f6f4ee', '#1f3fbf', '#f27fa5', '#e8432b', '#f6b41a', '#0f8f62', '#16130f', '#a9c2f0'];
const [W, U, K, V, Y, E, B, S] = PAL.keys();
function art(c) {
  const f = (i) => { c.fillStyle = PAL[i]; c.strokeStyle = PAL[i]; };
  const a = {
    c, rect(i, x, y, w, h) { f(i); c.fillRect(x, y, w, h); }, circ(i, x, y, r) { f(i); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); },
    poly(i, p) { f(i); c.beginPath(); p.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); },
    path(i, d, x, y, s, r = 0) { f(i); c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); c.fill(new Path2D(d)); c.restore(); },
    line(i, d, w, x = 0, y = 0, s = 1) { f(i); c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); c.restore(); },
    // Matisse's favourite shape: a frond with round fingers
    frond(i, x, y, len, ang, n = 5, w = 46, spread = 1) {
      f(i); c.save(); c.translate(x, y); c.rotate(ang); c.lineCap = 'round'; c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * .08, -len * .5, 0, -len);
      for (let k = 0; k < n; k++) { const t = .12 + .74 * k / (n - 1), L = len * (.46 - .2 * Math.abs(t - .35)) * spread; for (const s of [-1, 1]) { const y0 = -len * t; c.moveTo(0, y0); c.quadraticCurveTo(s * L * .75, y0 - L * .05, s * L, y0 - L * .62); } }
      c.stroke(); c.restore();
    },
    text(i, s, x, y, size, font = "900 1px 'Londrina Solid'", stretch = 1) { f(i); c.save(); c.translate(x, y); c.scale(stretch, 1); c.font = font.replace('1px', size + 'px'); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(s, 0, 0); c.restore(); },
    // fit a glyph inside a box, edge to edge
    glyph(i, s, x, y, w, h, font = "900 200px 'Londrina Solid'") { c.save(); c.font = font; const m = c.measureText(s), gw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; f(i); c.textAlign = 'left'; c.translate(x, y); c.scale(w / gw, h / gh); c.fillText(s, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent); c.restore(); },
    logo(i, id, x, y, s) { f(i); c.save(); c.translate(x - s / 2, y - s / 2); c.scale(s / 24, s / 24); c.fill(new Path2D(LOGOS[id].d)); c.restore(); },
  };
  return a;
}
const flower = (a, i, j, x, y, r, n = 7) => { for (let k = 0; k < n; k++) { const t = k / n * 6.283; a.circ(i, x + Math.cos(t) * r * .62, y + Math.sin(t) * r * .62, r * .36); } a.circ(i, x, y, r * .5); a.circ(j, x, y, r * .27); };
const LOGO = { html: [Y, V], css: [K, U], js: [B, Y], ts: [W, U], tailwind: [B, S], figma: [S, V], php: [Y, U], python: [U, Y], cpp: [K, U], mysql: [S, B], postgres: [W, U], oracle: [W, V], linux: [Y, B], bash: [E, W], git: [B, V], github: [K, B], claude: [W, V], leetcode: [E, Y], react: [B, S] };
const T = {
  hero(a, P) {
    if (!P) {
      a.rect(K, 0, 0, 1600, 1000);
      [[0, 0, 330, 690, U, W, 'E'], [330, 0, 250, 690, Y, U, 'L'], [580, 0, 220, 690, V, W, 'I'], [800, 0, 440, 690, E, K, 'A'], [1240, 0, 360, 690, B, Y, 'S']].forEach(([x, y, w, h, bg, fg, s]) => { a.rect(bg, x, y, w, h); a.glyph(fg, s, x + w * .16, y + 84, w * .68, h - 150); });
      a.rect(W, 0, 690, 330, 310); a.rect(S, 1010, 690, 590, 310); a.rect(V, 330, 690, 100, 310);
      a.frond(U, 860, 1030, 300, .22, 5, 40); a.frond(B, 1150, 1040, 290, -.2, 5, 40); a.frond(V, 1420, 1030, 270, .18, 4, 44); a.circ(Y, 700, 850, 70);
    } else {
      a.rect(K, 0, 0, 800, 1600);
      [[0, 0, 400, 335, U, W, 'E'], [400, 0, 400, 335, Y, U, 'L'], [0, 335, 320, 335, V, W, 'I'], [320, 335, 480, 335, E, K, 'A'], [0, 670, 480, 310, B, Y, 'S'], [480, 670, 320, 310, S, 0, '']].forEach(([x, y, w, h, bg, fg, s]) => { a.rect(bg, x, y, w, h); if (s) a.glyph(fg, s, x + w * .2, y + 44, w * .6, h - 82); });
      a.frond(V, 640, 975, 260, .05, 5, 34); a.frond(U, 160, 1400, 340, -.1, 5, 46); a.frond(W, 600, 1420, 360, .15, 5, 46);
    }
  },
  crochet(a, P) {
    const w = P ? 800 : 1600, h = P ? 1600 : 1000; a.rect(K, 0, 0, w, h);
    if (!P) { a.rect(W, 0, 640, 1600, 360); a.rect(V, 640, 0, 960, 640); flower(a, W, Y, 290, 270, 230); flower(a, S, U, 690, 150, 130, 6); a.circ(U, 1500, 880, 170); a.line(K, 'M1380 800 Q1500 900 1630 830 M1350 880 Q1500 990 1640 920 M1430 740 Q1480 880 1450 1010', 20); a.line(U, 'M1400 960 C1200 1060 1060 820 860 930 S560 1010 520 900', 26); a.frond(E, 60, 1020, 360, .1, 5, 40); a.frond(Y, 1530, 330, 330, .3, 5, 38); }
    else { a.rect(V, 0, 0, 800, 820); a.rect(W, 0, 1180, 800, 420); flower(a, W, Y, 170, 960, 190); flower(a, S, U, 660, 950, 140, 6); a.circ(U, 700, 1430, 170); a.line(K, 'M560 1360 Q700 1450 840 1380 M540 1450 Q700 1540 850 1480 M640 1290 Q680 1430 650 1600', 20); a.line(U, 'M560 1500 C400 1620 260 1420 60 1530', 26); a.frond(Y, 60, 330, 330, .2, 5, 38); a.frond(E, 740, 1160, 260, .1, 5, 34); }
  },
  // three sites that aren't finished: the network only gets to see question marks
  soon1(a, P) {
    if (!P) { a.rect(S, 0, 0, 1600, 1000); a.rect(K, 0, 620, 1600, 380); a.rect(V, 1080, 0, 520, 620); a.glyph(W, '?', 60, 70, 330, 600); a.glyph(Y, '?', 1290, 250, 270, 620); a.frond(W, 120, 1030, 330, .2, 5, 42); a.frond(U, 760, 1040, 340, -.2, 5, 42); a.frond(U, 760, 260, 300, .2, 5, 38); }
    else { a.rect(S, 0, 0, 800, 1600); a.rect(K, 0, 760, 800, 840); a.glyph(W, '?', 60, 560, 260, 470); a.glyph(Y, '?', 500, 1060, 240, 470); a.frond(V, 660, 720, 330, .2, 5, 42); a.frond(U, 160, 1600, 380, -.1, 5, 46); }
  },
  soon2(a, P) {
    if (!P) { a.rect(Y, 0, 0, 1600, 1000); a.rect(B, 0, 0, 620, 480); a.rect(W, 900, 640, 700, 360); a.glyph(K, '?', 110, 330, 320, 620); a.glyph(E, '?', 1250, 60, 300, 560); a.frond(E, 560, 1030, 360, .1, 5, 44); a.frond(B, 1500, 1040, 330, -.2, 5, 42); a.frond(S, 130, 330, 300, .3, 5, 38); }
    else { a.rect(Y, 0, 0, 800, 1600); a.rect(B, 0, 0, 800, 620); a.rect(W, 0, 1240, 800, 360); a.glyph(K, '?', 70, 700, 260, 480); a.glyph(E, '?', 500, 930, 240, 460); a.frond(S, 650, 560, 330, .1, 5, 42); a.frond(B, 160, 1610, 340, .2, 5, 44); }
  },
  soon3(a, P) {
    if (!P) { a.rect(E, 0, 0, 1600, 1000); a.rect(U, 700, 0, 900, 420); a.rect(Y, 0, 800, 1600, 200); a.glyph(K, '?', 70, 60, 300, 580); a.glyph(W, '?', 1270, 330, 300, 600); a.frond(K, 600, 1020, 380, -.1, 5, 44); a.frond(V, 1130, 330, 320, .2, 5, 40); a.frond(W, 160, 1040, 330, .2, 5, 42); }
    else { a.rect(E, 0, 0, 800, 1600); a.rect(U, 0, 0, 800, 560); a.rect(Y, 0, 1380, 800, 220); a.glyph(K, '?', 60, 640, 260, 480); a.glyph(W, '?', 500, 880, 240, 470); a.frond(V, 640, 520, 330, .2, 5, 42); a.frond(W, 170, 1610, 390, -.1, 5, 46); }
  },
  arabic(a, P) { word(a, P, 'سلام', "900 200px 'Noto Kufi Arabic'", E, W, Y, K); },
  tamazight(a, P) { word(a, P, 'ⴰⵣⵓⵍ', "400 200px 'Noto Sans Tifinagh'", Y, U, V, W); },
  french(a, P) { word(a, P, 'Salut', "900 200px 'Londrina Solid'", U, K, W, V); },
  english(a, P) { word(a, P, 'Hello', "900 200px 'Londrina Solid'", V, B, S, Y); },
  blank(a, P) {
    if (!P) { a.rect(U, 0, 0, 1600, 1000); a.rect(W, 640, 90, 880, 820); a.frond(K, 90, 1030, 420, .2, 5, 46); a.frond(Y, 590, 1040, 380, -.35, 5, 44); a.frond(V, 90, 330, 330, .25, 5, 42); a.frond(E, 420, 320, 340, -.1, 5, 42); }
    else { a.rect(U, 0, 0, 800, 1600); a.rect(W, 60, 90, 680, 720); a.frond(K, 120, 1300, 420, .1, 5, 46); a.frond(Y, 660, 1240, 380, -.1, 5, 44); a.frond(V, 420, 1660, 330, 0, 5, 46); }
  },
};
function word(a, P, s, font, bg, fg, x, y) {
  const w = P ? 800 : 1600, h = P ? 1600 : 1000; a.rect(bg, 0, 0, w, h); const tif = font.includes('Tifinagh');
  if (!P) { a.frond(x, 120, 330, 330, -.3, 5, 44); a.frond(y, 1480, 1010, 330, .25, 5, 44); a.frond(x, 1330, 270, 290, .5, 5, 40); a.frond(y, 260, 1040, 280, -.1, 5, 42); }
  else { a.frond(x, 140, 480, 460, -.15, 5, 56); a.frond(y, 640, 470, 430, .2, 5, 54); a.frond(y, 170, 1500, 440, -.1, 5, 56); a.frond(x, 620, 1530, 470, .15, 5, 56); }
  if (tif) { // the real letterforms of Noto Sans Tifinagh, thickened until they feel cut from paper
    const c = a.c, size = P ? 250 : 430, cx = w / 2, cy = P ? 790 : 500; c.save(); c.font = `400 ${size}px 'Noto Sans Tifinagh'`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = c.lineCap = 'round';
    const m = c.measureText(s); c.fillStyle = c.strokeStyle = PAL[fg]; c.lineWidth = size * .085; const y0 = cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; c.letterSpacing = size * .09 + 'px'; c.strokeText(s, cx, y0); c.fillText(s, cx, y0); c.restore();
  } else if (P) a.glyph(fg, s, 60, s === 'سلام' ? 620 : 600, 680, s === 'سلام' ? 340 : 380, font); else a.glyph(fg, s, 190, s === 'سلام' ? 270 : 250, 1220, 490, font);
}
for (const id in LOGO) T['logo-' + id] = (a, P) => { const [bg, fg] = LOGO[id]; a.rect(bg, 0, 0, P ? 800 : 1600, P ? 1600 : 1000); a.logo(fg, id, P ? 400 : 1100, P ? 440 : 500, P ? 560 : 700); };

window.build = async () => {
  await document.fonts.ready; await Promise.all(["900 20px 'Londrina Solid'", "900 20px 'Noto Kufi Arabic'", "400 20px 'Noto Sans Tifinagh'"].map((f) => document.fonts.load(f, 'Elias سلام ⴰⵣⵓⵍ')));
  const rgb = PAL.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))); const out = {};
  for (const P of [0, 1]) for (const id in T) {
    const cv = document.createElement('canvas'); cv.width = P ? 320 : 640; cv.height = P ? 640 : 400; const c = cv.getContext('2d', { willReadFrequently: true }); c.scale(cv.width / (P ? 800 : 1600), cv.width / (P ? 800 : 1600)); T[id](art(c), P); document.body.append(cv);
    const d = c.getImageData(0, 0, cv.width, cv.height).data, n = cv.width * cv.height; let s = '';
    for (let i = 0; i < n; i++) { let bi = 0, bd = 1e9; for (let j = 0; j < 8; j++) { const q = rgb[j], e = (d[i * 4] - q[0]) ** 2 + (d[i * 4 + 1] - q[1]) ** 2 + (d[i * 4 + 2] - q[2]) ** 2; if (e < bd) { bd = e; bi = j; } } s += bi; }
    out[(P ? 'P-' : 'L-') + id] = s;
  }
  return out;
};
