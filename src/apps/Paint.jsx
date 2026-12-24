import { useEffect, useRef, useState } from 'react';
import MenuBar from '../desktop/MenuBar.jsx';
import { flood, hexToRgb } from '../lib/flood.js';
import { useDesktop } from '../store/desktop.js';

const W = 720;
const H = 460;
const TOOLS = {
  pencil: ['Pencil', 'M3 17l2-5 9-9 3 3-9 9z'],
  brush: ['Brush', 'M11 2l5 5-6 6-5-5zM4 10l5 5q-3 4-7 2 3-2 2-7z'],
  spray: ['Airbrush', 'M8 7h8v11H8zM10 3h4v3h-4zM2 3h2v2H2zM5 5h2v2H5zM2 7h2v2H2z'],
  eraser: ['Eraser', 'M3 13l8-10h6L9 17H3z'],
  fill: ['Fill', 'M8 3l8 8-7 6-7-7zM17 12q2 4 0 5-2-1 0-5z'],
  pick: ['Pick colour', 'M12 2l5 5-3 2-4-4zM10 7l3 3-8 8H2v-3z'],
  line: ['Line', 'M2 3l1-1 14 14-1 1z'],
  rect: ['Rectangle', 'M2 4h16v12H2zm2 2v8h12V6z'],
  ellipse: ['Ellipse', 'M10 4c10 0 10 12 0 12S0 4 10 4zm0 2C3 6 3 14 10 14s7-8 0-8z'],
};
const COLORS = ['#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080', '#b5a642', '#004040', '#0080ff', '#004080', '#4000ff', '#804000', '#ffffff', '#c0c0c0', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ffff80', '#00ff80', '#80ffff', '#8080ff', '#ff0080', '#ff8040'];
const SIZES = [1, 3, 6, 12];

export default function Paint({ fileId, active, guard, close, setTitle, setProps }) {
  const canvas = useRef();
  const g = useRef();
  const past = useRef([]);
  const future = useRef([]);
  const stroke = useRef(null);
  const [tool, setTool] = useState('brush');
  const [ink, setInk] = useState('#0000ff');
  const [paper, setPaper] = useState('#ffffff');
  const [size, setSize] = useState(3);
  const [dirty, setDirty] = useState(false);
  const [at, setAt] = useState(null);
  const [, bump] = useState(0);
  const { ask, saveFile, open } = useDesktop.getState();
  const file = useDesktop((s) => s.files.find((f) => f.id === fileId));
  const name = file?.name ?? 'untitled';

  useEffect(() => {
    const c = canvas.current.getContext('2d', { willReadFrequently: true });
    g.current = c;
    c.lineCap = c.lineJoin = 'round';
    c.fillStyle = '#fff';
    c.fillRect(0, 0, W, H);
    if (file) { const im = new Image(); im.onload = () => c.drawImage(im, 0, 0); im.src = file.data; }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setTitle(`${dirty ? '*' : ''}${name} - Paint`); }, [name, dirty]); // eslint-disable-line react-hooks/exhaustive-deps

  const shot = () => g.current.getImageData(0, 0, W, H);
  const remember = () => { past.current.push(shot()); if (past.current.length > 25) past.current.shift(); future.current = []; setDirty(true); bump((n) => n + 1); };
  const step = (from, to) => { if (!from.current.length) return; to.current.push(shot()); g.current.putImageData(from.current.pop(), 0, 0); bump((n) => n + 1); };
  const undo = () => step(past, future);
  const redo = () => step(future, past);

  useEffect(() => {
    if (!active) return undefined;
    const keys = (e) => {
      if (!(e.ctrlKey || e.metaKey) || useDesktop.getState().dialog) return;
      const key = e.key.toLowerCase();
      if (key === 'z') { e.preventDefault(); undo(); }
      if (key === 'y') { e.preventDefault(); redo(); }
      if (key === 's') { e.preventDefault(); save(); }
    };
    addEventListener('keydown', keys);
    return () => removeEventListener('keydown', keys);
  });

  const point = (e) => {
    const r = canvas.current.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  };
  const spray = (x, y) => { for (let i = 0; i < 14; i++) { const a = Math.random() * 7; const r = Math.random() * (6 + size * 2); g.current.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r, 1.4, 1.4); } };
  const path = (a, b) => { const c = g.current; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };

  const down = (e) => {
    if (e.button > 2 || stroke.current) return;
    const c = g.current;
    const [x, y] = point(e);
    const color = e.button === 2 ? paper : ink;
    if (tool === 'pick') {
      const [r, gg, b] = c.getImageData(Math.floor(x), Math.floor(y), 1, 1).data;
      (e.button === 2 ? setPaper : setInk)(`#${[r, gg, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`);
      setTool('brush');
      return;
    }
    remember();
    if (tool === 'fill') {
      const im = shot();
      flood(im.data, W, H, Math.min(W - 1, Math.floor(x)), Math.min(H - 1, Math.floor(y)), hexToRgb(color));
      c.putImageData(im, 0, 0);
      return;
    }
    canvas.current.setPointerCapture(e.pointerId);
    c.strokeStyle = c.fillStyle = tool === 'eraser' ? paper : color;
    c.lineWidth = tool === 'pencil' ? 1 : tool === 'eraser' ? size * 3 + 5 : tool === 'brush' ? size + 1 : size;
    stroke.current = { start: [x, y], last: [x, y], base: ['line', 'rect', 'ellipse'].includes(tool) ? shot() : null };
    if (tool === 'spray') {
      stroke.current.timer = setInterval(() => spray(...stroke.current.last), 30);
      spray(x, y);
    } else if (!stroke.current.base) path([x, y], [x + 0.01, y]);
  };
  const move = (e) => {
    const p = point(e);
    setAt(p.map(Math.round));
    const s = stroke.current;
    if (!s) return;
    const c = g.current;
    if (s.base) {
      c.putImageData(s.base, 0, 0);
      let [x, y] = p;
      const [a, b] = s.start;
      if (e.shiftKey && tool !== 'line') { const d = Math.max(Math.abs(x - a), Math.abs(y - b)); x = a + Math.sign(x - a) * d; y = b + Math.sign(y - b) * d; }
      c.beginPath();
      if (tool === 'line') { c.moveTo(a, b); c.lineTo(x, y); } else if (tool === 'rect') c.rect(a, b, x - a, y - b);
      else c.ellipse((a + x) / 2, (b + y) / 2, Math.abs(x - a) / 2, Math.abs(y - b) / 2, 0, 0, 7);
      c.stroke();
    } else if (tool !== 'spray') path(s.last, p);
    s.last = p;
  };
  const up = () => { clearInterval(stroke.current?.timer); stroke.current = null; };

  const store = (fname, id, then) => {
    const saved = saveFile({ id, name: /\.png$/i.test(fname) ? fname : `${fname}.png`, type: 'image', data: canvas.current.toDataURL('image/png') });
    if (!saved) { ask({ title: 'Paint', icon: 'shield', text: 'This browser has no room left for the picture. Empty the Recycle Bin and try again, or download a copy.', buttons: [{ label: 'OK' }] }); return; }
    setDirty(false);
    if (then) then(); else setProps({ fileId: saved.id });
  };
  const saveAs = (then) => ask({ title: 'Save As', icon: 'paint', text: 'File name:', input: file?.name ?? 'My picture.png', buttons: [{ label: 'Save', run: (v) => v?.trim() && store(v.trim(), undefined, then) }, { label: 'Cancel' }] });
  const save = (then) => (file && !file.bin ? store(file.name, file.id, then) : saveAs(then));
  const download = () => Object.assign(document.createElement('a'), { href: canvas.current.toDataURL('image/png'), download: file?.name ?? 'untitled.png' }).click();
  const change = (fn) => { remember(); fn(g.current); };
  const flip = (sx, sy) => change((c) => { const t = document.createElement('canvas'); t.width = W; t.height = H; t.getContext('2d').drawImage(canvas.current, 0, 0); c.save(); c.scale(sx, sy); c.drawImage(t, sx < 0 ? -W : 0, sy < 0 ? -H : 0); c.restore(); });

  guard.current = (go) => {
    if (!dirty) return true;
    ask({ title: 'Paint', icon: 'paint', text: `Save the changes to ${name}?`, buttons: [{ label: 'Save', run: () => save(go) }, { label: "Don't Save", run: go }, { label: 'Cancel' }] });
    return false;
  };

  return (
    <div className="paint">
      <MenuBar menus={{
        File: [{ label: 'New', run: () => open('paint') }, { label: 'Open...', run: () => open('computer', { path: 'pictures' }) }, { label: 'Save', run: () => save() }, { label: 'Save As...', run: () => saveAs() }, { label: 'Download a copy', run: download }, '-', { label: 'Exit', run: () => { if (guard.current(close)) close(); } }],
        Edit: [{ label: 'Undo', off: !past.current.length, run: undo }, { label: 'Redo', off: !future.current.length, run: redo }],
        Image: [{ label: 'Flip Horizontal', run: () => flip(-1, 1) }, { label: 'Flip Vertical', run: () => flip(1, -1) }, { label: 'Invert Colours', run: () => change((c) => { const im = shot(); for (let i = 0; i < im.data.length; i += 4) for (let k = 0; k < 3; k++) im.data[i + k] = 255 - im.data[i + k]; c.putImageData(im, 0, 0); }) }, { label: 'Clear Image', run: () => change((c) => { c.fillStyle = paper; c.fillRect(0, 0, W, H); }) }],
      }} />
      <div className="paint-main">
        <div className="paint-tools">
          {Object.entries(TOOLS).map(([id, [label, d]]) => <button key={id} type="button" title={label} aria-label={label} aria-pressed={tool === id} onClick={() => setTool(id)}><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d={d} fillRule="evenodd" /></svg></button>)}
          <div className="paint-sizes">{SIZES.map((s) => <button key={s} type="button" aria-label={`Size ${s}`} aria-pressed={size === s} onClick={() => setSize(s)}><i style={{ height: Math.max(1, s * 0.8) }} /></button>)}</div>
        </div>
        <div className="paint-area">
          <canvas ref={canvas} width={W} height={H} className={`t-${tool}`} aria-label="Drawing area" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => setAt(null)} onContextMenu={(e) => e.preventDefault()} />
        </div>
      </div>
      <div className="paint-colors">
        <div className="paint-now" title="Ink and paper"><i style={{ background: paper }} /><i style={{ background: ink }} /></div>
        <div className="swatches">{COLORS.map((c) => <button key={c} type="button" aria-label={`Colour ${c}`} style={{ background: c }} onClick={() => setInk(c)} onContextMenu={(e) => { e.preventDefault(); setPaper(c); }} />)}</div>
      </div>
      <div className="statusbar"><span>Left button draws with ink, right button with paper.</span><span>{at ? `${at[0]}, ${at[1]}` : `${W} x ${H}`}</span></div>
    </div>
  );
}
