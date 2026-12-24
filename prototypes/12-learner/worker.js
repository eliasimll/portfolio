// Live training, on the visitor's device: the same network as train.py, with Adam, in plain JavaScript.
const H = 40, O = 8; let W, B, M, V, n = 0, T, gw, gh, sx, sy, fresh = [], on = false;
const L = [0, 1640, 3280, 4920]; // offsets of each layer: 40x40 weights + 40 biases, three times, then 40x8 + 8
const N = 192, act = [0, 1, 2, 3].map(() => new Float32Array(N * H)), pre = [0, 1, 2].map(() => new Float32Array(N * H)), out = new Float32Array(N * O), G = new Float32Array(5248);
function step(lr) {
  const y = new Uint8Array(N);
  for (let s = 0; s < N; s++) {
    let gx, gy; if (fresh.length && s % 2) { const f = fresh[Math.random() * fresh.length | 0]; gx = Math.min(gw - 1, Math.max(0, f[0] + (Math.random() - .5) * 60 | 0)); gy = Math.min(gh - 1, Math.max(0, f[1] + (Math.random() - .5) * 60 | 0)); } else { gx = Math.random() * gw | 0; gy = Math.random() * gh | 0; }
    y[s] = T[gy * gw + gx]; const px = ((gx + .5) / gw * 2 - 1) * sx, py = (1 - (gy + .5) / gh * 2) * sy; for (let i = 0; i < 20; i++) { const a = px * B[i * 2] + py * B[i * 2 + 1]; act[0][s * H + i] = Math.sin(a); act[0][s * H + 20 + i] = Math.cos(a); }
  }
  for (let l = 0; l < 4; l++) { const w = l < 3 ? H : O, o = L[l], A = act[l], Z = l < 3 ? pre[l] : out; for (let s = 0; s < N; s++) { const a = s * H, z = s * w; for (let j = 0; j < w; j++) Z[z + j] = W[o + H * w + j]; for (let i = 0; i < H; i++) { const v = A[a + i], r = o + i * w; for (let j = 0; j < w; j++) Z[z + j] += v * W[r + j]; } if (l < 3) for (let j = 0; j < w; j++) act[l + 1][z + j] = Math.sin(Z[z + j]); } }
  let loss = 0; G.fill(0); let D = new Float32Array(N * O);
  for (let s = 0; s < N; s++) { let m = -1e9, q = 0; for (let j = 0; j < O; j++) m = Math.max(m, out[s * O + j]); for (let j = 0; j < O; j++) q += D[s * O + j] = Math.exp(out[s * O + j] - m); for (let j = 0; j < O; j++) D[s * O + j] /= q; loss -= Math.log(D[s * O + y[s]] + 1e-9); D[s * O + y[s]] -= 1; for (let j = 0; j < O; j++) D[s * O + j] /= N; }
  for (let l = 3; l >= 0; l--) { const w = l < 3 ? H : O, o = L[l], A = act[l]; if (l < 3) for (let k = 0; k < N * H; k++) D[k] *= Math.cos(pre[l][k]); const E = new Float32Array(N * H); for (let s = 0; s < N; s++) { const a = s * H, z = s * w; for (let j = 0; j < w; j++) G[o + H * w + j] += D[z + j]; for (let i = 0; i < H; i++) { const v = A[a + i], r = o + i * w; let e = 0; for (let j = 0; j < w; j++) { const d = D[z + j]; G[r + j] += v * d; e += d * W[r + j]; } E[a + i] = e; } } D = E; }
  n++; const c1 = 1 - .9 ** n, c2 = 1 - .99 ** n; for (let k = 0; k < 5248; k++) { M[k] = .9 * M[k] + .1 * G[k]; V[k] = .99 * V[k] + .01 * G[k] * G[k]; W[k] -= lr * (M[k] / c1) / (Math.sqrt(V[k] / c2) + 1e-8); }
  return loss / N;
}
let left = 0; function run() { if (left <= 0) { on = false; return; } on = true; const t = performance.now(); let e = 0, c = 0; while (performance.now() - t < 34 && left > 0) { e += step(.0045 * Math.min(1, n / 30) * Math.min(1, left / 900 + .08)); c++; left--; } postMessage({ w: W.slice(), n, loss: e / c }); setTimeout(run, 0); }
onmessage = ({ data: d }) => { if (d.w) { W = d.w; B = d.B; T = d.T; gw = d.gw; gh = d.gh; sx = d.sx; sy = d.sy; M = new Float32Array(5248); V = new Float32Array(5248); n = 0; left = 0; fresh = []; return; } for (const [i, c] of d.cells) T[i] = c; fresh.push(...d.pts); if (fresh.length > 260) fresh = fresh.slice(-260); left = 2600; if (!on) run(); };
