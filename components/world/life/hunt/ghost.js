// The ghost pup: the player's own geometry merged into one, posed in the vertex shader, with one small accessory per seat
// hidden on every other seat. Cold light inside a deep indigo outline, so it holds on white snow.

import { BackSide, BufferAttribute, BoxGeometry, Color, ConeGeometry, CylinderGeometry, InstancedBufferAttribute, ShaderMaterial, SphereGeometry, TorusGeometry, UniformsLib, UniformsUtils } from "three";
import { HEAD_RADIUS } from "../../seal/Outfit";
import { buildSealD, FLIPPER_REST, PIVOT, SKULL } from "../../seal/variants/D-parts";
import { inst, merge } from "./fx";

const ball = (r, x, y, z) => new SphereGeometry(r, 7, 5).translate(x, y, z);
const flat = (r, tube, y, z = 0, tilt = 0) => new TorusGeometry(r, tube, 5, 14).rotateX(Math.PI / 2 + tilt).translate(0, y, z);
const spike = (r, h, x, y, z, rz = 0, rx = 0) => new ConeGeometry(r, h, 7).translate(0, h / 2, 0).rotateX(rx).rotateZ(rz).translate(x, y, z);
const box = (w, h, d, x, y, z, rz = 0, rx = 0) => new BoxGeometry(w, h, d).rotateZ(rz).rotateX(rx).translate(x, y, z);
const dome = (y) => new SphereGeometry(0.52, 10, 4, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 0.75, 1).translate(0, y, -0.03);

// seat by seat (head frame): each a silhouette of its own
const WORN = () => [
  ["#e0246e", [flat(0.5, 0.08, 0.22, 0, -0.3), box(0.14, 0.1, 0.8, 0.14, 0.14, -0.82, 0.3, -0.25), box(0.14, 0.1, 0.65, -0.12, 0.02, -0.76, -0.3, -0.5)]],
  ["#ffb300", [flat(0.42, 0.075, 0.92, 0, -0.15)]],
  ["#ff7a00", [...[1, -1].map((s) => new TorusGeometry(0.17, 0.07, 5, 12).rotateX(-0.55).translate(s * 0.21, 0.36, 0.34)), flat(0.49, 0.055, 0.28, 0, -0.35)]],
  ["#ff3d8b", [spike(0.22, 0.42, 0.34, 0.55, 0, Math.PI / 2), spike(0.22, 0.42, -0.34, 0.55, 0, -Math.PI / 2), ball(0.11, 0, 0.55, 0)]],
  ["#12a594", [dome(0.2), flat(0.5, 0.08, 0.24), ball(0.18, 0, 0.72, -0.03)]],
  ["#ff4d7d", [dome(0.18), spike(0.36, 0.75, 0.1, 0.45, -0.05, -0.95), ball(0.15, 0.74, 0.9, -0.05)]],
  ["#e5484d", [flat(0.47, 0.13, -0.34, -0.14, 0.15), box(0.2, 0.5, 0.1, 0.34, -0.55, 0.14, 0.35)]],
  ["#8e4ec6", [flat(0.3, 0.11, 0.46), flat(0.2, 0.1, 0.62), flat(0.1, 0.09, 0.76), spike(0.09, 0.26, 0, 0.78, 0)]],
  ["#0b68cb", [dome(0.2), box(0.6, 0.06, 0.36, 0, 0.22, -0.6, 0, -0.2)]],
  ["#46a758", [spike(0.11, 0.62, 0, 0.42, -0.1), spike(0.11, 0.55, 0.18, 0.4, -0.1, -0.6), spike(0.11, 0.55, -0.18, 0.4, -0.1, 0.6)]],
  ["#f5a300", [new CylinderGeometry(0.33, 0.3, 0.17, 12, 1, true).translate(0, 0.52, 0), ...[0, 1, 2, 3, 4].map((k) => spike(0.1, 0.27, Math.sin(k * 1.257) * 0.3, 0.57, Math.cos(k * 1.257) * 0.3))]],
];

