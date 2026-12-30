// The land itself: lib/world/terrain.js's height field as one mesh, one draw
// call, on a 1 m grid. Two kinds of cell:
//   - the plain (snow, banks, the beds under the water): shared vertices,
//     smooth normals, colour blended per vertex (wind streaks, wet banks, a
//     bed that darkens with depth);
//   - relief (mountains, glaciers, the keep, the coast bank and cliffs):
//     each triangle its own three vertices, flat normal and ONE colour chosen
//     from its own slope (snow where snow can lie, dark rock / Triton's blue
//     ice / MujoRush's granite where it cannot), so every facet is crisp.
//     Relief vertices are jittered so the facets never show the grid, and
//     each quad is split along its ridge.
// Cells wholly under the sea (which hides them) are dropped. Click or tap
// anywhere on it and the seal slides there.

// No React and no DOM here: ground.worker.js runs it off the main thread.
import { BufferAttribute, BufferGeometry, Color, Float32BufferAttribute } from "three";
import { sandAt, sandEdge } from "../../../../lib/world/coast";
import { ISLAND_RADIUS, ZONES } from "../../../../lib/world/places";
import { beachAt, fbm, groundAt, KEEP_TOP } from "../../../../lib/world/terrain";
import { regionChannels, regionWeights, zoneWeights } from "../../../../lib/world/regions";
import { HIDEOUT } from "../../../../lib/world/hideout";
import { C } from "../../palette";

const STEP = 1;
const X0 = -140;
const X1 = 140;
const Z0 = -152;
const Z1 = 140;
const CUT = 4; // a triangle on the sand's edge becomes CUT x CUT
const CULL_Y = -1; // a cell whose four corners are all deeper than this, out at sea (under the opaque sea), is not drawn

// Directions from the land up to the camera, over every view it ever takes
// (the azimuth never turns: follow at 42 degrees, overview at 52, a 35
// degree field of view either side, the overview's sway): a facet facing
// away from all of them is never seen, so it is not built.
const VIEWS = [];
for (const el of [0.35, 0.75, 1.15]) for (const az of [-0.75, 0, 0.75]) VIEWS.push([Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)]);
const seen = (nx, ny, nz) => VIEWS.some(([x, y, z]) => nx * x + ny * y + nz * z > -0.05);

const col = (hex) => new Color(hex);
const K = {
  snow: col(C.snow),
  snowCool: col("#e9eef7"), // wind-packed streaks on the plain
  rock: col("#474853"), // the Google range and the headlands: the one dark
  rockLit: col("#62636f"),
  granite: col("#b9aea8"), // Mount MujoRush
  graniteDark: col("#978a84"),
  iceFace: col("#9fcfeb"), // Triton's steep ice
  iceDeep: col("#62abd9"),
  glacier: col("#d3e9f6"),
  wet: col("#bccad8"),
  oldIce: col("#d3e3f0"), // the river's old dry bed
  bed: col("#7aa0b3"),
  bedDeep: col("#2b5a72"),
  cliff: col(C.ice),
  cliffLow: col(C.deepIce),
  hideout: col(HIDEOUT.rock), // the Akatsuki hideout's hill
  hideoutEdge: col(HIDEOUT.edge),
  shelf: col("#e3edf8"),
  blueIce: col("#cfe6f5"),
  vein: col("#a9d4ee"),
  thinRock: col("#dcd8dd"),
  guano: col("#f1d6d2"),
  scree: col("#cfc8cc"),
  frost: col("#dfe6ee"),
  lakeRim: col("#dbeaf5"),
  deepIce: col(C.deepIce),
  crust: col("#f4f6fb"),
  scoria: col("#b86a4a"),
  scoriaRim: col("#e9a36b"),
  sand: col("#f9e3ae"),
  sandWarm: col("#f8d9a2"),
  sandWet: col("#d8c09a"),
  lagoonBed: col("#d9cb8e"),
};
const BAND = [col("#6f7dff"), col("#b79bff"), col("#ffb39a"), col("#ffe2a8")];
const TRAV = [col("#fff4e6"), col("#ff9aa2"), col("#fff4e6"), col("#ffc933")];
const band = (h, every, n) => ((Math.floor(h / every) % n) + n) % n;

