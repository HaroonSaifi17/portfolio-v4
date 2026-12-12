// A sixteen-bar song at 80 BPM. Each row starts with the bass note, then
// the four keys in a right-hand voicing. Pitches are MIDI note numbers.
const chords = [
  [34, 50, 57, 60, 65], // Bbmaj9
  [33, 52, 55, 60, 64], // Am7
  [31, 53, 58, 62, 69], // Gm9
  [36, 52, 58, 62, 69], // C13
  [33, 55, 60, 64, 69], // Am7
  [38, 54, 60, 63, 69], // D7b9
  [31, 53, 58, 62, 69],
  [36, 52, 58, 62, 67], // C9
  [34, 50, 57, 60, 65],
  [33, 52, 55, 60, 64],
  [31, 53, 58, 62, 69],
  [36, 52, 58, 62, 69],
  [33, 55, 61, 65, 69], // A7b13
  [38, 53, 60, 64, 69], // Dm9
  [31, 53, 58, 62, 69],
  [41, 57, 60, 64, 67], // Fmaj9
];

const rate = 24000;
const beat = 60 / 80;
const length = 4 * chords.length * beat * rate;
const wave = (cycles: number) => Math.sin(2 * Math.PI * cycles);

function sample(seconds: number, synth: (time: number) => number) {
  const data = new Float32Array(rate * seconds);
  for (let i = 0; i < data.length; i++) data[i] = synth(i / rate);
  return data;
}

// Mix once on first play, yielding between phrases so the page stays responsive.
// Web Audio handles the actual loop, including while the tab is in the background.
const yieldToUI = () => new Promise<void>((done) => setTimeout(done, 0));

async function render(ctx: AudioContext) {
  await yieldToUI();
  const harmony = new Float32Array(length);
  const rhythm = new Float32Array(length);
  const keys = sample(3, (t) => {
    const p = 261.626 * t + 0.009 * wave(3.8 * t);
    const tine =
      (0.28 * wave(2.005 * p) + 0.12 * wave(6.98 * p)) * Math.exp(-9 * t);
    return (wave(p) + tine) * (1 - Math.exp(-210 * t)) * Math.exp(-1.9 * t);
  });
  const bass = sample(2.8, (t) => {
    const p = 65.406 * t;
    return (
      (wave(p) + 0.44 * wave(p * 2) + 0.14 * wave(p * 3)) *
      (1 - Math.exp(-130 * t)) *
      Math.exp(-1.8 * t)
    );
  });
  const kick = sample(
    0.4,
    (t) =>
      wave(53 * t - 1.7 * Math.exp(-55 * t)) *
      (1 - Math.exp(-900 * t)) *
      Math.exp(-14 * t),
  );
  let low = 0;
  const snare = sample(0.3, (t) => {
    low += 0.6 * (Math.random() * 2 - 1 - low);
    return (low + 0.36 * wave(184 * t) * Math.exp(-20 * t)) * Math.exp(-16 * t);
  });
  const hat = sample(0.15, (t) => {
    const noise = Math.random() - 0.5;
    const high = noise - low;
    low = noise;
    return high * Math.exp(-43 * t);
  });

  function hit(
    sound: Float32Array,
    at: number,
    gain: number,
    pitch = 36,
    beats = 4,
  ) {
    const track = sound === keys ? harmony : rhythm;
    const step = 2 ** ((pitch - (sound === keys ? 60 : 36)) / 12);
    const count = Math.floor(
      Math.min(beats * beat * rate, (sound.length - 1) / step),
    );
    let index = Math.round(at * beat * rate);
    for (let i = 0; i < count; i++) {
      const pos = i * step;
      const j = Math.floor(pos);
      const value = sound[j] + (sound[j + 1] - sound[j]) * (pos - j);
      if (index === length) index = 0;
      track[index++] += value * gain * Math.min(1, (count - i) / 900);
    }
  }

  for (const [bar, [root, ...notes]] of chords.entries()) {
    if (bar % 4 === 0) {
      await yieldToUI();
      if (ctx.state === 'closed') return;
    }
    const t = bar * 4;
    const change = bar >= 14;
    const ending = bar === 14 ? chords[3] : [41, 57, 60, 63, 67];
    for (const [i, note] of notes.entries()) {
      hit(keys, t + 0.03 + i * 0.013, 0.064, note, change ? 1.94 : 2.36);
      hit(
        keys,
        t + (change ? 2 : 2.57) + i * 0.009,
        change ? 0.06 : 0.039,
        change ? ending[i + 1] : note,
        1.35,
      );
    }
    hit(bass, t, 0.15, root, 1.38);
    hit(bass, t + 1.56, 0.08, root + 7, 0.38);
    hit(bass, t + 2, 0.12, change ? ending[0] : root, 1.25);
    const next = chords[(bar + 1) % chords.length][0];
    if (bar % 4 !== 2) hit(bass, t + 3.56, 0.07, next - 1, 0.39);

    hit(kick, t, 0.26);
    hit(kick, t + (bar % 2 ? 2 : 2.55), 0.2);
    if (bar % 4 !== 3) hit(kick, t + 1.55, 0.13);
    hit(snare, t + 1.026, 0.155);
    hit(snare, t + 3.026, 0.163);
    if (bar % 4 === 3) hit(snare, t + 3.77, 0.065);
    for (let i = 0; i < 4; i++) {
      hit(hat, t + i, i % 2 ? 0.036 : 0.055);
      hit(hat, t + i + 0.555, 0.042, 33);
    }
  }

  // A short call and response, with space for the chords on the second pass.
  for (const [at, note] of [
    [1.55, 72],
    [2, 74],
    [3.55, 72],
    [4, 69],
    [7.55, 67],
    [8, 69],
    [9.55, 65],
    [10, 62],
    [17, 72],
    [18.55, 76],
    [20, 75],
    [21.55, 72],
    [22, 69],
    [24, 74],
    [33.55, 72],
    [34, 74],
    [35.55, 77],
    [36, 76],
    [39, 72],
    [39.55, 69],
    [40, 67],
    [43.55, 65],
    [44, 64],
    [51.55, 69],
    [52, 72],
    [53.55, 76],
    [54, 77],
    [57.55, 74],
    [58, 72],
    [59.55, 70],
    [60, 69],
  ]) {
    hit(keys, at + 0.018, 0.087, note, 1.45);
  }

  await yieldToUI();
  const buffer = ctx.createBuffer(2, length, rate);
  for (const channel of [0, 1]) {
    const output = buffer.getChannelData(channel);
    const delay = Math.round(beat * rate * (channel ? 0.75 : 0.5));
    for (let i = 0; i < length; i++) {
      const echo = harmony[i < delay ? i + length - delay : i - delay];
      output[i] = rhythm[i] + harmony[i] + 0.19 * echo;
    }
  }
  return buffer;
}

