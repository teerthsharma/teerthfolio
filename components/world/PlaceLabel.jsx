"use client";

// The name tag floating over a building. HTML, not 3D text, so it stays crisp
// and readable at any distance and on any screen.
//
// 23 of these on screen at once is clutter, so only the place the seal is
// standing at (ui.near) gets its full card, only places within CLOSE_RANGE
// expand to a small pill, and everything further off fades to a dot — read
// each frame from live.seal (no React state, so 23 labels moving every
// frame costs a dataset write, not 23 re-renders).

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Vector3 } from "three";
import { live, useUi } from "../../lib/world/store";

const CLOSE_RANGE = 24; // m: inside this, a label earns its logo and name
const TOP = 96; // px: a close building is taller than the view, so its name stays below the top bar instead of leaving the screen
const at = new Vector3();
function onScreen(el, camera, size) {
  at.setFromMatrixPosition(el.matrixWorld).project(camera);
  const x = (at.x * 0.5 + 0.5) * size.width;
  const y = (0.5 - at.y * 0.5) * size.height;
  const close = Math.hypot(el.matrixWorld.elements[12] - live.seal.x, el.matrixWorld.elements[14] - live.seal.z) < CLOSE_RANGE;
  return [x, close && at.z < 1 ? Math.max(TOP, y) : y];
}

export default function PlaceLabel({ place, y = 6.5 }) {
  const near = useUi((s) => s.near === place.id);
  // A sheet already shows this place's repo #PR and headline (or tagline):
  // the in-world label just fades out rather than repeat it, clipped or
  // stuck under the nav bar behind the panel.
  const hide = useUi((s) => s.open != null || s.list || s.beat > 0 || s.cutscene != null); // and while a cutscene stage is up (labels and dots drew over the planet)
  const away = useUi((s) => s.below) !== (place.section === "below");
  const ref = useRef(null);

  useFrame(() => {
    const dx = place.x - live.seal.x;
    const dz = place.z - live.seal.z;
    const close = dx * dx + dz * dz < CLOSE_RANGE * CLOSE_RANGE;
    const el = ref.current;
    if (el && el.dataset.close !== String(close)) el.dataset.close = close;
  });

  return (
    <Html position={[0, y, 0]} center calculatePosition={onScreen} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
      <div
        ref={ref}
        data-close="true"
        data-hidden={hide || away}
        className={`place-label${near ? " is-near" : ""}`}
        style={{ "--accent": place.color }}
      >
        {place.section === "upstream" && place.logo && (
          <img className="place-label-logo" src={place.logo} alt="" width="14" height="14" />
        )}
        <span className="place-label-name">{place.label ?? place.name}</span>
      </div>
    </Html>
  );
}
