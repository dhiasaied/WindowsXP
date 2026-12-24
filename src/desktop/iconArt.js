/*
 * Every icon is an original drawing on a 48 x 48 grid.
 * The same SVG source is used by the page (<Icon>) and by the canvas on the 3D monitor (drawIcon).
 */
const lg = (id, a, b, v = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const folderBody = (inner = '') => `<defs>${lg('f', '#fff0a8', '#efb52e')}</defs><path d="M4 12q0-3 3-3h11l4 5h19q3 0 3 3v20H4z" fill="#d99a1c"/><path d="M4 18h40v19q0 3-3 3H7q-3 0-3-3z" fill="url(#f)" stroke="#b67d10"/>${inner}`;
const page = (inner, c = '#fff') => `<path d="M10 4h20l9 9v31H10z" fill="${c}" stroke="#6f83a8" stroke-width="1.5"/><path d="M30 4v9h9z" fill="#c9d6ec" stroke="#6f83a8" stroke-width="1.5"/>${inner}`;
const badge = (a, b, inner) => `<defs>${lg('q', a, b)}</defs><rect x="3" y="3" width="42" height="42" rx="9" fill="url(#q)" stroke="#fff" stroke-width="2.5"/>${inner}`;

export const ART = {
  flag: '<rect x="3" y="4" width="42" height="40" rx="7" fill="#fff"/><path d="M7 12q0-4 4-4h12v15H7z" fill="#2f7fe6"/><path d="M25 8h12q4 0 4 4v11H25z" fill="#8cc4f7"/><circle cx="33.500" cy="15.500" r="4.500" fill="#ffd23c"/><path d="M7 25h16v15H11q-4 0-4-4z" fill="#6cb52d"/><path d="M25 25h16v11q0 4-4 4H25z" fill="#3f8a1c"/>',
  computer: `<defs>${lg('c', '#f6f3ea', '#c3bca8')}${lg('s', '#8fd0ff', '#1d62cf')}</defs><rect x="4" y="4" width="34" height="28" rx="3" fill="url(#c)" stroke="#7d7866"/><rect x="8" y="8" width="26" height="19" rx="1.500" fill="url(#s)"/><path d="M8 27v-5q8-6 15-2 6 3 11-1v8z" fill="#69b32b"/><path d="M15 32h12l2 5H13z" fill="#a9a390"/><rect x="6" y="37" width="30" height="7" rx="1.500" fill="url(#c)" stroke="#7d7866"/><rect x="39" y="12" width="7" height="32" rx="1.500" fill="url(#c)" stroke="#7d7866"/><circle cx="42.500" cy="38" r="1.500" fill="#3fc24a"/>`,
  globe: `<defs>${lg('g', '#9fdcff', '#1457c8')}</defs><circle cx="24" cy="24" r="17" fill="url(#g)" stroke="#0d3f96" stroke-width="1.500"/><path d="M15 12q8-3 10 2t-4 7-9 5q-6-3-4-8zM28 25q8-3 11 0-1 9-9 13-5-7-2-13z" fill="#62b638"/><path d="M4 32q3 8 20 1T44 13q2-6-6-5" fill="none" stroke="#f6b321" stroke-width="3.500" stroke-linecap="round"/>`,
  mine: `<g stroke="#2a2e38" stroke-width="3.500" stroke-linecap="round"><path d="M24 4v40M4 24h40M10 10l28 28M38 10 10 38"/></g><defs>${lg('m', '#6d768a', '#1c202a')}</defs><circle cx="24" cy="24" r="13" fill="url(#m)"/><circle cx="19" cy="19" r="4" fill="#fff" opacity=".85"/>`,
  notepad: `<rect x="8" y="7" width="32" height="37" rx="2" fill="#fdfdf6" stroke="#5e7fae" stroke-width="1.500"/><path d="M8 7h32v8H8z" fill="#4d8fdd"/><g stroke="#9db8d8" stroke-width="1.500"><path d="M13 22h22M13 28h22M13 34h15"/></g><g stroke="#3a4a60" stroke-width="2.500" stroke-linecap="round"><path d="M14 4v6M21 4v6M28 4v6M35 4v6"/></g>`,
  player: `<defs>${lg('p', '#ffc264', '#e8651a')}</defs><circle cx="24" cy="24" r="20" fill="url(#p)" stroke="#a5410a" stroke-width="1.500"/><circle cx="24" cy="24" r="14" fill="#fff" opacity=".25"/><path d="M19 14v20l16-10z" fill="#fff"/>`,
  paint: '<path d="M10 20h22l-3 24H13z" fill="#7fb6ec" stroke="#2f5f9a" stroke-width="1.500"/><path d="M10 20h22l-.800 6H10.800z" fill="#b5d8f8"/><g stroke-linecap="round" stroke-width="4"><path d="M17 20 12 7" stroke="#d8372b"/><path d="M21 20V5" stroke="#efb71f"/><path d="M25 20l5-14" stroke="#3f9a34"/></g><path d="M37 6q5 6 5 10a5 5 0 0 1-10 0q0-4 5-10z" fill="#8b46c8"/>',
  bin: `<defs>${lg('b', '#f2f8ff', '#a9c3df')}</defs><path d="M10 13h28l-4 31H14z" fill="url(#b)" stroke="#5f7fa3" stroke-width="1.500"/><ellipse cx="24" cy="13" rx="15" ry="4.500" fill="#dceafa" stroke="#5f7fa3" stroke-width="1.500"/><path d="M18 24a7 7 0 0 1 12-1M30 34a7 7 0 0 1-12-1" fill="none" stroke="#3f9a34" stroke-width="3"/><path d="M32 18v7h-7zM16 39v-7h7z" fill="#3f9a34"/>`,
  binfull: `<defs>${lg('b', '#f2f8ff', '#a9c3df')}</defs><path d="M14 13 17 3l9 4 7-3 3 9z" fill="#fff" stroke="#8a9bb0"/><path d="M10 13h28l-4 31H14z" fill="url(#b)" stroke="#5f7fa3" stroke-width="1.500"/><path d="M18 24a7 7 0 0 1 12-1M30 34a7 7 0 0 1-12-1" fill="none" stroke="#3f9a34" stroke-width="3"/><path d="M32 18v7h-7zM16 39v-7h7z" fill="#3f9a34"/>`,
  folder: folderBody(),
  documents: folderBody('<path d="M15 14h15l5 5v15H15z" fill="#fff" stroke="#6f83a8"/><path d="M19 22h12M19 27h12" stroke="#7fa0d0" stroke-width="2"/>'),
  picture: page('<path d="M14 18h21v18H14z" fill="#8cc6f5"/><path d="M14 36v-6q8-7 21 0v6z" fill="#5da82a"/><circle cx="30" cy="23" r="2.500" fill="#ffd23c"/>'),
  text: page('<g stroke="#7f95b8" stroke-width="2"><path d="M15 20h19M15 26h19M15 32h19M15 38h11"/></g>'),
  drive: `<defs>${lg('d', '#eef1f4', '#9aa4b0')}</defs><path d="M4 26 14 12h22l8 14z" fill="#dfe4ea" stroke="#68727e"/><path d="M4 26h40v10q0 2-2 2H6q-2 0-2-2z" fill="url(#d)" stroke="#68727e"/><circle cx="38" cy="32" r="2" fill="#3fc24a"/><path d="M9 32h16" stroke="#68727e" stroke-width="2"/>`,
  disc: `<defs>${lg('d', '#f4fbff', '#a9b9d8', 0)}</defs><circle cx="24" cy="24" r="20" fill="url(#d)" stroke="#6d7c98"/><path d="M24 24 40 12a20 20 0 0 1 4 9z" fill="#ffb3d1" opacity=".7"/><path d="M24 24 8 36a20 20 0 0 1-4-9z" fill="#b4f0c0" opacity=".8"/><circle cx="24" cy="24" r="6" fill="#e9eef6" stroke="#6d7c98"/><circle cx="24" cy="24" r="2.500" fill="#5f6d86"/>`,
  display: `<defs>${lg('s', '#8fd0ff', '#1d62cf')}</defs><rect x="4" y="6" width="40" height="28" rx="3" fill="#dcd7c8" stroke="#7d7866"/><rect x="8" y="10" width="32" height="20" fill="url(#s)"/><path d="M8 30v-5q12-8 32-1v6z" fill="#69b32b"/><path d="M16 42h16l-3-8H19z" fill="#b9b3a2" stroke="#7d7866"/>`,
  shield: `<defs>${lg('h', '#ff8d6e', '#c01f12')}</defs><path d="M24 3q9 6 18 6 1 24-18 36Q5 33 6 9q9 0 18-6z" fill="url(#h)" stroke="#fff" stroke-width="2.500"/><path d="m16 16 16 16M32 16 16 32" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  shieldok: `<defs>${lg('h', '#8fe07a', '#2b8a22')}</defs><path d="M24 3q9 6 18 6 1 24-18 36Q5 33 6 9q9 0 18-6z" fill="url(#h)" stroke="#fff" stroke-width="2.500"/><path d="m14 24 8 8 13-16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  volume: '<path d="M6 18h8L26 8v32L14 30H6z" fill="#f3f6fb" stroke="#38475e" stroke-width="2"/><path d="M32 17q5 7 0 14M37 11q10 13 0 26" fill="none" stroke="#f3f6fb" stroke-width="3" stroke-linecap="round"/>',
  mute: '<path d="M6 18h8L26 8v32L14 30H6z" fill="#f3f6fb" stroke="#38475e" stroke-width="2"/><path d="m31 18 12 12M43 18 31 30" stroke="#ff6a55" stroke-width="4" stroke-linecap="round"/>',
  power: badge('#ff9a78', '#c4290f', '<path d="M24 11v13" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/><path d="M16 16a12 12 0 1 0 16 0" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>'),
  stand: badge('#ffd977', '#e08a10', '<circle cx="24" cy="12" r="4" fill="#fff"/><path d="M24 17v12m0 0-6 10m6-10 6 10M15 23l9-4 9 4" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  user: badge('#9fd4ff', '#3f8ce0', '<path d="M24 26v14" stroke="#2f7d1c" stroke-width="3.500"/><path d="M24 37q8-1 9-8-8 0-9 8z" fill="#4da32a"/><g fill="#fff"><circle cx="24" cy="10" r="5"/><circle cx="31" cy="15" r="5"/><circle cx="29" cy="23" r="5"/><circle cx="19" cy="23" r="5"/><circle cx="17" cy="15" r="5"/></g><circle cx="24" cy="17" r="5" fill="#ffd23c"/>'),
  back: '<circle cx="24" cy="24" r="20" fill="#3fa73a" stroke="#fff" stroke-width="2.500"/><path d="M27 13 16 24l11 11M17 24h16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  forward: '<circle cx="24" cy="24" r="20" fill="#3fa73a" stroke="#fff" stroke-width="2.500"/><path d="m21 13 11 11-11 11M31 24H15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  up: folderBody('<path d="M24 36V23m0 0-6 6m6-6 6 6" stroke="#2f8a22" stroke-width="4.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  home: '<path d="M5 25 24 7l19 18" fill="none" stroke="#c4452b" stroke-width="5" stroke-linejoin="round"/><path d="M10 24 24 11l14 13v18H10z" fill="#fff2cf" stroke="#9a7a3a"/><path d="M20 29h9v13h-9z" fill="#4d8fdd"/>',
  reload: '<rect x="7" y="4" width="34" height="40" rx="3" fill="#fff" stroke="#6f83a8" stroke-width="1.500"/><path d="M16 22a9 9 0 0 1 15-4M32 27a9 9 0 0 1-15 4" fill="none" stroke="#3fa73a" stroke-width="4"/><path d="M34 11v10H24zM14 38V28h10z" fill="#3fa73a"/>',
};

export const svg = (name) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96">${ART[name] || ART.text}</svg>`;
export const iconUrl = (name) => `data:image/svg+xml,${encodeURIComponent(svg(name))}`;

const images = new Map();
const image = (name) => {
  if (!images.has(name)) {
    const im = new Image();
    im.src = iconUrl(name);
    images.set(name, im);
  }
  return images.get(name);
};
export const iconsReady = () => Promise.all(['flag', 'computer', 'globe', 'mine', 'notepad', 'player', 'paint', 'bin', 'folder', 'drive', 'disc', 'picture', 'display'].map((n) => image(n).decode().catch(() => {})));
export function drawIcon(g, name, x, y, size) {
  const im = image(name);
  if (im.complete && im.naturalWidth) g.drawImage(im, x, y, size, size);
}
