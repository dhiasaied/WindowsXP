import { create } from 'zustand';
import { APP_META } from '../data/apps.js';

const KEY = 'windowsxp.files.v1';
const PREFS = 'windowsxp.prefs.v1';

const seed = [
  {
    id: 'readme', name: 'Read me.txt', type: 'text', bin: false, modified: Date.UTC(2001, 9, 25, 9),
    data: 'Welcome to the hill.\n\nEverything on this desktop works.\n\n- Notepad saves into My Documents.\n- Paint saves pictures there too.\n- Files you delete wait in the Recycle Bin.\n- Your files stay in this browser. Nothing is uploaded.\n\nTo go back outside, open the start menu and choose Stand Up.',
  },
];

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

let nextId = 1;
const stored = read(KEY, seed);

export const useDesktop = create((set, get) => ({
  windows: [],
  files: Array.isArray(stored) ? stored : seed,
  prefs: { theme: 'blue', wallpaper: 'hill', ...read(PREFS, {}) },
  startOpen: false,
  dialog: null, // { title, text, icon, buttons: [{ label, run }] }

  open(app, props = {}) {
    const meta = APP_META[app];
    const { windows } = get();
    const twin = meta.single && windows.find((w) => w.app === app);
    if (twin) {
      set({ windows: [...windows.filter((w) => w !== twin), { ...twin, min: false, props: { ...twin.props, ...props } }], startOpen: false });
      return twin.id;
    }
    const vw = innerWidth;
    const vh = innerHeight - 34;
    const small = vw < 720;
    const w = Math.min(meta.w, vw - 8);
    const h = Math.min(meta.h, vh - 8);
    const n = windows.length % 6;
    const id = nextId++;
    const win = {
      id, app, props, title: meta.title, w, h,
      x: Math.max(4, Math.min(vw - w - 4, small ? 4 : Math.round((vw - w) * 0.42) + n * 26 - 40)),
      y: Math.max(0, Math.min(vh - h, small ? 4 : Math.round((vh - h) * 0.32) + n * 26 - 30)),
      min: false,
      max: small && meta.resize !== false,
    };
    set({ windows: [...windows, win], startOpen: false });
    return id;
  },
  patch: (id, p) => set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, ...p } : w)) })),
  focus: (id) => set((s) => {
    const w = s.windows.find((x) => x.id === id);
    if (!w || (s.windows.at(-1) === w && !w.min)) return { startOpen: false };
    return { windows: [...s.windows.filter((x) => x !== w), { ...w, min: false }], startOpen: false };
  }),
  minimize: (id) => set((s) => {
    const w = s.windows.find((x) => x.id === id);
    return w ? { windows: [{ ...w, min: true }, ...s.windows.filter((x) => x !== w)] } : s;
  }),
  close: (id) => set((s) => ({ windows: s.windows.filter((w) => w.id !== id) })),
  minimizeAll: () => set((s) => ({ windows: s.windows.map((w) => ({ ...w, min: true })), startOpen: false })),
  toggleStart: (v) => set((s) => ({ startOpen: v ?? !s.startOpen })),
  ask: (dialog) => set({ dialog }),

  setPrefs: (p) => {
    const prefs = { ...get().prefs, ...p };
    write(PREFS, prefs);
    set({ prefs });
  },

  /** Returns the saved file, or null when the browser has no room left. */
  saveFile({ id, name, type, data }) {
    const files = get().files;
    const file = { id: id ?? `f${Date.now().toString(36)}${files.length}`, name, type, data, bin: false, modified: Date.now() };
    const next = [...files.filter((f) => f.id !== file.id), file];
    if (!write(KEY, next)) return null;
    set({ files: next });
    return file;
  },
  setBin(id, bin) { get().commit(get().files.map((f) => (f.id === id ? { ...f, bin } : f))); },
  rename(id, name) { get().commit(get().files.map((f) => (f.id === id ? { ...f, name } : f))); },
  emptyBin() { get().commit(get().files.filter((f) => !f.bin)); },
  commit(files) { write(KEY, files); set({ files }); },
}));

export const isActive = (s, id) => s.windows.at(-1)?.id === id && !s.windows.at(-1).min;
