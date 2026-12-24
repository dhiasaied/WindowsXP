import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import Icon from '../desktop/Icon.jsx';
import { useExperience } from '../store/experience.js';

gsap.registerPlugin(useGSAP);

export default function Loader() {
  const ready = useExperience((s) => s.ready);
  const [gone, setGone] = useState(false);
  const ref = useRef();
  useGSAP(() => {
    if (ready) gsap.to(ref.current, { autoAlpha: 0, duration: 0.8, ease: 'power2.inOut', onComplete: () => setGone(true) });
  }, [ready]);
  if (gone) return null;
  return (
    <div className="loader" ref={ref} role="status">
      <Icon name="flag" size={72} /><p>Growing the grass</p><div className="boot-bar"><i /></div>
    </div>
  );
}
