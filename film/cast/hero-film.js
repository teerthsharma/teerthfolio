// The parts every hero film shares: the pup under a beam, the silhouette that rises, the eye close-up, the last look, and the scene module itself.
import { outBack, outCubic, inCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { CLEAN, flat, homeward, hush, lens, loadKit, LOOK, motes, nth, rays, SHEET } from "./hero-kit.js";
import { turn } from "./seal-head.js";

export const NIGHT = "#08061c";
// a character from the parody heads, with its head turned by o; o.over draws on the turned head
export const wear = (M) => ({ rim: M.rim, body: (P) => M.body(P), head: (P, o = {}) => P.with(turn(o), () => { M.head(P, { rim: M.rim, ...o }); o.over?.(P); }) });
export const cards = (F, bg, fg, seed, r0 = 240, x = 640, y = 330, w = 0.022) => F.cels((P) => { P.fill(SHEET, { col: bg, wob: 0 }); rays(P, x, y, 72, r0, fg, seed, w); });
export const kick = (t, t0, k = 0.6, d = 8) => (t >= t0 ? k * Math.exp(-(t - t0) * d) : 0);

// 0 to 1.95: the island goes dark round the pup, mark(P, g, Y) draws at its feet, a beam takes it
export function open(F, t, { pup, tint, beam = [1.4, 1.4, 1.6], mark }) {
  const cam = lens(pup, smooth(0.35, 1.3, t), 2.5), g = smooth(0.4, 0.9, t), u = ramp(1.3, 2.0, t), Y = pup[1] + 36;
  hush(F, t, pup, tint, 0.92 * smooth(0.5, 1.4, t), cam);
  if (!g) return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  F.cels((P) => { mark?.(P, g, Y); if (u > 0) P.fill([[pup[0] - 60 - 90 * u, Y], [pup[0] - 60, -80], [pup[0] + 60, -80], [pup[0] + 60 + 90 * u, Y]], { col: beam, add: 1, soft: 44, a1: 0.8 * u, wob: 0 }); }, cam);
  return { bloom: 0.7 * g, knee: 0.9, vig: 0.4 * g, grain: 0.025 * g, fringe: 0.004, bars: 0.085 * smooth(1.0, 1.4, t), zoomBlur: 0.16 * inCubic(ramp(1.65, 1.95, t)), flash: smooth(1.82, 1.95, t) };
}
// 1.95 to 2.5: his shape in ink on one colour, the eyes lit
export function rise(F, t, { hero, bg, fg, eye = [2.4, 0.3, 0.2], ink = NIGHT, wind = 4, eyes = true }) {
  const u = ramp(1.95, 2.5, t), n = nth(t, 1.95);
  F.cels((P) => { P.fill(SHEET, { col: bg, wob: 0 }); rays(P, 640, 300, 60, 380, fg, n * 9, 0.02); });
  F.cels((P) => { const D = flat(P, ink); P.with((x, y) => [x, y + 440 * (1 - outBack(ramp(1.95, 2.22, t)))], () => { hero.body(D); hero.head(D, { t: twos(t), wind }); }); if (eyes && n >= 3) for (const s of [-1, 1]) P.fill([[640 + s * 34, 214, 1], [640 + s * 62, 196], [640 + s * 94, 192, 1], [640 + s * 70, 213]], { col: eye, wob: 0 }); }, { x: 640, y: 300, zoom: mix(0.96, 1.06, u) });
  return { bloom: 0.2, vig: 0.1, grain: 0.05, bars: 0.085, flash: 1 - smooth(1.95, 2.08, t) };
}
// one eye fills the frame
export function eye(F, t, { t0, t1, hero, bg, fg, x = 590, y = 208, o = {} }) {
  const u = ramp(t0, t1, t);
  F.cels((P) => { P.fill(SHEET, { col: bg, wob: 0 }); rays(P, 640, 360, 44, 420, fg, nth(t, t0) * 5, 0.02); });
  F.cels((P) => { hero.body(P); hero.head(P, { t: twos(t), pitch: 0.05, wind: 3, ...o }); }, { x, y, zoom: mix(4.0, 4.8, outCubic(u)), roll: -0.04 });
  return { ...LOOK, bars: 0.15, bloom: 0.45, zoomBlur: 0.1 * Math.exp(-(t - t0) * 18) };
}
// 14.9 to 16: the last calm look, over a place already drawn
export function still(F, t, { hero, t0 = 14.9, x = 600, y = 266, z = 1.14, mote = [1, 1, 1], o = {} }) {
  const u = ramp(t0, 16, t);
  F.cels((P) => { hero.body(P); hero.head(P, { t: twos(t), yaw: -0.14, pitch: 0.03, dy: 3, open: 0.84, wind: 3, ...o }); }, { x, y, zoom: mix(z, z + 0.12, outCubic(u)), roll: 0.02 });
  motes(F, t, mote, 40);
  return { ...LOOK, flash: Math.max(0.5 * (1 - smooth(t0, t0 + 0.15, t)), smooth(15.88, 16, t)) };
}
export const home = (F, t, { hero, pup, ...o }) => homeward(F, t, { t0: 16, pup, draw: (D, { t: d }) => { hero.body(D); hero.head(D, { t: d, wind: 3 }); }, ...o });
// the scene module of a dock: `export const dur = 18; export const { fps, load, draw } = film(...)`; film-server.mjs reads dur from the source
export function film(dock, { back = 17.2, shots, hits, quiet = 14.9, air }) {
  const S = [...shots, [back, (F, t) => { F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return CLEAN; }]];
  return { fps: 24, async load(F) { loadKit(F); air?.(F); await F.loadPlates(dock); },
    draw(F, t) { const [, shot] = S.findLast(([s]) => t >= s - 1e-6); F.begin(); F.jolt = t >= quiet ? [0, 0] : shake(t, hits); F.end({ t, ...shot(F, t) }); } };
}
