// Every place on the island, and where it stands.
//
// The words are NOT written here. They come verbatim from
// teerthsharma.github.io through data/showcase.json (see
// scripts/extract-showcase.mjs): the landed upstream contributions and the
// projects in the lab. This file only adds what the landing site
// has no need for: a colour, a position, a footprint, and the district (the
// area a place belongs to, and for a lab project the radioactive area round
// its building).
//
// The island's geology is in lib/world/river.js; the landforms' bulk in
// lib/world/land.js. North is -z, up the screen: the camera never rotates.

import { BELOW_BY_ID, belowDistrict, isBelow } from "./below.js";
import { S } from "./scale.js";
import { SITES } from "./coast.js";
import showcase from "../../data/showcase.json" with { type: "json" };

export const PROFILE = {
  name: "Teerth Sharma",
  title: "Seal's Topology Land",
  line: showcase.intro.lead,
  email: "teerths57@gmail.com",
  github: "https://github.com/teerthsharma",
  site: "https://teerthsharma.github.io/",
  resume: "https://github.com/teerthsharma/teerthsharma/raw/main/Teerth_Sharma_Resume.pdf",
};

export const ISLAND_RADIUS = 116; // was 84: the open snow south, east and west (lib/world/scale.js)
// The hand-sculpted north (Triton, MujoRush, the dam, the moat) keeps its original 84 m rim; the extra ring is open snow south, east and west.
export const NORTH_RIM = 84;
export const SPAWN = { x: 0, z: 9, heading: Math.PI };

// Org colours for the upstream landforms: the org's own brand hue, used as
// the one accent on its landform.
const ORG_COLOR = {
  "google-deepmind": "#4285f4",
  NVIDIA: "#76b900",
  "triton-lang": "#10a37f",
  tensorflow: "#ff8f00",
  "dsx-ai-factory": "#0ea5a4",
  google: "#ea4335",
  facebook: "#0866ff",
  openxla: "#f26b3a",
  open2c: "#2bb673",
  meta: "#0866ff",
};