const s01 = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const rnd = (a, b) => {
  const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return h - Math.floor(h);
};

// One colour for a relief facet, from its slope (ny: its normal's y), its
// height and what the ground is there (the corners' groundAt, averaged).
function faceColor(out, ny, h, g, seed) {
  const steep = s01(0.8, 0.62, ny); // 0 below ~37 degrees, 1 past ~52
  if (g.gap < 0 && h < -0.25 && !g.coast) {
    out.copy(K.bed).lerp(K.bedDeep, s01(-0.9, -2.6, h));
  } else if (g.keep > 0.5) {
    // the mesa: snow on its flat top, warm scoria down its sides
    if (steep < 0.5 && h > KEEP_TOP - 0.9) out.copy(K.snow).lerp(K.rockLit, rnd(seed, 5.3) * 0.5);
    else out.copy(K.scoria).lerp(K.scoriaRim, s01(0, KEEP_TOP, h));
  } else if (g.mount > 0.2) {
    const wobble = rnd(seed, 1.7);
    if (g.stuff === 1) {
      // Triton: blue ice on its faces, the glaciers' pale ice between them
      out.copy(steep > 0.45 ? K.iceFace : K.snow).lerp(K.iceDeep, steep > 0.45 ? s01(0.55, 0.2, ny) : 0);
      if (g.glacier > 0.5) out.copy(steep > 0.7 ? K.iceFace : K.glacier);
    } else if (g.stuff === 2) {
      out.copy(steep > 0.5 ? K.granite : K.snow).lerp(K.graniteDark, steep > 0.5 ? 0.6 * wobble : 0).lerp(BAND[band(h, 3, 4)], 0.55 * s01(0.4, 0.7, steep));
    } else if (g.stuff === 4) {
      // the Fountain rise: travertine terraces, one pool colour every 0.6 m of height
      out.copy(K.snow).lerp(TRAV[band(h, 0.6, 4)], 0.85);
    } else if (g.stuff === 5) {
      // the hideout hill: dark rock, its ice-edge on the ledges and the foot
      out.copy(K.hideout).lerp(K.hideoutEdge, ny > 0.82 || h < 0.9 ? 0.55 + 0.3 * wobble : 0.12 * wobble);
    } else {
      // the Google range: snow wherever it can hold, dark rock ribs where not
      out.copy(ny < 0.52 ? K.rockLit : K.snow).lerp(K.rock, ny < 0.52 ? 0.4 + 0.6 * wobble : 0);
    }
  } else if (g.coast) {
    if (g.cliff > 0.05) out.copy(K.cliff).lerp(K.cliffLow, s01(0, -1.2, h));
    else if (g.rock > 0.3 && steep > 0.5) out.copy(K.rock).lerp(K.rockLit, rnd(seed, 3.1));
    else out.copy(K.snow);
  } else {
    out.copy(K.snow);
  }
  return out;
}

// The outer ring's region weights for the vertex being coloured (lib/world/regions.js), and its aRegion channels.
const W = { blue: 0, bend: 0, sast: 0, delta: 0, lake: 0, lakeCore: 0, guano: 0, rock: 0 };
const RGF = [0, 0, 0, 0];

function regionTint(out, x, z) {
  if (W.blue + W.bend + W.sast + W.delta + W.lake + W.guano + W.rock <= 0) return out;
  const f = fbm(x / 3.1, z / 3.1);
  out.lerp(K.shelf, 0.6 * W.bend).lerp(K.blueIce, 0.85 * W.blue).lerp(K.vein, 0.5 * W.blue * s01(0.48, 0.52, f));
  out.lerp(K.thinRock, 0.3 * W.rock * s01(0.5, 0.6, fbm(x / 4, z / 4))).lerp(K.frost, 0.7 * W.delta);
  out.lerp(K.lakeRim, W.lake).lerp(K.deepIce, 0.9 * W.lakeCore).lerp(K.crust, 0.3 * W.sast);
  const p = s01(0.45, 0.6, fbm(x / 5, z / 5));
  return out.lerp(K.guano, 0.5 * W.guano * p).lerp(K.scree, 0.55 * W.guano * (1 - p));
}