// every part in the body's frame, tagged: 0 body, 1 head, 2 and 3 flippers, 4 tail, 5 open eyes, 6 shut eyes, 7 worn
export function ghostGeometry(share = 0.45, worn = true) {
  const D = buildSealD(share), parts = [];
  const add = (g, part, seat = -1) => {
    g.deleteAttribute("uv");
    const n = g.attributes.position.count;
    if (!g.attributes.color) g.setAttribute("color", new BufferAttribute(new Float32Array(n * 3).fill(1), 3)); // the catchlights come bare
    g.setAttribute("aPart", new BufferAttribute(new Float32Array(n).fill(part), 1));
    g.setAttribute("aSeat", new BufferAttribute(new Float32Array(n).fill(seat), 1));
    parts.push(g);
  };
  const head = (g) => g.translate(...PIVOT.head);
  add(D.body.translate(...PIVOT.rear), 0);
  add(head(D.head), 1);
  for (const s of [1, -1]) {
    const f = D.flipper.clone().rotateZ(-FLIPPER_REST.down).rotateY(FLIPPER_REST.back).translate(...PIVOT.shoulder);
    if (s < 0) { f.scale(-1, 1, 1); const i = f.index.array; for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]; }
    add(f, s > 0 ? 2 : 3);
  }
  add(D.tail.translate(...PIVOT.tail), 4);
  for (const g of [D.lenses, D.glints]) add(head(g.translate(...D.eyePivot)), 5);
  add(head(D.shutEyes), 6);
  if (worn) {
    const k = (SKULL[0] + SKULL[1] + SKULL[2]) / 3 / HEAD_RADIUS;
    WORN().forEach(([hex, list], seat) => {
      const c = new Color(hex);
      for (const g of list) {
        g.scale(k * 0.94, k * 0.94, k * 0.94);
        const col = new Float32Array(g.attributes.position.count * 3);
        for (let i = 0; i < col.length; i += 3) col.set([c.r, c.g, c.b], i);
        g.setAttribute("color", new BufferAttribute(col, 3));
        add(head(g), 7, seat);
      }
    });
  }
  return merge(parts);
}

