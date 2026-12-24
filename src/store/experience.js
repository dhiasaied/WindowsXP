import { create } from 'zustand';

/**
 * Which part of the experience is on screen.
 * mode: story (scrolling the hill) -> flying (camera moving) -> desktop (inside the monitor)
 */
export const useExperience = create((set) => ({
  mode: 'story',
  ready: false,
  chapter: 0,
  power: true, // the 3D monitor
  booted: false, // the desktop has started once this visit
  caseOpen: null, // null follows the scroll, true or false is the visitor's own choice
  part: null,
  typed: '',
  disc: null, // index of the disc in the drive
  set,
}));

/** Per-frame values. Kept outside React so scrolling never re-renders the tree. */
export const live = {
  progress: 0,
  enter: 0,
  pointer: { x: 0, y: 0 },
  keys: new Map(),
  partNodes: {},
};

export function typeKey(key) {
  useExperience.setState((s) => {
    if (key === 'Backspace') return { typed: s.typed.slice(0, -1) };
    if (key === 'Enter') return { typed: `${s.typed}\n`.slice(-400) };
    return key.length === 1 ? { typed: (s.typed + key).slice(-400) } : s;
  });
}
