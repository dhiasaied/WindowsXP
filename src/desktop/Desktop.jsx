import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import Window from './Window.jsx';
import Taskbar from './Taskbar.jsx';
import Dialog from './Dialog.jsx';
import { MenuList } from './MenuBar.jsx';
import { useDesktop } from '../store/desktop.js';
import { WALL_COLORS } from '../scene/screenPainter.js';
import '../styles/desktop.css';

const ICONS = [
  ['computer', 'computer', 'My Computer'],
  ['browser', 'globe', 'Internet Explorer'],
  ['mines', 'mine', 'Minesweeper'],
  ['notepad', 'notepad', 'Notepad'],
  ['player', 'player', 'Media Player'],
  ['paint', 'paint', 'Paint'],
];

export default function Desktop() {
  const windows = useDesktop((s) => s.windows);
  const prefs = useDesktop((s) => s.prefs);
  const binFull = useDesktop((s) => s.files.some((f) => f.bin));
  const { open, toggleStart } = useDesktop.getState();
  const [picked, setPicked] = useState([]);
  const [box, setBox] = useState(null);
  const [menu, setMenu] = useState(null);
  const root = useRef();

  useEffect(() => {
    if (!menu) return undefined;
    const away = (e) => { if (!e.target.closest('.context')) setMenu(null); };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [menu]);

  // Keep every window reachable when the browser is resized.
  useEffect(() => {
    const fit = () => useDesktop.setState((s) => ({ windows: s.windows.map((w) => ({ ...w, x: Math.min(w.x, Math.max(0, innerWidth - 120)), y: Math.min(w.y, Math.max(0, innerHeight - 110)) })) }));
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, []);

  const lasso = (e) => {
    if (!e.target.classList.contains('surface')) return;
    setPicked([]);
    if (e.button !== 0 || e.pointerType === 'touch') return;
    const x0 = e.clientX;
    const y0 = e.clientY;
    const move = (ev) => {
      const r = { left: Math.min(x0, ev.clientX), top: Math.min(y0, ev.clientY), width: Math.abs(ev.clientX - x0), height: Math.abs(ev.clientY - y0) };
      setBox(r);
      setPicked([...root.current.querySelectorAll('.shortcut')].filter((n) => {
        const b = n.getBoundingClientRect();
        return b.left < r.left + r.width && b.right > r.left && b.top < r.top + r.height && b.bottom > r.top;
      }).map((n) => n.dataset.app));
    };
    const up = () => { setBox(null); removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
  };

  const shortcut = ([app, icon, label], props) => (
    <button
      key={label} type="button" data-app={label} className={`shortcut${picked.includes(label) ? ' is-picked' : ''}${app === 'bin' ? ' at-end' : ''}`}
      onClick={(e) => { if (e.nativeEvent.pointerType === 'touch' || e.detail === 0) open(props ? 'computer' : app, props); else setPicked([label]); }}
      onDoubleClick={(e) => { if (e.nativeEvent.pointerType !== 'touch') open(props ? 'computer' : app, props); }}
    >
      <Icon name={icon} size={44} /><span>{label}</span>
    </button>
  );

  const stack = new Map(windows.map((w, i) => [w.id, i + 1]));
  const wall = prefs.wallpaper === 'hill' ? { backgroundImage: 'url(/wallpaper.jpg)' } : { backgroundColor: WALL_COLORS[prefs.wallpaper] };
  return (
    <div className={`desktop theme-${prefs.theme}`} ref={root}>
      <main
        className="surface" style={wall} onPointerDown={lasso}
        onContextMenu={(e) => { if (!e.target.classList.contains('surface')) return; e.preventDefault(); setMenu({ left: Math.min(e.clientX, innerWidth - 200), top: Math.min(e.clientY, innerHeight - 200) }); }}
      >
        <h1 className="sr-only">WindowsXP desktop</h1>
        {ICONS.map((i) => shortcut(i))}
        {shortcut(['bin', binFull ? 'binfull' : 'bin', 'Recycle Bin'], { path: 'bin' })}
        {box && <i className="lasso" style={box} />}
        {/* Stable order, so stacking never remounts a window. */}
        {[...windows].sort((a, b) => a.id - b.id).map((w) => <Window key={w.id} win={w} z={stack.get(w.id)} />)}
        {menu && (
          <div className="context">
            <MenuList style={menu} done={() => setMenu(null)} items={[
              { label: 'New Text Document', run: () => open('notepad') },
              { label: 'New Picture', run: () => open('paint') },
              '-',
              { label: 'Show Desktop', run: () => useDesktop.getState().minimizeAll() },
              { label: 'Start Menu', run: () => toggleStart(true) },
              '-',
              { label: 'Properties', run: () => open('display') },
            ]} />
          </div>
        )}
      </main>
      <Taskbar />
      <Dialog />
    </div>
  );
}
