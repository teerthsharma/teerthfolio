"use client";

// THE CUTSCENE HOST: mounts the arriving place's move (moves/<id>.jsx) for
// as long as its first arrival plays (Controller.jsx), and zeroes the pup's
// pose hooks every frame so a move only writes the ones it wants. Nothing
// here is per place: a dock's scene lives in its own card and move.

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useReducer } from "react";
import { CARDS } from "../../../lib/world/cutscene/cards";
import { POSES, cutFor, cutsceneMode } from "../../../lib/world/cutscene/timeline";
import { getUi, live, useUi } from "../../../lib/world/store";
import { engineActive } from "../../../lib/anime/live.js";
import FrameGuard from "./FrameGuard";
import Guest from "./Guest";
import { getMove, hasMove, loadMove } from "./moves";
import PupUpright from "./PupUpright";
import { ReturnWipe } from "./kit";
import { accentFor } from "../../../lib/world/cutscene/look";

export default function Cutscene() {
  const gl = useThree((s) => s.gl);
  const clock = useThree((s) => s.clock);
  const scene = useThree((s) => s.scene);
  // For capture probes: draw calls and triangles (gl.info) during the scene,
  // the cards (a probe may swap a card's move.pose to read each hook) and
  // the live state (where the seal is).
  useEffect(() => {
    window.__world = { ...(window.__world || {}), gl, clock, scene, cards: CARDS, live };
  }, [gl, clock, scene]);
  const id = useUi((s) => s.cutscene);
  const mode = cutsceneMode(id);
  const cut = mode ? cutFor(id) : null;
  useFrame(() => {
    for (const k of POSES) live.pose[k] = 0;
    live.stageOn = Boolean(live.arrival.id) && cutsceneMode(live.arrival.id) === "full" && !engineActive(live.arrival.id, getUi().engineFail);
  }, -1.3);
  const engine = useUi((s) => engineActive(s.cutscene, s.engineFail));
  const want = cut && !engine ? id : null;
  const Move = want ? getMove(want) : null;
  const [, again] = useReducer((n) => n + 1, 0);
  useEffect(() => {
    if (!want) return;
    if (getMove(want)) { again(); return; } // loaded between this render and the effect: re-render so Move is set
    if (!hasMove(want)) { if (live.arrival.id === want) live.arrival.len = 0; return; } // a film-only dock whose film failed
    loadMove(want).then(again, (e) => {
      console.error(`[cutscene ${want}] move failed to load`, e);
      if (live.arrival.id === want) live.arrival.len = 0; // as EngineCut's onEnd: the arrival ends, the seal is not held in a bare-pup arrival
    });
  }, [want]);
  return (
    <>
      <group name="cutscene"><PupUpright id={engine ? null : id} />{Move && cut.tl.credit != null ? <ReturnWipe key={`wipe ${id}`} tl={cut.tl} mode={mode} color={accentFor(cut.card, cut.place)} /> : null}{Move ? <Move key={id} {...cut} mode={mode} /> : null}</group>
      <FrameGuard />
      {Move ? <Guest key={id} {...cut} mode={mode} /> : null}
    </>
  );
}
