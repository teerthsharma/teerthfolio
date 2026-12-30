"use client";

// Carries out the hunt (lib/world/echoes.js) and the events (lib/world/events.js) on the live pup: what is caught, what it earns,
// and the letter the gull sets down. Draws nothing: life/Echoes.jsx and life/Events.jsx do.

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { ECHOES, crossPath, echoes, footsteps, stepEchoes } from "../../lib/world/echoes";
import { ev, rewinding, start, stepEvents } from "../../lib/world/events";
import { MOTION } from "../../lib/world/motion";
import { LETTER } from "../../lib/world/places";
import { getUi, live, setUi } from "../../lib/world/store";
import { lit, light, mark, story } from "../../lib/world/story";
import { FILMS } from "../../lib/film/films";
import { replayArrival } from "./replay";

const HELLO = 9; // s of play before the first echo crosses the path
const TOP = MOTION.maxSpeed * 1.9; // no reward is faster than this
let played = 0;
let hello = false;
let said = 0;
let unread = false; // the letter's film is playing: its panel opens after it

const boost = (s, by) => {
  const v = Math.hypot(s.vx, s.vz), [x, z] = v > 0.5 ? [s.vx / v, s.vz / v] : [Math.sin(s.heading), Math.cos(s.heading)], to = Math.min(TOP, v + by);
  s.vx = x * to;
  s.vz = z * to;
};

export default function Hunt() {
  const reduced = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  useEffect(() => {
    setUi({ caught: story.caught.length });
    if (/[?&]debug\b/.test(window.location.search)) Object.assign(window, { __event: (id) => start(id, live.now, live.seal, Math.random), __hunt: { ev, echoes, LETTER } });
  }, []);
  // after Controller (-1.5) has moved the pup, before the camera and the pup are drawn
  useFrame(({ clock }, delta) => {
    const t = (live.now = clock.elapsedTime), dt = Math.min(delta, 0.05), s = live.seal, ui = getUi();
    if (!ui.started || !ui.ready || ui.below) { ev.id = null; return; }
    const busy = Boolean(ui.cutscene || ui.open || ui.list || ui.crossing || live.travelTo || live.finale !== null);
    if (!rewinding(t)) footsteps(t, s.x, s.z);
    if (!busy) {
      played += dt;
      if (!hello && played > HELLO) {
        hello = true;
        if (!story.caught.length && !s.ride && !s.water) crossPath(s);
      }
      const seat = stepEchoes(t, dt, s, lit);
      if (seat >= 0 && light(seat)) {
        live.echo = { n: live.echo.n + 1, seat, x: echoes[seat].x, z: echoes[seat].z, at: t };
        live.cheer.n += 1;
        Object.assign(live.cheer, { x: echoes[seat].x, z: Math.min(s.z, echoes[seat].z) - 5 }); // far side of the pup, so the paper never falls across its face
        s.impact = Math.max(s.impact, 0.4);
        setUi({ caught: story.caught.length, say: { text: ECHOES[seat].say, n: ++said } });
      }
    }
    const paused = Boolean(ui.cutscene || ui.open || ui.list || ui.crossing);
    const did = stepEvents(t, Math.min(delta, 0.25), s, { busy: busy || s.ride || s.flight > 0 || s.water > 0, paused, letter: !story.letter && !LETTER.down, reduced });
    if (did.boost) boost(s, did.boost);
    if (did.fish) live.gulp += did.fish;
    if (did.squeak) live.squeak += did.squeak;
    if (did.cheer) Object.assign(live.cheer, { n: live.cheer.n + 1, x: did.cheer.x, z: did.cheer.z });
    if (did.shove) { [s.vx, s.vz] = did.shove; s.impact = 1; }
    if (did.rewind) { [s.x, s.z] = did.rewind; s.vx = s.vz = s.speed = 0; }
    if (did.letter) {
      Object.assign(LETTER, { x: ev.x, z: ev.z, down: true });
      Object.assign(LETTER.look, { x: ev.x, z: ev.z });
    }
    if (LETTER.down && !story.letter && !busy && Math.hypot(s.x - LETTER.x, s.z - LETTER.z) < 1.8) {
      mark({ letter: true });
      unread = true;
      if (FILMS[LETTER.id]) replayArrival(LETTER.id);
    }
    if (unread && !live.arrival.id) {
      unread = false;
      setUi({ open: LETTER.id });
    }
  }, -1.4);
  return null;
}
