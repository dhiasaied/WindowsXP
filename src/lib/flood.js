/** Scanline flood fill on RGBA pixels. Returns the number of pixels changed. */
export function flood(data, w, h, sx, sy, [r, g, b], tolerance = 24) {
  const at = (x, y) => (y * w + x) * 4;
  const s = at(sx, sy);
  const from = [data[s], data[s + 1], data[s + 2], data[s + 3]];
  const seen = new Uint8Array(w * h);
  const same = (x, y) => {
    if (seen[y * w + x]) return false;
    const i = at(x, y);
    return Math.abs(data[i] - from[0]) + Math.abs(data[i + 1] - from[1]) + Math.abs(data[i + 2] - from[2]) + Math.abs(data[i + 3] - from[3]) <= tolerance;
  };
  const stack = [[sx, sy]];
  let n = 0;
  while (stack.length) {
    const [px, y] = stack.pop();
    let x = px;
    if (!same(x, y)) continue;
    while (x > 0 && same(x - 1, y)) x--;
    let up = false;
    let down = false;
    for (; x < w && same(x, y); x++) {
      seen[y * w + x] = 1;
      const i = at(x, y);
      data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = 255;
      n++;
      if (y > 0) { const v = same(x, y - 1); if (v && !up) stack.push([x, y - 1]); up = v; }
      if (y < h - 1) { const v = same(x, y + 1); if (v && !down) stack.push([x, y + 1]); down = v; }
    }
  }
  return n;
}
export const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
