// The change from the pup to HALCYON, drawn with the fighter's own head, ink and cel tones: the same muzzle all the way through,
// blue flippers that lengthen into arms, a body that stretches into the pear torso, then the knot and the wrap.
import { mix, mixc } from "../painter.js";
import { smooth } from "../fx.js";
import { FUR, INK, oval, pen, tube } from "./halcyon-rig.js";
import { head, neckBack, neckFront } from "./halcyon-head.js";
import { SKULL } from "./seal-head.js";
import { belt, flap, hand, hips, leg, torso } from "./halcyon.js";

const BLUE = "#5d86cc", RIM = "#ffcbe8";
// the pup of the plate, on the head's sheet for a figure at PUP with k 0.3; then the standing drawing, point for point
const BODY = [[[590, 985], [667, 955], [752, 970], [826, 1020], [858, 1085], [824, 1135], [745, 1152], [655, 1150], [585, 1116], [562, 1048]],
  [[570, 432], [640, 404], [710, 432], [780, 486], [756, 650], [764, 790], [700, 830], [580, 830], [516, 790], [524, 650]]];
const FLIPPER = [[[545, 925], [470, 935], [392, 975]], [[745, 1010], [800, 1050], [838, 1136]]];
const ARM = [[[540, 498], [430, 590], [412, 728]], [[740, 498], [850, 590], [868, 728]]];
const TAIL = [[[790, 1100], [860, 1090], [912, 1054]], [[775, 1125], [850, 1140], [915, 1136]]];
const LEG = [[[584, 776], [558, 930], [528, 1088]], [[696, 776], [722, 930], [752, 1088]]];
const two = (a, b, u) => a.map(([x, y], i) => [mix(x, b[i][0], u), mix(y, b[i][1], u)]);

// u 0: the pup; u 1 is the figure itself, which the caller draws
export function morph(P, u, { x = 640, y = 668, k = 0.3, t = 0 } = {}) {
  const v = smooth(0, 1, u), up = 1 - (1 - u) ** 2;
  const cx = mix(667, 640, up), cy = mix(842, 244, up), hs = mix(1.14, 1, up), neck = [cx, cy + 156 * hs], hip = [640, mix(1085, 768, up)];
  const Q = pen(P, { k });
  const fur = mixc("#e9eefb", FUR.base, v), limb = mixc(BLUE, FUR.base, smooth(0.2, 0.85, u));
  const skin = { col: fur, ink: INK, inkW: 4.6, shade: FUR.shade, shadeW: 46, rim: RIM, rimW: 10 };
  const fin = { ...skin, col: limb, shade: mixc("#3c5a9a", FUR.shade, v), shadeW: 24 };
  Q.with((px, py) => [x + (px - 640) * k, y + (py - 1130) * k, k], () => {
    const H = { open: 0, brow: -4, hair: u < 0.1 ? 0 : u, rim: RIM, t, noTail: true };
    const onHead = (draw) => Q.with((px, py) => [cx + (px - 640) * hs, cy + (py - 244) * hs, hs], draw);
    if (u > 0.1) onHead(() => head(Q, { ...H, noTail: false }));
    // tail flippers, then legs that grow out of them
    if (u < 0.45) for (const m of TAIL) Q.fill(tube(m, [70, 56, 0]), fin);
    if (u > 0.1 && u < 0.75) LEG.forEach((l, i) => { const g = smooth(0.1, 0.75, u); Q.fill(tube(two(TAIL[i], l, g), [130 + 20 * g, 100, 52]), { ...fin, col: mixc(BLUE, FUR.base, g) }); });
    if (u >= 0.75) for (const [i, s] of [[0, -1], [1, 1]]) leg(Q, hip[0], hip[1], two(TAIL[i], LEG[i], up)[1], two(TAIL[i], LEG[i], up)[2], s, RIM);
    // the flippers are rooted under the body, so their joints never show
    const arms = () => FLIPPER.forEach((f, i) => {
      const s = i ? 1 : -1, q = two(f, ARM[i], up), end = q[2], root = [mix(q[0][0], cx, 0.3), q[0][1] + 16];
      Q.fill(tube([root, ...q], [mix(100, 96, v), mix(104, 86, v), mix(90, 66, v), u < 0.45 ? 0 : 42]), fin);
      if (u >= 0.45) hand(Q, { x: end[0], y: end[1], ang: s < 0 ? 3.3 : 2.98, grip: "open", mirror: s < 0, rim: RIM, s: 0.95 * smooth(0.3, 0.85, u) + 0.05 });
    });
    if (u < 0.55) arms();
    const body = two(BODY[0], BODY[1], up);
    Q.fill(body, skin);
    Q.fill(oval(mix(690, 640, up), mix(1060, 640, up), 80, mix(62, 170, up), 14), { col: FUR.pale, clip: body, soft: 14 });
    // the fighter's own chest and fur strokes, spreading as the trunk lengthens
    if (u <= 0.55) for (const s of [-1, 1]) {
      const bx = mix(690, 640, up), by = mix(1040, neck[1] + 70, up);
      Q.line([[bx + s * 8, by + 20], [bx + s * 40, by + 40], [bx + s * 84, by + 14]], [6, 5, 0], INK, { a1: 0.7 });
      for (let i = 0; i < 6; i++) { const px = bx + s * (14 + 34 * (i % 3) * 0.6), py = by + 56 + 24 * i * up + 6 * i; Q.line([[px, py], [px + s * 8, py + 20]], [5, 0], INK, { a1: 0.5 }); }
      Q.line([[bx + s * 96, by - 10], [bx + s * 112, by + 70], [bx + s * 92, by + 140]], [0, 5, 0], INK, { clip: body, a1: 0.55 });
    }
    if (u > 0.55) {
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
    if (u >= 0.55) arms();
  });
}
