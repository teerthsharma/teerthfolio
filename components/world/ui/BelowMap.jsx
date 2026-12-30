"use client";

// The map of the domain (lib/world/below.js): the seal stays in the middle and the world slides past it, because the world is a
// torus and has no middle of its own. What leaves by one edge comes in by the other. A pointer convenience, like the island's map.

import { useEffect, useRef } from "react";
import { BELOW_PLACES, ORIGIN, PERIOD, wrap } from "../../../lib/world/below";
import { MAP } from "../../../lib/world/hell";
import { MAZE, N } from "../../../lib/world/maze";
import { live } from "../../../lib/world/store";
import { useFold } from "./Minimap";

const SIZE = 168;
const K = SIZE / PERIOD;
// the lava as rows of runs, one path
const SEAS = Array.from({ length: PERIOD }, (_, j) => {
  let d = "", from = -1;
  for (let i = 0; i <= PERIOD; i++) {
    const wet = i < PERIOD && MAP[(j * PERIOD + i) * 4] > 0;
    if (wet && from < 0) from = i;
    if (!wet && from >= 0) { d += `M${from} ${j}h${i - from}v1.05h${from - i}z`; from = -1; }
  }
  return d;
}).join("");

export default function BelowMap({ onSelect }) {
  const svg = useRef(null);
  const [open, toggle] = useFold();
  useEffect(() => {
    if (!open) return;
    let raf;
    const tick = () => {
      const { x, z, heading } = live.seal;
      for (const p of BELOW_PLACES) svg.current.querySelector(`[data-id="${p.id}"]`).setAttribute("transform", `translate(${SIZE / 2 + wrap(p.home.x - x) * K} ${SIZE / 2 + wrap(p.home.z - z) * K})`);
      svg.current.querySelector("[data-maze]").setAttribute("transform", `translate(${SIZE / 2 + wrap(ORIGIN.x + MAZE.x - x) * K} ${SIZE / 2 + wrap(MAZE.z - z) * K})`);
      svg.current.querySelector("[data-grid]").setAttribute("transform", `translate(${SIZE / 2 + ((ORIGIN.x - x) * K) % SIZE} ${SIZE / 2 + ((ORIGIN.z - z) * K) % SIZE})`);
      svg.current.querySelector(".minimap-seal").setAttribute("transform", `translate(${SIZE / 2} ${SIZE / 2}) rotate(${(-heading * 180) / Math.PI})`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open]);
  return (
    <div className="minimap below-map" data-open={open}>
      {toggle}
      <div className="minimap-panel">
        <svg ref={svg} viewBox={`0 0 ${SIZE} ${SIZE}`} width={SIZE} height={SIZE} aria-hidden="true">
          <rect width={SIZE} height={SIZE} fill="#4a1426" />
          <g data-grid="">
            {[-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => <path key={`${i} ${j}`} d={SEAS} transform={`translate(${i * SIZE} ${j * SIZE}) scale(${K})`} fill="#ff7a2a" />))}
          </g>
          <path data-maze="" d={`M${(-N / 2) * K} ${(-N / 2) * K}h${N * K}v${N * K}h${-N * K}z`} fill="#1c1430" stroke="#ff9a3d" strokeWidth="1.5" />
          {BELOW_PLACES.map((p) => (
            <g key={p.id} data-id={p.id} style={{ cursor: "pointer" }} onClick={() => onSelect(p)}>
              <circle r={p.radius * K + 5} fill={p.color} opacity="0.22" />
              <circle r={p.id === "u-lab" ? 6 : 4.5} fill={p.color} stroke="#fff" strokeWidth="1.4" />
            </g>
          ))}
          <g className="minimap-seal">
            <circle r={5} className="minimap-seal-ring" />
            <path d="M0 9L-3 3L3 3Z" className="minimap-seal-heading" />
            <circle r={3.5} className="minimap-seal-dot" />
          </g>
        </svg>
      </div>
    </div>
  );
}
