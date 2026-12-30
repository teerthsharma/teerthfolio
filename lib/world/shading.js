// THE SHORT PROGRAM. The sun, the sky and the island never move, so their light is solved offline (scripts/light-bake.mjs) into
// two maps read by world position. This file replaces three's own lit program under its own name, so every MeshStandardMaterial,
// clones and plain JSX ones included, links this one. Import it before the first material is made (palette.js does).
//   sun.webp     R: share of the sun disc the terrain under this texel sees. G: height of the first thing the sun ray meets, sqrt(y / 90)
//   bounce.webp  RGB: sky left after occlusion plus coloured bounce, over 1.6
// A file that sets its own onBeforeCompile assigns TINT to shader.uniforms itself.
import { Color, DataTexture, ImageBitmapLoader, LinearFilter, LinearMipmapNearestFilter, MeshStandardMaterial, RGBAFormat, RGFormat, ShaderChunk, ShaderLib, Texture, Vector3, Vector4 } from "three";

const flat = (...rgba) => {
  const t = new DataTexture(new Uint8Array(rgba), 1, 1);
  t.needsUpdate = true;
  return t;
};

export const TINT = {
  uShadowTint: { value: new Color("#7f95ff") }, // what the shade side of any albedo is multiplied by (cool violet-blue)
  uShadowK: { value: 0.3 }, // share of that tint added where the sun does not reach
  uBounce: { value: new Color("#ffd9b0") }, // the snow's warm bounce on undersides
  uBounceK: { value: 0.45 },
  // The cutaway: whatever stands between the eye and the pup, above its head, inside a cone round the
  // line of sight, dissolves (dithered rim), so a wall or roof is a window onto the pup, never a wall.
  uPup: { value: new Vector3() },
  uCut: { value: 0 }, // 0 off (overview, cutscene, docked), 1 on
  uCutR: { value: 4.2 }, // m, cone radius at the pup
  // The maps. Until they load, or if they never do: all sun, all sky.
  tSun: { value: flat(255, 0, 0, 255) },
  tLight: { value: flat(159, 159, 159, 255) },
  uRect: { value: new Vector4(-140, -200, 1 / 340, 1 / 340) }, // x0, z0, 1 / width, 1 / depth
  uNight: { value: 0 }, // 1 in the domain: the sky's still light turns to the fire's, the lights and the glow stay
  uBake: { value: 1 }, // 0 while a cutscene's stage is drawn over the island: it wears none of the island's shadows
};

let loading = 0;
export const lightReady = () => loading === 0; // loaded, or given up

function load(url, uniform, format, minFilter) {
  loading += 1;
  const done = () => { loading -= 1; };
  new ImageBitmapLoader().load(url, (image) => {
    const t = new Texture(image);
    t.format = format;
    t.flipY = false;
    t.magFilter = LinearFilter;
    t.minFilter = minFilter;
    t.generateMipmaps = minFilter !== LinearFilter;
    t.needsUpdate = true;
    uniform.value = t;
    done();
  }, undefined, done);
}
if (typeof window !== "undefined") {
  load("/light/sun.webp", TINT.tSun, RGFormat, LinearMipmapNearestFilter);
  load("/light/bounce.webp", TINT.tLight, RGBAFormat, LinearFilter);
}

// Every patch of a shader goes through here: one that finds nothing to replace is an error, not a silent no-op.
export const patch = (src, pairs) => pairs.reduce((s, [from, to]) => {
  if (!s.includes(from)) throw new Error(`shading: the shader has no "${from}"`);
  return s.replace(from, to);
}, src);

const lit = ShaderLib.physical;
lit.vertexShader = /* glsl */ `
varying vec3 vViewPosition;
varying vec3 vWorld;
varying vec3 vNormal;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <batching_pars_vertex>
void main() {
  #include <batching_vertex>
  #include <uv_vertex>
  #include <color_vertex>
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <project_vertex>
  vNormal = normalize(transformedNormal);
  vViewPosition = -mvPosition.xyz;
  vec4 w = vec4(transformed, 1.0);
  #ifdef USE_BATCHING
    w = batchingMatrix * w;
  #endif
  #ifdef USE_INSTANCING
    w = instanceMatrix * w;
  #endif
  vWorld = (modelMatrix * w).xyz;
  #include <worldpos_vertex>
  #include <fog_vertex>
}`;

