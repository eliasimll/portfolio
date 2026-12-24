import { createSand, fill, rgb } from './sand.js';
import { createSound } from './sound.js';
import { createStage } from './stage.js';

const { clamp, damp, reduce } = GLK;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, tall = () => matchMedia('(max-aspect-ratio:1/1)').matches;

// ---------- the page ----------
const LOGO_OF = { React: 'react', TypeScript: 'ts', FastAPI: 'fastapi', PostgreSQL: 'postgres' };
const TOOLS = ['html', 'css', 'js', 'ts', 'tailwind', 'react', 'figma', 'php', 'python', 'cpp', 'mysql', 'postgres', 'oracle', 'linux', 'bash', 'git', 'github', 'claude', 'leetcode', 'gsap', 'three'];
// every finished shop: its note on the plate, the colour of the plate, and the colour of its sand
const SHOPS = {
  crochet: { note: [3, 7], plate: '#5c1440', sand: ['#f58a72', '#ffe6cf'] },
};
const SHOWN = PROJECTS.filter((p) => !p.soon); // the others wait in one section, under the sand
const SAND = ['#fa9445', '#ffe6b3'];
const mark = (id) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${LOGOS[id].d}"/></svg>`;

$('#work').innerHTML = SHOWN.map((p, i) => {
  const s = SHOPS[p.id], go = p.live ? 'Try it here' : 'Visit the site';
  const cover = p.live ? `<button class="open" type="button" data-open="${p.id}" tabindex="-1" aria-hidden="true"><span>${go}</span></button>` : `<a class="open" href="${p.url}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><span>${go}</span></a>`;
  const acts = p.live ? `<button class="btn" type="button" data-open="${p.id}">Try it here</button><a class="btn alt" href="${p.url}" target="_blank" rel="noopener">Visit the site</a>` : `<a class="btn" href="${p.url}" target="_blank" rel="noopener">Visit the site</a>`;
  return `<section class="job${i % 2 ? ' flip' : ''}" id="${p.id}" data-plate="${s.plate}"><div class="pin">
    <div class="card keep" style="--tint:${p.tint}"><video muted loop playsinline preload="none" aria-label="A visit to ${p.name}, filmed on the real site"></video>${cover}<button class="pause" type="button" aria-pressed="false" aria-label="Pause the film"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="halt" d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/><path class="go" d="M8 4.8v14.4L19.4 12z"/></svg></button></div>
    <div class="txt keep"><h2>${p.name}</h2><p class="what">${p.what}</p><p>${p.text}</p><div class="stack" role="img" aria-label="Built with ${p.stack.join(', ')}">${p.stack.map((n) => mark(LOGO_OF[n])).join('')}</div><div class="acts">${acts}</div></div>
  </div></section>`;
}).join('');
$('#logos').innerHTML = TOOLS.map((id) => `<li><i data-id="${id}">${mark(id)}</i><span>${LOGOS[id].name}</span></li>`).join('');
$('#git').href = PROFILE.github; $('#insta').href = PROFILE.instagram;
$$('section').forEach((s) => s.style.setProperty('--plate', s.dataset.plate));

// ---------- films: they start from the site's own opening each time you arrive, and rest when you leave ----------
const calm = reduce.matches || navigator.connection?.saveData;
function film(card) {
  const v = $('video', card), b = $('.pause', card), id = card.closest('section').id; let held = !!calm, near = false, kind = '';
  const show = () => { b.setAttribute('aria-pressed', held); b.setAttribute('aria-label', held ? 'Play the film' : 'Pause the film'); };
  const pick = () => { const k = tall() ? 'm' : 'd'; if (k === kind) return; kind = k; v.poster = `site/films/${id}-${k}.webp`; v.src = `site/films/${id}-${k}.mp4`; };
  const run = () => { if (near && !held && !root.classList.contains('staged')) v.play().catch(() => {}); else v.pause(); };
  b.addEventListener('click', () => { held = !held; show(); run(); });
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { pick(); if (!calm) v.preload = 'auto'; } }, { rootMargin: '120% 0px' }).observe(card);
  new IntersectionObserver(([e]) => { const was = near; near = e.intersectionRatio > .35; if (near && !was && !held && v.readyState) v.currentTime = 0; if (near !== was) run(); }, { threshold: [0, .35, .4] }).observe(card);
  addEventListener('resize', () => { if (kind) { pick(); run(); } });
  show(); return run;
}
const films = $$('.card').map(film);

