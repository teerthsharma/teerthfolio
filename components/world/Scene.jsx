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
//                                     harbour, and the one pass to the screen

import { Canvas, useFrame, useStore, useThree } from "@react-three/fiber";
import { WebGLRenderer } from "three";
import { Component, Suspense, useEffect, useRef, useState } from "react";
import { PLACES } from "../../lib/world/places";
import { buildOccluders } from "../../lib/world/occluders";
import { lightReady } from "../../lib/world/shading";
import { getUi, live, setUi, useUi } from "../../lib/world/store";
import { BUILDINGS } from "./buildings";
import { groundPending } from "./land/ground";
import Atmosphere from "./Atmosphere";
import Banter from "./life/Banter";
import { IslandGossips } from "./below/Gossips";
import { openBoot } from "./boot";
import CameraRig from "./CameraRig";
import CoastProps from "./land/coast/Props";
import Districts from "./Districts";
import Controller from "./Controller";
import Below from "./Below";
import Blast from "./Blast";
import Bridges from "./land/Bridges";
import Effects from "./Effects";
import { goTo } from "./goto";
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
import Echoes from "./life/Echoes";
import Events from "./life/Events";
import Keeper from "./life/Keeper";
import Rings from "./life/Rings";
import Finale from "./life/Finale";
import Hunt from "./Hunt";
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
              {place.id !== "p-uriel" && <LabDecor place={place} radius={place.radius} />}
            </>
          ) : (
            Building && <Building place={place} />
          )}
        </Contain>
        {/* Uriel's name rests on its roof: any lower it hides the lit window */}
        <PlaceLabel place={place} y={place.open ? 1 : place.id === "p-uriel" ? 14 : undefined} />
      </group>
    );
  });
}

// everything that is only on the island: still ticking, never drawn, while the seal is in the Underside
function Above({ children }) {
  const below = useUi((s) => s.below);
  return <group visible={!below}>{children}</group>;
}

// BOOT. A draw with an unlinked program blocks the main thread on that one link (7.7 s in a row on an RTX 4060), so nothing is drawn
// until the programs of the first picture are linked; the lit ones are not among them, a stand-in draws for each (boot.js).
// `linked`: the world may draw. `ready`: the visitor may steer. `whole`: every real program is in use, so the poster may go.
const BOOT_CAP_MS = 12000;
const RAYS_MS = [8, 3]; // of ray index (lib/world/occluders.js) per frame: before the world draws, and while it plays

function countMeshes(scene) {
  let n = 0;
  scene.traverse((o) => { if (o.material) n += 1; });
  return n;
}

function FirstFrame() {
  const run = useRef({ phase: "mount", frames: 0, meshes: -1, start: 0, rays: null, boot: null });
  const gl = useThree((s) => s.gl);
  useEffect(() => () => run.current.boot?.close(), [gl]);
  useFrame(({ gl, scene, camera }) => {
    const ui = getUi();
    const r = run.current;
    if (ui.whole || ui.tier === null || gl.getContext().isContextLost()) return;
    const now = performance.now();
    r.start ||= now;
    const playing = r.phase === "draw";
    if (r.rays && r.rays.next) for (const t = now; performance.now() - t < RAYS_MS[Number(playing)];) if (r.rays.next().done) { r.rays = false; break; }
    if (!playing) {
      const late = now - r.start > BOOT_CAP_MS;
      if ((lightReady() || late) && !groundPending() && gl.info.programs.every((p) => p.isReady())) {
        const n = countMeshes(scene);
        if (n === r.meshes) r.phase = "draw";
        else { // first pass, or something mounted while the last one ran: only its new programs cost anything
          r.meshes = n;
          r.rays ??= buildOccluders(scene);
          r.boot ??= openBoot(gl);
          try {
            r.boot.request(scene, camera);
          } catch (e) {
            console.error("[world] boot compile", e); // the first draws pay for the links instead
          }
        }
      }
      if (late) r.phase = "draw";
      if (r.phase === "draw") {
        r.boot?.play();
        setUi({ linked: true });
      }
      return;
    }
    // useFrame runs before each draw, so the third frame here follows two that reached the screen
    if (++r.frames === 3) {
      window.__world = { ...(window.__world || {}), ready: true };
      setUi({ ready: true });
    }
    const settled = (!r.boot || r.boot.step(scene, camera, ui.ready)) && !r.rays;
    if (!ui.ready || !(settled || now - r.start > 3 * BOOT_CAP_MS)) return;
    if (r.rays) r.rays.return(); // out of time: the trees still missing are built by the first ray that needs them
    r.boot?.close();
    r.boot = null;
    window.__world = { ...(window.__world || {}), whole: true };
    setUi({ whole: true });
  });
  return null;
}