// The zone wash (regions.js zoneWeights): each zone's ground tint, its shadow tint on steep faces, and its strength.
const ZG = ZONES.map((z) => col(z.ground));
const ZS = ZONES.map((z) => col(z.shadow));
const ZK = ZONES.map((z) => z.strength);
const ZW = new Float32Array(ZONES.length);
const PALM = ZONES.findIndex((z) => z.id === "palm-coast");
const zoneMix = new Color();
const zoneOne = new Color();
function zoneTint(out, x, z, shade = 0, scale = 1) {
  const t = zoneWeights(x, z, ZW);
  if (t <= 0) return out;
  let sum = 0;
  let worn = 0;
  let k = 0;
  zoneMix.setRGB(0, 0, 0);
  for (let i = 0; i < ZW.length; i++) {
    if (ZW[i] <= 0) continue;
    const w = i === PALM ? ZW[i] * sandAt(x, z) : ZW[i]; // the palm coast's hue stops at the melting edge: snow stays snow
    sum += ZW[i];
    worn += w;
    k += w * ZK[i];
    zoneMix.add(zoneOne.copy(ZG[i]).lerp(ZS[i], shade).multiplyScalar(w));
  }
  return worn > 0 ? out.lerp(zoneMix.multiplyScalar(1 / worn), t * scale * (k / sum)) : out;
}

// Metres of sand past the melting edge: the wandering outline broken into rounded tongues and a few loose snow islands.
const melt = (x, z) => {
  const d = sandEdge(x, z);
  return d < -3 ? d : d + (fbm(x / 2, z / 2) - 0.5) * 9 * s01(5, 1.5, d);
};

// Sand over whatever the ground wears: a crisp edge with a thin wet rim inside it. Past the rim, only where there is
// beach. Returns how much sand lies here.
function sandTint(out, x, z, h) {
  const s = sandAt(x, z);
  if (s <= 0 && melt(x, z) <= -0.2) return 0;
  const r = Math.hypot(x, z), shore = r > ISLAND_RADIUS - 7 ? 1 + (beachAt(x, z) - 1) * s01(ISLAND_RADIUS - 7, ISLAND_RADIUS, r) : 1;
  const w = s01(0.35, 0.95, shore), m = melt(x, z);
  dry.copy(K.sand).lerp(K.sandWarm, s01(0.4, 0.65, fbm(x / 9, z / 6 + 4))).lerp(K.sandWet, Math.max(0.65 * s01(0.75, 0.35, m), s01(-0.14, -0.25, h))).lerp(K.lagoonBed, s01(-0.16, -0.28, h) * s01(110, 104, r));
  out.lerp(dry, w * s01(-0.2, 0.2, m));
  return s * w;
}
const dry = new Color();

// Smooth colour for a plain vertex.
function plainColor(out, x, z, h, g) {
  if (g.gap < 0 && !g.coast) return out.copy(K.wet).lerp(K.bed, s01(-0.3, -0.8, h)).lerp(K.bedDeep, s01(-0.8, -2.6, h));
  const streak = s01(0.52, 0.8, fbm((x * 0.8 + z * 0.6) / 24, (z * 0.8 - x * 0.6) / 5));
  out.copy(K.snow).lerp(K.snowCool, (0.65 + 0.3 * W.sast) * streak);
  if (g.gap >= 0) zoneTint(out, x, z);
  out.lerp(K.oldIce, 0.6 * g.oldBed);
  if (g.gap < 1.8) out.lerp(K.wet, s01(1.8, 0, g.gap) * 0.85);
  out.lerp(K.cliff, g.cliff); // the ice cliff, where the bank slopes into the beach
  return regionTint(out, x, z);
}

