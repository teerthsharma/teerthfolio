"use client";

// Carries out the hunt (lib/world/echoes.js) and the events (lib/world/events.js) on the live pup: what is caught, what it earns,
// and the letter the gull sets down. Draws nothing: life/Echoes.jsx and life/Events.jsx do.

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { ECHOES, echoes, footsteps, greet, layWay, stepEchoes, stepWay, way } from "../../lib/world/echoes";
import { ev, rewinding, start, stepEvents } from "../../lib/world/events";
import { IDS as HELL, startHell } from "../../lib/world/hell-events";
import { MOTION } from "../../lib/world/motion";
import { LETTER, SPAWN } from "../../lib/world/places";
import { getUi, live, setUi } from "../../lib/world/store";
import { lit, light, mark, story } from "../../lib/world/story";
import { FILMS } from "../../lib/film/films";
import { replayArrival } from "./replay";

const HELLO = 3; // s after the pup first moves before the first echo comes to it
const TOP = MOTION.maxSpeed * 1.9; // no reward is faster than this
let played = 0;
let moved = null; // `played` when the pup first moved
let met = false;
let called = 0;
let said = 0;
let unread = false; // the letter's film is playing: its panel opens after it

export const boost = (s, by) => {
  const v = Math.hypot(s.vx, s.vz), [x, z] = v > 0.5 ? [s.vx / v, s.vz / v] : [Math.sin(s.heading), Math.cos(s.heading)], to = Math.min(TOP, v + by);
  s.vx = x * to;
  s.vz = z * to;
};

export default function Hunt() {
  const reduced = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const size = useThree((s) => s.size);
  useEffect(() => {
    setUi({ caught: story.caught.length });
    if (story.caught.length && !story.hall) layWay(story.caught[0], SPAWN, true);
    if (/[?&]debug\b/.test(window.location.search)) Object.assign(window, { __event: (id) => (HELL.includes(id) ? startHell : start)(id, live.now, live.seal, Math.random), __hunt: { ev, echoes, LETTER, way } });
  }, []);
  // after Controller (-1.5) has moved the pup, before the camera and the pup are drawn
  useFrame(({ clock }, delta) => {
    const t = (live.now = clock.elapsedTime), dt = Math.min(delta, 0.05), s = live.seal, ui = getUi();
    if (!ui.started || !ui.ready || ui.below) { ev.id = null; return; }
    const busy = Boolean(ui.cutscene || ui.open || ui.list || ui.crossing || live.travelTo || live.finale !== null);
    const first = echoes[0], none = !story.caught.length;
    if (!rewinding(t)) footsteps(t, s.x, s.z);
    if (!busy) {
      played += dt;
      if (moved === null && s.speed > 0.5) moved = played;
      // the echo stops where the screen shows it: a phone is narrower
      if (none && !met && moved !== null && played - moved >= HELLO && !s.ride && !s.water && greet(t, s, Math.min(12, (10 * size.width) / size.height))) {
        met = true;
        setUi({ met: true });
      }
      const seat = stepEchoes(t, dt, s, lit, none && (!met || Boolean(first.phase)));
      if (first.calls !== called) {
        called = first.calls;
        live.hail += 1;
      }
      if (seat >= 0 && light(seat)) {
        live.echo = { n: live.echo.n + 1, seat, x: echoes[seat].x, z: echoes[seat].z, at: t };
        live.cheer.n += 1;
        Object.assign(live.cheer, { x: echoes[seat].x, z: Math.min(s.z, echoes[seat].z) - 5 }); // far side of the pup, so the paper never falls across its face
        s.impact = Math.max(s.impact, 0.4);
        if (story.caught.length === 1 && !story.hall) layWay(seat, { x: echoes[seat].x, z: echoes[seat].z });
        setUi({ caught: story.caught.length, say: { text: ECHOES[seat].say, n: ++said } });
      }
    }
    const paused = Boolean(ui.cutscene || ui.open || ui.list || ui.crossing);
    if (stepWay(t, paused ? 0 : dt, s)) mark({ hall: true });
    // nothing else happens to a pup being said hello to, or led home
    const did = stepEvents(t, Math.min(delta, 0.25), s, { busy: busy || Boolean(first.phase) || way.run || s.ride || s.flight > 0 || s.water > 0, paused, letter: !story.letter && !LETTER.down, reduced });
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