const VERTEX = /* glsl */ `
  attribute float aPart; attribute float aSeat;
  attribute vec4 aPose;
  attribute vec2 aMood;
  attribute vec3 color;
  uniform float uTime; uniform float uOutline; uniform float uGhost;
  varying vec3 vN; varying vec3 vV; varying vec3 vW; varying vec3 vC; varying float vPart; varying float vThere;
  #include <fog_pars_vertex>
  float hash(float a) { return fract(sin(a * 91.7) * 43758.5453); }
  void main() {
    vec3 p = position + normal * uOutline;
    float sleep = aPose.y, move = aMood.x;
    bool gone = (aPart > 6.5 && abs(aSeat - aPose.w) > 0.5) || (aPart > 4.5 && aPart < 5.5 && sleep > 0.5) || (aPart > 5.5 && aPart < 6.5 && sleep < 0.5);
    if (aPart > 1.5 && aPart < 3.5) { float s = aPart < 2.5 ? 1.0 : -1.0; p.y += (p.x * s - 0.3) * sin(aPose.x) * 0.45 * move; p.z += (p.x * s - 0.3) * cos(aPose.x) * 0.6 * move; }
    if (aPart > 3.5 && aPart < 4.5) p.y += sin(aPose.x + 1.6) * 0.16 * move;
    if (aPart == 1.0 || aPart > 4.5) {
      p.y += aPose.z * sin(uTime * 9.0) * 0.07 - sleep * 0.24;
      p.z += aPose.z * sin(uTime * 9.0) * 0.04 - sleep * 0.08;
    }
    p.x += sleep * p.z * p.z * 0.5;
    p.y *= 1.0 + sleep * sin(uTime * 1.7) * 0.06;
    vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.0);
    float h = hash(floor(w.y * 13.0) + floor(uTime * 6.0 + aPose.w) * 7.0);
    w.x += step(0.9, h) * (h - 0.95) * 2.6;
    w.xyz += uGhost * vec3(0.17 + sin(uTime * 2.3 + aPose.w) * 0.12, 0.05, -0.1);
    if (gone) w = modelMatrix * instanceMatrix * vec4(0.0, -3.0, 0.0, 1.0);
    vec4 mvPosition = viewMatrix * w;
    gl_Position = projectionMatrix * mvPosition;
    vN = normalize(mat3(viewMatrix) * mat3(modelMatrix) * mat3(instanceMatrix) * normal);
    vV = -mvPosition.xyz;
    vW = vec3(w.y, normalize(mat3(instanceMatrix) * normal).y, 0.0);
    vC = color; vPart = aPart; vThere = aMood.y;
    #include <fog_vertex>
  }
`;
const FRAGMENT = /* glsl */ `
  uniform float uTime; uniform float uOutline; uniform float uGhost;
  uniform vec3 uDeep; uniform vec3 uCyan; uniform vec3 uViolet; uniform vec3 uLight; uniform vec3 uInk;
  varying vec3 vN; varying vec3 vV; varying vec3 vW; varying vec3 vC; varying float vPart; varying float vThere;
  #include <fog_pars_fragment>
  void main() {
    float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
    float scan = step(0.55, fract(vW.x * 9.0 - uTime * 1.6));
    vec3 col; float a;
    if (uOutline > 0.0) { col = uInk; a = 0.96; }
    else if (uGhost > 0.0) { col = uViolet; a = 0.3 * (0.4 + f) * (0.6 + 0.4 * scan); }
    else {
      col = mix(uDeep, uCyan, smoothstep(-0.55, 0.45, vW.y));
      col = mix(col, uLight, smoothstep(0.55, 1.0, vW.y) * 0.8);
      col = mix(col, uViolet, smoothstep(0.28, 0.62, f));
      col = mix(col, uLight, smoothstep(0.74, 0.95, f) * 0.7);
      if (dot(vC, vec3(0.333)) < 0.06 && vPart < 4.5) col = uInk;
      if (vPart > 6.5) col = mix(vC, uViolet, smoothstep(0.55, 0.95, f));
      if (vPart > 4.5 && vPart < 5.5) col = dot(vC, vec3(0.333)) > 0.5 ? uInk : uLight * 1.3;
      if (vPart > 5.5 && vPart < 6.5) col = uInk;
      col *= 1.0 - 0.13 * scan;
      a = 0.86 + 0.14 * f;
    }
    gl_FragColor = vec4(col, a * vThere);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

function ghostMaterial({ outline = 0, ghost = 0, time }) {
  const m = new ShaderMaterial({
    fog: true, transparent: true, depthWrite: !ghost, ...(outline ? { side: BackSide } : null),
    uniforms: UniformsUtils.merge([UniformsLib.fog, {
      uOutline: { value: outline }, uGhost: { value: ghost },
      uDeep: { value: new Color("#1746b8") }, uCyan: { value: new Color("#2fc6ee") }, uViolet: { value: new Color("#7a35f0") },
      uLight: { value: new Color("#e4fdff") }, uInk: { value: new Color("#1d0f66") },
    }]),
    vertexShader: VERTEX, fragmentShader: FRAGMENT,
  });
  m.uniforms.uTime = time;
  return m;
}

export function ghostFlock(max, { worn = true, double = 0, share = 0.45 } = {}) {
  const g = ghostGeometry(share, worn), time = { value: 0 };
  const pose = new InstancedBufferAttribute(new Float32Array((max + double) * 4), 4);
  const mood = new InstancedBufferAttribute(new Float32Array((max + double) * 2), 2);
  g.setAttribute("aPose", pose);
  g.setAttribute("aMood", mood);
  const fill = inst(g, ghostMaterial({ time }), max, { order: 2 });
  const line = inst(g, ghostMaterial({ outline: 0.045, time }), max, { order: 3 });
  const echo = double ? inst(g, ghostMaterial({ ghost: 1, time }), max + double, { order: 4 }) : null;
  return { g, time, pose, mood, fill, line, echo, meshes: [fill, line, echo].filter(Boolean) };
}
