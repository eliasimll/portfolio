/* Elastic: a typeface written as functions.
 * Each letter is a set of centre lines in a 0..1 box. Boxes can be any width or height;
 * the stroke never changes with them, which is what separates drawing from distorting. */
(() => {
  // 's' first = sharp corners. {c:1} closed. {dot:[x,y]} square dot, side = stroke. {o:[...]} strokes that run past the box and get cut flush.
  const G = {
    A: [[[0, 1], [0, 0], [1, 0], [1, 1]], ['s', [0, 0.6], [1, 0.6]]],
    B: [['s', [0, 0], [0, 1]], [[0, 0], [0.86, 0], [0.86, 0.48], [0, 0.48]], [[0, 0.48], [1, 0.48], [1, 1], [0, 1]]],
    C: [[[1, 0.27], [1, 0], [0, 0], [0, 1], [1, 1], [1, 0.73]]],
    D: [['s', [0, 0], [0, 1]], [[0, 0], [1, 0], [1, 1], [0, 1]]],
    E: [['s', [1, 0], [0, 0], [0, 1], [1, 1]], ['s', [0, 0.5], [0.84, 0.5]]],
    F: [['s', [1, 0], [0, 0], [0, 1]], ['s', [0, 0.5], [0.84, 0.5]]],
    H: [['s', [0, 0], [0, 1]], ['s', [1, 0], [1, 1]], ['s', [0, 0.5], [1, 0.5]]],
    I: [['s', [0.5, 0], [0.5, 1]], ['s', [0, 0], [1, 0]], ['s', [0, 1], [1, 1]]],
    J: [[[1, 0], [1, 1], [0, 1], [0, 0.64]]],
    L: [['s', [0, 0], [0, 1], [1, 1]]],
    M: [[[0, 1], [0, 0], [1, 0], [1, 1]], ['s', [0.5, 0], [0.5, 1]]],
    N: [[[0, 1], [0, 0], [1, 0], [1, 1]]],
    O: [{ c: 1, p: [[0, 0], [1, 0], [1, 1], [0, 1]] }],
    R: [[[0, 1], [0, 0], [1, 0], [1, 0.54], [0, 0.54]], { o: [[0.4, 0.54], [1, 1]] }],
    S: [[[1, 0.24], [1, 0], [0, 0], [0, 0.5], [1, 0.5], [1, 1], [0, 1], [0, 0.76]]],
    T: [['s', [0, 0], [1, 0]], ['s', [0.5, 0], [0.5, 1]]],
    V: [{ o: [[0, 0], [0.5, 1]] }, { o: [[1, 0], [0.5, 1]] }],
    0: [{ c: 1, p: [[0, 0], [1, 0], [1, 1], [0, 1]] }],
    1: [['s', [0, 0], [0.5, 0], [0.5, 1]], ['s', [0, 1], [1, 1]]],
    2: [[[0, 0.24], [0, 0], [1, 0], [1, 0.5], [0, 0.5], [0, 1], [1, 1]]],
    3: [[[0, 0], [1, 0], [1, 1], [0, 1]], ['s', [0.22, 0.5], [1, 0.5]]],
    5: [['s', [1, 0], [0, 0], [0, 0.44]], [[0, 0.44], [1, 0.44], [1, 1], [0, 1], [0, 0.8]]],
    '+': [['s', [0.5, 0.24], [0.5, 0.76]], ['s', [0, 0.5], [1, 0.5]]],
    // French: the accent takes its own storey above the E
    'É': [['s', [1, 0.3], [0, 0.3], [0, 1], [1, 1]], ['s', [0, 0.65], [0.84, 0.65]], { o: [[0.34, 0.12], [0.66, -0.02]], cap: 1 }],
    // Tifinagh, after the standard Neo-Tifinagh forms
    'ⵉ': [['s', [1, 0], [0, 0.2], [0.94, 0.5], [0, 0.8], [1, 1]]],
    'ⵍ': [['s', [0, 0], [0, 1]], ['s', [1, 0], [1, 1]], { o: [[0, 0.86], [1, 0.14]], cap: 1 }],
    'ⵢ': [['s', [1, 0], [0, 0.22], [0.92, 0.56], [0, 1]]],
    'ⴰ': [{ c: 1, p: [[0, 0.46], [1, 0.46], [1, 1], [0, 1]] }],
    'ⵙ': [{ c: 1, p: [[0, 0], [1, 0], [1, 1], [0, 1]] }, { dot: [0.5, 0.5], k: 0.86 }],
    // Arabic in square Kufic, a script that has been built on a grid for a thousand years
    'إ': [['s', [0.5, 0], [0.5, 0.64]], { hamza: 0.5 }],
    'ليا': [['s', [1, 0], [1, 0.72], [0, 0.72], [0, 0]], ['s', [0.52, 0.4], [0.52, 0.72]], { dot: [0.44, 1] }, { dot: [0.6, 1] }],
    'س': [['s', [1, 0.38], [1, 0.72], [0.55, 0.72]], ['s', [0.78, 0.38], [0.78, 0.72]], ['s', [0.55, 0.38], [0.55, 1], [0, 1], [0, 0.6]]],
  };
  const MIN = { I: 1, 1: 1.7, 'ⵙ': 4.1, 'إ': 2.1, 'ليا': 5.2, 'س': 5.6, M: 3.6, V: 2.6, 'ⴰ': 2.5 };
  const f = (n) => Math.round(n * 10) / 10;

  function glyph(k, w, h, s) {
    const X = (x) => s / 2 + x * Math.max(0, w - s), Y = (y) => s / 2 + y * Math.max(0, h - s);
    let line = '', fill = '';
    for (const st of G[k] || []) {
      if (st.dot) { const q = s * (st.k || 1); const x = X(st.dot[0]) - q / 2, y = Y(st.dot[1]) - q / 2; fill += `M${f(x)} ${f(y)}h${f(q)}v${f(q)}h${f(-q)}Z`; continue; }
      if (st.hamza) { const q = Math.min(s * 0.4, h * 0.05), x = X(st.hamza), y = h - q * 4.2; const r = (a, b, c, d) => `M${f(a)} ${f(b)}h${f(c)}v${f(d)}h${f(-c)}Z`; fill += r(x - q * 1.4, y, q * 2.9, q) + r(x - q * 1.4, y, q, q * 2.4) + r(x - q * 1.4, y + q * 1.5, q * 2.9, q) + r(x - q * 2.2, y + q * 3.2, q * 4.4, q); continue; }
      if (st.o) { let [a, b] = st.o.map((p) => [X(p[0]), Y(p[1])]); if (!st.cap) { const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1; const e = s; const top = st.o[0][1] === 0; a = top ? [a[0] - dx / n * e, a[1] - dy / n * e] : a; b = [b[0] + dx / n * e, b[1] + dy / n * e]; } line += `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`; continue; }
      const sharp = st[0] === 's'; const closed = !!st.c; const src = closed ? st.p : sharp ? st.slice(1) : st; const P = src.map((p) => [X(p[0]), Y(p[1])]); const n = P.length;
      const R = sharp ? 0 : s * 1.15;
      if (!closed) { // open ends reach the edge of the box
        [[0, 1], [n - 1, n - 2]].forEach(([i, j]) => { const dx = Math.sign(Math.round((P[i][0] - P[j][0]) * 10)), dy = Math.sign(Math.round((P[i][1] - P[j][1]) * 10)); if (dx && dy) return; if (dx && (src[i][0] === 0 || src[i][0] === 1)) P[i][0] += dx * s / 2; if (dy && (src[i][1] === 0 || src[i][1] === 1)) P[i][1] += dy * s / 2; });
      }
      const at = (i) => P[(i + n) % n]; const cut = (p, q, r) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; const m = Math.min(r, d / 2) / d; return [p[0] + (q[0] - p[0]) * m, p[1] + (q[1] - p[1]) * m]; };
      for (let i = 0; i < n; i++) {
        const p = P[i]; const end = !closed && (i === 0 || i === n - 1);
        if (end || !R) { line += `${i ? 'L' : 'M'}${f(p[0])} ${f(p[1])}`; continue; }
        const r = Math.min(R, Math.hypot(at(i - 1)[0] - p[0], at(i - 1)[1] - p[1]) / 2, Math.hypot(at(i + 1)[0] - p[0], at(i + 1)[1] - p[1]) / 2); const a = cut(p, at(i - 1), r), b = cut(p, at(i + 1), r);
        line += `${i ? 'L' : 'M'}${f(a[0])} ${f(a[1])}Q${f(p[0])} ${f(p[1])} ${f(b[0])} ${f(b[1])}`;
      }
      if (closed) line += 'Z';
    }
    return [line, fill];
  }

  const NS = 'http://www.w3.org/2000/svg';
  class Word {
    constructor(svg, keys) {
      this.svg = svg; this.keys = keys; this.n = keys.length; this.w = keys.map(() => 1); this.t = keys.map(() => 1); this.v = keys.map(() => 0); this.x = []; this.ws = [];
      this.g = keys.map((k) => { const s = document.createElementNS(NS, 'svg'); const a = document.createElementNS(NS, 'path'), b = document.createElementNS(NS, 'path'); a.setAttribute('fill', 'none'); a.setAttribute('stroke', 'currentColor'); a.setAttribute('stroke-miterlimit', '3'); b.setAttribute('fill', 'currentColor'); s.append(a, b); svg.append(s); return [s, a, b, k]; });
      this.min = keys.map((k) => MIN[k] || 2.35);
    }
    spring(k = 0.075, d = 0.8) { let e = 0; for (let i = 0; i < this.n; i++) { this.v[i] = (this.v[i] + (this.t[i] - this.w[i]) * k) * d; this.w[i] = Math.max(0.02, this.w[i] + this.v[i]); e += Math.abs(this.v[i]); } return e; }
    // boxes: [{x, y, w, h, from, to}] so one word can live in several places (split by an open door, or on two lines)
    draw(boxes, stem, gap) {
      for (const b of boxes) {
        const c = b.to - b.from; if (c <= 0) continue; const h = Math.max(1, b.h); let s = Math.min(stem, h / 5.1, h); let gp = Math.min(gap, s * 0.7); const need = () => { let m = 0; for (let i = b.from; i < b.to; i++) m += this.min[i] * s; return m + gp * (c - 1); };
        const nd = need(); if (nd > b.w) { const q = b.w / nd; s *= q; gp *= q; } const rest = Math.max(0, b.w - need()); let sum = 0; for (let i = b.from; i < b.to; i++) sum += this.w[i]; let x = b.x;
        for (let i = b.from; i < b.to; i++) {
          const w = this.min[i] * s + rest * this.w[i] / sum; const [el, a, d, k] = this.g[i]; const [l, fl] = glyph(k, w, h, s);
          el.setAttribute('x', f(x)); el.setAttribute('y', f(b.y)); el.setAttribute('width', f(w)); el.setAttribute('height', f(h)); a.setAttribute('d', l); a.setAttribute('stroke-width', f(s)); d.setAttribute('d', fl); this.x[i] = x; this.ws[i] = w; x += w + gp;
        }
        this.s = s;
      }
    }
  }
  window.ElasticWord = Word;
})();