// A still island does not need 60 frames a second. After IDLE_MS with no input
// and no cutscene the loop drops to demand mode and ticks at 30 Hz (the HUD,
// water and penguins stay alive); any key, pointer or touch puts it back.
const IDLE_MS = 30000;
function FrameGovernor() {
  const store = useStore();
  useEffect(() => {
    const { setFrameloop, clock, invalidate } = store.getState();
    // R3F zeroes the clock on every switch, and the whole world is timed by it: the jump-in would replay, and no film would
    // start until the clock had passed the end of the last one again. In the store, because Canvas switches too, on a resize.
    const loop = (mode) => {
      const t = clock.elapsedTime;
      setFrameloop(mode);
      clock.elapsedTime = t;
    };
    store.setState({ setFrameloop: loop });
    let last = performance.now();
    let idle = false;
    const wake = () => {
      last = performance.now();
      if (idle) {
        idle = false;
        loop("always");
      }
    };
    const evs = ["keydown", "pointerdown", "pointermove", "wheel", "touchstart"];
    evs.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    const tick = setInterval(() => {
      const busy = getUi().cutscene || live.keys.size || live.stick || live.target || !getUi().ready;
      if (busy) return wake();
      if (!idle && performance.now() - last > IDLE_MS) {
        idle = true;
        loop("demand");
      }
      if (idle) invalidate();
    }, 33);
    return () => {
      evs.forEach((e) => window.removeEventListener(e, wake));
      clearInterval(tick);
      store.setState({ setFrameloop });
    };
  }, [store]);
  return null;
}

// The one context is the probe: asking a throwaway canvas first cost a second of GPU process start-up on its own.
// Its 4 samples are the only anti-aliasing there is; ?aa=0 draws without them, to price them on a weak GPU.
function renderer(defaults) {
  try {
    const antialias = !/[?&]aa=0\b/.test(window.location.search);
    return new WebGLRenderer({ ...defaults, antialias, stencil: false, alpha: false, powerPreference: "high-performance" });
  } catch {
    setUi({ failed: true, list: true });
    return new Promise(() => {}); // the canvas stays empty; the list is the site
  }
}

export default function Scene() {
  const shade = useRef(null);
  const [lost, setLost] = useState(false);
  return (
    <>
    <Canvas
      dpr={1}
      camera={{ fov: 28, near: 0.5, far: 320, position: [0, 20, 30] }}
      gl={renderer}
      onCreated={({ gl }) => {
        gl.debug.checkShaderErrors = /[?&]debug\b/.test(window.location.search); // each check is a blocking round trip to the GPU process
        // The context can be taken away (iPad/Safari memory pressure, a tab switch). three keeps the renderer and uploads again
        // when it is back; Look is unmounted meanwhile, so no rung is judged on a canvas that draws nothing.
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
        <Island />
        <Above>
          <Atmosphere />
          <Sea />
          <Harbour />
          <Bridges />
          <Districts />
          <CoastProps />
          <Buildings />
          <SpawnStatue />
          <Props />
          <Toys />
          <Keeper />
          <Rings />
          <LoopAwakening />
          <LoopBanner />
          <LoopCounter />
          <Blast />
          <Penguins />
          <IslandGossips />
          <Echoes />
          <Events />
          <Finale />
        </Above>
        <Below />
        <Seal />
        <Cutscene />
        <Trail />
        <Effects />
        <FirstFrame />
      </Suspense>
      <CameraRig />
      <Controller />
      <Hunt />
      <Banter />
      <StaticMerge />
      <Sound />
      {!lost && <Look shade={shade} />}
      <FrameGovernor />
    </Canvas>
    <div ref={shade} className="world-shade" aria-hidden />
    <EngineCut />
    <FilmCut />
    </>
  );
}
