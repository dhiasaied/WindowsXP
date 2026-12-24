import { useEffect, useRef, useState } from 'react';
import { BANDS, PRESETS, sound } from '../lib/audio.js';
import { TUNES, clock, tuneLength } from '../data/tunes.js';
import { useSound } from '../desktop/Taskbar.jsx';

const hz = (f) => (f >= 1000 ? `${f / 1000}k` : f);

function Spectrum() {
  const ref = useRef();
  useEffect(() => {
    const g = ref.current.getContext('2d');
    const peaks = new Float32Array(19);
    let id;
    const draw = () => {
      id = requestAnimationFrame(draw);
      const bins = sound.spectrum();
      g.clearRect(0, 0, 152, 48);
      for (let i = 0; i < 19; i++) {
        const v = bins ? bins[Math.min(120, Math.floor(1.27 ** i * 1.1))] / 255 : 0;
        const h = Math.round(v * 15);
        peaks[i] = Math.max(h, peaks[i] - 0.22);
        for (let y = 0; y < h; y++) { g.fillStyle = y > 11 ? '#ff7a4d' : y > 7 ? '#ffd34d' : '#5fe08a'; g.fillRect(i * 8, 45 - y * 3, 6, 2); }
        if (peaks[i] > 0.5) { g.fillStyle = '#dfe9ff'; g.fillRect(i * 8, 45 - Math.round(peaks[i]) * 3, 6, 1); }
      }
    };
    draw();
    return () => cancelAnimationFrame(id);
  }, []);
  return <canvas ref={ref} width="152" height="48" aria-hidden="true" />;
}

const Glyph = ({ d }) => <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d={d} fill="currentColor" /></svg>;

export default function Player() {
  const s = useSound();
  const [seek, setSeek] = useState(null);
  const [panels, setPanels] = useState({ eq: true, list: true });
  const tune = TUNES[s.track];
  const length = tuneLength(tune);
  const at = seek ?? s.position;
  const preset = Object.keys(PRESETS).find((k) => PRESETS[k].every((v, i) => v === s.gains[i])) ?? 'Custom';
  const total = TUNES.reduce((a, t) => a + tuneLength(t), 0);
  return (
    <div className="player">
      <div className="pl-screen">
        <div><span className="pl-time">{clock(at)}</span><Spectrum /></div>
        <p>{s.track + 1}. {tune.title} ({clock(length)})<small>{tune.bpm} bpm, played live</small></p>
      </div>
      <input type="range" className="pl-seek" aria-label="Position" min="0" max={length} step="0.5" value={at}
        onChange={(e) => setSeek(+e.target.value)} onPointerUp={() => { if (seek != null) sound.seek(seek); setSeek(null); }} onKeyUp={() => { if (seek != null) sound.seek(seek); setSeek(null); }} onBlur={() => setSeek(null)} />
      <div className="pl-controls">
        <button type="button" aria-label="Previous" onClick={() => sound.skip(-1)}><Glyph d="M2 3h2v10H2zM14 3v10L5 8z" /></button>
        <button type="button" className="big" aria-label={s.playing ? 'Pause' : 'Play'} onClick={() => sound.toggle()}><Glyph d={s.playing ? 'M3 2h4v12H3zM9 2h4v12H9z' : 'M4 2v12l10-6z'} /></button>
        <button type="button" aria-label="Stop" onClick={() => sound.stop()}><Glyph d="M3 3h10v10H3z" /></button>
        <button type="button" aria-label="Next" onClick={() => sound.skip(1)}><Glyph d="M12 3h2v10h-2zM2 3v10l9-5z" /></button>
        <label title="Volume">Vol<input type="range" aria-label="Volume" min="0" max="1" step="0.01" value={s.volume} onChange={(e) => sound.mix({ volume: +e.target.value })} /></label>
        <label title="Balance">Bal<input type="range" aria-label="Balance" min="-1" max="1" step="0.1" value={s.balance} onChange={(e) => sound.mix({ balance: +e.target.value })} /></label>
      </div>
      <div className="pl-toggles">
        <button type="button" aria-pressed={s.shuffle} onClick={() => sound.set({ shuffle: !s.shuffle })}>Shuffle</button>
        <button type="button" aria-pressed={s.repeat} onClick={() => sound.set({ repeat: !s.repeat })}>Repeat</button>
        <button type="button" aria-pressed={panels.eq} onClick={() => setPanels({ ...panels, eq: !panels.eq })}>Equaliser</button>
        <button type="button" aria-pressed={panels.list} onClick={() => setPanels({ ...panels, list: !panels.list })}>Playlist</button>
      </div>
      {panels.eq && (
        <div className="pl-eq">
          <div className="pl-row">
            <button type="button" aria-pressed={s.eqOn} onClick={() => sound.mix({ eqOn: !s.eqOn })}>On</button>
            <select aria-label="Equaliser preset" value={preset} onChange={(e) => sound.mix({ gains: PRESETS[e.target.value], eqOn: true })}>
              {preset === 'Custom' && <option>Custom</option>}{Object.keys(PRESETS).map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div className="pl-bands">
            {BANDS.map((f, i) => (
              <label key={f}><input type="range" className="vert" aria-label={`${hz(f)} hertz`} min="-12" max="12" step="1" value={s.gains[i]} onChange={(e) => sound.mix({ gains: s.gains.map((v, j) => (j === i ? +e.target.value : v)) })} />{hz(f)}</label>
            ))}
          </div>
        </div>
      )}
      {panels.list && (
        <ol className="pl-list">
          {TUNES.map((t, i) => <li key={t.id}><button type="button" className={i === s.track ? 'is-on' : ''} aria-current={i === s.track} onClick={() => sound.play(i, 0)}><span>{i + 1}. {t.title}</span><span>{clock(tuneLength(t))}</span></button></li>)}
          <li className="pl-total">{TUNES.length} tunes, {clock(total)}</li>
        </ol>
      )}
    </div>
  );
}
