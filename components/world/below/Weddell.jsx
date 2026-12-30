"use client";

// Weddell, the way back: a round breathing hole of still bright water and the only daylight in this world, standing
// in a soft column with snow falling up into it. live.sink 0..1 tightens and brightens the column round the pup.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BufferAttribute, Color, ConeGeometry, IcosahedronGeometry, RingGeometry } from "three";
import { BELOW_BY_ID } from "../../../lib/world/below";
import { live } from "../../../lib/world/store";
import { BEAM, GEM, GLOW, LIT, T, merge, part, quads, seat } from "./kit";

const SHAFTS = [[3.6, 11, 0.55], [2.0, 9, 0.55], [0.7, 10.5, 0.6]];

// a disc painted by radius
function disc(r, stops) {
  const g = new RingGeometry(0.001, r, 48, 10).rotateX(-Math.PI / 2).toNonIndexed();
  g.deleteAttribute("uv");
  const p = g.attributes.position, col = new Float32Array(p.count * 3), a = new Color(), b = new Color();
  for (let i = 0; i < p.count; i++) {
    const k = (Math.hypot(p.getX(i), p.getZ(i)) / r) * (stops.length - 1);
    const n = Math.min(stops.length - 2, Math.floor(k));
    a.set(stops[n]).lerp(b.set(stops[n + 1]), k - n);
    col.set([a.r, a.g, a.b], i * 3);
  }
  g.setAttribute("color", new BufferAttribute(col, 3));
  return g;
}

function build() {
  const lumps = [];
  const rock = new IcosahedronGeometry(1, 0);
  // the lip of broken ice, higher behind, low in front so the pup walks in
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, back = Math.max(0, -Math.sin(a));
    const r = 2.85 + Math.sin(i * 7.1) * 0.16;
    lumps.push(part(rock, i % 3 ? "#cfe6ff" : "#9fc4f2", { p: [Math.cos(a) * r, 0.04, Math.sin(a) * r], r: [i, i * 2.1, 0], s: [0.45, 0.14 + back * 0.3, 0.36] }));
  }
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.36, h = 1.5 - Math.abs(i - 3) * 0.28 + (i % 2) * 0.3;
    lumps.push(part(new ConeGeometry(0.22, h, 5), "#e2f3ff", { p: [Math.cos(a) * 3.25, h / 2, Math.sin(a) * 3.25], r: [0, i, (i - 3) * -0.07] }));
  }
  rock.dispose();
  const snow = Array.from({ length: 130 }, (_, i) => {
    const a = i * 2.4, r = 2.4 * Math.sqrt((i + 0.5) / 130);
    return { p: [Math.cos(a) * r, 0.05, Math.sin(a) * r], s: 0.045 + (i % 4) * 0.016, c: "#ffffff", a: 0.9, speed: 0.55 + (i % 7) * 0.14, span: 5 + (i % 5) * 1.1, phase: (i * 0.618) % 1 };
  });
  const glows = quads([
    ...SHAFTS.map(([w, h, a]) => ({ p: [0, 0, 0], s: [w, h], c: "#d8f4ff", a, mode: 4 })),
    { p: [0, 0.06, 0], s: 7.5, c: "#9fdcff", a: 0.22, mode: 1 },
    { p: [0, 0.07, 0], s: 2.6, c: "#fff2d0", a: 0.14, mode: 1 },
    ...snow,
  ]);
  const ripple = new RingGeometry(0.95, 1, 64).rotateX(-Math.PI / 2);
  const paint = new Float32Array(ripple.attributes.position.count * 3).fill(0.45);
  ripple.setAttribute("color", new BufferAttribute(paint, 3));
  return { water: disc(2.75, ["#d9fbf4", "#8fe8fa", "#39b4e0", "#155a9e", "#0b2460"]), lip: merge(lumps), glows, ripple };
}

export default function Weddell() {
  const ref = useRef(), a = useRef(), b = useRef(), c = useRef();
  const g = useMemo(build, []);
  const place = BELOW_BY_ID["u-weddell"];
  const held = useRef(0);

  useFrame(() => {
    // the one light seen from far off
    if (!seat(ref.current, place, 62)) return;
    const t = T.value;
    [a, b, c].forEach((ring, i) => {
      const k = (t * 0.16 + i / 3) % 1;
      ring.current.scale.setScalar(0.2 + 2.5 * k);
      ring.current.visible = k < 0.96;
    });
    const sink = Math.min(1, Math.max(0, live.sink ?? 0));
    if (Math.abs(sink - held.current) < 0.002) return;
    held.current = sink;
    const size = g.glows.attributes.aSize, col = g.glows.attributes.aColor;
    SHAFTS.forEach(([w, h, alpha], i) => {
      size.setXY(i, w * (1 - 0.6 * sink), h * (1 + 0.35 * sink));
      col.setW(i, alpha * (1 + 1.6 * sink));
    });
    size.needsUpdate = true;
    col.needsUpdate = true;
  });

  return (
    <group ref={ref}>
      <mesh geometry={g.water} material={LIT} position={[0, 0.03, 0]} />
      {[a, b, c].map((ring, i) => <mesh key={i} ref={ring} geometry={g.ripple} material={BEAM} position={[0, 0.05, 0]} renderOrder={2} />)}
      <mesh geometry={g.lip} material={GEM} />
      <mesh geometry={g.glows} material={GLOW} renderOrder={4} />
    </group>
  );
}
