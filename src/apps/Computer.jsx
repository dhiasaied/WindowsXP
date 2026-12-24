import { useEffect, useState } from 'react';
import Icon from '../desktop/Icon.jsx';
import MenuBar from '../desktop/MenuBar.jsx';
import { useDesktop } from '../store/desktop.js';
import { TUNES } from '../data/tunes.js';
import { sound } from '../lib/audio.js';

const PLACES = {
  computer: ['My Computer', 'computer', null],
  documents: ['My Documents', 'documents', 'computer'],
  pictures: ['My Pictures', 'picture', 'documents'],
  drive: ['Local Disk (C:)', 'drive', 'computer'],
  cd: ['CD Drive (D:)', 'disc', 'computer'],
  bin: ['Recycle Bin', 'bin', null],
};

const Task = ({ icon, children, run, off }) => <button type="button" className="tasklink" disabled={off} onClick={run}><Icon name={icon} />{children}</button>;

function Box({ title, children }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="taskbox">
      <button type="button" className="taskhead" aria-expanded={open} onClick={() => setOpen(!open)}>{title}<i className={open ? 'up' : ''} /></button>
      {open && <div>{children}</div>}
    </section>
  );
}

export function openFile(f) {
  const { open } = useDesktop.getState();
  if (f.type === 'image') open('picture', { fileId: f.id });
  else open('notepad', { fileId: f.id, text: f.data });
}

