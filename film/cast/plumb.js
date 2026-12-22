// PLUMB, an original character worn by the seal: the dividing line made person. A tall flat-topped indigo crest shaved at the
// sides, violet eyes, the gold line down the brow, a hot magenta coat with a chartreuse lining, and the plumb line itself.
import { mix } from "../painter.js";
import { CX, hash, turn } from "./seal-head.js";
import { head } from "./plumb-head.js";
import { arm, ARMS, barrel, belly, belt, cape, coatBack, collar, DROP, FOOT, hand, INK, legs, plumbLine, RIM, shoulders, skirts, stub, TORSO, torso, tube } from "./plumb-body.js";

export { barrel, DROP, FOOT, GOLD, INK, LIME, MAG, NIGHT, RIM, hand, plumbLine } from "./plumb-body.js";
export { HAIR, head, VIOLET } from "./plumb-head.js";
export { CX, turn };
export const POSES = Object.keys(ARMS);
// the camera that stands the soles at (x, y) with the whole figure h sheet px tall
export const framing = (x, y, h) => { const zoom = h / 1400; return { x: 640 - (x - 640) / zoom, y: FOOT - (y - 360) / zoom, zoom }; };

// ---- the figure ------------------------------------------------------------------------------------------------------------------
const LEAN = { rest: 0, drop: -0.045, point: -0.07, finger: 0.06, barrage: 0.11, wind: -0.1, after: 0.02, flick: 0.1, cock: -0.05, follow: 0.12, release: -0.03 };
const HEADSET = { rest: {}, drop: { view: "quarter" }, point: { view: "quarter" }, finger: { yaw: -0.1, pitch: -0.02 }, barrage: { yaw: -0.04 }, wind: { view: "quarter", expression: "shout", jaw: 0.6 }, after: { view: "side", flip: true }, flick: { yaw: -0.1, expression: "shout", jaw: 0.5 }, cock: { yaw: 0.22, expression: "power" }, follow: { yaw: -0.2, expression: "shout", jaw: 0.8 }, release: { view: "quarter" } };
const FLICKS = ["finger", "flick", "cock", "follow"];
// the head is big and sits straight on the shoulders, no neck: a seal
export const HEAD_K = 1.38;
export const place = (x, y) => [640 + (x - 640) * HEAD_K, 400 + DROP + (y - 400) * HEAD_K];
// the upper body tips about the hips
const lean = (a) => (x, y) => { const c = Math.cos(a), s = Math.sin(a), u = x - 640, v = y - 780; return [640 + u * c - v * s, 780 + u * s + v * c]; };

