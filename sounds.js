/*
  THE SOUNDS. Everything here is made in code: there are no recordings.
  Sound is off at every visit, until the visitor clicks "Activer le son".
*/

// Builds every sound inside one audio context. "output" is where the sound goes.
function makeSounds(audio, output) {
  // The sea and the gulls go through this filter, which closes as the visitor dives.
  const muffler = audio.createBiquadFilter();
  muffler.type = "lowpass";
  muffler.frequency.value = 9000;
  const outside = audio.createGain();
  muffler.connect(outside).connect(output);

  // depth: 0 at the port, 1 well under water.
  function setDepth(depth) {
    const now = audio.currentTime;
    muffler.frequency.setTargetAtTime(9000 * Math.pow(260 / 9000, depth), now, 0.25);
    outside.gain.setTargetAtTime(1 - 0.35 * depth, now, 0.25);
  }

  // A few seconds of soft noise that repeats without a click.
  function makeNoise(seconds) {
    const size = Math.floor(seconds * audio.sampleRate);
    const fade = Math.floor(0.5 * audio.sampleRate);
    const raw = new Float32Array(size + fade);
    let slow = 0;
    for (let i = 0; i < raw.length; i++) {
      const white = Math.random() * 2 - 1;
      slow = 0.97 * slow + 0.03 * white;
      raw[i] = slow * 3 + white * 0.12;
    }
    const buffer = audio.createBuffer(1, size, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < size; i++) {
      const mix = Math.min(i / fade, 1);
      data[i] = raw[i] * Math.sqrt(mix) + (i < fade ? raw[size + i] * Math.sqrt(1 - mix) : 0);
    }
    return buffer;
  }

  // Two layers of waves that slowly swell and fade, never quite together.
  function startWaves() {
    const noise = makeNoise(7);
    for (const [speed, tone, level, swell] of [[0.7, 650, 0.24, 0.09], [1, 2600, 0.2, 0.13]]) {
      const source = audio.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      source.playbackRate.value = speed;
      const filter = audio.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = tone;
      const volume = audio.createGain();
      volume.gain.value = level;
      const tide = audio.createOscillator();
      tide.frequency.value = swell;
      const tideSize = audio.createGain();
      tideSize.gain.value = level * 0.7;
      tide.connect(tideSize).connect(volume.gain);
      source.connect(filter).connect(volume).connect(muffler);
      source.start();
      tide.start();
    }
  }

  // Draws a curve: [[seconds, value], ...]
  function curve(param, start, points) {
    param.setValueAtTime(points[0][1], start + points[0][0]);
    for (const [time, value] of points.slice(1)) param.linearRampToValueAtTime(value, start + time);
  }

  function tone(type, start, length, pitch, loudness, target) {
    const wave = audio.createOscillator();
    wave.type = type;
    curve(wave.frequency, start, pitch);
    const volume = audio.createGain();
    curve(volume.gain, start, loudness);
    wave.connect(volume).connect(target);
    wave.start(start);
    wave.stop(start + length + 0.05);
    return wave;
  }

  // A few cries, the first one longer.
  function gulls(start = audio.currentTime) {
    const far = 0.35 + Math.random() * 0.65;
    const base = 900 + Math.random() * 250;
    const voice = audio.createBiquadFilter();
    voice.type = "bandpass";
    voice.frequency.value = 1900;
    voice.Q.value = 0.9;
    voice.connect(muffler);
    let time = start;
    const cries = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < cries; i++) {
      const long = i === 0 ? 0.55 : 0.3;
      const loud = 0.24 * far * (1 - i * 0.12);
      for (const [type, times] of [["sawtooth", 1], ["triangle", 2.01]]) {
        tone(type, time, long,
          [[0, base * times], [long * 0.25, base * 1.55 * times], [long * 0.6, base * 1.35 * times], [long, base * 0.85 * times]],
          [[0, 0], [0.04, loud], [long * 0.6, loud * 0.8], [long, 0]], voice);
      }
      time += long + 0.08 + Math.random() * 0.1;
    }
  }

  // A little bubble. Each one is slightly different.
  function bloop(start = audio.currentTime) {
    const base = 240 + Math.random() * 90;
    tone("sine", start, 0.2, [[0, base], [0.16, base * 2.3]], [[0, 0], [0.015, 0.34], [0.08, 0.2], [0.2, 0]], output);
    tone("sine", start + 0.11, 0.13, [[0, base * 1.7], [0.1, base * 3.2]], [[0, 0], [0.01, 0.13], [0.13, 0]], output);
  }

  // "Mi-aou": a voice-like buzz whose mouth opens, then closes.
  function meow(start = audio.currentTime) {
    const high = 1 + Math.random() * 0.12;
    const mouth = audio.createBiquadFilter();
    mouth.type = "bandpass";
    mouth.Q.value = 2.2;
    curve(mouth.frequency, start, [[0, 600], [0.12, 1900], [0.38, 1300], [0.8, 520]]);
    const throat = audio.createBiquadFilter();
    throat.type = "lowpass";
    curve(throat.frequency, start, [[0, 700], [0.2, 3200], [0.8, 700]]);
    mouth.connect(throat).connect(output);
    const wave = tone("sawtooth", start, 0.8,
      [[0, 430 * high], [0.18, 690 * high], [0.42, 640 * high], [0.8, 360 * high]],
      [[0, 0], [0.09, 0.5], [0.4, 0.7], [0.8, 0]], mouth);
    const shake = audio.createOscillator();
    shake.frequency.value = 6.5;
    const shakeSize = audio.createGain();
    shakeSize.gain.value = 11;
    shake.connect(shakeSize).connect(wave.frequency);
    shake.start(start);
    shake.stop(start + 0.85);
  }

  // The trawler: two low notes together.
  function horn(start = audio.currentTime) {
    const pipe = audio.createBiquadFilter();
    pipe.type = "lowpass";
    pipe.frequency.value = 620;
    pipe.connect(output);
    for (const note of [147, 185, 294.5]) {
      tone("sawtooth", start, 1.2, [[0, note * 0.96], [0.1, note], [1, note], [1.2, note * 0.97]],
        [[0, 0], [0.09, 0.17], [0.95, 0.15], [1.2, 0]], pipe);
    }
  }

  // A happy cat: soft noise that beats quickly, breathing in and out.
  function purr(start = audio.currentTime) {
    const chest = audio.createBiquadFilter();
    chest.type = "lowpass";
    chest.frequency.value = 420;
    const breath = audio.createGain();
    curve(breath.gain, start, [[0, 0], [0.3, 0.9], [1.1, 0.8], [1.3, 0.25], [1.6, 1], [2.6, 0.9], [2.8, 0.25], [3.1, 0.9], [3.9, 0.7], [4.4, 0]]);
    chest.connect(breath).connect(output);
    const beat = audio.createGain();
    beat.gain.value = 0.5;
    beat.connect(chest);
    const speed = audio.createOscillator();
    speed.type = "sawtooth";
    speed.frequency.value = 25;
    const beatSize = audio.createGain();
    beatSize.gain.value = 0.5;
    speed.connect(beatSize).connect(beat.gain);
    const noise = audio.createBufferSource();
    noise.buffer = makeNoise(2);
    noise.loop = true;
    noise.connect(beat);
    for (const source of [speed, noise]) {
      source.start(start);
      source.stop(start + 4.5);
    }
    tone("sawtooth", start, 4.4, [[0, 50], [4.4, 47]], [[0, 0], [0.3, 0.25], [4, 0.2], [4.4, 0]], beat);
  }

  // Three little notes: well done!
  function chime(start = audio.currentTime) {
    [523, 659, 784].forEach((note, i) => {
      tone("triangle", start + i * 0.11, 0.5, [[0, note], [0.5, note]], [[0, 0], [0.015, 0.3], [0.5, 0]], output);
    });
  }

  return { setDepth, startWaves, gulls, bloop, meow, horn, purr, chime };
}

