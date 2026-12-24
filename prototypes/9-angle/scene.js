// The building, as flat patches. Both the page and the offline light baker (bake.mjs) read this file.
// A patch is a parallelogram: origin o, edges u and v, outward normal n, plus an optional hole test in metres.
const patches = [];
const sub = (a, b) => a.map((x, i) => x - b[i]), len = (a) => Math.hypot(...a), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const TRI = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]];
function patch(o, u, v, extra = {}) { const c = cross(u, v), l = len(c); patches.push({ o, u, v, n: c.map((x) => x / l), lu: len(u), lv: len(v), tris: TRI, dens: 18, ...extra }); }

export function box(x0, y0, z0, x1, y1, z1, skip = '') {
  const X = x1 - x0, Y = y1 - y0, Z = z1 - z0;
  if (!skip.includes('f')) patch([x0, y0, z1], [X, 0, 0], [0, Y, 0]);
  if (!skip.includes('b')) patch([x1, y0, z0], [-X, 0, 0], [0, Y, 0]);
  if (!skip.includes('r')) patch([x1, y0, z1], [0, 0, -Z], [0, Y, 0]);
  if (!skip.includes('l')) patch([x0, y0, z0], [0, 0, Z], [0, Y, 0]);
  if (!skip.includes('t')) patch([x0, y1, z1], [X, 0, 0], [0, 0, -Z]);
  if (y0 > 0.01) patch([x0, y0, z0], [X, 0, 0], [0, 0, Z]);
}
function drum(cx, cz, r, h, n = 28) {
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI, p = [cx + Math.sin(a) * r, 0, cz + Math.cos(a) * r], q = [cx + Math.sin(b) * r, 0, cz + Math.cos(b) * r]; patch(p, sub(q, p), [0, h, 0], { smooth: [[Math.sin(a), 0, Math.cos(a)], [Math.sin(b), 0, Math.cos(b)]] }); }
  const T = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI; T.push([.5, .5], [.5 + Math.sin(a) / 2, .5 - Math.cos(a) / 2], [.5 + Math.sin(b) / 2, .5 - Math.cos(b) / 2]); }
  patch([cx - r, h, cz + r], [2 * r, 0, 0], [0, 0, -2 * r], { tris: T, hole: (s, t) => (s - r) ** 2 + (t - r) ** 2 > r * r });
}
// A wall with round arches. axis 'x' runs left to right, 'z' runs in depth. arches: [centre, half width, spring height]
function arches(axis, a0, a1, c0, c1, h, list) {
  const L = a1 - a0, holes = list.map(([c, w, s]) => [c - a0, w, s]).sort((p, q) => p[0] - q[0]), N = 18;
  const face = (o, u, flip) => {
    const f = (s) => (flip ? L - s : s), T = []; const quad = (p, q, r, d) => (flip ? T.push(q, p, d, q, d, r) : T.push(p, q, r, p, r, d));
    const uv = (s, t) => [f(s) / L, t / h]; let s0 = 0;
    for (const [c, w, sp] of holes) {
      quad(uv(s0, 0), uv(c - w, 0), uv(c - w, h), uv(s0, h)); s0 = c + w;
      for (let i = 0; i < N; i++) { const a = Math.PI * (1 - i / N), b = Math.PI * (1 - (i + 1) / N), p = [c + Math.cos(a) * w, sp + Math.sin(a) * w], q = [c + Math.cos(b) * w, sp + Math.sin(b) * w]; quad(uv(...p), uv(...q), uv(q[0], h), uv(p[0], h)); }
    }
    quad(uv(s0, 0), uv(L, 0), uv(L, h), uv(s0, h));
    patch(o, u, [0, h, 0], { tris: T, hole: (s, t) => { const x = f(s); return holes.some(([c, w, sp]) => Math.abs(x - c) < w && (t < sp || (x - c) ** 2 + (t - sp) ** 2 < w * w)); } });
  };
  const D = c1 - c0, P = (a, y, c) => (axis === 'x' ? [a, y, c] : [c, y, a]), V = (a, y, c) => P(a, y, c);
  if (axis === 'x') { face([a0, 0, c1], [L, 0, 0], false); face([a1, 0, c0], [-L, 0, 0], true); patch([a1, 0, c1], [0, 0, -D], [0, h, 0]); patch([a0, 0, c0], [0, 0, D], [0, h, 0]); patch([a0, h, c1], [L, 0, 0], [0, 0, -D]); }
  else { face([c1, 0, a1], [0, 0, -L], true); face([c0, 0, a0], [0, 0, L], false); patch([c0, 0, a1], [D, 0, 0], [0, h, 0]); patch([c1, 0, a0], [-D, 0, 0], [0, h, 0]); patch([c0, h, a1], [D, 0, 0], [0, 0, -L]); }
  for (const [c, w, sp] of holes) {
    const A = c + a0, s = axis === 'x' ? 1 : -1;
    const strip = (p, q) => { const o = s > 0 ? P(p[0], p[1], c0) : P(p[0], p[1], c1), e = P(q[0] - p[0], q[1] - p[1], 0); patch(o, e.map((x, i) => (axis === 'x' ? [q[0] - p[0], q[1] - p[1], 0][i] : [0, q[1] - p[1], q[0] - p[0]][i])), V(0, 0, s > 0 ? D : -D)); };
    strip([A - w, sp], [A - w, 0]); strip([A + w, 0], [A + w, sp]);
    for (let i = 0; i < N; i++) { const a = Math.PI * i / N, b = Math.PI * (i + 1) / N; strip([A + Math.cos(a) * w, sp + Math.sin(a) * w], [A + Math.cos(b) * w, sp + Math.sin(b) * w]); }
  }
}
// Solid steps climbing along dir ('x+','x-','z+','z-') from height 0 to h
function stairs(x0, z0, x1, z1, h, n, dir) {
  for (let i = 0; i < n; i++) {
    const t0 = i / n, y = h * (i + 1) / n; let a = [x0, z0, x1, z1];
    if (dir === 'x+') a = [x0 + (x1 - x0) * t0, z0, x1, z1]; if (dir === 'x-') a = [x0, z0, x1 - (x1 - x0) * t0, z1];
    if (dir === 'z-') a = [x0, z0, x1, z1 - (z1 - z0) * t0]; if (dir === 'z+') a = [x0, z0 + (z1 - z0) * t0, x1, z1];
    box(a[0], h * i / n - (i ? 1e-3 : 0), a[1], a[2], y, a[3]);
  }
}

