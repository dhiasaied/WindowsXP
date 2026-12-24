import * as THREE from 'three';
import { mulberry } from './terrain.js';

const cache = new Map();
const once = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};

export function canvasTexture(w, h, draw, { srgb = true, repeat } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  t.anisotropy = 8;
  return t;
}

/** Tileable value noise: feeds the clouds, their shadows on the grass and the ground colour. */
export const noiseTexture = () => once('noise', () => {
  const N = 256;
  const data = new Uint8Array(N * N * 4);
  const layer = (cells, seed) => {
    const rnd = mulberry(seed);
    const g = Array.from({ length: cells * cells }, rnd);
    return (x, y) => {
      const fx = (x / N) * cells;
      const fy = (y / N) * cells;
      const x0 = Math.floor(fx);
      const y0 = Math.floor(fy);
      const s = (t) => t * t * (3 - 2 * t);
      const tx = s(fx - x0);
      const ty = s(fy - y0);
      const at = (a, b) => g[(b % cells) * cells + (a % cells)];
      return (at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx) * (1 - ty) + (at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx) * ty;
    };
  };
  const a = [layer(8, 1), layer(16, 2), layer(32, 3), layer(64, 4)];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const v = a[0](x, y) * 0.5 + a[1](x, y) * 0.27 + a[2](x, y) * 0.15 + a[3](x, y) * 0.08;
      const i = (y * N + x) * 4;
      data[i] = v * 255;
      data[i + 1] = a[3](x, y) * 255;
      data[i + 2] = a[2](x, y) * 255;
      data[i + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(data, N, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
});

export const grassTexture = () => once('grass', () => canvasTexture(512, 512, (g, w, h) => {
  const rnd = mulberry(9);
  g.fillStyle = '#5f9a25';
  g.fillRect(0, 0, w, h);
  const tones = ['#4c8519', '#74b12f', '#86c03a', '#568f1f', '#69a62a', '#437814'];
  for (let i = 0; i < 9000; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    g.strokeStyle = tones[(rnd() * tones.length) | 0];
    g.globalAlpha = 0.55;
    g.lineWidth = 1 + rnd() * 1.4;
    const dx = (rnd() - 0.5) * 9;
    const dy = 5 + rnd() * 12;
    for (const ox of [0, -w]) for (const oy of [0, -h]) {
      g.beginPath();
      g.moveTo(x + ox, y + oy);
      g.lineTo(x + ox + dx, y + oy + dy);
      g.stroke();
    }
  }
}, { repeat: [46, 46] }));

export const woodTexture = () => once('wood', () => canvasTexture(1024, 512, (g, w, h) => {
  const rnd = mulberry(4);
  g.fillStyle = '#c99a62';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const y = rnd() * h;
    g.strokeStyle = rnd() > 0.5 ? '#a9763f' : '#dcb27a';
    g.globalAlpha = 0.1 + rnd() * 0.28;
    g.lineWidth = 0.6 + rnd() * 2.4;
    const f = 1 + rnd() * 2;
    const amp = 2 + rnd() * 8;
    const ph = rnd() * 6;
    g.beginPath();
    for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin((x / w) * f * 6.28 + ph) * amp);
    g.stroke();
  }
}, { repeat: [1, 1] }));

export const speckle = () => once('speckle', () => canvasTexture(128, 128, (g, w, h) => {
  const im = g.createImageData(w, h);
  const rnd = mulberry(12);
  for (let i = 0; i < im.data.length; i += 4) {
    const v = 110 + rnd() * 60;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
    im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}, { srgb: false, repeat: [3, 3] }));