// where a point of the pinch or the fingertip lands on the sheet, before the camera: hand (px, py) of the pose's right arm
export function handPoint(pose, px, py) {
  const [, , [x, y], , ang, size] = ARMS[pose].R, c = Math.cos(ang), s = Math.sin(ang), k = size * 1.12;
  return barrel(...lean(LEAN[pose])(x + k * (c * px - s * py), y + k * (s * px + c * py)));
}
// the thumb of the pinch, drawn again after the cord so that the cord is held, not crossed over
export function thumb(P, pose = "drop", o = {}) {
  const [, , [x, y], , ang, size] = ARMS[pose].R;
  P.with(barrel, () => P.with(lean(LEAN[pose]), () => hand(P, "pinch", x, y, ang, size * 1.12, { thumb: true, rim: o.rim })));
}
// options: pose (rest, drop, point, finger, flick, barrage, wind, after), crop ("full" or "bust"), outline (sheet px, for a small figure),
// t, wind, glow, rim, expression, view, flip, yaw, pitch, roll (head; each pose has its own default), small (the head for a
// figure under 600 px), line (false: no plumb line), drop (cord length), fly (how wide the coat spreads), noHead,
// gust (lapels stirring), twist (-1..1, the barrage's trunk and head), swing (the coat seen from behind)
export function figure(P, o = {}) {
  const { pose = "drop", crop = "full", outline = 0, t = 0, glow = 1, noHead, line = pose === "drop" || pose === "wind", fly = 0.86, small, twist = 0, swing = 0, breath = 0 } = o, A = ARMS[pose];
  const full = crop === "full", breathe = 1.8 * Math.sin(t * 2.1), tip = lean(LEAN[pose] + 0.13 * twist), q = { ...o, fly };
  const body = (draw) => P.with(barrel, () => P.with(tip, draw)), trunk = (draw) => P.with(belly, () => P.with(tip, draw));
  const rarm = () => body(() => arm(P, "R", A.R, FLICKS.includes(pose) ? { ...q, heavy: true } : q));
  const face = () => {
    if (noHead) return;
    const k = small ? 1.1 : 1, turned = twist ? { yaw: 0.34 * twist, roll: -0.08 * twist } : {};
    P.with((x, y) => barrel(...tip(x, y - DROP)), () => P.with((x, y) => place(640 + (x - 640) * k, 392 + (y - 392) * k), () => head(P, { ...HEADSET[pose], ...turned, ...o, dy: breathe - breath + (o.dy ?? 0) })));
  };
  if (outline) for (const p of silhouette(pose, fly)) P.fill(p, { col: INK, ink: INK, inkW: outline });
  const behind = pose === "after";
  if (!behind) trunk(() => coatBack(P, q));
  if (full) legs(P, pose, o);
  if (pose === "barrage") volley(P, t, { rim: o.rim ?? RIM, back: true, tip });
  if (behind) { rarm(); trunk(() => P.with((x, y) => [x + swing * Math.max(0, y - 520) * 0.42, y - Math.abs(swing) * Math.max(0, y - 800) * 0.2], () => cape(P, { ...q, front: o.view !== "side" }))); body(() => collar(P, o)); }
  else { trunk(() => P.with((x, y) => [x + (x - 640) * breath * 0.004, y - breath * Math.max(0, Math.min(1, (780 - y) / 300))], () => { skirts(P, q); torso(P, o); belt(P, o); })); body(() => P.with((x, y) => [x, y - breath], () => collar(P, o))); }
  face();
  if (pose !== "barrage") body(() => arm(P, "L", A.L, q));
  body(() => shoulders(P));
  // the cord falls true whatever the body does
  if (line) { const [x, y] = handPoint(pose, pose === "wind" ? 0 : 26, pose === "wind" ? -120 : -128); plumbLine(P, x, y, o.drop ?? (full ? Math.max(60, FOOT - 160 - y) : 380), { glow }); }
  if (pose === "drop") { rarm(); if (line) thumb(P, pose, o); }
  else if (pose !== "barrage" && pose !== "after") rarm();
  // the epaulette lies over the root of a raised sleeve
  if (pose === "barrage") volley(P, t, { rim: o.rim ?? RIM, tip });
  if (pose === "barrage" || FLICKS.includes(pose)) body(() => shoulders(P, o.sway));
}

