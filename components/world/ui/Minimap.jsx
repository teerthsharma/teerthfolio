"use client";

// The island's shape, small: every district tinted, the river and moat as
// water, every place as a dot, and the seal's live position and heading.
// Tap a place to go there — a pointer/touch convenience, not the accessible
// way to reach one; the "Projects" list already gives every place a
// focusable, 44px, screen-reader-labelled row, so the map's dots stay
// decorative (aria-hidden) rather than promising keyboard reach to 22
// targets a few pixels wide. Only the show/hide toggle, which a phone needs
// to get the map out of the way, is itself a real control.

import { useEffect, useRef, useState } from "react";
import { LAGOON, PROMENADE, SAND } from "../../../lib/world/coast";
import { HIGHWAY } from "../../../lib/world/land";
import { DISTRICTS, ISLAND_RADIUS, PLACES, PLACE_BY_ID, ZONE_BY_ID } from "../../../lib/world/places";
import { WATERS } from "../../../lib/world/river";
import { AIR, ELLIPSES } from "../../../lib/world/regions";
import { nearestEcho } from "../../../lib/world/echoes";
import { live } from "../../../lib/world/store";
import { story } from "../../../lib/world/story";
import { IconMap } from "./icons";

// The design size; CSS scales the rendered box up above 720px (the viewBox
// stays this, so the seal dot and strokes scale with it, not separately).
const SIZE = 168;
const CENTER = SIZE / 2;
const RIM = 80; // px, the island's rim on the map: a square game map, sea to its edges
const SCALE = RIM / ISLAND_RADIUS;
const MOVE_EPS = 0.05; // m: skip the DOM write below this — the seal is still
const project = (x, z) => [CENTER + x * SCALE, CENTER + z * SCALE];
const DOTS = PLACES.map((place) => ({ place, at: project(place.x, place.z) }));
const REACH = 16; // map px from a dot at which a tap still means it: a finger is wider than the dots
// The place a pointer means: a dot is a few pixels wide and some overlap, so the nearest one, not the one hit.
function meant(e) {
  const box = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - box.left) / box.width) * SIZE;
  const y = ((e.clientY - box.top) / box.height) * SIZE;
  let best = null;
  let d = REACH;
  for (const dot of DOTS) {
    const k = Math.hypot(dot.at[0] - x, dot.at[1] - y);
    if (k < d) { d = k; best = dot.place; }
  }
  return best;
}
const nameOf = (place) => (place.section === "upstream" ? `${place.repo.split("/").pop()} #${place.pr}` : place.name);
const waterPoints = (points) => points.map(([x, z]) => project(x, z).join(",")).join(" ");

// Both worlds' maps fold the same way: phones start collapsed so the map doesn't sit on top of the near-prompt;
// desktop keeps it open (and CSS forces it open above 720px regardless).
export function useFold() {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    if (window.matchMedia?.("(max-width: 720px)").matches) setOpen(false);
  }, []);
  const toggle = (
    <button type="button" className="minimap-toggle" aria-expanded={open} aria-label={open ? "Hide map" : "Show map"} onClick={() => setOpen((o) => !o)}>
      <IconMap />
    </button>
  );
  return [open, toggle];
}