// Areas of the island. Arriving in one puts its name on screen (the HUD's
// banner). Every area but the igloo is radioactive (the igloo is home, the
// neutral zone: `radiation` null, no motes, no mutation, no flood); `radiation` is its colour (the glow in
// its snow, its motes, and the look the seal mutates into inside it), and
// `hot` lists its hot spots [x, z] (world metres), where the glow, the
// shimmer and the Geiger crackle peak. { id, name, x, z, radius } is the
// area's circle; the circles never overlap, so the seal is in one area at a
// time. `color` is the org's accent, for the minimap. Names are districts
// and set pieces, never a project's name: a lab area is named by its
// project's own name from showcase.json. Neighbouring areas never share a
// hue, and every radiation colour reads on warm-white snow (npm run check).
const UPSTREAM_DISTRICTS = {
  home: { name: "The Igloo", x: 0, z: -8, radius: 9, color: "#7fc8f8", radiation: null, hot: [] }, // the neutral zone (the owner: "the igloo is a neutral zone, no effect")
  triton: {
    name: "Triton",
    x: 6,
    z: -68,
    radius: 13,
    color: ORG_COLOR["triton-lang"],
    radiation: "#1ec8f0", // Cherenkov blue in the glacier ice
    hot: [[-4, -73], [14, -75]], // the ice cave the river leaves by; the icefall above the viewpoint
  },
  // Each carved seal face wears its merged PR number on its neck: #3396,
  // #1541, #3450 (see lib/world/land.js).
  mujorush: {
    name: "Mount MujoRush",
    x: -35,
    z: -50,
    radius: 16,
    color: ORG_COLOR["google-deepmind"],
    radiation: "#4a5bff", // electric blue: the purple went to Aether-Lang, its neighbour
    hot: [[-46, -57], [-35, -57], [-24, -57]], // the three carved faces
  },
  highway: { name: "The Highway", x: -28, z: -24.4, radius: 7, color: ORG_COLOR.google, radiation: "#ff4d6a", hot: [[-28, -24.4]] }, // the roundabout on the road to MujoRush (lib/world/land.js HIGHWAY)
  xnnpack: { name: "XNNPACK Peak", x: 61, z: -50, radius: 10, color: ORG_COLOR.google, radiation: "#ffa51f", hot: [[63, -55]] }, // the cave at its foot
  dam: { name: "TensorFlow Dam", x: 5, z: -25, radius: 8, color: ORG_COLOR.tensorflow, radiation: "#ff8a1a", hot: [[0, -31]] }, // the ice front
  geyser: { name: "The XLA Geyser", x: -12, z: -25, radius: 8.5, color: ORG_COLOR.openxla, radiation: "#10d9a0", hot: [[-12, -24]] }, // the vent
  moat: {
    name: "The NVIDIA Moat",
    x: 46,
    z: -22,
    radius: 17,
    color: ORG_COLOR.NVIDIA,
    radiation: "#84cc16", // uranium-glass green
    hot: [[46, -30], [40, -19.6], [52, -19.6]], // the keep's top; the two ice islands
  },
  pyrefly: { name: "Pyrefly Floes", x: 74, z: -24, radius: 7, color: ORG_COLOR.facebook, radiation: "#2f7dff", hot: [[74, -33]] }, // the pinned end of the chain
  fountain: { name: "The Fountain of Immortality", x: S(31.5, 61)[0], z: S(31.5, 61)[1], radius: 12, color: ORG_COLOR.open2c, radiation: "#2bdc8a", hot: [S(31.5, 58)] }, // open2c/polychrom #79: the gold fountain on its own peak, the island's far south-east
  // boykopovar/AnyPS5 #12609: the meadow on the east shore and its one fish monument (components/world/land/Covenant.jsx)
  covenant: { name: "The Covenant of Community", x: 102, z: 22, radius: 11, color: "#4f7cff", radiation: "#00b4d8", hot: [[102, 22]] },
  // tensorflow/tensorflow #128930: the oil rig offshore to the north-east, read from the pipeline's landfall (components/world/land/OilRig.jsx)
  rig: { name: "The TensorFlow Rig", x: 99.5, z: -50, radius: 8, color: ORG_COLOR.tensorflow, radiation: "#ff3b4e", hot: [[99.5, -50]] },
  // zstd's press at the west end of the palm coast (components/world/land/Press.jsx), and Warp's colouring on the open west's salt flat (lib/world/saltflat.js SITE)
  zstd: { name: "The Zstandard Press", x: -76, z: 68, radius: 11, color: ORG_COLOR.meta, radiation: "#a06bff", hot: [[-76, 60]] },
  warp: { name: "The Warp Flats", x: -74, z: 7, radius: 11.5, color: ORG_COLOR.NVIDIA, radiation: "#a06bff", hot: [[-74, 0], [-80, 8], [-68, 8]] },
};
for (const [id, d] of Object.entries(UPSTREAM_DISTRICTS)) d.id = id;

