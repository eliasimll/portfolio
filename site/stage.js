// Opens a real site inside the page. The window grows out of its card, and main.js reads rect() so the sand makes room for it.
export function createStage({ $, reduce, film, project, changed }) {
  const box = $('#stage'), view = $('.view', box), still = $('#stage-still'), wait = $('#stage-wait'), close = $('#stage-close');
  let frame = null, card = null, move = null, grow = null, open = false, slow = 0, depth = 0;

  const inset = (r, R, round) => `inset(${Math.max(0, r.top - R.top)}px ${Math.max(0, R.right - r.right)}px ${Math.max(0, R.bottom - r.bottom)}px ${Math.max(0, r.left - R.left)}px round ${round}px)`;
  function animate(opening) {
    const R = box.getBoundingClientRect(), a = { clipPath: inset(card, R, 5) }, b = { clipPath: 'inset(0px 0px 0px 0px round 8px)' };
    const time = { duration: reduce.matches ? 1 : opening ? 760 : 460, easing: opening ? 'cubic-bezier(.16,.84,.24,1)' : 'cubic-bezier(.5,0,.2,1)', fill: 'both' };
    const V = view.getBoundingClientRect(), small = { transform: `translate(${card.left - V.left}px,${card.top - V.top}px) scale(${card.width / V.width})` }, large = { transform: 'none' };
    move = box.animate(opening ? [a, b] : [b, a], time); grow = still.animate(opening ? [small, large] : [large, small], time);
    move.opening = opening; return move.finished.catch(() => {});
  }

  // the film's current frame, so the picture doesn't change while the window grows
  function freeze(video) {
    still.width = video.videoWidth || 1000; still.height = video.videoHeight || 834; still.style.backgroundImage = `url("${video.poster}")`;
    if (video.readyState > 1) still.getContext('2d').drawImage(video, 0, 0);
  }

  async function show(id) {
    if (open) return; open = true;
    const p = project(id); card = film(id).getBoundingClientRect();
    $('#stage-name').textContent = p.name; $('#stage-out').href = p.url; view.style.setProperty('--tint', p.tint);
    freeze($('video', film(id))); wait.textContent = `Opening ${p.name}`; box.classList.remove('ready');
    changed(true); box.showModal(); close.focus();
    history.pushState({ stage: id }, ''); depth = history.length; // so the phone's back button closes the window and stays on the page
    await animate(true); if (!open) return;
    frame = document.createElement('iframe'); frame.title = `${p.name}, the real site`; frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox'); frame.allow = 'fullscreen';
    frame.addEventListener('load', () => setTimeout(() => { clearTimeout(slow); box.classList.add('ready'); }, 250), { once: true });
    slow = setTimeout(() => { wait.textContent = `${p.name} is slow to answer. You can also open it in a new tab.`; }, 9000);
    frame.src = p.url; view.prepend(frame);
  }

  async function hide(fromHistory) {
    if (!open) return; open = false; clearTimeout(slow);
    const untouched = history.length === depth, shown = box.classList.contains('ready'); box.classList.add('leaving'); box.classList.remove('ready');
    if (shown && !reduce.matches) await new Promise((ok) => setTimeout(ok, 170));
    if (frame) { frame.remove(); frame = null; }
    await animate(false); box.close(); box.classList.remove('leaving'); move.cancel(); grow.cancel(); move = grow = null; changed(false);
    if (!fromHistory && untouched && history.state?.stage) history.back();
  }
  close.addEventListener('click', () => hide());
  box.addEventListener('cancel', (e) => { e.preventDefault(); hide(); });
  addEventListener('popstate', () => hide(true));

  return {
    open: show,
    // where the window is right now, so the sand can step aside
    rect() {
      if (!box.open || !card) return null;
      const R = box.getBoundingClientRect(), k = move ? move.effect.getComputedTiming().progress ?? 1 : 1, q = move && !move.opening ? 1 - k : k, mix = (a, b) => a + (b - a) * q;
      const left = mix(card.left, R.left), top = mix(card.top, R.top), right = mix(card.right, R.right), bottom = mix(card.bottom, R.bottom);
      return { left, top, right, bottom, width: right - left, height: bottom - top };
    },
  };
}
