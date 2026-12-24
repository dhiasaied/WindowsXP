import { Component, lazy, Suspense, useEffect, useState } from 'react';
import Story from './story/Story.jsx';
import Loader from './story/Loader.jsx';
import Boot from './desktop/Boot.jsx';
import Desktop from './desktop/Desktop.jsx';
import { useExperience } from './store/experience.js';
import { detectTier } from './lib/quality.js';
import { flyIn } from './lib/transitions.js';

const Scene = lazy(() => import('./scene/Scene.jsx'));

/** If the 3D scene fails, the page and the desktop keep working over a still picture. */
class SceneGuard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function App() {
  const [tier, setTier] = useState(detectTier);
  const mode = useExperience((s) => s.mode);
  const booted = useExperience((s) => s.booted);
  const inside = mode === 'desktop' || mode === 'leaving';

  useEffect(() => { if (!tier) useExperience.setState({ ready: true }); }, [tier]);
  useEffect(() => { if (mode === 'flying') flyIn(!!tier); }, [mode, tier]);

  return (
    <>
      {tier ? (
        <SceneGuard onFail={() => setTier(null)}>
          <Suspense fallback={null}><Scene tier={tier} /></Suspense>
        </SceneGuard>
      ) : <div className="stage still" />}
      <Story has3D={!!tier} />
      <div className={`inside is-${mode}`} inert={mode !== 'desktop'}>
        {booted ? <Desktop /> : inside && (mode === 'desktop' ? <Boot /> : <div className="blackout" />)}
      </div>
      <Loader />
    </>
  );
}
