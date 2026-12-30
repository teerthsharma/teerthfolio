"use client";

// Leopard Guard: a great spotted leopard seal sitting calm in an ice gate. Bright beads float up to it one after
// another; the good ones pass on through with a nod, the bad one is snapped out of the air.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BoxGeometry, Color, ConeGeometry, IcosahedronGeometry, Object3D, SphereGeometry, TorusGeometry, TubeGeometry, CatmullRomCurve3, Vector3 } from "three";
import { BELOW_BY_ID } from "../../../lib/world/below";
import { GEM, GLOW, LIT, SOFT, T, merge, part, quads, seat } from "./kit";

const BACK = "#7e90c4", BELLY = "#e4e6fb", SPOT = "#333a6e", INK = "#161836";
const NECK = [0, 2.75, -0.15];
const MOUTH = [0, 3.15, 1.75];
const EVERY = 1.9;
const RISE = 3.2;
const BEADS = 4;
const bad = (n) => n % 4 === 2;

// spots set on the skin of an ellipsoid (centre c, radii r), over the given directions
function spots(ball, c, r, list) {
  return list.map(([x, y, z, s]) => {
    const l = Math.hypot(x, y, z);
    return part(ball, SPOT, { p: [c[0] + (r[0] * x) / l, c[1] + (r[1] * y) / l, c[2] + (r[2] * z) / l], s });
  });
}

