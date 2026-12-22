"use client";

// The whole 3D world. This file only composes; each part lives in its own
// file so it can be rebuilt without touching the others:
//   Island.jsx          ground, sea, sky, light, the name in the snow
//   buildings/*.jsx     one building per project (see buildings/index.js)
//   Seal.jsx            the player character
//   Props.jsx           loose things the seal can shove
//   CameraRig.jsx       the follow camera
//   Controller.jsx      input -> motion -> "which building am I at"
//   Trail, Effects, Penguins, Sound   the life around the seal
//   Atmosphere, Sea, Harbour, Look    sky and weather, water, the upstream
//                                     harbour, and the image-wide look

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { WebGLRenderer } from "three";
import { Component, Suspense, useEffect, useRef, useState } from "react";
import { PLACES, dockPoint } from "../../lib/world/places";
import { buildOccluders } from "../../lib/world/occluders";
import { getUi, live, setUi } from "../../lib/world/store";
import { BUILDINGS } from "./buildings";
import { groundPending } from "./land/ground";
import Atmosphere from "./Atmosphere";
import CameraRig from "./CameraRig";
import Districts from "./Districts";
import Controller from "./Controller";
import Blast from "./Blast";
import Effects from "./Effects";
import Harbour from "./Harbour";
import Island from "./Island";
import LabDecor from "./LabDecor";
import Look from "./Look";
import { SCULPTURES } from "./monuments";
import SpawnStatue from "./monuments/SpawnStatue";
import Penguins from "./Penguins";
import PlaceLabel from "./PlaceLabel";
import Props from "./Props";
import Sea from "./Sea";
import Toys from "./Toys";
import LoopAwakening from "./LoopAwakening";
import LoopBanner from "./LoopBanner";
import LoopCounter from "./LoopCounter";
import Cutscene from "./cutscene/Cutscene";
import EngineCut from "../anime/EngineCut";
import FilmCut from "../film/FilmCut";
import Seal from "./Seal";
import Sound from "./Sound";
import StaticMerge from "./StaticMerge";
import Trail from "./Trail";

// One broken building must not take the island down with it.
class Contain extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    console.error(`[world] ${this.props.name} failed to render`, error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function goTo(place) {
  return (event) => {
    if (event.delta > 8) return; // that was a drag, not a click
    event.stopPropagation();
    const dock = dockPoint(place);
    live.target = { x: dock.x, z: dock.z };
    live.pendingOpen = place.id;
    live.travelTo = null;
  };
}

const LAB_SCALE = 1.7; // lab sculptures read as landmarks: scale and collider (places.js LAB_RADIUS) grow together

function Buildings() {
  return PLACES.map((place) => {
    // Upstream contributions ARE the landscape (Districts.jsx draws them), so
    // they get only their label and click target here; lab projects are the
    // buildings Teerth builds, standing straight on the snow.
    const Building = BUILDINGS[place.id] ?? (place.section === "lab" ? SCULPTURES[place.figure?.name] : null);
    return (
      <group key={place.id} position={[place.x, 0, place.z]} onClick={goTo(place)}>
        <Contain name={place.id}>
          {Building && place.section === "lab" && !BUILDINGS[place.id] ? (
            <>
              <group scale={LAB_SCALE}>
                <Building place={place} />
              </group>
              <LabDecor place={place} radius={place.radius} />
            </>
          ) : (
            Building && <Building place={place} />
          )}
        </Contain>
        <PlaceLabel place={place} />
      </group>
    );
  });
}

// BOOT. Nothing is drawn until every program is linked: a draw with an unlinked program blocks the main thread on that one link
// (7.7 s in a row on an RTX 4060), while compileAsync leaves all of them to the driver's worker threads. The wait builds the ray
// index (lib/world/occluders.js). The first rung is the renderer string's guess; Look.jsx's monitor corrects it from real frames.
const BOOT_CAP_MS = 12000;
const STEP_MS = 8; // of ray index per frame while the links run

// A dry frame: the real render, except that a program not linked yet abandons its draw at the first question about the link. Every
// program (post, shadow and world alike) is then requested under its true cache key, and nothing waits.
const UNLINKED = new Error("unlinked");
function dryRender(gl, draw) {
  const ctx = gl.getContext(), real = gl.renderBufferDirect;
  const ask = () => { throw UNLINKED; };
  gl.renderBufferDirect = (...args) => {
    try { real.apply(gl, args); } catch (e) { if (e !== UNLINKED) throw e; }
  };
  ctx.getProgramInfoLog = ctx.getProgramParameter = ask; // own properties over the prototype's
  try { draw(); } finally {
    delete ctx.getProgramInfoLog;
    delete ctx.getProgramParameter;
    gl.renderBufferDirect = real;
  }
}

function countMeshes(scene) {
  let n = 0;
  scene.traverse((o) => { if (o.material) n += 1; });
  return n;
}

function FirstFrame() {
  const run = useRef({ phase: "mount", frames: 0, meshes: -1, start: 0, rays: null });
  useFrame(({ gl, scene, camera }) => {
    const ui = getUi();
    const r = run.current;
    if (ui.ready || ui.tier === null) return;
    const now = performance.now();
    r.start ||= now;
    const late = now - r.start > BOOT_CAP_MS;
    if (r.phase === "mount" || r.phase === "link") {
      const composer = window.__world?.composer;
      if (composer?.inputBuffer && (scene.environment || late) && !groundPending() && gl.info.programs.every((p) => p.isReady())) {
        const n = countMeshes(scene);
        if (n !== r.meshes) { // first pass, or something mounted while the last one ran: only its new programs cost anything
          r.meshes = n;
          r.phase = "link";
          const prev = gl.getRenderTarget();
          try {
            gl.setRenderTarget(composer.inputBuffer); // the program key carries the target: link for the one the world is drawn into
            gl.compile(scene, camera); // the whole island, seen or not
            gl.setRenderTarget(prev);
            dryRender(gl, () => composer.render(0)); // the passes and the shadow map
          } catch (e) {
            console.error("[world] boot compile", e); // the first draws pay for the links instead
            gl.setRenderTarget(prev);
          }
        } else if (r.rays === false) r.phase = "draw";
      }
      if (r.phase === "link" && r.rays !== false) {
        r.rays ??= buildOccluders(scene);
        for (const t = performance.now(); performance.now() - t < STEP_MS;) if (r.rays.next().done) { r.rays = false; break; }
      }
      if (late) r.phase = "draw";
      if (r.phase === "draw") setUi({ linked: true });
      return;
    }
    // useFrame runs before each draw, so the third frame here follows two that reached the screen
    if (++r.frames < 3) return;
    window.__world = { ...(window.__world || {}), ready: true };
    setUi({ ready: true });
  });
  return null;
}

// A still island does not need 60 frames a second. After IDLE_MS with no input
// and no cutscene the loop drops to demand mode and ticks at 30 Hz (the HUD,
// water and penguins stay alive); any key, pointer or touch puts it back.
const IDLE_MS = 30000;
function FrameGovernor() {
  const setFrameloop = useThree((s) => s.setFrameloop);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let last = performance.now();
    let idle = false;
    const wake = () => {
      last = performance.now();
      if (idle) {
        idle = false;
        setFrameloop("always");
      }
    };
    const evs = ["keydown", "pointerdown", "pointermove", "wheel", "touchstart"];
    evs.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    const tick = setInterval(() => {
      const busy = getUi().cutscene || live.keys.size || live.stick || live.target || !getUi().ready;
      if (busy) return wake();
      if (!idle && performance.now() - last > IDLE_MS) {
        idle = true;
        setFrameloop("demand");
      }
      if (idle) invalidate();
    }, 33);
    return () => {
      evs.forEach((e) => window.removeEventListener(e, wake));
      clearInterval(tick);
    };
  }, [setFrameloop, invalidate]);
  return null;
}