// the barrage, drawn on twos: each drawing two huge foreshortened fists coming at the lens, each on its own shoulder, and
// behind the body the rest of the blows as faded smears. Wrists in figure space; [side of the shoulder, x, y, size]
const BEATS = [
  [[-1, 130, 790, 5.2], [1, 1170, 240, 3.9]],
  [[1, 960, 830, 5.6], [-1, 60, 350, 3.9]],
  [[-1, 20, 230, 4.8], [1, 1180, 720, 4.5]],
  [[1, 1250, 420, 5.3], [-1, 270, 850, 4.3]],
];
export const TWIST = [-0.8, 0.9, -0.45, 0.7];
function lead(P, [sx, sy], m, x, y, s, rim) {
  const dx = x - sx, dy = y - sy, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
  const at = (u, side = 0) => [mix(sx, x, u) + nx * side, mix(sy, y, u) + ny * side];
  // thick at its own shoulder, pinched at the elbow, wide at the wrist: it is coming this way
  const sleeve = tube([[...at(0), 74], [...at(0.45), 13 * s + 16], [...at(1), 29 * s]]);
  P.fill(sleeve, { col: "#f2167f", col2: "#8c0858", grad: [x, y, sx, sy], hard: 0.55, ink: INK, inkW: 8, rim, rimW: 10, shade: "#560448", shadeW: 11 * s, light: [-0.4, -0.9] });
  P.line([at(0.2, 20), at(0.6, 8 * s), at(0.9, 14 * s)], [0, 16, 0], "#ff72bd", { clip: sleeve });
  P.fill(tube([[...at(0.82), 27 * s], [...at(1.02), 36 * s]]), { col: "#c4f21c", col2: "#72a80c", grad: [x, y, sx, sy], ink: INK, inkW: 7, shade: "#2e5212", shadeW: 7 * s, light: [-0.4, -0.9] });
  for (const d of [-1, 1]) P.line([at(0.3, d * (40 * s + 40)), at(1, d * (40 * s + 64))], [0, 9, 0], "#ffffff");
  hand(P, "fist", x + ux * 8 * s, y + uy * 8 * s, Math.atan2(uy, ux) + Math.PI / 2, s, { mirror: m < 0, rim, heavy: true });
}
export function volley(P, t, o = {}) {
  const { rim = RIM, back = false, tip = (x, y) => [x, y] } = o, n = Math.floor(t * 12 + 1e-6), beat = BEATS[n % 4];
  const root = (m) => barrel(...tip(640 + m * 190, 440));
  if (!back) { for (const [m, x, y, s] of [...beat].sort((a, b) => a[3] - b[3])) lead(P, root(m), m, x + 40 * (hash(n + x) - 0.5), y + 40 * (hash(n + y) - 0.5), s, rim); return; }
  for (let i = 0; i < 4; i++) {
    const m = i % 2 ? 1 : -1, [sx, sy] = root(m), a = [-0.75, -0.1, 0.45, -0.35][(i + n) % 4] + 0.3 * hash(n * 7 + i), r = 620 + 220 * hash(n * 3 + i + 9);
    const ux = m * Math.cos(a), uy = Math.sin(a), at = (u, side) => [sx + ux * r * u - uy * side, sy + uy * r * u + ux * side];
    P.fill([[...at(0, 40), 1], [...at(0.6, 80)], [...at(1, 130), 1], [...at(1.08, 0)], [...at(1, -130), 1], [...at(0.6, -80)], [...at(0, -40), 1]], { col: "#f2167f", col2: "#8c0858", grad: [...at(1, 0), sx, sy], hard: 0.4, a1: 0.5 });
    for (let j = 0; j < 4; j++) { const d = -90 + j * 60; P.line([at(0.3, d * 0.5), at(1.2, d * 1.5)], [0, 12, 0], j % 2 ? "#ffffff" : "#c4f21c", { a1: 0.75 }); }
  }
}

// ---- silhouettes -----------------------------------------------------------------------------------------------------------------
// the whole figure as flat shapes, for silhouettes and for the heavy outline a small figure needs. k: the head's scale (1.1 small)
export function silhouette(pose = "drop", fly = 0.86, k = 1) {
  const A = ARMS[pose], tip = lean(LEAN[pose]);
  const bent = (q, map = barrel) => q.map((p) => [...map(...tip(p[0], p[1])), p[2] ?? 0]);
  const headShape = [[548, 130], [500, 68], [480, 14, 1], [528, -30, 1], [782, -59, 1], [820, -22, 1], [782, 52], [760, 130], [790, 260], [780, 320], [726, 368], [640, 384], [554, 368], [500, 320], [490, 260], [520, 130]];
  const onHead = headShape.map((p) => { const [x, y] = place(640 + (p[0] - 640) * k, 392 + (p[1] - 392) * k); return [...barrel(...tip(x, y - DROP)), p[2] ?? 0]; });
  const coat = [[514, 390, 1], [384, 394, 1], [368, 444], [462, 560], [474, 760], [330, 1090, 1], [500, 1150, 1], [590, 900], [640, 780], [712, 900], [890, 1070], [1070, 1120, 1], [1010, 1010], [1130, 940, 1], [850, 850], [806, 740], [820, 560], [912, 444], [896, 394, 1], [766, 390, 1], [720, 340], [560, 340]].map(([x, y, c]) => [y > 760 ? 640 + (x - 640) * fly : x, y, c]);
  const limbs = (pose === "barrage" ? [] : Object.values(A)).map(([s, e, w]) => bent(tube([[...s, 58], [...e, 44], [...w, 34]])));
  const stand = ["L", "R"].flatMap((side) => { const { leg, foot } = stub(pose, side); return [leg, foot]; });
  return [bent(coat, belly), bent(TORSO, belly), onHead, ...limbs, ...stand];
}
