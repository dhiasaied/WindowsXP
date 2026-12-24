import { drawIcon, iconsReady } from '../desktop/iconArt.js';
import { APP_META } from '../data/apps.js';

export const SCREEN = { w: 1024, h: 768 };
const BAR = 36;
const FONT = 'Tahoma, Verdana, "DejaVu Sans", sans-serif';

const wallpaper = new Image();
wallpaper.src = '/wallpaper.jpg';
export const wallpaperReady = new Promise((ok) => { wallpaper.onload = ok; wallpaper.onerror = ok; });

export const WALL_COLORS = { sea: '#3a6ea5', dusk: '#5a4a7d' };

function cover(g, img, w, h) {
  if (!img.naturalWidth) return;
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  g.drawImage(img, (w - img.naturalWidth * s) / 2, (h - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
}

const THEMES = { blue: ['#245edb', '#3f8cf3', '#0a3fc4'], olive: ['#8a9a5b', '#b5c48a', '#6c7a42'], silver: ['#9a9ab4', '#d3d3e2', '#77779a'] };

function frame(g, win, x, y, w, h, active, theme) {
  const [base, light, dark] = THEMES[theme] || THEMES.blue;
  g.globalAlpha = active ? 1 : 0.92;
  g.fillStyle = dark;
  g.beginPath();
  g.roundRect(x, y, w, h, [9, 9, 0, 0]);
  g.fill();
  const t = g.createLinearGradient(0, y, 0, y + 30);
  t.addColorStop(0, light);
  t.addColorStop(0.2, base);
  t.addColorStop(1, base);
  g.fillStyle = t;
  g.beginPath();
  g.roundRect(x + 1, y + 1, w - 2, 30, [8, 8, 0, 0]);
  g.fill();
  g.fillStyle = '#e4553a';
  g.beginPath();
  g.roundRect(x + w - 28, y + 6, 21, 20, 3);
  g.fill();
  g.strokeStyle = '#fff';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(x + w - 22, y + 11); g.lineTo(x + w - 13, y + 21);
  g.moveTo(x + w - 13, y + 11); g.lineTo(x + w - 22, y + 21);
  g.stroke();
  drawIcon(g, APP_META[win.app].icon, x + 7, y + 6, 20);
  g.fillStyle = '#fff';
  g.font = `bold 16px "Trebuchet MS", ${FONT}`;
  g.fillText(win.title, x + 33, y + 22, w - 70);
  g.globalAlpha = 1;
  return [x + 4, y + 31, w - 8, h - 35];
}

function content(g, win, x, y, w, h) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = '#fff';
  g.fillRect(x, y, w, h);
  const menu = () => { g.fillStyle = '#ece9d8'; g.fillRect(x, y, w, 24); g.fillStyle = '#222'; g.font = `15px ${FONT}`; g.fillText('File   Edit   View   Help', x + 9, y + 17); };
  if (win.app === 'notepad') {
    menu();
    g.fillStyle = '#111';
    g.font = `24px "Lucida Console", "Courier New", monospace`;
    const cols = Math.max(8, Math.floor((w - 24) / 14.5));
    const lines = String(win.props?.text ?? '').split('\n').flatMap((l) => l.match(new RegExp(`.{1,${cols}}`, 'g')) || ['']);
    const room = Math.floor((h - 40) / 31);
    lines.slice(-room).forEach((l, i, a) => g.fillText(l + (i === a.length - 1 && win.caret ? '|' : ''), x + 12, y + 56 + i * 31));
  } else if (win.app === 'mines') {
    g.fillStyle = '#c0c0c0';
    g.fillRect(x, y, w, h);
    const n = 9;
    const s = Math.min((w - 20) / n, (h - 70) / n);
    for (let i = 0; i < n * n; i++) {
      const cx = x + (w - s * n) / 2 + (i % n) * s;
      const cy = y + 60 + ((i / n) | 0) * s;
      g.fillStyle = '#fff'; g.fillRect(cx, cy, s, s);
      g.fillStyle = '#808080'; g.fillRect(cx + 2, cy + 2, s - 2, s - 2);
      g.fillStyle = '#c0c0c0'; g.fillRect(cx + 2, cy + 2, s - 4, s - 4);
    }
  } else if (win.app === 'player') {
    g.fillStyle = '#2a3142';
    g.fillRect(x, y, w, h);
    for (let i = 0; i < 16; i++) { const b = 10 + Math.abs(Math.sin(i * 1.7)) * h * 0.3; g.fillStyle = '#5fe08a'; g.fillRect(x + 14 + i * ((w - 28) / 16), y + h * 0.45 - b, (w - 28) / 16 - 3, b); }
  } else {
    menu();
    if (win.app === 'computer') { g.fillStyle = '#7ba2e7'; g.fillRect(x, y + 24, w * 0.3, h); ['folder', 'folder', 'drive', 'disc'].forEach((ic, i) => drawIcon(g, ic, x + w * (i % 2 ? 0.68 : 0.36), y + 54 + ((i / 2) | 0) * 90, 52)); }
    if (win.app === 'browser') { g.fillStyle = '#dbe8fb'; g.fillRect(x, y + 24, w, 60); }
  }
  g.restore();
}

/** Paints what the 3D monitor shows, from the same state the real desktop uses. */
export function paintScreen(g, s) {
  const { w, h } = SCREEN;
  g.textBaseline = 'alphabetic';
  if (s.phase === 'off') { g.fillStyle = '#07090b'; g.fillRect(0, 0, w, h); return; }
  if (s.phase === 'boot') {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    drawIcon(g, 'flag', w / 2 - 60, h / 2 - 150, 120);
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.font = 'bold 54px "Franklin Gothic Medium", "Libre Franklin Variable", Arial, sans-serif';
    g.fillText('WindowsXP', w / 2, h / 2 + 40);
    g.textAlign = 'left';
    return;
  }
  g.fillStyle = WALL_COLORS[s.wallpaper] || '#5a9ae6';
  g.fillRect(0, 0, w, h);
  if (s.wallpaper === 'hill') cover(g, wallpaper, w, h);
  g.font = `16px ${FONT}`;
  ['computer', 'globe', 'mine', 'notepad', 'player', 'paint'].forEach((ic, i) => {
    drawIcon(g, ic, 34, 26 + i * 104, 52);
    const label = ['My Computer', 'Internet Explorer', 'Minesweeper', 'Notepad', 'Media Player', 'Paint'][i];
    g.textAlign = 'center';
    g.fillStyle = 'rgba(0,0,0,.65)';
    g.fillText(label, 61, 99 + i * 104, 116);
    g.fillStyle = '#fff';
    g.fillText(label, 60, 97 + i * 104, 116);
    g.textAlign = 'left';
  });
  drawIcon(g, 'bin', w - 92, h - 150, 52);

  const kx = w / s.vw;
  const ky = (h - BAR) / Math.max(1, s.vh - 30);
  const k = Math.min(kx, ky);
  s.windows.filter((win) => !win.min).forEach((win) => {
    const ww = win.max ? w : Math.min(w - 20, (win.w || 360) * k);
    const hh = win.max ? h - BAR : Math.min(h - BAR - 10, (win.h || 420) * k);
    const x = win.max ? 0 : Math.max(0, Math.min(w - ww, win.x * kx));
    const y = win.max ? 0 : Math.max(0, Math.min(h - BAR - hh, win.y * ky));
    content(g, win, ...frame(g, win, x, y, ww, hh, win === s.windows.at(-1), s.theme));
  });

  const [base, light, dark] = THEMES[s.theme] || THEMES.blue;
  const bar = g.createLinearGradient(0, h - BAR, 0, h);
  bar.addColorStop(0, light); bar.addColorStop(0.14, base); bar.addColorStop(0.9, base); bar.addColorStop(1, dark);
  g.fillStyle = bar;
  g.fillRect(0, h - BAR, w, BAR);
  g.fillStyle = '#3c9a3b';
  g.beginPath();
  g.roundRect(0, h - BAR, 118, BAR, [0, 12, 12, 0]);
  g.fill();
  drawIcon(g, 'flag', 12, h - BAR + 6, 24);
  g.fillStyle = '#fff';
  g.font = 'italic bold 23px "Franklin Gothic Medium", "Libre Franklin Variable", Arial, sans-serif';
  g.fillText('start', 44, h - 11);
  g.font = `16px ${FONT}`;
  s.windows.slice().sort((a, b) => a.id - b.id).slice(0, 5).forEach((win, i) => {
    g.fillStyle = win === s.windows.at(-1) && !win.min ? dark : light;
    g.beginPath(); g.roundRect(128 + i * 146, h - BAR + 4, 140, BAR - 7, 3); g.fill();
    g.fillStyle = '#fff';
    g.fillText(win.title, 138 + i * 146, h - 13, 122);
  });
  g.fillStyle = '#18a0e8';
  g.fillRect(w - 104, h - BAR, 104, BAR);
  g.fillStyle = '#fff';
  g.fillText(s.time, w - 88, h - 13);

  if (s.cursor) {
    const [cx, cy] = s.cursor;
    g.beginPath();
    [[0, 0], [0, 27], [6.5, 21.5], [11, 31], [15.5, 29], [11, 19.8], [19.5, 19]].forEach(([a, b], i) => (i ? g.lineTo(cx + a, cy + b) : g.moveTo(cx, cy)));
    g.closePath();
    g.fillStyle = '#fff'; g.fill();
    g.strokeStyle = '#000'; g.lineWidth = 1.6; g.stroke();
  }
}

export const iconsReadyAndWallpaper = () => Promise.all([iconsReady(), wallpaperReady]);
