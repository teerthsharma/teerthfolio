"use client";

// THE ISLAND TALKS, drawn and sounded: one comic bubble over whoever lib/world/banter.js says is speaking, in HTML over the
// canvas. Gossips.jsx hops the speaker, Sound.jsx gives it two notes (live.banter), a screen reader hears each line once.

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Vector3 } from "three";
import { TROLL_SPOT, createBanter, drop, gossipAt, hushed, layBubble, spotsFor, stepBanter, upFor, voiceOf } from "../../../lib/world/banter";
import { TROLL, troll } from "../../../lib/world/bridges";
import { echoes } from "../../../lib/world/echoes";
import { ev } from "../../../lib/world/events";
import { plinthLift } from "../../../lib/world/plinth";
import { getUi, live } from "../../../lib/world/store";
import { hev } from "../../../lib/world/hell-events";
import { story } from "../../../lib/world/story";
import { heightAt } from "../../../lib/world/terrain";

const CHROME = ".hud-top-left > *, .hud-nav, .minimap, .minimap-toggle, .hud-near[data-state=open], .coach, .seats[data-on=true], .echo-say[data-on=true], .cut-title[data-on=true], .privacy-link, .hud-banner[data-state=open] > :not(.hud-banner-band), .place-label[data-close=true]:not([data-hidden=true]) .place-label-name";
const v = new Vector3();

const chased = (s) => ev.id !== null || hev.id !== null || (s.speed > 1 && echoes.some((e) => e.on && e.speed > 1.5 && Math.hypot(e.x - s.x, e.z - s.z) < 14));

const stand = (x, z, below) => (below ? 0 : heightAt(x, z) + plinthLift(x, z));
const pupBase = (s, below) => (s.lift > 0 ? s.lift + plinthLift(s.x, s.z) : stand(s.x, s.z, below)); // on a deck, where Seal.jsx draws it
const seen = (x, y, size, pad) => x >= pad && x <= size.width - pad && y >= pad && y <= size.height - pad;

function head(who, spot, below) {
  const s = live.seal;
  if (who === "pup") return [s.x, pupBase(s, below) + 1.85, s.z];
  if (spot.troll) return troll.head;
  if (spot.statue !== undefined) return [spot.at.x, 2.6, spot.at.z];
  const g = gossipAt(spot.at, who === "b" ? 1 : 0);
  return [g.x, below ? 1.1 : stand(g.x, g.z) + 1.25, g.z];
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
    if (t - b.looked > 0.2) {
      b.looked = t;
      b.chrome = Array.from(document.querySelectorAll(CHROME), (el) => el.getBoundingClientRect()).filter((r) => r.width);
    }
    camera.updateMatrixWorld();
    const screen = (x, y, z) => {
      v.set(x, y, z).project(camera);
      return [(v.x * 0.5 + 0.5) * size.width, (0.5 - v.y * 0.5) * size.height];
    };
    // where a head shows: a speaker south of the picture, or behind the bottom bars, talks from off the panel, up from its lower edge
    const mouth = (who, spot) => {
      const [x, y] = screen(...head(who, spot, ui.below));
      const floor = Math.min(size.height, ...b.chrome.filter((r) => r.bottom > size.height * 0.75 && x > r.left - 90 && x < r.right + 90).map((r) => r.top));
      return y > floor - 4 ? [Math.max(24, Math.min(size.width - 24, x)), floor + 6, x > 4 && x < size.width - 4] : [x, y, seen(x, y, size, 4)];
    };
    // nothing starts until both its bystanders can be heard, clear of the bars
    const ready = (spot) => ["a", "b"].every((who) => {
      const [x, y, heard] = mouth(who, spot);
      return heard && !b.chrome.some((r) => x > r.left && x < r.right && y > r.top && y < r.top + 0.7 * (r.bottom - r.top) && r.bottom < size.height * 0.75);
    });
    const spots = spotsFor({ below: ui.below, caught: story.caught, speed: s.speed });
    // the troll is heard only while its head is over the rail, and nobody talks over it
    const up = !ui.below && troll.at !== null && t - troll.at > TROLL.eyes + TROLL.rise && t - troll.at < TROLL.down;
    if (up && b.state.talk && !b.state.talk.spot.troll) drop(b.state, t);
    const talk = stepBanter(b.state, t, s, up ? [TROLL_SPOT] : spots, hushed(ui, live, chased(s)), b.shown, ready);
    const hush = () => {
      b.box.dataset.on = "false";
      Object.assign(b, { talk: null, shown: false });
    };
    if (!talk) return hush();
    if (talk !== b.talk) Object.assign(b, { talk, line: -1 });
    const who = voiceOf(talk), text = talk.lines[talk.i];
    if (talk.i !== b.line) {
      b.line = talk.i;
      b.shown = false;
      b.box.textContent = text;
      b.box.dataset.on = "false";
    }
    const [x, y, heard] = mouth(who, talk.spot);
    if (who !== "pup" && !heard) {
      drop(b.state, t); // nobody is heard from outside the picture
      return hush();
    }
    const g = pupBase(s, ui.below), [left] = screen(s.x - 0.85, g + 0.6, s.z), [right] = screen(s.x + 0.85, g + 0.6, s.z);
    const pup = { left, right, top: screen(s.x, g + 1.65, s.z)[1], bottom: screen(s.x, g, s.z)[1] };
    const w = b.box.offsetWidth, h = b.box.offsetHeight;
    const low = talk.spot.troll ? Math.max(y, Math.max(size.height / 2, pup.bottom) + h + 16) : y; // the troll's words stay in the lower half, with no tail once they leave its head
    b.box.dataset.tail = low > y + h ? "none" : "";
    let at = w ? layBubble(x, low, w, h, size.width, size.height, [...b.chrome, pup], b.shown ? b.at.n : 0) : null;
    if (!at && b.shown) { // a line once shown stays up: where it was, lifted off the pup
      at = { ...b.at, left: Math.max(8, Math.min(size.width - w - 8, b.at.left)) };
      if (at.left < pup.right && at.left + w > pup.left && at.top < pup.bottom && at.top + h > pup.top) at.top = Math.max(8, pup.top - h - 6);
    }
    b.box.dataset.on = String(Boolean(at));
    if (!at) return;
    b.at = at;
    b.box.style.left = `${at.left}px`;
    b.box.style.top = `${at.top}px`;
    b.box.style.setProperty("--tail", `${at.tail}px`);
    if (b.shown) return;
    b.shown = true;
    if (!b.still) b.box.animate([{ scale: 0.4 }, { scale: 1.08, offset: 0.7 }, { scale: 1 }], 220);
    if (!b.heard.has(text)) b.read.textContent = text;
    b.heard.add(text);
    Object.assign(live.banter, { n: live.banter.n + 1, voice: who, spot: talk.spot.id, side: who === "b" ? 1 : 0, at: t, up: upFor(text) });
  }, 0.95); // after FrameGuard (0.9) has swung the island's camera, before Look draws it (1)
  return null;
}
