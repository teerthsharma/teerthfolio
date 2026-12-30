"use client";

// Shade under what moves (the island's own is baked: lib/world/shading.js). The pup and the gulls are flattened along the sun
// ray onto the ground's slope, the other solids share one soft instanced blob. Both multiply the frame, less where it is
// shaded already.
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { CustomBlending, LessDepth, Matrix4, Object3D, PlaneGeometry, ShaderMaterial, SrcColorFactor, Vector3, Vector4, ZeroFactor } from "three";
import { cull, packVisible } from "../../lib/world/cull";
import { ROAD_Y } from "../../lib/world/highwayCars";
import { plinthLift } from "../../lib/world/plinth";
import { TINT } from "../../lib/world/shading";
import { getUi, live } from "../../lib/world/store";
import { deckY } from "../../lib/world/bridges";
import { heightAt } from "../../lib/world/terrain";
import { COLONY } from "./life/seals-seed";

cull.hold = () => live.stageOn || getUi().cutscene != null;

const RUN = [14 / 26, -12 / 26]; // ground metres per metre of height, away from Island.jsx's sun
// shade(): what taking the sun away multiplies sunlit ground by (linear; SNOW unless uTint says), and nothing where the bake already has it shaded. The
// test is the one for standing things in lib/world/shading.js, so a plinth or a road is not taken for the dark ground under it.
const SNOW = [0.39, 0.53, 1.0];
const SHADE = /* glsl */ `
  uniform sampler2D tSun;
  uniform vec4 uRect;
  uniform float uBake, uStrength;
  uniform vec3 uTint;
  varying vec3 vW;
  vec4 shade(float amount) {
    float y = max(vW.y + 0.15, 0.0);
    float top = texture2D(tSun, (vW.xz + vec2(${RUN}) * y - uRect.xy) * uRect.zw).g;
    top *= top * 90.0; // the height of the first thing the sun ray meets on its way up
    float sun = mix(1.0, smoothstep(top * 0.98 - 0.45, top * 0.99 - 0.15, y), uBake);
    return vec4(mix(vec3(1.0), uTint, amount * uStrength * sun), 1.0);
  }`;

const multiply = ({ uniforms, ...rest }) => new ShaderMaterial({
  transparent: true,
  blending: CustomBlending,
  blendSrc: ZeroFactor,
  blendDst: SrcColorFactor,
  uniforms: { tSun: TINT.tSun, uRect: TINT.uRect, uBake: TINT.uBake, uTint: { value: new Vector3(...SNOW) }, ...uniforms },
  ...rest,
});

const E = 0.5; // m to each side the ground's slope is read
const surface = (x, z) => Math.max(0, heightAt(x, z), deckY(x, z));
const flatter = (a, b) => (a * b <= 0 ? 0 : Math.abs(a) < Math.abs(b) ? a : b);

// The ground round (x, z), h high there, as the plane y = out.x * x + out.y * z + out.z. Each slope is the flatter side's, so
// the edge of a flat top (the rise's crown) does not tilt it. The spawn plinth is a step, not a slope: it tilts nothing.
export function groundPlane(out, x, z, h) {
  const at = surface(x, z);
  const sx = flatter(surface(x + E, z) - at, at - surface(x - E, z)) / E;
  const sz = flatter(surface(x, z + E) - at, at - surface(x, z - E)) / E;
  return out.set(sx, sz, h - sx * x - sz * z);
}

// The plane where the shadow of something flying at (x, y, z) lands. Under a peak that reaches the flyer it stays on the plain.
export function groundUnderFlyer(out, x, y, z) {
  const land = (x, z) => Math.max(surface(x, z), plinthLift(x, z));
  const drop = Math.max(0, y - land(x + RUN[0] * y, z + RUN[1] * y));
  const sx = x + RUN[0] * drop, sz = z + RUN[1] * drop, h = land(sx, sz);
  return h < y - 1 ? groundPlane(out, sx, sz, h + 0.02) : out.set(0, 0, 0.02);
}

