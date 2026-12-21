// The Malevolent Shrine: two eaves with upturned corners, ribbed tiles, brackets, pillars, and what hangs from it.
import { mix } from "../painter.js";
import { flip, hash } from "./seal-head.js";

export function shrine(P, o = {}) {
  const { t = 0, lit = "#c0141c", dark = "#0d0406", wood = "#2c0b10", tile = "#451218", edge = "#c8262c" } = o;
  // body and pillars under the lower roof
  P.fill([[262, 236, 1], [1018, 236, 1], [1018, 440, 1], [262, 440, 1]], { col: dark, col2: "#2c070b", grad: [640, 250, 640, 440] });
  for (let i = 0; i < 9; i++) { const x = 300 + i * 85, w = 15; P.fill([[x - w, 236, 1], [x + w, 236, 1], [x + w, 440, 1], [x - w, 440, 1]], { col: wood, rim: edge, rimW: 3.4, rimDir: [x < 640 ? -1 : 1, 0], tex: 0.6 }); P.fill([[x - w - 8, 404, 1], [x + w + 8, 404, 1], [x + w + 8, 418, 1], [x - w - 8, 418, 1]], { col: "#14060a", rim: edge, rimW: 2, rimDir: [0, -1] }); }
  P.fill([[540, 262, 1], [740, 262, 1], [740, 440, 1], [540, 440, 1]], { col: lit, col2: "#3a060a", grad: [640, 440, 640, 270], tex: 0.6, soft: 6, a1: 0.75 });
  for (const y of [252, 268, 330]) P.line([[268, y], [1012, y]], [5, 5], y > 300 ? "#12050a" : wood, { rim: edge });
  // railing
  for (let i = 0; i < 38; i++) { const x = 236 + i * 21.8; P.line([[x, 346], [x, 384]], [3, 3], "#0c0407"); }
  P.line([[214, 346], [1066, 346]], [6, 6], "#1b080b"); P.line([[214, 343.5], [1066, 343.5]], [1.4, 1.4], edge, { a1: 0.8 }); P.line([[214, 384], [1066, 384]], [8, 8], "#14060a");

  const roof = (y, half, h, top, lift, z, rows) => {
    const eave = [[640 - half - 6, y - lift - 8, 1], [640 - half + 26, y - lift * 0.42 + 8], [640 - half * 0.78, y + 9], [640 - half * 0.45, y + 17], [640, y + 19], [640 + half * 0.45, y + 17], [640 + half * 0.78, y + 9], [640 + half - 26, y - lift * 0.42 + 8], [640 + half + 6, y - lift - 8, 1]];
    const crown = [[640 + half - 30, y - lift * 0.62 - 6], [640 + half * 0.72, y - h * 0.34], [640 + top * 1.12, y - h * 0.8], [640 + top, y - h, 1], [640 - top, y - h, 1], [640 - top * 1.12, y - h * 0.8], [640 - half * 0.72, y - h * 0.34], [640 - half + 30, y - lift * 0.62 - 6]];
    const q = [...eave, ...crown];
    // rafters under the eave, seen from below
    P.fill([...eave.slice(1, -1), [640 + half * 0.7, y + 34], [640, y + 44], [640 - half * 0.7, y + 34]], { col: "#120508" });
    for (let i = 0; i <= 56; i++) { const u = i / 28 - 1, x = 640 + u * half * 0.86, yy = y + 18 - 15 * u * u; P.line([[x, yy], [x - u * 16, yy + 17]], [4.5, 3], i % 2 ? "#2b0c10" : "#1b070a"); }
    P.fill(q, { col: tile, col2: "#1a070b", grad: [640, y - h, 640, y + 12], ink: "#050204", inkW: 3, tex: 0.7, rim: edge, rimW: 3, rimDir: [0, -1] });
    // tile ribs fan from the ridge to the eave
    for (let i = 0; i <= rows; i++) {
      const u = (i / rows) * 2 - 1, xe = 640 + u * half * 0.985, ye = y + 17 - 20 * u * u - lift * Math.max(0, Math.abs(u) - 0.72) * 3.2, xt = 640 + u * top * 1.02;
      P.line([[xt, y - h + 2], [mix(xt, xe, 0.36), mix(y - h, ye, 0.62)], [xe, ye]], [2, 3.4, 4.6], "#5c1a20", { clip: q });
      P.line([[xt + 1.6, y - h + 2], [mix(xt, xe, 0.36) + 2, mix(y - h, ye, 0.62)], [xe + 2.4, ye]], [1.4, 2, 2.6], "#080305", { clip: q });
      P.fill([[xe - 4, ye - 3], [xe + 4, ye - 3], [xe + 4, ye + 5], [xe - 4, ye + 5]], { col: "#4a161b", ink: "#080305", inkW: 1.4 });
    }
    P.line(eave.map((p) => [p[0], p[1]]), [2, 5, 6.5, 5, 2], "#1a0709"); P.line(eave.map((p) => [p[0], p[1] - 2.6]), [0, 1.8, 2, 1.8, 0], edge, { a1: 0.9 });
    // corner horns
    for (const m of [(p) => p, flip]) {
      P.fill(m([[640 - half - 2, y - lift + 2], [640 - half - 16, y - lift - 22, 1], [640 - half + 12, y - lift - 10], [640 - half + 34, y - lift * 0.4]]), { col: "#1a070a", rim: edge, rimW: 2.4, rimDir: [-0.4, -0.9] });
      P.fill(m([[640 - top - 6, y - h + 8], [640 - top - 26, y - h - 12], [640 - top - 14, y - h - 34, 1], [640 - top - 2, y - h - 20], [640 - top + 8, y - h - 26, 1], [640 - top + 12, y - h + 4]]), { col: "#17060a", rim: edge, rimW: 2.4, rimDir: [-0.5, -0.8] });
    }
    P.fill([[640 - top - 8, y - h + 6, 1], [640 - top, y - h - 10], [640, y - h - 5], [640 + top, y - h - 10], [640 + top + 8, y - h + 6, 1]], { col: "#23090d", rim: edge, rimW: 2.6, rimDir: [0, -1], ink: "#050204", inkW: 2 });
  };
  roof(182, 462, 128, 232, 58, 0, 74);
  roof(62, 300, 96, 150, 40, 0, 46);
  // bones and charms on cords
  for (let i = 0; i < 16; i++) {
    const x = 226 + i * 55 + 12 * hash(i), y0 = 214 - 12 * Math.abs(i / 7.5 - 1), L = 34 + 46 * hash(i + 9), s = 3 * Math.sin(t * 1.6 + i * 1.3);
    P.line([[x, y0], [x + s * 0.4, y0 + L]], [1.6, 1.6], "#0a0306");
    const cx = x + s * 0.6, cy = y0 + L;
    if (i % 3) P.fill([[cx - 5, cy], [cx + 5, cy], [cx + 7, cy + 12], [cx + 3, cy + 26, 1], [cx, cy + 20], [cx - 4, cy + 28, 1], [cx - 7, cy + 12]], { col: "#1b070a", rim: edge, rimW: 1.8, rimDir: [-1, -0.2] });
    else { P.fill([[cx - 8, cy + 2], [cx, cy - 4], [cx + 8, cy + 2], [cx + 7, cy + 11], [cx + 4, cy + 18], [cx - 4, cy + 18], [cx - 7, cy + 11]], { col: "#5b2224", ink: "#080305", inkW: 1.6 }); for (const d of [-3.4, 3.4]) P.fill([[cx + d - 2, cy + 6], [cx + d, cy + 4], [cx + d + 2, cy + 6], [cx + d, cy + 9]], { col: "#080305" }); }
  }
}
