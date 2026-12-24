import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import Icon from '../desktop/Icon.jsx';
import { Clock, MuteButton, useSound } from '../desktop/Taskbar.jsx';
import { CHAPTERS, PARTS } from '../data/chapters.js';
import { TUNES } from '../data/tunes.js';
import { live, useExperience } from '../store/experience.js';
import { enterDesktop } from '../lib/transitions.js';
import { sound } from '../lib/audio.js';
import { reducedMotion } from '../lib/quality.js';
import '../styles/story.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

let lenis;
const goTo = (i) => {
  const el = document.getElementById(CHAPTERS[i].id);
  if (lenis) lenis.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView();
};

function useScroll(root) {
  useEffect(() => {
    if (!reducedMotion()) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
    }
    const tick = (t) => lenis?.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    let tops = [];
    const measure = () => { tops = [...root.current.querySelectorAll('.chapter')].map((n) => n.offsetTop); read(); };
    const read = () => {
      const y = scrollY;
      let i = tops.findLastIndex((t) => t <= y + 1);
      if (i < 0) i = 0;
      const next = tops[i + 1];
      live.progress = next ? i + (y - tops[i]) / (next - tops[i]) : i;
      const chapter = Math.min(tops.length - 1, Math.floor(live.progress + 0.35));
      if (useExperience.getState().chapter !== chapter) useExperience.setState({ chapter });
    };
    const point = (e) => { live.pointer.x = (e.clientX / innerWidth) * 2 - 1; live.pointer.y = 1 - (e.clientY / innerHeight) * 2; };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root.current);
    addEventListener('scroll', read, { passive: true });
    addEventListener('pointermove', point, { passive: true });
    return () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
      ro.disconnect();
      removeEventListener('scroll', read);
      removeEventListener('pointermove', point);
    };
  }, [root]);
}

function Parts() {
  const part = useExperience((s) => s.part);
  const caseOpen = useExperience((s) => s.caseOpen) ?? true;
  return (
    <>
      <div className="parts">
        {PARTS.map((p) => (
          <button key={p.id} type="button" aria-pressed={part === p.id} disabled={!caseOpen} onClick={() => { sound.cue('click'); useExperience.setState({ part: part === p.id ? null : p.id }); }}>
            <b>{p.name}</b>{part === p.id && <span>{p.note}</span>}
          </button>
        ))}
      </div>
      <button type="button" className="btn" onClick={() => useExperience.setState({ caseOpen: !caseOpen })}>{caseOpen ? 'Close the case' : 'Open the case'}</button>
    </>
  );
}

function Typed() {
  const typed = useExperience((s) => s.typed);
  return (
    <div className="typed">
      <output>{typed || <em>Press any key, or tap one on the desk</em>}</output>
      <button type="button" className="btn" disabled={!typed} onClick={() => useExperience.setState({ typed: '' })}>Clear</button>
    </div>
  );
}

function DiscList({ has3D }) {
  const s = useSound();
  const disc = useExperience((x) => x.disc);
  return (
    <>
      <div className="disclist">
        {TUNES.map((t, i) => (
          <button key={t.id} type="button" aria-pressed={disc === i} onClick={() => { useExperience.setState({ disc: i }); if (!has3D) sound.play(i, 0); }}>
            <i style={{ background: t.color }} />{t.title}
          </button>
        ))}
      </div>
      <button type="button" className="btn" disabled={disc == null} onClick={() => sound.toggle()}>{s.playing ? 'Pause' : 'Play'}</button>
    </>
  );
}

function MonitorPower() {
  const power = useExperience((s) => s.power);
  return <button type="button" className="btn" onClick={() => { sound.cue('click'); useExperience.setState({ power: !power }); }}>{power ? 'Switch the screen off' : 'Switch the screen on'}</button>;
}

const extras = { monitor: MonitorPower, tower: Parts, keyboard: Typed, discs: DiscList };

export default function Story({ has3D }) {
  const root = useRef();
  const ready = useExperience((s) => s.ready);
  const mode = useExperience((s) => s.mode);
  const chapter = useExperience((s) => s.chapter);
  useScroll(root);

  useEffect(() => {
    const locked = mode !== 'story';
    document.documentElement.classList.toggle('is-locked', locked);
    if (locked) lenis?.stop(); else lenis?.start();
  }, [mode]);

  useGSAP(() => {
    if (!ready || reducedMotion()) return;
    gsap.from('.hero > *', { y: 46, autoAlpha: 0, duration: 1.1, stagger: 0.12, ease: 'power3.out', delay: 0.25 });
    gsap.from('.story-bar', { yPercent: 100, duration: 0.8, ease: 'power3.out', delay: 0.6 });
    gsap.utils.toArray('.panel').forEach((panel) => {
      gsap.from(panel, {
        y: 90, scale: 0.94, autoAlpha: 0, duration: 0.7, ease: 'power3.out',
        scrollTrigger: { trigger: panel.closest('.chapter'), start: 'top 45%', toggleActions: 'play none none reverse' },
      });
    });
  }, { scope: root, dependencies: [ready] });

  return (
    <div className={`story${mode === 'story' ? '' : ' is-away'}`} ref={root} inert={mode !== 'story'}>
      <main>
        <section className="chapter" id="hill">
          <div className="hold">
            <div className="hero">
              <h1>WindowsXP</h1>
              <p>The most familiar hill in computing, with a computer standing on it.</p>
              <div className="hero-btns">
                <button type="button" className="start big" onClick={enterDesktop}><Icon name="flag" size={28} />start</button>
                <button type="button" className="ghost" onClick={() => goTo(1)}>Walk around it first</button>
              </div>
            </div>
          </div>
        </section>
        {CHAPTERS.slice(1).map((c) => {
          const Extra = extras[c.id];
          return (
            <section key={c.id} className={`chapter on-${c.side}`} id={c.id}>
              <div className="hold">
                <article className="panel win is-active">
                  <header className="titlebar"><Icon name={c.icon} /><p>{c.title}</p></header>
                  <div className="winbody">
                    <h2>{c.head}</h2>
                    <p>{c.body}</p>
                    {Extra && <Extra has3D={has3D} />}
                    {c.id === 'sit' && <button type="button" className="start big" onClick={enterDesktop}><Icon name="flag" size={28} />start</button>}
                  </div>
                </article>
              </div>
            </section>
          );
        })}
      </main>
      <div className="labels" aria-hidden="true">
        {PARTS.map((p) => <span key={p.id} ref={(n) => { live.partNodes[p.id] = n; }}>{p.name}</span>)}
      </div>
      <nav className="taskbar story-bar" aria-label="Chapters">
        <button type="button" className="start" onClick={enterDesktop}><Icon name="flag" size={20} />start</button>
        <div className="tasks">
          {CHAPTERS.map((c, i) => (
            <button key={c.id} type="button" className={chapter === i ? 'is-active' : ''} aria-current={chapter === i ? 'step' : undefined} aria-label={c.nav} onClick={() => goTo(i)}><Icon name={c.icon} /><span>{c.nav}</span></button>
          ))}
        </div>
        <div className="tray"><MuteButton /><Clock /></div>
      </nav>
    </div>
  );
}
