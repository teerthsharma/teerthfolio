"use client";
// Plays a dock's cutscene as baked film (lib/film/films.js) over the live island. No WebGL of its own: nothing to compile, build or tear
// down. The first and last shots are the island seen by the follow camera, so the film dissolves in from it and back to it.
import { useEffect, useRef, useState } from "react";
import { Overlay } from "../../lib/anime/cutscenes/framework/overlay.js";
import { engineOwns } from "../../lib/anime/live.js";
import { CREDIT_STYLE, FILMS } from "../../lib/film/films.js";
import { BELOW_PLACES, WAY_BACK, sameSide } from "../../lib/world/below.js";
import { HIDEOUT } from "../../lib/world/hideout.js";
import { AWAKENING, CLEAN } from "../../lib/world/loop.js";
import { LETTER, PLACES, PLACE_BY_ID, SPAWN_PLAY } from "../../lib/world/places.js";
import { getUi, live, setUi, useUi } from "../../lib/world/store";
import { story } from "../../lib/world/story.js";
import { registerEngineProvider } from "../world/cutscene/prewarm.js";
import { arrivalClock } from "../world/replay.js";

const IN_S = 0.25;
const START_MS = 8000; // no picture by then: the dock falls back to its live move

const srcs = new Map(); // dock -> Promise<url>
let ext;
function source(dock) {
  ext ??= document.createElement("video").canPlayType('video/webm; codecs="av01.0.08M.10"') ? "webm" : "mp4";
  return `/film/${dock}.${ext}`;
}
// the whole file, fetched while the seal is still walking up, so playing and skipping never wait on the network.
// An arrival with nothing fetched (Save-Data, a jump straight to the dock, a failed fetch, not asked again) streams it instead.
const prefetch = (dock) => srcs.get(dock) ?? srcs.set(dock, fetch(source(dock)).then((r) => { if (!r.ok) throw new Error(`film ${dock}: ${r.status}`); return r.blob(); }).then((b) => URL.createObjectURL(b)).catch(() => source(dock))).get(dock);

// the statue's play fires only on a walk home (Controller.jsx), so its film waits for a seal that has left and is heading back
let away = false;
function homeward() {
  const { x, z, vx, vz } = live.seal, home = PLACE_BY_ID[SPAWN_PLAY];
  away ||= Math.hypot(x - home.x, z - home.z) > 16;
  return away && vx * (home.x - x) + vz * (home.z - z) > 0;
}

const fetchNear = (id) => { if (!navigator.connection?.saveData) prefetch(id); };

// the films no place plays are fetched when their moment is close
function comingUp() {
  const near = (p) => Math.hypot(live.seal.x - p.x, live.seal.z - p.z) < 14;
  if (!story.below && near(HIDEOUT.hall)) fetchNear("crossing");
  if (!story.up && near(WAY_BACK)) fetchNear("crossing-up");
  if (live.seal.loopStreak >= CLEAN.need - 1) fetchNear("loop-awakening");
}

registerEngineProvider({
  jobs() {
    comingUp();
    const back = homeward();
    // the pup's own side of the ice only: the island never fetches what plays under it
    return [...PLACES, ...BELOW_PLACES, LETTER, PLACE_BY_ID[SPAWN_PLAY]].filter((p) => FILMS[p.id] && sameSide(p, live.seal) && (p.id !== SPAWN_PLAY || back));
  },
  step: fetchNear,
});

export default function FilmCut() {
  const cut = useUi((s) => (s.cutscene && FILMS[s.cutscene] && !s.engineFail?.[s.cutscene] && engineOwns(s.cutscene) ? s.cutscene : null));
  const [run, setRun] = useState(null); // outlives the arrival by the credit; a replay under that credit is a new run
  if (cut && (cut !== run?.dock || live.arrival.start !== run.start)) setRun({ dock: cut, start: live.arrival.start });
  return run ? <Run key={`${run.dock} ${run.start}`} dock={run.dock} done={() => setRun((r) => (r === run ? null : r))} /> : null;
}