// One radiation colour per district: every place of a zone glows in it, and the ground washes toward `ground` (shadow side `shadow`) round each member.
export const ZONES = [
  { id: "ice-crown", name: "The Ice Crown", radiation: "#1ec8f0", ground: "#b2ecff", shadow: "#7fd0eb", strength: 0.9 },
  { id: "kernel-valley", name: "Kernel Valley", radiation: "#e94bff", ground: "#f6b2ff", shadow: "#dd7feb", strength: 0.9 },
  { id: "simulation-range", name: "Simulation Range", radiation: "#6f7dff", ground: "#b2baff", shadow: "#7f89eb", strength: 0.9 },
  { id: "order-coast", name: "The Total-Order Coast", radiation: "#10d8ae", ground: "#b2ffef", shadow: "#7febd4", strength: 0.9 },
  { id: "agents-moat", name: "The Agents' Moat", radiation: "#8fd91f", ground: "#e1ffb2", shadow: "#c0eb7f", strength: 0.9 },
  { id: "pixel-meadow", name: "Pixel Meadow", radiation: "#ffb627", ground: "#ffe5b2", shadow: "#ebc67f", strength: 0.9 },
  { id: "knot-coast", name: "The Knot Coast", radiation: "#ff6b7a", ground: "#ffb2ba", shadow: "#eb7f8a", strength: 0.9 },
  { id: "shape-garden", name: "The Shape Garden", radiation: "#ff5cc0", ground: "#ffb2e1", shadow: "#eb7fc1", strength: 0.9 },
  { id: "open-west", name: "The Open West", radiation: "#a06bff", ground: "#e6d2ff", shadow: "#b99be8", strength: 0.9 },
  { id: "palm-coast", name: "The Palm Coast", radiation: "#ff9a2e", ground: "#ffe0b8", shadow: "#ebbd85", strength: 0.9 },
];
// Ground washes for features that belong to a zone but no district: [zone, x, z, radius].
export const ZONE_ANCHORS = [["shape-garden", -60, 35, 14], ["knot-coast", 84, 58, 10], ["open-west", -74, 6, 11]];
export const ZONE_BY_ID = Object.fromEntries(ZONES.map((z) => [z.id, z]));
const ZONE_OF = { triton: "ice-crown", dam: "kernel-valley", geyser: "kernel-valley", highway: "kernel-valley", "p-aether-lang": "kernel-valley", "p-resolvent": "kernel-valley", mujorush: "simulation-range", "p-faraday": "simulation-range", xnnpack: "order-coast", rig: "order-coast", "p-separatrix": "order-coast", moat: "agents-moat", pyrefly: "agents-moat", "p-caustic": "agents-moat", covenant: "pixel-meadow", "p-planimeter": "pixel-meadow", fountain: "knot-coast", "p-epsilon-hollow": "knot-coast", "p-nerve": "knot-coast", "p-tangle": "knot-coast", "p-monodromy": "shape-garden", "p-topological-ml-toolkit": "shape-garden", zstd: "palm-coast", warp: "open-west", "p-asmodeus": "palm-coast", "p-sigmoid": "palm-coast", "p-uriel": "palm-coast" };
for (const d of Object.values(UPSTREAM_DISTRICTS)) if (ZONE_OF[d.id]) { d.zone = ZONE_OF[d.id]; d.radiation = ZONE_BY_ID[d.zone].radiation; }

// Where each contribution is read: [x, z, radius, district]. The point is on
// dry land at the foot of its landform (the landform rises behind it, to the
// north), and the dock is in front of it (see dockPoint).
const UPSTREAM_AT = {
  "pr-triton-kernels-22": [14, -66, 3, "triton"], // below the icefall on Triton's glacier snout
  "pr-mujoco-3396": [-46, -50, 2.5, "mujorush"], // the three terraces below the three carved faces,
  "pr-mujoco-warp-1541": [-35, -50, 2.5, "mujorush"], //   west to east in the landing site's order
  "pr-mujoco-3450": [-24, -50, 2.5, "mujorush"],
  "pr-highway-3244": [-28, -24.4, 4, "highway"], // the roundabout's island; its dock on the ring
  "pr-xnnpack-10801": [60, -48, 2.5, "xnnpack"], // at the foot of XNNPACK's mountain
  "pr-tensorflow-124410": [4, -24, 3, "dam"], // below the ice dam's front, in the dry old riverbed
  "pr-openxla-46539": [-12, -24, 3, "geyser"], // the geyser's sinter mound (the vent), at the dam's foot
  "pr-nemo-relay-481": [40, -10.5, 2, "moat"], // the moat's south bank, facing its ice island
  "pr-topograph-432": [52, -10.5, 2, "moat"],
  "pr-pyrefly-4180": [74, -24, 2, "pyrefly"], // the outflow's south bank, the chained floes before it
  "pr-polychrom-79": [...S(31.5, 58), 2.6, "fountain"], // the summit of the Fountain Peak: the basin at the top of the winding path
  "pr-anyps5-12609": [102, 22, 3, "covenant"], // the monument's plinth in the middle of the meadow
  "pr-tensorflow-128930": [99.5, -50, 2, "rig"], // the wellhead where the rig's pipeline comes ashore; the rig stands in the sea behind it
  "pr-zstd-4724": [...SITES["pr-zstd-4724"], 3, "zstd"], // at the foot of the press
  "pr-warp-2421": [-74, 6, 2.5, "warp"], // the seed cell in the middle of the salt flat
};