/* ---------- iPhone and iPad ---------- */

/*
  By default an iPhone mutes sounds made in code when its ring/silent switch is
  on silent. Videos and music are not muted, so we ask to be treated like them.
*/
const isApplePhone = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);
let silence; // only for iPhones too old to have "audioSession"

// Half a second of nothing, as a WAV file.
function makeSilence() {
  const rate = 8000, size = rate / 2;
  const view = new DataView(new ArrayBuffer(44 + size));
  const text = (at, word) => [...word].forEach((letter, i) => view.setUint8(at + i, letter.charCodeAt(0)));
  text(0, "RIFF"); view.setUint32(4, 36 + size, true); text(8, "WAVE");
  text(12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate, true); view.setUint16(32, 1, true); view.setUint16(34, 8, true);
  text(36, "data"); view.setUint32(40, size, true);
  for (let i = 0; i < size; i++) view.setUint8(44 + i, 128);
  const player = new Audio(URL.createObjectURL(new Blob([view], { type: "audio/wav" })));
  player.loop = true;
  return player;
}

// Starts, or restarts, the sound. Phones only allow this during a tap or a click.
function wakeSound() {
  if (navigator.audioSession) navigator.audioSession.type = "playback";
  else if (isApplePhone) {
    silence = silence || makeSilence();
    silence.play().catch(() => {});
  }
  if (audio.state !== "running") audio.resume();
}

