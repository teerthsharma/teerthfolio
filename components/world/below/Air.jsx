"use client";

// Embers rising round the pup.

import { useMemo } from "react";
import { mulberry32 } from "../life/spawn";
import { GLOW, quads } from "./kit";

const HUES = ["#ffb347", "#ff7a2a", "#ffd98a", "#ff4a3a", "#ffffff"];

export default function Air() {
  const geometry = useMemo(() => {
    const rand = mulberry32(5);
    return quads(Array.from({ length: 230 }, (_, i) => {
      const big = i % 11 === 0;
      return { p: [rand() * 40, 0.1, rand() * 48], s: big ? 0.3 + rand() * 0.25 : 0.05 + rand() * 0.07, c: HUES[i % HUES.length], a: big ? 0.16 : 0.85, mode: 3, speed: 0.4 + rand() * 0.9, span: 4 + rand() * 6, phase: rand() };
    }));
  }, []);
  return <mesh geometry={geometry} material={GLOW} frustumCulled={false} renderOrder={4} />;
}