// The science quarter: each lab building on open snow, in a radioactive
// area of its own. [x, z]; neighbours never share a hue.
const LAB_AT = {
  "p-aether-lang": [-44, -26],
  "p-resolvent": S(-22, -3),
  "p-tangle": [24, 50],
  "p-faraday": [-63, -35],
  "p-separatrix": [91, -23],
  "p-topological-ml-toolkit": S(-27, 42),
  "p-monodromy": S(0, 48),
  "p-nerve": [25, 72],
  "p-epsilon-hollow": [48, 68], // the Akatsuki hideout on the south-east rim (issue 10, W3); the Tensura play moved to the spawn statue
  "p-planimeter": S(52, 12),
  "p-caustic": [31.5, 3],
  "p-asmodeus": SITES["p-asmodeus"],
  "p-sigmoid": SITES["p-sigmoid"],
  "p-uriel": SITES["p-uriel"],
};
const LAB_COLOR = ["#8a5cff", "#4f7cff", "#f5b43c", "#e0559b", "#14b8a6", "#d946ef", "#ff8a3d", "#ef4444", "#06b6d4", "#f59e0b", "#22c55e", "#b04bff", "#2f9bff", "#ff8c1a"];
export const LAB_RADIUS = 5; // 1.7x the old 3 m footprint (Scene.jsx LAB_SCALE)
export const RADIATION_RADIUS = 9; // m round a lab building: inside it, the seal mutates

const upstream = showcase.upstream.map((u) => {
  const [value, ...rest] = u.headline.split(" ");
  const [x, z, radius, district] = UPSTREAM_AT[u.id];
  return {
    id: u.id,
    section: "upstream",
    tier: "building",
    name: u.headline,
    kind: `${u.repo} #${u.pr}`,
    color: ORG_COLOR[u.org] ?? "#4f7cff",
    x,
    z,
    radius,
    district: UPSTREAM_DISTRICTS[district],
    radiation: UPSTREAM_DISTRICTS[district].radiation,
    hook: u.result,
    proof: [
      { value, label: rest.join(" ") },
      { value: u.tags[0] ?? "", label: u.tags.slice(1).join(", ") },
    ],
    body: u.body,
    links: [{ label: `${u.repo} #${u.pr}`, url: u.url }],
    // the landing site's card, whole: the panel and the landform read these
    org: u.org,
    repo: u.repo,
    pr: u.pr,
    verb: u.verb,
    logo: u.logo ? `/org/${u.logo}` : null,
    title: u.title,
    result: u.result,
    tags: u.tags,
    checks: u.checks,
    figure: u.figure,
    headline: u.headline,
  };
});

const lab = showcase.lab.map((p, i) => {
  const [x, z] = LAB_AT[p.id];
  const color = LAB_COLOR[i % LAB_COLOR.length];
  return {
    id: p.id,
    section: "lab",
    tier: "landmark",
    name: p.name,
    kind: p.tagline,
    color,
    radiation: ZONE_BY_ID[ZONE_OF[p.id]].radiation,
    x,
    z,
    radius: p.id === "p-epsilon-hollow" ? 1.9 : LAB_RADIUS, // the hideout is a terrace, not a lab building: its dock is [48, 71.5], clear of the Fountain Peak foot
    district: { id: p.id, name: p.name, x, z, radius: RADIATION_RADIUS, radiation: ZONE_BY_ID[ZONE_OF[p.id]].radiation, zone: ZONE_OF[p.id], color, hot: [[x, z]] },
    hook: p.tagline,
    proof: p.specs.map((s) => (s.text ? { value: s.text, label: "" } : { value: s.value, label: s.label })),
    body: p.claim,
    links: [
      { label: "View on GitHub", url: p.url },
      ...(p.more ? [{ label: "Read how it works", url: p.more }] : []),
    ],
    tagline: p.tagline,
    language: p.language,
    tags: p.tags,
    specs: p.specs,
    figure: p.figure,
  };
});

// The landing count in words, from the data: the igloo's copy and the list's lead say it, never a hand-typed number.
const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty"];
export const UPSTREAM_COUNT = WORDS[upstream.length] ?? String(upstream.length);
export const UPSTREAM_LEAD = showcase.intro.upstreamLead.replace(/^\S+/, UPSTREAM_COUNT);
upstream.find((p) => p.id === "pr-anyps5-12609").label = UPSTREAM_DISTRICTS.covenant.name; // the owner named the monument: its tag carries the name, not the headline

