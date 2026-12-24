import gsap from 'gsap';
import { live, useExperience } from '../store/experience.js';
import { useDesktop } from '../store/desktop.js';
import { sound } from './audio.js';
import { reducedMotion } from './quality.js';

let tween;

/** Fly the camera into the monitor. Every way of sitting down goes through here. */
export function enterDesktop() {
  const s = useExperience.getState();
  if (s.mode !== 'story') return;
  sound.wake();
  useExperience.setState({ power: true, mode: 'flying' });
}

export function flyIn(has3D) {
  tween?.kill();
  const calm = reducedMotion() || !has3D;
  tween = gsap.to(live, {
    enter: 1, duration: calm ? 0.01 : 2.7, ease: 'power2.inOut',
    onComplete: () => useExperience.setState({ mode: 'desktop' }),
  });
}

/** Back to the hill. Turning off closes the windows and the monitor goes dark for a moment. */
export function leaveDesktop(turnOff) {
  sound.cue('shutdown');
  if (turnOff) {
    sound.stop();
    useDesktop.setState({ windows: [], startOpen: false });
    useExperience.setState({ booted: false, power: false, typed: '' });
  }
  useExperience.setState({ mode: 'leaving' });
  tween?.kill();
  tween = gsap.to(live, {
    enter: 0, duration: reducedMotion() ? 0.01 : 2.2, delay: 0.25, ease: 'power2.inOut',
    onComplete: () => {
      useExperience.setState({ mode: 'story' });
      if (turnOff) gsap.delayedCall(0.8, () => useExperience.setState({ power: true }));
    },
  });
}
