// THE DOMAIN: the evil seal's hell under the island, reached through the red cloud in the Akatsuki hideout. It is a flat torus of PERIOD
// metres: leave by one edge and you are back at the other. Nothing ever jumps, because the seal walks the plane that covers the
// torus and every place is moved, by whole periods, to its image nearest the seal (follow). Words: data/underside.json.

import underside from "../../data/underside.json" with { type: "json" };

export const PERIOD = 232; // as wide as the island: 2 x ISLAND_RADIUS (places.js; scripts/check-story.mjs)
export const ORIGIN = { x: 4000, z: 0 }; // out of reach of any walk on the island
export const ARRIVE = { x: 0, z: 17 }; // where the seal comes up, from the origin
export const HOLD = 4 * PERIOD; // past this the seal and the camera are set back together by whole periods (Controller.jsx, CameraRig.jsx)

export const isBelow = (x) => x > ORIGIN.x / 2;
export const sameSide = (a, b) => isBelow(a.x) === isBelow(b.x);
export const wrap = (d) => d - PERIOD * Math.round(d / PERIOD); // the shortest way round

export const BELOW_PLACES = underside.places.map((p) => {
  const x = ORIGIN.x + p.at[0], z = ORIGIN.z + p.at[1];
  return {
    id: p.id, section: "below", tier: "landmark", name: p.name, kind: p.tagline, tagline: p.tagline, hook: p.tagline, body: p.claim,
    color: p.color, radiation: null, x, z, home: { x, z }, radius: p.radius, specs: p.specs, tags: p.tags, links: p.links,
    proof: p.specs.map((s) => (s.text ? { value: s.text, label: "" } : s)),
    district: { id: p.id, name: p.name, x, z, radius: p.radius + 6, radiation: null, color: p.color, hot: [] },
    look: { x, y: 2.4, z: z - 1.5, zoom: 1 },
  };
});
export const BELOW_BY_ID = Object.fromEntries(BELOW_PLACES.map((p) => [p.id, p]));

export const WAY_BACK = BELOW_BY_ID["u-weddell"]; // "Weddell finds the way back."

// The world stepSeal walks in down there: no rim, no river, no loop; the places are the only walls.
export const BELOW_WORLD = { flat: true, colliders: BELOW_PLACES.filter((p) => p !== WAY_BACK), radius: Infinity, props: null, places: null, time: 0 };

// Every place to its image nearest (x, z). Mutates in place: labels, docks, the camera and the physics all read the same objects.
export function follow(x, z) {
  for (const p of BELOW_PLACES) {
    const nx = x + wrap(p.home.x - x), nz = z + wrap(p.home.z - z);
    if (nx === p.x && nz === p.z) continue;
    p.look.x += nx - p.x;
    p.look.z += nz - p.z;
    p.x = p.district.x = nx;
    p.z = p.district.z = nz;
  }
}

// How far to set a seal that has walked a long way back, in whole periods; 0 while it is near the origin.
export const setBack = (d) => (Math.abs(d) > HOLD ? -PERIOD * Math.round(d / PERIOD) : 0);

export function belowDistrict(x, z) {
  for (const p of BELOW_PLACES) if (Math.hypot(x - p.x, z - p.z) < p.district.radius) return p.district;
  return null;
}
