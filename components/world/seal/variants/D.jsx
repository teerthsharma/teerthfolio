"use client";

// Seal variant D: the cutest harp-seal pup, a chibi. The head is over half
// the pup: huge glossy eyes set low and wide, a tiny nose on freckled pads,
// blush, a little "w" mouth; a plump body tapers to a forked tail and short
// flippers splay onto the snow. Geometry: D-parts.js. Props: ../../Seal.jsx.
//
//   hop        the JUMP_IN hop (lib/world/moments.js), sinking into water
//    body      lean, squash about the ground, happy wiggle, breath, stretch
//     rear     the galumph rocks the chest up about the hips, then the hips
//      neck    counter-pitches so the eyes stay steady; nods on a squish
//       head   = headRef, origin the skull centre: face, <Outfit>
//      flippers paddle, wave, flap when happy, sweep back for boost
//      tail    lifts with the hips, wags, flicks
//
// Beyond drive's signals it adds only secondary motion of its own: the idle
// head tilt, a slow content blink now and then, a happy squish when it
// comes to a stop, the hop, and THE BUDDHA SEAL: left alone it sits up on
// its tail, breathes slow, closes its eyes into a soft curve and grows a
// halo in the area's radiation colour (live.seal.calm, 0..1).
//
// THE POSE HOOKS (cutscene/kit.jsx): a cutscene's move writes live.pose,
// 0..1 each, and the pup blends into them over its own motion:
//   sign    the right flipper up in front of the cheek, two digits crossed
//   fist    a raised fist before the cheek, the chest leaning in
//   raise   both flippers up and out, a ta-da (never above the head: no ears)
//   point   the near flipper across the chest, toward the speaker
//   pray    both flippers pressed together before the chest (a mudra)
//   crouch  squashed down onto the snow, ready to spring
//   sit     up on its tail, like the meditation
//   spin    one full turn about its feet at 1
// During a scene the outfit is hidden: the round head stays clean.

import { sceneT } from "../../../../lib/world/cutscene/clock";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { BackSide, CapsuleGeometry, Color, DoubleSide, Vector3, MeshBasicMaterial, MeshStandardMaterial, NormalBlending, RingGeometry, SphereGeometry } from "three";
import { JUMP_IN, RADIATION, SKIP_WINDOW } from "../../../../lib/world/moments";
import { cutsceneMode } from "../../../../lib/world/cutscene/timeline";
import { AWAKE, awakeMode, flyAt, powerAt } from "../../../../lib/world/awakening";
import { PLACE_BY_ID, districtAt } from "../../../../lib/world/places";
import { getUi, live, useUi } from "../../../../lib/world/store";
import { engineActive } from "../../../../lib/anime/live.js";
import { glow } from "../../palette";
import Outfit, { HEAD_RADIUS } from "../Outfit";
import Horns from "../Horns";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { buildSealD, FLIPPER_REST, MOUTH, PIVOT, SKULL } from "./D-parts";
import { CutLook, CutNails } from "./CutLook";
import { inkHull, lockMaterial, toonPatch } from "../toon";
import { FlatShadow } from "../../MoverShadow";

// where the cutscene moves read the pup mouth and nose, world space (written every frame of a scene)
live.anchors ??= { mouth: new Vector3(), nose: new Vector3() };

const TAU = Math.PI * 2;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const damp = (rate, dt) => 1 - Math.exp(-rate * dt);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const rel = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const HOP_HEIGHT = 0.9; // m
// The outfit is made for a 0.45 m skull; this one is rounder.
const OUTFIT_SCALE = (SKULL[0] + SKULL[1] + SKULL[2]) / 3 / HEAD_RADIUS;
// The halo off district, or before the first meditation after spawn: warm
// gold, so it still reads against open snow instead of a pale ring fading
// into it.
const HALO_DEFAULT = "#ffd66b";
// The halo floats above the crown, tipped a little toward the face: from the
// follow camera's 42-degree view a ring behind the head framed the face like
// a lifebuoy (the owner: "seal halo not working perfectly").
const HALO_AT = [0, 0.66, -0.06];
const HALO_TILT = [-Math.PI / 2 + 0.3, 0, 0];
// The hand sign's flipper (Euler YZX, see poseFlipper).
const SIGN = { twist: 1.5, back: -1.8, up: 0.52 }; // up and across, in front of the cheek: a raised hand, never an ear
// The sign lifts the flipper's root forward and up, so the raised flipper
// stands in front of the cheek instead of behind the big head.
const SIGN_REACH = [0.2, 0.02, 0.72];
const SHOULDER = rel(PIVOT.shoulder, PIVOT.rear); // up beside the cheek (the head is too big to reach across), flat to the lens
// Two little digits crossed at the flipper's tip, in its flat plane: the sign.
const DIGITS_AT = [0.62, 0.06, 0];
// The other flipper hooks, as the flipper's Euler (twist, back, up) to blend
// into, per side (+1 left, the far one; -1 right, the near one, facing the
// lens three-quarters), and how far the root reaches forward.
const HOOKS = {
  fist: { near: { twist: 1.5, back: -1.4, up: 0.9 }, reach: [0.2, 0.05, 0.6] }, // a raised fist before the cheek
  raise: { near: { twist: 0, back: -0.4, up: 1.0 }, far: { twist: 0, back: -0.4, up: 1.0 } }, // ta-da, both out and up
  point: { near: { twist: 0.6, back: -2.0, up: 0.15 }, reach: [0.2, 0, 0.6] }, // across the chest, toward the speaker
  pray: { near: { twist: 1.2, back: -1.75, up: 0.6 }, far: { twist: 1.2, back: -1.75, up: 0.6 }, reach: [-0.17, 0.0, 0.5] }, // both flippers together before the chest, palms pressed
};
// The pup's look-round on an arrival with no stage (reduced motion), seconds.
const LOOK_ROUND = 5.4;

