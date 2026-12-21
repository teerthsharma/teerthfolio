// The stage a scene draws on: an oversampled paint target, the painter, the air, the photography.
import { GL } from "./gl.js";
import { Painter } from "./painter.js";
import { Post } from "./post.js";
import * as SKY from "./sky.js";
import { rgb } from "./painter.js";

// sheet camera: look at (x, y) with a zoom and a roll
export function camera({ x = 640, y = 360, zoom = 1, roll = 0, sx = 0, sy = 0 } = {}) {
  const c = Math.cos(roll) * zoom, s = Math.sin(roll) * zoom;
  return [c, s, 0, -s, c, 0, 640 + sx - (c * x - s * y), 360 + sy - (s * x + c * y), 1];
}

export class Film {
  constructor(canvas, W, H, ss = 2) {
    canvas.width = W; canvas.height = H;
    this.g = new GL(canvas);
    this.paint = this.g.target(W * ss, H * ss);
    this.P = new Painter(this.g);
    this.post = new Post(this.g, W, H);
    this.air = Object.fromEntries(Object.entries(SKY).filter(([k]) => k !== "HEAD").map(([k, src]) => [k, this.g.pass(src)]));
    this.images = {};
  }
  // boil goes back to 0, so that a frame painted alone is the frame of a full bake
  begin(col = [0, 0, 0, 1]) { this.P.boil = 0; this.g.clear(this.paint, col); }
  // a full-frame layer. cam: { x, y, zoom } the same way the painter's camera reads it
  sky(mode, { t = 0, tex = null, a = "#ff0000", aa = 1, b = [0, 0, 0, 0], k = 1, x = 640, y = 360, zoom = 1, blend = null } = {}) {
    const B = typeof b === "string" ? [...rgb(b), 1] : b;
    this.g.draw(this.air[mode], this.paint, { uT: t, uK: k, uA: [...rgb(a), aa], uB: B, uCam: [x - 640 - this.jolt[0] / zoom, y - 360 - this.jolt[1] / zoom, zoom], ...(tex && { uTex: tex }) }, blend);
  }
  // a scene's own full-frame layer: GLSL after sky.js's HEAD (sheet(), uT, uK, uA, uB and the noise are there), then sky(name, ...)
  shader(name, body) { this.air[name] = this.g.pass(SKY.HEAD + body); }
  // jolt: this frame's camera shake, in sheet px, felt by every layer
  jolt = [0, 0];
  cels(draw, cam) { draw(this.P); this.P.flush(this.paint, camera({ sx: this.jolt[0], sy: this.jolt[1], ...cam })); }
  // the plates of a dock (scripts/film-plates.mjs), eight drawings a second
  async loadPlates(dock, n = 24) {
    this.plates = await Promise.all(Array.from({ length: n }, async (_, i) => {
      const img = new Image(); img.src = `./plates/${dock}/${String(i).padStart(2, "0")}.jpg`; await img.decode();
      return this.g.image(img);
    }));
  }
  plate(t) { return this.plates[Math.floor(t * 8) % this.plates.length]; }
  end(o) { this.post.run(this.paint, o); }
}
