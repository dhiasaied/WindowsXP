const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const bump = (x, z, cx, cz, rx, rz) => Math.exp(-(((x - cx) / rx) ** 2) - ((z - cz) / rz) ** 2);

/** Height of the hill at a point. Flat around the origin, where the desk stands. */
export function heightAt(x, z) {
  const r = Math.hypot(x, z);
  let h =
    15 * bump(x, z, 78, -92, 72, 42) +
    11 * bump(x, z, -85, -105, 70, 44) +
    0.9 * Math.sin(x * 0.055 + 0.8) * Math.cos(z * 0.05 - 0.4) +
    0.25 * Math.sin(x * 0.17) * Math.sin(z * 0.15 + 1);
  h -= smooth(12, 80, z) * 5;
  h -= smooth(120, 220, r) * 24;
  return h * smooth(11, 48, r);
}

/** Small deterministic random generator, so the meadow is the same on every visit. */
export function mulberry(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
