"use client";

// What lies on the land: paths between neighbourhoods, signposts, bridges,
// boulders, one warm sun, and Teerth's name pressed into the snow where the
// seal starts. Geometry comes from island/build.js (pure, built once). The
// land itself (snow, mountains, banks, the coast, and clicking on it to walk)
// is land/Terrain.jsx; the water around it is Sea.jsx; the sky Atmosphere.jsx.

import { Center, Text3D, useFont } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { TIERS } from "../../lib/world/quality";
import { getUi, live, useUi } from "../../lib/world/store";
import Instances from "./Instances";
import { buildIsland } from "./island/build";
import { C, LIGHT, mat } from "./palette";

// Offset from the seal to the sun. The shadow camera rides with the seal so
// the map is always spent on the part of the island in view. Its size is the
// rung's (quality.js), never zero: switching shadows off changes every lit
// material's program and recompiles them all in one frame.
const SUN = [-14, 26, 12];
const SHADOW_HALF = 28;
// The rim: a cool backlight from behind and to the right of the seal (up the
// screen is -z), so the pup's edge reads against its own shade. No shadow.
const RIM = [14, 10, -8];

// STATIC SHADOW MAP. The island does not move, so the map is redrawn only when
// something that casts can have changed: the sun's snapped cell (a 2 m grid, so
// the texels do not swim as the seal walks), the seal moving, a cutscene, or
// the slow tick that catches penguins, props and swinging signs (every 6th
// frame at the rungs that drew every frame; the lower rungs keep their own
// shadowEvery). A still island therefore draws its shadow pass at 1/6 rate.
const SNAP = 2;
const MOVER_TICK = 6;
const NAME_FONT = "/fonts/helvetiker_bold.typeface.json";
// Parsed as soon as this chunk runs, so the scene does not suspend on it at first render.
useFont.preload(NAME_FONT);

function Sun() {
  const light = useRef();
  const { shadow: map, shadowEvery } = TIERS[useUi((s) => s.tier) ?? 0];
  const gl = useThree((s) => s.gl);
  const frame = useRef(0);
  const cell = useRef("");
  const last = useRef({ x: 1e9, z: 1e9 });
  useLayoutEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    cell.current = "";
  }, [gl, shadowEvery, map]);
  useFrame(() => {
    const l = light.current;
    if (!l) return;
    const { x, z } = live.seal;
    const cx = Math.round(x / SNAP) * SNAP;
    const cz = Math.round(z / SNAP) * SNAP;
    l.position.set(cx + SUN[0], SUN[1], cz + SUN[2]);
    l.target.position.set(cx, 0, cz);
    l.target.updateMatrixWorld();
    frame.current += 1;
    const key = `${cx},${cz}`;
    const moved = Math.abs(x - last.current.x) + Math.abs(z - last.current.z) > 1e-3;
    last.current.x = x;
    last.current.z = z;
    const every = shadowEvery === 1 ? MOVER_TICK : shadowEvery;
    if (key !== cell.current || getUi().cutscene || (moved && shadowEvery === 1) || frame.current % every === 0) {
      gl.shadowMap.needsUpdate = true;
      cell.current = key;
    }
  });
  return (
    <directionalLight
      key={map /* a new map size needs a new shadow target */}
      ref={light}
      color={LIGHT.sun}
      intensity={LIGHT.sunIntensity}
      castShadow
      shadow-mapSize={[map, map]}
      shadow-bias={-0.0004}
      shadow-normalBias={0.03}
      shadow-camera-left={-SHADOW_HALF}
      shadow-camera-right={SHADOW_HALF}
      shadow-camera-top={SHADOW_HALF}
      shadow-camera-bottom={-SHADOW_HALF}
      shadow-camera-near={1}
      shadow-camera-far={90}
    />
  );
}

function Rim() {
  const light = useRef();
  useFrame(() => {
    const l = light.current;
    if (!l) return;
    const { x, z } = live.seal;
    l.position.set(x + RIM[0], RIM[1], z + RIM[2]);
    l.target.position.set(x, 0, z);
    l.target.updateMatrixWorld();
  });
  return <directionalLight ref={light} color={LIGHT.rim} intensity={LIGHT.rimIntensity} castShadow={false} />;
}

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
    gl.toneMapping = LIGHT.toneMapping;
  }, [gl]);

  return (
    <>
      <color attach="background" args={[C.sky]} />
      <fog attach="fog" args={[C.sky, 55, 175]} />
      <hemisphereLight args={[LIGHT.hemiSky, LIGHT.hemiGround, LIGHT.hemiIntensity]} />
      <Sun />
      <Rim />

      <mesh geometry={kit.rockBatchGeo} material={mat("#ffffff", { vertexColors: true, roughness: 0.6 })} castShadow receiveShadow />
      <mesh geometry={kit.woodBatchGeo} material={mat(C.wood)} castShadow receiveShadow />
      <mesh geometry={kit.accentBatchGeo} material={mat("#ffffff", { vertexColors: true })} castShadow />

      <Instances geometry={kit.boulderTemplateGeo} items={kit.boulders.ice} material={mat(C.ice, { roughness: 0.5 })} />
      <Instances geometry={kit.boulderTemplateGeo} items={kit.boulders.deepIce} material={mat(C.deepIce, { roughness: 0.5 })} />

      <NameInSnow />
    </>
  );
}
