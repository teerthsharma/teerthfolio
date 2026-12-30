"use client";

// The promenade in coral and cream tile inside a coral kerb, and the stepping stones to it and over the ford: one still mesh.

import { useMemo } from "react";
import { BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Vector3 } from "three";
import { CAUSEWAY, LEVEL, PROMENADE, SPURS, fordAt, sandAt } from "../../../../lib/world/coast";
import { heightAt } from "../../../../lib/world/terrain";
import { mat } from "../../palette";

const CORAL = new Color("#f58c75"), CREAM = new Color("#fffdf8"), KERB = new Color("#ee7a66");
const ICING = new Color("#ffead6"), PALE = new Color("#ffc4b4"), WET = new Color("#c9604f"), WHITE = new Color("#ffffff");
const HALF = PROMENADE.width / 2, KERB_WIDE = 0.25;
const MAT = mat("#ffffff", { vertexColors: true, flat: false, roughness: 0.85 });

function tiles() {
  const p = [], c = [];
  const tri = (colour, ...pts) => { for (const q of pts) { p.push(...q); c.push(colour.r, colour.g, colour.b); } };
  const curve = new CatmullRomCurve3(PROMENADE.line.map(([x, z]) => new Vector3(x, 0, z)));
  const rows = Math.round(curve.getLength() / 0.45), LANES = 8, lane = PROMENADE.width / LANES;
  const at = (u, o) => {
    const q = curve.getPointAt(u), t = curve.getTangentAt(u);
    const x = q.x + t.z * o, z = q.z - t.x * o;
    return [x, heightAt(x, z) + 0.035, z];
  };
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < LANES; j++) {
      const u0 = (i + 0.08) / rows, u1 = (i + 0.92) / rows, o0 = -PROMENADE.width / 2 + j * lane + 0.03, o1 = o0 + lane - 0.06;
      const colour = (i + j) % 2 ? CORAL : CREAM;
      tri(colour, at(u0, o0), at(u1, o0), at(u0, o1));
      tri(colour, at(u0, o1), at(u1, o0), at(u1, o1));
    }
  for (let i = 0; i < rows; i++) // the kerb, unbroken down both sides
    for (const [o0, o1] of [[-HALF - KERB_WIDE, -HALF], [HALF, HALF + KERB_WIDE]]) {
      const u0 = i / rows, u1 = (i + 1) / rows;
      tri(KERB, at(u0, o0), at(u1, o0), at(u0, o1));
      tri(KERB, at(u0, o1), at(u1, o0), at(u1, o1));
    }
  for (const [u, sign] of [[0, -1], [1, 1]]) { // and a half-disc at each end: a coral centre in two rings of wedges
    const q = curve.getPointAt(u), t = curve.getTangentAt(u), heading = Math.atan2(-t.z * sign, t.x * sign);
    const rim = (k, r) => {
      const a = heading + (k / 14 - 0.5) * Math.PI, x = q.x + r * Math.cos(a), z = q.z - r * Math.sin(a);
      return [x, heightAt(x, z) + 0.035, z];
    };
    for (let k = 0; k < 14; k++) {
      tri(CORAL, rim(k, 0), rim(k, HALF / 3 - 0.03), rim(k + 1, HALF / 3 - 0.03));
      for (const ring of [1, 2]) {
        const r0 = (ring * HALF) / 3 + 0.03, r1 = ((ring + 1) * HALF) / 3 - 0.03;
        const g0 = (0.03 * 14) / (Math.PI * r0), g1 = (0.03 * 14) / (Math.PI * r1); // the joint, in segments
        const colour = (k + ring) % 2 ? CORAL : CREAM;
        tri(colour, rim(k + g0, r0), rim(k + g1, r1), rim(k + 1 - g1, r1));
        tri(colour, rim(k + g0, r0), rim(k + 1 - g1, r1), rim(k + 1 - g0, r0));
      }
      tri(KERB, rim(k, HALF), rim(k, HALF + KERB_WIDE), rim(k + 1, HALF + KERB_WIDE));
      tri(KERB, rim(k, HALF), rim(k + 1, HALF + KERB_WIDE), rim(k + 1, HALF));
    }
  }
  // round stones: a top, then rings down and out from it, each [radius, height, colour]
  const stone = (x, z, top, r, colour, rings) => {
    const rim = (k, q, y) => [x + q * Math.cos(k * 0.628), y, z - q * Math.sin(k * 0.628)];
    for (let k = 0; k < 10; k++) tri(colour, [x, top, z], rim(k, r, top), rim(k + 1, r, top));
    let [q0, y0] = [r, top];
    for (const [q1, y1, band] of rings) {
      for (let k = 0; k < 10; k++) {
        tri(band, rim(k, q0, y0), rim(k, q1, y1), rim(k + 1, q0, y0));
        tri(band, rim(k + 1, q0, y0), rim(k, q1, y1), rim(k + 1, q1, y1));
      }
      [q0, y0] = [q1, y1];
    }
  };
  // a spur's stone, its top just clear of the ground: coral on sand, cream in a coral rim on snow
  const flag = (x, z, colour) => {
    const top = Math.max(heightAt(x, z), LEVEL) + 0.045;
    if (sandAt(x, z) < 0.5) stone(x, z, top, 0.32, ICING, [[0.39, top, CORAL], [0.39, top - 0.12, KERB]]);
    else stone(x, z, top, 0.38, colour, [[0.38, top - 0.12, colour]]);
  };
  // the ford's stand up out of the water: a pale bevel, a wet band at the waterline, sides to the bed and a foam ring
  const [[ax, az], [bx, bz]] = CAUSEWAY;
  for (let i = 0; i < 8; i++) {
    const f = i / 7, side = (i % 2 ? 1 : -1) * 0.22;
    const x = ax + (bx - ax) * f + side, z = az + (bz - az) * f, colour = i % 2 ? CORAL : CREAM;
    const top = LEVEL + 0.12, bed = Math.min(heightAt(x, z), LEVEL) - 0.03;
    stone(x, z, top, 0.45, colour, [[0.55, top - 0.05, i % 2 ? PALE : WHITE], [0.55, LEVEL + 0.03, colour], [0.55, LEVEL - 0.03, WET], [0.55, bed, KERB]]);
    for (let k = 0; k < 10; k++) {
      const foam = (j, q) => [x + q * Math.cos(j * 0.628), LEVEL + 0.012, z - q * Math.sin(j * 0.628)];
      tri(WHITE, foam(k, 0.57), foam(k, 0.68), foam(k + 1, 0.57));
      tri(WHITE, foam(k + 1, 0.57), foam(k, 0.68), foam(k + 1, 0.68));
    }
  }
  // the spurs, clear of the kerb and of the ford's own stones
  const along = curve.getSpacedPoints(200);
  const off = (x, z) => fordAt(x, z) < 0.5 && Math.min(...along.map((q) => Math.hypot(q.x - x, q.z - z))) > HALF + KERB_WIDE + 0.35;
  for (const { from, bends = [], to, gap = 0.4 } of SPURS) {
    const line = [from, ...bends, to];
    const path = new CatmullRomCurve3(line.map(([x, z]) => new Vector3(x, 0, z))), length = path.getLength();
    for (let s = gap, n = 0; s < length; s += 1.4) {
      const q = path.getPointAt(s / length), t = path.getTangentAt(s / length), side = n % 2 ? 0.12 : -0.12; // laid by hand: left, right
      const x = q.x + t.z * side, z = q.z - t.x * side;
      if (off(x, z)) flag(x, z, n++ % 2 ? KERB : CORAL);
    }
  }
  const g = new BufferGeometry().setAttribute("position", new Float32BufferAttribute(p, 3)).setAttribute("color", new Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  return g;
}

export default function Promenade() {
  const geo = useMemo(tiles, []);
  return <mesh name="coast-promenade" geometry={geo} material={MAT} receiveShadow />;
}
