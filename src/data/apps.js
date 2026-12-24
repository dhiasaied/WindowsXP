/** Window defaults for every program. Windows marked auto size themselves; w and h are then only used to place them. Components are attached in src/apps/index.js. */
export const APP_META = {
  computer: { title: 'My Computer', icon: 'computer', w: 780, h: 560 },
  browser: { title: 'Internet Explorer', icon: 'globe', w: 860, h: 600 },
  mines: { title: 'Minesweeper', icon: 'mine', w: 214, h: 316, resize: false, auto: true, single: true },
  notepad: { title: 'Untitled - Notepad', icon: 'notepad', w: 620, h: 440 },
  player: { title: 'Media Player', icon: 'player', w: 350, h: 486, resize: false, auto: true, single: true, bare: true },
  paint: { title: 'untitled - Paint', icon: 'paint', w: 800, h: 580 },
  picture: { title: 'Picture Viewer', icon: 'picture', w: 640, h: 500 },
  display: { title: 'Display Properties', icon: 'display', w: 410, h: 350, resize: false, auto: true, single: true },
  system: { title: 'System Properties', icon: 'computer', w: 410, h: 400, resize: false, auto: true, single: true },
};
