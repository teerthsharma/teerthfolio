"use client";

// The palm coast's water: the lagoon and meltwater streams in one unlit mesh, the surf in another.

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { BufferGeometry, CatmullRomCurve3, DoubleSide, Float32BufferAttribute, MeshBasicMaterial, Vector2, Vector3 } from "three";
import { LAGOON, LEVEL, SHORE, fordAt, lagoonAt, lagoonDepth } from "../../../../lib/world/coast";
import { ISLAND_RADIUS as R } from "../../../../lib/world/places";
import { live } from "../../../../lib/world/store";
import { SEA_Y, beachAt, heightAt } from "../../../../lib/world/terrain";

const STREAMS = [
  [[-58, 60], [-54.5, 64.5], [-54, 69], [-52, 74]],
  [[-33, 67], [-31.5, 71.5], [-34, 75], [-34, 80]],
  [[-92.5, 54.8], [-91, 59], [-93, 66], [-95.5, 70]], // from the snow by the hut into the surf
  [[-13, 88], [-16, 87.2], [-18.5, 84.6], [-22.5, 83.4], [-26, 82.6]], // off the east snow into the lagoon
];

const time = { value: 0 };
const pup = { value: new Vector2(1e4, 1e4) };
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const geometry = (position, data) => new BufferGeometry()
  .setAttribute("position", new Float32BufferAttribute(position, 3))
  .setAttribute("aData", new Float32BufferAttribute(data, 3));

function sheet(body) {
  // the shader sets its own alpha; opacity 0.5 only tells the light export that water casts no shadow
  const m = new MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false, side: DoubleSide, toneMapped: false });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = time;
    s.uniforms.uPup = pup;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 aData;\nvarying vec3 vData;\nvarying vec2 vAt;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvData = aData;\nvAt = position.xz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;\nuniform vec2 uPup;\nvarying vec3 vData;\nvarying vec2 vAt;\nvec3 lin(int r, int g, int b) { return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }")
      .replace("#include <color_fragment>", body);
  };
  m.customProgramCacheKey = () => body;
  return m;
}

// aData: metres inside the lagoon's edge and 0, or on a stream: across it (-1..1) and 1 + its fade.
// Three steps of colour, a slow net of light, foam where water meets sand, and rings round the wading pup.
const LAGOON_MAT = sheet(`
  float m = vData.x, t = uTime;
  if (vData.y > 0.5) {
    float side = abs(m);
    diffuseColor = vec4(mix(lin(184, 240, 232), lin(62, 196, 208), smoothstep(0.1, 0.8, side)), 0.85 * (vData.y - 1.0) * (1.0 - smoothstep(0.45, 1.0, side)));
  } else {
    vec3 col = mix(lin(186, 242, 230), lin(46, 208, 212), smoothstep(0.85, 1.25, m));
    col = mix(col, lin(58, 178, 224), smoothstep(2.6, 3.0, m));
    float a = mix(0.45, 0.85, smoothstep(0.7, 1.6, m));
    float net = sin(vAt.x * 2.1 + 0.9 * vAt.y + t * 0.6 + 2.4 * sin(vAt.y * 1.3 - t * 0.4)) + sin(vAt.y * 2.5 - 0.7 * vAt.x - t * 0.5 + 2.4 * sin(vAt.x * 1.1 + t * 0.3));
    float patches = 0.5 + 0.5 * sin(vAt.x * 0.7 + t * 0.2) * sin(vAt.y * 0.9 - t * 0.15);
    col = mix(col, vec3(1.0), 0.2 * patches * (1.0 - smoothstep(0.0, 0.2, abs(net))));
    float foam = 1.0 - smoothstep(0.035, 0.09, abs(m - 0.74 - 0.05 * sin(t * 1.3 + vAt.x * 1.7 + vAt.y)));
    vec2 p = vAt - uPup;
    float d = length(p) + 0.05 * sin(5.0 * atan(p.y, p.x) + 3.0 * t), g = fract(t * 0.5), wet = step(0.78, m);
    col = mix(col, lin(190, 242, 234), 0.5 * wet * (1.0 - smoothstep(0.6, 0.95, d)));
    float ring = max(0.95 * (1.0 - smoothstep(0.05, 0.12, abs(d - 0.95))), 0.6 * (1.0 - g) * (1.0 - smoothstep(0.04, 0.1, abs(d - 0.95 - 1.1 * g))));
    foam = max(foam, ring * wet);
    diffuseColor = vec4(mix(col, vec3(1.0), foam), max(a, foam * 0.95));
  }
`);

