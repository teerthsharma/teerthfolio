"use client";

// The island in one pass to the canvas, and what rides on it.
//
//   Grade  gl.toneMapping = CustomToneMapping (Island.jsx): split tone, saturation and the Neutral curve the palette
//          was solved for, inside each material's shader (lib/world/shading.js). A raw ShaderMaterial asks for neither
//          that nor sRGB, so it is given both below.
//   Disc   a vignette and a soft disc round the pup: one CSS gradient over the canvas, moved by transform.
//   Rads   the radiation on the viewer's eyes: one blended triangle in the same pass (look/RadiationPov.js).
//   Tier   a rung of the ladder in lib/world/quality.js (T0 potato .. T4 top): a pixel budget. Every rung runs the
//          same shaders, so a change of rung links nothing. The renderer string picks the first rung (or the one this
//          GPU settled on last visit), the loading screen measures it (Scene.jsx FirstFrame), then PerformanceMonitor
//          moves it both ways: down below 50 fps, up with headroom. ?look=0..4 pins one. Resolution is what a rung
//          spends: the frame cost is mostly per pixel, and a fixed DPR gave the biggest screen (a laptop) the most
//          pixels and the worst frame.

import { PerformanceMonitor } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CustomBlending, CustomToneMapping, MultiplyBlending, ShaderMaterial, Vector3, ZeroFactor } from "three";
import { TOP, classify, climbCost, displayTier, dprFor, gpuName, judge, judging, recall, recallDisplay, remember, settled } from "../../lib/world/quality";
import { getUi, live, setUi, useUi } from "../../lib/world/store";
import { radiationPov, stepRadiationPov } from "./look/RadiationPov";

const pinned = () => {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("look");
  return v === null || !/^[0-4]$/.test(v) ? null : Number(v);
};

// A raw ShaderMaterial writes linear light: the island's renderer (the one with CustomToneMapping) gives it the curve and
// sRGB that shader left out; into a render target both are no-ops. userData.display writes display values, and a
// multiplier is not a colour, so it takes no curve. Fog is mixed last, as three orders it.
const CURVE = "#include <tonemapping_fragment>";
const SRGB = "#include <colorspace_fragment>";
const FOG = "#include <fog_fragment>";
ShaderMaterial.prototype.onBeforeCompile = function (shader, renderer) {
  const src = shader.fragmentShader;
  if (renderer.toneMapping !== CustomToneMapping || this.isRawShaderMaterial || this.userData.display || src.includes(CURVE)) return;
  const curve = this.blending === MultiplyBlending || (this.blending === CustomBlending && this.blendSrc === ZeroFactor) ? "" : CURVE;
  shader.fragmentShader = src.includes(SRGB) ? src.replace(SRGB, `${curve}\n${SRGB}`) : `${src.replace(FOG, "").replace(/\bvoid\s+main\s*\(/g, "void mainLinear(")}
void main() {
  mainLinear();
  ${curve}
  ${SRGB}
  ${src.includes(FOG) ? FOG : ""}
}`;
};

const onScreen = (ndc) => Math.min(0.9, Math.max(0.1, ndc * 0.5 + 0.5));

// The pass: priority 1 takes the draw from R3F. Then the disc (app/globals.css .world-shade) is centred on the pup,
// off in the overview, in cutscenes and in docks.
function Draw({ shade }) {
  const disc = useMemo(() => ({ at: new Vector3(), k: 0 }), []);
  useFrame(({ gl, scene, camera }, dt) => {
    const { linked, started, open } = getUi();
    // nothing before the programs are linked (Scene.jsx FirstFrame), nor under a film or an engine cut that covers the screen
    if (!linked || live.engineCover) return;
    gl.render(scene, camera);
    const el = shade.current;
    if (!el) return;
    disc.k += ((started && !open && !live.arrival.id ? 1 : 0) - disc.k) * (1 - Math.exp(-4 * dt));
    disc.at.set(live.seal.x, 0.8, live.seal.z).project(camera);
    el.style.visibility = disc.k < 0.002 ? "hidden" : "visible";
    el.style.opacity = disc.k.toFixed(3);
    el.style.transform = `translate(${((onScreen(disc.at.x) - 0.5) * 50).toFixed(2)}%, ${((0.5 - onScreen(disc.at.y)) * 50).toFixed(2)}%)`;
  }, 1);
  return null;
}

function Radiation() {
  const pov = useMemo(radiationPov, []);
  useEffect(() => () => {
    pov.geometry.dispose();
    pov.material.dispose();
  }, [pov]);
  const reduced = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  useFrame((state) => stepRadiationPov(pov, state.clock.elapsedTime, state.size.width / state.size.height, reduced));
  return <primitive object={pov} dispose={null} />;
}