// The context can be taken away (iPad/Safari memory pressure, a tab switch).
// three keeps the renderer and re-uploads lazily on restore; the world only
// has to keep the page alive. The post stack is unmounted until the context is
// back: postprocessing's addPass throws while it is lost, and any re-render of
// Look would call it. The remount rebuilds the composer's targets.
// The one context is the probe: asking a throwaway canvas first cost a second of GPU process start-up on its own.
function renderer(defaults) {
  try {
    return new WebGLRenderer({ ...defaults, antialias: false, stencil: false, alpha: false, powerPreference: "high-performance" });
  } catch {
    setUi({ failed: true, list: true });
    return new Promise(() => {}); // the canvas stays empty; the list is the site
  }
}

export default function Scene() {
  const [lost, setLost] = useState(false);
  return (
    <>
    <Canvas
      shadows
      dpr={1}
      camera={{ fov: 28, near: 0.5, far: 320, position: [0, 20, 30] }}
      gl={renderer}
      onCreated={({ gl }) => {
        gl.debug.checkShaderErrors = /[?&]debug\b/.test(window.location.search); // each check is a blocking round trip to the GPU process
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          window.__world = { ...(window.__world || {}), lost: true };
          setLost(true);
        });
        gl.domElement.addEventListener("webglcontextrestored", () => {
          window.__world = { ...(window.__world || {}), lost: false };
          setLost(false);
        });
      }}
    >
      <Suspense fallback={null}>
        <Atmosphere />
        <Island />
        <Sea />
        <Harbour />
        <Districts />
        <Buildings />
        <SpawnStatue />
        <Props />
        <Toys />
        <Seal />
        <LoopAwakening />
        <LoopBanner />
        <LoopCounter />
        <Cutscene />
        <Trail />
        <Effects />
        <Blast />
        <Penguins />
        <FirstFrame />
      </Suspense>
      <CameraRig />
      <Controller />
      <StaticMerge />
      <Sound />
      {!lost && <Look />}
      <FrameGovernor />
    </Canvas>
    <EngineCut />
    <FilmCut />
    </>
  );
}
