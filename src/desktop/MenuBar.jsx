import { useEffect, useRef, useState } from 'react';

/** menus: { File: [{ label, run, off, on }, '-' ] } */
export default function MenuBar({ menus }) {
  const [open, setOpen] = useState(null);
  const ref = useRef();
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!ref.current?.contains(e.target)) setOpen(null); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(null); };
    document.addEventListener('pointerdown', away, true);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away, true); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div className="menubar" ref={ref}>
      {Object.entries(menus).map(([name, items]) => (
        <div key={name} className="menu">
          <button type="button" aria-haspopup="menu" aria-expanded={open === name} className={open === name ? 'is-open' : ''}
            onClick={() => setOpen(open === name ? null : name)} onPointerEnter={() => open && setOpen(name)}>{name}</button>
          {open === name && <MenuList items={items} done={() => setOpen(null)} />}
        </div>
      ))}
    </div>
  );
}

export function MenuList({ items, done, style }) {
  return (
    <div className="menulist" role="menu" style={style}>
      {items.map((it, i) => (it === '-' ? <hr key={i} /> : (
        <button key={it.label} type="button" role="menuitem" disabled={it.off} onClick={() => { done(); it.run(); }}>
          <span>{it.on ? '✓' : ''}</span>{it.label}
        </button>
      )))}
    </div>
  );
}
