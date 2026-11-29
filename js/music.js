/* =========================================================
   Muzik latar ceria + kesan bunyi — dijana terus dengan
   WebAudio (tiada fail audio, tiada isu hak cipta).
   ========================================================= */
const Sound = (() => {
  let ctx, musicBus, sfxBus, noiseBuf, timer = null;
  let musicOn = true, sfxOn = true, ducked = false;
  let step = 0, nextT = 0, loop = 0;
  const TEMPO = 112, E = 60 / TEMPO / 2; // satu not 1/8

  // Melodi 8 bar (pentatonik C) — MIDI, 0 = rehat
  const MEL = [
    76,0,79,0,81,79,76,0,   74,0,74,76,79,0,76,0,
    72,0,76,0,81,0,79,76,   81,0,79,0,72,0,74,0,
    76,79,0,76,84,0,81,0,   79,0,76,74,0,0,74,76,
    72,0,69,72,74,0,76,0,   72,0,0,0,67,0,71,0
  ];
  const CHORDS = [[48,52,55],[43,47,50],[45,48,52],[41,45,48],[48,52,55],[43,47,50],[41,45,48],[48,52,55]];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    const master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.5; sfxBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }

  function tone(freq, t, dur, type, vol, bus, slideTo) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function hat(t, vol) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    s.connect(f); f.connect(g); g.connect(musicBus);
    s.start(t); s.stop(t + 0.06);
  }

  function playStep(s, t) {
    const bar = s >> 3, e = s & 7, ch = CHORDS[bar];
    const m = MEL[s];
    if (m) {
      const up = loop % 2 === 1 ? 12 : 0;
      tone(hz(m + up), t, E * 1.7, 'triangle', 0.16, musicBus);
      if (loop % 4 === 3) tone(hz(m + 12), t, E * 1.2, 'sine', 0.05, musicBus); // kilauan
    }
    if (e === 0 || e === 4) tone(hz(ch[0]), t, E * 1.8, 'sine', 0.28, musicBus);          // bass
    if (e === 2 || e === 6) tone(hz(ch[0] + 7), t, E * 0.9, 'sine', 0.12, musicBus);
    if (e === 0) ch.forEach(n => tone(hz(n + 12), t, E * 7.5, 'sine', 0.035, musicBus));  // pad
    if (e % 2 === 1) hat(t, 0.05);
    if (e === 4) hat(t, 0.09);
  }

  function scheduler() {
    while (nextT < ctx.currentTime + 0.25) {
      playStep(step, nextT);
      nextT += E;
      step = (step + 1) % MEL.length;
      if (step === 0) loop++;
    }
  }

  function fadeMusic(to, sec = 0.6) {
    if (!ctx) return;
    const g = musicBus.gain, now = ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(to, now + sec);
  }
  const musicLevel = () => (ducked ? 0.12 : 0.45);

  return {
    /* cuba mainkan muzik serta-merta semasa game dibuka */
    autoStart() {
      if (!init()) return;
      if (musicOn) this.startMusic();
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    },
    get running() { return !!ctx && ctx.state === 'running'; },
    /* jeda bila app ditutup / ke latar, sambung bila kembali */
    pause() { if (ctx && ctx.state === 'running') ctx.suspend(); },
    resume() { if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); },
    unlock() {
      if (!init()) return;
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      if (musicOn) this.startMusic();
    },
    startMusic() {
      if (!ctx || timer) { if (ctx && musicOn) fadeMusic(musicLevel()); return; }
      nextT = ctx.currentTime + 0.1;
      timer = setInterval(scheduler, 40);
      fadeMusic(musicLevel(), 1.2);
    },
    stopMusic() {
      if (!ctx || !timer) return;
      fadeMusic(0, 0.4);
      const id = timer; timer = null;
      setTimeout(() => clearInterval(id), 450);
    },
    setMusic(on) { musicOn = on; if (!ctx) return; on ? this.startMusic() : this.stopMusic(); },
    setSfx(on) { sfxOn = on; },
    get musicOn() { return musicOn; },
    get sfxOn() { return sfxOn; },
    duck(on) { ducked = on; if (timer) fadeMusic(musicLevel(), 0.25); },

    sfx(name) {
      if (!sfxOn || !ctx) return;
      const t = ctx.currentTime + 0.01;
      const T = (f, d, ty = 'triangle', v = 0.3, at = 0, sl) => tone(f, t + at, d, ty, v, sfxBus, sl);
      switch (name) {
        case 'tap':   T(880, 0.07, 'sine', 0.2); break;
        case 'pop':   T(500, 0.12, 'sine', 0.25, 0, 900); break;
        case 'good':  T(hz(72), 0.15); T(hz(76), 0.15, 'triangle', 0.3, 0.09); T(hz(79), 0.15, 'triangle', 0.3, 0.18); T(hz(84), 0.35, 'triangle', 0.3, 0.27); break;
        case 'combo': T(hz(84), 0.1, 'square', 0.12); T(hz(88), 0.1, 'square', 0.12, 0.07); T(hz(91), 0.25, 'square', 0.12, 0.14); break;
        case 'bad':   T(330, 0.22, 'sawtooth', 0.12, 0, 220); T(220, 0.3, 'sawtooth', 0.1, 0.18, 150); break;
        case 'tick':  T(1200, 0.04, 'square', 0.06); break;
        case 'win':   [72,76,79,84,79,84,88].forEach((m, i) => T(hz(m), i === 6 ? 0.6 : 0.16, 'triangle', 0.28, i * 0.12)); break;
        case 'lose':  [67,64,60].forEach((m, i) => T(hz(m), 0.3, 'triangle', 0.25, i * 0.22)); break;
        case 'star':  T(hz(88), 0.25, 'sine', 0.25, 0, hz(100)); break;
      }
    }
  };
})();
