// THE BOOT'S SHADERS. A lit material is a 72 KB program that takes the driver up to seconds to link; the island has 39 of them, and the
// other 60 programs together are lighter than ten. So the first picture does not wait for the lit ones: until a material's own program
// is linked its meshes are drawn with a stand-in of 2 KB (same albedo, sun, sky and tint; no cast shadow, no gloss), and each real
// program takes its meshes over as it arrives. Scene.jsx FirstFrame drives it. `userData.essential` marks the materials that get no
// stand-in and are waited for: the ground, the river, the pup.
import { ShaderMaterial, UniformsLib, UniformsUtils, Color } from "three";
import { TINT } from "../../lib/world/litTint";
import { LIGHT } from "./palette";

const PER_FRAME = 2; // real programs requested, and taken into use, in one frame once the visitor plays
const STEP_MS = 4; // of background requests in one frame
const COMPLETION_STATUS = 0x91b1; // KHR_parallel_shader_compile
const UNLINKED = new Error("unlinked");

const vertexShader = `
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
varying vec3 vN; varying vec3 vV; varying float vY; varying vec2 vUv0;
void main() {
  #include <color_vertex>
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <project_vertex>
  #include <fog_vertex>
  vN = transformedNormal;
  vV = -mvPosition.xyz;
  vec4 w = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    w = instanceMatrix * w;
  #endif
  vY = (modelMatrix * w).y;
  vUv0 = uv;
}`;

// The terms and weights of the lit material: Lambert over pi for the two lights, the environment as sky over ground, then litTint.
const fragmentShader = `
#include <common>
#include <color_pars_fragment>
#include <fog_pars_fragment>
uniform vec3 uColor, uEmissive, uSun, uRim, uSky, uGround, uShadowTint, uBounce;
uniform float uGlow, uOpacity, uFlat, uTinted, uShadowK, uBounceK;
#ifdef MAP
uniform sampler2D uMap;
#endif
varying vec3 vN; varying vec3 vV; varying float vY; varying vec2 vUv0;
void main() {
  vec4 diffuseColor = vec4(uColor, uOpacity);
  #ifdef MAP
    diffuseColor *= texture2D(uMap, vUv0);
  #endif
  #include <color_fragment>
  vec3 n = uFlat > 0.5 ? cross(dFdx(vV), dFdy(vV)) : gl_FrontFacing ? vN : -vN;
  n = inverseTransformDirection(normalize(n), viewMatrix);
  float sun = dot(n, normalize(vec3(-14.0, 26.0, 12.0)));
  vec3 light = uSun * max(sun, 0.0) + uRim * max(dot(n, normalize(vec3(14.0, 10.0, -8.0))), 0.0) + mix(uGround, uSky, 0.5 + 0.5 * n.y);
  light += uTinted * (uShadowTint * (1.0 - smoothstep(-0.05, 0.3, sun)) * uShadowK + uBounce * clamp(0.3 - 0.7 * n.y, 0.0, 1.0) * exp(-max(vY, 0.0) / 5.0) * uBounceK);
  gl_FragColor = vec4(diffuseColor.rgb * light + uEmissive * uGlow, diffuseColor.a);
  #include <fog_fragment>
}`;

const scaled = (hex, k) => ({ value: new Color(hex).multiplyScalar(k) });
const HEMI = LIGHT.env + LIGHT.hemiIntensity / Math.PI;
const LIGHTS = {
  uSun: scaled(LIGHT.sun, LIGHT.sunIntensity / Math.PI),
  uRim: scaled(LIGHT.rim, LIGHT.rimIntensity / Math.PI),
  uSky: scaled(LIGHT.hemiSky, HEMI),
  uGround: scaled(LIGHT.hemiGround, HEMI),
  uShadowTint: TINT.uShadowTint, uShadowK: TINT.uShadowK, uBounce: TINT.uBounce, uBounceK: TINT.uBounceK,
};

const made = new WeakMap();
const COPIED = ["side", "transparent", "vertexColors"]; // part of the program key
const STATE = ["blending", "depthTest", "depthWrite", "polygonOffset", "polygonOffsetFactor", "polygonOffsetUnits", "forceSinglePass"];

// The stand-in of a lit material, in step with it; null for a material that has none.
export function standIn(m) {
  if (!m.isMeshStandardMaterial || m.userData.essential) return null;
  let s = made.get(m);
  if (!s) {
    s = new ShaderMaterial({
      vertexShader, fragmentShader, fog: true, defines: m.map ? { MAP: 1 } : {},
      uniforms: {
        ...UniformsUtils.clone(UniformsLib.fog), ...LIGHTS,
        uColor: { value: m.color }, uEmissive: { value: m.emissive }, uMap: { value: m.map }, uGlow: { value: 0 }, uOpacity: { value: 1 },
        uFlat: { value: m.flatShading ? 1 : 0 }, uTinted: { value: m.userData.litTint ? 1 : 0 },
      },
    });
    made.set(m, s);
  }
  for (const k of COPIED) if (s[k] !== m[k]) { s[k] = m[k]; s.needsUpdate = true; }
  for (const k of STATE) s[k] = m[k];
  s.uniforms.uGlow.value = m.emissiveIntensity;
  s.uniforms.uOpacity.value = m.opacity;
  return s;
}

