// Marks a MeshStandardMaterial as one of the island's own. With `cut`, the cutaway may open it in front of the pup.
// Its light is that of every lit material (shading.js). The marks are userData, so a clone keeps them.
export { TINT } from "./shading";

export function litTint(m, { cut = true } = {}) {
  Object.assign(m.userData, { litTint: true, cut });
  return m;
}