// ---------- contact ----------
const mail = () => { const s = $('#shop').value.trim(); $('#mail').href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(s ? `A website for ${s}` : 'Hello Elias')}`; };
const copyIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 9h11v11H9z"/><path d="M15 9V4H4v11h5"/></svg>', doneIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12.5 5.2 5.2L20 6.8"/></svg>';
const copyLabel = () => { $('#copy').innerHTML = `${PROFILE.email}${copyIcon}`; $('#copy').setAttribute('aria-label', `Copy my email address, ${PROFILE.email}`); };
mail(); copyLabel();
$('#copy').addEventListener('click', async () => {
  let ok = true; try { await navigator.clipboard.writeText(PROFILE.email); } catch { ok = false; }
  $('#said').textContent = ok ? 'Email address copied' : 'Your browser blocked copying. Select the address instead.';
  $('#copy').innerHTML = ok ? `Copied${doneIcon}` : PROFILE.email; clearTimeout(copyLabel.t); copyLabel.t = setTimeout(copyLabel, 2200);
});
$('#ask').addEventListener('submit', (e) => { e.preventDefault(); $('#shop').blur(); });

// ---------- moving around ----------
const lenis = reduce.matches ? null : new Lenis({ lerp: .11 });
window.lenis = lenis;
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const to = $(a.getAttribute('href')); if (!to) return;
  e.preventDefault(); if (!to.hasAttribute('tabindex')) to.tabIndex = -1; to.focus({ preventScroll: true });
  const y = to.getBoundingClientRect().top + scrollY; lenis ? lenis.scrollTo(y, { duration: 1.8 }) : scrollTo(0, y);
});

let refill = () => {}; // brings the sand back after a site has pushed it off the plate
const canvas = $('#plate'), secs = $$('section'), theme = $('meta[name=theme-color]'), sound = createSound();
const stage = createStage({ $, reduce, film: (id) => $(`#${id} .card`), project: (id) => PROJECTS.find((p) => p.id === id), changed(open) { root.classList.toggle('staged', open); lenis && (open ? lenis.stop() : lenis.start()); films.forEach((run) => run()); if (!open) refill(); } });
$$('[data-open]').forEach((b) => b.addEventListener('click', () => stage.open(b.dataset.open, b)));

let at = -1;
function arrive() {
  let k = 0; const y = scrollY + innerHeight * .5; secs.forEach((s, i) => { if (y > s.offsetTop) k = i; });
  if (k === at) return false; at = k; root.dataset.at = secs[k].id; theme.content = secs[k].dataset.plate; secs.forEach((s, i) => s.classList.toggle('on', i === k)); return true;
}

// ---------- the plate ----------
await document.fonts.ready;
await Promise.all([["800 40px 'Kufam'", 'Elias إلياس أهلا'], ["400 40px 'Noto Sans Tifinagh'", 'ⴰⵣⵓⵍ ⵉⵍⵢⴰⵙ']].map((f) => document.fonts.load(...f)));
const handheld = Math.min(innerWidth, innerHeight) < 600;
let sand = null; try { sand = createSand(canvas, handheld ? { side: 400, size: 1.5 } : { side: 540, size: 1.75 }); } catch (e) { console.warn(e); root.classList.add('no-gl'); }
if (sand) play(); else { $('.lead').textContent = 'I design and build websites.'; arrive(); addEventListener('scroll', arrive, { passive: true }); window.READY = true; }