function Run({ dock, done }) {
  const host = useRef(null), video = useRef(null);
  useEffect(() => {
    const film = FILMS[dock], v = video.current, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const end = film.credit.t[1], mine = () => live.arrival.id === dock;
    const overlay = new Overlay(host.current, { bubbles: film.bubbles, credit: { ...film.credit, style: { ...CREDIT_STYLE, ...film.credit.style } } }, {});
    let raf = 0, last = 0, t = 0, over = false, dead = false, free = still;
    live.filmUp = true;
    const release = () => { live.engineSkip = null; live.engineCover = false; live.film = null; if (mine()) live.arrival.len = 0; };
    const fail = (e) => {
      if (dead || t > 0) return;
      console.error(`[film ${dock}]`, e);
      release();
      dead = true; // the cleanup must not end the arrival: the live move plays it, from its start
      // the awakening's live scene keeps its own length
      if (mine()) Object.assign(live.arrival, { len: dock === AWAKENING.id ? AWAKENING.duration : null, start: arrivalClock.t });
      setUi({ engineFail: { ...getUi().engineFail, [dock]: true } });
      done();
    };
    const guard = setTimeout(() => fail(new Error(`no picture after ${START_MS} ms`)), START_MS);
    let held = false; // one frame at `home` in full, so that whoever waits on the film's clock sees it before the picture thins
    // a skip leaves the video's clock, so that a stalled picture cannot hold the visitor; before the first picture it ends the arrival
    const jump = () => {
      if (!raf) { if (mine()) live.arrival.len = 0; return; }
      free = held = true;
      t = Math.max(t, film.home);
      if (!still) v.currentTime = t;
      if (live.film) live.film = { id: dock, t };
    };
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      t = held ? t : free || v.ended || over ? t + dt : Math.max(t, v.currentTime);
      held = false;
      if (!over && !mine()) { over = true; release(); v.pause(); t = Math.max(t, film.credit.t[0] + 0.3); } // the visitor walked on
      const a = over ? 0 : Math.min(1, t / IN_S, Math.max(0, (film.dur - t) / (film.dur - film.home)));
      v.style.opacity = a;
      live.engineCover = a >= 1 && !(still && v.seeking); // a still covers once its own frame is up
      if (!over && !still) live.film = { id: dock, t }; // the still starts late: its cues would all fire at once
      overlay.update(still ? Math.max(t, film.credit.t[0]) : t);
      if (!over && t >= film.dur - 0.02) { over = true; release(); }
      if (t >= end) done();
    };
    const play = () => v.play().then(() => { if (dead) return; clearTimeout(guard); cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(tick); }, (e) => { if (!dead && !document.hidden) (t > 0 ? jump : fail)(e); });
    const shown = () => { if (!document.hidden && !dead && !over && !free && v.src && v.paused && !v.ended) play(); }; // a hidden tab pauses the video, or refuses its start
    document.addEventListener("visibilitychange", shown);
    if (mine()) live.arrival.len = Infinity;
    live.engineSkip = jump;
    // half fetched at the arrival: give it 0.4 s, then stream
    Promise.race([srcs.get(dock) ?? source(dock), new Promise((r) => setTimeout(r, 400, source(dock)))]).then((url) => {
      if (dead) return;
      v.onerror = () => (t > 0 ? jump() : fail(v.error));
      v.src = url;
      if (!still) return void play();
      v.onloadeddata = () => {
        clearTimeout(guard);
        last = performance.now();
        t = Math.max(0, film.home - 4); // one still and its credit, not the film's whole length
        v.currentTime = film.still; raf = requestAnimationFrame(tick);
      };
    });
    return () => { live.filmUp = false; clearTimeout(guard); cancelAnimationFrame(raf); overlay.dispose(); document.removeEventListener("visibilitychange", shown); if (!dead) release(); dead = true; v.removeAttribute("src"); v.load(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dock]);
  return (
    <div ref={host} className="film">
      <video ref={video} muted playsInline preload="auto" style={{ opacity: 0 }} />
    </div>
  );
}