patch([-46, 0, 46], [92, 0, 0], [0, 0, -92], { dens: 12, ground: true });
box(-2.6, 0, -2.6, 2, 10.4, 2); box(-1.4, 10.4, -1.6, .8, 11.6, .6); box(2, 5.6, -1.2, 3, 7.4, .6); box(-3.5, 7, -.8, -2.6, 8.8, 1); box(-.9, 6.6, 2, .5, 8, 2.9);
box(3.4, 0, -6.4, 6.6, 7.8, -2.9); box(4.2, 7.8, -5.6, 5.8, 8.8, -4); box(2, 0, -2.6, 4.7, 4.2, .1); box(4.3, 3, -2.9, 5.7, 4.6, -2);
box(-7.6, 0, -5.4, -4.2, 6.4, -1.9); box(-6.8, 6.4, -4.6, -5.4, 7.5, -3.1); box(-4.2, 0, -4.6, -2.6, 3.4, -2.4);
box(-6, 0, 4.4, -4.5, 8.2, 5.9); box(-8.4, 0, 1.2, -5, 2.6, 3.6); box(-7.6, 2.6, 1.8, -6.2, 4, 3.1);
box(-.5, 0, 5.6, .5, 5.8, 6.1); box(8, 0, 6.6, 8.5, 5.2, 9.2); box(-3.4, 0, 9.4, -1.2, 1.1, 10.6); box(3.2, 0, 9.6, 4.6, 1.6, 11); box(10.6, 0, 9.2, 12, 1, 10.6);
stairs(2, .1, 4.2, 6.4, 4.2, 14, 'z-'); stairs(-10.8, -4.8, -7.6, -2.8, 3.8, 11, 'x+'); stairs(-1, -12.4, 1.6, -7.4, 3.3, 11, 'z+'); box(-1, 0, -7.4, 3.4, 3.3, -5.2);
arches('x', 5, 11.4, 2.9, 3.5, 4.7, [[6.65, 1.05, 2.3], [9.7, 1.05, 2.3]]); arches('z', -1.4, 7.4, -10.6, -10, 4.2, [[.3, 1, 2], [3, 1, 2], [5.7, 1, 2]]); arches('x', -8.6, -1.6, -9.9, -9.3, 5.4, [[-6.9, 1.15, 2.9], [-3.6, 1.15, 2.9]]);
for (let i = 0; i < 6; i++) box(8.6 + i * .62, i * .62 - (i ? .001 : 0), -5.4 + i * .62, 16 - i * .62, (i + 1) * .62, 2 - i * .62);
[[-8.6, 9, .42, 3.2], [-6.8, 9, .42, 4], [-5, 9, .42, 4.8], [6.2, 6.4, .4, 3.6], [6.2, 8.6, .4, 2.8]].forEach((d) => drum(...d));
drum(-13, -9, 2.3, 4.2, 40); drum(9, -10.4, 1.9, 5.6, 36); drum(9, -10.4 + 0, .9, 7.4, 28); box(5.6, 0, -12.4, 6.4, 6.4, -9); box(-14.6, 0, 3, -13.4, 2.2, 6.4); box(12.4, 0, 5, 14.6, 3, 5.6);

// Shelf packing of every patch into one square light map. Deterministic, so page and baker agree.
export const SIZE = 2048, PAD = 2;
const order = patches.map((_, i) => i); for (const p of patches) { p.w = Math.max(2, Math.ceil(p.lu * p.dens)); p.h = Math.max(2, Math.ceil(p.lv * p.dens)); }
order.sort((a, b) => patches[b].h - patches[a].h || patches[b].w - patches[a].w || a - b);
let px = 0, py = 0, row = 0; for (const i of order) { const p = patches[i], w = p.w + PAD * 2, h = p.h + PAD * 2; if (px + w > SIZE) { px = 0; py += row; row = 0; } p.ax = px + PAD; p.ay = py + PAD; px += w; row = Math.max(row, h); }
export const used = py + row;
export const SUN = (() => { const s = [.62, .74, .5], l = len(s); return s.map((x) => x / l); })();
export { patches };
