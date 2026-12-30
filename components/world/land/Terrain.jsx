"use client";

// The land's mesh and material. parts/terrain-build.js makes the geometry, in a worker (ground.js).
import { useMemo } from "react";
import { MeshStandardMaterial } from "three";
import { litTint } from "../../../lib/world/litTint";
import { TINT, patch } from "../../../lib/world/shading";
import { live } from "../../../lib/world/store";
import { REGION_KEY, regionShade } from "./Regions";
import { SURFACE } from "../palette";
import { useGround } from "./ground";

// Click or tap on the land: the seal slides there.
function walkHere(event) {
  if (event.delta > 8) return;
  live.target = { x: event.point.x, z: event.point.z };
  live.pendingOpen = null;
  live.travelTo = null;
}

// Snow sparkle: the one terrain mesh keeps its draw call; the stock lit shader
// gets a hashed glint (a ~14 cm cell, lit only where the snow is bright and
// the eye grazes the facet). Frequency is in the fragment, not in extra tris.
// The program key is constant, so no rung or frame recompiles it.
function snowMaterial() {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: SURFACE.snow.roughness });
  m.userData.essential = true; // boot.js
  m.defines.GROUND = ""; // it reads its own shadow in the map, not the first thing the sun ray meets
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, TINT);
    shader.fragmentShader = patch(shader.fragmentShader, [
      ["#include <opaque_fragment>", `{
          vec3 cell = floor(vWorld * 7.0);
          float h = fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
          vec3 v = normalize(vViewPosition);
          float graze = pow(1.0 - abs(dot(normal, v)), 2.0);
          float snowy = smoothstep(0.55, 0.85, dot(diffuseColor.rgb, vec3(0.333)));
          float spark = step(0.94, h) * (0.35 + 0.65 * fract(h * 61.0 + dot(v, vec3(3.1, 5.7, 2.3)) * 4.0)) * graze * snowy;
          outgoingLight += vec3(0.9, 0.96, 1.0) * spark * 0.5;
        }
        #include <opaque_fragment>`],
    ]);
    regionShade(shader);
    shader.vertexShader = patch(shader.vertexShader, [
      ["#include <common>", "#include <common>\nattribute float aSand;\nvarying float vSand;"],
      ["#include <worldpos_vertex>", "#include <worldpos_vertex>\nvSand = aSand;"],
    ]);
    shader.fragmentShader = patch(shader.fragmentShader, [
      ["#include <common>", "#include <common>\nvarying float vSand;"],
      ["#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= 1.0 + 0.05 * vSand * sin(length(vWorld.xz) * 10.0 + 2.2 * sin(vWorld.x * 0.9 + vWorld.z * 0.4) + sin(vWorld.x * 2.3));"],
    ]);
  };
  m.customProgramCacheKey = () => REGION_KEY;
  litTint(m, { cut: false }); // terrain keeps no cutaway: a hole in the ground shows the sea
  return m;
}

export default function Terrain() {
  const geometries = useGround("terrain");
  const material = useMemo(snowMaterial, []);
  return geometries.map((geometry, i) => <mesh key={i} geometry={geometry} material={material} receiveShadow onClick={walkHere} />);
}
