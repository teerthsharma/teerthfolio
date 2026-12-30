"use client";

// Where to go: the nearest project the visitor has not seen, with an arrow and a distance; a tap slides there. On a trip it
// names the destination instead, and stops the trip. It sits where the "Open" prompt does and gives way to it.

import { useEffect, useState } from "react";
import { BELOW_PLACES } from "../../../lib/world/below";
import { PLACES, PLACE_BY_ID } from "../../../lib/world/places";
import { live } from "../../../lib/world/store";
import { cancelTravel } from "../../../lib/world/travel";

const POLL_MS = 200;
const PROJECTS = PLACES.filter((p) => p.id !== "home");
const gap = (p) => Math.max(0, Math.hypot(p.x - live.seal.x, p.z - live.seal.z) - p.radius);

function nearestProject(below) {
  let best = null;
  for (const p of below ? BELOW_PLACES : PROJECTS) {
    const key = gap(p) + (live.seen.has(p.id) ? 1e4 : 0); // a seen one only when nothing else is left
    if (!best || key < best.key) best = { p, key };
  }
  return best.p;
}

// The place the seal is sliding to, or null.
export function useTrip() {
  const [trip, setTrip] = useState(null);
  useEffect(() => {
    const id = setInterval(() => setTrip(live.travelTo || live.pendingOpen), POLL_MS);
    return () => clearInterval(id);
  }, []);
  return trip;
}

export default function Guide({ on, below, trip, onGo }) {
  const [way, setWay] = useState(null);
  useEffect(() => {
    if (!on) return undefined;
    const look = () => {
      const place = PLACE_BY_ID[trip] ?? nearestProject(below);
      // the camera never turns: up the screen is always -z
      const turn = Math.round((Math.atan2(place.x - live.seal.x, live.seal.z - place.z) * 180) / Math.PI);
      const m = Math.round(gap(place));
      setWay((w) => (w && w.place === place && w.turn === turn && w.m === m ? w : { place, turn, m }));
    };
    look();
    const id = setInterval(look, POLL_MS);
    return () => clearInterval(id);
  }, [on, below, trip]);
  const place = way?.place;
  return (
    <button
      type="button"
      className="hud-near hud-guide card"
      data-state={on && place ? "open" : "closed"}
      inert={!on || !place}
      style={place ? { "--accent": place.color } : undefined}
      onClick={() => (trip ? cancelTravel(live) : onGo(place))}
    >
      {place && (
        <>
          <svg className="hud-guide-arrow" viewBox="0 0 24 24" aria-hidden="true" style={{ rotate: `${way.turn}deg` }}>
            <path d="M12 2 20 21 12 16.5 4 21Z" />
          </svg>
          <span className="hud-near-body">
            <span className="hud-near-kind">{trip ? "Sliding to" : "Nearest project"} · {way.m} m</span>
            <span className="hud-near-name">{place.section === "upstream" ? `${place.repo.split("/").pop()} #${place.pr}` : place.name}</span>
          </span>
          <span className="hud-near-cta">{trip ? "Stop" : "Go"}</span>
        </>
      )}
    </button>
  );
}
