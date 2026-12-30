"use client";

// THE ISLAND TALKS, drawn and sounded: one comic bubble over whoever lib/world/banter.js says is speaking, in HTML over the
// canvas. A penguin that speaks hops, Sound.jsx gives it two notes (live.banter), a screen reader hears each line once.

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Vector3 } from "three";
import { createBanter, gossipAt, layBubble, spotsFor, stepBanter, voiceOf, voices } from "../../../lib/world/banter";
import { echoes } from "../../../lib/world/echoes";
import { ev } from "../../../lib/world/events";
import { getUi, live } from "../../../lib/world/store";
import { story } from "../../../lib/world/story";
import { heightAt } from "../../../lib/world/terrain";

const CHROME = ".hud-top-left > *, .hud-nav, .minimap, .minimap-toggle, .hud-near[data-state=open], .coach, .seats[data-on=true], .echo-say[data-on=true], .cut-title[data-on=true], .privacy-link, .hud-banner[data-state=open] > :not(.hud-banner-band), .place-label[data-close=true]:not([data-hidden=true]) .place-label-name";
const v = new Vector3();

const chased = (s) => ev.id !== null || (s.speed > 1 && echoes.some((e) => e.on && e.speed > 1.5 && Math.hypot(e.x - s.x, e.z - s.z) < 14));

function head(who, talk, below) {
  const s = live.seal, at = talk.spot.at;
  if (who === "pup") return [s.x, (below ? 0 : heightAt(s.x, s.z)) + 1.85, s.z];
  if (talk.spot.statue !== undefined) return [at.x, 2.6, at.z];
  const side = who === "a" ? 0 : 1, p = talk.cast[side];
  if (p) return [p.x, (p.chick ? 0.75 : 1.3) + p.hop, p.z];
  if (!below) return [at.x + (side ? 1.5 : -1.5), 3.2, at.z + at.radius * 0.6];
  const g = gossipAt(at, side);
  return [g.x, 1.1, g.z];
}

export default function Banter() {
  const gl = useThree((s) => s.gl);
  const k = useRef(null);
  useEffect(() => {
    const box = document.createElement("div"), read = document.createElement("p");
    box.className = "banter";
    box.setAttribute("aria-hidden", "true");
    read.className = "sr-only banter-read";
    read.setAttribute("aria-live", "polite");
    (gl.domElement.closest(".game") ?? document.body).append(box, read);
    k.current = { box, read, state: createBanter(), talk: null, line: -1, shown: false, heard: new Set(), chrome: [], looked: 0, still: window.matchMedia("(prefers-reduced-motion: reduce)").matches };
    return () => {
      box.remove();
      read.remove();
      k.current = null;
    };
  }, [gl]);

  useFrame(({ clock, camera, size }) => {
    const b = k.current;
    if (!b) return;
    const t = clock.elapsedTime, ui = getUi(), s = live.seal;
    const busy = Boolean(!ui.started || !ui.ready || ui.cutscene || ui.beat || ui.open || ui.list || ui.settings || ui.crossing || live.film || live.arrival.id || live.travelTo || live.pendingOpen || live.finale !== null || chased(s));
    const talk = stepBanter(b.state, t, s, spotsFor({ below: ui.below, caught: story.caught, speed: s.speed }), busy);
    if (!talk) {
      b.box.dataset.on = "false";
      b.talk = null;
      return;
    }
    if (talk !== b.talk) {
      const near = talk.spot.statue !== undefined || ui.below ? [] : voices(talk.spot.at, live.props.filter((p) => p.kind === "penguin"));
      talk.cast = near.slice(0, 2);
      Object.assign(b, { talk, line: -1 });
    }
    const who = voiceOf(talk), text = talk.lines[talk.i];
    if (talk.i !== b.line) {
      b.line = talk.i;
      b.shown = false;
      b.box.textContent = text;
      b.box.dataset.on = "false";
      if (!b.heard.has(text)) b.read.textContent = text;
      b.heard.add(text);
    }
    if (t - b.looked > 0.2) {
      b.looked = t;
      b.chrome = Array.from(document.querySelectorAll(CHROME), (el) => el.getBoundingClientRect()).filter((r) => r.width);
    }
    camera.updateMatrixWorld();
    const screen = (x, y, z) => {
      v.set(x, y, z).project(camera);
      return [(v.x * 0.5 + 0.5) * size.width, (0.5 - v.y * 0.5) * size.height];
    };
    const g = ui.below ? 0 : heightAt(s.x, s.z), [left] = screen(s.x - 0.85, g + 0.6, s.z), [right] = screen(s.x + 0.85, g + 0.6, s.z);
    const pup = { left, right, top: screen(s.x, g + 1.65, s.z)[1], bottom: screen(s.x, g, s.z)[1] };
    const w = b.box.offsetWidth, h = b.box.offsetHeight;
    let [x, y] = screen(...head(who, talk, ui.below));
    // a speaker out of the picture is heard from its edge
    if (x < 0 || x > size.width) y = Math.max(h + 150, Math.min(size.height - 160, y));
    x = Math.max(20, Math.min(size.width - 20, x));
    const at = w ? layBubble(x, y, w, h, size.width, size.height, [...b.chrome, pup]) : null;
    b.box.dataset.on = String(Boolean(at));
    if (!at) return;
    b.box.style.left = `${at.left}px`;
    b.box.style.top = `${at.top}px`;
    b.box.style.setProperty("--tail", `${at.tail}px`);
    if (b.shown) return;
    b.shown = true;
    if (!b.still) b.box.animate([{ scale: 0.4 }, { scale: 1.08, offset: 0.7 }, { scale: 1 }], 220);
    const side = who === "b" ? 1 : 0, p = who === "pup" ? null : talk.cast[side];
    if (p?.state === "wander") Object.assign(p, { hopping: true, hopIndex: 1, hopStart: t }); // once: Penguins.jsx counts two
    Object.assign(live.banter, { n: live.banter.n + 1, voice: who, spot: talk.spot.id, side, at: t });
  });
  return null;
}
