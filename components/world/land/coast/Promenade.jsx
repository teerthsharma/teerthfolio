"use client";

// The promenade in coral and cream tile, and the stepping stones of the ford: one still mesh.

import { useMemo } from "react";
import { BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Vector3 } from "three";
import { CAUSEWAY, PROMENADE } from "../../../../lib/world/coast";
import { heightAt } from "../../../../lib/world/terrain";
import { mat } from "../../palette";

const CORAL = new Color("#f58c75"), CREAM = new Color("#fdf0d5");
const MAT = mat("#ffffff", { vertexColors: true, flat: false, roughness: 0.85 });

function tiles() {
  const p = [], c = [];
  const tri = (colour, ...pts) => { for (const q of pts) { p.push(...q); c.push(colour.r, colour.g, colour.b); } };
  const curve = new CatmullRomCurve3(PROMENADE.line.map(([x, z]) => new Vector3(x, 0, z)));
  const rows = Math.round(curve.getLength() / 0.9), LANES = 4, lane = PROMENADE.width / LANES;
  const at = (u, o) => {
    const q = curve.getPointAt(u), t = curve.getTangentAt(u);
    const x = q.x + t.z * o, z = q.z - t.x * o;
    return [x, heightAt(x, z) + 0.035, z];
  };
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < LANES; j++) {
      const u0 = (i + 0.04) / rows, u1 = (i + 0.96) / rows, o0 = -PROMENADE.width / 2 + j * lane + 0.03, o1 = o0 + lane - 0.06;
      const colour = (i + j) % 2 ? CORAL : CREAM;
      tri(colour, at(u0, o0), at(u1, o0), at(u0, o1));
      tri(colour, at(u0, o1), at(u1, o0), at(u1, o1));
    }
  const [[ax, az], [bx, bz]] = CAUSEWAY;
  for (let i = 0; i < 6; i++) { // round stones, their tops just clear of the water
    const f = i / 5, side = (i % 2 ? 1 : -1) * 0.22, x = ax + (bx - ax) * f + side, z = az + (bz - az) * f;
    const rim = (k, y) => [x + 0.44 * Math.cos(k * 0.628), y, z - 0.44 * Math.sin(k * 0.628)];
    const colour = i % 2 ? CORAL : CREAM;
    for (let k = 0; k < 10; k++) {
      tri(colour, [x, -0.02, z], rim(k, -0.02), rim(k + 1, -0.02));
      tri(colour, rim(k, -0.02), rim(k, -0.12), rim(k + 1, -0.02));
      tri(colour, rim(k + 1, -0.02), rim(k, -0.12), rim(k + 1, -0.12));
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
