import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';
import { useDesktop } from '../store/desktop.js';
import { leaveDesktop } from '../lib/transitions.js';

const LEFT = [
  ['browser', 'globe', 'Internet Explorer', 'Pages from the hill'],
  ['notepad', 'notepad', 'Notepad', 'Write and save notes'],
  ['mines', 'mine', 'Minesweeper'],
  ['paint', 'paint', 'Paint'],
  ['player', 'player', 'Media Player'],
];

export default function StartMenu() {
  const { open, toggleStart, ask } = useDesktop.getState();
  const ref = useRef();
  useEffect(() => {
    const away = (e) => { if (!ref.current.contains(e.target) && !e.target.closest('.start')) toggleStart(false); };
    const esc = (e) => { if (e.key === 'Escape') toggleStart(false); };
    document.addEventListener('pointerdown', away, true);
    document.addEventListener('keydown', esc);
    ref.current.querySelector('button').focus({ preventScroll: true });
    return () => { document.removeEventListener('pointerdown', away, true); document.removeEventListener('keydown', esc); };
  }, [toggleStart]);
  const right = [
    ['documents', 'My Documents', () => open('computer', { path: 'documents' })],
    ['picture', 'My Pictures', () => open('computer', { path: 'pictures' })],
    ['computer', 'My Computer', () => open('computer')],
    ['bin', 'Recycle Bin', () => open('computer', { path: 'bin' })],
    '-',
    ['display', 'Display Properties', () => open('display')],
    ['computer', 'System Properties', () => open('system')],
  ];
  return (
    <nav className="startmenu" ref={ref} aria-label="Start menu">
      <header><Icon name="user" size={46} />Guest</header>
      <div className="sm-cols">
        <div className="sm-left">
          {LEFT.map(([app, icon, name, hint]) => (
            <button key={app} type="button" onClick={() => open(app)}><Icon name={icon} size={30} /><span><b>{name}</b>{hint && <small>{hint}</small>}</span></button>
          ))}
        </div>
        <div className="sm-right">
          {right.map((r, i) => (r === '-' ? <hr key={i} /> : <button key={r[1]} type="button" onClick={r[2]}><Icon name={r[0]} size={22} />{r[1]}</button>))}
        </div>
      </div>
      <footer>
        <button type="button" onClick={() => { toggleStart(false); leaveDesktop(false); }}><Icon name="stand" size={24} />Stand Up</button>
        <button type="button" onClick={() => {
          toggleStart(false);
          ask({
            title: 'Turn off computer', icon: 'power', text: 'Turn the computer off and go back to the hill? Open windows will close. Saved files are kept.',
            buttons: [{ label: 'Turn Off', run: () => leaveDesktop(true) }, { label: 'Cancel' }],
          });
        }}><Icon name="power" size={24} />Turn Off Computer</button>
      </footer>
    </nav>
  );
}
