// Soft background music.
// With no file set in wedding.js, a gentle piano-and-strings piece is played by the
// browser itself (Web Audio): nothing is downloaded and there is no copyright issue.
// The harmony is the 17th-century Pachelbel progression (public domain), arranged here.
// With a file (e.g. "/music.mp3") that file is looped instead.

const VOLUME = 0.5; // soft: peaks around -16 dB

/** Built-in melody. ctx must be created inside a tap (browsers require it). */
export function synth(ctx) {
  const out = ctx.createGain();
  out.gain.value = 0;
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass"; tone.frequency.value = 3200; tone.Q.value = 0.3;

  // Small hall reverb from generated noise
  const verb = ctx.createConvolver();
  const len = Math.floor(ctx.sampleRate * 3.2);
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
  }
  verb.buffer = ir;
  const wet = ctx.createGain(); wet.gain.value = 0.42;
  const dry = ctx.createGain(); dry.gain.value = 0.75;
  tone.connect(dry).connect(out);
  tone.connect(verb).connect(wet).connect(out);
  out.connect(ctx.destination);

  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // Piano-like note: a few soft partials with a quick attack and long fade
  const piano = (m, t, vel = 0.5, len = 2.6) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel * 0.32, t + 0.012);
    g.gain.exponentialRampToValueAtTime(vel * 0.12, t + 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    g.connect(tone);
    [[1, 1], [2, 0.32], [3, 0.1], [4, 0.04]].forEach(([k, a]) => {
      const o = ctx.createOscillator();
      o.type = "sine"; o.frequency.value = hz(m) * k;
      o.detune.value = (Math.random() - 0.5) * 4;
      const p = ctx.createGain(); p.gain.value = a;
      o.connect(p).connect(g);
      o.start(t); o.stop(t + len + 0.05);
    });
  };

  // Warm string pad under each chord
  const pad = (notes, t, len) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.045, t + len * 0.35);
    g.gain.linearRampToValueAtTime(0, t + len + 0.6);
    g.connect(tone);
    notes.forEach((m) => [-5, 5].forEach((cents) => {
      const o = ctx.createOscillator();
      o.type = "triangle"; o.frequency.value = hz(m); o.detune.value = cents;
      o.connect(g); o.start(t); o.stop(t + len + 0.7);
    }));
  };

  // D major: D  A  Bm  F#m  G  D  G  A   (one bar each, 4 beats)
  const bars = [
    { bass: 38, chord: [62, 66, 69], top: 78 },
    { bass: 45, chord: [61, 64, 69], top: 76 },
    { bass: 47, chord: [62, 66, 71], top: 74 },
    { bass: 42, chord: [61, 66, 69], top: 73 },
    { bass: 43, chord: [62, 67, 71], top: 71 },
    { bass: 38, chord: [62, 66, 69], top: 69 },
    { bass: 43, chord: [62, 67, 71], top: 71 },
    { bass: 45, chord: [61, 64, 69], top: 73 },
  ];
  const beat = 60 / 66;
  const bar = beat * 4;
  let i = 0, next = ctx.currentTime + 0.15, timer = 0;

  const schedule = () => {
    while (next < ctx.currentTime + 1.2) {
      const b = bars[i % bars.length];
      const round = Math.floor(i / bars.length) % 2; // second time round: the melody moves
      piano(b.bass, next, 0.55, bar * 1.1);
      pad([b.bass + 12, ...b.chord], next, bar);
      // gentle broken chord in eighths
      const arp = [b.chord[0], b.chord[1], b.chord[2], b.chord[1] + 12, b.chord[2], b.chord[1], b.chord[0] + 12, b.chord[2]];
      arp.forEach((m, k) => piano(m, next + k * beat / 2, k % 2 ? 0.2 : 0.27, 2.2));
      piano(b.top, next + 0.02, 0.42, bar * 0.95);
      if (round) piano(b.top - (i % 2 ? 2 : 3), next + beat * 2, 0.32, bar * 0.6);
      next += bar; i++;
    }
  };

  return {
    play() {
      schedule();
      clearInterval(timer);
      timer = setInterval(schedule, 300);
      const t = ctx.currentTime;
      out.gain.cancelScheduledValues(t);
      out.gain.setValueAtTime(out.gain.value, t);
      out.gain.linearRampToValueAtTime(VOLUME, t + 3);
      return ctx.resume();
    },
    pause() {
      const t = ctx.currentTime;
      out.gain.cancelScheduledValues(t);
      out.gain.setValueAtTime(out.gain.value, t);
      out.gain.linearRampToValueAtTime(0, t + 0.5);
      clearInterval(timer);
      return new Promise((ok) => setTimeout(() => ctx.suspend().then(() => {
        next = Math.max(next, ctx.currentTime + 0.15); ok();
      }, ok), 550));
    },
  };
}

/** Your own track, looped with a soft fade in and out. */
export function track(audio) {
  audio.loop = true;
  let fade = 0;
  const to = (v, ms, done) => {
    clearInterval(fade);
    const from = audio.volume, start = performance.now();
    fade = setInterval(() => {
      const k = Math.min(1, (performance.now() - start) / ms);
      audio.volume = from + (v - from) * k;
      if (k === 1) { clearInterval(fade); done?.(); }
    }, 50);
  };
  return {
    play() { audio.volume = audio.volume || 0; const p = audio.play(); to(Math.min(1, VOLUME * 1.2), 2500); return p; },
    pause() { return new Promise((ok) => to(0, 500, () => { audio.pause(); ok(); })); },
  };
}
