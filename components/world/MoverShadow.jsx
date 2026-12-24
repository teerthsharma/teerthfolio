"use client";

// Shade under what moves (the island's own is baked: lib/world/shading.js). The pup and the gulls are flattened along the sun
// ray onto the ground, the other solids share one soft instanced blob. Both multiply the frame, less where it is shaded already.
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { CustomBlending, LessDepth, Matrix4, Object3D, PlaneGeometry, ShaderMaterial, SrcColorFactor, Vector3, Vector4, ZeroFactor } from "three";
import { cull, packVisible } from "../../lib/world/cull";
import { ROAD_Y } from "../../lib/world/highwayCars";
import { TINT } from "../../lib/world/shading";
import { getUi, live } from "../../lib/world/store";
import { heightAt } from "../../lib/world/terrain";
import { COLONY } from "./life/seals-seed";

cull.hold = () => live.stageOn || getUi().cutscene != null;

const RUN = [14 / 26, -12 / 26]; // ground metres per metre of height, away from Island.jsx's sun
// shade(): what taking the sun away multiplies sunlit snow by (linear), and nothing where the bake already has it shaded. The
// test is the one for standing things in lib/world/shading.js, so a plinth or a road is not taken for the dark ground under it.
const SHADE = /* glsl */ `
  uniform sampler2D tSun;
  uniform vec4 uRect;
  uniform float uBake, uStrength;
  varying vec3 vW;
  vec4 shade(float amount) {
    float y = max(vW.y + 0.15, 0.0);
    float top = texture2D(tSun, (vW.xz + vec2(${RUN}) * y - uRect.xy) * uRect.zw).g;
    top *= top * 90.0; // the height of the first thing the sun ray meets on its way up
    float sun = mix(1.0, smoothstep(top * 0.98 - 0.45, top * 0.99 - 0.15, y), uBake);
    return vec4(mix(vec3(1.0), vec3(0.39, 0.53, 1.0), amount * uStrength * sun), 1.0);
  }`;

const multiply = ({ uniforms, ...rest }) => new ShaderMaterial({
  transparent: true,
  blending: CustomBlending,
  blendSrc: ZeroFactor,
  blendDst: SrcColorFactor,
  uniforms: { tSun: TINT.tSun, uRect: TINT.uRect, uBake: TINT.uBake, ...uniforms },
  ...rest,
});

// begin: GLSL that makes `transformed` out of `position` (the gulls flap there). userData.lay is the mesh's onBeforeRender.
export function flatShadow({ begin = "vec3 transformed = position;", head = "", uniforms, lift = 0.04, strength = 0.9 } = {}) {
  const inverse = new Matrix4(), plane = new Vector4(), port = new Vector4();
  const m = multiply({
    depthFunc: LessDepth,
    uniforms: { ...uniforms, uStrength: { value: strength }, uY: { value: 0.02 }, uOn: { value: 1 }, uPlane: { value: new Vector3() } },
    vertexShader: /* glsl */ `
      uniform float uY, uOn, uBake;
      ${head}
      varying vec3 vW;
      void main() {
        ${begin}
        vec4 w = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          w = instanceMatrix * w;
        #endif
        w = modelMatrix * w;
        w.xz += vec2(${RUN}) * max(w.y - uY, 0.0);
        w.y = uY;
        vW = w.xyz;
        gl_Position = uOn * uBake > 0.5 ? projectionMatrix * viewMatrix * w : vec4(0.0, 0.0, -2.0, 1.0); // off: clipped
      }`,
    // one depth per pixel, the same bits from every triangle: the strict test keeps one layer, so limbs never darken twice
    fragmentShader: /* glsl */ `
      uniform vec3 uPlane;
      ${SHADE}
      void main() {
        gl_FragDepth = dot(uPlane, vec3(gl_FragCoord.xy, 1.0));
        gl_FragColor = shade(1.0);
        #include <colorspace_fragment>
      }`,
  });
  m.userData.lay = (renderer, scene, camera) => {
    inverse.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse).transpose();
    plane.set(0, 1, 0, -(m.uniforms.uY.value + lift)).applyMatrix4(inverse); // the ground, `lift` up, in clip space
    renderer.getCurrentViewport(port);
    const a = -plane.x / (plane.z * port.z), b = -plane.y / (plane.z * port.w);
    m.uniforms.uPlane.value.set(a, b, 0.5 - (0.5 * (plane.w - plane.x - plane.y)) / plane.z - a * port.x - b * port.y);
    m.uniformsNeedUpdate = true;
  };
  return m;
}

export const pupShadow = flatShadow(); // Seal.jsx sets uY and uOn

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
  if (c[0] !== p.x || c[1] !== p.z) { c[0] = p.x; c[1] = p.z; c[2] = Math.max(0, heightAt(p.x, p.z)); }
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

  return <instancedMesh ref={ref} args={[QUAD, BLOB, SLOTS]} renderOrder={1} frustumCulled={false} raycast={() => null} />;
}
