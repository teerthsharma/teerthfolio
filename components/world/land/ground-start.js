// Starts the ground worker. No three.js here, so SealGame can import it and the work begins before the world's chunk has downloaded.
const NAMES = ["terrain", "stone"];
const settle = {};
const data = Object.fromEntries(NAMES.map((n) => [n, new Promise((resolve, reject) => { settle[n] = { resolve, reject }; })]));
for (const p of Object.values(data)) p.catch(() => {}); // ground.js handles it; before it subscribes this is not an error

const fail = (e) => NAMES.forEach((n) => settle[n].reject(e));
if (typeof window !== "undefined") {
  try {
    const worker = new Worker(new URL("./ground.worker.js", import.meta.url), { type: "module" });
    let left = NAMES.length;
    worker.onmessage = ({ data: { name, value } }) => {
      settle[name].resolve(value);
      if (--left === 0) worker.terminate();
    };
    worker.onerror = fail;
  } catch (e) {
    fail(e);
  }
}

export const groundData = (name) => data[name];
