"use client";

// The evil seal: two red horns on the pup's head for as long as it is in its domain (lib/world/below.js). They spring out on the
// way in and are gone on the way up.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BackSide, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, MeshBasicMaterial, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { getUi, live } from "../../../lib/world/store";
import { SOFT } from "../below/kit";

const RINGS = 14, SIDES = 12;
const ROOT = new Color("#6d0a1c"), RED = new Color("#ff1f33"), TIP = new Color("#ffb08a");

// one horn: a tapering tube along a curve, out, up and in again; `fat` grows it for the ink line round it
function horn(side, fat) {
  const path = new CatmullRomCurve3([[0.2, 0.25, 0.05], [0.35, 0.46, 0.03], [0.43, 0.68, 0.06], [0.33, 0.93, 0.16]].map(([x, y, z]) => new Vector3(x * side, y, z)));
  const { tangents, normals, binormals } = path.computeFrenetFrames(RINGS), pos = [], col = [], index = [], c = new Color(), v = new Vector3();
  for (let i = 0; i <= RINGS; i++) {
    const t = i / RINGS, at = path.getPointAt(t), r = 0.122 * (1 - t) ** 0.72 * (1 + 0.07 * Math.sin(t * 26)) + 0.004 + fat;
    if (i === RINGS) at.addScaledVector(tangents[i], fat);
    c.copy(ROOT).lerp(RED, Math.min(1, t * 3.2)).lerp(TIP, Math.max(0, t - 0.62) * 2.2);
    for (let k = 0; k <= SIDES; k++) {
      const a = (k / SIDES) * Math.PI * 2;
      v.copy(at).addScaledVector(normals[i], Math.cos(a) * r).addScaledVector(binormals[i], Math.sin(a) * r);
      pos.push(v.x, v.y, v.z);
      col.push(c.r, c.g, c.b);
      if (i < RINGS && k < SIDES) { const n = i * (SIDES + 1) + k; index.push(n, n + 1, n + SIDES + 1, n + 1, n + SIDES + 2, n + SIDES + 1); }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
const pair = (fat) => mergeGeometries([horn(-1, fat), horn(1, fat)]);

export default function Horns() {
  const ref = useRef();
  const [red, ink, line] = useMemo(() => [pair(0), pair(0.02), new MeshBasicMaterial({ color: "#2c0610", side: BackSide })], []);
  const spring = useRef({ s: 0, v: 0 });
  // their own material: they burn brighter as the pup surfs
  const hide = useMemo(() => Object.assign(SOFT.clone(), { onBeforeCompile: SOFT.onBeforeCompile, customProgramCacheKey: SOFT.customProgramCacheKey }), []);
  useFrame((_, dt) => {
    const p = spring.current, to = getUi().below ? 1 : 0;
    for (let i = 0; i < 4; i++) { const h = Math.min(dt, 0.1) / 4; p.v += ((to - p.s) * 120 - p.v * 10) * h; p.s = Math.max(0, p.s + p.v * h); }
    ref.current.visible = p.s > 0.01;
    hide.emissiveIntensity = 0.16 + 0.5 * (live.seal.surf || 0); // past about 0.9 the red washes out to pink
    ref.current.scale.setScalar(p.s);
  });
  return (
    <group ref={ref} visible={false}>
      <mesh geometry={red} material={hide} />
      <mesh geometry={ink} material={line} />
    </group>
  );
}
