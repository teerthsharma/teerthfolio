// The hideout's four programs: carved stone and everything on it, cloth with the cloud painted in its own metres, the floor
// that opens, and the motes. They share one light: a lantern per seat, burning as that seat wakes.

import { AdditiveBlending, DoubleSide, ShaderMaterial, UniformsLib, UniformsUtils, Vector2, Vector3 } from "three";
import { TINT } from "../../../../lib/world/litTint";
import { CLOUD_GLSL } from "./parts";
import { LAMPS, RING_R } from "./seats";

export function uniforms(plates) {
  return {
    uTime: { value: 0 },
    uWake: { value: new Float32Array(12) },
    uLampPos: { value: LAMPS.map(({ x, y, z }) => new Vector3(x, y, z)) },
    uLampCol: { value: LAMPS.map(() => new Vector3()) },
    uDoor: { value: 0 },
    uSink: { value: 0 },
    uLean: { value: new Vector2() }, // m the red cloud leans toward the pup, on the floor
    uHome: { value: 0 }, // echoes in their seats
    uScale: { value: 600 },
    uAsk: { value: 0 }, // 0..1, the head statue asking: its eyes open and burn red
    uPlates: { value: plates },
    uPup: TINT.uPup,
    uCut: TINT.uCut,
  };
}

const make = (shared, options) => new ShaderMaterial({ fog: true, ...options, uniforms: Object.assign(UniformsUtils.clone(UniformsLib.fog), shared) });

const LAMP_GLSL = /* glsl */ `
uniform float uWake[12];
uniform vec3 uLampPos[11];
uniform vec3 uLampCol[11];
vec3 lampLight(vec3 p, vec3 n) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 11; i++) {
    vec3 d = uLampPos[i] - p;
    float r2 = dot(d, d);
    sum += uLampCol[i] * (0.25 + 0.75 * max(dot(n, d) * inversesqrt(r2 + 0.01), 0.0)) / (1.0 + r2 * 0.7);
  }
  return sum;
}`;

// the island's cutaway, for what stands between the lens and the pup
const CUT_GLSL = /* glsl */ `
uniform vec3 uPup;
uniform float uCut;
void cutaway(vec3 world) {
  if (uCut <= 0.0 || world.y < uPup.y + 0.35) return;
  vec3 ray = uPup - cameraPosition, rel = world - cameraPosition;
  float t = dot(rel, ray) / dot(ray, ray);
  rel -= ray * t;
  float R = 1.7 * t;
  float p = smoothstep(1.0, 0.35, dot(rel, rel) / (R * R)) * step(t, 0.92) * uCut;
  if (p > fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard;
}`;

const MOON_GLSL = /* glsl */ `
const vec3 MOON = vec3(0.2, 0.27, 0.45);
float moonRim(vec3 n, vec3 v) { return smoothstep(0.35, 0.95, 1.0 - abs(dot(n, v))) * clamp(0.65 + 0.5 * n.y, 0.0, 1.0); }`;