// A coat mesh with its ink hull as a child (a child of the mesh, not a sibling: the
// docks count the pup's groups by their children). Both lock their material so a
// pocket's twin swap never reaches the pup.
// userData.core: the body FrameGuard measures (costumes, halos and props hung on the pup never count)
const CORE = { core: true };
function Toon({ geometry, coat, ink, hull }) {
  return (
    <mesh ref={(o) => o && lockMaterial(o, coat)} geometry={geometry} material={coat} userData={CORE} castShadow receiveShadow>
      <mesh ref={(o) => o && lockMaterial(o, ink)} geometry={geometry} material={ink} visible={hull} />
      <FlatShadow geometry={geometry} />
    </mesh>
  );
}

function materials() {
  return {
    coat: toonPatch(new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, emissive: new Color("#000000"), emissiveIntensity: 0 })),
    eye: new MeshStandardMaterial({ vertexColors: true, roughness: 0.15, userData: { eye: true } }), // the cutscenes know the eyes by it
    glint: new MeshBasicMaterial({ color: "#ffffff", toneMapped: false }),
    mouth: toonPatch(new MeshStandardMaterial({ vertexColors: true, roughness: 1 })),
    ink: inkHull(),
  };
}

// o: the flipper's pivot group; side +1 left, -1 right; x: this frame's
// shared amounts (see useFrame).
function poseFlipper(o, side, d, x) {
  const s = Math.sin(x.phase + (side > 0 ? 0 : 0.5)); // the right one a beat behind
  const reach = Math.max(0, s) * x.amp; // swings forward as the chest lifts
  const push = Math.max(0, -s) * x.amp; // pushes back on each landing
  const wave = (d.waveSide === side ? d.wave : 0) * (1 - x.calm); // no waving mid-meditation
  const flap = d.happy * (0.5 + 0.5 * Math.sin(d.t * 15 + side));
  const swim = x.water * Math.sin(d.t * 5 + side * 1.6);
  // THE AWAKENING (lib/world/awakening.js): flung out as the aura erupts,
  // swept back while it flies, a shiver on twos in the torrent
  const shiver = x.power * 0.06 * Math.sin(Math.floor(d.t * 12) * 2.1 + side);
  const back = FLIPPER_REST.back - 0.4 * reach + 0.5 * push + (1.3 - FLIPPER_REST.back) * d.boost - 0.6 * wave + Math.sin(d.t * 16) * 0.35 * wave + 0.6 * swim - 0.55 * x.calm + 0.7 * x.soar;
  const down = FLIPPER_REST.down + 0.12 * reach - (FLIPPER_REST.down - 0.2) * d.boost - 1.8 * wave - 0.5 * flap - 1.2 * x.fly + 0.2 * x.crouch - 0.3 * x.water + 0.35 * x.calm - 0.5 * x.power + 0.5 * x.soar + shiver;
  // THE HAND SIGN (live.pose.sign): the right flipper (screen left, facing the
  // viewer) rises in front of the cheek, tip up, flat to the lens.
  const sign = side < 0 ? x.sign : 0;
  let rx = Math.sin(d.t * 16) * 0.3 * wave * (1 - sign) + SIGN.twist * sign;
  let ry = back + (SIGN.back - back) * sign;
  let rz = -down + (SIGN.up + down) * sign;
  // the other hooks blend in over whatever the sign left
  for (const name in HOOKS) {
    const w = x[name];
    const to = w > 0 && (side < 0 ? HOOKS[name].near : HOOKS[name].far);
    if (!to) continue;
    rx += (to.twist - rx) * w;
    ry += (to.back - ry) * w;
    rz += (to.up - rz) * w;
  }
  o.rotation.set(rx, ry, rz, "YZX");
}

