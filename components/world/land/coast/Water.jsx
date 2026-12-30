"use client";

// The palm coast's water: the lagoon and meltwater streams in one unlit mesh, the surf in another.

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { BufferGeometry, CatmullRomCurve3, DoubleSide, Float32BufferAttribute, MeshBasicMaterial, Vector3 } from "three";
import { LAGOON, SHORE, lagoonAt } from "../../../../lib/world/coast";
import { ISLAND_RADIUS as R } from "../../../../lib/world/places";
import { SEA_Y, heightAt } from "../../../../lib/world/terrain";

const LEVEL = -0.06; // the lagoon's surface
const STREAMS = [
  [[-58, 60], [-54.5, 64.5], [-54, 69], [-52, 74]],
  [[-33, 67], [-31.5, 71.5], [-34, 75], [-34, 80]],
  [[-91, 59], [-93, 66], [-98, 72], [-99, 79], [-104, 84]],
];

const time = { value: 0 };
const geometry = (position, data) => new BufferGeometry()
  .setAttribute("position", new Float32BufferAttribute(position, 3))
  .setAttribute("aData", new Float32BufferAttribute(data, 2));

function sheet(body) {
  // the shader sets its own alpha; opacity 0.5 only tells the light export that water casts no shadow
  const m = new MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false, side: DoubleSide, toneMapped: false });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = time;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 aData;\nvarying vec2 vData;\nvarying vec2 vAt;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvData = aData;\nvAt = position.xz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;\nvarying vec2 vData;\nvarying vec2 vAt;\nvec3 lin(int r, int g, int b) { return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }")
      .replace("#include <color_fragment>", body);
  };
  m.customProgramCacheKey = () => body;
  return m;
}

// aData: how deep (0 the edge, 1 the middle). Three steps of colour, a slow net of light, foam where water meets sand.
const LAGOON_MAT = sheet(`
  float d = vData.x, t = uTime;
  vec3 col = mix(lin(176, 240, 224), lin(62, 214, 205), smoothstep(0.5, 0.58, d));
  col = mix(col, lin(38, 160, 214), smoothstep(0.86, 0.93, d));
  float a = mix(0.45, 0.85, smoothstep(0.3, 1.0, d));
  float net = sin(vAt.x * 2.1 + 0.9 * vAt.y + t * 0.6 + 2.4 * sin(vAt.y * 1.3 - t * 0.4)) + sin(vAt.y * 2.5 - 0.7 * vAt.x - t * 0.5 + 2.4 * sin(vAt.x * 1.1 + t * 0.3));
  float patches = 0.5 + 0.5 * sin(vAt.x * 0.7 + t * 0.2) * sin(vAt.y * 0.9 - t * 0.15);
  col = mix(col, vec3(1.0), 0.2 * patches * (1.0 - smoothstep(0.0, 0.2, abs(net))));
  float foam = (1.0 - smoothstep(0.02, 0.055, abs(d - 0.27 - 0.03 * sin(t * 1.3 + vAt.x * 1.7 + vAt.y)))) * step(vData.y, 0.5);
  diffuseColor = vec4(mix(col, vec3(1.0), foam), max(a, foam * 0.95));
`);

// aData: metres along the shore, radius. A wave runs up the sand and slides back; clear water behind it.
const SURF_MAT = sheet(`
  float u = vData.x, r = vData.y, t = uTime;
  float run = pow(0.5 + 0.5 * sin(t * 1.05 + u * 0.07), 1.6);
  float edge = ${(R + 1.4).toFixed(1)} - 3.0 * run + 0.25 * sin(u * 0.8) + 0.15 * sin(u * 2.1 + t);
  float wet = step(edge, r) * (1.0 - smoothstep(${(R + 2).toFixed(1)}, ${(R + 6).toFixed(1)}, r));
  float foam = step(edge, r) * (1.0 - step(edge + 0.2 + 0.16 * sin(u * 1.7 - t * 0.8) * sin(u * 0.53), r));
  float line = ${(R + 4).toFixed(1)} - 1.6 * fract(t * 0.13) + 0.3 * sin(u * 0.45);
  foam = max(foam, 0.7 * (1.0 - smoothstep(0.1, 0.28, abs(r - line))));
  diffuseColor = vec4(mix(lin(150, 232, 224), vec3(1.0), foam), max(wet * 0.55, foam));
`);

function lagoon() {
  const p = [], d = [];
  const STEP = 0.55;
  const xs = LAGOON.map((q) => q[0]), zs = LAGOON.map((q) => q[1]);
  for (let x = Math.min(...xs) - 6; x < Math.max(...xs) + 6; x += STEP)
    for (let z = Math.min(...zs) - 6; z < Math.max(...zs) + 6; z += STEP) {
      const cell = [[x, z], [x, z + STEP], [x + STEP, z], [x + STEP, z], [x, z + STEP], [x + STEP, z + STEP]];
      const depth = cell.map(([a, b]) => lagoonAt(a, b));
      if (Math.max(...depth) < 0.15) continue;
      cell.forEach(([a, b], i) => { p.push(a, LEVEL, b); d.push(depth[i], 0); });
    }
  for (const line of STREAMS) {
    const curve = new CatmullRomCurve3(line.map(([x, z]) => new Vector3(x, 0, z)));
    const at = (u) => {
      const q = curve.getPointAt(u), t = curve.getTangentAt(u), w = 0.2 + 0.45 * u;
      return [-w, w].map((o) => [q.x - t.z * o, q.z + t.x * o]);
    };
    for (let i = 0; i < 28; i++) {
      const [a, b] = at(i / 28), [c, e] = at((i + 1) / 28);
      for (const [x, z] of [a, c, b, b, c, e]) {
        p.push(x, lagoonAt(x, z) < 0.3 ? Math.max(heightAt(x, z), LEVEL) + 0.03 : LEVEL - 0.01, z);
        d.push(0.55, 1);
      }
    }
  }
  return geometry(p, d);
}

function surf() {
  const p = [], d = [];
  const COLS = 80, ROWS = [-3, -2, -1, 0, 1, 2, 3, 4.5, 6];
  const at = (i, j) => {
    const a = SHORE.from + ((SHORE.to - SHORE.from) * i) / COLS, r = R + ROWS[j];
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    return [[x, Math.max(heightAt(x, z), SEA_Y) + 0.06, z], [a * R, r]];
  };
  for (let i = 0; i < COLS; i++)
    for (let j = 0; j + 1 < ROWS.length; j++)
      for (const [pos, data] of [at(i, j), at(i + 1, j), at(i, j + 1), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]) { p.push(...pos); d.push(...data); }
  return geometry(p, d);
}

export default function CoastWater() {
  const water = useMemo(lagoon, []);
  const beach = useMemo(surf, []);
  useFrame(({ clock }) => { time.value = clock.elapsedTime; });
  return (
    <>
      <mesh name="coast-lagoon" geometry={water} material={LAGOON_MAT} />
      <mesh name="coast-surf" geometry={beach} material={SURF_MAT} />
    </>
  );
}
