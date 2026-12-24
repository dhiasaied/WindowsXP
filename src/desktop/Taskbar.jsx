import { useEffect, useState, useSyncExternalStore } from 'react';
import Icon from './Icon.jsx';
import StartMenu from './StartMenu.jsx';
import { APP_META } from '../data/apps.js';
import { isActive, useDesktop } from '../store/desktop.js';
import { sound } from '../lib/audio.js';

export function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 5000); return () => clearInterval(id); }, []);
  return <time dateTime={now.toISOString()} title={now.toLocaleDateString('en-US', { dateStyle: 'full' })}>{now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</time>;
}

export const useSound = () => useSyncExternalStore(sound.subscribe, sound.get);

export function MuteButton() {
  const { muted } = useSound();
  return (
    <button type="button" className="tray-btn" aria-pressed={muted} aria-label={muted ? 'Turn sound on' : 'Mute sound'} title={muted ? 'Sound is off' : 'Sound is on'} onClick={() => sound.mix({ muted: !muted })}>
      <Icon name={muted ? 'mute' : 'volume'} />
    </button>
  );
}

function Balloon() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem('windowsxp.balloon')) return undefined;
    const id = setTimeout(() => setShow(true), 4200);
    return () => clearTimeout(id);
  }, []);
  const dismiss = () => { sessionStorage.setItem('windowsxp.balloon', '1'); setShow(false); };
  if (!show) return null;
  return (
    <div className="balloon" role="status">
      <button type="button" className="balloon-main" onClick={() => { dismiss(); useDesktop.getState().open('browser', { url: 'hill://safety' }); }}>
        <b><Icon name="shield" /> Your computer might be at risk</b>
        <span>It is standing in a field, and it may rain.</span>
        <span>Click this balloon to fix this problem.</span>
      </button>
      <button type="button" className="balloon-x" aria-label="Close" onClick={dismiss}>×</button>
    </div>
  );
}

export default function Taskbar() {
  const windows = useDesktop((s) => s.windows);
  const startOpen = useDesktop((s) => s.startOpen);
  const { toggleStart, focus, minimize } = useDesktop.getState();
  const order = [...windows].sort((a, b) => a.id - b.id);
  return (
    <>
      {startOpen && <StartMenu />}
      <footer className="taskbar">
        <button type="button" className={`start${startOpen ? ' is-open' : ''}`} aria-expanded={startOpen} onClick={() => toggleStart()}><Icon name="flag" size={20} />start</button>
        <div className="tasks">
          {order.map((w) => (
            <button key={w.id} type="button" className={isActive({ windows }, w.id) ? 'is-active' : ''} title={w.title} onClick={() => (isActive({ windows }, w.id) ? minimize(w.id) : focus(w.id))}>
              <Icon name={APP_META[w.app].icon} /><span>{w.title}</span>
            </button>
          ))}
        </div>
        <div className="tray"><MuteButton /><Icon name="shield" /><Clock /><Balloon /></div>
      </footer>
    </>
  );
}
