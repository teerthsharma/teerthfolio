"use client";

// The bridges of lib/world/bridges.js, drawn: rails, stringers, stone feet and the shade on the water in one still mesh, the
// planks instanced (they dip under the pup), and the troll's eyes and head under the Moat Road Bridge.

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { BoxGeometry, CircleGeometry, Color, IcosahedronGeometry, MeshBasicMaterial, Object3D, SphereGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { SPANS, TROLL, TROLL_BRIDGE, profile, railEnd, slopeAt, stepTroll, troll, xAt, zAt } from "../../../lib/world/bridges";
import { packVisible } from "../../../lib/world/cull";
import { litTint } from "../../../lib/world/litTint";
import { live } from "../../../lib/world/store";
import { WATER_Y } from "../../../lib/world/terrain";
import { mulberry32 } from "../life/spawn";
import { C, mat } from "../palette";
import { buildBody } from "../Penguins";

const PLANK = 0.46, THICK = 0.14, DIP = 0.08, RAIL_H = 0.55;
const STONE = "#a59cb8", SHADE = "#11708f";
const spot = new Vector3();
const dummy = new Object3D();
dummy.rotation.order = "YXZ";

const tint = (g, hex) => {
  const c = new Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(a, i * 3);
  g.setAttribute("color", new g.attributes.position.constructor(a, 3));
  return g;
};
const yawOf = (b) => Math.atan2(b.fx, b.fz); // local x across the water, local z along the flow

function build() {
  const still = [], planks = [];
  for (const b of SPANS) {
    const yaw = yawOf(b);
    const put = (g, hex, a, y, s, pitch = 0) => {
      const out = g.index ? g.toNonIndexed() : g;
      out.deleteAttribute("uv");
      out.rotateZ(pitch).rotateY(yaw).translate(xAt(b, a, s), y, zAt(b, a, s));
      still.push(tint(out, hex));
    };
    const curve = (up, high, wide, hex, s, reach) => { // a timber along the arch, `up` above it
      const n = 14;
      for (let i = 0; i < n; i++) {
        const a0 = -reach + (2 * reach * i) / n, a1 = a0 + (2 * reach) / n, y0 = profile(b.span, a0), y1 = profile(b.span, a1);
        put(new BoxGeometry(Math.hypot(a1 - a0, y1 - y0) + 0.03, high, wide), hex, (a0 + a1) / 2, (y0 + y1) / 2 + up, s, Math.atan2(y1 - y0, a1 - a0));
      }
    };
    for (const side of [-1, 1]) {
      const s = side * (b.width / 2 + 0.02);
      const rail = railEnd(b.span);
      curve(-0.2, 0.26, 0.2, C.woodDark, s, b.span / 2);
      curve(RAIL_H, 0.12, 0.15, C.charcoal, s, rail);
      const posts = Math.max(3, Math.round(rail / 0.75));
      for (let i = 0; i <= posts; i++) {
        const a = rail * ((2 * i) / posts - 1), end = i === 0 || i === posts, h = RAIL_H + (end ? 0.22 : 0);
        put(new BoxGeometry(end ? 0.2 : 0.11, h, end ? 0.2 : 0.11), C.charcoal, a, profile(b.span, a) + h / 2 - 0.05, s);
      }
      for (const end of [-1, 1]) put(new IcosahedronGeometry(0.46, 0).scale(1.05, 0.85, 0.8), STONE, end * (b.span / 2 - 0.25), -0.14, side * (b.width / 2 + 0.16));
    }
    put(new CircleGeometry(1, 24).rotateX(-Math.PI / 2).scale(b.half * 0.9, 1, b.width / 2 + 0.35), SHADE, 0, WATER_Y + 0.012, 0);
    const n = Math.round(b.span / PLANK), step = b.span / n;
    for (let i = 0; i < n; i++) {
      const a = -b.span / 2 + (i + 0.5) * step, slope = slopeAt(b.span, a);
      planks.push({ b, a, yaw, x: xAt(b, a, 0), z: zAt(b, a, 0), y: profile(b.span, a) - THICK / 2 + 0.02, pitch: Math.atan(slope), long: step * Math.hypot(1, slope) - 0.045, wide: b.width + 0.14, dip: 0, v: 0, odd: (i * 7) % 3 });
    }
  }
  const eyes = mergeGeometries([-0.13, 0.13].map((x) => new SphereGeometry(0.085, 10, 8).translate(x, 0, 0)), false);
  return { still: mergeGeometries(still, false), planks, eyes, box: new BoxGeometry(1, THICK, 1) };
}

function place(mesh, p, i) {
  dummy.position.set(p.x, p.y - p.dip, p.z);
  dummy.rotation.set(0, p.yaw, p.pitch);
  dummy.scale.set(p.long, 1, p.wide);
  dummy.updateMatrix();
  mesh.setMatrixAt(i, dummy.matrix);
}

const WOODS = ["#c08a5e", "#b87f54", "#c99568"].map((h) => new Color(h));

export default function Bridges() {
  const kit = useMemo(build, []);
  const body = useMemo(buildBody, []);
  const wood = useMemo(() => litTint(mat("#ffffff", { flat: false }).clone(), { cut: false }), []); // the arch stays whole over a swimming pup
  const painted = useMemo(() => litTint(mat("#ffffff", { vertexColors: true }).clone(), { cut: false }), []);
  const eye = useMemo(() => new MeshBasicMaterial({ color: "#ffe14a", toneMapped: false }), []);
  const calm = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const rand = useMemo(() => mulberry32(20261231), []);
  const planks = useRef(), eyes = useRef(), head = useRef(), moving = useRef(false);

  useEffect(() => {
    kit.planks.forEach((p, i) => {
      place(planks.current, p, i);
      planks.current.setColorAt(i, WOODS[p.odd]);
    });
    planks.current.instanceMatrix.needsUpdate = true;
    packVisible(planks.current);
  }, [kit]);

  useFrame(({ clock, camera }, delta) => {
    const seal = live.seal, dt = Math.min(delta, 1 / 30);
    if (!calm && (seal.deck || moving.current)) {
      let busy = false;
      for (let i = 0; i < kit.planks.length; i++) {
        const p = kit.planks[i];
        const gap = seal.deck === p.b.name && !(seal.jump > 0.05) ? p.a - seal.deckA : 9;
        const want = DIP * Math.exp(-((gap / 0.45) ** 2));
        if (want < 1e-3 && Math.abs(p.dip) < 1e-3 && Math.abs(p.v) < 1e-2) {
          if (!p.dip) continue;
          p.dip = p.v = 0;
        } else {
          p.v += (260 * (want - p.dip) - 11 * p.v) * dt; // a sprung board: it overshoots once on the way back
          p.dip += p.v * dt;
          busy = true;
        }
        place(planks.current, p, i);
        planks.current.instanceMatrix.needsUpdate = true;
      }
      moving.current = busy;
    }

    const b = TROLL_BRIDGE;
    spot.set(b.x, 1, b.z).project(camera);
    const u = stepTroll(troll, clock.elapsedTime, seal, rand, !live.film && !live.arrival.id && Math.abs(spot.x) < 0.7 && spot.y < 0.4 && spot.y > -0.7 && spot.z < 1); // never behind a dock's film
    const watching = u >= 0 && u < TROLL.eyes, up = u >= TROLL.eyes && u < TROLL.gone;
    eyes.current.visible = watching || up;
    if (watching) { // in the shade under the south side, where the lens can see in; two blinks
      eyes.current.position.set(xAt(b, -0.35, -b.width / 2 + 0.1), WATER_Y + 0.55, zAt(b, -0.35, -b.width / 2 + 0.1));
      eyes.current.rotation.y = Math.atan2(seal.x - eyes.current.position.x, seal.z - eyes.current.position.z) * 0.5;
      eyes.current.scale.set(1, (u > 0.35 && u < 0.45) || (u > 0.7 && u < 0.8) ? 0.12 : 1, 1);
    }
    head.current.visible = up;
    if (up) { // its head over the far rail, the rest of it hidden behind the deck
      const a = -0.9, s = b.width / 2 + 0.35, out = calm ? 1 : Math.min(1, (u - TROLL.eyes) / TROLL.rise, (TROLL.gone - u) / (TROLL.gone - TROLL.down));
      const x = xAt(b, a, s), z = zAt(b, a, s), y = profile(b.span, a) + 0.1 - 2 * (1 - out);
      head.current.position.set(x, y, z);
      head.current.rotation.set(0.16, Math.atan2(seal.x - x, seal.z - z) * 0.35, Math.sin(clock.elapsedTime * 3) * (calm ? 0 : 0.07));
      const yaw = head.current.rotation.y; // the same yellow eyes on its face
      eyes.current.position.set(x + Math.sin(yaw) * 0.52, y + 1.29, z + Math.cos(yaw) * 0.52);
      eyes.current.rotation.y = yaw;
      eyes.current.scale.setScalar(0.85);
      troll.head[0] = x;
      troll.head[1] = profile(b.span, a) + 1.9;
      troll.head[2] = z;
    }
  });

  return (
    <>
      <mesh geometry={kit.still} material={painted} />
      <instancedMesh ref={planks} args={[kit.box, wood, kit.planks.length]} frustumCulled={false} />
      <mesh ref={eyes} geometry={kit.eyes} material={eye} visible={false} />
      <mesh ref={head} geometry={body} material={painted} scale={1.6} visible={false} />
    </>
  );
}