const home = {
  id: "home",
  section: "home",
  tier: "building",
  name: "The Igloo",
  kind: showcase.intro.heading,
  color: "#7fc8f8",
  x: 0,
  z: -8,
  radius: 4.2,
  district: UPSTREAM_DISTRICTS.home,
  radiation: UPSTREAM_DISTRICTS.home.radiation,
  hook: showcase.intro.lead,
  proof: [
    { value: String(upstream.length), label: "landed contributions" },
    { value: String(lab.length), label: "projects in the lab" },
  ],
  body: UPSTREAM_LEAD,
  links: [
    { label: "Email me", url: `mailto:${PROFILE.email}` },
    { label: "Resume (PDF)", url: PROFILE.resume },
    { label: "GitHub", url: PROFILE.github },
    { label: "teerthsharma.github.io", url: PROFILE.site },
  ],
};

// Where the docked camera looks (see CameraRig DOCKED): the landform, not the
// snow at the dock. Default is the place's middle, 2.2 m up. The tall ones are
// aimed by hand (zoom: a per-place multiplier on NEAR_ZOOM, small labs only), tuned from HUD-off stills (scripts/still-gate.mjs).
const LOOK_AT = {
  "pr-mujoco-3396": { x: -46, y: 5, z: -55, lean: 0.12, zoom: 1.15 },
  "pr-triton-kernels-22": { x: 14, y: 6, z: -68, lean: 0.12, zoom: 1.15 },
  "pr-tensorflow-124410": { x: 4, y: 2, z: -46, elev: 50, zoom: 1.3 }, // steep and wide enough to see the lake over the 13 m wall
  "pr-pyrefly-4180": { x: 74, y: 5, z: -30, lean: 0.12, zoom: 1.15 },
  home: { x: 0, y: 3, z: -8 },
  // Band D upstream
  "pr-mujoco-warp-1541": { x: -35, y: 5, z: -55, lean: 0.12, zoom: 1.15 },
  "pr-mujoco-3450": { x: -24, y: 5, z: -55, lean: 0.12, zoom: 1.15 },
  "pr-highway-3244": { x: -28, y: 3, z: -32, lean: 0.12, zoom: 1.15 },
  "pr-xnnpack-10801": { x: 61, y: 4.5, z: -52, lean: 0.12, zoom: 1.15 },
  "pr-openxla-46539": { x: -17, y: 3, z: -25 },
  "pr-nemo-relay-481": { x: 40, y: 6, z: -17 },
  "pr-topograph-432": { x: 52, y: 6, z: -17 },
  "pr-polychrom-79": { x: S(31.5, 59)[0], y: 2.6, z: S(31.5, 59)[1], lean: 0.12, zoom: 1.2 },
  "pr-anyps5-12609": { x: 102, y: 2.4, z: 21, lean: 0.12, zoom: 1.1 },
  "pr-tensorflow-128930": { x: 105, y: 6.8, z: -68, lean: 0.35, zoom: 2.7, elev: 11 }, // low and far: the pup and the whole rig in the sea behind it (lib/world/land.js RIG)
  // Band D labs 2
  "p-monodromy": { x: S(0, 47)[0], y: 2.5, z: S(0, 47)[1], zoom: 0.95 },
  "p-nerve": { x: 25, y: 2.5, z: 70.5, zoom: 0.95 },
  "p-epsilon-hollow": { x: 46, y: 2.5, z: 66, zoom: 0.95 },
  "p-planimeter": { x: S(52, 11)[0], y: 2.5, z: S(52, 11)[1], zoom: 0.95 },
  "p-caustic": { x: 31.5, y: 2.5, z: 1.5, zoom: 0.95 },
  // Band D labs 1
  "p-aether-lang": { x: -44, y: 2.5, z: -26, zoom: 0.95 },
  "p-resolvent": { x: S(-22, -3)[0], y: 2.5, z: S(-22, -3)[1], zoom: 0.95 },
  "p-tangle": { x: 24, y: 2.5, z: 48.5, zoom: 0.95 },
  "p-faraday": { x: -63, y: 2.5, z: -36.5, zoom: 0.95 },
  "p-separatrix": { x: 91, y: 2.5, z: -24.5, zoom: 0.95 },
  "p-topological-ml-toolkit": { x: S(-27, 42)[0], y: 2.5, z: S(-27, 42)[1], zoom: 0.95 },
  // the open west and the palm coast
  "pr-zstd-4724": { x: -76, y: 5, z: 59, lean: 0.12, zoom: 1.2 },
  "pr-warp-2421": { x: -74, y: 1.5, z: 4, lean: 0.12, zoom: 1.25 },
  "p-asmodeus": { x: -60, y: 2.5, z: 80.5, zoom: 0.95 },
  "p-sigmoid": { x: -41, y: 2.5, z: 88.5, zoom: 0.95 },
  "p-uriel": { x: SITES["p-uriel"][0], y: 6, z: SITES["p-uriel"][1], zoom: 1.85, elev: 18 }, // low and back: the whole lighthouse over the pup
};