function build() {
  const ball = new SphereGeometry(1, 16, 12);
  const skin = (color, p, s, r = [0, 0, 0]) => part(ball, color, { p, s, r });
  const line = (pts, radius, color, k) => part(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), 16, radius, 5), color, { k });

  const body = [
    skin(BACK, [0, 1.65, -0.35], [1.35, 1.75, 1.25], [-0.2, 0, 0]),
    skin(BELLY, [0, 1.5, 0.22], [1.08, 1.45, 0.85], [-0.2, 0, 0]),
    skin(BACK, [0, 0.72, -1.55], [1.2, 0.78, 1.7]),
    skin(BACK, [0, 2.5, -0.2], [0.85, 1, 0.82], [0.2, 0, 0]),
    ...[-1, 1].flatMap((s) => [
      skin(BACK, [s * 1.3, 0.62, 0.45], [0.36, 0.85, 0.5], [0, 0, s * 0.75]),
      skin(SPOT, [s * 1.85, 0.16, 0.75], [0.75, 0.14, 0.45], [0, s * -0.5, 0]),
      skin(BACK, [s * 0.55, 0.4, -3.15], [0.42, 0.13, 0.85], [0.15, s * 0.45, 0]),
    ]),
    ...spots(ball, [0, 1.5, 0.22], [1.08, 1.45, 0.85], [[-0.6, 0.35, 0.72, 0.16], [0.5, 0.5, 0.7, 0.11], [0.68, -0.1, 0.72, 0.19], [-0.35, -0.3, 0.9, 0.1], [0.2, -0.55, 0.82, 0.14], [-0.78, -0.45, 0.45, 0.13], [0.3, 0.05, 0.96, 0.07]]),
    ...spots(ball, [0, 1.65, -0.35], [1.35, 1.75, 1.25], [[1, 0.3, 0.3, 0.2], [-1, 0.1, 0.35, 0.22], [0.95, -0.35, 0.3, 0.14], [-0.85, 0.55, 0.2, 0.15], [0.8, 0.6, 0.1, 0.12]]),
    ...spots(ball, [0, 0.72, -1.55], [1.2, 0.78, 1.7], [[0.8, 0.6, 0.2, 0.2], [-0.75, 0.65, -0.1, 0.24], [0.2, 1, -0.4, 0.17], [-0.9, 0.3, 0.5, 0.13]]),
  ];

  const head = [
    skin(BACK, [0, 0.55, 0.2], [0.92, 0.7, 0.95]),
    skin(BACK, [0, 0.5, 1.15], [0.72, 0.4, 1.05]),
    skin(BELLY, [0, 0.33, 1.2], [0.73, 0.23, 1.02]),
    skin(INK, [0, 0.74, 2.13], [0.25, 0.17, 0.15]),
    ...[-1, 1].flatMap((s) => [
      skin(INK, [s * 0.52, 0.87, 0.88], [0.17, 0.15, 0.14]),
      skin("#8f9fd2", [s * 0.52, 1.03, 0.86], [0.27, 0.09, 0.2], [0.4, 0, s * 0.18]),
      line([[s * 0.7, 0.62, 1.0], [s * 0.72, 0.4, 1.35], [s * 0.53, 0.31, 1.9], [0, 0.38, 2.23]], 0.045, INK),
      part(new ConeGeometry(0.075, 0.22, 5), "#ffffff", { p: [s * 0.46, 0.22, 2.0], r: [Math.PI, 0, 0] }),
      ...[0, 1, 2].map((i) => skin(SPOT, [s * (0.34 + i * 0.08), 0.63 - i * 0.01, 1.96 - i * 0.2], 0.05)),
    ]),
    ...spots(ball, [0, 0.55, 0.2], [0.92, 0.7, 0.95], [[0.6, 0.75, 0.2, 0.11], [-0.35, 0.9, -0.1, 0.14], [-0.95, 0.15, 0.2, 0.1], [0.9, 0.1, -0.2, 0.12]]),
  ];
  const eyes = [-1, 1].map((s) => part(ball, "#ffffff", { p: [s * 0.55, 0.93, 1.0], s: 0.055, k: 1.6 }));
  const jaw = [skin(BELLY, [0, 0.02, 0.95], [0.55, 0.18, 0.82]), skin("#d1466b", [0, 0.14, 1.0], [0.42, 0.06, 0.68])];
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) jaw.push(part(new ConeGeometry(0.055, 0.17, 5), "#ffffff", { p: [s * (0.34 - i * 0.07), 0.23, 1.2 + i * 0.2] }));

  const gate = [], lamps = [];
  const block = new BoxGeometry(1, 1, 1);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) gate.push(part(block, i % 2 ? "#8fc0f4" : "#b9dcff", { p: [s * 3.25, 0.45 + i * 0.86, -0.7], r: [0, (i - 1.5) * 0.09 * s, 0], s: [1.15 - i * 0.04, 0.82, 1.1 - i * 0.05] }));
    lamps.push(part(new IcosahedronGeometry(0.28, 0), "#ff8fb0", { p: [s * 3.25, 1.3, -0.08], k: 1.6 }));
  }
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI;
    gate.push(part(block, i % 2 ? "#8fc0f4" : "#cfe8ff", { p: [Math.cos(a) * 3.25, 3.55 + Math.sin(a) * 1.9, -0.7], r: [0, 0, a - Math.PI / 2], s: [1.05, 0.72, 0.9] }));
  }
  for (const [x, h] of [[-3.9, 1.7], [3.95, 1.3], [-4.4, 0.8], [4.5, 0.75]]) gate.push(part(new ConeGeometry(0.4, h, 5), "#9fd0ff", { p: [x, h / 2, -0.4], r: [0, x, x * -0.03] }));
  lamps.push(part(new IcosahedronGeometry(0.42, 0), "#ff6f91", { p: [0, 5.45, -0.2], s: [1, 1.25, 1], k: 1.7 }));
  lamps.push(part(new TorusGeometry(2.9, 0.05, 5, 40, Math.PI), "#ff8fb0", { p: [0, 3.55, -0.22], s: [1, 0.6, 1], k: 1.3 }));

  const glows = [
    ...Array.from({ length: BEADS }, () => ({ p: [0, -9, 0], s: 0.9, c: "#ffffff", a: 0.7 })),
    { p: [0, -9, 0], s: 2.4, c: "#ff3358", a: 0 },
    { p: [0, 5.45, 0], s: 1.6, c: "#ff6f91", a: 0.55 },
    { p: [0, 2.6, -1.4], s: 4.2, c: "#ff4f80", a: 0.3 },
    { p: [0, 0.05, 0.5], s: 6.5, c: "#ff5f8a", a: 0.3, mode: 1 },
  ];
  ball.dispose();
  block.dispose();
  return {
    body: merge(body), head: merge(head), eyes: merge(eyes), jaw: merge(jaw), gate: merge(gate), lamps: merge(lamps),
    bead: part(new IcosahedronGeometry(0.2, 1), "#ffffff"), glows: quads(glows),
  };
}

