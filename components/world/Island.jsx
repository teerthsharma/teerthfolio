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
import Instances from "./Instances";
import { buildIsland } from "./island/build";
import { C, LIGHT, mat } from "./palette";

// The sun and the rim, as directions (a light aims at the origin). Neither casts: the sun, the sky and the island never
// move, so their light is baked (lib/world/shading.js). The rim is a cool backlight from behind and to the right of the
// seal (up the screen is -z), so the pup's edge reads against its own shade.
const SUN = [-14, 26, 12];
const RIM = [14, 10, -8];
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
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    gl.toneMapping = CustomToneMapping; // shading.js: the grade and the Neutral curve
    gl.toneMappingExposure = 0; // its dial: the soft island
  }, [gl]);

  return (
    <>
      <color attach="background" args={[SKY]} />
      <fog attach="fog" args={[SKY, 64, 195]} />
      <hemisphereLight args={[LIGHT.hemiSky, LIGHT.hemiGround, LIGHT.hemiIntensity]} />
      {/* shading.js reads them in this order */}
      <directionalLight color={LIGHT.sun} intensity={LIGHT.sunIntensity} position={SUN} />
      <directionalLight color={LIGHT.rim} intensity={LIGHT.rimIntensity} position={RIM} />

      <mesh geometry={kit.rockBatchGeo} material={mat("#ffffff", { vertexColors: true, roughness: 0.6 })} castShadow receiveShadow />
      <mesh geometry={kit.woodBatchGeo} material={mat(C.wood)} castShadow receiveShadow />
      <mesh geometry={kit.accentBatchGeo} material={mat("#ffffff", { vertexColors: true })} castShadow />

      <Instances geometry={kit.boulderTemplateGeo} items={kit.boulders.ice} material={mat(C.ice, { roughness: 0.5 })} />
      <Instances geometry={kit.boulderTemplateGeo} items={kit.boulders.deepIce} material={mat(C.deepIce, { roughness: 0.5 })} />

      <NameInSnow />
    </>
  );
}