const INFO_KEYS = ["gap", "mount", "stuff", "glacier", "coast", "cliff", "rock", "keep", "oldBed"];

export function buildTerrain() {
  const nx = Math.round((X1 - X0) / STEP) + 1;
  const nz = Math.round((Z1 - Z0) / STEP) + 1;
  const n = nx * nz;
  const pos = new Float32Array(n * 3);
  const info = new Float32Array(n * INFO_KEYS.length);
  const relief = new Uint8Array(n);
  const o = {};
  const put = (i) => INFO_KEYS.forEach((k, j) => (info[i * INFO_KEYS.length + j] = o[k]));
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const i = iz * nx + ix;
      let x = X0 + ix * STEP;
      let z = Z0 + iz * STEP;
      groundAt(x, z, o);
      const rough = o.mount > 0.02 || o.keep || (o.coast && o.h > CULL_Y);
      if (rough && ix > 0 && iz > 0 && ix < nx - 1 && iz < nz - 1) {
        x += (rnd(ix, iz) - 0.5) * 0.62 * STEP;
        z += (rnd(iz + 0.5, ix) - 0.5) * 0.62 * STEP;
        groundAt(x, z, o);
      }
      pos[i * 3] = x;
      pos[i * 3 + 1] = o.h;
      pos[i * 3 + 2] = z;
      relief[i] = rough ? 1 : 0;
      put(i);
    }
  }
  const y = (i) => pos[i * 3 + 1];

  // smooth normals on the shared grid (the plain keeps these)
  const all = [];
  const cells = [];
  for (let iz = nz - 2; iz >= 0; iz--) {
    for (let ix = 0; ix < nx - 1; ix++) {
      const a = iz * nx + ix;
      const b = a + 1;
      const c = a + nx;
      const d = c + 1;
      if (y(a) < CULL_Y && y(b) < CULL_Y && y(c) < CULL_Y && y(d) < CULL_Y && Math.hypot(pos[a * 3], pos[a * 3 + 2]) > ISLAND_RADIUS + 3) continue;
      // split along the diagonal whose ends are closer in height: edges
      // follow ridges and contours instead of cutting across them
      const tris = Math.abs(y(a) - y(d)) < Math.abs(y(b) - y(c)) ? [a, c, d, a, d, b] : [a, c, b, b, c, d];
      all.push(...tris);
      cells.push(tris, relief[a] | relief[b] | relief[c] | relief[d]);
    }
  }
  const grid = new BufferGeometry();
  grid.setAttribute("position", new Float32BufferAttribute(pos, 3));
  grid.setIndex(all);
  grid.computeVertexNormals();
  const gridNormal = grid.attributes.normal.array;
  grid.dispose();

  // the shared vertices first, then one vertex per relief triangle corner
  const P = Array.from(pos);
  const N = Array.from(gridNormal);
  const COL = new Array(n * 3);
  const RG = new Array(n * 4);
  const SAND = new Array(n); // ripple strength: sand near the sea
  const c = new Color();
  const bare = new Float32Array(n * 3); // the colour before the sand
  const g = {};
  const at = (i) => INFO_KEYS.forEach((k, j) => (g[k] = info[i * INFO_KEYS.length + j]));
  for (let i = 0; i < n; i++) {
    at(i);
    regionWeights(pos[i * 3], pos[i * 3 + 2], W);
    const x = pos[i * 3], z = pos[i * 3 + 2];
    plainColor(c, x, z, pos[i * 3 + 1], g);
    c.toArray(bare, i * 3);
    const s = sandTint(c, x, z, pos[i * 3 + 1]);
    COL[i * 3] = c.r;
    COL[i * 3 + 1] = c.g;
    COL[i * 3 + 2] = c.b;
    regionChannels(W, RGF, 0);
    if (s > 0) { // on sand: no snow glitter, a grain, a wet sheen at the water
      RGF[0] = Math.max(RGF[0], 0.3 * s * s01(-0.04, -0.15, pos[i * 3 + 1]));
      RGF[1] *= 1 - s;
      RGF[2] = Math.max(RGF[2], 0.45 * s);
      RGF[3] = Math.max(RGF[3], s);
    }
    SAND[i] = Math.round(255 * s * beachAt(x, z) * s01(100, 110, Math.hypot(x, z)));
    for (let k = 0; k < 4; k++) RG[i * 4 + k] = Math.round(RGF[k] * 255);
  }
  const index = [];
  const avg = {};
  // A plain triangle on the sand's edge is cut into CUT x CUT, so the edge and its rim are finer than the 1 m grid.
  // Its sides stay straight lines, so it meets its neighbours without a crack.
  const near = new Float32Array(n);
  for (let i = 0; i < n; i++) near[i] = melt(pos[i * 3], pos[i * 3 + 2]);
  const edgy = (tri) => Math.min(...tri.map((i) => near[i])) < 1.5 && Math.max(...tri.map((i) => near[i])) > -1;
  const cut = (tri) => {
    const row = [];
    for (let a = 0; a <= CUT; a++)
      for (let b = 0; a + b <= CUT; b++) {
        const w = [(CUT - a - b) / CUT, a / CUT, b / CUT];
        const mix = (from, size, k) => w[0] * from[tri[0] * size + k] + w[1] * from[tri[1] * size + k] + w[2] * from[tri[2] * size + k];
        const x = mix(pos, 3, 0), h = mix(pos, 3, 1), z = mix(pos, 3, 2);
        c.setRGB(mix(bare, 3, 0), mix(bare, 3, 1), mix(bare, 3, 2));
        sandTint(c, x, z, h);
        (row[a] ??= []).push(P.length / 3);
        P.push(x, h, z);
        N.push(mix(gridNormal, 3, 0), mix(gridNormal, 3, 1), mix(gridNormal, 3, 2));
        COL.push(c.r, c.g, c.b);
        for (let k = 0; k < 4; k++) RG.push(mix(RG, 4, k));
        SAND.push(mix(SAND, 1, 0));
      }
    for (let a = 0; a < CUT; a++)
      for (let b = 0; a + b < CUT; b++) {
        index.push(row[a][b], row[a + 1][b], row[a][b + 1]);
        if (a + b + 1 < CUT) index.push(row[a + 1][b], row[a + 1][b + 1], row[a][b + 1]);
      }
  };
  for (let k = 0; k < cells.length; k += 2) {
    const tris = cells[k];
    if (!cells[k + 1]) {
      for (const tri of [tris.slice(0, 3), tris.slice(3)]) if (edgy(tri)) cut(tri); else index.push(...tri);
      continue;
    }
    for (let t = 0; t < 6; t += 3) {
      const [i0, i1, i2] = [tris[t], tris[t + 1], tris[t + 2]];
      // the facet's normal
      const ux = pos[i1 * 3] - pos[i0 * 3];
      const uy = y(i1) - y(i0);
      const uz = pos[i1 * 3 + 2] - pos[i0 * 3 + 2];
      const vx = pos[i2 * 3] - pos[i0 * 3];
      const vy = y(i2) - y(i0);
      const vz = pos[i2 * 3 + 2] - pos[i0 * 3 + 2];
      let fx = uy * vz - uz * vy;
      let fy = uz * vx - ux * vz;
      let fz = ux * vy - uy * vx;
      const fl = Math.hypot(fx, fy, fz) || 1;
      fx /= fl;
      fy /= fl;
      fz /= fl;
      if (!seen(fx, fy, fz)) continue;
      // what the ground is there: the corners averaged (stuff: the most)
      for (const key of INFO_KEYS) avg[key] = 0;
      for (const i of [i0, i1, i2]) {
        at(i);
        for (const key of INFO_KEYS) avg[key] += g[key] / 3;
      }
      at(i0);
      avg.stuff = g.stuff;
      const sy = (gridNormal[i0 * 3 + 1] + gridNormal[i1 * 3 + 1] + gridNormal[i2 * 3 + 1]) / 3;
      const ny = 0.5 * (fy + sy);
      faceColor(c, ny, (y(i0) + y(i1) + y(i2)) / 3, avg, i0 + t);
      if (avg.gap >= 0) {
        const cx = (pos[i0 * 3] + pos[i1 * 3] + pos[i2 * 3]) / 3;
        const cz = (pos[i0 * 3 + 2] + pos[i1 * 3 + 2] + pos[i2 * 3 + 2]) / 3;
        zoneTint(c, cx, cz, s01(0.9, 0.6, ny), s01(0.55, 0.8, (c.r + c.g + c.b) / 3));
        sandTint(c, cx, cz, (y(i0) + y(i1) + y(i2)) / 3);
      }
      for (const i of [i0, i1, i2]) {
        index.push(P.length / 3);
        P.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
        N.push(fx, fy, fz);
        COL.push(c.r, c.g, c.b);
        RG.push(RG[i * 4], RG[i * 4 + 1], RG[i * 4 + 2], RG[i * 4 + 3]);
        SAND.push(SAND[i]);
      }
    }
  }

  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(P, 3));
  geo.setAttribute("normal", new Float32BufferAttribute(N, 3));
  geo.setAttribute("color", new Float32BufferAttribute(COL, 3));
  geo.setAttribute("aRegion", new BufferAttribute(new Uint8Array(RG), 4, true));
  geo.setAttribute("aSand", new BufferAttribute(new Uint8Array(SAND), 1, true));
  geo.setIndex(index);
  return tiles(geo);
}

