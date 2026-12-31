"use client";

// The evil seal: two red horns on the pup's head for as long as it is in its domain (lib/world/below.js). They spring out on the
// way in and are gone on the way up. A maze once cleared (lib/world/maze.js) sets a small burning crown between them.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BackSide, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, MeshBasicMaterial, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { getUi, live } from "../../../lib/world/store";
import { story } from "../../../lib/world/story";
import { SOFT, T, merge, part } from "../below/kit";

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

// a gold band and seven tongues of fire on the crown of the head
function crown(fat) {
  const band = new CylinderGeometry(0.19, 0.2, 0.09, 20, 1, true), tongue = new ConeGeometry(1, 1, 6);
  const parts = [part(band, "#ffb414", { p: [0, 0.54, 0.02], s: 1 + fat * 3, k: 1.35 })];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + Math.PI / 2, h = i % 2 ? 0.17 : 0.27, x = Math.cos(a) * 0.17, z = 0.02 + Math.sin(a) * 0.17;
    parts.push(part(tongue, i % 2 ? "#ff2a10" : "#ff8a14", { p: [x, 0.58 + h / 2, z], s: [0.055 + fat, h + fat * 2, 0.055 + fat], k: 1.6 }));
  }
  band.dispose();
  tongue.dispose();
  const g = merge(parts);
  g.deleteAttribute("uv");
  return g;
}
// horns and crown in one mesh, the tongues flickering: no draw call more
const crowned = (fat) => { const g = pair(fat).toNonIndexed(); return merge([g, crown(fat)]); };
function burning(base) {
  const m = base.clone(), was = base.onBeforeCompile;
  m.onBeforeCompile = (shader, renderer) => {
    was.call(m, shader, renderer);
    shader.uniforms.uTime = T;
    shader.vertexShader = `uniform float uTime;\n${shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
  float tip = max(0.0, position.y - 0.6) * step(length(position.xz - vec2(0.0, 0.02)), 0.24);
  transformed.x += sin(uTime * 9.0 + position.z * 40.0) * tip * 0.22;
  transformed.y += sin(uTime * 13.0 + position.x * 31.0 + position.z * 17.0) * tip * 0.3;`)}`;
  };
  m.customProgramCacheKey = () => (base === SOFT ? "below-crown" : "below-crown-line");
  return m;
}

export default function Horns() {
  const ref = useRef();
  const [plain, king] = useMemo(() => {
    const line = new MeshBasicMaterial({ color: "#2c0610", side: BackSide });
    // their own material: they burn brighter as the pup surfs
    const hide = Object.assign(SOFT.clone(), { onBeforeCompile: SOFT.onBeforeCompile, customProgramCacheKey: SOFT.customProgramCacheKey });
    return [[pair(0), pair(0.02), hide, line], [crowned(0), crowned(0.015), burning(SOFT), burning(line)]];
  }, []);
  const spring = useRef({ s: 0, v: 0 });
  useFrame((_, dt) => {
    const p = spring.current, to = getUi().below ? 1 : 0;
    for (let i = 0; i < 4; i++) { const h = Math.min(dt, 0.1) / 4; p.v += ((to - p.s) * 120 - p.v * 10) * h; p.s = Math.max(0, p.s + p.v * h); }
    ref.current.visible = p.s > 0.01;
    const won = story.maze ? 1 : 0;
    ref.current.children.forEach((pair, i) => (pair.visible = i === won)); // both are mounted, so the boot links both
    const skin = (won ? king : plain)[2];
    skin.emissiveIntensity = 0.16 + 0.5 * (live.seal.surf || 0); // past about 0.9 the red washes out to pink
    ref.current.scale.setScalar(p.s);
  });
  return (
    <group ref={ref} visible={false}>
      {[plain, king].map(([body, edge, skin, line], i) => (
        <group key={i}>
          <mesh geometry={body} material={skin} />
          <mesh geometry={edge} material={line} />
        </group>
      ))}
    </group>
  );
}
