// The change from the pup to HALCYON. The first drawing is the plate's own pup, traced; after it the fighter's head, ink and cel tones,
// blue flippers that lengthen into arms, a body that stretches into the pear torso, then the knot and the wrap.
import { mix, mixc } from "../painter.js";
import { smooth } from "../fx.js";
import { FUR, INK, oval, pen, tube } from "./halcyon-rig.js";
import { head, neckBack, neckFront } from "./halcyon-head.js";
import { SKULL } from "./seal-head.js";
import { armhole, belt, flap, hand, hips, leg, torso } from "./halcyon.js";

const BLUE = "#5d86cc", RIM = "#ffcbe8";
// the pup of the plate, on the head's sheet for a figure at PUP with k 0.3; then the standing drawing, point for point
const BODY = [[[590, 985], [667, 955], [752, 970], [826, 1020], [858, 1085], [824, 1135], [745, 1152], [655, 1150], [585, 1116], [562, 1048]],
  [[570, 432], [640, 404], [710, 432], [780, 486], [756, 650], [764, 790], [700, 830], [580, 830], [516, 790], [524, 650]]];
const FLIPPER = [[[600, 1030], [500, 1030], [420, 1085]], [[745, 1040], [815, 1080], [858, 1140]]];
const ARM = [[[530, 484], [420, 596], [412, 728]], [[750, 484], [860, 596], [868, 728]]];
const TAIL = [[[610, 1120], [545, 1148], [478, 1136]], [[710, 1115], [780, 1146], [852, 1128]]];
const LEG = [[[584, 776], [558, 930], [528, 1088]], [[696, 776], [722, 930], [752, 1088]]];
const two = (a, b, u) => a.map(([x, y], i) => [mix(x, b[i][0], u), mix(y, b[i][1], u)]);