export default function SealD({ pose, near, drive, headRef }) {
  const parts = useMemo(buildSealD, []);
  const mats = useMemo(materials, []);
  // The meditation halo: a ring plus a softer, wider glow ring, floating
  // above the crown (HALO_AT), each its own cloned glow material so colour and fade
  // can be mutated per frame without touching palette.js's shared cache.
  // glow()'s additive blend reads only against something dark; the halo
  // sits over bright snow as often as not, so the crisp ring is switched to
  // a normal alpha blend (a soft tinted ring, visible on any backdrop), both
  // sides in case the seal is seen from behind it; the wide glow ring stays
  // additive, for the bloom. Unlit: cheap, no extra shadow-casting light.
  const haloGeo = useMemo(() => new RingGeometry(0.24, 0.32, 40), []);
  const digitsGeo = useMemo(() => {
    const finger = (yaw, lift) => new CapsuleGeometry(0.036, 0.16, 4, 8).rotateZ(-Math.PI / 2).rotateY(yaw).translate(0.1, lift, 0); // crossed at their middles: an X
    const a = finger(0.42, 0.014);
    const b = finger(-0.42, -0.014);
    const g = mergeGeometries([a, b]);
    a.dispose();
    b.dispose();
    return g;
  }, []);
  const digitsMat = useMemo(() => new MeshStandardMaterial({ color: "#6f8fbf", roughness: 0.5 }), []);
  const haloSoftGeo = useMemo(() => new RingGeometry(0.18, 0.42, 40), []);
  const haloMat = useMemo(() => {
    const m = glow(HALO_DEFAULT, 0.85).clone();
    m.blending = NormalBlending;
    m.side = DoubleSide;
    return m;
  }, []);
  const haloSoftMat = useMemo(() => {
    const m = glow(HALO_DEFAULT, 0.35).clone();
    m.side = DoubleSide;
    return m;
  }, []);
  useEffect(() => () => {
    for (const g of Object.values(parts)) g.dispose?.();
    for (const m of Object.values(mats)) m.dispose();
    haloGeo.dispose();
    digitsGeo.dispose();
    digitsMat.dispose();
    haloSoftGeo.dispose();
    haloMat.dispose();
    haloSoftMat.dispose();
  }, [parts, mats, haloGeo, haloSoftGeo, haloMat, haloSoftMat, digitsGeo, digitsMat]);
  // ?sealface=happy|blink holds that expression, for close-up captures.
  const [force] = useState(() => new URLSearchParams(window.location.search).get("sealface"));

  // JUMP_IN: only when the intro was up as the pup mounted, so ?play and
  // ?spawn= (started before the first frame) never hop.
  const started = useUi((s) => s.started);
  const tier = useUi((s) => s.tier);
  const [hopArmed] = useState(() => !getUi().started);
  const fx = useRef({
    shut: 0, hold: 0, squish: 0, squishV: 0, moving: false,
    hopAt: -1, hopPending: false, landed: true,
    calm: 0, haloColor: HALO_DEFAULT,
    districtId: null, districtFlash: 0, absorbAt: 0, absorbFlash: 0,
  });
  useEffect(() => {
    if (started && hopArmed) fx.current.hopPending = true;
  }, [started, hopArmed]);

  const hop = useRef();
  const body = useRef();
  const rear = useRef();
  const neck = useRef();
  const tail = useRef();
  const flipL = useRef();
  const flipR = useRef();
  const eyes = useRef();
  const glints = useRef();
  const happyEyes = useRef();
  const shutEyes = useRef();
  const mouth = useRef();
  const halo = useRef();
  const digits = useRef();
  const nose = useRef();
  const outfit = useRef();
  const haloSoft = useRef();
  // ASLEEP, not holy: a bubble at the nose that breathes, and pops when it wakes
  const bubble = useRef();
  const drops = useRef();
  const snooze = useMemo(() => ({
    ball: new SphereGeometry(1, 18, 14),
    skin: new MeshBasicMaterial({ color: "#cdeeff", transparent: true, opacity: 0.42, depthWrite: false }),
    rim: new MeshBasicMaterial({ color: "#3f6fb8", transparent: true, opacity: 0.75, depthWrite: false, side: BackSide }),
    shine: new MeshBasicMaterial({ color: "#ffffff" }),
  }), []);
  useEffect(() => () => Object.values(snooze).forEach((x) => x.dispose()), [snooze]);
  const shared = useMemo(() => ({ phase: 0, amp: 0, fly: 0, crouch: 0, water: 0, calm: 0, sign: 0, fist: 0, raise: 0, point: 0, power: 0, soar: 0 }), []);

  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useFrame((state, delta) => {
    mats.ink.uniforms.uPx.value = (tier >= 2 ? 2.2 : 1.6) * state.gl.getPixelRatio();
    state.gl.getDrawingBufferSize(mats.ink.uniforms.uRes.value);
    const d = drive;
    const f = fx.current;
    const t = d.t;
    const dt = Math.min(delta, 0.1);
    const water = clamp(pose.current.water || 0, 0, 1);
    const now = state.clock.elapsedTime;

    // THE ARRIVAL (lib/world/cutscene/): in a cutscene the pup holds still
    // for its pose hooks; with reduced motion (no stage) it looks round,
    // left, then right, then settles on the place, and smiles.
    const arrival = live.arrival;
    const arrivalPlace = arrival.id && !engineActive(arrival.id, getUi().engineFail) ? PLACE_BY_ID[arrival.id] : null;
    const cut = arrivalPlace && cutsceneMode(arrival.id) === "full";
    const P = live.pose;
    const sign = cut ? P.sign : 0;
    const au = arrivalPlace && !cut ? (now - arrival.start) / LOOK_ROUND : -1;
    if (cut) d.lookYaw = 0;
    const awake = awakeMode(arrival.id) === "full";
    const at = awake ? sceneT(arrival.id, now - arrival.start) : -1;
    const power = awake ? powerAt(at) : 0;
    const soar = awake ? flyAt(at) : 0;
    if (awake) {
      d.lookYaw = 0;
      // the impacts land in the body: a squash kicked on each
      const hit = at >= AWAKE.impactB ? 2 : at >= AWAKE.impact ? 1 : 0;
      if (f.awakeHit !== hit && f.awakeStart === arrival.start && hit) f.squishV += 7;
      f.awakeHit = hit;
      f.awakeStart = arrival.start;
    }
    if (au >= 0 && au < 1) {
      const p = pose.current;
      const toPlace = clamp(wrap(Math.atan2(arrivalPlace.x - p.x, arrivalPlace.z - p.z) - p.heading), -1.2, 1.2);
      d.lookYaw = au < 0.28 ? -0.9 * smooth(0, 0.28, au) : au < 0.6 ? -0.9 + 1.8 * smooth(0.28, 0.6, au) : 0.9 + (toPlace - 0.9) * smooth(0.6, 0.85, au);
      if (au > 0.82) d.happy = 1;
      // and it moves: a hop as it arrives, then it sits up to take the place in
      if (f.arrivalStart !== arrival.start) {
        f.arrivalStart = arrival.start;
        f.hopPending = true;
      }
    }
    const arrivalSit = au >= 0 && au < 1 ? smooth(0.42, 0.55, au) * (1 - smooth(0.86, 0.98, au)) : 0;

    // The hop: crouch, leave the snow at hopAt, land at landAt with a squash.
    if (f.hopPending) {
      f.hopPending = false;
      if (t > SKIP_WINDOW) {
        f.hopAt = t;
        f.landed = false;
      }
    }
    const u = f.hopAt < 0 ? Infinity : t - f.hopAt;
    const crouch = Math.max(u < JUMP_IN.hopAt ? smooth(JUMP_IN.hopAt - 0.45, JUMP_IN.hopAt - 0.05, u) : 0, 0.6 * P.crouch); // a held crouch, not the hop's full wind-up
    const flying = u >= JUMP_IN.hopAt && u < JUMP_IN.landAt;
    const fly = flying ? (u - JUMP_IN.hopAt) / (JUMP_IN.landAt - JUMP_IN.hopAt) : 0;
    if (!f.landed && u >= JUMP_IN.landAt) {
      f.landed = true;
      f.squishV += 9;
    }

    // A happy squish when it comes to a stop: a spring kicked once.
    if (d.gait > 0.45) f.moving = true;
    else if (f.moving && d.speed < 0.35) {
      f.moving = false;
      f.squishV += 5.5;
    }
    f.squishV += (-150 * f.squish - 9 * f.squishV) * dt;
    f.squish = clamp(f.squish + f.squishV * dt, -0.5, 1);
    const squish = f.squish;

    // Galumph: the chest lifts first, the hips 0.3 of a stride later.
    const phase = TAU * d.stride;
    const amp = d.stepping * (1 - 0.5 * d.boost) * (1 - water);
    const s = Math.sin(phase);
    const liftC = Math.max(0, s) * amp;
    const liftH = Math.max(0, Math.sin(phase - TAU * 0.3)) * amp;
    const land = Math.max(0, -s) * amp;
    const sq = d.squash; // a bump
    const wiggle = Math.sin(t * 18) * d.happy;

    // THE BUDDHA SEAL: left alone (drive's idle, seconds since it last moved)
    // it eases into a meditation pose over about a second once idle passes
    // 3.4s, and drops out fast (never a hard cut) the moment the visitor
    // moves idle back to 0. live.seal.calm is the eased 0..1 the rest of the
    // world may read (motes, a Geiger-to-chime cue); it never touches the
    // seal's own health, just its pose.
    const calmTarget = cut || awake || live.keys.size || live.stick ? 0 : smooth(3.4, 4.4, d.idle); // no nap mid-scene, or while it pushes at a wall
    f.calm += (calmTarget - f.calm) * damp(calmTarget > f.calm ? 2.2 : 6, dt);
    const sit = Math.max(f.calm, arrivalSit, P.sit);
    live.seal.calm = f.calm; // the showcase's sit-up is not meditation

    const h = hop.current;
    h.position.y = (flying ? 4 * HOP_HEIGHT * fly * (1 - fly) : 0) - 0.62 * water;
    h.rotation.x = flying ? -0.35 * (1 - 2 * fly) : 0;
    h.rotation.y = P.spin * TAU + -0.45 * P.pray; // the chest turns to the lens for the mudra

    const b = body.current;
    const stretch = flying ? 0.12 * (1 - Math.sin(Math.PI * fly) * 0.6) : 0;
    const flat = (1 - 0.3 * sq) * (1 - 0.22 * squish) * (1 - 0.2 * crouch) * (1 - 0.06 * land) * (1 - 0.06 * d.boost);
    const wide = (1 + 0.15 * sq) * (1 + 0.1 * squish) * (1 + 0.1 * crouch);
    // A slow, deep breathing sway on top of the ambient one as it meditates.
    const breathe = (0.015 + 0.02 * sit) * Math.sin(t * (2.4 - 1.3 * sit));
    b.scale.set(wide, flat * (1 + stretch) * (1 + breathe), wide * (1 + 0.06 * liftC + 0.08 * d.boost));
    b.rotation.z = d.lean + 0.14 * wiggle;

    // Chest hump: the galumph rocks the whole upper body up and back about
    // the rear pivot (raised from a barely-visible -0.15*liftC to a hump C
    // shows clearly), plus 15% of a head-look yaw and, meditating, the rear
    // pitches UP (negative x tips +z toward +y here) so the pup sits up onto
    // its tail instead of bowing its chin into the snow.
    const r = rear.current;
    r.position.y = 0.07 * liftH + 0.05 * sit;
    r.rotation.set(-0.32 * liftC + 0.05 * liftH - 0.12 * water - 0.6 * sit - 0.22 * sign + 0.08 * P.fist - 0.2 * P.raise, d.turn * 0.06 + d.lookYaw * 0.15, 0);

    // Head: the drive's look, the face tipped up toward the lens (the camera
    // sits 50 degrees up; a big-headed pup looking down shows only forehead),
    // chin up while it slides, and a curious tilt that drifts while it rests.
    // A glance bends chest (15%, above), neck (35%) and head (50%) together,
    // the way C's skin does, instead of the head alone swivelling.
    const rest = 1 - d.gait;
    const pitch = (d.lookPitch > 0 ? Math.min(d.lookPitch * 1.4, 0.5) : d.lookPitch) + 0.22 * d.gait;
    const tilt = rest * (1 - sit) * (0.13 * Math.sin(t * 0.55 + 0.6) + 0.04 * Math.sin(t * 1.4)) + 0.15 * d.lookYaw + 0.1 * wiggle;
    headRef.current.rotation.set(-pitch + 0.1 * sit + 0.3 * sign, d.lookYaw * 0.5, tilt * (1 - sign) + 0.12 * sign, "YXZ"); // the sign: chin down to the level lens, a slight cock
    neck.current.rotation.set(
      0.27 * liftC + 0.3 * Math.max(0, sq) + 0.25 * Math.max(0, squish) + 0.3 * crouch - 0.25 * (flying ? 1 - fly : 0) + 0.25 * sit,
      d.lookYaw * 0.35,
      0,
    );

    const flick = Math.max(0, Math.sin(t * 0.83)) ** 50 * rest;
    tail.current.rotation.set(
      0.3 * liftH + 0.5 * flick + 0.1 * d.boost + 0.4 * (flying ? 1 : 0),
      Math.sin(t * 7.5) * (0.05 + 0.15 * d.gait) + Math.sin(t * 18) * 0.5 * d.happy,
      0,
    );

    shared.phase = phase;
    shared.amp = amp;
    shared.fly = flying ? Math.sin(Math.PI * Math.min(1, fly * 1.6)) : 0;
    shared.crouch = crouch;
    shared.water = water;
    shared.calm = sit;
    shared.sign = sign;
    shared.power = power * (1 - soar);
    shared.soar = soar;
    shared.fist = P.fist;
    shared.raise = P.raise;
    shared.point = P.point;
    shared.pray = P.pray;
    digits.current.visible = sign > 0.3;
    digits.current.scale.setScalar(smooth(0.3, 1, sign));
    outfit.current.visible = !cut && !awakeMode(arrival.id); // a scene keeps the round head clean: no hat, no ear-like diamonds
    poseFlipper(flipL.current, 1, d, shared);
    poseFlipper(flipR.current, -1, d, shared);
    flipR.current.scale.setScalar(1 - 0.22 * sign); // a smaller hand, held at the chin below the eye
    const fr = HOOKS.fist.reach;
    const pr = HOOKS.point.reach;
    const py = HOOKS.pray.reach;
    flipL.current.position.set(SHOULDER[0] + py[0] * P.pray, SHOULDER[1] + py[1] * P.pray, SHOULDER[2] + py[2] * P.pray); // the far flipper meets the near one at the midline
    flipR.current.position.set(
      SHOULDER[0] + SIGN_REACH[0] * sign + fr[0] * P.fist + pr[0] * P.point + py[0] * P.pray,
      SHOULDER[1] + SIGN_REACH[1] * sign + fr[1] * P.fist + pr[1] * P.point + py[1] * P.pray,
      SHOULDER[2] + SIGN_REACH[2] * sign + fr[2] * P.fist + pr[2] * P.point + py[2] * P.pray,
    );

    // THE STORY, show not tell: every place is radioactive. The coat glows
    // in whichever area's colour the seal stands in, and flashes brighter
    // (a spring kick too) the instant a mote lands on it
    // (live.seal.absorbAt/absorbColor, Radiation.jsx) or the area changes,
    // so arriving somewhere pops and smiles instead of announcing itself.
    const underfoot = districtAt(pose.current.x, pose.current.z);
    const hereDistrict = underfoot?.radiation ? underfoot : null; // the igloo is neutral
    const hereId = hereDistrict ? hereDistrict.id : null;
    // Arriving, the coat flashes and the pup squishes on the mutation beat
    // (moments.js RADIATION), with the halo, not the moment it crosses in.
    const rad = live.rad;
    const radSince = now - rad.start;
    const beat = !rad.id || radSince >= RADIATION.mutateAt;
    const haloFlash = rad.id && radSince >= RADIATION.mutateAt && radSince < RADIATION.mutateAt + 1.1 ? Math.sin((Math.PI * (radSince - RADIATION.mutateAt)) / 1.1) : 0;
    if (hereId !== f.districtId && beat) {
      f.districtId = hereId;
      if (hereDistrict) {
        mats.coat.emissive.set(hereDistrict.radiation ?? hereDistrict.color);
        f.absorbFlash = 1;
      }
      f.squishV += 7;
      f.districtFlash = 1;
    } else {
      f.districtFlash = Math.max(0, f.districtFlash - dt / 1.4);
    }
    const absorbAt = pose.current.absorbAt || 0;
    if (absorbAt !== f.absorbAt) {
      f.absorbAt = absorbAt;
      f.absorbFlash = 1;
    } else if (f.absorbFlash > 0) {
      f.absorbFlash = Math.max(0, f.absorbFlash - dt / 0.35);
    }
    // A tint, not a lamp: a white pup at 0.22 read as a coloured blob.
    mats.coat.emissiveIntensity = cut ? 0 : Math.max(hereDistrict ? 0.06 : 0, 0.35 * f.absorbFlash); // no place tint on the pup inside a scene

    // Face. Blinks close fast and open a little slower; every fourth blink
    // while it rests is a slow, content one. A hard bump squeezes them shut,
    // and meditating eases them the rest of the way to the same closed face.
    // Past a soft-close threshold the flat squash swaps to C's closed-curve
    // geometry: a squashed sphere reads as squinting, an arc reads as shut.
    // Arriving, a happy squish and the hop squint them into ^^ and open the
    // smile; so does landing on this district or a mote's touch.
    const slow = d.idle > 2 && d.idle < 3.3 && d.blinks % 4 === 3;
    if (slow && d.blink > 0) f.hold = t + 0.4;
    // a scene that holds the eyes open in a sit (live.pose.eyes) blinks only when its move says so (live.pose.blink)
    const sitShut = cut && P.eyes > 0.5 ? P.blink : sit;
    let target = force === "blink" ? 1 : Math.max(d.blink, smooth(0.4, 0.6, sq), sitShut);
    if (t < f.hold) target = 1;
    if (cut) target = P.blink; // a scene's pup is awake: eyes open for the whole move, never a nap, unless its move blinks (live.pose.blink)
    f.shut += (target - f.shut) * damp(target > f.shut ? (slow ? 14 : 45) : slow ? 4 : 11, dt);
    const squint = cut ? 0 : force === "happy" ? 1 : Math.max(smooth(0.3, 0.55, d.happy), smooth(0.1, 0.25, squish), smooth(0.3, 0.55, f.districtFlash), flying ? 1 : 0);
    const happy = squint > 0.5;
    const closed = !happy && f.shut > 0.55;
    eyes.current.visible = !happy && !closed;
    eyes.current.scale.y = (1 - 0.7 * f.shut) * (1 - squint);
    glints.current.visible = eyes.current.visible && f.shut < 0.35;
    shutEyes.current.visible = closed;
    happyEyes.current.visible = happy;
    const open = cut ? P.mouth : 0; // a move's open mouth (cutscene/kit.jsx)
    mouth.current.visible = squint > 0.01 || open > 0.01;
    mouth.current.scale.setScalar(Math.max(squint, open, 0.01));
    if (cut) {
      mouth.current.updateWorldMatrix(true, false);
      mouth.current.getWorldPosition(live.anchors.mouth);
      nose.current.updateWorldMatrix(true, false);
      nose.current.getWorldPosition(live.anchors.nose);
    }
    // THE DEMON LOOK (CutLook): the coat tints to ash with a crimson rim, then goes back
    const demon = cut ? P.demon : 0;
    if (demon > 0 || f.demonOn) {
      f.demonOn = demon > 0;
      mats.coat.color.setRGB(1 - 0.32 * demon, 1 - 0.42 * demon, 1 - 0.42 * demon);
      if (f.demonOn) {
        mats.coat.emissive.set("#a3101c");
        mats.coat.emissiveIntensity = Math.max(mats.coat.emissiveIntensity, 0.2 * demon);
      } else {
        mats.coat.emissive.set(hereDistrict ? hereDistrict.radiation ?? hereDistrict.color : "#000000");
      }
    }

    // THE BUBBLE: idle long enough and the pup is asleep, not holy. It grows and shrinks with each breath and pops on waking.
    const asleep = calmTarget > 0.5 && f.calm > 0.35 && water < 0.5;
    if (asleep) f.doze = (f.doze ?? 0) + dt;
    else if (f.doze > 0.6) [f.pop, f.doze] = [0, 0];
    else f.doze = 0;
    f.pop = f.pop === undefined ? 1 : Math.min(1, f.pop + dt / 0.32);
    const size = asleep ? smooth(0, 0.8, f.doze) * (still ? 0.17 : 0.17 + 0.07 * Math.sin(f.doze * 1.9 - 1.2)) : 0;
    const bub = bubble.current;
    bub.visible = asleep || f.pop < 0.3;
    if (bub.visible) {
      const r = asleep ? size : f.r * (1 + 2 * f.pop);
      if (asleep) f.r = size;
      bub.scale.setScalar(Math.max(0.001, r));
      bub.position.set(0.12 + 0.55 * f.r, -0.27 - 0.75 * f.r, 0.66 + 0.6 * f.r); // under the nose, clear of the eyes
    }
    const spray = drops.current;
    spray.visible = !asleep && f.pop < 1 && !still;
    if (spray.visible) {
      spray.position.copy(bub.position);
      spray.children.forEach((c, i) => {
        const a = (i / spray.children.length) * TAU, out = f.r * 1.2 + f.pop * 0.35;
        c.position.set(Math.cos(a) * out, Math.sin(a) * out - f.pop * f.pop * 0.12, 0);
        c.scale.setScalar(0.06 * (1 - f.pop));
      });
    }

    // The halo: fades and grows in behind the head, tinted to whichever
    // radioactive area the seal is meditating in, and turns slowly. Off
    // district (nothing underfoot to pick up, or the first meditation after
    // spawn) it stays warm gold instead of fading into the snow at a coloured
    // area's lower opacity.
    let onDistrict = false;
    const holy = Math.max(arrivalSit, P.sit); // a scene's sit or a place taken in: an idle pup only sleeps
    if (holy > 0.02) {
      onDistrict = !!hereDistrict;
      const col = hereDistrict ? hereDistrict.radiation : HALO_DEFAULT;
      if (col !== f.haloColor) {
        f.haloColor = col;
        haloMat.color.set(col);
        haloSoftMat.color.set(col);
      }
    }
    // The mutation flashes the halo in the area's colour, meditating or not.
    if (haloFlash > 0.01 && f.haloColor !== rad.color) {
      f.haloColor = rad.color;
      haloMat.color.set(rad.color);
      haloSoftMat.color.set(rad.color);
    }
    const g = halo.current;
    const soft = haloSoft.current;
    g.visible = Math.max(holy, haloFlash) > 0.01 && !getUi().below; // horns there, no halo
    soft.visible = g.visible;
    if (g.visible) {
      g.rotation.z += dt * (0.6 + 3 * haloFlash);
      g.position.y = HALO_AT[1] + 0.04 * Math.sin(now * 2.2) + 0.1 * haloFlash;
      soft.position.y = g.position.y;
      const scale = 0.6 + 0.4 * holy + 0.55 * haloFlash;
      g.scale.setScalar(scale);
      soft.rotation.z = g.rotation.z;
      soft.scale.setScalar(scale);
      haloMat.opacity = Math.max((onDistrict ? 0.6 : 0.85) * holy, 0.95 * haloFlash);
      haloSoftMat.opacity = Math.max(0.35 * holy, 0.65 * haloFlash);
    }
  });

  const { coat } = mats;
  const hullBig = true; // body and head: every tier
  const hullAll = tier >= 2; // flippers and tail: T2 and up
  const shoulder = rel(PIVOT.shoulder, PIVOT.rear);
  const neckAt = rel(PIVOT.neck, PIVOT.rear);
  return (
    <group ref={hop}>
      <group ref={body}>
        <group ref={rear} position={PIVOT.rear}>
          <Toon geometry={parts.body} coat={coat} ink={mats.ink} hull={hullBig} />
          <group ref={flipL} position={shoulder}>
            <Toon geometry={parts.flipper} coat={coat} ink={mats.ink} hull={hullAll} />
            <CutNails />
          </group>
          <group scale={[-1, 1, 1]}>
            <group ref={flipR} position={shoulder}>
              <Toon geometry={parts.flipper} coat={coat} ink={mats.ink} hull={hullAll} />
              <mesh ref={digits} geometry={digitsGeo} material={digitsMat} position={DIGITS_AT} visible={false} castShadow />
              <CutNails />
            </group>
          </group>
          <group ref={tail} position={rel(PIVOT.tail, PIVOT.rear)}>
            <Toon geometry={parts.tail} coat={coat} ink={mats.ink} hull={hullAll} />
          </group>
          <group ref={neck} position={neckAt}>
            <group ref={headRef} position={rel(PIVOT.head, PIVOT.neck)}>
              <Toon geometry={parts.head} coat={coat} ink={mats.ink} hull={hullBig} />
              <group ref={eyes} position={parts.eyePivot}>
                <mesh geometry={parts.lenses} material={mats.eye} />
                <mesh ref={glints} geometry={parts.glints} material={mats.glint} />
              </group>
              <mesh ref={happyEyes} geometry={parts.happyEyes} material={mats.eye} visible={false} />
              <mesh ref={shutEyes} geometry={parts.shutEyes} material={mats.eye} visible={false} />
              <mesh ref={(o) => { mouth.current = o; if (o) lockMaterial(o, mats.mouth); }} geometry={parts.mouth} material={mats.mouth} position={MOUTH} visible={false} />
              <object3D ref={nose} position={[0, -0.06, 0.6]} />
              <CutLook />
              <Horns />
              <group ref={outfit} scale={OUTFIT_SCALE}>
                <Outfit placeId={near} />
              </group>
              <mesh ref={halo} geometry={haloGeo} material={haloMat} position={HALO_AT} rotation={HALO_TILT} visible={false} />
              <mesh ref={haloSoft} geometry={haloSoftGeo} material={haloSoftMat} position={HALO_AT} rotation={HALO_TILT} visible={false} />
              <group ref={bubble} visible={false}>
                <mesh geometry={snooze.ball} material={snooze.rim} scale={1.08} renderOrder={5} />
                <mesh geometry={snooze.ball} material={snooze.skin} renderOrder={6} />
                <mesh geometry={snooze.ball} material={snooze.shine} position={[-0.42, 0.45, 0.72]} scale={0.2} />
              </group>
              <group ref={drops} visible={false}>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <mesh key={i} geometry={snooze.ball} material={snooze.rim} />
                ))}
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
