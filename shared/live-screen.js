/* <live-screen project="crochet" view="d|m"> : a small screen holding a real home page you can scroll.
 *
 * Scroll intent: the wheel belongs to the page until the pointer has deliberately moved onto the
 * screen. If the page merely slides underneath a still cursor, the page keeps scrolling. At either
 * end of the shot the wheel goes back to the page. Drag, touch and arrow keys work as well.
 * While nobody touches it and it is in view, it drifts slowly to show there is more below.
 */
(() => {
  const base = new URL('./', document.currentScript.src).href;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let lastWheel = 0;
  addEventListener('wheel', () => { lastWheel = performance.now(); }, { passive: true, capture: true });

  const css = `
  live-screen{display:block;position:relative;overflow:hidden;border-radius:var(--screen-radius,10px);background:var(--screen-bg,#ddd);cursor:grab;outline-offset:4px;isolation:isolate}
  live-screen[data-drag]{cursor:grabbing}
  live-screen .ls-view{position:absolute;inset:0;overflow-y:scroll;overflow-x:hidden;scrollbar-width:none;overscroll-behavior:auto;touch-action:pan-y;outline:none}
  live-screen .ls-view::-webkit-scrollbar{display:none}
  live-screen img{display:block;width:100%;height:auto;user-select:none;-webkit-user-drag:none;pointer-events:none}
  live-screen .ls-bar{position:absolute;right:5px;top:8px;bottom:8px;width:4px;border-radius:4px;background:var(--screen-track,rgba(0,0,0,.16));opacity:0;transition:opacity .25s;pointer-events:none}
  live-screen .ls-bar i{position:absolute;left:0;right:0;top:0;height:18%;border-radius:4px;background:var(--screen-thumb,#fff);box-shadow:0 0 0 1px rgba(0,0,0,.18)}
  live-screen:hover .ls-bar,live-screen:focus-within .ls-bar,live-screen[data-drag] .ls-bar{opacity:1}
  live-screen:focus-within{outline:3px solid var(--screen-focus,currentColor)}`;
  document.head.append(Object.assign(document.createElement('style'), { textContent: css }));

  class LiveScreen extends HTMLElement {
    connectedCallback() {
      if (this.view) return;
      const p = (window.PROJECTS || []).find((x) => x.id === this.getAttribute('project'));
      if (!p) return;
      const v = this.getAttribute('view') === 'm' ? 'm' : 'd';
      const [w, h] = p[v];
      this.innerHTML = `<div class="ls-view" tabindex="0" role="region" aria-label="${p.name} home page, scrollable">
        <img src="${base}shots/${p.id}-${v}.webp" width="${w}" height="${h}" alt="Home page of ${p.name}" decoding="async" ${this.hasAttribute('eager') ? '' : 'loading="lazy"'}></div>
        <span class="ls-bar" aria-hidden="true"><i></i></span>`;
      this.view = this.querySelector('.ls-view');
      this.thumb = this.querySelector('.ls-bar i');
      this.target = 0; this.active = false; this.touched = false; this.pos = 0; this.dir = 1; this.wait = 900;
      this.bind();
      this.io = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.start(); }, { threshold: 0.25 });
      this.io.observe(this);
    }

    max() { return Math.max(0, this.view.scrollHeight - this.view.clientHeight); }

    bind() {
      const v = this.view;
      this.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'mouse' && performance.now() - lastWheel > 180) this.active = true;
      });
      this.addEventListener('pointerleave', () => { this.active = false; if (!this.drag) this.rest(); });
      this.addEventListener('wheel', (e) => {
        if (!this.active || e.ctrlKey) return;
        const m = this.max(); const d = e.deltaY * (e.deltaMode === 1 ? 32 : 1);
        if (!this.touched) this.target = v.scrollTop;
        if ((d > 0 && this.target >= m - 1) || (d < 0 && this.target <= 1)) return; // hand back to the page
        e.preventDefault(); e.stopPropagation();
        this.touched = true; this.target = Math.max(0, Math.min(m, this.target + d)); this.start();
      }, { passive: false });
      this.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button) return;
        this.drag = { y: e.clientY, s: v.scrollTop }; this.touched = true; this.target = v.scrollTop;
        this.setAttribute('data-drag', ''); this.setPointerCapture(e.pointerId); e.stopPropagation(); this.start();
      });
      this.addEventListener('pointermove', (e) => {
        if (!this.drag) return;
        const k = v.clientHeight / Math.max(1, this.getBoundingClientRect().height);
        this.target = Math.max(0, Math.min(this.max(), this.drag.s - (e.clientY - this.drag.y) * k * 1.6)); this.start();
      });
      const up = () => { if (!this.drag) return; this.drag = null; this.removeAttribute('data-drag'); this.rest(); };
      this.addEventListener('pointerup', up); this.addEventListener('pointercancel', up);
      this.addEventListener('dragstart', (e) => e.preventDefault());
      v.addEventListener('touchstart', () => { this.touched = true; this.native = true; }, { passive: true });
      v.addEventListener('keydown', (e) => {
        const step = { ArrowDown: 90, ArrowUp: -90, PageDown: 380, PageUp: -380, Home: -1e6, End: 1e6 }[e.key];
        if (step === undefined) return;
        e.preventDefault(); e.stopPropagation(); if (!this.touched) this.target = v.scrollTop;
        this.touched = true; this.target = Math.max(0, Math.min(this.max(), this.target + step)); this.start();
      });
      v.addEventListener('scroll', () => this.paint(), { passive: true });
    }

    rest() { clearTimeout(this.idle); this.idle = setTimeout(() => { this.touched = false; this.pos = this.view.scrollTop; this.wait = 0; this.start(); }, 3500); }

    paint() {
      const m = this.max(); const k = m ? this.view.scrollTop / m : 0;
      const bar = this.thumb.parentElement.clientHeight;
      this.thumb.style.transform = `translateY(${k * bar * 0.82}px)`;
      this.dispatchEvent(new CustomEvent('screenscroll', { detail: k, bubbles: true }));
    }

    start() {
      if (this.running || !this.view) return;
      this.running = true; let last = performance.now();
      const tick = (t) => {
        const dt = Math.min(50, t - last); last = t;
        if (!this.seen && !this.drag) { this.running = false; return; }
        const v = this.view;
        if (this.touched) {
          if (!this.native) {
            const d = this.target - v.scrollTop;
            if (Math.abs(d) > 0.6) v.scrollTop += Math.abs(d) < 5 ? Math.sign(d) : d * (1 - Math.exp(-dt / 90));
            else if (!this.drag) { this.running = false; this.pos = v.scrollTop; return; }
          }
        } else if (!reduce.matches && !this.hasAttribute('still')) {
          if ((this.wait -= dt) < 0) {
            const m = this.max(); this.pos += this.dir * dt * 0.034 * (v.clientHeight / 420);
            if (this.pos >= m) { this.pos = m; this.dir = -1; this.wait = 1600; }
            if (this.pos <= 0) { this.pos = 0; this.dir = 1; this.wait = 1600; }
            v.scrollTop = this.pos;
          }
        } else { this.running = false; return; }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }
  customElements.define('live-screen', LiveScreen);
})();