function setup() {
  const ctx = new AudioContext();
  const volume = ctx.createGain();
  volume.gain.value = 0;
  const meter = ctx.createAnalyser();
  meter.fftSize = 1024;
  volume.connect(meter).connect(ctx.destination);
  const ready = render(ctx).then((buffer) => {
    if (!buffer || ctx.state === 'closed') return;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(volume);
    source.start();
  });
  // A second, short mallet voice for the ten letters, tuned to F major pentatonic.
  const mallet = ctx.createBuffer(1, rate, rate);
  mallet.getChannelData(0).set(
    sample(1, (t) => {
      const p = 261.626 * t;
      const envelope = (1 - Math.exp(-600 * t)) * Math.exp(-7 * t);
      return (wave(p) + 0.22 * wave(p * 3)) * envelope;
    }),
  );
  const gain = ctx.createGain();
  gain.gain.value = 0.12;
  gain.connect(volume);
  const pitches = [0, 2, 5, 7, 9, 12, 14, 17, 19, 21];
  const times = pitches.map(() => -1);
  function note(index: number) {
    if (ctx.currentTime - times[index] < 0.1) return;
    times[index] = ctx.currentTime;
    const voice = ctx.createBufferSource();
    voice.buffer = mallet;
    voice.playbackRate.value = 2 ** (pitches[index] / 12);
    voice.connect(gain);
    voice.start();
  }
  return { ctx, volume, meter, ready, note };
}

export function createRadio() {
  let player: ReturnType<typeof setup> | undefined;
  let suspendTimer: ReturnType<typeof setTimeout> | undefined;
  const samples = new Float32Array(1024);

  function fade(target: number) {
    if (!player) return;
    const { ctx, volume } = player;
    clearTimeout(suspendTimer);
    volume.gain.setTargetAtTime(target, ctx.currentTime, 0.008);
    return ctx;
  }

  return {
    async play() {
      player ??= setup();
      await Promise.all([fade(0.82)?.resume(), player.ready]);
    },
    note(index: number) {
      player?.note(index);
    },
    pause() {
      const ctx = fade(0);
      if (ctx) suspendTimer = setTimeout(() => void ctx.suspend(), 64);
    },
    dispose() {
      const ctx = fade(0);
      player = undefined;
      if (ctx) setTimeout(() => void ctx.close(), 64);
    },
    level() {
      if (!player || player.ctx.state !== 'running') return 0;
      player.meter.getFloatTimeDomainData(samples);
      let power = 0;
      for (const value of samples) power += value * value;
      return Math.min(1, Math.sqrt(power / samples.length) * 6);
    },
  };
}
