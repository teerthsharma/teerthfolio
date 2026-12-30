"use client";

// What lies on the land: paths between neighbourhoods, signposts, bridges,
// boulders, one warm sun, and Teerth's name pressed into the snow where the
// seal starts. Geometry comes from island/build.js (pure, built once). The
// land itself (snow, mountains, banks, the coast, and clicking on it to walk)
// is land/Terrain.jsx; the water around it is Sea.jsx; the sky Atmosphere.jsx.

import { Center, Text3D, useFont } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import { CustomToneMapping } from "three";
import { useUi } from "../../lib/world/store";
import Instances from "./Instances";
import { buildIsland } from "./island/build";
import { C, LIGHT, mat } from "./palette";

// The sun and the rim, as directions (a light aims at the origin). Neither casts: the sun, the sky and the island never
// move, so their light is baked (lib/world/shading.js). The rim is a cool backlight from behind and to the right of the
// seal (up the screen is -z), so the pup's edge reads against its own shade.
const SUN = [-14, 26, 12];
const RIM = [14, 10, -8];
// The Underside (lib/world/below.js) is lit by the same three lights, turned down and cold.
const NIGHT = { sky: "#0a0f33", fog: [34, 120], hemiSky: "#6f8cff", hemiGround: "#3b2a86", hemi: 0.75, sun: "#c3d4ff", sunK: 0.5, rim: "#7ffcff", rimK: 1.1 };
// C.sky as the frame's tone curve shows it: the clear colour and the fog are not toned.
const SKY = "#94c8ea";
const NAME_FONT = "/fonts/helvetiker_bold.typeface.json";
// Parsed as soon as this chunk runs, so the scene does not suspend on it at first render.
useFont.preload(NAME_FONT);

function NameInSnow() {
  return (
    <group position={[34, 0.02, 20]} rotation={[-Math.PI / 2, 0, 0]}>
      <Center>
        <Text3D
          font={NAME_FONT}
          size={1.6}
          height={0.5}
          letterSpacing={0.08}
          bevelEnabled
          bevelSize={0.07}
          bevelThickness={0.07}
          curveSegments={6}
          castShadow
          receiveShadow
        >
          TEERTH SHARMA
          <meshStandardMaterial color={C.charcoal} roughness={0.55} />
        </Text3D>
      </Center>
    </group>
  );
}

export default function Island() {
  const kit = useMemo(buildIsland, []);
  const below = useUi((s) => s.below);
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    gl.toneMapping = CustomToneMapping; // shading.js: the grade and the Neutral curve
    gl.toneMappingExposure = 0; // its dial: the soft island
  }, [gl]);

  return (
    <>
      <color attach="background" args={[below ? NIGHT.sky : SKY]} />
      <fog attach="fog" args={below ? [NIGHT.sky, ...NIGHT.fog] : [SKY, 64, 195]} />
      <hemisphereLight color={below ? NIGHT.hemiSky : LIGHT.hemiSky} groundColor={below ? NIGHT.hemiGround : LIGHT.hemiGround} intensity={LIGHT.hemiIntensity * (below ? NIGHT.hemi : 1)} />
      {/* shading.js reads them in this order */}
      <directionalLight color={below ? NIGHT.sun : LIGHT.sun} intensity={LIGHT.sunIntensity * (below ? NIGHT.sunK : 1)} position={SUN} />
      <directionalLight color={below ? NIGHT.rim : LIGHT.rim} intensity={LIGHT.rimIntensity * (below ? NIGHT.rimK : 1)} position={RIM} />

      <group visible={!below}>
      <mesh geometry={kit.rockBatchGeo} material={mat("#ffffff", { vertexColors: true, roughness: 0.6 })} castShadow receiveShadow />
      <mesh geometry={kit.woodBatchGeo} material={mat(C.wood)} castShadow receiveShadow />
      <mesh geometry={kit.accentBatchGeo} material={mat("#ffffff", { vertexColors: true })} castShadow />

      <Instances geometry={kit.boulderTemplateGeo} items={kit.boulders.ice} material={mat(C.ice, { roughness: 0.5 })} />
      <Instances geometry={kit.boulderTemplateGeo} items={kit.boulders.deepIce} material={mat(C.deepIce, { roughness: 0.5 })} />

      <NameInSnow />
      </group>
    </>
  );
}