// the pup exactly as the plate shows it, on the frame's own sheet: the drawing the change leaves from and comes back to
function pup(P) {
  const line = "#27505c", fin = { col: "#4f82bc", ink: line, inkW: 2 };
  P.fill(tube([[604, 608], [584, 608], [561, 615]], [10, 17, 0]), fin);
  P.fill(oval(668, 603, 30, 36, 14, -0.5), { col: "#cfe0e6", ink: line, inkW: 2 });
  P.fill(oval(640, 588, 47, 45, 22), { col: "#f3f1d6", col2: "#8ab8e2", grad: [640, 578, 640, 545], ink: line, inkW: 2.2 });
  P.fill(tube([[665, 628], [684, 650], [704, 668]], [15, 22, 12], 9, true), fin);
  for (const [x, y] of [[616, 594], [665, 596]]) { P.fill(oval(x, y, 9.5, 7.5, 12), { col: "#1f4a34" }); P.fill(oval(x + 3, y - 3, 2.4), { col: "#ffffff" }); }
  for (const [x, y] of [[607, 609], [672, 611]]) { P.fill(oval(x, y, 9, 8, 10), { col: "#f6f1e6" }); P.fill(oval(x, y, 5.5, 5, 10), { col: "#f5a6a0" }); }
  P.fill(oval(641, 612, 18, 13, 14), { col: "#f4dca6" });
  P.line([[625, 610], [630, 619], [641, 614], [652, 619], [657, 610]], [2.4, 3.4, 2.4], line);
  P.fill(oval(641, 601, 5, 4, 8), { col: "#1f4a34" });
}
// u 0: the pup; u 1 is the figure itself, which the caller draws
export function morph(P, u, { x = 640, y = 668, k = 0.3, t = 0 } = {}) {
  if (u < 0.1) return pup(P);
  const v = smooth(0, 1, u), up = 1 - (1 - u) ** 2;
  const cx = mix(667, 640, up), cy = mix(842, 302, up), hs = mix(1.14, 1, up), neck = [cx, cy + mix(156, 98, up) * hs], hip = [640, mix(1085, 768, up)];
  const Q = pen(P, { k });
  const fur = mixc("#e9eefb", FUR.base, v), limb = mixc(BLUE, FUR.base, smooth(0.15, 0.6, u));
  const skin = { col: fur, ink: INK, inkW: 4.6, shade: FUR.shade, shadeW: 46, rim: RIM, rimW: 10 };
  const fin = { ...skin, col: limb, shade: mixc("#3c5a9a", FUR.shade, v), shadeW: 24 };
  Q.with((px, py) => [x + (px - 640) * k, y + (py - 1130) * k, k], () => {
    const H = { open: 0, brow: -4, hair: u < 0.1 ? 0 : u, rim: RIM, t, noTail: true };
    const onHead = (draw) => Q.with((px, py) => [cx + (px - 640) * hs, cy + (py - 244) * hs, hs], draw);
    if (u > 0.1) onHead(() => head(Q, { ...H, noTail: false }));
    // tail flippers, then legs that grow out of them, dressed as soon as the trunk is
    if (u < 0.45) for (const m of TAIL) Q.fill(tube(m, [70, 60, 36], 9, true), fin);
    if (u > 0.1) LEG.forEach((l, i) => {
      const p = two(TAIL[i], l, smooth(0.1, 0.75, u));
      if (u > 0.45) leg(Q, hip[0], hip[1], p[1], p[2], i ? 1 : -1, RIM);
      else Q.fill(tube(p, [140, 100, 52]), { ...fin, col: mixc(BLUE, FUR.base, smooth(0.1, 0.75, u)) });
    });
    // the flippers are rooted under the body, so their joints never show
    const arms = () => FLIPPER.forEach((f, i) => {
      const s = i ? 1 : -1, q = two(f, ARM[i], up), end = q[2], root = [mix(q[0][0], cx, 0.35), q[0][1] + 20];
      // a rounded paddle, rooted inside the body, that thins into an arm
      Q.fill(tube([root, ...q], [mix(90, 78, v), mix(112, 100, v), mix(96, 68, v), mix(46, 50, v)], 9, true), fin);
      if (u >= 0.45) hand(Q, { x: end[0], y: end[1], ang: s < 0 ? 3.3 : 2.98, grip: "open", mirror: s < 0, rim: RIM, s: 0.95 * smooth(0.3, 0.85, u) + 0.05 });
    });
    if (u < 0.45) arms();
    const body = two(BODY[0], BODY[1], up);
    Q.fill(body, skin);
    Q.fill(oval(mix(690, 640, up), mix(1060, 640, up), 80, mix(62, 170, up), 14), { col: FUR.pale, clip: body, soft: 14 });
    if (u > 0.45) {
      hips(Q, hip, RIM);
      torso(Q, neck, hip, RIM);
    }
    if (u >= 0.75) { flap(Q, hip, RIM, { t, wind: 2 }); belt(Q, hip, { t, wind: 2 }); }
    onHead(() => {
      if (u > 0.35) neckBack(Q, {}, RIM);
      head(Q, H);
      if (u > 0.35) neckFront(Q, {});
      // the pup's own colouring, washing out as it grows: a blue crown and two pink cheeks
      if (u < 0.6) {
        const a = 1 - smooth(0.15, 0.6, u);
        if (u < 0.1) Q.fill([[470, 80], [810, 80], [810, 196], [720, 164], [640, 150], [560, 164], [470, 196]], { col: "#a9c4ee", clip: SKULL, a1: a, soft: 16 });
        for (const s of [-1, 1]) Q.fill(oval(640 + s * 100, 262, 32, 21, 12), { col: "#ff9fc0", a1: 0.8 * a, soft: 7 });
      }
    });
    // flippers lengthen into arms, the hand forming at the end
    if (u >= 0.45) { arms(); for (const s of [-1, 1]) armhole(Q, neck, 132, s); }
  });
}
