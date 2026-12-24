import { memo, useRef } from 'react';
import Icon from './Icon.jsx';
import { APP_META } from '../data/apps.js';
import { APPS } from '../apps/index.js';
import { isActive, useDesktop } from '../store/desktop.js';

const EDGES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
const MIN_W = 260;
const MIN_H = 170;

function drag(e, move) {
  if (e.button !== 0) return;
  const el = e.currentTarget;
  const sx = e.clientX;
  const sy = e.clientY;
  el.setPointerCapture(e.pointerId);
  const on = (ev) => move(ev.clientX - sx, ev.clientY - sy);
  const off = () => { el.removeEventListener('pointermove', on); el.removeEventListener('pointerup', off); el.removeEventListener('pointercancel', off); };
  el.addEventListener('pointermove', on);
  el.addEventListener('pointerup', off);
  el.addEventListener('pointercancel', off);
}

function Window({ win, z }) {
  const { id, app, props } = win;
  const meta = APP_META[app];
  const Body = APPS[app];
  const active = useDesktop((s) => isActive(s, id));
  const { patch, focus, minimize, close } = useDesktop.getState();
  const el = useRef();
  const guard = useRef(null); // lets an app ask before closing
  const canResize = meta.resize !== false;

  const move = (e) => {
    if (win.max || e.target.closest('button')) return;
    const { x, y } = win;
    drag(e, (dx, dy) => patch(id, {
      x: Math.min(innerWidth - 60, Math.max(60 - el.current.offsetWidth, x + dx)),
      y: Math.min(innerHeight - 60, Math.max(0, y + dy)),
    }));
  };
  const size = (edge) => (e) => {
    e.stopPropagation();
    focus(id);
    const o = { x: win.x, y: win.y, w: win.w, h: win.h };
    drag(e, (dx, dy) => {
      const n = { ...o };
      if (edge.includes('e')) n.w = Math.max(MIN_W, o.w + dx);
      if (edge.includes('s')) n.h = Math.max(MIN_H, o.h + dy);
      if (edge.includes('w')) { n.w = Math.max(MIN_W, o.w - dx); n.x = o.x + o.w - n.w; }
      if (edge.includes('n')) { const top = Math.max(0, o.y + dy); n.h = Math.max(MIN_H, o.y + o.h - top); n.y = o.y + o.h - n.h; }
      patch(id, n);
    });
  };
  const askClose = () => { if (!guard.current || guard.current(() => close(id))) close(id); };

  const style = win.max ? { zIndex: z } : { zIndex: z, left: win.x, top: win.y, ...(meta.auto ? {} : { width: win.w, height: win.h }) };
  return (
    <section
      ref={el} role="dialog" aria-label={win.title} style={style} hidden={win.min}
      className={`win app-${app}${active ? ' is-active' : ''}${win.max ? ' is-max' : ''}${meta.bare ? ' is-bare' : ''}`}
      onPointerDown={() => focus(id)}
    >
      <header className="titlebar" onPointerDown={move} onDoubleClick={(e) => canResize && !e.target.closest('button') && patch(id, { max: !win.max })}>
        <Icon name={meta.icon} />
        <h2>{win.title}</h2>
        <button type="button" className="tb min" aria-label="Minimize" onClick={(e) => { e.stopPropagation(); minimize(id); }} />
        {!meta.bare && <button type="button" className={`tb ${win.max ? 'restore' : 'max'}`} aria-label={win.max ? 'Restore' : 'Maximize'} disabled={!canResize} onClick={() => patch(id, { max: !win.max })} />}
        <button type="button" className="tb close" aria-label="Close" onClick={askClose} />
      </header>
      <div className="winbody">
        <Body id={id} active={active} guard={guard} close={() => close(id)} setTitle={(title) => patch(id, { title })} setProps={(p) => patch(id, { props: { ...props, ...p } })} {...props} />
      </div>
      {canResize && !win.max && EDGES.map((d) => <i key={d} className={`edge ${d}`} onPointerDown={size(d)} />)}
    </section>
  );
}
export default memo(Window);
