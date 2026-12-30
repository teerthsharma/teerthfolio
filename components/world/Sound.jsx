"use client";

// Synthesized sound, WebAudio only, no audio files. Mounted inside the
// Canvas by Scene.jsx.
//
// Everything is lazy: the AudioContext and the whole node graph are built on
// the first pointerdown/keydown/touchend, never before. From then on the
// engine reads live.seal / live.props / getUi() once a frame and schedules
// short-lived one-shot nodes for events; nothing is allocated in useFrame
// itself. See window.__sound for a headless probe hook.

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AWAKENING } from "../../lib/world/loop";
import { cardFor } from "../../lib/world/cutscene/cards/index.js";
import { FILMS } from "../../lib/film/films.js";
import { sceneT } from "../../lib/world/cutscene/clock";
import { createVillains } from "../../lib/world/cutscene/cues";
import { JUMP_IN, SKIP_WINDOW, ZOOM_IN, ZOOM_OUT } from "../../lib/world/moments";
import { districtAt, LETTER, PLACES } from "../../lib/world/places";
import { BELOW_PLACES } from "../../lib/world/below";
import { getUi, live, useUi } from "../../lib/world/store";
import { engineActive } from "../../lib/anime/live.js";

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

// Major pentatonic, one note per building, in PLACES order.
const NOTES = [392.0, 440.0, 523.25, 587.33, 659.26, 783.99, 880.0, 1046.5];
const NOTE = Object.fromEntries([...PLACES, ...BELOW_PLACES, LETTER].map((p, i) => [p.id, NOTES[i % NOTES.length]]));
const C6 = 1046.5;

const MAX_ONE_SHOTS = 10;
// a bystander's two notes (lib/world/banter.js): the first speaker, the second, the pup
const VOICES = { a: [783.99, 659.26], b: [523.25, 587.33], pup: [880, 1046.5] };

function makeNoiseBuffer(ctx) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