const dummy = new Object3D();
const hue = new Color();
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export default function Leopard() {
  const ref = useRef(), head = useRef(), jaw = useRef(), beads = useRef();
  const g = useMemo(build, []);
  const place = BELOW_BY_ID["u-leopard"];

  useFrame(() => {
    if (!seat(ref.current, place)) return;
    const t = T.value;
    const at = g.glows.attributes.aAt, col = g.glows.attributes.aColor;
    const newest = Math.floor(t / EVERY);
    let strike = 0, nod = 0, flash = 0, look = 0;
    for (let i = 0; i < BEADS; i++) {
      const n = newest - ((newest - i + BEADS * 100) % BEADS);
      const age = t - n * EVERY;
      const k = age / RISE;
      let x = Math.sin(n * 5.3) * 1.4 * (1 - Math.min(1, k)), y, z, s = 1;
      if (k < 1) {
        const e = k * k * (3 - 2 * k);
        y = 0.35 + (MOUTH[1] - 0.35) * e;
        z = 4.6 + (MOUTH[2] - 4.6) * e + Math.sin(k * Math.PI) * 0.6;
        s = Math.min(1, age * 3);
        if (!bad(n) && k > 0.75) look = smooth(0.75, 1, k);
      } else if (bad(n)) {
        const after = age - RISE;
        y = MOUTH[1];
        z = MOUTH[2];
        s = 0;
        strike = Math.max(strike, smooth(0, 0.14, after) * (1 - smooth(0.4, 0.95, after)));
        flash = Math.max(flash, smooth(0, 0.08, after) * (1 - smooth(0.1, 0.7, after)));
      } else {
        const after = (age - RISE) / 2.2;
        x = 0;
        y = MOUTH[1] + 1.25 * Math.sin(Math.min(1, after * 1.6) * Math.PI * 0.5) + after * 0.4;
        z = MOUTH[2] - after * 5.6;
        s = 1 - smooth(0.7, 1, after);
        nod = Math.max(nod, Math.sin(Math.min(1, after * 2.6) * Math.PI));
      }
      if (bad(n) && k > 0.9 && k < 1) strike = Math.max(strike, smooth(0.9, 1, k));
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(Math.max(0, s));
      dummy.updateMatrix();
      beads.current.setMatrixAt(i, dummy.matrix);
      hue.set(bad(n) ? "#ff2a48" : n % 2 ? "#63ffd2" : "#7fd8ff");
      beads.current.setColorAt(i, hue);
      at.setXYZ(i, x, y, z);
      col.setXYZW(i, hue.r, hue.g, hue.b, 0.75 * Math.max(0, s));
    }
    beads.current.instanceMatrix.needsUpdate = true;
    beads.current.instanceColor.needsUpdate = true;
    at.setXYZ(BEADS, MOUTH[0], MOUTH[1], MOUTH[2] + 0.3);
    col.setW(BEADS, flash);
    at.needsUpdate = true;
    col.needsUpdate = true;
    const breath = Math.sin(t * 0.9);
    head.current.position.set(NECK[0], NECK[1] + breath * 0.04 + strike * 0.05, NECK[2] + strike * 0.5);
    head.current.rotation.set(0.1 + nod * 0.34 - look * 0.06 - strike * 0.16, Math.sin(t * 0.31) * 0.55 * (1 - strike) * (1 - look), 0);
    jaw.current.rotation.x = strike * 0.75 * (1 - smooth(0.6, 1, flash)) + look * 0.04;
  });

  return (
    <group ref={ref}>
      <mesh geometry={g.gate} material={GEM} />
      <mesh geometry={g.lamps} material={LIT} />
      <mesh geometry={g.body} material={SOFT} />
      <group ref={head} position={NECK}>
        <mesh geometry={g.head} material={SOFT} />
        <mesh geometry={g.eyes} material={LIT} />
        <group ref={jaw} position={[0, 0.12, 0.25]}>
          <mesh geometry={g.jaw} material={SOFT} position={[0, -0.04, -0.25]} />
        </group>
      </group>
      <instancedMesh ref={beads} args={[g.bead, LIT, BEADS]} frustumCulled={false} />
      <mesh geometry={g.glows} material={GLOW} renderOrder={3} />
    </group>
  );
}
