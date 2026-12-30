// The eleven brass plates, engraved on one canvas atlas: row i is THEOREMS[i].

import { CanvasTexture, SRGBColorSpace } from "three";

export function plates(rows) {
  const W = 1024, H = 224;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H * rows.length;
  const g = canvas.getContext("2d");
  const engrave = (text, y, size, style, ink) => {
    g.font = `${style} ${size}px Georgia, "Times New Roman", serif`;
    g.fillStyle = "rgba(255,240,200,0.45)";
    g.fillText(text, W / 2 + 2, y + 2, W - 90);
    g.fillStyle = ink;
    g.fillText(text, W / 2, y, W - 90);
  };
  g.textAlign = "center";
  rows.forEach(([who, name, formula], i) => {
    const y = i * H;
    const brass = g.createLinearGradient(0, y, W * 0.35, y + H);
    [[0, "#dcb568"], [0.3, "#ffe7a8"], [0.55, "#f1cd7c"], [0.8, "#fbdf98"], [1, "#cfa556"]].forEach(([at, c]) => brass.addColorStop(at, c));
    g.fillStyle = brass;
    g.fillRect(0, y, W, H);
    g.strokeStyle = "#5c4019";
    g.lineWidth = 10;
    g.strokeRect(9, y + 9, W - 18, H - 18);
    g.lineWidth = 3;
    g.strokeRect(24, y + 24, W - 48, H - 48);
    g.fillStyle = "#4a3414";
    for (const [sx, sy] of [[46, 46], [W - 46, 46], [46, H - 46], [W - 46, H - 46]]) {
      g.beginPath();
      g.arc(sx, y + sy, 9, 0, 7);
      g.fill();
    }
    engrave(name, y + 68, 50, "bold", "#3a1e06");
    engrave(formula, y + 141, 72, "bold", "#0c0602");
    engrave(who, y + 192, 38, "bold italic", "#8a0c1e");
  });
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}