// aData: metres along the shore, radius, how much beach there is. A wave runs up the sand and slides back; clear water behind it, the sea's own further out.
const SURF_MAT = sheet(`
  float u = vData.x, r = vData.y, t = uTime;
  float run = pow(0.5 + 0.5 * sin(t * 1.05 + u * 0.07), 1.6);
  float edge = ${(R + 0.6).toFixed(1)} - 2.2 * run + 0.25 * sin(u * 0.8) + 0.15 * sin(u * 2.1 + t);
  float out_ = sqrt(clamp((r - edge) / (${(R + 3).toFixed(1)} - edge), 0.0, 1.0));
  float ends = vData.z;
  float wet = step(edge, r) * (1.0 - smoothstep(${(R + 4).toFixed(1)}, ${(R + 6).toFixed(1)}, r)) * ends;
  float foam = step(edge, r) * (1.0 - step(edge + 0.2 + 0.16 * sin(u * 1.7 - t * 0.8) * sin(u * 0.53), r));
  float line = ${(R + 4).toFixed(1)} - 1.6 * fract(t * 0.13) + 0.3 * sin(u * 0.45);
  foam = max(foam, 0.7 * (1.0 - smoothstep(0.1, 0.28, abs(r - line))));
  vec3 water = mix(lin(112, 228, 242), lin(54, 180, 212), out_);
  // solid past the sand's own waterline: the edge where the sea's plane meets the ground never shows through
  float body = max(mix(0.35, 0.9, out_), smoothstep(${(R + 0.2).toFixed(1)}, ${(R + 0.95).toFixed(2)}, r));
  diffuseColor = vec4(mix(water, vec3(1.0), foam), max(wet * body, foam * ends));
`);

function lagoon() {
  const p = [], d = [];
  const STEP = 0.55;
  const xs = LAGOON.map((q) => q[0]), zs = LAGOON.map((q) => q[1]);
  for (let x = Math.min(...xs) - 6; x < Math.max(...xs) + 6; x += STEP)
    for (let z = Math.min(...zs) - 6; z < Math.max(...zs) + 6; z += STEP) {
      const cell = [[x, z], [x, z + STEP], [x + STEP, z], [x + STEP, z], [x, z + STEP], [x + STEP, z + STEP]];
      const depth = cell.map(([a, b]) => lagoonDepth(a, b));
      if (Math.max(...depth) < 0.5) continue;
      // over the ford the depth reads as the clear, pale step: a light path from bank to bank
      cell.forEach(([a, b], i) => { p.push(a, LEVEL, b); d.push(depth[i] - Math.max(0, depth[i] - 0.9) * fordAt(a, b), 0, 0); });
    }
  STREAMS.forEach((line, n) => {
    const mouth = n < 2 ? 0 : 0.9; // the last two spread as they arrive
    const curve = new CatmullRomCurve3(line.map(([x, z]) => new Vector3(x, 0, z)));
    const length = curve.getLength();
    // thin and faint at the source, gone under the wave and out on the lagoon
    const at = (u) => {
      const q = curve.getPointAt(u), t = curve.getTangentAt(u), w = (0.2 + 0.45 * u) * clamp01((u * length) / 2.5) * (1 + mouth * clamp01((u - 0.5) / 0.3));
      const fade = Math.min(clamp01((u * length) / 2), clamp01((R + 1 - Math.hypot(q.x, q.z)) / 2.5), clamp01((1.8 - lagoonDepth(q.x, q.z)) / 0.9));
      return [-1, 1].map((side) => [q.x - t.z * w * side, q.z + t.x * w * side, side, 1 + fade, 0]);
    };
    for (let i = 0; i < 28; i++) {
      const [a, b] = at(i / 28), [c, e] = at((i + 1) / 28);
      for (const [x, z, ...data] of [a, c, b, b, c, e]) {
        // down the sea beach it lies on the sand, past the lagoon's level
        p.push(x, lagoonAt(x, z) < 0.3 ? Math.max(heightAt(x, z), Math.hypot(x, z) > R - 8 ? SEA_Y : LEVEL) + 0.03 : LEVEL - 0.01, z);
        d.push(...data);
      }
    }
  });
  return geometry(p, d);
}

function surf() {
  const p = [], d = [];
  const COLS = 80, ROWS = [-3, -2, -1, 0, 1, 2, 3, 4.5, 6];
  const angle = (i) => SHORE.from - 0.11 + ((SHORE.to - SHORE.from + 0.22) * i) / COLS;
  // the sea's own waterline, metres past where it lies on the open beach: the wave follows it round both ends
  const shift = Array.from({ length: COLS + 1 }, (_, i) => {
    let r = R - 1;
    while (r < R + 7 && heightAt(Math.cos(angle(i)) * r, Math.sin(angle(i)) * r) > SEA_Y) r += 0.1;
    return r - (R + 1.1);
  });
  const at = (i, j) => {
    const a = angle(i), r = R + ROWS[j];
    const x = Math.cos(a) * (r + shift[i]), z = Math.sin(a) * (r + shift[i]);
    // water never climbs: flat at the rim's level up a bank, and gone before the bank starts
    return [[x, Math.min(Math.max(heightAt(x, z), SEA_Y), 0) + 0.06, z], [a * R, r, clamp01((beachAt(Math.cos(a) * R, Math.sin(a) * R) - 0.35) / 0.35)]];
  };
  for (let i = 0; i < COLS; i++)
    for (let j = 0; j + 1 < ROWS.length; j++)
      for (const [pos, data] of [at(i, j), at(i + 1, j), at(i, j + 1), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]) { p.push(...pos); d.push(...data); }
  return geometry(p, d);
}

export default function CoastWater() {
  const water = useMemo(lagoon, []);
  const beach = useMemo(surf, []);
  useFrame(({ clock }) => {
    time.value = clock.elapsedTime;
    pup.value.set(live.seal.x, live.seal.z);
  });
  return (
    <>
      <mesh name="coast-lagoon" geometry={water} material={LAGOON_MAT} />
      <mesh name="coast-surf" geometry={beach} material={SURF_MAT} />
    </>
  );
}
