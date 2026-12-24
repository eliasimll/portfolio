/* GLK: the small WebGL2 toolkit the second round of prototypes shares.
 * programs with automatic uniforms, float targets, signed distance fields, and DOM text painted onto a canvas. */
window.GLK = (() => {
  const VS = '#version 300 es\nin vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  function start(canvas, opts = {}) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', ...opts });
    if (!gl) { document.documentElement.classList.add('no-gl'); return null; }
    gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.quadBuf = buf;
    return gl;
  }

  function program(gl, fs, vs = VS, tf) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const sh = gl.createShader(t); gl.shaderSource(sh, s.trim()); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(sh); const n = +(/0:(\d+)/.exec(log) || [])[1];
        throw new Error(log + '\n' + s.trim().split('\n').slice(Math.max(0, n - 3), n + 1).join('\n'));
      }
      gl.attachShader(p, sh);
    }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const U = {}; let unit = 0;
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const a = gl.getActiveUniform(p, i); const loc = gl.getUniformLocation(p, a.name); if (!loc) continue;
      const u = { t: a.type, loc, n: a.size };
      if (a.type === gl.SAMPLER_2D) { u.unit = unit; unit += a.size; }
      U[a.name.replace('[0]', '')] = u;
    }
    return {
      p, U,
      set(o) {
        gl.useProgram(p);
        for (const k in o) {
          const u = U[k]; if (!u) continue; const v = o[k];
          switch (u.t) {
            case gl.SAMPLER_2D: {
              const list = Array.isArray(v) ? v : [v];
              list.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + u.unit + i); gl.bindTexture(gl.TEXTURE_2D, x && (x.tex || x)); });
              gl.uniform1iv(u.loc, list.map((_, i) => u.unit + i)); break;
            }
            case gl.FLOAT: u.n > 1 ? gl.uniform1fv(u.loc, v) : gl.uniform1f(u.loc, v); break;
            case gl.FLOAT_VEC2: gl.uniform2fv(u.loc, v); break;
            case gl.FLOAT_VEC3: gl.uniform3fv(u.loc, v); break;
            case gl.FLOAT_VEC4: gl.uniform4fv(u.loc, v); break;
            case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u.loc, false, v); break;
            case gl.FLOAT_MAT3: gl.uniformMatrix3fv(u.loc, false, v); break;
            default: gl.uniform1i(u.loc, v);
          }
        }
        return this;
      },
      draw(target) {
        gl.useProgram(p);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
        gl.viewport(0, 0, target ? target.w : gl.drawingBufferWidth, target ? target.h : gl.drawingBufferHeight);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.quadBuf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    };
  }

  function tex(gl, src, o = {}) {
    const t = o.tex || gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, o.flip === undefined ? true : o.flip);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const f = o.filter || gl.LINEAR;
    if (src && src.data !== undefined && src.w) gl.texImage2D(gl.TEXTURE_2D, 0, src.internal, src.w, src.h, 0, src.format, src.type, src.data);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    if (o.mip) { gl.generateMipmap(gl.TEXTURE_2D); const a = gl.getExtension('EXT_texture_filter_anisotropic'); if (a) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    const wr = o.wrap || gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    return t;
  }

  // Half-float render target; kind: 'rgba' | 'rg' | 'r' | 'byte'
  function target(gl, w, h, kind = 'rgba', filter = gl.LINEAR) {
    const F = { rgba: [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT], rgba32: [gl.RGBA32F, gl.RGBA, gl.FLOAT], rg: [gl.RG16F, gl.RG, gl.HALF_FLOAT], r: [gl.R16F, gl.RED, gl.HALF_FLOAT], byte: [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE] }[kind];
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, F[0], w, h, 0, F[1], F[2], null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex: t, fb, w, h, free() { gl.deleteTexture(t); gl.deleteFramebuffer(fb); } };
  }

  // Exact Euclidean distance transform (Felzenszwalb and Huttenlocher), signed, in pixels: negative inside.
  const INF = 1e20;
  function edt(g, w, h) {
    const n = Math.max(w, h), f = new Float64Array(n), z = new Float64Array(n + 1), v = new Uint16Array(n);
    const line = (off, step, len) => {
      v[0] = 0; z[0] = -INF; z[1] = INF; f[0] = g[off];
      for (let q = 1, k = 0, s; q < len; q++) {
        f[q] = g[off + q * step]; const q2 = q * q;
        do { const r = v[k]; s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
        k++; v[k] = q; z[k] = s; z[k + 1] = INF;
      }
      for (let q = 0, k = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k], d = q - r; g[off + q * step] = f[r] + d * d; }
    };
    for (let x = 0; x < w; x++) line(x, w, h);
    for (let y = 0; y < h; y++) line(y * w, 1, w);
  }
  function sdf(canvas) {
    const w = canvas.width, h = canvas.height, d = canvas.getContext('2d').getImageData(0, 0, w, h).data;
    const o = new Float64Array(w * h), i = new Float64Array(w * h), out = new Float32Array(w * h);
    for (let k = 0; k < w * h; k++) { const a = d[k * 4 + 3] / 255; o[k] = a >= 1 ? 0 : a <= 0 ? INF : Math.max(0, 0.5 - a) ** 2; i[k] = a >= 1 ? INF : a <= 0 ? 0 : Math.max(0, a - 0.5) ** 2; }
    edt(o, w, h); edt(i, w, h);
    for (let k = 0; k < w * h; k++) out[k] = Math.sqrt(o[k]) - Math.sqrt(i[k]);
    return { d: out, w, h };
  }
  function sdfTex(gl, s) { return tex(gl, { data: s.d, w: s.w, h: s.h, internal: gl.R16F, format: gl.RED, type: gl.FLOAT }); }

  function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

  // Draw the text of real elements at their real positions, so the page stays selectable and readable by machines
  // while the canvas shows it. color(el, cs) may override the colour.
  function paintText(ctx, els, ox, oy, k, color) {
    for (const el of els) {
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode());) {
        const s = n.data; if (!s.trim()) continue; const cs = getComputedStyle(n.parentElement);
        ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize) * k}px ${cs.fontFamily}`;
        ctx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : `${parseFloat(cs.letterSpacing) * k}px`;
        ctx.fillStyle = color ? color(n.parentElement, cs) : cs.getPropertyValue('--ink') || '#000';
        ctx.direction = cs.direction; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        const asc = ctx.measureText('x').fontBoundingBoxAscent; const r = document.createRange();
        for (const m of s.matchAll(/[^\s-]+-?|-+/g)) {
          r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const b = r.getBoundingClientRect(); if (!b.width) continue;
          ctx.fillText(m[0], (b.left - ox) * k, (b.top - oy) * k + asc);
        }
      }
    }
  }

  // A draw loop that sleeps in hidden tabs. fn(dt seconds, t seconds)
  function loop(fn) {
    let last = 0, t = 0; const tick = (now) => { requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; t += dt; fn(dt, t); };
    requestAnimationFrame(tick);
  }
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)); const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const damp = (a, b, r, dt) => mix(a, b, 1 - Math.exp(-r * dt));
  const image = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  // Dragging on the picture must not select the words hidden underneath it. Real text stays selectable.
  addEventListener('pointerdown', (e) => { if (!e.target.closest?.('p,h1,h2,h3,li,a,button,live-screen')) document.documentElement.style.userSelect = document.documentElement.style.webkitUserSelect = 'none'; }, true);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { document.documentElement.style.userSelect = document.documentElement.style.webkitUserSelect = ''; }, true);
  return { start, program, tex, target, sdf, sdfTex, canvas, paintText, loop, clamp, mix, smooth, hex, damp, image, reduce, VS };
})();
