"use client";

// The page shell: the 3D world full-screen, the HTML overlay on top, and the
// DOM-level input (keyboard, touch drag) that feeds live.* in the store.

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { getUi, live, setUi, useUi } from "../../lib/world/store";
import { ARRIVE, ORIGIN } from "../../lib/world/below";
import { PLACE_BY_ID, dockPoint } from "../../lib/world/places";
import Hud from "./Hud";
import "./land/ground-start";

const loadScene = () => import("./Scene");
const Scene = dynamic(loadScene, { ssr: false });
// Asked for now, not after hydration; dynamic() reports a failed load itself.
if (typeof window !== "undefined") loadScene().catch(() => {});

const MOVE_KEYS = new Set([
  "KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
]);

function useKeyboard() {
  useEffect(() => {
    const down = (e) => {
      // Above the input guard: the Display popover's radios hold focus.
      if (e.code === "Escape") {
        if (!getUi().cutscene) setUi({ open: null, list: false, settings: false });
        else if (live.engineSkip) live.engineSkip();
        else live.arrival.skip = true;
        return;
      }
      if (e.target.closest?.("input, textarea, [contenteditable]")) return;
      const ui = getUi();
      if ((e.code === "KeyE" || e.code === "Enter") && ui.near && !ui.open && !ui.list) {
        e.preventDefault();
        setUi({ open: ui.near, started: true });
        return;
      }
      if (MOVE_KEYS.has(e.code)) {
        // Steering during the load would close the intro card over a blank screen.
        if (!ui.ready && !ui.started) return;
        if (ui.open || ui.list) return;
        e.preventDefault();
        live.keys.add(e.code);
        if (!ui.started) setUi({ started: true });
      }
      if (e.key === "Shift") live.boost = true;
    };
    const up = (e) => {
      live.keys.delete(e.code);
      if (e.key === "Shift") live.boost = false;
    };
    const blur = () => {
      live.keys.clear();
      live.stick = null;
      live.boost = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, []);
}

// Camera distance the visitor can set with the wheel or a pinch.
const ZOOM_MIN = 0.6;
const ZOOM_MAX = 1.7;
const clampZoom = (z) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));

// Touch or left mouse button: press and drag anywhere on the world to steer,
// like a joystick centred where the press landed; a second finger turns it
// into a pinch zoom. A tap or click without a drag falls through to the
// scene's click handlers (walk there / open that building). The mouse wheel
// zooms too.
function useTouchStick(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let origin = null;
    let pinch = null;
    const touches = new Map();
    const spread = () => {
      const [a, b] = touches.values();
      return Math.hypot(a.x - b.x, a.y - b.y) || 1;
    };
    // Only what the stick set: a plain click must leave Shift's dash alone.
    const release = (e) => {
      if (!live.stick) return;
      live.stick = null;
      live.boost = e.shiftKey;
    };
    const down = (e) => {
      if (e.pointerType !== "touch" && !(e.pointerType === "mouse" && e.button === 0)) return;
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) {
        origin = null;
        release(e);
        pinch = { spread: spread(), zoom: live.zoom };
      } else if (touches.size === 1) {
        origin = { x: e.clientX, y: e.clientY, id: e.pointerId };
      }
    };
    const move = (e) => {
      // The button came up where no pointerup reached us (context menu, alt-tab).
      if (e.pointerType === "mouse" && !(e.buttons & 1)) return up(e);
      const touch = touches.get(e.pointerId);
      if (touch) {
        touch.x = e.clientX;
        touch.y = e.clientY;
      }
      if (pinch && touches.size >= 2) {
        live.zoom = clampZoom((pinch.zoom * pinch.spread) / spread());
        return;
      }
      if (!origin || e.pointerId !== origin.id) return;
      const dx = e.clientX - origin.x;
      const dy = e.clientY - origin.y;
      const len = Math.hypot(dx, dy);
      if (len < 14) {
        // Thumb drifted back to where it landed: stop, don't keep coasting
        // on the last direction it had.
        release(e);
        return;
      }
      // Past full boost the origin follows, so reversing never needs a long swipe back.
      if (len > 130) {
        origin.x += dx * (1 - 130 / len);
        origin.y += dy * (1 - 130 / len);
      }
      const ui = getUi();
      if (!ui.ready && !ui.started) return;
      const reach = Math.min(1, len / 70);
      live.stick = { x: (dx / len) * reach, z: (dy / len) * reach };
      live.target = null;
      // Hysteresis: past 110 px sets boost, back under 90 px clears it, so a
      // finger hovering the threshold does not chatter the dash on and off.
      if (len > 110) live.boost = true;
      else if (len < 90) live.boost = e.shiftKey;
      if (!ui.started) setUi({ started: true });
    };
    const up = (e) => {
      touches.delete(e.pointerId);
      if (touches.size < 2) pinch = null;
      if (origin && e.pointerId === origin.id) {
        origin = null;
        release(e);
      }
    };
    // A mouse drag that crosses the HUD must not highlight its text.
    const select = (e) => {
      if (origin) e.preventDefault();
    };
    const wheel = (e) => {
      e.preventDefault();
      const px = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      live.zoom = clampZoom(live.zoom * Math.exp(px * 0.0012));
    };
    el.addEventListener("pointerdown", down);
    // On window: a mouse is not captured, and it may move or release over the HUD.
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    document.addEventListener("selectstart", select);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      document.removeEventListener("selectstart", select);
      el.removeEventListener("wheel", wheel);
    };
  }, [ref]);
}