// Takes over the renderer's draw call and its questions about links until close().
export function openBoot(gl) {
  const ctx = gl.getContext(), draw = gl.renderBufferDirect, ask = ctx.getProgramParameter, log = ctx.getProgramInfoLog;
  const parallel = gl.extensions.has("KHR_parallel_shader_compile"); // without it a link cannot be watched: it is paid when first used
  let mode = "off"; // "dry": every program is requested, none is waited for. "live": the island plays, unlinked programs stand aside.
  let world = null, calm = false, rationed = false, asked = 0, taken = 0, open = null, standing = 0, queue = null;

  const allowed = (program) => {
    if (mode === "off" || program === open) return true;
    if (mode === "dry" || (rationed && taken >= PER_FRAME)) return false;
    if (parallel && !ask.call(ctx, program, COMPLETION_STATUS)) return false;
    open = program; // three asks several questions the first time it uses a program: one answer covers them
    if (rationed) taken += 1;
    return true;
  };
  const gate = (real) => function (program, what) {
    if (what !== COMPLETION_STATUS && !allowed(program)) throw UNLINKED;
    return real.call(ctx, program, what);
  };
  ctx.getProgramParameter = gate(ask); // own properties over the prototype's
  ctx.getProgramInfoLog = gate(log);

  const attempt = (args) => {
    const before = gl.info.programs.length;
    try { draw.apply(gl, args); return true; } catch (e) { if (e !== UNLINKED) throw e; return false; } finally { asked += gl.info.programs.length - before; }
  };
  const outright = (args) => {
    const was = mode;
    mode = "off";
    try { draw.apply(gl, args); } finally { mode = was; }
  };
  gl.renderBufferDirect = (...args) => {
    const [, scene, , material] = args;
    if (mode === "off") return void draw.apply(gl, args);
    if (mode === "live" && scene && scene !== world) return outright(args); // a full-screen pass: skipping one would blank the picture
    const s = standIn(material);
    const own = mode === "live" && (gl.properties.get(material).currentProgram || asked < PER_FRAME);
    rationed = calm && Boolean(s); // only what has a stand-in can wait its turn
    const drawn = (!s || own) && attempt(args);
    rationed = false;
    if (drawn) return;
    if (s) {
      standing += 1;
      args[3] = s;
      if (attempt(args)) return;
    }
    if (mode === "live" && !calm) outright(args); // no holes before the visitor may steer: a link that is still running is waited for
  };

  const into = (target, run) => {
    const prev = gl.getRenderTarget();
    gl.setRenderTarget(target); // the program key carries the target: link for the one the world is drawn into
    try { run(); } finally { gl.setRenderTarget(prev); }
  };

  // One mesh per lit program the island can ask for.
  const lit = (scene) => {
    const found = new Map();
    scene.traverse((o) => {
      if (!o.isMesh || Array.isArray(o.material) || !standIn(o.material)) return;
      found.set(`${o.material.uuid}|${o.isInstancedMesh}|${Boolean(o.instanceColor)}`, o);
    });
    return [...found.values()];
  };

  return {
    // Requests every program the first picture waits for.
    request(scene, camera, composer) {
      const swapped = [];
      mode = "dry";
      try {
        scene.traverse((o) => {
          const s = o.material && !Array.isArray(o.material) && standIn(o.material);
          if (s) { swapped.push([o, o.material]); o.material = s; }
        });
        into(composer.inputBuffer, () => gl.compile(scene, camera)); // the whole island, seen or not
        for (const [o, m] of swapped) o.material = m;
        composer.render(0); // the passes and the shadow map
      } finally {
        for (const [o, m] of swapped) o.material = m;
        mode = "off";
        if (scene.environment) scene.environment.needsPMREMUpdate = true; // its prefilter passes were requested, not drawn
      }
    },
    play(scene) { world = scene; mode = "live"; },
    // Once a frame while the island plays; `quiet` from the moment the visitor may steer. True when every real program is in use.
    step(scene, camera, composer, quiet) {
      const settled = standing === 0;
      calm = quiet;
      asked = taken = standing = 0;
      if (!quiet) return false;
      queue ??= lit(scene);
      into(composer.inputBuffer, () => {
        for (const t = performance.now(); queue.length && asked < PER_FRAME && performance.now() - t < STEP_MS;) {
          const o = queue.pop(), before = gl.info.programs.length;
          if (o.parent) gl.compile(o, camera, scene);
          asked += gl.info.programs.length - before;
        }
      });
      return settled && !queue.length && gl.info.programs.every((p) => p.isReady());
    },
    close() {
      delete ctx.getProgramParameter;
      delete ctx.getProgramInfoLog;
      gl.renderBufferDirect = draw;
    },
  };
}
