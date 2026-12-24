import { useMemo } from 'react';
import Icon from '../desktop/Icon.jsx';
import { useDesktop } from '../store/desktop.js';

export default function SystemProps({ close }) {
  const files = useDesktop((s) => s.files);
  const facts = useMemo(() => [
    ['Window', `${innerWidth} x ${innerHeight} pixels`],
    ['Pixel ratio', String(Math.round(devicePixelRatio * 100) / 100)],
    ['Processor threads', String(navigator.hardwareConcurrency || 'not shared by this browser')],
    ['Language', navigator.language],
    ['Files kept here', `${files.length} (${Math.ceil(JSON.stringify(files).length / 1024)} KB)`],
  ], [files]);
  return (
    <div className="props">
      <div className="sys"><Icon name="computer" size={84} /><div><h3>WindowsXP</h3><p>A desktop on a hill, running in your browser with React and Three.js.</p></div></div>
      <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="fine">An original tribute. Not made by, or connected to, Microsoft.</p>
      <div className="dialog-btns"><button type="button" className="btn" onClick={close}>OK</button></div>
    </div>
  );
}
