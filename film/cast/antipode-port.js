// What the storm throws at Antipode: a shipping container that keeps its shape whichever way it flies, and a gantry crane.
const INK = "#0b0708";
const box = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];

// centred on (x, y), w its long side; ang tumbles it, the painted arrow points along its own +x
export function container(P, { x = 640, y = 360, w = 320, ang = 0, col = "#b9481a", dark = "#4e1c10", lit = "#e2702a", mark = "#efe6d2", rim = "#ff8a1f", back = false } = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), k = w / 400;
  P.with((u, v) => [x + (u * c - v * s) * k, y + (u * s + v * c) * k, k], () => {
    const ink = (n) => ({ ink: INK, inkW: Math.max(1.2, n * k) });
    P.fill([[-200, -80, 1], [-156, -120, 1], [244, -120, 1], [200, -80, 1]], { col: lit, ...ink(5) });
    P.fill([[200, -80, 1], [244, -120, 1], [244, 46, 1], [200, 90, 1]], { col: dark, ...ink(5) });
    const side = box(-200, -80, 200, 90);
    P.fill(side, { col, col2: dark, grad: [0, -20, 0, 110], hard: 0.6, jag: 14, ...ink(6), rim, rimW: Math.max(2, 9 * k), rimDir: [-0.5, -0.86], tex: 0.3 });
    for (let i = 1; i < 14; i++) {
      const X = -200 + i * 28.6;
      P.line([[X, -74], [X, 84]], [4 * k, 8 * k, 4 * k], dark, { clip: side });
      P.line([[X + 7, -74], [X + 7, 84]], [1, 3 * k, 1], lit, { clip: side });
    }
    for (const y0 of [-80, 74]) P.fill(box(-200, y0, 200, y0 + 16), { col: dark, ...ink(3) });
    for (const x0 of [-200, 178]) P.fill(box(x0, -80, x0 + 22, 90), { col: dark, ...ink(3) });
    // back: the same box, only its vector reversed
    const m = back ? -1 : 1;
    P.fill([[-120, -20, 1], [40, -20, 1], [40, -52, 1], [130, 6, 1], [40, 64, 1], [40, 32, 1], [-120, 32, 1]].map(([u, v, k]) => [u * m, v, k]), { col: mark, ...ink(5) });
  });
}

// a portal crane standing on (x, y), h tall; lean tips it in the gale
export function crane(P, { x = 640, y = 700, h = 520, lean = 0, col = "#150d0d", rim = "#ff8a1f", boom = 1 } = {}) {
  const k = h / 520, c = Math.cos(lean), s = Math.sin(lean);
  P.with((u, v) => [x + (u * c - v * s) * k, y + (u * s + v * c) * k, k], () => {
    const o = { col, ink: INK, inkW: Math.max(1, 3 * k), rim, rimW: Math.max(1.5, 5 * k), rimDir: [-0.8, -0.6] };
    for (const X of [-110, 88]) P.fill(box(X, -360, X + 22, 0), o);
    P.fill(box(-150, -390, 150, -356), o);
    P.fill(box(-150 * boom, -470, 330 * boom, -440), o);
    P.fill([[-22, -390, 1], [22, -390, 1], [8, -520, 1], [-8, -520, 1]], o);
    for (const e of [-140, 190, 318]) P.line([[0, -516], [e * boom, -468]], 3 * k, col);
    for (let i = 0; i < 12; i++) P.line([[(-140 + i * 38) * boom, -442], [(-122 + i * 38) * boom, -468], [(-104 + i * 38) * boom, -442]], 3.4 * k, rim, { a1: 0.5 });
    for (let i = 0; i < 4; i++) P.line([[-99, -356 + i * 88], [99, -268 + i * 88]], 7 * k, col);
    P.line([[250 * boom, -440], [262 * boom, -300]], 2.4 * k, col);
    P.fill(box(232 * boom, -304, 292 * boom, -270), o);
    P.fill(box(-6, -532, 6, -520), { col: [2.4, 0.9, 0.1] });
  });
}
