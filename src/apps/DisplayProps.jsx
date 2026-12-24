import { useState } from 'react';
import { useDesktop } from '../store/desktop.js';
import { WALL_COLORS } from '../scene/screenPainter.js';

const WALLS = { hill: 'The hill', sea: 'Plain blue', dusk: 'Plain violet' };
const THEMES = { blue: 'Blue', olive: 'Olive green', silver: 'Silver' };

export default function DisplayProps({ close }) {
  const prefs = useDesktop((s) => s.prefs);
  const setPrefs = useDesktop((s) => s.setPrefs);
  const [draft, setDraft] = useState(prefs);
  const pick = (k) => (e) => setDraft({ ...draft, [k]: e.target.value });
  return (
    <div className="props">
      <div className={`preview theme-${draft.theme}`}>
        <div style={draft.wallpaper === 'hill' ? { backgroundImage: 'url(/wallpaper.jpg)' } : { background: WALL_COLORS[draft.wallpaper] }}><span className="pv-win"><i /></span><span className="pv-bar"><i /></span></div>
      </div>
      <label>Background<select value={draft.wallpaper} onChange={pick('wallpaper')}>{Object.entries(WALLS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
      <label>Colour scheme<select value={draft.theme} onChange={pick('theme')}>{Object.entries(THEMES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
      <div className="dialog-btns">
        <button type="button" className="btn" onClick={() => { setPrefs(draft); close(); }}>OK</button>
        <button type="button" className="btn" onClick={close}>Cancel</button>
        <button type="button" className="btn" disabled={draft.theme === prefs.theme && draft.wallpaper === prefs.wallpaper} onClick={() => setPrefs(draft)}>Apply</button>
      </div>
    </div>
  );
}
