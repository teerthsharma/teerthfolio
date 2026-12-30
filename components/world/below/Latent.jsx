"use client";

// Latent topology: two great linked tori of glass turning through each other, swelling and flowing like something
// alive and never losing their holes, with grains of light streaming round them.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { CylinderGeometry, IcosahedronGeometry, PlaneGeometry, Sphere, TorusGeometry, Vector3 } from "three";
import { BELOW_BY_ID } from "../../../lib/world/below";
import { mulberry32 } from "../life/spawn";
import { GEM, GLASS, GLOW, LIT, glaze, merge, part, quads, seat } from "./kit";

const TAU = Math.PI * 2;
const HUES = [["#b58cff", "#ff8fe0", "#e9ddff"], ["#4fe8ff", "#7dffc8", "#e0fbff"]];

function build() {
  const rand = mulberry32(19);
  const sheet = () => new PlaneGeometry(TAU, TAU, 90, 14).translate(Math.PI, Math.PI, 0);
  const shells = merge([glaze(sheet(), "#9a62ff", 0.36, 0.64, 1), glaze(sheet(), "#27c8f0", 0.36, 0.64, 2)]);
  shells.boundingSphere = new Sphere(new Vector3(0, 3.3, 0), 5);
  const grains = [];
  for (let i = 0; i < 1100; i++) {
    const which = i % 2, spark = rand() > 0.975;
    grains.push({
      p: [rand() * TAU, rand() * TAU, which], mode: 2,
      s: spark ? 0.17 + rand() * 0.1 : 0.035 + rand() * 0.05,
      c: HUES[which][Math.floor(rand() * 3)], a: spark ? 1 : 0.9,
      speed: (0.25 + rand() * 0.35) * (which ? -1 : 1), span: 0.5 + rand() * 0.9, phase: rand() ** 2 * 0.55,
    });
  }
  const solid = [
    part(new CylinderGeometry(3.3, 3.7, 0.3, 32), "#2c2066", { p: [0, 0.15, 0] }),
    part(new CylinderGeometry(2.2, 2.6, 0.22, 32), "#43308c", { p: [0, 0.4, 0] }),
  ];
  const lit = [
    part(new TorusGeometry(3.32, 0.07, 5, 48), "#b58cff", { p: [0, 0.31, 0], r: [Math.PI / 2, 0, 0], k: 1.3 }),
    part(new TorusGeometry(2.2, 0.05, 5, 40), "#5ff0ff", { p: [0, 0.52, 0], r: [Math.PI / 2, 0, 0], k: 1.3 }),
  ];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.2;
    solid.push(part(new CylinderGeometry(0.16, 0.26, 0.55, 5), "#7a62d8", { p: [Math.cos(a) * 4.1, 0.27, Math.sin(a) * 4.1] }));
    lit.push(part(new IcosahedronGeometry(0.2, 0), i % 2 ? "#b58cff" : "#5ff0ff", { p: [Math.cos(a) * 4.1, 0.78, Math.sin(a) * 4.1], s: [1, 1.5, 1], k: 1.5 }));
  }
  return {
    shells, grains: quads(grains), solid: merge(solid), lit: merge(lit),
    halo: quads([{ p: [0, 3.3, 0], s: 4.6, c: "#8a5cff", a: 0.2 }, { p: [0, 0.55, 0], s: 5.5, c: "#8f6bff", a: 0.45, mode: 1 }]),
  };
}

export default function Latent() {
  const ref = useRef();
  const g = useMemo(build, []);
  const place = BELOW_BY_ID["u-latent"];
  useFrame(() => seat(ref.current, place));

  return (
    <group ref={ref}>
      <mesh geometry={g.solid} material={GEM} />
      <mesh geometry={g.lit} material={LIT} />
      <mesh geometry={g.halo} material={GLOW} renderOrder={3} />
      <mesh geometry={g.shells} material={GLASS} renderOrder={5} />
      <mesh geometry={g.grains} material={GLOW} renderOrder={6} />
    </group>
  );
}
