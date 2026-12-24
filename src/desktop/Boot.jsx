import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import Icon from './Icon.jsx';
import { useExperience } from '../store/experience.js';
import { useDesktop } from '../store/desktop.js';
import { sound } from '../lib/audio.js';
import '../styles/desktop.css';

gsap.registerPlugin(useGSAP);

function startDesktop() {
  const { open, patch } = useDesktop.getState();
  const { typed } = useExperience.getState();
  if (innerWidth >= 1000) patch(open('mines'), { x: Math.round(innerWidth * 0.8 - 40), y: 56 });
  open('computer');
  if (typed.trim()) open('notepad', { text: typed, dirty: true });
  useExperience.setState({ booted: true, typed: '' });
}

export default function Boot() {
  const [step, setStep] = useState('boot');
  const ref = useRef();
  useEffect(() => {
    const id = setTimeout(() => (step === 'boot' ? setStep('welcome') : startDesktop()), step === 'boot' ? 2600 : 1900);
    if (step === 'welcome') sound.cue('startup');
    return () => clearTimeout(id);
  }, [step]);
  useGSAP(() => {
    if (step === 'welcome') gsap.from('.welcome > *', { autoAlpha: 0, x: (i) => (i ? 24 : -24), duration: 0.6, ease: 'power2.out' });
  }, { scope: ref, dependencies: [step] });
  return (
    <div ref={ref} className="boot-wrap" onClick={() => (step === 'boot' ? setStep('welcome') : startDesktop())}>
      {step === 'boot' ? (
        <div className="boot" role="status" aria-label="WindowsXP is starting">
          <Icon name="flag" size={104} />
          <p>WindowsXP</p>
          <div className="boot-bar"><i /></div>
          <button type="button">Skip</button>
        </div>
      ) : (
        <div className="welcome" role="status"><p>welcome</p><div><Icon name="user" size={64} /><span><b>Guest</b>Loading your desktop...</span></div></div>
      )}
    </div>
  );
}
