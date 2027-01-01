// Seeded value noise + rng shared by the procedural modules. Deterministic: every render chunk draws the same world.
export const rng = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const h = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const vnoise = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
};
export const fbm = (x: number, y: number) => vnoise(x, y) * 0.57 + vnoise(x * 2.1, y * 2.1) * 0.29 + vnoise(x * 4.3, y * 4.3) * 0.14;
/** snow ground height: flat on the stage (so actors stand on it), drifts further out */
export const snowHeight = (x: number, z: number) => {
  const k = Math.min(1, Math.max(0, (Math.hypot(x, z + 1) - 6) / 8));
  return k * k * (3 - 2 * k) * (fbm(x * 0.13 + 7, z * 0.13 + 3) * 2.6 - 0.7);
};