export default function SealGame({ spawn }) {
  const stage = useRef(null);
  const failed = useUi((s) => s.failed);
  useKeyboard();
  useTouchStick(stage);
  // The scene suspends on this typeface (Island's Text3D), so fetch it with the page.
  preload("/fonts/helvetiker_bold.typeface.json", { as: "fetch", crossOrigin: "anonymous" });

  useEffect(() => {
    // The server-rendered copy (app/page.jsx) is for crawlers and no-JS
    // visitors; with JS running, the HUD is the accessible route.
    document.getElementById("crawler-copy")?.setAttribute("inert", "");
    // ?spawn=<place id> starts the seal at that building's dock, and ?play
    // skips the intro card. Both exist for screenshots and for links that
    // point at one project. A /projects/<id> route passes `spawn` instead,
    // and also opens the panel: its visitor came to read that project.
    const params = new URLSearchParams(window.location.search);
    if (params.get("hud") === "off") document.documentElement.dataset.hud = "off";
    const place = PLACE_BY_ID[params.get("spawn") ?? spawn];
    if (params.get("hud") === "off") document.documentElement.dataset.hud = "off";
    if (place && place.section !== "letter") {
      const dock = dockPoint(place);
      Object.assign(live.seal, { x: dock.x, z: dock.z, vx: 0, vz: 0, heading: Math.PI });
    }
    const below = params.has("below") || place?.section === "below";
    if (below) setUi({ below: true });
    if (below && !place) Object.assign(live.seal, { x: ORIGIN.x + ARRIVE.x, z: ORIGIN.z + ARRIVE.z });
    const at = params.get("at")?.split(",").map(Number);
    if (at?.length === 2 && at.every(Number.isFinite)) Object.assign(live.seal, { x: at[0] + (below ? ORIGIN.x : 0), z: at[1], vx: 0, vz: 0, heading: Math.PI });
    if (params.has("play") || place || at || below) setUi({ started: true, direct: true });
    if (spawn && place && !params.has("spawn")) setUi({ open: place.id });
  }, [spawn]);

  return (
    <div className="game">
      <div className="game-stage" ref={stage}>
        {!failed && <Scene />}
      </div>
      <Hud />
    </div>
  );
}
