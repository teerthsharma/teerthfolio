// The quality ladder: one rung per class of GPU, cheapest first.
//
// The frame costs about one fixed slice (geometry, the shadow pass) plus a
// slice per drawing-buffer pixel, and the per-pixel slice dominates (Intel
// UHD, 1440x900, no post: 66.7 ms at DPR 2, 30.2 ms at DPR 1). A DPR cap
// hands the most pixels to the biggest CSS viewport: a phone at DPR 2 draws
// 1.3 MP, an iPad 3.9 MP, a 1440x900 laptop 5.2 MP, a 16" MacBook 7.7 MP.
// So each rung spends a pixel budget (mpx), not a DPR: every screen at a rung
// draws about the same number of pixels, and the laptop stops being the
// worst case.
//
// Nothing a rung changes may change a material's program key, or a step
// recompiles every shader in one frame (5.5 s frozen on Intel UHD, see
// scripts/perf-frames.mjs): every rung keeps the composer (Look.jsx) and a
// shadow-casting sun, and spends less on them instead: MSAA, map size, and
// how often the sun redraws its map (shadowEvery frames). Once the drawing
// buffer fits the pixel budget, the shadow pass (every caster drawn again)
// is the biggest fixed cost left on an iGPU.
// The sky keeps one resolution for the same reason: the PMREM size is in
// every PBR program key (three: envMapCubeUVHeight), and it renders once.
//
// Every rung is a finished look, not the top with things switched off: the
// key, fill and rim are lights at every rung (lights are cheap, post is not),
// the seal's contact shadow grounds it where the sun's map is coarse, and the
// Neutral tone map the palette was solved for runs at every rung, so snow
// keeps its value.

export const TIERS = [
  // T0 potato: software GL, very old iGPU, old phones
  { name: "T0", mpx: 0.6, dpr: [0.5, 1], msaa: 0, shadow: 1024, shadowEvery: 4, ao: false, bloom: false, snow: 120 },
  // T1 weak iGPU: Intel HD/UHD
  { name: "T1", mpx: 0.9, dpr: [0.6, 1.25], msaa: 0, shadow: 1024, shadowEvery: 2, ao: false, bloom: false, snow: 200 },
  // T2 good iGPU: Iris Xe, Radeon iGPU, Apple M base, recent phones and iPads
  { name: "T2", mpx: 2.2, dpr: [0.75, 2], msaa: 2, shadow: 2048, shadowEvery: 1, ao: false, bloom: true, snow: 400 },
  // T3 discrete mid: RTX 4060 laptop, M Pro
  { name: "T3", mpx: 5.2, dpr: [1, 2], msaa: 4, shadow: 2048, shadowEvery: 1, ao: true, bloom: true, snow: 400 },
  // T4 top: big desktop GPUs, M Max. The only rung with the tilt-shift depth of field.
  { name: "T4", mpx: 9, dpr: [1, 2], msaa: 4, shadow: 2048, shadowEvery: 1, ao: true, bloom: true, tilt: true, snow: 400 },
];
export const TOP = TIERS.length - 1;

// The starting rung from the WebGL renderer string. Only a first guess: the
// loading screen measures it, and the monitor moves it both ways after.
// ponytail: a regex table, not a benchmark database (detect-gpu fetches one
// from a CDN); the measured warm-up corrects any misread.
const TABLE = [
  [/swiftshader|llvmpipe|softpipe|basic render|mali-[4t]|adreno \(tm\) [34]\d\d|powervr/i, 0],
  [/intel.*(hd|uhd)/i, 1],
  [/rtx [345]0[5-7]0.*laptop/i, 3], // a mid laptop dGPU (4060/4070 Laptop): T3, never the T4 desktop rung
  [/apple m\d (max|ultra)|rtx [345]0[789]0|rx [67][89]\d\d/i, 4],
  [/nvidia|geforce|quadro|radeon (rx|pro)|apple m\d (pro)/i, 3],
  [/iris|apple|radeon|adreno|mali|intel/i, 2],
];
export function classify(renderer = "") {
  for (const [re, tier] of TABLE) if (re.test(renderer)) return tier;
  return 2;
}

// The DPR a rung gets on this screen: its pixel budget over the CSS area,
// never above the device's own DPR, clamped to the rung's range.
// squeeze (0.5..1) shrinks the budget below the bottom rung's when even T0
// misses 50 fps: a wide laptop view costs more per pixel than an iPad's.
export function dprFor(tier, cssWidth, cssHeight, deviceDpr, squeeze = 1) {
  const t = TIERS[tier];
  const fit = Math.sqrt((t.mpx * squeeze * 1e6) / Math.max(1, cssWidth * cssHeight));
  return +Math.min(deviceDpr, t.dpr[1], Math.max(t.dpr[0], fit)).toFixed(2);
}

