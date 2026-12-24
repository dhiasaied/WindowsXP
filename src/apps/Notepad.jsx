import { useEffect, useRef, useState } from 'react';
import MenuBar from '../desktop/MenuBar.jsx';
import { useDesktop } from '../store/desktop.js';

export default function Notepad({ fileId, text = '', dirty = false, wrap = true, active, guard, close, setTitle, setProps }) {
  const area = useRef();
  const [status, setStatus] = useState(true);
  const [pos, setPos] = useState([1, 1]);
  const { ask, saveFile, open } = useDesktop.getState();
  const file = useDesktop((s) => s.files.find((f) => f.id === fileId));
  const name = file?.name ?? 'Untitled';

  useEffect(() => { setTitle(`${dirty ? '*' : ''}${name} - Notepad`); }, [name, dirty]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (active) area.current?.focus({ preventScroll: true }); }, [active]);

  const caret = () => {
    const before = area.current.value.slice(0, area.current.selectionStart).split('\n');
    setPos([before.length, before.at(-1).length + 1]);
  };
  const store = (fname, id, then) => {
    const saved = saveFile({ id, name: /\.\w+$/.test(fname) ? fname : `${fname}.txt`, type: 'text', data: area.current?.value ?? text });
    if (!saved) { ask({ title: 'Notepad', icon: 'shield', text: 'This browser has no room left for the file. Delete some files or empty the Recycle Bin, then save again.', buttons: [{ label: 'OK' }] }); return; }
    if (then) then();
    else setProps({ fileId: saved.id, text: saved.data, dirty: false });
  };
  const saveAs = (then) => ask({ title: 'Save As', icon: 'notepad', text: 'File name:', input: file?.name ?? 'My note.txt', buttons: [{ label: 'Save', run: (v) => v?.trim() && store(v.trim(), undefined, then) }, { label: 'Cancel' }] });
  const save = (then) => (file && !file.bin ? store(file.name, file.id, then) : saveAs(then));

  guard.current = (go) => {
    if (!dirty) return true;
    ask({ title: 'Notepad', icon: 'notepad', text: `Save the changes to ${name}?`, buttons: [{ label: 'Save', run: () => save(go) }, { label: "Don't Save", run: go }, { label: 'Cancel' }] });
    return false;
  };

  const insert = (s) => {
    const a = area.current;
    a.focus();
    a.setRangeText(s, a.selectionStart, a.selectionEnd, 'end');
    setProps({ text: a.value, dirty: true });
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([area.current.value], { type: 'text/plain' }));
    Object.assign(document.createElement('a'), { href: url, download: file?.name ?? 'Untitled.txt' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const exec = (cmd) => { area.current.focus(); document.execCommand(cmd); };

  return (
    <div className="notepad">
      <MenuBar menus={{
        File: [{ label: 'New', run: () => open('notepad') }, { label: 'Open...', run: () => open('computer', { path: 'documents' }) }, { label: 'Save', run: () => save() }, { label: 'Save As...', run: () => saveAs() }, { label: 'Download a copy', run: download }, '-', { label: 'Exit', run: () => { if (guard.current(close)) close(); } }],
        Edit: [{ label: 'Undo', run: () => exec('undo') }, { label: 'Cut', run: () => exec('cut') }, { label: 'Copy', run: () => exec('copy') }, '-', { label: 'Select All', run: () => area.current.select() }, { label: 'Time/Date', run: () => insert(new Date().toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'short' })) }],
        Format: [{ label: 'Word Wrap', on: wrap, run: () => setProps({ wrap: !wrap }) }],
        View: [{ label: 'Status Bar', on: status, run: () => setStatus(!status) }],
      }} />
      <textarea
        ref={area} aria-label={name} value={text} spellCheck={false} wrap={wrap ? 'soft' : 'off'}
        onChange={(e) => setProps({ text: e.target.value, dirty: true })} onSelect={caret}
        onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); } }}
      />
      {status && <div className="statusbar"><span /><span>Ln {pos[0]}, Col {pos[1]}</span></div>}
    </div>
  );
}
