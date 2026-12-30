"use client";

// The player. This file is the plumbing every seal body shares: it puts the
// seal where live.seal says, steps the drive (seal/drive.js) that every body
// animates from, and lays the contact shadow that keeps it on the snow. The
// body is variant D (seal/variants/D.jsx), the cutest of four candidates
// judged in verification/J-seal-sheet.jpg; A/B/C stay in seal/variants/ for
// the record but are no longer imported anywhere.
//
// Variant contract (seal/variants/*.jsx) - props:
//   pose     object whose .current is live.seal {x, z, vx, vz, heading, speed, impact}
//   near     id of the place the seal is at, or null
//   drive    every animation signal, stepped before the variant's useFrame
//            runs; read it there, never write it
//   headRef  put it on the group that holds the head, and render
//            <Outfit placeId={near} /> inside that group (frame: seal/Outfit.jsx)
// Local frame: origin on the snow under the middle of the body, +z the nose,
// +y up. The belly rests at y = 0, sunk a centimetre or two, never above it.

import { plinthLift } from "../../lib/world/plinth";
import { WATER_Y, heightAt } from "../../lib/world/terrain";
import { groundPlane, groundShown, pupShadow } from "./MoverShadow";
import { sceneT } from "../../lib/world/cutscene/clock";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { CustomBlending, ShaderMaterial, SrcColorFactor, ZeroFactor } from "three";
import { PUP_YAW, cutFor, cutsceneMode, smooth, turnFor } from "../../lib/world/cutscene/timeline";
import { awakeMode, awakeYaw, flyAt, liftAt } from "../../lib/world/awakening";
import { getUi, live, useUi } from "../../lib/world/store";
import { engineActive } from "../../lib/anime/live.js";
import { createDrive, stepDrive } from "./seal/drive";
// The judge picked D (verification/J-seal-sheet.jpg): cutest of the four
// candidates. The others' files stay in seal/variants/ but are unimported.
import Variant from "./seal/variants/D";

// Soft occlusion under the body. It multiplies the snow toward the lavender
// of snow in shade (never black): a tight core where the belly touches and a
// wider skirt, so it reads as contact, not as a painted oval.
function contactShadow() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: ZeroFactor,
    blendDst: SrcColorFactor,
    uniforms: { strength: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float strength;
      varying vec2 vUv;
      void main() {
        float r = length(vUv * 2.0 - 1.0);
        float core = 1.0 - smoothstep(0.0, 0.55, r);
        float skirt = 1.0 - smoothstep(0.2, 1.0, r);
        float occlusion = clamp(core * 0.55 + skirt * 0.35, 0.0, 1.0) * strength;
        gl_FragColor = vec4(mix(vec3(1.0), vec3(0.62, 0.66, 0.84), occlusion), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

export default function Seal() {
  const root = useRef();
  const shadowRef = useRef();
  const headRef = useRef(null);
  const near = useUi((s) => s.near);
  // A getter, so a variant never holds a stale seal if live.seal is replaced.
  const pose = useMemo(() => ({ get current() { return live.seal; } }), []);
  const drive = useMemo(createDrive, []);
  const calm = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const shadow = useMemo(contactShadow, []);
  useEffect(() => () => shadow.dispose(), [shadow]);

  // Priority -1: runs before every default (0) useFrame, so the variant reads
  // this frame's drive, and a negative priority keeps R3F's own render loop.
  useFrame((state, delta) => {
    const s = live.seal;
    stepDrive(drive, s, near, state.clock.elapsedTime, delta);
    if (live.arrival.id) drive.idle = Math.min(drive.idle, 1.5); // a film or a move gives back a pup that is awake
    // air: a whirlpool or geyser throw (motion.js). ride: on the loop ribbon
    // (lib/world/loop.js): rideY is the origin's height, ridePitch rolls the
    // body round the loop, inverted over the top.
    const floor = (s.climb || 0) + (live.inStage ? 0 : plinthLift(s.x, s.z));
    const bridge = s.ride ? 0 : (s.lift || 0) + (calm ? 0 : s.jump || 0); // lib/world/bridges.js
    root.current.position.set(s.x, s.ride ? s.rideY : floor + bridge + (s.heave || 0) + (s.air || 0) * (s.airHeight || 3.2), s.z); // heave: lava, vents (hell-events.js)
    // the flattened shadow lies on whatever is under the pup: the water while it swims
    const under = pupShadow.uniforms.uGround.value;
    if (s.water > 0) under.set(0, 0, WATER_Y + 0.02);
    else groundPlane(under, s.x, s.z, Math.max(floor, heightAt(s.x, s.z)) + 0.02);
    pupShadow.uniforms.uOn.value = s.ride || s.surf > 0.2 || !groundShown(state.scene) ? 0 : 1;
    root.current.rotation.order = "YXZ";
    root.current.rotation.x = s.ride ? -s.ridePitch : calm && s.leap > 0 ? 0 : s.pitch || 0;
    root.current.rotation.y = s.heading + drive.bodyYaw;
    // cutscene moves roll and scale the pup; clear it every frame so none can leave it on its side
    root.current.rotation.z = s.ride ? 0 : (s.roll || 0) + (s.wag || 0);
    root.current.scale.setScalar(1);
    if (shadowRef.current) shadowRef.current.visible = !s.ride;
    // THE CUTSCENE (lib/world/cutscene/): the pup turns three-quarters to the
    // lens, toward its speaker, as the scene opens, and back as it closes.
    const arrival = live.arrival;
    const cut = arrival.id && cutsceneMode(arrival.id) && !engineActive(arrival.id, getUi().engineFail) ? cutFor(arrival.id) : null;
    if (cut) {
      const u = Math.min(sceneT(arrival.id, state.clock.elapsedTime - arrival.start) / cut.tl.duration, 1);
      const k = smooth(0, 0.06, u) * (1 - smooth(0.95, 1, u));
      const yaw = PUP_YAW + turnFor(cut.card, cut.place, s.x, s.z);
      if (k > 0) root.current.rotation.y += Math.atan2(Math.sin(yaw - root.current.rotation.y), Math.cos(yaw - root.current.rotation.y)) * k;
    }
    // THE AWAKENING (lib/world/awakening.js): the pup rises out of the water
    // or off the snow, flies, and floats back down, turned three-quarters to
    // the lens; the physics seal stays where it stopped.
    if (awakeMode(arrival.id) === "full") {
      const t = sceneT(arrival.id, state.clock.elapsedTime - arrival.start);
      const lift = liftAt(t);
      root.current.position.y += lift + 0.27 * (s.water || 0) * Math.min(1, lift / 0.55);
      const { yaw, k } = awakeYaw(t, s.x, s.z);
      const y0 = root.current.rotation.y;
      root.current.rotation.y = y0 + Math.atan2(Math.sin(yaw - y0), Math.cos(yaw - y0)) * k;
      if (shadowRef.current) shadowRef.current.visible = lift < 0.3;
      root.current.rotation.x = -0.35 * flyAt(t); // nose up in flight
    }
    // The chest lifting off the snow thins the contact under it.
    shadow.uniforms.strength.value = 1 - drive.hump * 0.35;
  }, -1);

  return (
    <group ref={root} name="seal">
      <mesh ref={shadowRef} material={shadow} position={[0, 0.012, -0.1]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <planeGeometry args={[1.9, 2.7]} />
      </mesh>
      <Variant pose={pose} near={near} drive={drive} headRef={headRef} />
    </group>
  );
}
