import { useEffect, useRef, useState } from 'react';
import MenuBar from '../desktop/MenuBar.jsx';
import { LEVELS, chord, mark, minesLeft, newGame, open } from '../lib/minesweeper.js';
import { sound } from '../lib/audio.js';
import { useDesktop } from '../store/desktop.js';

const Digits = ({ value, label }) => {
  const v = Math.max(-99, Math.min(999, value));
  return <output className="digits" aria-label={`${label}: ${value}`}>{v < 0 ? `-${String(-v).padStart(2, '0')}` : String(v).padStart(3, '0')}</output>;
};

const bests = () => { try { return JSON.parse(localStorage.getItem('windowsxp.mines.v1')) || {}; } catch { return {}; } };

function Face({ mood }) {
  return (
    <svg viewBox="0 0 26 26" width="22" height="22" aria-hidden="true">
      <circle cx="13" cy="13" r="11" fill="#ffe11f" stroke="#1b1b1b" strokeWidth="1.500" />
      {mood === 'lost' && <path d="m7 7 4 4m0-4-4 4m8-4 4 4m0-4-4 4M8 19q5-5 10 0" stroke="#111" strokeWidth="1.700" fill="none" />}
      {mood === 'won' && <><path d="M4 9h18v2q-1 4-4 4t-4-4h-2q0 4-4 4t-4-4z" fill="#111" /><path d="M8 18q5 4 10 0" stroke="#111" strokeWidth="1.700" fill="none" /></>}
      {mood === 'wow' && <><circle cx="9" cy="10" r="1.800" /><circle cx="17" cy="10" r="1.800" /><circle cx="13" cy="18" r="2.500" fill="none" stroke="#111" strokeWidth="1.500" /></>}
      {mood === 'ok' && <><circle cx="9" cy="10" r="1.700" /><circle cx="17" cy="10" r="1.700" /><path d="M7 15q6 7 12 0" stroke="#111" strokeWidth="1.700" fill="none" /></>}
    </svg>
  );
}

export default function Minesweeper({ active, close }) {
  const [game, setGame] = useState(() => newGame());
  const [time, setTime] = useState(0);
  const [press, setPress] = useState(false);
  const [flagging, setFlagging] = useState(false);
  const hold = useRef();
  const held = useRef(false);
  const grid = useRef();
  const over = game.status === 'won' || game.status === 'lost';

  useEffect(() => {
    if (game.status !== 'playing') return undefined;
    const id = setInterval(() => setTime((t) => Math.min(999, t + 1)), 1000);
    return () => clearInterval(id);
  }, [game.status]);

  useEffect(() => {
    if (game.status === 'lost') sound.cue('boom');
    if (game.status !== 'won') return;
    sound.cue('startup');
    const all = bests();
    if (!(all[game.level] <= time)) localStorage.setItem('windowsxp.mines.v1', JSON.stringify({ ...all, [game.level]: Math.max(1, time) }));
  }, [game.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = (level = game.level) => { setGame(newGame(level)); setTime(0); };
  const act = (i) => {
    if (held.current) { held.current = false; return; }
    setGame((g) => (g.cells[i].open ? chord(g, i) : flagging ? mark(g, i) : open(g, i)));
  };
  const keys = (e, i) => {
    const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -game.cols, ArrowDown: game.cols }[e.key];
    if (move) { e.preventDefault(); grid.current.children[i + move]?.focus(); }
    if (e.key.toLowerCase() === 'f') setGame((g) => mark(g, i));
  };
  const scores = () => {
    const b = bests();
    useDesktop.getState().ask({ title: 'Best Times', icon: 'mine', text: Object.keys(LEVELS).map((l) => `${l}: ${b[l] ? `${b[l]} seconds` : 'not played yet'}`).join('\n'), buttons: [{ label: 'OK' }] });
  };

  return (
    <div className="mines">
      <MenuBar menus={{
        Game: [{ label: 'New', run: () => start() }, '-', ...Object.keys(LEVELS).map((l) => ({ label: l, on: l === game.level, run: () => start(l) })), '-', { label: 'Best Times...', run: scores }, { label: 'Exit', run: close }],
        Help: [{ label: 'How to play', run: () => useDesktop.getState().open('browser', { url: 'hill://mines' }) }],
      }} />
      <div className="mines-board">
        <div className="mines-top">
          <Digits value={minesLeft(game)} label="Mines left" />
          <button type="button" className="face" aria-label="New game" onClick={() => start()}><Face mood={over ? game.status : press ? 'wow' : 'ok'} /></button>
          <Digits value={time} label="Seconds" />
        </div>
        <div className="mines-scroll">
          <div
            ref={grid} className="mines-grid" style={{ gridTemplateColumns: `repeat(${game.cols}, var(--cell))` }}
            onPointerDown={(e) => { if (e.button === 0 && !over) setPress(true); }} onPointerUp={() => setPress(false)} onPointerLeave={() => setPress(false)}
            onContextMenu={(e) => e.preventDefault()}
          >
            {game.cells.map((c, i) => {
              const bomb = c.mine && (c.open || (game.status === 'lost' && c.mark !== 'flag'));
              const wrong = game.status === 'lost' && c.mark === 'flag' && !c.mine;
              const what = c.open ? (c.mine ? 'mine' : c.near || 'empty') : c.mark || 'covered';
              return (
                <button
                  key={i} type="button" tabIndex={i === 0 ? 0 : -1} disabled={over && !active}
                  aria-label={`Row ${((i / game.cols) | 0) + 1}, column ${(i % game.cols) + 1}: ${what}`}
                  className={`cell${c.open || bomb ? ' is-open' : ''}${c.hit ? ' is-hit' : ''} n${c.open && !c.mine ? c.near : 0}`}
                  onClick={() => act(i)} onKeyDown={(e) => keys(e, i)}
                  onContextMenu={(e) => { e.preventDefault(); if (!held.current) setGame((g) => mark(g, i)); }}
                  onPointerDown={(e) => {
                    held.current = false;
                    if (e.pointerType === 'mouse') return;
                    clearTimeout(hold.current);
                    hold.current = setTimeout(() => { held.current = true; setGame((g) => mark(g, i)); navigator.vibrate?.(20); }, 380);
                  }}
                  onPointerUp={() => clearTimeout(hold.current)} onPointerCancel={() => clearTimeout(hold.current)}
                >
                  {bomb || wrong ? <Bomb cross={wrong} /> : c.open ? c.near || '' : c.mark === 'flag' ? <Flag /> : c.mark}
                </button>
              );
            })}
          </div>
        </div>
        <button type="button" className="flagmode" aria-pressed={flagging} onClick={() => setFlagging(!flagging)}><Flag /> {flagging ? 'Tap places flags' : 'Tap opens squares'}</button>
      </div>
    </div>
  );
}

const Flag = () => <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M9 2v10" stroke="#111" strokeWidth="1.600" /><path d="M9 2 3 5l6 3z" fill="#e01b0e" /><path d="M5 11h7l1 3H4z" /></svg>;
const Bomb = ({ cross }) => <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M8 1v14M1 8h14M3 3l10 10M13 3 3 13" stroke="#111" strokeWidth="1.300" /><circle cx="8" cy="8" r="4.500" /><circle cx="6.500" cy="6.500" r="1.300" fill="#fff" />{cross && <path d="m1 1 14 14M15 1 1 15" stroke="#e01b0e" strokeWidth="2" />}</svg>;
