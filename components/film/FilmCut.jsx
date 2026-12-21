"use client";
// Plays a dock's cutscene as baked film (lib/film/films.js) over the live island. No WebGL of its own: nothing to compile, build or tear
// down. The first and last shots are the island seen by the follow camera, so the film dissolves in from it and back to it.
import { useEffect, useRef, useState } from "react";
import { Overlay } from "../../lib/anime/cutscenes/framework/overlay.js";
import { engineOwns } from "../../lib/anime/live.js";
import { CREDIT_STYLE, FILMS } from "../../lib/film/films.js";
import { PLACES } from "../../lib/world/places.js";
import { getUi, live, setUi, useUi } from "../../lib/world/store";
import { registerEngineProvider } from "../world/cutscene/prewarm.js";

const IN_S = 0.25;
const START_MS = 8000; // no picture by then: the dock falls back to its live move

const srcs = new Map(); // dock -> Promise<url>
let ext;
function source(dock) {
  ext ??= document.createElement("video").canPlayType('video/webm; codecs="av01.0.08M.10"') ? "webm" : "mp4";
  return `/film/${dock}.${ext}`;
}
// the whole file, fetched while the seal is still walking up, so playing and skipping never wait on the network
const prefetch = (dock) => srcs.get(dock) ?? srcs.set(dock, fetch(source(dock)).then((r) => { if (!r.ok) throw new Error(`film ${dock}: ${r.status}`); return r.blob(); }).then((b) => URL.createObjectURL(b)).catch(() => { srcs.delete(dock); return source(dock); })).get(dock);

registerEngineProvider({
  jobs: () => PLACES.filter((p) => FILMS[p.id] && engineOwns(p.id)),
  step(place) {
    if (!getUi().ready) return "idle";
    prefetch(place);
    return "done";
  },
});

export default function FilmCut() {
  const cut = useUi((s) => (s.cutscene && FILMS[s.cutscene] && !s.engineFail?.[s.cutscene] && engineOwns(s.cutscene) ? s.cutscene : null));
  const [dock, setDock] = useState(null); // outlives the arrival by the credit
  if (cut && cut !== dock) setDock(cut);
  return dock ? <Run key={dock} dock={dock} done={() => setDock((d) => (d === dock ? null : d))} /> : null;
}

function Run({ dock, done }) {
  const host = useRef(null), video = useRef(null);
  useEffect(() => {
    const film = FILMS[dock], v = video.current, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const end = film.credit.t[1], mine = () => live.arrival.id === dock;
    const overlay = new Overlay(host.current, { bubbles: film.bubbles, credit: { style: CREDIT_STYLE, ...film.credit } }, {});
    let raf = 0, last = 0, t = 0, over = false, dead = false, free = still;
    const release = () => { live.engineSkip = null; live.engineCover = false; live.film = null; if (mine()) live.arrival.len = 0; };
    const fail = (e) => {
      if (dead || t > 0) return;
      console.error(`[film ${dock}]`, e);
      release();
      if (mine()) live.arrival.len = null;
      setUi({ engineFail: { ...getUi().engineFail, [dock]: true } });
      done();
    };
    const guard = setTimeout(() => fail(new Error(`no picture after ${START_MS} ms`)), START_MS);
    // a skip leaves the video's clock, so that a stalled picture cannot hold the visitor
    const jump = () => { free = true; t = Math.max(t, film.home); if (!still) v.currentTime = t; };
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      t = free || v.ended || over ? t + dt : Math.max(t, v.currentTime);
      if (!over && !mine()) { over = true; release(); v.pause(); t = Math.max(t, film.credit.t[0] + 0.3); } // the visitor walked on
      const a = over ? 0 : Math.min(1, t / IN_S, Math.max(0, (film.dur - t) / (film.dur - film.home)));
      v.style.opacity = a;
      live.engineCover = a >= 1;
      if (!over) live.film = { id: dock, t };
      overlay.update(still ? Math.max(t, film.credit.t[0]) : t);
      if (!over && t >= film.dur - 0.02) { over = true; release(); }
      if (t >= end) done();
    };
    if (mine()) live.arrival.len = Infinity;
    live.engineSkip = jump;
    prefetch(dock).then((url) => {
      if (dead) return;
      v.onerror = () => (t > 0 ? jump() : fail(v.error));
      v.onloadeddata = () => {
        clearTimeout(guard);
        last = performance.now();
        if (still) { v.currentTime = film.still; raf = requestAnimationFrame(tick); } else v.play().then(() => { raf = requestAnimationFrame(tick); }, fail);
      };
      v.src = url;
    });
    return () => { dead = true; clearTimeout(guard); cancelAnimationFrame(raf); overlay.dispose(); release(); v.removeAttribute("src"); v.load(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dock]);
  return (
    <div ref={host} style={{ position: "fixed", inset: 0, zIndex: 1, overflow: "hidden", pointerEvents: "none" }}>
      <video ref={video} muted playsInline preload="auto" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", opacity: 0 }} />
    </div>
  );
}