export default function Minimap({ onSelect }) {
  const [open, toggle] = useFold();
  const [hover, setHover] = useState(null);
  const sealRef = useRef(null);
  const svgRef = useRef(null);
  const echoRef = useRef(null);
  const marked = useRef(null);
  const last = useRef({ x: Infinity, z: Infinity }); // forces the first tick to draw

  useEffect(() => {
    if (!open) return;
    let raf;
    const tick = () => {
      const { x, z, heading } = live.seal;
      if (Math.hypot(x - last.current.x, z - last.current.z) >= MOVE_EPS) {
        last.current = { x, z };
        const [px, py] = project(x, z);
        // The map shares the world's own XZ axes (no flip), so a forward
        // vector of (sin h, cos h) turns into an SVG rotation of -h.
        const deg = (-heading * 180) / Math.PI;
        sealRef.current?.setAttribute("transform", `translate(${px} ${py}) rotate(${deg})`);
      }
      // pendingOpen covers a clicked building, which carries no travelTo
      const target = live.travelTo || live.pendingOpen;
      if (target !== marked.current) {
        marked.current = target;
        svgRef.current?.querySelector("[data-target]")?.removeAttribute("data-target");
        if (target) svgRef.current?.querySelector(`[data-id="${target}"]`)?.setAttribute("data-target", "");
      }
      // once one is home, the nearest still loose pulses on the map
      const echo = story.caught.length ? nearestEcho(live.seal) : null;
      const spot = echo ? project(echo.x, echo.z) : [-99, -99];
      echoRef.current?.setAttribute("transform", `translate(${spot[0]} ${spot[1]})`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open]);

  return (
    <div className="minimap" data-open={open}>
      {toggle}
      <div className="minimap-panel">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          width={SIZE}
          height={SIZE}
          aria-hidden="true"
          data-aim={Boolean(hover)}
          onClick={(e) => { const place = meant(e); if (place) onSelect(place); }}
          onPointerMove={(e) => e.pointerType === "mouse" && setHover(meant(e))}
          onPointerLeave={() => setHover(null)}
        >
          <rect width={SIZE} height={SIZE} className="minimap-sea" />
          <circle cx={CENTER} cy={CENTER} r={RIM} className="minimap-island" />
          {ELLIPSES.map(([id, x, z, a, b, rot], i) => {
            const [cx, cy] = project(x, z);
            return <ellipse key={i} cx={cx} cy={cy} rx={a * SCALE} ry={b * SCALE} transform={`rotate(${(rot * 180) / Math.PI} ${cx} ${cy})`} style={{ fill: AIR[id][0], opacity: 0.6 }} />;
          })}
          {DISTRICTS.filter((d) => d.zone).map((d) => {
            const [x, y] = project(d.x, d.z);
            return <circle key={`zone-${d.id}`} cx={x} cy={y} r={(d.radius + 14) * SCALE} style={{ fill: ZONE_BY_ID[d.zone].ground, opacity: 0.5 }} />;
          })}
          <clipPath id="minimap-shore"><circle cx={CENTER} cy={CENTER} r={RIM} /></clipPath>
          <polygon points={waterPoints(SAND)} className="minimap-sand" clipPath="url(#minimap-shore)" />
          {DISTRICTS.map((d) => {
            const [x, y] = project(d.x, d.z);
            return (
              <circle
                key={d.id}
                cx={x}
                cy={y}
                r={d.radius * SCALE}
                className="minimap-district"
                style={{ "--accent": d.radiation ?? d.color }}
              />
            );
          })}
          {WATERS.map((line, i) => (
            <polyline
              key={i}
              points={waterPoints(line.points)}
              className="minimap-water"
              style={{ strokeWidth: (line.width ?? 8) * SCALE }}
            />
          ))}
          <polyline points={waterPoints(LAGOON)} className="minimap-water" style={{ strokeWidth: 8 * SCALE }} />
          <polyline points={waterPoints(PROMENADE.line)} className="minimap-promenade" style={{ strokeWidth: PROMENADE.width * SCALE }} />
          {HIGHWAY.legs.map((leg, i) => (
            <polyline key={`hw${i}`} points={waterPoints(leg)} className="minimap-road" style={{ strokeWidth: HIGHWAY.width * SCALE }} />
          ))}
          <circle cx={project(HIGHWAY.roundabout.x, 0)[0]} cy={project(0, HIGHWAY.roundabout.z)[1]} r={HIGHWAY.roundabout.radius * SCALE} className="minimap-road" style={{ strokeWidth: HIGHWAY.roundabout.width * SCALE }} />
          {PLACES.filter((p) => p.id !== "home").map((place) => {
            const [x, y] = project(place.x, place.z);
            const tint = place.district?.radiation ?? place.district?.color;
            return (
              <circle
                key={place.id}
                data-id={place.id}
                cx={x}
                cy={y}
                r={4.5}
                tabIndex={-1}
                className="minimap-dot"
                data-tinted={Boolean(tint)}
                data-aim={hover === place}
                style={{ "--accent": place.color, ...(tint ? { "--ring": tint } : null) }}
              />
            );
          })}
          {(() => {
            const home = PLACE_BY_ID.home;
            const [x, y] = project(home.x, home.z);
            return <circle data-id={home.id} cx={x} cy={y} r={6} tabIndex={-1} className="minimap-home" />;
          })()}
          <g ref={echoRef} className="minimap-echo"><circle r={3} /><circle r={3} /></g>
          <g ref={sealRef} className="minimap-seal">
            <circle r={5} className="minimap-seal-ring" />
            <path d="M0 9L-3 3L3 3Z" className="minimap-seal-heading" />
            <circle r={3.5} className="minimap-seal-dot" />
          </g>
        </svg>
        {hover && <span className="minimap-name" aria-hidden="true">{nameOf(hover)}</span>}
      </div>
    </div>
  );
}
