// node bake.mjs <out.png> [threads] : trace sun, sky and one bounce over every patch in scene.js
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'; import { patches, SIZE, PAD, SUN, used } from './scene.js';
const N = patches.length, f = (g) => Float32Array.from(patches.flatMap(g)); const O = f((p) => p.o), n = f((p) => p.n), U = f((p) => p.u.map((x) => x / p.lu ** 2)), V = f((p) => p.v.map((x) => x / p.lv ** 2));
let hitT = 0;
// Bounding volume tree: each ray only meets the handful of patches along its way.
const LO = [], HI = []; patches.forEach((p) => { const c = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([s, t]) => p.o.map((x, k) => x + p.u[k] * s + p.v[k] * t)); LO.push([0, 1, 2].map((k) => Math.min(...c.map((q) => q[k])) - 1e-3)); HI.push([0, 1, 2].map((k) => Math.max(...c.map((q) => q[k])) + 1e-3)); });
const nb = [], nk = [], ord = [];
(function build(ids) {
  const me = nk.length / 2, lo = [0, 1, 2].map((k) => Math.min(...ids.map((i) => LO[i][k]))), hi = [0, 1, 2].map((k) => Math.max(...ids.map((i) => HI[i][k]))); nb.push(...lo, ...hi); nk.push(0, 0);
  if (ids.length <= 3) { nk[me * 2] = ord.length; nk[me * 2 + 1] = ids.length; ord.push(...ids); return me; }
  let ax = 0, best = -1; for (let k = 0; k < 3; k++) { const m = ids.map((i) => LO[i][k] + HI[i][k]), e = Math.max(...m) - Math.min(...m); if (e > best) { best = e; ax = k; } }
  ids.sort((p, q) => LO[p][ax] + HI[p][ax] - LO[q][ax] - HI[q][ax]); const mid = ids.length >> 1; build(ids.slice(0, mid)); nk[me * 2] = build(ids.slice(mid)); return me;
})([...patches.keys()]);
const NB = Float32Array.from(nb), NK = Int32Array.from(nk), OR = Int32Array.from(ord), stack = new Int32Array(64);
function trace(ox, oy, oz, dx, dy, dz, any) {
  let best = 1e9, id = -1, sp = 0; const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12); stack[sp++] = 0;
  while (sp) {
    const m = stack[--sp], b = m * 6; let a0 = (NB[b] - ox) * ix, a1 = (NB[b + 3] - ox) * ix, lo = Math.min(a0, a1), hi = Math.max(a0, a1); a0 = (NB[b + 1] - oy) * iy; a1 = (NB[b + 4] - oy) * iy; lo = Math.max(lo, Math.min(a0, a1)); hi = Math.min(hi, Math.max(a0, a1)); a0 = (NB[b + 2] - oz) * iz; a1 = (NB[b + 5] - oz) * iz; lo = Math.max(lo, Math.min(a0, a1)); hi = Math.min(hi, Math.max(a0, a1));
    if (hi < Math.max(lo, 0) || lo > best) continue; const cnt = NK[m * 2 + 1]; if (!cnt) { stack[sp++] = NK[m * 2]; stack[sp++] = m + 1; continue; }
    for (let q = NK[m * 2], e = q + cnt; q < e; q++) {
      const i = OR[q], k = i * 3, dn = dx * n[k] + dy * n[k + 1] + dz * n[k + 2]; if (dn > -1e-7 && dn < 1e-7) continue;
      const px = O[k] - ox, py = O[k + 1] - oy, pz = O[k + 2] - oz, t = (px * n[k] + py * n[k + 1] + pz * n[k + 2]) / dn; if (t < 1e-3 || t >= best) continue;
      const hx = t * dx - px, hy = t * dy - py, hz = t * dz - pz, s = hx * U[k] + hy * U[k + 1] + hz * U[k + 2]; if (s < 0 || s > 1) continue; const r = hx * V[k] + hy * V[k + 1] + hz * V[k + 2]; if (r < 0 || r > 1) continue;
      const P = patches[i]; if (P.hole && P.hole(s * P.lu, r * P.lv)) continue; if (any) return i; best = t; id = i;
    }
  }
  hitT = best; return id;
}
if (isMainThread) {
  const { default: sharp } = await import(process.argv[4] ? 'file:///' + process.argv[4] + '/node_modules/sharp/dist/index.mjs' : 'sharp').catch(async () => { const { createRequire } = await import('node:module'); return { default: createRequire(process.argv[4] + '/x.js')('sharp') }; });
  console.log('patches', N, 'atlas rows used', used, 'of', SIZE); if (used > SIZE) process.exit(1);
  const T = +process.argv[3] || 8, sab = new SharedArrayBuffer(SIZE * SIZE * 3), next = new SharedArrayBuffer(4), t0 = Date.now();
  await Promise.all(Array.from({ length: T }, () => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { sab, next } }); w.on('exit', ok); w.on('error', no); })));
  await sharp(Buffer.from(new Uint8Array(sab)), { raw: { width: SIZE, height: SIZE, channels: 3 } }).webp({ quality: 92, smartSubsample: true }).toFile(process.argv[2]); console.log('baked in', (Date.now() - t0) / 1000, 's');
} else {
  const out = new Uint8Array(workerData.sab), next = new Int32Array(workerData.next); let seed = 1 + Math.random() * 1e9 | 0; const rnd = () => ((seed = Math.imul(seed ^ seed >>> 15, 1 | seed), seed ^= seed + Math.imul(seed ^ seed >>> 7, 61 | seed), (seed ^ seed >>> 14) >>> 0) / 4294967296);
  const big = [...patches.keys()].sort((a, b) => patches[b].w * patches[b].h - patches[a].w * patches[a].h); const jobs = big.flatMap((i) => { const p = patches[i], r = []; for (let y = -PAD; y < p.h + PAD; y += 24) r.push([i, y, Math.min(p.h + PAD, y + 24)]); return r; });
  const S = 6, RAYS = 56, sunR = .03;
  for (let j; (j = Atomics.add(next, 0, 1)) < jobs.length;) {
    const [i, y0, y1] = jobs[j], P = patches[i], [nx, ny, nz] = P.n, tl = P.u.map((x) => x / P.lu), bl = P.v.map((x) => x / P.lv);
    const at = (a, b) => { const s = Math.min(P.lu - .004, Math.max(.004, a / P.w * P.lu)), t = Math.min(P.lv - .004, Math.max(.004, b / P.h * P.lv)); return [0, 1, 2].map((k) => P.o[k] + tl[k] * s + bl[k] * t + P.n[k] * 2e-3); };
    const W = P.w + 2 * PAD, half = {}; const nl0 = Math.max(0, nx * SUN[0] + ny * SUN[1] + nz * SUN[2]);
    const amb = (ax, by) => { // sky and bounce, on a half-resolution grid
      const key = ax * 8192 + by; if (half[key]) return half[key]; let sky = 0, bo = 0;
      for (let r = 0; r < RAYS; r++) {
        const u1 = (r % 8 + rnd()) / 8, u2 = ((r / 8 | 0) + rnd()) / 7, q = Math.sqrt(u2), an = u1 * 6.28318, z = Math.sqrt(1 - u2), c = Math.cos(an) * q, s = Math.sin(an) * q; const d = [0, 1, 2].map((k) => tl[k] * c + bl[k] * s + P.n[k] * z), p = at(ax + rnd() * 2, by + rnd() * 2);
        const h = trace(...p, ...d, false); if (h < 0) { sky += .55 + .45 * Math.max(0, d[1]); continue; } const m = patches[h].n, back = m[0] * d[0] + m[1] * d[1] + m[2] * d[2] > 0; const g = back ? 0 : Math.max(0, m[0] * SUN[0] + m[1] * SUN[1] + m[2] * SUN[2]);
        if (g > 0 && trace(p[0] + d[0] * hitT + m[0] * 2e-3, p[1] + d[1] * hitT + m[1] * 2e-3, p[2] + d[2] * hitT + m[2] * 2e-3, ...SUN, true) < 0) bo += g;
      }
      return (half[key] = [sky / RAYS, bo / RAYS]);
    };
    for (let y = y0; y < y1; y++) for (let x = -PAD; x < W - PAD; x++) {
      let sun = 0, nl = nl0; if (P.smooth) { const q = Math.min(1, Math.max(0, (x + .5) / P.w)), m = [0, 1, 2].map((k) => P.smooth[0][k] * (1 - q) + P.smooth[1][k] * q), l = Math.hypot(...m); nl = Math.max(0, (m[0] * SUN[0] + m[2] * SUN[2]) / l); } if (nl > 0) { for (let s = 0; s < S; s++) { const p = at(x + rnd(), y + rnd()); if (trace(...p, SUN[0] + (rnd() - .5) * sunR, SUN[1] + (rnd() - .5) * sunR, SUN[2] + (rnd() - .5) * sunR, true) < 0) sun++; } }
      // bilinear over the half grid keeps the ambient light smooth
      const gx = (x - .5) / 2, gy = (y - .5) / 2, fx = gx - Math.floor(gx), fy = gy - Math.floor(gy); let a = 0, b = 0; for (const [ix, iy, w] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) { const v = amb((Math.floor(gx) + ix) * 2, (Math.floor(gy) + iy) * 2); a += v[0] * w; b += v[1] * w; }
      const k = ((P.ay + y) * SIZE + P.ax + x) * 3; out[k] = Math.round(255 * nl * sun / S); out[k + 1] = Math.min(255, 255 * a); out[k + 2] = Math.min(255, 255 * b * 1.4);
    }
  }
}