// Everything below lives in one closure so no audio node is ever reachable
// from outside it. `frame()`/`unlock()`/`setSoundOn()`/`onVisibility()` are
// the only doors in.
function createEngine() {
  let ctx = null;
  let noiseBuf = null;
  let unlocked = false;
  let gestured = false; // set only by unlock(), which runs from a gesture listener
  let wantSound = true;
  let oneShots = 0;
  let lastParamT = -1;
  let duckUntil = 0; // tonal cues (pluck/chime/discovery) ducking the swish
  let suspendTimer;
  const villains = createVillains(); // the Sukuna and Aizen cutscene cues (lib/world/cutscene/cues.js)
  const bornAt = performance.now(); // for the JUMP_IN skip check below

  // graph nodes that later voices or the per-frame update need to reach
  let master, sparkleIn, swishFilter, swishGain, seaBaseGain, windGain, geigerGain, padGain, rumbleGain;
  let nextClickAt = 0; // Geiger: next Poisson-timed click, in ctx time
  let calmArmed = true; // meditation chime: re-arms once calm drops below 0.3
  let nextCalmStrikeAt = 0; // meditation chime: next 7s strike while calm stays high

  const counts = {
    thump: 0, pluck: 0, chime: 0, discovery: 0, squeak: 0, gulp: 0, knock: 0,
    stroke: 0, whoosh: 0, jumpin: 0, zoom: 0, tick: 0, calm: 0, banter: 0, plank: 0,
  };
  const openedOnce = new Set();
  const propHit = new WeakMap();
  const propKnockT = new WeakMap();
  let prevImpact = 0;
  let prevNear = null;
  let prevOpen = null;
  let prevSqueak = 0;
  let prevGulp = 0;
  let prevLoops = 0;
  let prevBoom = 0;
  let prevFizz = 0;
  let prevCheer = 0;
  let prevRing = 0;
  let prevMiss = 0;
  let prevHail = 0;
  let prevStroke = 0;
  let prevWhoosh = false;
  let prevStarted = false;
  let prevBanter = 0;
  let prevPlank = 0;
  let prevSplash = 0;
  const prevMaze = { eat: 0, caught: 0, flame: 0, bonk: 0, win: 0 };
  let jumpPending = false; // set on the started edge, resolved once the ctx is audible
  let jumpEdgeMs = 0; // performance.now() of that edge, anchors the whoosh's t0

  // ---------- primitives ----------
  function noiseSrc(rate = 1, when = ctx.currentTime) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    if (rate !== 1) src.playbackRate.value = rate;
    src.start(when, Math.random() * 1.8); // different offsets so loops don't correlate
    return src;
  }

  function biquad(type, freq, Q) {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    if (Q != null) f.Q.value = Q;
    return f;
  }

  function sendToSparkle(node, amount) {
    const send = ctx.createGain();
    send.gain.value = amount;
    node.connect(send);
    send.connect(sparkleIn);
    return send;
  }

  // One-shot bookkeeping: a voice reserves a slot for roughly its own
  // duration and is simply skipped once 10 are in flight.
  function beginVoice(duration) {
    if (oneShots >= MAX_ONE_SHOTS) return false;
    oneShots++;
    setTimeout(() => {
      oneShots = Math.max(0, oneShots - 1);
    }, duration * 1000 + 60);
    return true;
  }

  function disconnectOnEnded(source, extra = []) {
    source.addEventListener(
      "ended",
      () => {
        try {
          source.disconnect();
        } catch {
          /* already disconnected */
        }
        for (const n of extra) {
          try {
            n.disconnect();
          } catch {
            /* already disconnected */
          }
        }
      },
      { once: true },
    );
  }

  function toneBurst(t0, type, freq, duration, peak) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = 0; // backstop: a GainNode defaults to 1 until its first automation event
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + Math.min(0.008, duration / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
    disconnectOnEnded(osc, [g]);
  }

  function noiseBurst(t0, filterType, freq, Q, duration, peak) {
    const src = noiseSrc(1, t0); // don't start rendering until t0: a future t0 (see playThump) would
    const filt = biquad(filterType, freq, Q); // otherwise play at unity gain until the envelope catches up
    const g = ctx.createGain();
    g.gain.value = 0; // backstop: a GainNode defaults to 1 until its first automation event
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + Math.min(0.006, duration / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filt);
    filt.connect(g);
    g.connect(master);
    src.stop(t0 + duration + 0.03);
    disconnectOnEnded(src, [filt, g]);
  }

  // ---------- graph ----------
  function buildGraph() {
    master = ctx.createGain();
    master.gain.value = 0.32;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -20;
    compressor.knee.value = 12;
    compressor.ratio.value = 3.5;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.2;
    master.connect(compressor);
    compressor.connect(ctx.destination);

    // sparkle: a short slapback delay with a dark feedback loop
    sparkleIn = ctx.createGain();
    sparkleIn.gain.value = 1;
    const delay = ctx.createDelay();
    delay.delayTime.value = 0.19;
    const fbFilter = biquad("lowpass", 3500);
    const fbGain = ctx.createGain();
    fbGain.gain.value = 0.28;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    sparkleIn.connect(delay);
    delay.connect(fbFilter);
    fbFilter.connect(fbGain);
    fbGain.connect(delay);
    delay.connect(wet);
    wet.connect(master);

    // swish: the belly on snow
    const swishSrc = noiseSrc();
    swishFilter = biquad("bandpass", 500, 0.9);
    const swishLow = biquad("lowpass", 2400);
    swishGain = ctx.createGain();
    swishGain.gain.value = 0;
    swishSrc.connect(swishFilter);
    swishFilter.connect(swishLow);
    swishLow.connect(swishGain);
    swishGain.connect(master);

    // wind
    const windSrc = noiseSrc(0.5);
    const windFilter = biquad("lowpass", 380);
    windGain = ctx.createGain();
    windGain.gain.value = 0.035;
    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    const windLfo = ctx.createOscillator();
    windLfo.type = "sine";
    windLfo.frequency.value = 0.07;
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.value = 0.015;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windGain.gain);
    windLfo.start();

    // sea: swells louder near the shore
    const seaSrc = noiseSrc();
    const seaFilter = biquad("bandpass", 260, 0.6);
    seaBaseGain = ctx.createGain();
    seaBaseGain.gain.value = 0.02;
    const seaSwell = ctx.createGain();
    seaSwell.gain.value = 1;
    seaSrc.connect(seaFilter);
    seaFilter.connect(seaBaseGain);
    seaBaseGain.connect(seaSwell);
    seaSwell.connect(master);
    const seaLfo = ctx.createOscillator();
    seaLfo.type = "sine";
    seaLfo.frequency.value = 0.11;
    const seaLfoGain = ctx.createGain();
    seaLfoGain.gain.value = 0.5;
    seaLfo.connect(seaLfoGain);
    seaLfoGain.connect(seaSwell.gain);
    seaLfo.start();

    // hell's rumble: up before a vent or an event goes off (live.rumble, below/Hell.jsx)
    const rumbleSrc = noiseSrc(0.25);
    const rumbleFilter = biquad("lowpass", 110);
    rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0;
    rumbleSrc.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(master);

    // Geiger crackle: every place is radioactive, so this is always running
    // at a faint floor rate; frame() spikes its rate and fires the clicks.
    const geigerSrc = noiseSrc();
    const geigerHi = biquad("highpass", 2500);
    const geigerLo = biquad("lowpass", 5500); // keeps it soft, not harsh
    geigerGain = ctx.createGain();
    geigerGain.gain.value = 0;
    geigerSrc.connect(geigerHi);
    geigerHi.connect(geigerLo);
    geigerLo.connect(geigerGain);
    geigerGain.connect(master);

    // meditation pad: a warm triad under the chime while the seal sits still
    const pad1 = ctx.createOscillator();
    pad1.type = "sine";
    pad1.frequency.value = 130.81;
    const pad2 = ctx.createOscillator();
    pad2.type = "triangle";
    pad2.frequency.value = 196.0;
    pad2.detune.value = 4;
    const pad3 = ctx.createOscillator();
    pad3.type = "sine";
    pad3.frequency.value = 261.63;
    const padFilter = biquad("lowpass", 900, 0.5);
    padGain = ctx.createGain();
    padGain.gain.value = 0;
    pad1.connect(padFilter);
    pad2.connect(padFilter);
    pad3.connect(padFilter);
    padFilter.connect(padGain);
    padGain.connect(master);
    sendToSparkle(padGain, 0.4);
    pad1.start();
    pad2.start();
    pad3.start();
  }

  // ---------- voices ----------
  function playThump(m, t0 = ctx.currentTime) {
    if (!beginVoice(0.3)) return;
    counts.thump++;

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(110, t0);
    osc.frequency.exponentialRampToValueAtTime(42, t0 + 0.16);
    const g = ctx.createGain();
    g.gain.value = 0; // backstop: a GainNode defaults to 1 until its first automation event
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.45 * m, t0 + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + 0.3);
    disconnectOnEnded(osc, [g]);

    noiseBurst(t0, "lowpass", 700, null, 0.1, 0.25 * m); // the snow crunch
  }

  function pluckTone(note, delaySec = 0) {
    if (!beginVoice(0.42 + delaySec)) return;
    counts.pluck++;
    const t0 = ctx.currentTime + delaySec;
    duckUntil = Math.max(duckUntil, t0 + 0.35);

    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(note * 1.5, t0);
    osc.frequency.exponentialRampToValueAtTime(note, t0 + 0.025);
    const lp = biquad("lowpass", 3000);
    const g = ctx.createGain();
    g.gain.value = 0; // backstop: a GainNode defaults to 1 until its first automation event
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.16, t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.4);
    osc.connect(lp);
    lp.connect(g);
    g.connect(master);
    const send = sendToSparkle(g, 0.3);
    osc.start(t0);
    osc.stop(t0 + 0.42);
    disconnectOnEnded(osc, [g, lp, send]);

    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.value = note * 2;
    const g2 = ctx.createGain();
    g2.gain.value = 0; // backstop: a GainNode defaults to 1 until its first automation event
    g2.gain.setValueAtTime(0.0001, t0);
    g2.gain.linearRampToValueAtTime(0.16 / 3, t0 + 0.004);
    g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.4);
    osc2.connect(g2);
    g2.connect(master);
    const send2 = sendToSparkle(g2, 0.3);
    osc2.start(t0);
    osc2.stop(t0 + 0.42);
    disconnectOnEnded(osc2, [g2, send2]);
  }

  function playPluck(placeId) {
    const note = NOTE[placeId];
    if (note) pluckTone(note);
  }

  function playPartial(freq, peak, decay, delaySec) {
    const t0 = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = 0; // backstop: a GainNode defaults to 1 until its first automation event
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
    osc.connect(g);
    g.connect(master);
    const send = sendToSparkle(g, 0.5);
    osc.start(t0);
    osc.stop(t0 + decay + 0.05);
    disconnectOnEnded(osc, [g, send]);
  }

  // decay is the fundamental's ring time in seconds; the two overtones decay
  // proportionally faster, same ratio as the original fixed 1.4/0.7/0.35.
  function bell(f, delaySec, peak, decay = 1.4) {
    playPartial(f, peak, decay, delaySec);
    playPartial(f * 2.76, peak * 0.3, decay * 0.5, delaySec);
    playPartial(f * 5.4, peak * 0.1, decay * 0.25, delaySec);
  }

  function playChime(placeId, delaySec = 0) {
    const f = NOTE[placeId];
    if (!f || !beginVoice(1.6 + delaySec)) return;
    counts.chime++;
    duckUntil = ctx.currentTime + delaySec + 0.35;
    bell(f, delaySec, 0.18);
    bell(f * 1.5, delaySec + 0.11, 0.18);
  }

  // The loop's hidden cue: a clean loop rings a bell that climbs a step each
  // time in a row (1, 2, 3), the third ringing the whole triad; a messy loop is silent.
  function playLoopChime(step) {
    if (!beginVoice(1.8)) return;
    counts.chime++;
    duckUntil = ctx.currentTime + 0.35;
    const f = 392 * [1, 1.26, 1.5][step - 1];
    bell(f, 0, 0.16);
    if (step === 3) {
      bell(f * 1.26, 0.09, 0.14);
      bell(f * 1.5, 0.18, 0.14);
    }
  }

  function playDiscovery(placeId, delaySec = 0) {
    const f = NOTE[placeId];
    if (!f || !beginVoice(1.7 + delaySec)) return;
    counts.discovery++;
    duckUntil = ctx.currentTime + delaySec + 0.35;
    bell(f, delaySec, 0.14);
    bell(f * 1.26, delaySec + 0.075, 0.14);
    bell(f * 1.5, delaySec + 0.15, 0.14);
    bell(f * 2, delaySec + 0.225, 0.14);
  }

  function fireSqueakChirp(delaySec, b) {
    const t0 = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(b, t0);
    osc.frequency.linearRampToValueAtTime(b * 1.6, t0 + 0.05);
    osc.frequency.linearRampToValueAtTime(b * 1.15, t0 + 0.14);
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 32;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.04 * b;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    const g = ctx.createGain();
    g.gain.value = 0; // backstop: a GainNode defaults to 1 until its first automation event
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.09, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + 0.19);
    lfo.start(t0);
    lfo.stop(t0 + 0.19);
    disconnectOnEnded(osc, [g]);
    disconnectOnEnded(lfo, [lfoGain]);
    return b;
  }

  function playSqueak() {
    if (!beginVoice(0.35)) return;
    counts.squeak++;
    const b = fireSqueakChirp(0, 1250 * (0.85 + Math.random() * 0.3));
    if (Math.random() < 0.35) fireSqueakChirp(0.12, b * 1.1);
  }

  function sweepTone(t0, f0, f1, duration, peak) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(f0, t0);
    osc.frequency.linearRampToValueAtTime(f1, t0 + duration);
    const g = ctx.createGain();
    g.gain.value = 0; // backstop: a GainNode defaults to 1 until its first automation event
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + Math.min(0.01, duration / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
    disconnectOnEnded(osc, [g]);
  }

  function playGulp() {
    if (!beginVoice(0.65)) return;
    counts.gulp++;
    const t0 = ctx.currentTime;
    sweepTone(t0, 320, 130, 0.11, 0.18);
    sweepTone(t0 + 0.1, 240, 110, 0.09, 0.14);
    pluckTone(C6, 0.22); // the reward
  }

  const KNOCKS = {
    snowball: (h) => noiseBurst(ctx.currentTime, "lowpass", 600, null, 0.07, 0.2 * h), // pmf
    crate: (h) => {
      const t0 = ctx.currentTime;
      toneBurst(t0, "triangle", 190, 0.09, 0.22 * h);
      toneBurst(t0, "triangle", 470, 0.05, 0.22 * h);
      noiseBurst(t0, "lowpass", 1500, null, 0.03, 0.22 * h);
    },
    beachball: (h) => {
      const t0 = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(180, t0);
      osc.frequency.linearRampToValueAtTime(300, t0 + 0.22);
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 9;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 12;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      const g = ctx.createGain();
      g.gain.value = 0; // backstop: a GainNode defaults to 1 until its first automation event
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.2 * h, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
      osc.connect(g);
      g.connect(master);
      osc.start(t0);
      osc.stop(t0 + 0.24);
      lfo.start(t0);
      lfo.stop(t0 + 0.24);
      disconnectOnEnded(osc, [g]);
      disconnectOnEnded(lfo, [lfoGain]);
    }, // boing
    ring: (h) => {
      const t0 = ctx.currentTime;
      toneBurst(t0, "sine", 150, 0.12, 0.16 * h);
      noiseBurst(t0, "lowpass", 1200, null, 0.04, 0.05 * h); // the rubber bop
    },
    tnt: (h) => KNOCKS.crate(h),
    cube: (h) => toneBurst(ctx.currentTime, "triangle", 330, 0.05, 0.18 * h), // a wooden tock
    pin: (h) => toneBurst(ctx.currentTime, "triangle", 760, 0.06, 0.16 * h), // a clack
    bowlball: (h) => KNOCKS.snowball(h),
    cone: (h) => toneBurst(ctx.currentTime, "sine", 240, 0.07, 0.16 * h), // a hollow bonk
    fish: (h) => noiseBurst(ctx.currentTime, "bandpass", 900, 1.5, 0.06, 0.14 * h), // splat
  };

  // TNT: a fizz while the fuse burns, a soft cartoon boom, and a strike's chimes.
  function playFizz() {
    if (!beginVoice(0.6)) return;
    counts.knock++;
    const t0 = ctx.currentTime;
    for (let i = 0; i < 6; i++) noiseBurst(t0 + i * 0.18, "bandpass", 4200 + i * 300, 1.2, 0.2, 0.05);
  }

  function playBoom(near) {
    if (!beginVoice(0.7)) return;
    counts.thump++;
    const t0 = ctx.currentTime;
    const m = 0.4 + 0.6 * near;
    noiseBurst(t0, "lowpass", 380, null, 0.5, 0.55 * m);
    toneBurst(t0, "sine", 62, 0.4, 0.5 * m);
    toneBurst(t0 + 0.03, "triangle", 130, 0.2, 0.22 * m);
  }

  function playVoice(who) {
    if (!beginVoice(0.25)) return;
    counts.banter++;
    const t0 = ctx.currentTime, [first, second] = VOICES[who];
    toneBurst(t0, "triangle", first, 0.09, 0.07);
    toneBurst(t0 + 0.1, "triangle", second, 0.13, 0.06);
  }

  // a bridge plank under the pup: a marimba tap on the pentatonic, low at one end and high at the other
  function playPlank(note) {
    if (!beginVoice(0.25)) return;
    counts.plank++;
    const t0 = ctx.currentTime;
    toneBurst(t0, "sine", NOTES[note], 0.22, 0.07);
    toneBurst(t0, "triangle", NOTES[note] / 2, 0.08, 0.05);
  }

  function playCheer() {
    pluckTone(C6);
    pluckTone(C6 * 1.25, 0.12);
    pluckTone(C6 * 1.5, 0.24);
  }

  function playKnock(kind, h) {
    const fn = KNOCKS[kind];
    if (!fn || !beginVoice(0.25)) return;
    counts.knock++;
    fn(h);
  }

  function playStroke(speed) {
    if (!beginVoice(0.08)) return;
    counts.stroke++;
    noiseBurst(ctx.currentTime, "bandpass", 1800, 0.7, 0.05, 0.035 * clamp(speed / 8.5, 0, 1));
  }

  function playWhoosh() {
    if (!beginVoice(0.5)) return;
    counts.whoosh++;
    const t0 = ctx.currentTime;
    const src = noiseSrc();
    const filt = biquad("bandpass", 500, 1.2);
    filt.frequency.setValueAtTime(500, t0);
    filt.frequency.linearRampToValueAtTime(2600, t0 + 0.35);
    const g = ctx.createGain();
    g.gain.value = 0; // backstop: a GainNode defaults to 1 until its first automation event
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.1, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.45);
    src.connect(filt);
    filt.connect(g);
    g.connect(master);
    src.stop(t0 + 0.48);
    disconnectOnEnded(src, [filt, g]);
  }

  // The big rising whoosh + landing thump for JUMP_IN, timed off the shared
  // clock in lib/world/moments.js so it lands on the same beat as the
  // camera swoop and the seal's hop: swells to a peak at hopAt, the thump
  // (a softer version of the collision thump) fires at landAt. t0 is the
  // audio-clock time of the button press (see the jumpPending anchor in
  // frame()), not necessarily ctx.currentTime — it can already be in the
  // past by the time this schedules, which is a valid AudioParam time.
  function playJumpInWhoosh(t0) {
    // t0 is the press time on the audio clock and can already be in the past
    // (the context's own clock starts moving 330-370ms after construction on
    // this machine) — peakAt/endAt stay anchored to that true t0 so the peak
    // and the thump land on the camera's beat, but every AudioParam event is
    // scheduled no earlier than `start` (now), since a param can't rewind.
    const peakAt = t0 + JUMP_IN.hopAt;
    const endAt = t0 + JUMP_IN.landAt;

    // Too late to be worth a rising whoosh (context unlocked well after the
    // press), but the landing thump still belongs on the beat if any of it
    // is still ahead.
    if (peakAt >= ctx.currentTime + 0.15) {
      const start = Math.max(t0, ctx.currentTime);
      duckUntil = Math.max(duckUntil, endAt);

      const src = noiseSrc(1, start);
      const filt = biquad("bandpass", 180, 1.0);
      filt.frequency.setValueAtTime(180, start);
      filt.frequency.exponentialRampToValueAtTime(2800, peakAt);
      filt.frequency.exponentialRampToValueAtTime(1400, endAt);
      const g = ctx.createGain();
      g.gain.value = 0; // backstop: a GainNode defaults to 1 until its first automation event
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.06, Math.min(start + 0.08, peakAt - 0.05)); // audible right away
      g.gain.exponentialRampToValueAtTime(0.45, peakAt);
      g.gain.exponentialRampToValueAtTime(0.0001, endAt);
      src.connect(filt);
      filt.connect(g);
      g.connect(master);
      src.stop(endAt + 0.05);
      disconnectOnEnded(src, [filt, g]);

      const osc = ctx.createOscillator(); // sub-riser for weight
      osc.type = "triangle";
      osc.frequency.setValueAtTime(90, start);
      osc.frequency.exponentialRampToValueAtTime(260, peakAt);
      const og = ctx.createGain();
      og.gain.value = 0; // backstop: a GainNode defaults to 1 until its first automation event
      og.gain.setValueAtTime(0.0001, start);
      og.gain.exponentialRampToValueAtTime(0.16, peakAt);
      og.gain.exponentialRampToValueAtTime(0.0001, endAt);
      osc.connect(og);
      og.connect(master);
      osc.start(start);
      osc.stop(endAt + 0.05);
      disconnectOnEnded(osc, [og]);
    }

    if (endAt > ctx.currentTime) playThump(0.55, endAt); // softer than a collision, on the same clock
  }

  function playJumpIn(t0) {
    if (!beginVoice(JUMP_IN.duration)) return;
    counts.jumpin++;
    playJumpInWhoosh(t0);
  }

  // ZOOM_IN/ZOOM_OUT: a soft whoosh when a panel opens, and the same sound
  // played with a reversed sweep and envelope when it closes.
  function playZoomWhoosh(dir, duration) {
    if (!beginVoice(duration)) return;
    counts.zoom++;
    const t0 = ctx.currentTime;
    const src = noiseSrc();
    const filt = biquad("bandpass", dir > 0 ? 400 : 2200, 0.6);
    if (dir > 0) {
      filt.frequency.setValueAtTime(400, t0);
      filt.frequency.exponentialRampToValueAtTime(2200, t0 + duration);
    } else {
      filt.frequency.setValueAtTime(2200, t0);
      filt.frequency.exponentialRampToValueAtTime(400, t0 + duration);
    }
    const g = ctx.createGain();
    g.gain.value = 0; // backstop: a GainNode defaults to 1 until its first automation event
    const peakAt = t0 + duration * (dir > 0 ? 0.35 : 0.75); // reversed: slow build, fast cutoff
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(dir > 0 ? 0.2 : 0.16, peakAt); // well under JUMP_IN's peak
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filt);
    filt.connect(g);
    g.connect(master);
    src.stop(t0 + duration + 0.05);
    disconnectOnEnded(src, [filt, g]);
  }

  // A crisp tick for HUD buttons, fired from a capture-phase click listener
  // in the component below (Sound.jsx owns no HUD markup to hang this off).
  function playTick(t0 = ctx?.currentTime) {
    if (!ctx || ctx.state !== "running") return;
    if (!beginVoice(0.06)) return;
    counts.tick++;
    const osc = ctx.createOscillator();
    osc.type = "square";
    osc.frequency.setValueAtTime(1800, t0);
    const g = ctx.createGain();
    g.gain.value = 0; // backstop: a GainNode defaults to 1 until its first automation event
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.05, t0 + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.045);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + 0.05);
    disconnectOnEnded(osc, [g]);
  }

  // The meditation chime: a bright bell pair the moment calm crosses 0.6
  // going up (re-armed only once calm drops below 0.3, so it doesn't
  // re-fire on every small dip), then a single soft strike every 7s for as
  // long as calm stays at or above 0.6.
  function updateCalm(now, calm) {
    if (calm >= 0.6 && calmArmed) {
      calmArmed = false;
      if (beginVoice(3.6)) {
        counts.calm++;
        bell(523.25, 0, 0.12, 3.5);
        bell(783.99, 0.35, 0.08, 3.5);
      }
      nextCalmStrikeAt = now + 7;
    } else if (calm < 0.3) {
      calmArmed = true;
    }
    if (calm >= 0.6 && now >= nextCalmStrikeAt) {
      if (beginVoice(3.6)) {
        counts.calm++;
        bell(392.0, 0, 0.06, 3.5);
      }
      nextCalmStrikeAt = now + 7;
    }
  }

  // ---------- per-frame ----------
  function frame(clockT = 0) {
    const audible = Boolean(ctx) && ctx.state === "running";
    const arr = live.arrival;
    const film = live.film; // a film carries its own cues, on its own clock; an engine cut carries none
    const vid = film ? film.id : engineActive(arr.id, getUi().engineFail) ? null : arr.id;
    villains.step(vid, film ? film.t : vid ? sceneT(vid, clockT - arr.start) : 0, audible, film ? (id) => FILMS[id] : cardFor);
    const now = ctx ? ctx.currentTime : 0;
    const ui = getUi();
    const seal = live.seal;
    const throttle = seal.throttle ?? 0;
    const skid = seal.skid ?? 0;
    // the seal also sits still through a cutscene: its warm chord and chimes are the island's, not the scene's
    const scene = Boolean(film || (ui.cutscene && ui.cutscene !== AWAKENING.id));
    const calm = scene ? 0 : seal.calm ?? 0; // 0..1, meditation depth; written by the seal track once it lands

    if (audible && now - lastParamT >= 0.05) {
      lastParamT = now;
      const glide = throttle === 0 ? 0.85 : 1;
      const duck = now < duckUntil ? 0.5 : 1;
      // the world quiets while the seal meditates, and all but stops for a cutscene
      const hush = (1 - 0.5 * calm) * (scene || live.arrival.id === AWAKENING.id ? 0.15 : 1);
      swishFilter.frequency.setTargetAtTime((500 + 90 * seal.speed + 900 * skid) * glide, now, 0.06);
      swishGain.gain.setTargetAtTime((0.14 * smoothstep(0.4, 9, seal.speed) + 0.12 * skid) * duck * hush, now, 0.06);
      windGain.gain.setTargetAtTime(0.035 * hush, now, 0.06);
      rumbleGain.gain.setTargetAtTime(0.9 * (live.rumble || 0) * hush, now, 0.12);

      const dist = ui.below ? 0 : Math.hypot(seal.x, seal.z);
      seaBaseGain.gain.setTargetAtTime((0.02 + 0.06 * smoothstep(26, 38, dist)) * hush, now, 0.06);

      padGain.gain.setTargetAtTime(0.07 * smoothstep(0.3, 1, calm), now, 0.8);
    }

    // Geiger crackle: every place is radioactive, hence the floor rate away
    // from a district; a hot spot (a district's own centre) climbs steeply.
    // Poisson-timed clicks, capped so a big gap (e.g. a suspended tab) can't
    // burst more than 3 in one frame.
    if (audible) {
      const d = districtAt(seal.x, seal.z);
      const heat = d ? 1 - Math.hypot(seal.x - d.x, seal.z - d.z) / d.radius : 0;
      const rate = scene ? 0 : (d ? 0.8 + 11 * heat * heat : 0.25) * (1 - smoothstep(0.15, 0.6, calm));
      // rate hits exactly 0 at full calm (smoothstep saturates): guard the
      // divide so a due-but-silenced click can't wedge nextClickAt at
      // +Infinity and stop the crackle for good once calm drops again.
      if (rate <= 0) nextClickAt = now; // silence owes no clicks when it ends
      let geigerClicks = 0;
      while (rate > 0 && now >= nextClickAt && geigerClicks < 3) {
        const t = nextClickAt;
        geigerGain.gain.setValueAtTime(0.04 * (0.6 + 0.4 * Math.random()), t);
        geigerGain.gain.setTargetAtTime(0, t + 0.0008, 0.0012);
        nextClickAt += -Math.log(1 - Math.random()) / rate;
        geigerClicks++;
      }

      updateCalm(now, calm);
    }

    const impact = seal.impact ?? 0;
    if (audible && impact - prevImpact >= 0.12) playThump(impact);
    prevImpact = impact;

    // JUMP_IN plays only when started turns true from a real button press,
    // never from ?play/?spawn= snapping straight to the follow camera
    // within SKIP_WINDOW of this engine's own construction (moments.js).
    // The edge is recorded unconditionally (not gated on `audible`) so a
    // press that lands before the context is running still gets its whoosh
    // once frame() catches up, instead of the edge being lost for good.
    if (ui.started && !prevStarted) {
      const elapsed = (performance.now() - bornAt) / 1000;
      if (elapsed > SKIP_WINDOW) {
        jumpEdgeMs = performance.now();
        jumpPending = true;
      }
    }
    prevStarted = ui.started;

    // Resolve a pending JUMP_IN once the context is actually rendering
    // audio: ctx.state flips to "running" up to ~300ms before currentTime
    // moves, so anchor the whoosh's t0 to the real press time via the
    // output timestamp instead of ctx.currentTime at resolve time.
    if (jumpPending) {
      if (audible && now > 0) {
        jumpPending = false;
        const ts = ctx.getOutputTimestamp();
        // Left unclamped: this can land negative when the press happens
        // before the context's clock truly starts advancing (the
        // running-but-silent gap above, measured at 330-370ms on this
        // machine). playJumpInWhoosh keeps peakAt/endAt anchored to this
        // true t0 for the beat and only clamps where it schedules
        // AudioParam events, which can't be in the past.
        const t0 = ts.contextTime + (jumpEdgeMs - ts.performanceTime) / 1000;
        playJumpIn(t0);
      } else if (performance.now() - jumpEdgeMs > JUMP_IN.hopAt * 1000) {
        jumpPending = false; // missed the window, drop it
      }
    }

    if (audible && ui.near && ui.near !== prevNear) playPluck(ui.near);
    prevNear = ui.near;

    if (ui.open !== prevOpen) {
      if (ui.open) {
        const firstTime = !openedOnce.has(ui.open);
        if (firstTime) openedOnce.add(ui.open);
        if (audible) {
          const bellDelay = ZOOM_IN.duration * 0.4; // whoosh leads, bell lands on arrival
          if (firstTime) playDiscovery(ui.open, bellDelay);
          else playChime(ui.open, bellDelay);
          playZoomWhoosh(1, ZOOM_IN.duration);
        }
      } else if (audible) {
        playZoomWhoosh(-1, ZOOM_OUT.duration);
      }
      prevOpen = ui.open;
    }

    const squeak = live.squeak ?? 0;
    if (audible && squeak !== prevSqueak) playSqueak();
    prevSqueak = squeak;

    if (seal.loops !== prevLoops) {
      prevLoops = seal.loops;
      if (audible && seal.loopClean) playLoopChime(seal.loopStreak || 3); // a win zeroes the streak after the third
    }

    const gulp = live.gulp ?? 0;
    if (audible && gulp !== prevGulp) playGulp();
    prevGulp = gulp;

    const boom = live.boom.n;
    if (audible && boom !== prevBoom) playBoom(Math.max(0, 1 - Math.hypot(live.boom.x - live.seal.x, live.boom.z - live.seal.z) / 40));
    prevBoom = boom;
    if (audible && live.fizz !== prevFizz) playFizz();
    prevFizz = live.fizz;
    if (audible && live.cheer.n !== prevCheer) playCheer();
    prevCheer = live.cheer.n;
    // the river rings: a note that climbs with each, a soft fall when the ride breaks
    if (audible && live.ring.n !== prevRing) pluckTone(523.25 * 2 ** ([0, 2, 4, 7, 9, 12, 16][live.ring.k] / 12));
    prevRing = live.ring.n;
    if (audible && live.ring.miss !== prevMiss && beginVoice(0.6)) sweepTone(ctx.currentTime, 440, 220, 0.55, 0.11);
    prevMiss = live.ring.miss;
    if (audible && live.hail !== prevHail && beginVoice(0.45)) {
      fireSqueakChirp(0, 880); // the first echo's two notes, low then high
      fireSqueakChirp(0.2, 1175);
    }
    prevHail = live.hail;
    if (audible && live.banter.n !== prevBanter) playVoice(live.banter.voice);
    prevBanter = live.banter.n;
    if (audible && (seal.plank || 0) !== prevPlank) playPlank(seal.note);
    prevPlank = seal.plank || 0;
    if (audible && (seal.splash || 0) !== prevSplash) noiseBurst(now, "bandpass", 1100, 0.6, 0.3, 0.12);
    prevSplash = seal.splash || 0;

    const maze = live.maze; // the tick climbs as the maze empties
    if (audible && maze.eat !== prevMaze.eat && beginVoice(0.08)) toneBurst(now, "square", 520 * 2 ** (1.5 * maze.share), 0.07, 0.05);
    if (audible && maze.flame !== prevMaze.flame && beginVoice(0.5)) sweepTone(now, 220, 880, 0.45, 0.14);
    if (audible && maze.bonk !== prevMaze.bonk && beginVoice(0.25)) sweepTone(now, 500, 140, 0.18, 0.2);
    if (audible && maze.caught !== prevMaze.caught && beginVoice(0.6)) sweepTone(now, 600, 90, 0.55, 0.18);
    if (audible && maze.win !== prevMaze.win) playCheer();
    for (const k in prevMaze) prevMaze[k] = maze[k];

    for (const p of live.props || []) {
      const hit = p.hit ?? 0;
      const last = propHit.get(p) ?? 0;
      propHit.set(p, hit);
      if (p.kind === "penguin") continue; // it squeaks instead
      if (audible && hit - last >= 0.1) {
        const lastT = propKnockT.get(p) ?? -Infinity;
        if (now - lastT >= 0.12) {
          playKnock(p.kind, hit);
          propKnockT.set(p, now);
        }
      }
    }

    const stroke = live.stroke ?? 0;
    if (audible && stroke !== prevStroke && seal.speed > 1) playStroke(seal.speed);
    prevStroke = stroke;

    const whooshActive = Boolean(live.boost) && Boolean(throttle) && seal.speed > 3;
    if (audible && whooshActive && !prevWhoosh) playWhoosh();
    prevWhoosh = whooshActive;
  }

  // ---------- lifecycle ----------
  function setMuted(muted) {
    if (!ctx) return;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    if (muted) {
      villains.stop();
      master.gain.linearRampToValueAtTime(0.0001, now + 0.15);
      clearTimeout(suspendTimer);
      suspendTimer = setTimeout(() => {
        if (!wantSound && ctx && ctx.state === "running") ctx.suspend();
      }, 160);
    } else {
      clearTimeout(suspendTimer);
      if (ctx.state === "suspended" && !document.hidden) {
        ctx.resume().then(() => playTick(ctx.currentTime + 0.16));
      }
      master.gain.linearRampToValueAtTime(0.32, now + 0.15);
    }
  }

  function ensure() {
    if (unlocked) return;
    unlocked = true;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    ctx = new Ctx();
    noiseBuf = makeNoiseBuffer(ctx);
    buildGraph();
    villains.attach(ctx, master, noiseBuf);
    if (!wantSound) {
      master.gain.value = 0.0001;
      ctx.suspend();
    }
  }

  function unlock() {
    gestured = true;
    ensure();
    if (wantSound && !document.hidden && ctx.state !== "running") return ctx.resume();
  }

  function dispose() {
    clearTimeout(suspendTimer);
    villains.stop();
    ctx?.close();
    ctx = null;
    unlocked = false;
  }

  function setSoundOn(on) {
    wantSound = on;
    if (ctx) setMuted(!on);
  }

  function onVisibility() {
    if (!ctx) return;
    if (document.hidden) {
      if (ctx.state === "running") ctx.suspend();
    } else if (gestured && wantSound && ctx.state === "suspended") {
      ctx.resume();
    }
  }

  function state() {
    return ctx ? ctx.state : "locked";
  }

  return { ensure, unlock, dispose, setSoundOn, onVisibility, frame, state, counts, cues: villains.played, tick: playTick };
}