// TILES: one 104k-triangle mesh has one bounding sphere that is always in
// view, so every frame shaded all ~194k vertices (and every click ray tested
// them all). Split by triangle centroid into TILE m squares, each its own
// geometry with its own bounding sphere (three culls them), vertices
// re-indexed per tile (uint16 when it fits). Same vertices, same normals, same
// colours: the picture is identical, only what is off screen stops costing.
const TILE = 40;
function tiles(geo) {
  const P = geo.attributes.position.array;
  const N = geo.attributes.normal.array;
  const K = geo.attributes.color.array;
  const R = geo.attributes.aRegion.array;
  const S = geo.attributes.aSand.array;
  const idx = geo.index.array;
  const by = new Map();
  for (let t = 0; t < idx.length; t += 3) {
    const cx = (P[idx[t] * 3] + P[idx[t + 1] * 3] + P[idx[t + 2] * 3]) / 3;
    const cz = (P[idx[t] * 3 + 2] + P[idx[t + 1] * 3 + 2] + P[idx[t + 2] * 3 + 2]) / 3;
    const key = Math.floor((cx - X0) / TILE) * 64 + Math.floor((cz - Z0) / TILE);
    let list = by.get(key);
    if (!list) by.set(key, (list = []));
    list.push(idx[t], idx[t + 1], idx[t + 2]);
  }
  const out = [];
  for (const list of by.values()) {
    const remap = new Map();
    const p = [];
    const n = [];
    const k = [];
    const r = [];
    const sa = [];
    const ix = list.map((v) => {
      let j = remap.get(v);
      if (j === undefined) {
        j = remap.size;
        remap.set(v, j);
        p.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]);
        n.push(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]);
        k.push(K[v * 3], K[v * 3 + 1], K[v * 3 + 2]);
        r.push(R[v * 4], R[v * 4 + 1], R[v * 4 + 2], R[v * 4 + 3]);
        sa.push(S[v]);
      }
      return j;
    });
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(p, 3));
    g.setAttribute("normal", new Float32BufferAttribute(n, 3));
    g.setAttribute("color", new Float32BufferAttribute(k, 3));
    g.setAttribute("aRegion", new BufferAttribute(new Uint8Array(r), 4, true));
    g.setAttribute("aSand", new BufferAttribute(new Uint8Array(sa), 1, true));
    g.setIndex(new BufferAttribute(remap.size < 65536 ? new Uint16Array(ix) : new Uint32Array(ix), 1));
    g.computeBoundingSphere();
    out.push(g);
  }
  geo.dispose();
  return out;
}
