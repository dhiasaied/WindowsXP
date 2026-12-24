import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import Sky from './Sky.jsx';
import Meadow from './Meadow.jsx';
import CameraRig from './CameraRig.jsx';
import Monitor from './Monitor.jsx';
import Tower, { tower } from './Tower.jsx';
import { Keyboard, Mouse } from './Input.jsx';
import { Discs, Speakers } from './Sound3D.jsx';
import { Cables, Chair, Desk, Mug, TOP } from './Furniture.jsx';
import { SUN, shared } from './nature.js';
import { TIERS } from '../lib/quality.js';
import { live, useExperience } from '../store/experience.js';

const bare = new URLSearchParams(location.search).has('wallpaper');

/** Shadows are redrawn only while something that casts one is moving. */
function ShadowClock() {
  const last = useRef({ sum: NaN, until: 0 });
  useFrame(({ gl, clock }) => {
    const l = last.current;
    const sum = tower.open + tower.tray + Math.min(5, Math.max(4, live.progress)) + live.pointer.x + live.pointer.y;
    const now = performance.now();
    const typing = [...live.keys.values()].some((t) => t > now);
    if (sum !== l.sum || tower.flight || typing || clock.elapsedTime < 2) l.until = now + 500;
    l.sum = sum;
    gl.shadowMap.autoUpdate = now < l.until;
  });
  return null;
}

/** Compiles every shader in parallel before the first picture, so the page never freezes. */
function Compile({ done }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let on = true;
    // A busy driver may never report back, so the wait has a limit.
    const limit = new Promise((ok) => { setTimeout(ok, 6000); });
    Promise.race([gl.compileAsync(scene, camera).catch(() => {}), limit]).then(() => on && done());
    return () => { on = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/** Lets the loader go once a few frames are on screen. */
function Warmup() {
  const { gl, scene, camera } = useThree();
  const frames = useRef(0);
  useEffect(() => { if (import.meta.env.DEV) window.__xp = { gl, scene, camera, live, useExperience }; }, [gl, scene, camera]);
  useFrame((_, dt) => {
    shared.uTime.value += Math.min(dt, 0.1);
    if (frames.current < 6 && ++frames.current === 6) useExperience.setState({ ready: true });
  });
  return null;
}

/** Still view of the empty hill. Used once, to photograph the desktop wallpaper. */
function WallpaperView() {
  useFrame(({ camera, size }) => {
    camera.clearViewOffset();
    camera.fov = 38;
    camera.position.set(-4, 7, 30);
    camera.lookAt(6, 10, -30);
    camera.aspect = size.width / size.height;
    camera.updateProjectionMatrix();
  });
  return null;
}

function Sun({ shadow }) {
  return (
    <directionalLight
      position={SUN.clone().multiplyScalar(40).add(new THREE.Vector3(0, 6, 0))} target-position={[0, 6, 0]}
      intensity={3.1} color="#fff1d6" castShadow shadow-mapSize={[shadow, shadow]} shadow-bias={-0.0004} shadow-normalBias={0.025} shadow-radius={3}
    >
      <orthographicCamera attach="shadow-camera" args={[-15, 15, 13, -13, 10, 75]} />
    </directionalLight>
  );
}

export default function Scene({ tier: name }) {
  const tier = TIERS[name];
  const [dpr, setDpr] = useState(Math.min(window.devicePixelRatio, tier.dpr[1]));
  const inside = useExperience((s) => s.mode === 'desktop');
  const [compiled, setCompiled] = useState(false);
  return (
    <div className={`stage${inside ? ' is-hidden' : ''}`} aria-hidden="true">
      <Canvas
        dpr={dpr} frameloop={inside || !compiled ? 'never' : 'always'} shadows={{ type: THREE.PCFShadowMap }}
        camera={{ fov: 32, near: 0.3, far: 700, position: [-10, 10, 26] }}
        gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1 }}
      >
        <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(0.7, d - 0.2))} flipflops={3} />
        <fog attach="fog" args={['#b4d6ee', 80, 420]} />
        <Sky />
        <Sun shadow={tier.shadow} />
        <Meadow tier={tier} />
        {bare ? <WallpaperView /> : (
          <>
            <CameraRig />
            <Desk />
            <Monitor />
            <Tower />
            <Keyboard />
            <Mouse />
            <Speakers />
            <Discs />
            <Cables />
            <Mug position={[-6.9, TOP, -1.7]} rotation={[0, 0.5, 0]} />
            <Chair />
          </>
        )}
        <Warmup />
        <ShadowClock />
        <Compile done={() => setCompiled(true)} />
      </Canvas>
    </div>
  );
}