export default function Sound() {
  const engineRef = useRef(null);
  if (!engineRef.current) engineRef.current = createEngine();
  const sound = useUi((s) => s.sound);
  const ready = useUi((s) => s.ready);

  useEffect(() => {
    if (!ready) return;
    const engine = engineRef.current;
    if (typeof window.requestIdleCallback !== "function") {
      const timer = setTimeout(engine.ensure, 1500);
      return () => clearTimeout(timer);
    }
    const idle = window.requestIdleCallback(engine.ensure, { timeout: 4000 });
    return () => window.cancelIdleCallback(idle);
  }, [ready]);

  useEffect(() => {
    const engine = engineRef.current;
    const opts = { capture: true, passive: true };
    function removeListeners() {
      window.removeEventListener("pointerdown", onGesture, opts);
      window.removeEventListener("keydown", onGesture, opts);
      window.removeEventListener("touchend", onGesture, opts);
    }
    function onGesture() {
      // A touch pointerdown doesn't count as a user gesture, so resume()
      // stays pending until the touchend that follows resolves it. Keep
      // listening across that gap instead of unlocking once and going deaf.
      engine.unlock()?.then(() => {
        if (engine.state() === "running") removeListeners();
      });
    }
    window.addEventListener("pointerdown", onGesture, opts);
    window.addEventListener("keydown", onGesture, opts);
    window.addEventListener("touchend", onGesture, opts);

    // A crisp tick on every HUD button, capture-phase so it always fires at
    // full volume even when the same click also mutes sound.
    function onHudClick(e) {
      if (e.target.closest?.(".hud button")) engine.tick();
    }
    window.addEventListener("click", onHudClick, opts);

    function onVisibility() {
      engine.onVisibility();
    }
    document.addEventListener("visibilitychange", onVisibility);

    window.__sound = { state: engine.state, counts: engine.counts, cues: engine.cues };

    return () => {
      removeListeners();
      window.removeEventListener("click", onHudClick, opts);
      document.removeEventListener("visibilitychange", onVisibility);
      engine.dispose();
      delete window.__sound;
    };
  }, []);

  useEffect(() => {
    engineRef.current.setSoundOn(sound);
  }, [sound]);

  useFrame((state) => {
    engineRef.current.frame(state.clock.elapsedTime);
  });

  return null;
}
