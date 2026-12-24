import { useEffect, useState } from 'react';
import Icon from '../desktop/Icon.jsx';
import MenuBar from '../desktop/MenuBar.jsx';
import { useDesktop } from '../store/desktop.js';

const HOME = 'hill://home';

const YEAR = [
  ['15 January', 'Wikipedia goes online.'],
  ['24 March', 'Apple releases Mac OS X 10.0.'],
  ['14 September', 'The GameCube goes on sale in Japan.'],
  ['23 October', 'Apple introduces the iPod.'],
  ['25 October', 'Windows XP goes on sale.'],
  ['15 November', 'The first Xbox launches in North America.'],
];

const PAGES = {
  'hill://home': ['The Hill', ({ go, open }) => (
    <>
      <header className="pg-hero"><h1>The Hill</h1><p>A small web for one computer.</p></header>
      <div className="pg-cols">
        <section>
          <h2>Pages</h2>
          <ul>
            <li><button type="button" onClick={() => go('hill://2001')}>The year this desktop came from</button></li>
            <li><button type="button" onClick={() => go('hill://made')}>How the hill was made</button></li>
            <li><button type="button" onClick={() => go('hill://mines')}>How to play Minesweeper</button></li>
            <li><button type="button" onClick={() => go('hill://safety')}>Is my computer at risk?</button></li>
          </ul>
        </section>
        <section>
          <h2>Programs</h2>
          <ul>
            <li><button type="button" onClick={() => open('paint')}>Paint a picture</button></li>
            <li><button type="button" onClick={() => open('player')}>Play some music</button></li>
            <li><button type="button" onClick={() => open('notepad')}>Write a note</button></li>
          </ul>
        </section>
      </div>
    </>
  )],
  'hill://2001': ['The year 2001', () => (
    <><h1>2001, in six dates</h1><table><tbody>{YEAR.map(([d, t]) => <tr key={d}><th scope="row">{d}</th><td>{t}</td></tr>)}</tbody></table></>
  )],
  'hill://made': ['How the hill was made', () => (
    <>
      <h1>How the hill was made</h1>
      <p>Nothing outside was downloaded as a model. The ground is a height function, the grass is thousands of blades moved by one patch of drifting noise, and the same noise makes the clouds and their shadows.</p>
      <p>The wallpaper is a photograph of that hill, taken from the 3D scene with the desk removed. The computer is standing in its own background picture.</p>
      <p>The music has no recordings either. Each tune is a short set of rules played by oscillators while you listen, so the equaliser in Media Player is working on real sound.</p>
    </>
  )],
  'hill://mines': ['How to play Minesweeper', () => (
    <>
      <h1>How to play Minesweeper</h1>
      <p>Open every square that has no mine. A number tells you how many of the eight squares around it are mined. The first square you open is always safe.</p>
      <table><tbody>
        <tr><th scope="row">Open a square</th><td>Click or tap</td></tr>
        <tr><th scope="row">Place a flag</th><td>Right-click, hold your finger down, or press F</td></tr>
        <tr><th scope="row">Open around a number</th><td>Click a number whose flags are all placed</td></tr>
        <tr><th scope="row">Move with the keyboard</th><td>Arrow keys, then Enter</td></tr>
      </tbody></table>
    </>
  )],
  'hill://safety': ['Is my computer at risk?', () => (
    <>
      <h1>Is my computer at risk?</h1>
      <p>Only from weather. This desktop runs inside one browser tab. It cannot read your real files, and it sends nothing you write or draw anywhere.</p>
      <p>Notes, pictures, best times and settings are kept in this browser's local storage. Clearing the browser's site data removes them.</p>
    </>
  )],
};

export default function Browser({ url = HOME, history = [], ahead = [], setProps, setTitle, close }) {
  const [draft, setDraft] = useState(url);
  const { open } = useDesktop.getState();
  const heading = PAGES[url]?.[0] ?? 'Page outside the hill';
  useEffect(() => { setTitle(`${heading} - Internet Explorer`); }, [heading]); // eslint-disable-line react-hooks/exhaustive-deps
  const show = (next) => { setDraft(next.url); setProps(next); };
  const go = (to) => { if (to !== url) show({ url: to, history: [...history, url], ahead: [] }); };
  const submit = (e) => {
    e.preventDefault();
    const v = draft.trim();
    if (v) go(PAGES[v] ? v : /^[a-z][a-z\d+.-]*:/i.test(v) ? v : `https://${v}`);
  };
  const Page = PAGES[url]?.[1];
  let outside = null;
  if (!Page) { try { const u = new URL(url); if (/^https?:$/.test(u.protocol)) outside = u; } catch { /* shown as a bad address below */ } }
  return (
    <div className="browser">
      <MenuBar menus={{
        File: [{ label: 'New Window', run: () => open('browser') }, '-', { label: 'Close', run: close }],
        Favorites: Object.entries(PAGES).map(([u, [t]]) => ({ label: t, run: () => go(u) })),
        Help: [{ label: 'Is my computer at risk?', run: () => go('hill://safety') }],
      }} />
      <div className="toolbar">
        <button type="button" disabled={!history.length} onClick={() => show({ url: history.at(-1), history: history.slice(0, -1), ahead: [url, ...ahead] })}><Icon name="back" size={24} />Back</button>
        <button type="button" aria-label="Forward" disabled={!ahead.length} onClick={() => show({ url: ahead[0], history: [...history, url], ahead: ahead.slice(1) })}><Icon name="forward" size={24} /></button>
        <button type="button" onClick={() => go(HOME)}><Icon name="home" size={24} />Home</button>
      </div>
      <form className="address" onSubmit={submit}><span>Address</span><div className="field"><Icon name="globe" /><input aria-label="Address" value={draft} spellCheck={false} onChange={(e) => setDraft(e.target.value)} /></div><button type="submit" className="go">Go</button></form>
      <article className="page" key={url}>
        {Page ? <Page go={go} open={open} /> : outside ? (
          <><h1>This page is outside the hill</h1><p>{outside.hostname} is on the real web, so it opens in a real tab.</p><p><a className="btn" href={outside.href} target="_blank" rel="noopener noreferrer">Open {outside.hostname}</a></p></>
        ) : <><h1>This address does not work</h1><p>Check the spelling, or go back to the home page.</p></>}
      </article>
      <div className="statusbar"><span>Done</span><span>{Page ? 'The Hill' : 'Internet'}</span></div>
    </div>
  );
}
