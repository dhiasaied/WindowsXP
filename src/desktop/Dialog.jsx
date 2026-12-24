import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';
import { useDesktop } from '../store/desktop.js';
import { sound } from '../lib/audio.js';

export default function Dialog() {
  const dialog = useDesktop((s) => s.dialog);
  const ref = useRef();
  useEffect(() => {
    if (!dialog) return undefined;
    sound.cue('ding');
    const before = document.activeElement;
    ref.current.querySelector('input, button')?.focus();
    return () => before?.focus?.({ preventScroll: true });
  }, [dialog]);
  if (!dialog) return null;
  const done = (b) => {
    const value = ref.current.querySelector('input')?.value;
    useDesktop.getState().ask(null);
    b?.run?.(value);
  };
  const keys = (e) => {
    if (e.key === 'Escape') done();
    if (e.key === 'Tab') {
      const items = [...ref.current.querySelectorAll('input, button')];
      const next = items.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
      e.preventDefault();
      items[(next + items.length) % items.length].focus();
    }
  };
  return (
    <div className="modal">
      <form ref={ref} className="win is-active dialog" role="alertdialog" aria-modal="true" aria-label={dialog.title} onKeyDown={keys} onSubmit={(e) => { e.preventDefault(); done(dialog.buttons[0]); }}>
        <header className="titlebar"><h2>{dialog.title}</h2><button type="button" className="tb close" aria-label="Close" onClick={() => done()} /></header>
        <div className="winbody">
          <div className="dialog-row"><Icon name={dialog.icon || 'text'} size={36} /><p>{dialog.text}</p></div>
          {dialog.input != null && <input type="text" aria-label={dialog.text} defaultValue={dialog.input} maxLength={60} onFocus={(e) => e.target.select()} />}
          <div className="dialog-btns">{dialog.buttons.map((b, i) => <button key={b.label} type={i ? 'button' : 'submit'} className="btn" onClick={i ? () => done(b) : undefined}>{b.label}</button>)}</div>
        </div>
      </form>
    </div>
  );
}