lit.fragmentShader = /* glsl */ `
uniform vec3 diffuse, emissive;
uniform float opacity, roughness, metalness;
uniform sampler2D tSun, tLight;
uniform vec4 uRect;
uniform vec3 uShadowTint, uBounce, uPup;
uniform float uShadowK, uBounceK, uCut, uCutR, uWall, uFlat, uSkyMore, uBake, uNight;
varying vec3 vViewPosition;
varying vec3 vWorld;
varying vec3 vNormal;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#if NUM_DIR_LIGHTS > 1 && NUM_HEMI_LIGHTS > 0
  struct DirectionalLight { vec3 direction; vec3 color; };
  struct HemisphereLight { vec3 direction; vec3 skyColor; vec3 groundColor; };
  uniform DirectionalLight directionalLights[NUM_DIR_LIGHTS];
  uniform HemisphereLight hemisphereLights[NUM_HEMI_LIGHTS];
#endif
const vec3 SUN = vec3(-14.0, 26.0, 12.0) / 31.8748; // Island.jsx
// does the ray through one texel of the sun map reach height y: 1 yes, 0 something higher is on it
float sunAt(ivec2 i, float y) {
  float top = texelFetch(tSun, i, 0).g;
  top *= top * 90.0;
  return smoothstep(top * 0.98 - 0.45, top * 0.99 - 0.15, y);
}
// the still part of the sky: LIGHT.hemiSky, LIGHT.hemiGround and C.sea at LIGHT.env (palette.js)
const vec3 SKY = vec3(0.645, 0.716, 1.0) * 0.5, SNOW = vec3(0.823, 0.738, 0.617) * 0.5, SEA = vec3(0.004, 0.174, 0.279) * 0.5;
void main() {
  vec4 diffuseColor = vec4(diffuse, opacity);
  #include <clipping_planes_fragment>
  #if !defined(USE_INSTANCING) && !defined(GROUND) && !defined(WHOLE) // nothing instanced is big enough to hide the pup
    if (uCut * uWall > 0.0 && vWorld.y > uPup.y + 0.5) {
      vec3 ray = uPup - cameraPosition, rel = vWorld - cameraPosition;
      float L2 = dot(ray, ray), t = dot(rel, ray) / L2, R = uCutR * t;
      rel -= ray * t;
      float p = smoothstep(1.0, 0.16, dot(rel, rel) / (R * R)) * step(0.64, (1.0 - t) * (1.0 - t) * L2) * step(t, 1.0) * uCut;
      if (p > fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard;
    }
  #endif
  vec3 totalEmissiveRadiance = emissive;
  #include <map_fragment>
  #include <color_fragment>
  #if defined(GROUND) && defined(TONE_MAPPING) // the soft island's paler wash, on the grade's dial
    float top = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(top), 0.33 * (1.0 - toneMappingExposure) * smoothstep(0.6, 0.95, top));
  #endif
  #include <roughnessmap_fragment>
  #include <metalnessmap_fragment>
  #ifdef FLAT_SHADED
    bool facet = true;
  #else
    bool facet = uFlat > 0.0;
  #endif
  vec3 normal = vNormal;
  #ifdef DOUBLE_SIDED
    normal *= gl_FrontFacing ? 1.0 : -1.0;
  #endif
  normal = normalize(facet ? cross(dFdx(vViewPosition), dFdy(vViewPosition)) : normal);
  #include <emissivemap_fragment>
  #if NUM_DIR_LIGHTS > 1 && NUM_HEMI_LIGHTS > 0
    vec3 n = normal * mat3(viewMatrix), v = normalize(vViewPosition);
    float low = exp2(-0.36 * max(vWorld.y, 0.0)); // the ground's say fades with height
    vec3 sky = texture2D(tLight, (vWorld.xz + n.xz * 0.25 - uRect.xy) * uRect.zw).rgb * 1.6;
    #ifdef GROUND
      float sunVis = texture2D(tSun, (vWorld.xz - uRect.xy) * uRect.zw).r;
    #else
      // back along the sun ray to the map: lit when this is the first thing the ray meets. The four texels are compared before they
      // are filtered: filtered heights lose a post thinner than a texel
      vec3 b = vWorld + n * 0.15;
      vec2 t = (b.xz - b.y * SUN.xz / SUN.y - uRect.xy) * uRect.zw * vec2(textureSize(tSun, 0)) - 0.5, f = fract(t);
      ivec2 i = ivec2(floor(t));
      float y = max(b.y, 0.0);
      float sunVis = mix(mix(sunAt(i, y), sunAt(i + ivec2(1, 0), y), f.x), mix(sunAt(i + ivec2(0, 1), y), sunAt(i + ivec2(1, 1), y), f.x), f.y);
      sky = mix(vec3(1.0), sky, low);
    #endif
    sunVis = mix(1.0, sunVis, uBake);
    sky = mix(vec3(1.0), sky, uBake) * mix(vec3(1.0), vec3(0.62, 0.3, 0.3), uNight);
    float nl = dot(normal, directionalLights[0].direction);
    vec3 light = directionalLights[0].color * max(nl, 0.0) * sunVis + directionalLights[1].color * max(dot(normal, directionalLights[1].direction), 0.0);
    light += mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, 0.5 + 0.5 * n.y) * sky;
    sky *= 1.0 + uSkyMore;
    light = light * RECIPROCAL_PI + mix(SNOW, SKY, 0.5 + 0.5 * n.y) * sky;
    // the shade side is the albedo times a cool tint, never grey; undersides take the ground's warm bounce
    light += uShadowTint * (1.0 - smoothstep(-0.05, 0.3, nl) * sunVis) * uShadowK;
    light += uBounce * clamp(0.3 - 0.7 * n.y, 0.0, 1.0) * low * uBounceK;
    #ifdef GROUND
      vec3 shine = 0.02 * light;
    #else
    vec3 shine = 0.02 * light;
    // gloss: three's own lobe for the sun, and its split-sum weights for the sky read off the mirror direction; the rougher, the
    // blurrier the horizon. Matte snow, stone and paint
    // on the island (uBake 1) have none worth its price; a cutscene's stage keeps it all
    if (roughnessFactor < 0.8 || metalnessFactor > 0.0 || uBake < 1.0) {
    float nv = saturate(dot(normal, v)), g = (1.0 - roughnessFactor) * (1.0 - roughnessFactor);
    vec3 f0 = mix(vec3(0.04), diffuseColor.rgb, metalnessFactor);
    float a = max(roughnessFactor, 0.1), nh = saturate(dot(normal, normalize(directionalLights[0].direction + v)));
    a *= a * a * a;
    float d = nh * nh * (a - 1.0) + 1.0;
    shine = f0 * directionalLights[0].color * sunVis * step(0.0, nl) * a / (4.0 * PI * d * d);
    float ry = dot(reflect(-v, normal), viewMatrix[1].xyz);
    vec3 mirror = mix(mix(SNOW, SEA, smoothstep(-0.16, -0.1, ry)), SKY, smoothstep(-0.02, 0.03, ry));
    mirror = mix(mix(SNOW, SKY, 0.5 + 0.5 * ry), mirror, g);
    float k = 1.0 - roughnessFactor, w = min(k * k, exp2(-9.28 * nv)) * k + 0.0425 - 0.0275 * roughnessFactor;
    shine += (f0 * (1.04 - 0.572 * roughnessFactor - 1.04 * w) + 1.04 * w + 0.022 * roughnessFactor - 0.04) * mirror * sky;
    }
    #endif
    vec3 outgoingLight = diffuseColor.rgb * light * (1.0 - metalnessFactor) + shine + totalEmissiveRadiance;
  #else // a scene without the island's lights: flat colour
    vec3 outgoingLight = diffuseColor.rgb + totalEmissiveRadiance;
  #endif
  #include <opaque_fragment>
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
// A patched material that forgets TINT draws evenly lit, and its samplers stay off the render target's unit.
lit.uniforms.tSun = { value: null };
lit.uniforms.tLight = { value: null };

MeshStandardMaterial.prototype.onBeforeCompile = function (shader) {
  Object.assign(shader.uniforms, TINT, { uFlat: { value: this.flatShading }, uWall: { value: Number(this.userData.cut === true) }, uSkyMore: { value: this.userData.skyMore ?? 0 } });
};
// three links a second program for every flat-shaded material when the flag is `true`. A number leaves it out: flatness is the
// uniform above. A material with its own onBeforeCompile keeps three's define.
Object.defineProperty(MeshStandardMaterial.prototype, "flatShading", {
  get() { return Object.hasOwn(this, "onBeforeCompile") ? this.facets : Number(this.facets); },
  set(v) { this.facets = Boolean(v); },
});

// One grade for every material that draws to the canvas (CustomToneMapping): deeper shade, split tone, saturation, then three's Neutral curve.
// Under it toneMappingExposure is not an exposure but the grade's dial: 1 the full grade (cutscenes), 0 the softer island (CameraRig.jsx).
ShaderChunk.tonemapping_pars_fragment = /* glsl */ `
#ifndef saturate
#define saturate(a) clamp(a, 0.0, 1.0)
#endif
uniform float toneMappingExposure;
vec3 neutral(vec3 c) {
  float x = min(c.r, min(c.g, c.b));
  c -= x < 0.08 ? x - 6.25 * x * x : 0.04;
  float peak = max(c.r, max(c.g, c.b));
  if (peak < 0.76) return c;
  float top = 1.0 - 0.0576 / (peak - 0.52);
  return mix(vec3(top), c * top / peak, 1.0 / (0.15 * (peak - top) + 1.0));
}
vec3 NeutralToneMapping(vec3 c) { return neutral(c * toneMappingExposure); }
vec3 CustomToneMapping(vec3 c) {
  float full = toneMappingExposure;
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c *= mix(mix(0.86, 0.72, full), 1.0, smoothstep(0.02, 0.45, lum));
  vec3 split = mix(vec3(0.93, 0.98, 1.08), vec3(1.03, 1.0, 0.96), smoothstep(0.2, 0.85, lum));
  return neutral(mix(vec3(lum), c * mix(vec3(1.0), split, 0.5 + 0.5 * full), mix(1.0, 1.2, full)));
}`;
