// The voice of the plate: five partials of a struck metal sheet in a small room.
// Nothing plays until the visitor touches the plate.
const PARTIALS = [[1, 'sine', .5], [1.004, 'triangle', .22], [2.01, 'sine', .2], [2.76, 'sine', .11], [5.4, 'sine', .035]];
const pitch = (n, m) => 52 * Math.pow(n * n + m * m, .56); // how a square plate really climbs, more or less

export function createSound() {
  let ctx = null, out = null, voices = [], muted = false;

  function wake() {
    if (ctx) { if (!document.hidden) ctx.resume(); return; }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    ctx = new Ctx();
    out = ctx.createGain(); out.gain.value = 0;
    const soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 2600;
    const room = ctx.createConvolver(), wet = ctx.createGain(); wet.gain.value = .35;
    const len = Math.floor(ctx.sampleRate * 1.6), echo = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = echo.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    room.buffer = echo;
    out.connect(soft); soft.connect(ctx.destination); soft.connect(room); room.connect(wet); wet.connect(ctx.destination);
    voices = PARTIALS.map(([ratio, type, level]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; g.gain.value = level; o.connect(g); g.connect(out); o.start();
      return { o, ratio };
    });
  }
  const tune = (n, m, glide) => voices.forEach((v) => v.o.frequency.setTargetAtTime(pitch(n, m) * v.ratio, ctx.currentTime, glide));

  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });

  return {
    wake,
    get awake() { return !!ctx && !muted; },
    // one hit that rings and fades
    strike(level, n, m) {
      if (!ctx || muted) return;
      const t = ctx.currentTime; tune(n, m, .004); out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(level * .3, t, .008); out.gain.setTargetAtTime(0, t + .07, .42);
    },
    // a bow that keeps the plate singing for as long as it moves
    bow(level, n, m) {
      if (!ctx || muted) return;
      const t = ctx.currentTime; tune(n, m, .035); out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(level * .26, t, .05);
    },
    rest() { if (ctx) { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0, ctx.currentTime, .35); } },
    mute(on) { muted = on; if (on) this.rest(); },
  };
}