const END = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>`;

export const stoneMaterial = (shared, options) => make(shared, {
  vertexColors: true,
  ...options,
  vertexShader: /* glsl */ `
    attribute float aSeat;
    attribute vec2 aFx;
    attribute vec4 aEye;
    ${LAMP_GLSL}
    uniform float uTime, uAsk;
    varying vec3 vCol, vLamp, vN, vWorld;
    varying vec2 vUv, vFx;
    varying float vPlate, vSleep;
    #include <fog_pars_vertex>
    void main() {
      float w = aSeat < -0.5 ? 1.0 : uWake[int(aSeat + 0.5)];
      vec3 p = position;
      int kind = int(aEye.w + 0.5);
      float ask = aSeat > -0.5 && aSeat < 0.5 ? uAsk : 0.0;
      float open = max(w, ask); // the eyes of a statue that asks are open, lit seat or not
      if (kind == 1) p = aEye.xyz + (p - aEye.xyz) * vec3(step(0.001, open), smoothstep(0.12, 0.8, open), step(0.001, open));
      else if (kind == 2) p = aEye.xyz + (p - aEye.xyz) * step(open, 0.12);
      else if (kind == 3) p = aEye.xyz + (p - aEye.xyz) * (smoothstep(0.0, 1.0, w) + 0.12 * sin(w * 3.14159));
      vec3 c = color;
      // unlit: stone goes cool, paper goes dark
      if (aSeat > -0.5 && aSeat < 10.5) c = mix(aFx.y < 0.0 ? c * vec3(0.12, 0.1, 0.22) + vec3(0.012, 0.0, 0.008) : vec3(dot(c, vec3(0.21, 0.72, 0.07))) * vec3(0.66, 0.72, 0.96), c, w);
      float flash = aSeat < -0.5 ? 0.0 : sin(w * 3.14159);
      float flicker = 0.93 + 0.07 * sin(uTime * 7.0 + aSeat * 2.3) * sin(uTime * 3.1 + aSeat);
      float glow = aFx.x * (aSeat < -0.5 ? 1.0 : w) * flicker + flash * 0.55;
      if (kind == 1 && aFx.x > 0.0) { // lens and glint, not the pupil
        c = mix(c, vec3(1.0, 0.004, 0.0), ask);
        glow = mix(glow, 1.7, ask);
      }
      vCol = c;
      vFx = vec2(glow, aFx.y);
      vPlate = kind == 4 ? 1.0 : 0.0;
      vSleep = aSeat > -0.5 && aSeat < 10.5 ? 1.0 - w : 0.0;
      vUv = uv;
      vN = normal;
      vec4 world = modelMatrix * vec4(p, 1.0);
      vWorld = world.xyz;
      float ring = length(p.xz) - ${RING_R.toFixed(2)};
      vLamp = lampLight(p, normal) + vec3(0.55, 0.03, 0.05) * exp(-(ring * ring + p.y * p.y) * 1.1);
      vec4 mvPosition = viewMatrix * world;
      gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D uPlates;
    varying vec3 vCol, vLamp, vN, vWorld;
    varying vec2 vUv, vFx;
    varying float vPlate, vSleep;
    #include <fog_pars_fragment>
    ${CUT_GLSL}
    ${MOON_GLSL}
    void main() {
// brass is not lit by the lanterns: it must read the same everywhere
      if (vPlate > 0.5) {
        gl_FragColor = vec4(vCol * texture2D(uPlates, vUv).rgb * (0.82 + vFx.x * 2.6), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        return;
      }
      cutaway(vWorld);
      vec3 n = normalize(vN);
      if (!gl_FrontFacing) n = -n;
      vec3 v = normalize(cameraPosition - vWorld);
      const vec3 KEY = vec3(-0.36, 0.72, 0.6);
      vec3 light = mix(vec3(0.2, 0.13, 0.3), vec3(0.52, 0.47, 0.66), n.y * 0.5 + 0.5) + vec3(0.84, 0.76, 0.76) * max(dot(n, KEY), 0.0) + vLamp;
      vec3 albedo = vCol;
      float rim = pow(1.0 - abs(dot(n, v)), 3.0);
      vec3 col = albedo * light + rim * vec3(0.12, 0.09, 0.3);
      if (vFx.y > 0.0) {
        vec3 r = reflect(-v, n);
        float spec = pow(max(dot(r, KEY), 0.0), 18.0);
        vec3 metal = albedo * (0.2 + 0.75 * smoothstep(-0.5, 0.9, r.y) + 0.5 * pow(max(r.z, 0.0), 3.0)) + albedo * vLamp * 0.6 + spec * (albedo + 0.35);
        col = mix(col, metal, vFx.y);
      }
      col += albedo * vFx.x + MOON * moonRim(n, v) * vSleep;
      gl_FragColor = vec4(col, 1.0);${END}
    }`,
});

export const clothMaterial = (shared) => make(shared, {
  side: DoubleSide,
  vertexColors: true,
  vertexShader: /* glsl */ `
    attribute float aSeat, aR, aEdge;
    ${LAMP_GLSL}
    uniform float uTime;
    varying vec3 vCol, vLamp, vN, vWorld;
    varying vec2 vUv;
    varying float vR, vEdge, vWake, vSeat;
    #include <fog_pars_vertex>
    void main() {
      vec3 p = position;
      if (aR < 0.0) p += normal * sin(uTime * 1.1 + position.x * 2.0 + uv.y * 2.4) * 0.05 * smoothstep(0.7, -0.7, uv.y);
      vCol = color;
      vUv = uv;
      vR = aR;
      vEdge = aEdge;
      vSeat = aSeat;
      vWake = aSeat < -0.5 ? 0.0 : uWake[int(aSeat + 0.5)];
      vN = normal;
      vec4 world = modelMatrix * vec4(p, 1.0);
      vWorld = world.xyz;
      vLamp = lampLight(p, normal);
      vec4 mvPosition = viewMatrix * world;
      gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    varying vec3 vCol, vLamp, vN, vWorld;
    varying vec2 vUv;
    varying float vR, vEdge, vWake, vSeat;
    #include <fog_pars_fragment>
    ${CUT_GLSL}
    ${CLOUD_GLSL}
    ${MOON_GLSL}
    float cloud(vec2 at, float size) { return cloudSd(at / size) * size; }
    void main() {
      cutaway(vWorld);
      vec3 n = normalize(vN);
      if (!gl_FrontFacing) n = -n;
      vec3 v = normalize(cameraPosition - vWorld);
      const vec3 KEY = vec3(-0.36, 0.72, 0.6);
      float key = max(dot(n, KEY), 0.0);
      vec3 light = mix(vec3(0.34, 0.24, 0.46), vec3(0.75, 0.68, 0.9), n.y * 0.5 + 0.5) + vec3(0.7, 0.58, 0.54) * key + vLamp * 0.8;
      float d = 9.0;
      vec3 col;
      if (vR < 0.0) {
        d = cloud(vUv, 0.36);
        float weave = 0.94 + 0.06 * sin(vUv.x * 90.0) * sin(vUv.y * 90.0);
        col = vec3(0.3, 0.2, 0.17) * weave * (1.0 - 0.45 * smoothstep(0.3, 0.41, abs(vUv.x)));
      } else {
        float j = sin(vSeat * 2.7) * 0.2;
        #define AT(th, s, size) d = min(d, cloud(vec2((mod(vUv.x - (th) - j + 3.14159265, 6.2831853) - 3.14159265) * vR, vUv.y - (s)), size));
        AT(-0.62, 0.4, 0.3)
        AT(0.66, 0.86, 0.27)
        AT(2.45, 0.46, 0.34)
        AT(-2.05, 0.95, 0.27)
        float fold = 0.8 + 0.2 * sin(vUv.x * 9.0 + vSeat) * smoothstep(0.9, 0.0, vUv.y);
        col = mix(vec3(0.017, 0.012, 0.03) + vCol * 0.03, vec3(0.048, 0.054, 0.088), 1.0 - vWake) * fold;
      }
      float aa = fwidth(d) * 0.8 + 0.0015;
      float inRim = 1.0 - smoothstep(0.034 - aa, 0.034 + aa, d);
      // asleep the cloak is slate in moonlight, a step off the wall, with a cool edge that parts it from its neighbour
      float sleep = vR < 0.0 ? 0.0 : 1.0 - vWake;
      float inRed = 1.0 - smoothstep(-aa, aa, d);
      vec3 rimCol = mix(vec3(0.78, 0.74, 0.74), vCol, vWake * 0.75);
      col = mix(col, rimCol, inRim);
      col = mix(col, vec3(0.45, 0.008, 0.022), inRed);
      vec3 glow = vec3(0.0);
      if (vR >= 0.0) {
        // the collar's lining, its pale lip and the front seam
        if (!gl_FrontFacing && vEdge > 0.6) col = vec3(0.2, 0.004, 0.02);
        col = mix(col, rimCol * 0.5, smoothstep(0.965, 0.985, vEdge));
        col = mix(col, vec3(0.14, 0.11, 0.2), (1.0 - smoothstep(0.012, 0.022, abs(vUv.x) * vR)) * (1.0 - inRim));
        float halo = exp(-max(d - 0.034, 0.0) * 22.0) * (1.0 - inRed);
        float pulse = 0.85 + 0.15 * sin(uTime * 2.0 + vSeat);
        glow = vCol * vWake * pulse * (inRim * (1.0 - inRed) * 1.1 + halo * 0.22) + vec3(0.12, 0.0, 0.006) * inRed * vWake;
      }
      float sheen = pow(1.0 - abs(dot(n, v)), 2.5);
      col = col * light + glow + sheen * mix(vec3(0.11, 0.08, 0.24), vCol * 0.3, vWake) + MOON * moonRim(n, v) * sleep;
      gl_FragColor = vec4(col, 1.0);${END}
    }`,
});

export const floorMaterial = (shared) => make(shared, {
  vertexShader: /* glsl */ `
    ${LAMP_GLSL}
    varying vec3 vP, vLamp, vWorld;
    #include <fog_pars_vertex>
    void main() {
      vP = position;
      vec4 world = modelMatrix * vec4(position, 1.0);
      vWorld = world.xyz;
      vLamp = lampLight(position, vec3(0.0, 1.0, 0.0));
      vec4 mvPosition = viewMatrix * world;
      gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`,
  fragmentShader: /* glsl */ `
    uniform float uTime, uDoor, uSink, uWake[12];
    uniform vec2 uLean;
    uniform vec3 uLampPos[11], uLampCol[11];
    varying vec3 vP, vLamp, vWorld;
    #include <fog_pars_fragment>
    ${CLOUD_GLSL}
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
    }
    mat2 turn(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }
    float line(float d, float w) { float aa = fwidth(d) + 0.001; return 1.0 - smoothstep(w - aa, w + aa, abs(d)); }
    float stars(vec2 p, float cell, float keep) {
      vec2 i = floor(p / cell);
      float h = hash(i);
      if (h < keep) return 0.0;
      vec2 at = (i + 0.2 + 0.6 * vec2(hash(i + 3.1), hash(i + 7.7))) * cell;
      return smoothstep(0.04, 0.008, length(p - at)) * (0.6 + 0.4 * sin(uTime * (1.0 + h * 3.0) + h * 40.0));
    }
    void main() {
      vec2 q = vP.xz;
      float r = length(q), a = atan(q.y, q.x);
      vec3 view = normalize(vWorld - cameraPosition);

      // polished flags: rings and spokes, a vein through each
      float band = r < 1.66 ? 0.0 : r < 2.5 ? 1.0 : r < 2.95 ? 2.0 : r < 4.5 ? 3.0 : 4.0;
      float spokes = band < 2.5 ? 16.0 : 22.0;
      float slot = (a + band * 0.11) / 6.2831853 * spokes;
      float tile = hash(vec2(floor(slot), band));
      float vein = smoothstep(0.02, 0.0, abs(noise(q * 1.7 + tile * 9.0) - 0.5));
      vec3 col = vec3(0.026, 0.018, 0.048) * (0.7 + 0.7 * tile) + vec3(0.05, 0.035, 0.09) * vein * 0.6;
      float seam = max(max(line(r - 1.66, 0.012), line(r - 4.5, 0.012)), line((fract(slot + 0.5) - 0.5) * 6.2831853 / spokes * r, 0.01) * step(1.66, r));
      col = mix(col, vec3(0.006, 0.004, 0.012), seam);
      vec3 light = vec3(0.85, 0.75, 1.05) + vLamp * 2.4;
      col *= light;
      col += vLamp * 0.018;

      // each lit lantern's reflection in the polish
      vec3 up = vec3(view.x, -view.y, view.z);
      vec3 here = vec3(q.x, 0.0, q.y);
      for (int i = 0; i < 11; i++) {
        vec3 d = uLampPos[i] - here;
        vec3 off = d - up * dot(d, up);
        off.y *= 0.35;
        col += uLampCol[i] * exp(-dot(off, off) * 14.0) * 0.22;
      }

      // the channel of red light between the seats, with a spur to each
      float ch = r - ${RING_R.toFixed(2)};
      float spur = 0.0, seatGlow = 0.0;
      for (int i = 0; i < 11; i++) {
        float k = i == 0 ? 0.0 : (mod(float(i), 2.0) > 0.5 ? 1.0 : -1.0) * ceil(float(i) * 0.5);
        float da = mod(a - (-1.5707963 + k * 0.5) + 3.14159265, 6.2831853) - 3.14159265;
        float s = line(da * r, 0.045) * step(${RING_R.toFixed(2)}, r) * step(r, 3.12);
        spur = max(spur, s);
        seatGlow = max(seatGlow, uWake[i] * max(s, exp(-da * da * 18.0)));
      }
      float groove = max(line(ch, 0.085), spur);
      float flow = pow(0.5 + 0.5 * sin(a * 7.0 - uTime * 1.1), 5.0) + 0.5 * pow(0.5 + 0.5 * sin(a * 13.0 + uTime * 0.7), 9.0);
      vec3 blood = vec3(1.0, 0.025, 0.05) * (0.2 + 0.85 * flow + 0.9 * seatGlow);
      col = mix(col, blood, groove);
      col += vec3(0.5, 0.012, 0.03) * exp(-abs(ch) * 7.0) * (0.1 + 0.2 * flow + 0.25 * seatGlow) * (1.0 - groove);
      vec3 gold = vec3(0.62, 0.36, 0.08) * (0.55 + 0.45 * light * 0.6);
      col = mix(col, gold, max(line(abs(ch) - 0.125, 0.016), line(r - 1.55, 0.018)));

      // the cloud, inlaid: white stone rim, red stone, a thread of gold round both
      // deeper than wide on the floor, so the lens sees it in proportion
      // it leans toward the pup: the near edge goes further than the far one
      vec2 lean = uLean * clamp(0.65 + 0.35 * dot(q, uLean) / (length(uLean) * 1.6 + 1e-4), 0.0, 1.2);
      vec2 c = vec2((q.x - lean.x) / 1.32, -(q.y - lean.y) / 1.85);
      float d = cloudSd(c);
      float aa = fwidth(d) + 0.002;
      float breathe = 0.5 + 0.5 * sin(uTime * 1.6);
      float inside = 1.0 - smoothstep(-0.085 - aa, -0.085 + aa, d);
      vec3 white = vec3(0.7, 0.64, 0.66) * (0.92 + 0.16 * noise(q * 6.0)) * (0.75 + vLamp * 0.5);
      vec3 red = mix(vec3(0.42, 0.004, 0.022), vec3(0.2, 0.0, 0.03), noise(q * 2.3 + 4.0));
      red *= 0.85 + 0.55 * smoothstep(-0.5, 0.0, d) + vLamp * 0.6;
      red += pow(max(1.0 - length(q - vec2(-0.45, -0.3)), 0.0), 3.0) * vec3(0.16, 0.07, 0.1);
      col = mix(col, gold, line(d - 0.07, 0.016));
      col = mix(col, white, 1.0 - smoothstep(0.022 - aa, 0.022 + aa, d));
      col = mix(col, red, inside);

      // the door: breath, light from under the rim, then the night below
      col += vec3(1.0, 0.09, 0.08) * uDoor * (0.3 + 0.55 * breathe) * exp(-max(d - 0.02, 0.0) * 9.0) * step(0.02, d);
      col += vec3(0.5, 0.03, 0.03) * uDoor * (0.2 + 0.8 * breathe) * inside * smoothstep(-0.45, -0.085, d);
      col = mix(col, vec3(1.3, 0.55, 0.5), uDoor * breathe * line(d + 0.085, 0.012));
      float open = smoothstep(0.2, 1.0, uDoor);
      if (open > 0.0 && inside > 0.0) {
        float rr = length(c * vec2(0.92, 1.45));
        float tw = (2.0 + 5.0 * uSink) * (1.15 - min(rr, 1.15)) + uTime * (0.18 + 1.2 * uSink);
        float ang = atan(c.y, c.x);
        float spiral = rr + 0.17 * sin(ang * 3.0 + tw * 2.6) + 0.05 * sin(ang * 7.0 - tw * 4.0);
        float edge = open * 1.45 - 0.14;
        float hole = smoothstep(0.02, -0.02, spiral - edge) * inside;
        vec2 slide = view.xz / max(-view.y, 0.3);
        vec2 deep = turn(tw * 0.5) * q + slide * 2.2;
        float cloudA = noise(deep * 1.1 + vec2(uTime * 0.05, 0.0));
        float cloudB = noise(deep * 2.6 - vec2(0.0, uTime * 0.09) + 9.0);
        vec3 night = mix(vec3(0.001, 0.003, 0.025), vec3(0.006, 0.025, 0.14), cloudA);
        night += vec3(0.09, 0.02, 0.22) * smoothstep(0.55, 0.95, cloudB) + vec3(0.0, 0.2, 0.24) * pow(smoothstep(0.4, 1.0, cloudA * cloudB * 1.9), 2.0);
        night += stars(turn(tw * 0.35) * q + slide * 0.7, 0.24, 0.8) * vec3(1.2, 1.25, 1.4);
        night += stars(turn(tw * 0.2) * q + slide * 2.0 + 3.0, 0.2, 0.72) * vec3(0.5, 0.65, 1.1);
        night += stars(deep * 1.4 + slide * 3.0, 0.17, 0.7) * vec3(0.3, 0.3, 0.6);
        night *= 1.0 + 0.9 * uSink;
        night += vec3(0.35, 0.6, 1.0) * uSink * exp(-rr * 4.0);
        col = mix(col, night, hole);
        col += vec3(1.0, 0.12, 0.2) * exp(-abs(spiral - edge) * 16.0) * inside * (0.9 + uSink) * smoothstep(1.0, 0.9, uDoor * (1.0 - uSink));
      }

      // the way in, under a runner
      if (q.y > 5.0) {
        float on = smoothstep(5.0, 5.4, q.y);
        col = mix(col, vec3(0.17, 0.004, 0.022) * (0.7 + vLamp), on * line(q.x, 0.78));
        col = mix(col, gold, on * line(abs(q.x) - 0.66, 0.022));
      }
      col *= 1.0 - 0.45 * smoothstep(4.3, 5.6, r) * step(q.y, 5.0);
      gl_FragColor = vec4(col, 1.0);${END}
    }`,
});

export const moteMaterial = (shared) => make(shared, {
  vertexColors: true,
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  vertexShader: /* glsl */ `
    attribute vec4 aData;
    uniform float uTime, uScale, uDoor, uHome, uWake[12];
    uniform vec2 uLean;
    varying vec3 vCol;
    varying float vHard;
    #include <fog_pars_vertex>
    void main() {
      int type = int(aData.x + 0.5), seat = int(aData.y + 0.5);
      float ph = aData.z, w = uWake[seat], alpha = 0.0, size = aData.w;
      vec3 p = position;
      vHard = 1.0;
      if (type == 0) {
        alpha = w * 0.24 * (0.92 + 0.08 * sin(uTime * 5.0 + ph * 40.0));
        vHard = 0.0;
      } else if (type == 1) {
        float t = fract(uTime * (0.13 + 0.08 * fract(ph * 7.0)) + ph);
        p += vec3(sin(ph * 40.0 + t * 7.0) * 0.16, t * 2.3, cos(ph * 23.0 + t * 5.0) * 0.16);
        alpha = w * smoothstep(0.0, 0.1, t) * (1.0 - t) * (1.6 + 3.0 * sin(w * 3.14159));
      } else if (type == 2) {
        p += vec3(sin(uTime * 0.21 + ph * 30.0), sin(uTime * 0.13 + ph * 17.0), cos(uTime * 0.17 + ph * 11.0)) * 0.35;
        alpha = 0.2 + 0.2 * sin(uTime * 0.9 + ph * 50.0);
      } else if (type == 3) {
        float t = ph * 6.2831853 + uTime * 0.22;
        float R = 0.9 + (mod(ph * 28.0, 4.0) < 0.5 ? 0.22 : 0.08 * sin(t * 6.0 + uTime));
        p.xy += vec2(cos(t), sin(t)) * R;
        alpha = w * (0.8 + 0.3 * sin(uTime * 2.0 + ph * 20.0));
      } else if (type == 4) {
        float t = fract(uTime * 0.22 + ph);
        p += vec3(sin(t * 6.0 + ph * 20.0) * 0.12, t * 1.5, 0.0);
        alpha = smoothstep(0.35, 0.9, uDoor) * sin(t * 3.14159);
      } else if (type == 5) {
        // the twelfth cushion, empty and warm
        alpha = (1.0 - w) * (0.48 + 0.12 * sin(uTime * 1.3));
        vHard = 0.0;
      } else {
        // the cloud pulls single flakes down to itself, two more for every echo home
        float t = fract(uTime * (0.09 + 0.05 * fract(ph * 5.0)) + ph);
        float k = t * t, turn = (1.0 - k) * 2.4;
        vec2 from = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * p.xz;
        p = vec3(mix(from, uLean, k), mix(p.y, 0.12, k)).xzy;
        alpha = float(float(seat) < 3.0 + 2.0 * uHome) * smoothstep(0.0, 0.15, t) * (1.0 - smoothstep(0.92, 1.0, t)) * 0.95;
      }
      vCol = color * alpha;
      vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mvPosition;
      gl_PointSize = alpha > 0.001 ? size * uScale / -mvPosition.z : 0.0;
      #include <fog_vertex>
    }`,
  fragmentShader: /* glsl */ `
    varying vec3 vCol;
    varying float vHard;
    #include <fog_pars_fragment>
    void main() {
      float d = length(gl_PointCoord - 0.5) * 2.0;
      float a = vHard > 0.5 ? smoothstep(1.0, 0.1, d) : exp(-d * d * 4.0) - 0.018;
      vec3 col = vCol * max(a, 0.0);
      #ifdef USE_FOG
        col *= 1.0 - smoothstep(fogNear, fogFar, vFogDepth);
      #endif
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});
