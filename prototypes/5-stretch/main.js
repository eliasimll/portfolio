(() => {
  const { PROJECTS, PROFILE, LOGOS, STACK_LIST, PROJECT_LOGOS, logoSvg, Lenis, ElasticWord } = window;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)); const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

  const DUO = { crochet: ['#f7bfd3', '#86123f'], soon1: ['#12110f', '#f3efe6'], soon2: ['#f4c534', '#17140a'], soon3: ['#d5dad3', '#12110f'] };
  const WORD = { crochet: ['CRO', 'CHET'], soon1: ['SO', 'ON'], soon2: ['BIEN', 'TOT'], soon3: ['AL', 'MOST'] };
  $('#work').outerHTML = PROJECTS.map((p, i) => `
    <section class="chapter proj" id="${i ? p.id : 'l'}" data-ch="1" data-p="${p.id}" data-ink="${DUO[p.id][1]}" style="--bg:${DUO[p.id][0]};--ink:${DUO[p.id][1]};--len:2.3">
      <div class="poster"><svg class="word" aria-hidden="true"></svg>
        <div class="door"><live-screen project="${p.id}" view="${innerWidth < 820 ? 'm' : 'd'}"></live-screen></div>
        <div class="foot grid"><h2 class="a">${p.name}</h2><p class="b">${p.text}</p>
          ${p.soon ? '' : `<p class="made" role="img" aria-label="Built with ${PROJECT_LOGOS[p.id].map((k) => LOGOS[k].name).join(', ')}">${PROJECT_LOGOS[p.id].map((k) => logoSvg(k)).join('')}</p>`}
          <p class="c"><a href="${p.url}"${p.soon ? '' : ' target="_blank" rel="noopener"'}>${p.soon ? 'Tell me when it’s ready' : 'Visit site'}</a></p></div>
      </div>
    </section>`).join('');
  $$('[data-mail]').forEach((a) => { a.href = `mailto:${PROFILE.email}`; }); $$('[data-git]').forEach((a) => { a.href = PROFILE.github; });
  const lum = (h) => { const n = parseInt(h.slice(1), 16); return (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255; };
  $('#cells').innerHTML = STACK_LIST.map((k) => `<li style="--b:${LOGOS[k].hex};--i:${lum(LOGOS[k].hex) > 0.6 ? '#10111a' : '#fff'}">${logoSvg(k)}<span>${LOGOS[k].name}</span></li>`).join('');

  /* ---------- words ---------- */
  const letters = (s) => [...s];
  const chapters = $$('.chapter').map((el) => ({ el, poster: $('.poster', el), foot: $('.foot', el), ink: el.dataset.ink, ch: +el.dataset.ch, p: el.dataset.p, kind: el.dataset.p ? 'proj' : el.id === 'e' ? 'hero' : el.id === 'i' ? 'tools' : el.id === 'a' ? 'accents' : 'poster' }));
  const mark = new ElasticWord($('#mark'), letters('ELIAS')); mark.w = [0.02, 0.02, 0.02, 0.02, 0.02];
  chapters.forEach((c) => {
    if (c.kind === 'proj') { const [a, b] = WORD[c.p]; c.word = new ElasticWord($('.word', c.el), letters(a + b)); c.cut = a.length; c.door = $('.door', c.el); c.screen = $('live-screen', c.el); }
    if (c.kind === 'poster') c.word = new ElasticWord($('.word', c.el), letters(c.el.dataset.word));
    if (c.kind === 'accents') { c.rows = $$('li', c.el).map((li) => ({ li, w: 1, t: 1, v: 0, word: new ElasticWord($('.word', li), li.dataset.keys.split(',')) })); }
    if (c.kind === 'tools') c.cells = $$('li', c.el).map((li) => ({ li, svg: $('svg', li) }));
  });
  const markA = $$('.mark a');

  /* ---------- input ---------- */
  let vw = innerWidth, vh = innerHeight, small = vw < 820, M = 24, HEAD = 92;
  const ptr = { x: 0, y: 0, on: false, t: 0 };
  addEventListener('pointermove', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; ptr.t = performance.now(); }, { passive: true });
  addEventListener('touchmove', (e) => { ptr.x = e.touches[0].clientX; ptr.y = e.touches[0].clientY; ptr.on = true; ptr.t = performance.now(); }, { passive: true });
  document.addEventListener('pointerleave', () => { ptr.on = false; });
  let lenis = null; if (!reduce) { lenis = new Lenis({ lerp: 0.1 }); window.__lenis = lenis; }
  const topOf = (el) => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const el = $(a.getAttribute('href')); if (!el) return; e.preventDefault(); const y = topOf(el); if (lenis) lenis.scrollTo(y, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) }); else scrollTo(0, y); });

  function measure() {
    vw = document.documentElement.clientWidth; vh = innerHeight; small = vw < 820; M = small ? 16 : 24; HEAD = small ? 78 : 92;
    chapters.forEach((c) => { c.top = topOf(c.el); c.h = c.el.offsetHeight; c.fh = c.foot ? c.foot.offsetHeight + M : M; });
  }

  // targets for a word: the letter under the pointer takes the room; with nobody around, letters take turns
  let beat = 0;
  function play(word, now, active, base = 0) {
    if (reduce) { word.t.fill(1); return; }
    const idle = !active || now - ptr.t > 2600;
    for (let i = 0; i < word.n; i++) {
      if (!idle) { const cx = (word.x[i] || 0) + (word.ws[i] || 0) / 2; const d = (ptr.x - cx) / vw; const inside = ptr.x >= word.x[i] && ptr.x <= word.x[i] + word.ws[i]; word.t[i] = 0.16 + Math.exp(-d * d * 26) * 1.5 + (inside ? 1.6 : 0); } else { const k = (beat + base) % word.n; word.t[i] = i === k ? 3.1 : 0.32 + 0.42 * (((i * 7 + beat * 3 + base) % 5) / 4); }
    }
  }

  let last = 0, lastInk = '', frames = 0, fT = performance.now(); const start = performance.now();
  function frame(now) {
    requestAnimationFrame(frame); if (lenis) lenis.raf(now); if (document.hidden) return;
    const y = scrollY; const b = Math.floor((now - start) / 1500); if (b !== beat) beat = b;
    let headCh = chapters[0];
    chapters.forEach((c, i) => {
      const nx = chapters[i + 1]; const enter = c.top - y, cover = nx ? nx.top - y : 1e9; // cover: where the next poster's top edge is
      if (enter <= HEAD * 0.5) headCh = c;
      if (enter > vh || cover < 0) { if (c.vis !== false) { c.vis = false; c.poster.style.visibility = 'hidden'; } return; }
      if (c.vis !== true) { c.vis = true; c.poster.style.visibility = ''; }
      const vis = clamp(cover, 0, vh); const lift = vh - vis; const pin = clamp((y - c.top) / Math.max(1, c.h - vh * 2));
      if (c.foot && lift !== c.lift) { c.lift = lift; c.foot.style.transform = `translateY(${-lift}px)`; c.foot.style.visibility = vis < HEAD + c.fh * 0.7 ? 'hidden' : ''; }
      const area = { y: HEAD, h: Math.max(0, vis - HEAD - c.fh - (small ? 18 : 26)) };

      if (c.kind === 'proj') {
        const o = reduce ? 1 : ease(clamp((pin - 0.06) / 0.5)); play(c.word, now, ptr.on && ptr.y < vis && enter < vh * 0.4, i * 2); if (o > 0.6) c.word.t.fill(1); c.word.spring();
        if (area.h < 4) { c.word.svg.style.visibility = 'hidden'; c.door.style.visibility = 'hidden'; } else {
          c.word.svg.style.visibility = ''; c.door.style.visibility = o > 0.002 ? '' : 'hidden'; const n = c.word.n, k = c.cut; const W = vw - M * 2;
          if (!small) {
            const open = o * W * 0.62; const l = (W - open) * mix(k / n, 0.5, o * 0.5); const stem = mix(vw * 0.056, vw * 0.0145, o); const gap = mix(14, 7, o); const pad = open ? gap * 1.6 * Math.min(1, o * 6) : gap / 2;
            c.word.draw([{ x: M, y: area.y, w: l - pad, h: area.h, from: 0, to: k }, { x: M + l + open + pad, y: area.y, w: W - open - l - pad, h: area.h, from: k, to: n }], stem, gap);
            Object.assign(c.door.style, { left: `${M + l}px`, top: `${area.y}px`, width: `${open}px`, height: `${area.h}px` }); if (c.dw !== W || c.dh !== vh) { c.dw = W; c.dh = vh; c.screen.style.width = `${W * 0.62}px`; c.screen.style.height = `${vh - HEAD - c.fh - 26}px`; }
          } else {
            const open = o * area.h * 0.72; const gap = 10; const hh = (area.h - open - gap * (1 + o)) / 2; const stem = mix(vw * 0.115, vw * 0.045, o);
            c.word.draw([{ x: M, y: area.y, w: W, h: hh, from: 0, to: k }, { x: M, y: area.y + hh + open + gap * (1 + o), w: W, h: hh, from: k, to: n }], stem, mix(8, 5, o));
            Object.assign(c.door.style, { left: `${M}px`, top: `${area.y + hh + gap}px`, width: `${W}px`, height: `${Math.max(0, open - gap * (1 - o))}px` }); if (c.dw !== W || c.dh !== vh) { c.dw = W; c.dh = vh; c.screen.style.width = `${W}px`; c.screen.style.height = `${(vh - HEAD - c.fh - 18) * 0.72}px`; }
          }
        }
      } else if (c.kind === 'poster') {
        play(c.word, now, ptr.on && ptr.y < vis, i); c.word.spring(); c.word.svg.style.visibility = area.h < 4 ? 'hidden' : ''; const s = small ? vw * 0.075 : vw * 0.064; if (area.h >= 4) c.word.draw([{ x: M, y: area.y, w: vw - M * 2, h: area.h, from: 0, to: c.word.n }], s, small ? 8 : 16);
      } else if (c.kind === 'tools') tools(c, now, vis, pin, enter);
      else if (c.kind === 'accents') accents(c, now, vis, pin);
    });

    // the wordmark: a poster while the first chapter is open, then the navigation
    const hero = chapters[0]; const v0 = clamp(chapters[1].top - y, 0, vh); const barH = small ? 26 : 34; const big = v0 - (small ? 16 : 24) - hero.fh - (small ? 18 : 30); const H = Math.max(barH, big); const t = clamp((big - barH) / (vh * 0.3)); // 1 poster, 0 bar
    if (t > 0.02) play(mark, now, ptr.on); else { let act = headCh.ch; const same = chapters.filter((c) => c.ch === act); const s0 = same[0].top, s1 = same[same.length - 1]; const prog = clamp((y - s0) / Math.max(1, s1.top + s1.h - vh - s0)); for (let i = 0; i < 5; i++) mark.t[i] = i === act ? (small ? 2.2 : 2.4) + prog * 2.2 : 1; if (reduce) mark.w = [...mark.t]; }
    if (!reduce) mark.spring(); const intro = reduce ? 1 : ease(clamp((now - start) / 1300)); const top = mix(small ? 14 : 16, small ? 16 : 24, t);
    mark.draw([{ x: M, y: top, w: (vw - M * 2) * mix(0.12, 1, intro), h: H, from: 0, to: 5 }], mix(small ? 6 : 8.5, small ? vw * 0.088 : vw * 0.066, t), mix(6, small ? 9 : 18, t));
    const lab = t < 0.05 ? 1 : 0; if (lab !== last) { last = lab; $('.mark').style.setProperty('--lab', lab); }
    markA.forEach((a, i) => { a.style.transform = `translate(${mark.x[i]}px,${top - 6}px)`; a.style.width = `${Math.max(mark.ws[i], 24)}px`; a.style.height = `${(t > 0.05 ? H : barH + (small ? 24 : 28)) + 6}px`; const on = i === headCh.ch; if (on !== a.on) { a.on = on; if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); } });
    if (headCh.ink !== lastInk) { lastInk = headCh.ink; $('.mark').style.setProperty('--mark', lastInk); }
    if (++frames === 60) { window.__fps = Math.round(60000 / (now - fT)); frames = 0; fT = now; }
  }

  /* logos: an elastic grid. The column and row you look at take the space from the others. */
  const cw = { col: [], row: [] };
  function tools(c, now, vis, pin, enter) {
    const cols = small ? 3 : 6, rows = 18 / cols; const W = vw - M * 2, H = Math.max(0, vis - HEAD - M), g = small ? 5 : 8; const use = ptr.on && now - ptr.t < 2600 && ptr.y > HEAD && ptr.y < vis && !small;
    const box = c.box || (c.box = { cx: Array(cols).fill(1), rx: Array(rows).fill(1), vc: Array(cols).fill(0), vr: Array(rows).fill(0) }); if (box.cx.length !== cols) { c.box = null; return; }
    let fc, fr; const auto = Math.min(17, Math.floor(clamp(pin * 1.04) * 18));
    if (use) { let x = M; fc = cols - 1; for (let i = 0; i < cols; i++) { const w = (box.w || [])[i] || W / cols; if (ptr.x < x + w) { fc = i; break; } x += w + g; } let yy = HEAD; fr = rows - 1; for (let i = 0; i < rows; i++) { const h = (box.h || [])[i] || H / rows; if (ptr.y < yy + h) { fr = i; break; } yy += h + g; } } else { fr = Math.floor(auto / cols); fc = fr % 2 ? cols - 1 - (auto % cols) : auto % cols; }
    const sp = (a, v, f, k) => { for (let i = 0; i < a.length; i++) { const t = reduce ? 1 : i === f ? k : 1; v[i] = (v[i] + (t - a[i]) * 0.085) * 0.78; a[i] = Math.max(0.05, a[i] + v[i]); } }; sp(box.cx, box.vc, fc, small ? 2.4 : 3.2); sp(box.rx, box.vr, fr, small ? 2.6 : 2.7);
    const sc = box.cx.reduce((a, b) => a + b), sr = box.rx.reduce((a, b) => a + b); box.w = box.cx.map((v) => (W - g * (cols - 1)) * v / sc); box.h = box.rx.map((v) => Math.max(0, H - g * (rows - 1)) * v / sr);
    let yy = 0; for (let r = 0; r < rows; r++) { let x = 0; for (let k = 0; k < cols; k++) { const e = c.cells[r * cols + k]; const w = box.w[k], h = box.h[r]; const s = e.li.style; s.transform = `translate(${x.toFixed(1)}px,${yy.toFixed(1)}px)`; s.width = `${w.toFixed(1)}px`; s.height = `${h.toFixed(1)}px`; s.setProperty('--q', `${Math.max(0, Math.min(w, h) * 0.52).toFixed(1)}px`); const on = r === fr && k === fc && !reduce; if (on !== e.on) { e.on = on; e.li.classList.toggle('on', on); } x += w + g; } yy += box.h[r] + g; }
  }

  /* four scripts, one name: rows trade height, letters trade width */
  function accents(c, now, vis, pin) {
    const n = 4, top = 0; const use = ptr.on && now - ptr.t < 2600 && ptr.y < vis && !small; const auto = Math.min(3, Math.floor(clamp(pin * 1.02) * 4)); let f = auto; if (use) { let yy = 0; f = 3; for (let i = 0; i < n; i++) { if (ptr.y < yy + (c.rows[i].px || vh / 4)) { f = i; break; } yy += c.rows[i].px || vh / 4; } }
    let sum = 0; c.rows.forEach((r, i) => { r.t = reduce ? 1 : i === f ? 3 : 1; r.v = (r.v + (r.t - r.w) * 0.07) * 0.8; r.w = Math.max(0.2, r.w + r.v); sum += r.w; });
    const first = HEAD - 14; let yy = top; const H = Math.max(0, vis - first);
    c.rows.forEach((r, i) => {
      const extra = i === 0 ? first : 0; const h = H * r.w / sum + extra; r.px = h; r.li.style.transform = `translateY(${yy.toFixed(1)}px)`; r.li.style.height = `${(h + 1).toFixed(1)}px`; yy += h;
      play(r.word, now, use && i === f, i); r.word.spring(); const lab = small ? 0 : (vw - M * 2) / 12 * 2.4; const pad = small ? 14 : 20; const bh = h - extra - pad * 2 - (small ? 30 : 0);
      r.word.svg.style.visibility = bh < 8 ? 'hidden' : ''; if (bh >= 8) r.word.draw([{ x: M + lab, y: extra + pad, w: vw - M * 2 - lab, h: bh, from: 0, to: r.word.n }], small ? vw * 0.07 : vw * 0.036, small ? 7 : 14);
    });
  }

  measure(); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(measure, 80); }); addEventListener('load', measure); document.fonts.ready.then(measure);
  requestAnimationFrame(frame);
})();
