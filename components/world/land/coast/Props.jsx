"use client";

// THE PALM COAST's furniture (lib/world/coast-props.js): one mesh of everything that stands still, the lit villa windows,
// instanced palms (their crowns sway and drag their shade) and parasols, and a flamingo float and a sail boat that drift.

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, MeshBasicMaterial, MeshStandardMaterial, Object3D, Vector3 } from "three";
import { BOAT, FLAMINGO, PALMS, UMBRELLAS } from "../../../../lib/world/coast-props";
import { litTint } from "../../../../lib/world/litTint";
import { live } from "../../../../lib/world/store";
import { SEA_Y, heightAt } from "../../../../lib/world/terrain";
import { flatShadow, groundPlane } from "../../MoverShadow";
import { buildBody, buildFlipper } from "../../Penguins";
import { mat } from "../../palette";
import { TINT, TRUNK_BEND, TRUNK_TOP, boat, flamingo, palmCrown, palmShade, palmTrunk, solids, umbrella, windows } from "./props-geo";

const hub = new Object3D();
// unlit, so a pane is always lighter than its wall; userData.lamp keeps it a lamp for the light bake
const PANES = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
PANES.userData.lamp = [1.8, 0.83, 0.08];

function sway(mesh, hubs, t) {
  hubs.forEach((h, i) => {
    hub.position.copy(h.at);
    hub.rotation.set(Math.sin(t * 0.9 + i) * 0.05, i * 2.4, Math.sin(t * 0.7 + i * 1.7) * 0.07);
    hub.scale.setScalar(h.size);
    hub.updateMatrix();
    mesh.setMatrixAt(i, hub.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
}

export default function Props() {
  const stat = useMemo(() => solids({ body: buildBody(), flipper: buildFlipper() }), []);
  const lit = useMemo(windows, []);
  const trunk = useMemo(palmTrunk, []);
  const crown = useMemo(palmCrown, []);
  const shadeGeo = useMemo(() => palmShade().setAttribute("aGround", new InstancedBufferAttribute(new Float32Array(PALMS.length * 3), 3)), []);
  const parasols = useMemo(() => TINT.map(umbrella), []);
  const float = useMemo(flamingo, []);
  const sail = useMemo(boat, []);
  const shade = useMemo(() => flatShadow({ lift: 0.07, strength: 0.8, tint: [0.74, 0.6, 0.72] }), []);
  const hubs = useMemo(() => PALMS.map(([x, z, size, yaw]) => ({
    size, at: new Vector3(x + Math.cos(yaw) * TRUNK_BEND * size, heightAt(x, z) + TRUNK_TOP * size, z - Math.sin(yaw) * TRUNK_BEND * size),
  })), []);
  const trunks = useRef(null), crowns = useRef(null), shades = useRef(null), umbrellas = useRef([]), bird = useRef(null), ship = useRef(null);
  const skin = mat("#ffffff", { vertexColors: true, roughness: 0.75 });
  // a trunk never hides the pup, so the cutaway leaves it whole; the crowns still open
  const bark = useMemo(() => litTint(new MeshStandardMaterial({ color: "#ffffff", flatShading: true, vertexColors: true, roughness: 0.75, metalness: 0 }), { cut: false }), []);
  const leaf = mat("#ffffff", { vertexColors: true, roughness: 0.7, side: DoubleSide });

  useLayoutEffect(() => {
    const d = new Object3D(), plane = new Vector3();
    PALMS.forEach(([x, z, size, yaw], i) => {
      d.position.set(x, heightAt(x, z), z);
      d.rotation.set(0, yaw, 0);
      d.scale.setScalar(size);
      d.updateMatrix();
      trunks.current.setMatrixAt(i, d.matrix);
      const { at } = hubs[i], h = at.y - heightAt(x, z), sx = at.x + h * (14 / 26), sz = at.z - h * (12 / 26);
      groundPlane(plane, sx, sz, heightAt(sx, sz) + 0.02);
      shadeGeo.attributes.aGround.setXYZ(i, plane.x, plane.y, plane.z);
    });
    UMBRELLAS.forEach(([x, z, tint], i) => {
      d.position.set(x, heightAt(x, z), z);
      d.rotation.set(Math.sin(i * 3.1) * 0.09, i * 1.3, Math.cos(i * 2.3) * 0.09);
      d.scale.setScalar(1);
      d.updateMatrix();
      const k = UMBRELLAS.slice(0, i).filter((u) => u[2] === tint).length;
      umbrellas.current[tint].setMatrixAt(k, d.matrix);
    });
    for (const mesh of [trunks.current, ...umbrellas.current]) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    crowns.current.instanceMatrix.setUsage(DynamicDrawUsage); // the light export leaves what sways out of the bake
    sway(crowns.current, hubs, 0);
    crowns.current.computeBoundingSphere();
    shades.current.instanceMatrix = crowns.current.instanceMatrix;
  }, [hubs, shadeGeo]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    bird.current.position.set(FLAMINGO[0] + 0.3 * Math.sin(t * 0.21), -0.12 + 0.03 * Math.sin(t * 1.3), FLAMINGO[1] + 0.25 * Math.cos(t * 0.17));
    bird.current.rotation.y = 1.05 + 0.45 * Math.sin(t * 0.13);
    ship.current.position.y = SEA_Y + 0.04 * Math.sin(t * 1.1);
    ship.current.rotation.x = 0.04 * Math.sin(t * 0.9);
    if (Math.hypot(live.seal.x + 42, live.seal.z - 92) < 70) sway(crowns.current, hubs, t);
  });

  return (
    <>
      <mesh geometry={stat} material={skin} castShadow receiveShadow />
      <mesh geometry={lit} material={PANES} />
      <instancedMesh ref={trunks} args={[trunk, bark, PALMS.length]} castShadow receiveShadow />
      <instancedMesh ref={crowns} args={[crown, leaf, PALMS.length]} castShadow receiveShadow />
      <instancedMesh ref={shades} args={[shadeGeo, shade, PALMS.length]} onBeforeRender={shade.userData.lay} renderOrder={1.5} frustumCulled={false} raycast={() => null} />
      {parasols.map((g, tint) => (
        <instancedMesh key={tint} ref={(m) => { umbrellas.current[tint] = m; }} args={[g, leaf, UMBRELLAS.filter((u) => u[2] === tint).length]} castShadow receiveShadow />
      ))}
      <mesh ref={bird} geometry={float} material={skin} castShadow />
      <mesh ref={ship} geometry={sail} material={leaf} position={[BOAT[0], SEA_Y, BOAT[1]]} rotation={[0, -0.5, 0]} castShadow />
    </>
  );
}