function restSound() {
  audio.suspend();
  silence?.pause();
  // Let music from another app carry on as usual.
  if (navigator.audioSession) navigator.audioSession.type = "auto";
}

/* ---------- The button and the page ---------- */

const soundButton = document.getElementById("sound");
let soundOn = false;
let audio, volume, sounds, gullTimer;

function depthNow() {
  return Math.min(window.scrollY / (window.innerHeight * 1.3), 1);
}

function nextGulls() {
  clearTimeout(gullTimer);
  gullTimer = setTimeout(() => {
    if (soundOn && !document.hidden && depthNow() < 0.9) sounds.gulls();
    nextGulls();
  }, 5000 + Math.random() * 8000);
}

function prepareSound() {
  audio = new (window.AudioContext || window.webkitAudioContext)();
  const limiter = audio.createDynamicsCompressor();
  volume = audio.createGain();
  volume.gain.value = 0;
  volume.connect(limiter).connect(audio.destination);
  sounds = makeSounds(audio, volume);
  sounds.setDepth(depthNow());
  sounds.startWaves();
}

function setSound(on) {
  soundOn = on;
  soundButton.classList.toggle("on", on);
  soundButton.querySelector("span").textContent = on ? "Couper le son" : "Activer le son";
  clearTimeout(gullTimer);
  if (on) {
    if (!audio) prepareSound();
    wakeSound();
    setTimeout(() => soundOn && depthNow() < 0.9 && sounds.gulls(), 1200);
    nextGulls();
  } else {
    // Let it fade before the audio really stops.
    setTimeout(() => !soundOn && restSound(), 500);
  }
  volume.gain.setTargetAtTime(on ? 0.8 : 0, audio.currentTime, on ? 0.4 : 0.08);
}

// Called by script.js when something is clicked or tapped.
function playSoundOf(item) {
  if (!soundOn) return;
  wakeSound();
  if (item === "cat") sounds.meow();
  else if (item === "chalutier") sounds.horn();
  else if (NAMES[item].fish) sounds.bloop();
}

// Called by personalities.js when the cat is happy.
function playPurr() {
  if (soundOn) sounds.purr();
}

// Called by the games for a good answer.
function playChime() {
  if (soundOn) sounds.chime();
}

if (window.AudioContext || window.webkitAudioContext) {
  soundButton.hidden = false;
  soundButton.addEventListener("click", () => setSound(!soundOn));
  let waiting = false;
  window.addEventListener("scroll", () => {
    if (!soundOn || waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      sounds.setDepth(depthNow());
    });
  }, { passive: true });
  // Quiet when the visitor goes to another tab or locks the phone.
  document.addEventListener("visibilitychange", () => {
    if (soundOn) document.hidden ? restSound() : wakeSound();
  });
  // After a phone call or a locked screen, the next touch brings the sound back.
  for (const kind of ["touchend", "click", "keydown"]) {
    document.addEventListener(kind, () => soundOn && audio.state !== "running" && wakeSound(), { capture: true, passive: true });
  }
}