// What a climb from this rung costs, as a ratio of frame time: the pixel
// ratio on this screen, and at least 1.25 for the post the next rung adds.
// The monitor climbs only at fps >= 50 x this, so a GPU that would miss 50 fps
// on the next rung never tries it (each failed try is a visible hitch).
export function climbCost(tier, cssWidth, cssHeight, deviceDpr) {
  if (tier >= TOP) return Infinity;
  const px = (t) => (cssWidth * dprFor(t, cssWidth, cssHeight, deviceDpr)) * (cssHeight * dprFor(t, cssWidth, cssHeight, deviceDpr));
  return Math.max(1.25, px(tier + 1) / px(tier));
}

// The settled rung, remembered per GPU so a second visit starts on it. Never below the guess: one slow spell must cost
// one visit, not all of them (on a 60 Hz screen no rung shows the headroom to climb back).
// tier3: the earlier keys hold rungs stored from such spells and from CPU-bound frames
const key = (renderer) => `teerthfolio.tier3:${renderer}`;
export function recall(renderer) {
  try {
    const v = window.localStorage.getItem(key(renderer));
    return v !== null && /^\d$/.test(v) && Number(v) <= TOP ? Number(v) : null;
  } catch {
    return null;
  }
}
export function remember(renderer, tier) {
  try {
    window.localStorage.setItem(key(renderer), String(Math.max(tier, classify(renderer))));
  } catch {
    /* private window or blocked storage: the next visit measures again */
  }
}

// The Display picker (components/world/ui/DisplayPicker.jsx): Auto keeps the
// detection and the adaptive monitor; a fixed choice pins a rung like ?look=
// does. T1 is the weak-iGPU rung Auto lands on; T3 and T4 differ only by pixel
// budget (9 MP vs 5.2 MP), which a 1440x900 laptop never reaches, so High is T4.
export const DISPLAY = [
  { id: "auto", label: "Auto", tier: null },
  { id: "low", label: "Low", tier: 0 },
  { id: "medium", label: "Medium", tier: 2 },
  { id: "high", label: "High", tier: TOP },
];
export const displayTier = (id) => DISPLAY.find((d) => d.id === id)?.tier ?? null;

// "ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00003EA0) Direct3D11 ...)" -> "Intel(R) UHD Graphics 620"
export function gpuName(renderer = "") {
  const inner = /^ANGLE \([^,]*, (.*)\)$/.exec(renderer)?.[1] ?? renderer;
  return inner.replace(/\s*(\(0x|Direct3D|vs_\d|OpenGL|Metal|\(R\) ?$).*$/i, "").trim() || "this GPU";
}

const DISPLAY_KEY = "teerthfolio.display";
export function recallDisplay() {
  try {
    const v = window.localStorage.getItem(DISPLAY_KEY);
    return DISPLAY.some((d) => d.id === v) ? v : "auto";
  } catch {
    return "auto";
  }
}
export function rememberDisplay(id) {
  try {
    window.localStorage.setItem(DISPLAY_KEY, id);
  } catch {
    /* blocked storage: the choice holds for this visit only */
  }
}

// The monitor's verdicts: d is -1 (slow) or +1 (headroom), s is { tier, cap, squeeze, dpr, lost, cpuBound }, averages drei's
// samples of the window. Returns the next state. A rung that failed is not tried again this visit (cap): each failed try
// is a visible hitch and a burst of new shaders. Below T0 the pixel budget itself shrinks (squeeze), down to T0's DPR floor.
// A step down that drew fewer pixels (dpr fell) tests the CPU. When it did not buy frames the CPU is the limit: give the rung back and stop stepping down.
export function judge(s, d, averages, now) {
  const fps = [...averages].sort((a, b) => a - b)[averages.length >> 1]; // the median: one hitch must not decide
  if (d < 0) {
    if (s.cpuBound) return s;
    // only the verdict right after the step tests it (lost.at: when the monitor started watching again)
    if (s.lost && now - s.lost.at < 15000 && fps < s.lost.fps * 1.1 && s.dpr < s.lost.dpr) return { ...s, tier: s.lost.tier, cap: s.lost.tier, squeeze: s.lost.squeeze, cpuBound: true };
  }
  const lost = d < 0 ? { tier: s.tier, squeeze: s.squeeze, dpr: s.dpr, fps } : null;
  if (s.tier === 0 && (d < 0 || s.squeeze < 1)) {
    const squeeze = Math.min(1, Math.max(0.5, d < 0 ? s.squeeze * 0.8 : s.squeeze / 0.8));
    if (squeeze !== s.squeeze) return { ...s, squeeze, lost };
    if (d < 0) return s;
  }
  const tier = Math.max(0, Math.min(s.cap, s.tier + d));
  if (tier === s.tier) return s;
  return { ...s, tier, cap: d < 0 ? tier : s.cap, lost };
}

// The 30 Hz idle loop (Scene.jsx FrameGovernor) and a cutscene are not the island's frame rate.
export const judging = (frameloop, cutscene) => frameloop === "always" && !cutscene;

// Frames drawn while shaders link say nothing about the GPU: wait until the program count has held for one look and all
// are linked. Capped, so a world that never settles is still judged.
export const settled = (programs, before, waited) => waited >= 30000 || (programs.length === before && programs.every((p) => p.isReady()));
