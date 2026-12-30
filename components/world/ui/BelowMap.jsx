"use client";

// The map of the Underside (lib/world/below.js): the seal stays in the middle and the world slides past it, because the world is a
// torus and has no middle of its own. What leaves by one edge comes in by the other. A pointer convenience, like the island's map.

import { useEffect, useRef } from "react";
import { BELOW_PLACES, PERIOD, wrap } from "../../../lib/world/below";
import { live } from "../../../lib/world/store";
import { useFold } from "./Minimap";

const SIZE = 168;
const K = SIZE / PERIOD;

export default function BelowMap({ onSelect }) {
  const svg = useRef(null);
  const [open, toggle] = useFold();
  useEffect(() => {
    if (!open) return;
    let raf;
    const tick = () => {
      const { x, z, heading } = live.seal;
      for (const p of BELOW_PLACES) svg.current.querySelector(`[data-id="${p.id}"]`).setAttribute("transform", `translate(${SIZE / 2 + wrap(p.home.x - x) * K} ${SIZE / 2 + wrap(p.home.z - z) * K})`);
      svg.current.querySelector("[data-grid]").setAttribute("transform", `translate(${(-x * K) % (SIZE / 6)} ${(-z * K) % (SIZE / 6)})`);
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
          <rect width={SIZE} height={SIZE} fill="#0a0f33" />
          <g data-grid="" stroke="#3b4aa8" strokeOpacity="0.5" strokeWidth="0.6">
            {Array.from({ length: 9 }, (_, i) => (i - 1) * (SIZE / 6)).map((a) => <path key={a} d={`M${a} ${-SIZE}V${2 * SIZE}M${-SIZE} ${a}H${2 * SIZE}`} />)}
          </g>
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
