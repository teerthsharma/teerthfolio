"use client";

// The promenade in coral and cream tile inside a coral kerb, and the stepping stones to it and over the ford: one still mesh.

import { useMemo } from "react";
import { BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Vector3 } from "three";
import { CAUSEWAY, LEVEL, PROMENADE, SITES } from "../../../../lib/world/coast";
import { PLACE_BY_ID, dockPoint } from "../../../../lib/world/places";
import { heightAt } from "../../../../lib/world/terrain";
import { mat } from "../../palette";

const CORAL = new Color("#f58c75"), CREAM = new Color("#fffdf8"), KERB = new Color("#ee7a66");
const HALF = PROMENADE.width / 2, KERB_WIDE = 0.25;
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
  for (let i = 0; i < rows; i++) // the kerb, unbroken down both sides
    for (const [o0, o1] of [[-HALF - KERB_WIDE, -HALF], [HALF, HALF + KERB_WIDE]]) {
      const u0 = i / rows, u1 = (i + 1) / rows;
      tri(KERB, at(u0, o0), at(u1, o0), at(u0, o1));
      tri(KERB, at(u0, o1), at(u1, o0), at(u1, o1));
    }
  for (const [u, sign] of [[0, -1], [1, 1]]) { // and round a half-disc apron at each end
    const q = curve.getPointAt(u), t = curve.getTangentAt(u), heading = Math.atan2(-t.z * sign, t.x * sign);
    const rim = (k, r) => {
      const a = heading + (k / 14 - 0.5) * Math.PI, x = q.x + r * Math.cos(a), z = q.z - r * Math.sin(a);
      return [x, heightAt(x, z) + 0.035, z];
    };
    for (let k = 0; k < 14; k++) {
      tri(CREAM, rim(k, 0), rim(k, HALF), rim(k + 1, HALF));
      tri(KERB, rim(k, HALF), rim(k, HALF + KERB_WIDE), rim(k + 1, HALF + KERB_WIDE));
      tri(KERB, rim(k, HALF), rim(k + 1, HALF + KERB_WIDE), rim(k + 1, HALF));
    }
  }
  // round stones, their tops just clear of the sand and the water
  const stone = (x, z, colour, r) => {
    const top = Math.max(heightAt(x, z), LEVEL) + 0.045;
    const rim = (k, y) => [x + r * Math.cos(k * 0.628), y, z - r * Math.sin(k * 0.628)];
    for (let k = 0; k < 10; k++) {
      tri(colour, [x, top, z], rim(k, top), rim(k + 1, top));
      tri(colour, rim(k, top), rim(k, top - 0.12), rim(k + 1, top));
      tri(colour, rim(k + 1, top), rim(k, top - 0.12), rim(k + 1, top - 0.12));
    }
  };
  const [[ax, az], [bx, bz]] = CAUSEWAY;
  for (let i = 0; i < 8; i++) {
    const f = i / 7, side = (i % 2 ? 1 : -1) * 0.22;
    stone(ax + (bx - ax) * f + side, az + (bz - az) * f, i % 2 ? CORAL : CREAM, 0.44);
  }
  // the spurs: from each dock and from the ford's south end to the kerb
  const along = curve.getSpacedPoints(200);
  const off = (x, z) => Math.min(...along.map((q) => Math.hypot(q.x - x, q.z - z))) > HALF + KERB_WIDE + 0.35;
  const spurs = Object.entries(SITES).map(([id, [x, z]]) => {
    const d = PLACE_BY_ID[id] ? dockPoint(PLACE_BY_ID[id]) : { x, z: z + 6.6 };
    return [[d.x, d.z], id === "pr-zstd-4724" ? [-77.5, 74.9] : id === "p-uriel" ? [-23, 105.2] : [x, z + 13]];
  });
  for (const line of [...spurs, [CAUSEWAY[1], [-54.35, 84.7], [-55, 95.5]]]) {
    let next = line[0] === CAUSEWAY[1] ? 1.1 : 0.4, n = 0;
    for (let i = 1; i < line.length; i++) {
      const [px, pz] = line[i - 1], [qx, qz] = line[i], run = Math.hypot(qx - px, qz - pz);
      for (; next < run; next += 1.05) {
        const x = px + ((qx - px) * next) / run, z = pz + ((qz - pz) * next) / run;
        if (off(x, z)) stone(x, z, n++ % 2 ? KERB : CORAL, 0.38);
      }
      next -= run;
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