// begin: GLSL that makes `transformed` out of `position` (the gulls flap there). userData.lay is the mesh's onBeforeRender.
export function flatShadow({ begin = "vec3 transformed = position;", head = "", uniforms, lift = 0.04, strength = 0.9, tint = SNOW } = {}) {
  const m = multiply({
    depthFunc: LessDepth,
    uniforms: {
      ...uniforms,
      uTint: { value: new Vector3(...tint) },
      uStrength: { value: strength }, uOn: { value: 1 }, uLift: { value: lift },
      uGround: { value: new Vector3(0, 0, 0.02) }, uToClip: { value: new Matrix4() }, uPort: { value: new Vector4() },
    },
    vertexShader: /* glsl */ `
      uniform float uOn, uBake;
      #ifdef USE_INSTANCING
        attribute vec3 aGround; // one plane a piece (groundPlane)
      #else
        uniform vec3 uGround;
        #define aGround uGround
      #endif
      ${head}
      varying vec3 vW;
      flat varying vec3 vGround;
      void main() {
        ${begin}
        vec4 w = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          w = instanceMatrix * w;
        #endif
        w = modelMatrix * w;
        vGround = aGround;
        float drop = max(w.y - dot(vec3(w.xz, 1.0), aGround), 0.0) / max(1.0 + dot(aGround.xy, vec2(${RUN})), 0.5);
        w.xz += vec2(${RUN}) * drop;
        w.y = dot(vec3(w.xz, 1.0), aGround);
        vW = w.xyz;
        gl_Position = uOn * uBake > 0.5 ? projectionMatrix * viewMatrix * w : vec4(0.0, 0.0, -2.0, 1.0); // off: clipped
      }`,
    // one depth per pixel, the same bits from every triangle: the strict test keeps one layer, so limbs never darken twice
    fragmentShader: /* glsl */ `
      uniform mat4 uToClip; // takes a world plane to clip space
      uniform vec4 uPort;
      uniform float uLift;
      flat varying vec3 vGround;
      ${SHADE}
      void main() {
        vec4 p = uToClip * vec4(-vGround.x, 1.0, -vGround.y, -vGround.z - uLift); // the ground, uLift up
        vec2 ndc = 2.0 * (gl_FragCoord.xy - uPort.xy) / uPort.zw - 1.0;
        gl_FragDepth = 0.5 - 0.5 * dot(p.xyw, vec3(ndc, 1.0)) / p.z;
        gl_FragColor = shade(1.0);
        #include <colorspace_fragment>
      }`,
  });
  m.userData.lay = (renderer, scene, camera) => {
    m.uniforms.uToClip.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse).transpose();
    renderer.getCurrentViewport(m.uniforms.uPort.value);
    m.uniformsNeedUpdate = true;
  };
  return m;
}

export const pupShadow = flatShadow(); // Seal.jsx sets uGround and uOn

export function FlatShadow({ geometry }) {
  return <mesh geometry={geometry} material={pupShadow} onBeforeRender={pupShadow.userData.lay} renderOrder={1.5} frustumCulled={false} raycast={() => null} />;
}

let island = null;
// false while a scene has put the island away: then there is nothing to cast on
export function groundShown(scene) {
  if (!island) scene.traverse((o) => { if (o.material?.defines && "GROUND" in o.material.defines) island = o; });
  for (let o = island; o; o = o.parent) if (!o.visible) return false;
  return true;
}

// height over radius of each kind of solid in live.props; a kind that is not listed gets no blob
const TALL = { penguin: 3, snowball: 1.7, beachball: 1.7, bowlball: 1.7, tnt: 1.5, crate: 1.3, cube: 4, cone: 2.2, pin: 3.5, ring: 0.4, fish: 0.4, car: 0.8, seal: 0.9 };
const SEALS = COLONY.map((s) => ({ kind: "seal", x: s.x, z: s.z, radius: s.scale * 0.85, h: s.restYaw }));
const SLOTS = 256;
const DOWN_SUN = Math.atan2(RUN[0], RUN[1]);
const OFF = new Matrix4().makeScale(0, 0, 0);
const QUAD = new PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
const BLOB = multiply({
  depthWrite: false,
  uniforms: { uStrength: { value: 0.85 } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    varying vec3 vW;
    void main() {
      vUv = uv;
      vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
      vW = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: /* glsl */ `
    varying vec2 vUv;
    ${SHADE}
    void main() {
      gl_FragColor = shade(1.0 - smoothstep(0.5, 1.0, length(vUv * 2.0 - 1.0)));
      #include <colorspace_fragment>
    }`,
});

const dummy = new Object3D();
const under = new WeakMap(); // prop -> [x, z, ground height there]
function ground(p) {
  let c = under.get(p);
  if (!c) under.set(p, (c = [NaN, NaN, 0]));
  if (c[0] !== p.x || c[1] !== p.z) { c[0] = p.x; c[1] = p.z; c[2] = surface(p.x, p.z); }
  return c[2];
}

export function Blobs() {
  const ref = useRef();
  const used = useRef(0);

  useEffect(() => {
    for (let i = 0; i < SLOTS; i++) ref.current.setMatrixAt(i, OFF);
    packVisible(ref.current);
  }, []);

  useFrame(() => {
    const mesh = ref.current;
    let n = 0;
    for (const list of [live.props, SEALS]) {
      for (const p of list) {
        const tall = TALL[p.kind];
        if (tall === undefined || p.gone || n === SLOTS) continue;
        const y = p.kind === "car" ? ROAD_Y + 0.03 : ground(p) + 0.04;
        if (y > 0.5) continue; // buried in a mountain
        const long = p.kind === "car" || p.kind === "seal"; // lies along its own heading, not down the sun
        const run = long ? 0 : (p.y ?? 0) + tall * p.radius * 0.42; // metres down-sun: half the thing's height
        dummy.position.set(p.x + RUN[0] * run, y, p.z + RUN[1] * run);
        dummy.rotation.set(0, long ? p.h : DOWN_SUN, 0);
        dummy.scale.set(p.radius * (long ? 0.85 : 1.2), 1, p.radius * (long ? 1.3 : 1.2 + tall * 0.2));
        dummy.updateMatrix();
        mesh.setMatrixAt(n++, dummy.matrix);
      }
    }
    for (let i = n; i < used.current; i++) mesh.setMatrixAt(i, OFF);
    used.current = n;
  });

  return <instancedMesh ref={ref} args={[QUAD, BLOB, SLOTS]} userData={{ mover: true }} renderOrder={1} frustumCulled={false} raycast={() => null} />;
}