function play() {
  const K = "800 $px 'Kufam'", T = "400 $px 'Noto Sans Tifinagh'", face = (s) => (/[\u2d30-\u2d7f]/.test(s) ? T : K), rows = (...l) => l.map((s) => [s, face(s)]);
  const px = (e) => e.getBoundingClientRect(), pinTop = (e) => px(e.closest('.pin')).top;
  let w = 0, h = 0, ratio = 1, names = [], name = 0, shop = 0, cover = 0, tries = 0;
  const homes = () => [{ draw: names[name] }, ...SHOWN.map((p) => ({ mode: SHOPS[p.id].note })), { draw: `soon${cover}` }, { draw: 'logos' }, { draw: 'ar' }, { draw: 'zgh' }, { draw: 'fr' }, { draw: 'en' }, { draw: `shop${shop % 2}` }];

  // the box above a footing, where the sand has room to write
  const above = (sel) => { const foot = $(sel), y = tall() ? Math.max(66, h * .085) : h * .07; return { x: w * .06, w: w * .88, y, h: foot.offsetTop - y - (tall() ? h * .035 : h * .06) }; };
  function shopRows(text) {
    const words = text.split(/\s+/).filter(Boolean), max = tall() ? 3 : 2; if (words.length < 2 || (!tall() && text.length < 11)) return [text];
    const goal = Math.max(...words.map((s) => s.length), text.length / Math.min(max, words.length)), out = [];
    for (const s of words) { const l = out.at(-1); if (l !== undefined && (l.length + s.length + 1 <= goal * 1.15 || out.length === max)) out[out.length - 1] = `${l} ${s}`; else out.push(s); }
    return out;
  }
  const drawShop = () => sand.set(`shop${shop % 2}`, fill(rows(...shopRows($('#shop').value.trim() || 'Your shop')), above('#contact .foot'), { even: 1.5 }));
  // Three screens buried in sand, with a word left clear on each: a browser, a phone and a tablet, or a pile of three on a tall screen.
  function screens(words, open) {
    const t = tall(), b = above('#soon .foot'), under = Math.max(0, 62 - b.y), gap = t ? h * .02 : w * .025, wide = [1.32, .72, 1.12], unit = (b.w - gap * 2) / wide.reduce((s, v) => s + v); let at = t ? b.y : b.x; if (h < 520) { b.y += under; b.h -= under; } // clear of the buttons on a phone held sideways
   
    const list = words.map((word, i) => { const r = t ? { x: b.x, y: at, w: b.w, h: (b.h - gap * 2) / 3 } : { x: at, y: b.y, w: wide[i] * unit, h: b.h }; at += (t ? r.h : r.w) + gap; return { ...r, word, phone: !t && i === 1 }; });
    return (x) => list.forEach(({ word, phone, ...r }) => {
      const e = Math.max(4, w * .0045), bar = t ? r.h * .16 : h * .055, d = bar * .16;
      x.beginPath(); x.roundRect(r.x, r.y, r.w, r.h, phone ? e * 5 : e * 2); x.fill();
      x.save(); x.globalCompositeOperation = 'destination-out';
      if (phone) { x.beginPath(); x.roundRect(r.x + r.w * .36, r.y + bar * .4, r.w * .28, d * 1.7, d); x.fill(); } else { x.fillRect(r.x, r.y + bar, r.w, e * .7); for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(r.x + bar * (.55 + i * .5), r.y + bar * .5, d, 0, 7); x.fill(); } }
      const top = bar + e * .7, room = { x: r.x + r.w * .1, w: r.w * .8, y: r.y + top + (r.h - top) * .14, h: (r.h - top) * .72 };
      if (open) { x.beginPath(); x.roundRect(r.x + e * 1.6, r.y + top + e, r.w - e * 3.2, r.h - top - e * 2.6, e); x.fill(); x.globalCompositeOperation = 'source-over'; }
      fill(rows(word), room, { stretch: 1.5 })(x); x.restore();
    });
  }
  function draw() {
    const t = tall(), hero = above('#top .foot'), pin = $('.pin').offsetHeight, say = { x: w * .06, w: w * .88, y: t ? pin * .1 : pin * .1, h: pin * (t ? .72 : .66) };
    names = t ? ['n0', 'n1'] : ['n0', 'n1', 'n2']; name %= names.length;
    const wide = { stretch: 1 };
    sand.set('n0', t ? fill(rows('Eli', 'as'), hero) : fill(rows('Elias'), hero, wide));
    sand.set('n1', t ? fill(rows('إلياس', 'ⵉⵍⵢⴰⵙ'), hero, { gap: .13, stretch: 1.5 }) : fill(rows('إلياس'), hero, wide));
    if (!t) sand.set('n2', fill(rows('ⵉⵍⵢⴰⵙ'), hero, wide));
    sand.set('logos', (x) => $$('#logos i').forEach((e) => { const r = px(e), s = Math.min(r.width * .8, r.height * .82); x.save(); x.translate(r.left + r.width / 2 - s / 2, r.top - pinTop(e) + r.height / 2 - s / 2); x.scale(s / 24, s / 24); x.fill(new Path2D(LOGOS[e.dataset.id].d)); x.restore(); }));
    sand.set('ar', fill(t ? rows('أهلا', 'وسهلا') : rows('أهلا'), say, { gap: .13, stretch: t ? 1.4 : 1 }));
    sand.set('zgh', fill(t ? rows('ⴰⵣ', 'ⵓⵍ') : rows('ⴰⵣⵓⵍ'), t ? say : { ...say, x: w * .1, w: w * .8 }, { gap: .12, stretch: t ? 1.12 : 1 }));
    sand.set('fr', fill(t ? rows('Sa', 'lut') : rows('Salut'), say, { stretch: t ? 1.12 : 1 }));
    sand.set('en', fill(t ? rows('Hel', 'lo') : rows('Hello'), say, { stretch: t ? 1.12 : 1 }));
    sand.set('soon0', screens(['Soon', 'قريبا', 'Bientôt'])); sand.set('soon1', screens(['No', 'لا', 'Non'])); sand.set('soon2', screens(['?', '؟', '?'], true));
    drawShop();
  }
  function size(first) {
    w = root.clientWidth; h = canvas.clientHeight; ratio = Math.min(devicePixelRatio || 1, handheld ? 2 : 1.5); sand.resize(w, h, ratio); draw();
    if (first) { const b = above('#top .foot'); if (at === 0 && !reduce.matches) sand.lay(b.x + b.w / 2, b.y + b.h * .5); else sand.lay(); } else { from = to = homes()[at].mode ? to : homes()[at]; energy = 2; still = 0; }
  }

  // ---------- what the sand is doing ----------
  let clock = 0, from = { draw: 'all' }, to = { draw: 'all' }, ring = null, energy = 0, still = 0, later = null, bow = null, press = 0, hand = null, handAt = 0, heal = 0, lastY = scrollY, turns = 0, turnAt = 0, slow = 0, seen = 0;
  let plate = rgb('#5b0d1c'), dark = rgb(SAND[0]), pale = rgb(SAND[1]), last = new Float32Array(24);

  // Send a new order across the plate, starting from a point in pixels.
  function go(next, x, y, { scatter = true } = {}) {
    later = null; from = to;
    if (next.mode && scatter) { to = { draw: 'all' }; later = { t: clock + .95, next }; } else to = next; // to change figure, sand has to leave the old lines first
    const [cx, cy] = sand.toPlate(x, y); ring = reduce.matches ? null : { x: cx, y: cy, r: 0 }; energy = 2.3; still = 0;
  }
  const home = (x, y) => go(homes()[at], x ?? w / 2, y ?? h / 2);
  refill = () => { const r = px($('.card', secs[at]) || canvas); home(r.left + r.width / 2, r.top + r.height / 2); };
  const noteAt = (x, y) => { const a = 1 + Math.round(clamp(x / w) * 8), b = 2 + Math.round((1 - clamp(y / h)) * 10); return a === b ? [a, b + 1] : [a, b]; };
  function hit(x, y, note = noteAt(x, y)) {
    sound.strike(.9, ...note); if (!reduce.matches) navigator.vibrate?.(10); turns = 0;
    if (at === 0) { name = (name + 1) % names.length; home(x, y); }
    else if (secs[at].id === 'soon') { cover = 1 + tries++ % 2; home(x, y); later = { t: clock + 4.2, home: { x, y } }; $('#answer').textContent = cover === 1 ? 'No, not yet.' : 'Still a secret.'; }
    else if (homes()[at].mode) { go({ mode: note }, x, y); later.back = { x, y }; } else home(x, y);
  }
  function release() { if (!bow) return; const b = bow; bow = null; if (b.on) { sound.rest(); if (at === 0) name = (name + 1) % names.length; later = { t: clock + 1.5, home: b }; } else if (b.tap) hit(b.x, b.y); }
  const startBow = () => { if (!bow || bow.on) return; bow.on = true; bow.tap = false; turns = 0; sound.wake(); const n = noteAt(bow.x, bow.y); go({ mode: n }, bow.x, bow.y, { scatter: false }); press = .5; sound.bow(.6, ...n); };

  // Mouse: press to strike, drag to bow, move to draw in the sand. Finger: tap to strike, drag sideways or hold to bow; up and down always scrolls.
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || !e.isPrimary) return; const mouse = e.pointerType === 'mouse'; sound.wake(); bow = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, tap: !mouse };
    if (mouse) { canvas.setPointerCapture(e.pointerId); hit(e.clientX, e.clientY); } else { const b = bow; setTimeout(() => { if (bow === b) startBow(); }, 380); }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (bow) {
      const dx = e.clientX - bow.x, dy = e.clientY - bow.y; bow.x = e.clientX; bow.y = e.clientY;
      if (!bow.on && Math.hypot(bow.x - bow.x0, bow.y - bow.y0) > 9) startBow();
      if (bow.on) { const n = noteAt(bow.x, bow.y); press = Math.min(1, press + Math.hypot(dx, dy) * .012); if (to.mode) to = { mode: n }; sound.bow(.35 + press * .65, ...n); }
    } else if (e.pointerType === 'mouse' && !reduce.matches) { const [x, y] = sand.toPlate(e.clientX, e.clientY); if (hand && clock - handAt < .2) hand = { x, y, dx: x - hand.x0, dy: y - hand.y0, x0: hand.x0, y0: hand.y0 }; else hand = { x, y, dx: 0, dy: 0, x0: x, y0: y }; handAt = clock; }
  });
  addEventListener('pointerup', () => { sound.wake(); release(); });
  addEventListener('pointercancel', () => { if (bow && !bow.on) bow = null; else release(); });
  canvas.addEventListener('contextmenu', (e) => { if (bow) e.preventDefault(); });

  const TUNE = [[2, 5], [3, 5], [4, 7], [3, 8], [5, 9], [2, 7], [6, 9], [1, 6]]; let beat = 0;
  $('#strike').addEventListener('click', () => { sound.wake(); const b = above('#top .foot'); hit(b.x + b.w / 2, b.y + b.h / 2, TUNE[beat++ % TUNE.length]); });
  $('#peek').addEventListener('click', () => { sound.wake(); const b = above('#soon .foot'); hit(b.x + b.w * (tries % 2 ? .8 : .2), b.y + b.h / 2, TUNE[beat++ % TUNE.length]); });
  $('#mute').addEventListener('click', (e) => { const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true', label = on ? 'Let the plate sing' : 'Mute the plate'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', label); b.title = label; sound.mute(on); });
  let typing; $('#shop').addEventListener('input', () => { mail(); clearTimeout(typing); typing = setTimeout(() => { shop++; drawShop(); if (at === secs.length - 1) { const r = px($('#shop')); home(r.left + r.width / 2, r.top); sound.strike(.5, ...TUNE[beat++ % TUNE.length]); } }, 260); });

  arrive(); size(true); from = to = { draw: at === 0 && !reduce.matches ? 'heap' : 'all' }; let opened = at !== 0 || reduce.matches; if (opened) home();
  let timer, width = innerWidth, height = innerHeight;
  addEventListener('resize', () => { if (innerWidth === width && handheld && Math.abs(innerHeight - height) < 160) return; width = innerWidth; height = innerHeight; clearTimeout(timer); timer = setTimeout(() => size(), 160); }); // the address bar sliding away is not a new size
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); canvas.addEventListener('webglcontextrestored', () => location.reload(), { once: true }); });

  function boxes() {
    const flat = new Float32Array(24), open = stage.rect(), m = handheld ? 10 : 18, soft = new Float32Array(6);
    // A card is an object: sand piles up against it. Words only need some calm around them, out to the side of the screen.
    const words = (e) => { const r = px(e), t = tall(), card = !t && e.matches('.txt') && px($('.card', e.parentElement)), left = t || r.left < w * .2 ? -w * .1 : card ? card.right : r.left, right = t || r.right > w * .8 ? w * 1.1 : card ? card.left : r.right, bottom = t ? r.bottom + h * .06 : r.bottom; return { left, right, top: r.top - 8, bottom: bottom + 8, width: right - left, height: bottom - r.top + 16, soft: t ? .3 : .2 }; };
    const list = open ? [open] : $$('.keep').filter((e) => !e.closest('.say:not(.on)')).map((e) => (e.matches('.card') ? px(e) : words(e))).filter((r) => r.width && r.bottom > -20 && r.top < h + 20).slice(0, 6);
    list.forEach((r, i) => { const [x, y] = sand.toPlate(r.left + r.width / 2, r.top + r.height / 2), pad = r.soft ? 0 : m; soft[i] = r.soft || .035; flat.set([x, y, (r.width / 2 + pad) / w * 2 * sand.asp[0], (r.height / 2 + pad) / h * 2 * sand.asp[1]], i * 4); });
    return { flat, soft, n: list.length };
  }

  GLK.loop((dt, t) => {
    clock = t; lenis && lenis.raf(performance.now());
    const y = scrollY, dy = Math.abs(y - lastY), down = y >= lastY; lastY = y;
    if (arrive()) { opened = true; bow = null; cover = 0; home(w / 2, down ? h : 0); const n = homes()[at].mode; if (n && sound.awake) sound.strike(.4, ...n); }
    else if (energy < .4 && !ring && opened) sand.prepare();
    if (!opened && t > .55) { opened = true; const b = above('#top .foot'); home(b.x + b.w / 2, b.y + b.h / 2); turns = names.length; turnAt = t + 6; }
    if (!opened) sand.prepare();

    // what is planned next
    if (later && t > later.t) { const l = later; later = null; if (l.home) cover = 0, home(l.home.x, l.home.y); else { from = to = l.next; energy = Math.max(energy, 1.5); if (l.back) later = { t: t + 2.2, home: l.back }; } }
    if (turns && at === 0 && !bow && !later && !stage.rect() && t > turnAt) { turns--; turnAt = t + 6; name = (name + 1) % names.length; home(w * (.2 + .6 * Math.random()), h * .3); } // his name in every script he writes, once around, then it rests

    if (ring) { ring.r += dt * Math.hypot(...sand.asp) * 1.35; if (ring.r > Math.hypot(...sand.asp) * 2.1) { ring = null; from = to; } }
    energy = Math.max(0, energy - dt * .72); press = damp(press, bow?.on ? .3 : 0, 3, dt);
    const drawn = hand && (hand.dx || hand.dy); if (drawn) heal = t + 1.1; else if (heal && t > heal) { heal = 0; energy = Math.max(energy, .85); }
    let vib = clamp(Math.min(1, energy * 1.4) + (bow?.on ? .55 + press * .9 : 0) + Math.min(.5, dy * .012), 0, 1.7);

    const shopOf = SHOPS[secs[at].id], P = rgb(secs[at].dataset.plate), [D, L] = (shopOf ? shopOf.sand : SAND).map(rgb), far = [P, D, L].some((c, i) => c.some((v, j) => Math.abs(v - [plate, dark, pale][i][j]) > .002)), ease = (a, b) => a.map((v, i) => damp(v, b[i], reduce.matches ? 60 : 3.2, dt));
    plate = ease(plate, P); dark = ease(dark, D); pale = ease(pale, L);
    const box = boxes(), shifted = box.flat.some((v, i) => Math.abs(v - last[i]) > .0005); last = box.flat;
    still = vib > .001 || ring || drawn || dy || far || shifted || later ? 0 : still + 1; if (still > 45 && window.READY) return;

    const paint = { to, plate, dark, pale, vib, t, dt, ring: ring ? [ring.x, ring.y, ring.r, 1 - ring.r / (Math.hypot(...sand.asp) * 2.1)] : [0, 0, 99, 0] };
    const o = { from, to, t, dt, vib, soft: box.soft, boxes: box.flat, count: to.mode || stage.rect() ? box.n : 0, ring: paint.ring, hand: drawn ? [hand.x, hand.y, hand.dx, hand.dy] : [0, 0, 0, 0], bow: bow?.on ? [...sand.toPlate(bow.x, bow.y), 0, press] : [0, 0, 0, 0] };
    if (hand) { hand.x0 = hand.x; hand.y0 = hand.y; hand.dx = hand.dy = 0; }
    if (!opened) o.vib = 0;
    if (reduce.matches && energy > 0) { // no show: go straight to the result
      const goal = later?.next || to; later = null; from = to = goal; energy = 0; vib = 0; paint.vib = 0; paint.to = goal;
      if (goal.mode) for (let i = 0; i < 40; i++) sand.step({ ...o, from: { draw: 'all' }, to: { draw: 'all' }, vib: 1.4, dt: .03, t: t + i * .53, count: 0 });
      for (let i = 0; i < (goal.mode ? 170 : 110); i++) sand.step({ ...o, from: goal, to: goal, vib: 1.4, dt: .03, t: t + i * .37, count: goal.mode ? box.n : 0 });
    } else { sand.step(o); if (vib > .5) sand.step({ ...o, dt: dt * .7, t: t + 9.3, hand: [0, 0, 0, 0] }); }
    sand.paint(paint); window.READY = true;

    // a slow phone gets a slightly softer picture instead of a slower one
    if (dt < .05) { seen++; slow = damp(slow, dt, 1.2, dt); if (seen > 90 && slow > .026 && ratio > 1) { ratio = Math.max(1, ratio - .4); sand.detail(ratio); seen = 0; slow = 0; } }
  });
}
