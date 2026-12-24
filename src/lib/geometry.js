import * as THREE from 'three';

/** Points of a rounded rectangle, counter-clockwise, always the same count. */
export function roundedPoints(w, h, r, seg = 6) {
  const pts = [];
  const corners = [
    [w / 2 - r, h / 2 - r, 0],
    [-w / 2 + r, h / 2 - r, 1],
    [-w / 2 + r, -h / 2 + r, 2],
    [w / 2 - r, -h / 2 + r, 3],
  ];
  for (const [cx, cy, q] of corners) {
    for (let i = 0; i <= seg; i++) {
      const a = (q + i / seg) * (Math.PI / 2);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  }
  return pts;
}

/**
 * Skin a series of rounded-rectangle sections along z.
 * sections: [{ w, h, r, z, y }], ordered front (largest z) to back.
 */
export function loft(sections, { capFront = false, capBack = true, seg = 6 } = {}) {
  const pos = [];
  const uv = [];
  const idx = [];
  const rings = sections.map((s) => roundedPoints(s.w, s.h, s.r, seg).map(([x, y]) => [x, y + (s.y || 0), s.z]));
  const n = rings[0].length;
  rings.forEach((ring, k) => ring.forEach((p, i) => {
    pos.push(...p);
    uv.push((i / n) * 6, k / rings.length * 3);
  }));
  for (let k = 0; k < rings.length - 1; k++) {
    for (let i = 0; i < n; i++) {
      const a = k * n + i;
      const b = k * n + ((i + 1) % n);
      idx.push(a, a + n, b, b, a + n, b + n);
    }
  }
  const cap = (ring, y, flip) => {
    const start = pos.length / 3;
    pos.push(0, y || 0, ring[0][2]);
    uv.push(0.5, 0.5);
    ring.forEach((p) => { pos.push(...p); uv.push(p[0], p[1]); });
    for (let i = 0; i < n; i++) {
      const a = start + 1 + i;
      const b = start + 1 + ((i + 1) % n);
      if (flip) idx.push(start, b, a); else idx.push(start, a, b);
    }
  };
  if (capFront) cap(rings[0], sections[0].y, false);
  if (capBack) cap(rings.at(-1), sections.at(-1).y, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function roundedShape(w, h, r, x = 0, y = 0, Type = THREE.Shape) {
  const s = new Type();
  const l = x - w / 2;
  const b = y - h / 2;
  s.moveTo(l + r, b);
  s.lineTo(l + w - r, b);
  s.quadraticCurveTo(l + w, b, l + w, b + r);
  s.lineTo(l + w, b + h - r);
  s.quadraticCurveTo(l + w, b + h, l + w - r, b + h);
  s.lineTo(l + r, b + h);
  s.quadraticCurveTo(l, b + h, l, b + h - r);
  s.lineTo(l, b + r);
  s.quadraticCurveTo(l, b, l + r, b);
  return s;
}

/** Slightly bulging picture-tube glass. */
export function tubeGlass(w, h, bulge = 0.12) {
  const g = new THREE.PlaneGeometry(w, h, 32, 24);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / (w / 2);
    const v = p.getY(i) / (h / 2);
    p.setZ(i, bulge * (1 - (u * u + v * v) / 2));
  }
  g.computeVertexNormals();
  return g;
}

export function cable(points, radius = 0.05, segments = 48) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, segments, radius, 8);
}