export const PLACES = [home, ...upstream, ...lab];
for (const p of PLACES) p.look = LOOK_AT[p.id] ?? { x: p.x, y: 2.2, z: p.z };
export const PLACE_BY_ID = Object.fromEntries(PLACES.map((p) => [p.id, p]));
// The spawn statue's play (the Tensura card that used to be Epsilon-Hollow's dock): a lookup entry for the cutscene's camera and
// stage only. It is not in PLACES (no list row, no minimap dot, no collider): the Controller fires it when the seal comes home to the plinth.
export const SPAWN_PLAY = "spawn-seal";
PLACE_BY_ID[SPAWN_PLAY] = { id: SPAWN_PLAY, section: "spawn", tier: "statue", name: "SEAL SEAL", kind: "statue", color: "#06b6d4", x: SPAWN.x, z: SPAWN.z, radius: 2.4, radiation: null, district: UPSTREAM_DISTRICTS.home, look: { x: SPAWN.x, y: 2, z: SPAWN.z } };

// The Underside's places and the invitation: found, not on the island's map, so not in PLACES. The gull (lib/world/events.js) sets the letter down.
export const LETTER = {
  id: "ef-letter", section: "letter", tier: "landmark", name: "The invitation", kind: "Entrepreneurs First", tagline: "Entrepreneurs First", hook: "Entrepreneurs First", body: "An invitation to join Entrepreneurs First.",
  color: "#ffb52e", radiation: null, x: SPAWN.x, z: SPAWN.z + 400, radius: 1.2, specs: [], tags: [], proof: [], links: [{ label: "joinef.com", url: "https://www.joinef.com/" }],
  district: UPSTREAM_DISTRICTS.home, look: { x: SPAWN.x, y: 1.2, z: SPAWN.z + 400, zoom: 0.9 },
};
Object.assign(PLACE_BY_ID, BELOW_BY_ID, { [LETTER.id]: LETTER });

// Every area once: the igloo's and the landforms' districts, then each lab
// building's radioactive area. Areas added after the lab go last, so the layouts seeded in this order keep their draws.
const LATER = ["covenant", "rig", "zstd", "warp", "p-asmodeus", "p-sigmoid", "p-uriel"];
export const DISTRICTS = [...Object.values(UPSTREAM_DISTRICTS).filter((d) => !LATER.includes(d.id)), ...lab.map((p) => p.district).filter((d) => !LATER.includes(d.id)), ...LATER.map((id) => UPSTREAM_DISTRICTS[id] ?? lab.find((p) => p.id === id).district)];

// The area (x, z) is in, or null: where circles overlap, the one whose
// centre is nearest relative to its size.
export function districtAt(x, z) {
  if (isBelow(x)) return belowDistrict(x, z);
  let best = null;
  let bestT = 1;
  for (const d of DISTRICTS) {
    const t = Math.hypot(x - d.x, z - d.z) / d.radius;
    if (t < bestT) {
      bestT = t;
      best = d;
    }
  }
  return best;
}

// Where the seal parks to read a place: on the side facing the camera.
export function dockPoint(place) {
  return { x: place.x, z: place.z + place.radius + 1.6 };
}
