// THE RADIATION, on the viewer's own eyes: crossing into a radioactive area
// floods the whole view with that area's colour, then at the mutation beat a
// shockwave rings out and the view clears (moments.js RADIATION; live.rad from
// Controller.jsx). Inside an area a faint Geiger shimmer stays at the edges.
// Cool, not creepy, and faint (the owner: "don't do the whole page red, just a
// little, so it's still jolly"): a light tint burning in from the rim, glow
// and sparkle, never grime.
//
// One triangle over the finished frame, in the same pass. It reads nothing
// back: its output is premultiplied, so it keeps 1 - a of the frame and adds
// rgb. Its colours are display values (userData.display, Look.jsx).

import { BufferGeometry, Color, CustomBlending, Float32BufferAttribute, LinearSRGBColorSpace, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial } from "three";
import { RADIATION } from "../../../lib/world/moments";
import { live } from "../../../lib/world/store";

const vertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const fragmentShader = /* glsl */ `
uniform float uStrength; // 0..1 the flood, rising to the mutation beat then clearing
uniform float uAmbient;  // the faint in-area shimmer
uniform float uRing;     // 0..1 the shockwave's progress, or -1
uniform vec3 uColor;
uniform float uTime;
uniform float uAspect;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  float r = length((vUv - 0.5) * vec2(uAspect, 1.0));
  // the flood burns in from the edges: the rim floods, the centre (the seal) stays readable
  vec4 col = vec4(mix(uColor, vec3(1.0), 0.3), 1.0) * (uStrength * (0.06 + 0.3 * smoothstep(0.15, 0.75, r)));
  // a detector's interference: faint bands rolling down the view
  col = mix(col, vec4(0.0, 0.0, 0.0, 1.0), 0.025 * uStrength * smoothstep(0.4, 0.6, fract(vUv.y * 90.0 - uTime * 3.0)));

  // glowing edges, pulsing on a Geiger beat, breathing toward a channel-
  // rotated twin of the area colour for an iridescent (not flat) rim
  float geiger = 0.7 + 0.3 * sin(uTime * 17.0) * sin(uTime * 5.3);
  float shimmer = 0.5 + 0.5 * sin(uTime * 2.2 + r * 9.0);
  vec3 rim = mix(mix(uColor, uColor.gbr, 0.35 * shimmer), vec3(1.0), 0.3);
  col = mix(col, vec4(rim, 1.0), smoothstep(0.38, 0.95, r) * (0.4 * uStrength + 0.1 * uAmbient) * geiger);
  col.a *= 0.7; // it adds more colour than it takes of the frame: light, never grime

  // radiation hitting the lens: sparks that twinkle (fade in, hold, fade
  // out) rather than pop for a single noisy frame
  vec2 cell = floor(vUv * vec2(360.0 * uAspect, 360.0));
  float sparkT = uTime * 3.0;
  float twinkle = 1.0 - abs(2.0 * fract(sparkT) - 1.0);
  float spark = step(1.0 - (0.005 * uStrength + 0.0015 * uAmbient), hash(cell + floor(sparkT)));
  col = mix(col, vec4(mix(uColor, vec3(1.0), 0.5), 1.0), spark * twinkle);

  // the ring itself glows with a thin chromatic fringe (dispersion at its
  // rim), and the mutation beat lands as a flash
  if (uRing >= 0.0) {
    float d = r - uRing * 1.25;
    vec3 q = vec3(d - 0.006, d, d + 0.006);
    vec3 k = exp(-q * q * 420.0) * (1.0 - uRing) * 0.45;
    col = vec4(mix(col.rgb, mix(uColor, vec3(1.0), 0.35), k), col.a + k.g * (1.0 - col.a));
    col = mix(col, vec4(mix(uColor, vec3(1.0), 0.55), 1.0), pow(1.0 - uRing, 10.0) * 0.3);
  }

  gl_FragColor = col;
}
`;

export function radiationPov() {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uStrength: { value: 0 },
      uAmbient: { value: 0 },
      uRing: { value: -1 },
      uColor: { value: new Color("#ffffff") },
      uTime: { value: 0 },
      uAspect: { value: 1 },
    },
    userData: { display: true },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  });
  const mesh = new Mesh(geometry, material);
  mesh.renderOrder = 1000; // over everything the world draws
  mesh.frustumCulled = false;
  mesh.raycast = () => {}; // it is not a thing in the world: no click and no ray hits it
  return mesh;
}

const smooth = (x) => x * x * (3 - 2 * x);

// Drive the triangle from live.rad on the scene clock. `reduced` (prefers
// reduced motion) keeps the colour but drops the ring.
export function stepRadiationPov(mesh, t, aspect, reduced) {
  const u = mesh.material.uniforms;
  const rad = live.rad;
  const since = t - rad.start;
  const M = RADIATION.mutateAt;
  let strength = 0;
  if (rad.id && since >= 0) {
    strength = since < M ? smooth(since / M) : since < M + RADIATION.clear ? 1 - smooth((since - M) / RADIATION.clear) : 0;
  } else if (!rad.id && since >= 0 && since < 0.5) {
    strength = 0.35 * (1 - since / 0.5); // leaving: a short exhale
  }
  const ring = rad.id && since >= M && since < M + RADIATION.ring ? (since - M) / RADIATION.ring : -1;
  if (rad.color !== mesh.userData.hex) {
    mesh.userData.hex = rad.color;
    u.uColor.value.setStyle(rad.color, LinearSRGBColorSpace); // as written: no conversion to linear
  }
  if (live.stageOn) strength = 0; // the cutscene owns the view; the coat still mutates
  u.uStrength.value = reduced ? strength * 0.4 : strength;
  u.uAmbient.value = rad.id && !live.inStage ? 1 : 0; // the stage is its own colour
  u.uRing.value = reduced || live.stageOn ? -1 : ring;
  u.uTime.value = t;
  u.uAspect.value = aspect;
  mesh.visible = u.uStrength.value > 0.001 || u.uAmbient.value > 0 || u.uRing.value >= 0;
}