const rendererOf = (gl) => {
  const ctx = gl.getContext();
  const info = ctx.getExtension("WEBGL_debug_renderer_info");
  return info ? ctx.getParameter(info.UNMASKED_RENDERER_WEBGL) : ctx.getParameter(ctx.RENDERER);
};

export default function Look({ shade }) {
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const setDpr = useThree((s) => s.setDpr);
  const [renderer] = useState(() => rendererOf(gl));
  const ready = useUi((s) => s.ready);
  const tier = useUi((s) => s.tier);
  const tierFrom = useUi((s) => s.tierFrom);
  const [watching, setWatching] = useState(false);
  const [squeeze, setSqueeze] = useState(1);
  const frameloop = useThree((s) => s.frameloop);
  const inCut = useUi((s) => Boolean(s.cutscene));

  // The first rung, before the world's first frame, and again whenever the
  // Display picker moves. ui.display is undefined until storage is read; null
  // while the URL's ?look= pins (it wins over a saved choice, a click wins
  // over both). A fixed choice is tierFrom "pin": no audition, no monitor.
  const display = useUi((s) => s.display);
  useLayoutEffect(() => {
    if (display === undefined) return setUi({ gpu: gpuName(renderer), display: pinned() === null ? recallDisplay() : null });
    const pin = display === null ? pinned() : null;
    const fixed = pin ?? displayTier(display);
    const { tierFrom: from } = getUi();
    if (fixed === null && from && from !== "pin") return undefined; // back from a lost context: stay on the rung this visit settled on
    const kept = fixed === null ? recall(renderer) : null;
    setUi({ tier: fixed ?? kept ?? classify(renderer), tierFrom: fixed !== null ? "pin" : kept !== null ? "recall" : "guess", tierCap: TOP });
    if (fixed !== null) setSqueeze(1);
    return undefined;
  }, [renderer, display]);

  // The device DPR changes without a resize when the window moves to another
  // screen (or the page zooms): listen for it, once per current value.
  const [deviceDpr, setDeviceDpr] = useState(() => window.devicePixelRatio || 1);
  useEffect(() => {
    const mq = window.matchMedia(`(resolution: ${deviceDpr}dppx)`);
    const moved = () => setDeviceDpr(window.devicePixelRatio || 1);
    mq.addEventListener("change", moved);
    return () => mq.removeEventListener("change", moved);
  }, [deviceDpr]);

  useEffect(() => {
    if (tier === null) return;
    const dpr = dprFor(tier, size.width, size.height, deviceDpr, tier === 0 ? squeeze : 1);
    setDpr(dpr);
    window.__world = { ...(window.__world || {}), look: tier, dpr, squeeze, gpu: renderer };
  }, [tier, squeeze, size.width, size.height, deviceDpr, setDpr, renderer]);

  // Judge the device only once the shaders have linked (the load always
  // stutters), and again after each change of rung, whose new drawing
  // buffer stutters too.
  const lost = useRef(null); // the rung before the last step down (quality.js judge)
  const cpuBound = useRef(false);
  useEffect(() => {
    setWatching(false);
    if (!ready || tierFrom === "pin") return undefined;
    let count = gl.info.programs.length;
    let waited = 0;
    const t = setInterval(() => {
      const ok = settled(gl.info.programs, count, (waited += 3000));
      count = gl.info.programs.length;
      if (!ok) return;
      clearInterval(t);
      if (lost.current) lost.current.at ??= performance.now();
      setWatching(true);
    }, 3000);
    return () => clearInterval(t);
  }, [gl, ready, tierFrom, tier, squeeze]);

  // A climb is tried only with the headroom the next rung costs (climbCost).
  const step = (d) => ({ averages }) => {
    const { tier: now, tierCap } = getUi();
    const next = judge({ tier: now, cap: tierCap, squeeze, dpr: gl.getPixelRatio(), lost: lost.current, cpuBound: cpuBound.current }, d, averages, performance.now());
    lost.current = next.lost;
    cpuBound.current = next.cpuBound;
    setSqueeze(next.squeeze);
    setUi({ tier: next.tier, tierCap: next.cap });
    if (next.tier !== now || next.cap !== tierCap) remember(renderer, next.tier);
  };
  const upper = (hz) => {
    const now = getUi().tier;
    const need = 50 * (now === 0 && squeeze < 1 ? 1 / 0.8 : climbCost(now, size.width, size.height, deviceDpr));
    // a display this slow cannot show the headroom a climb needs
    return need > hz * 0.95 ? Infinity : need;
  };

  return (
    <>
      <Draw shade={shade} />
      <Radiation />
      {watching && judging(frameloop, inCut) ? (
        <PerformanceMonitor bounds={(hz) => [50, upper(hz)]} onDecline={step(-1)} onIncline={step(1)} />
      ) : null}
    </>
  );
}