export default function Computer({ path = 'computer', history = [], ahead = [], setProps, setTitle, close }) {
  const files = useDesktop((s) => s.files);
  const { open, setBin, emptyBin, ask, rename } = useDesktop.getState();
  const [picked, setPicked] = useState(null);
  const [icons, setIcons] = useState(true);
  const [title, icon, parent] = PLACES[path];

  useEffect(() => { setTitle(title); }, [title]); // eslint-disable-line react-hooks/exhaustive-deps
  const show = (next) => { setPicked(null); setProps(next); };
  const go = (to) => { if (to && to !== path) show({ path: to, history: [...history, path], ahead: [] }); };
  const back = () => show({ path: history.at(-1), history: history.slice(0, -1), ahead: [path, ...ahead] });
  const forward = () => show({ path: ahead[0], history: [...history, path], ahead: ahead.slice(1) });

  const live = files.filter((f) => !f.bin);
  const list = { documents: live.filter((f) => f.type === 'text'), pictures: live.filter((f) => f.type === 'image'), bin: files.filter((f) => f.bin) }[path] ?? [];
  const file = files.find((f) => f.id === picked);
  const ico = (f) => (f.type === 'image' ? 'picture' : 'text');

  const empty = () => ask({
    title: 'Empty Recycle Bin', icon: 'binfull', text: `Delete ${list.length === 1 ? '1 file' : `${list.length} files`} for good? This cannot be undone.`,
    buttons: [{ label: 'Delete', run: emptyBin }, { label: 'Cancel' }],
  });
  const doRename = () => ask({
    title: 'Rename', icon: ico(file), text: 'New name:', input: file.name,
    buttons: [{ label: 'Rename', run: (v) => v.trim() && rename(file.id, v.trim()) }, { label: 'Cancel' }],
  });

  const place = (to) => <Tile key={to} icon={PLACES[to][1]} label={PLACES[to][0]} run={() => go(to)} />;
  const app = (id, ic, label) => <Tile key={id} icon={ic} label={label} run={() => open(id)} />;

  return (
    <div className="explorer">
      <MenuBar menus={{
        File: [{ label: 'New Text Document', run: () => open('notepad') }, { label: 'New Picture', run: () => open('paint') }, '-', { label: 'Close', run: close }],
        Edit: [{ label: 'Rename', off: !file || file.bin, run: doRename }, { label: 'Delete', off: !file || file.bin, run: () => { setBin(file.id, true); setPicked(null); } }, { label: 'Restore', off: !file?.bin, run: () => { setBin(file.id, false); setPicked(null); } }],
        View: [{ label: 'Tiles', on: icons, run: () => setIcons(true) }, { label: 'Details', on: !icons, run: () => setIcons(false) }],
        Help: [{ label: 'About this computer', run: () => open('system') }],
      }} />
      <div className="toolbar">
        <button type="button" disabled={!history.length} onClick={back}><Icon name="back" size={24} />Back</button>
        <button type="button" disabled={!ahead.length} aria-label="Forward" onClick={forward}><Icon name="forward" size={24} /></button>
        <button type="button" disabled={!parent} onClick={() => go(parent)}><Icon name="up" size={24} />Up</button>
      </div>
      <div className="address"><span>Address</span><div className="field"><Icon name={icon} />{title}</div></div>
      <div className="exp-main">
        <aside>
          {path === 'bin' ? (
            <Box title="Recycle Bin Tasks">
              <Task icon="bin" off={!list.length} run={empty}>Empty the Recycle Bin</Task>
              <Task icon="up" off={!file} run={() => { setBin(file.id, false); setPicked(null); }}>Restore this file</Task>
            </Box>
          ) : path === 'computer' ? (
            <Box title="System Tasks">
              <Task icon="computer" run={() => open('system')}>View system information</Task>
              <Task icon="display" run={() => open('display')}>Change a setting</Task>
            </Box>
          ) : (
            <Box title="File Tasks">
              <Task icon="notepad" run={() => open('notepad')}>Write a new note</Task>
              <Task icon="paint" run={() => open('paint')}>Paint a new picture</Task>
              <Task icon="text" off={!file} run={doRename}>Rename this file</Task>
              <Task icon="bin" off={!file} run={() => { setBin(file.id, true); setPicked(null); }}>Delete this file</Task>
            </Box>
          )}
          <Box title="Other Places">
            {['computer', 'documents', 'pictures', 'bin'].filter((p) => p !== path).map((p) => <Task key={p} icon={PLACES[p][1]} run={() => go(p)}>{PLACES[p][0]}</Task>)}
          </Box>
          <Box title="Details">
            <p><b>{file ? file.name : title}</b></p>
            {file && <p>{file.type === 'image' ? 'Picture' : 'Text document'}<br />Changed {new Date(file.modified).toLocaleDateString('en-US', { dateStyle: 'medium' })}</p>}
          </Box>
        </aside>
        <div className="exp-files" onPointerDown={(e) => { if (e.target === e.currentTarget) setPicked(null); }}>
          {path === 'computer' && (
            <>
              <h3>Files Stored on This Computer</h3>
              <div className="tiles">{['documents', 'pictures'].map(place)}</div>
              <h3>Hard Disk Drives</h3>
              <div className="tiles">{place('drive')}</div>
              <h3>Devices with Removable Storage</h3>
              <div className="tiles">{place('cd')}</div>
            </>
          )}
          {path === 'drive' && <><h3>Programs</h3><div className="tiles">{app('browser', 'globe', 'Internet Explorer')}{app('mines', 'mine', 'Minesweeper')}{app('notepad', 'notepad', 'Notepad')}{app('player', 'player', 'Media Player')}{app('paint', 'paint', 'Paint')}</div></>}
          {path === 'cd' && <><h3>Tracks on This Disc</h3><div className="tiles">{TUNES.map((t, i) => <Tile key={t.id} icon="disc" label={t.title} run={() => { open('player'); sound.play(i, 0); }} />)}</div></>}
          {['documents', 'pictures', 'bin'].includes(path) && (list.length ? (
            <div className={icons ? 'tiles' : 'details'}>
              {list.map((f) => (
                <Tile key={f.id} icon={ico(f)} thumb={icons && f.type === 'image' ? f.data : null} label={f.name} picked={picked === f.id} pick={() => setPicked(f.id)} run={() => { if (!f.bin) openFile(f); }}
                  extra={!icons && new Date(f.modified).toLocaleDateString('en-US')} />
              ))}
            </div>
          ) : <p className="empty">{{ documents: 'No notes yet. Write one in Notepad and save it here.', pictures: 'No pictures yet. Paint one and save it here.', bin: 'The Recycle Bin is empty.' }[path]}</p>)}
        </div>
      </div>
    </div>
  );
}

function Tile({ icon, label, run, pick, picked, thumb, extra }) {
  const [own, setOwn] = useState(false);
  const on = pick ? picked : own;
  return (
    <button
      type="button" className={`tile${on ? ' is-picked' : ''}`}
      onFocus={() => (pick ? pick() : setOwn(true))} onBlur={() => setOwn(false)}
      onClick={(e) => { if (e.nativeEvent.pointerType === 'touch' || e.detail === 0) run(); }}
      onDoubleClick={(e) => { if (e.nativeEvent.pointerType !== 'touch') run(); }}
    >
      {thumb ? <img src={thumb} alt="" className="thumb" /> : <Icon name={icon} size={extra ? 18 : 42} />}<span>{label}</span>{extra && <small>{extra}</small>}
    </button>
  );
}
