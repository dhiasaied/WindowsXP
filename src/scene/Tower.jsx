import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, useCursor } from '@react-three/drei';
import gsap from 'gsap';
import { materials } from './materials.js';
import { TOP } from './Furniture.jsx';
import { roundedShape } from '../lib/geometry.js';
import { canvasTexture } from '../lib/textures.js';
import { live, useExperience } from '../store/experience.js';
import { sound } from '../lib/audio.js';

export const TOWER = [5.3, TOP + 0.12, -0.5];
/** Animated by GSAP: tray slides out for a disc, open slides the side panel away. */
export const tower = { tray: 0, open: 0, flight: false, trayNode: null };

const W = 1.95;
const H = 4.3;
const D = 4.4;

function Fan({ radius = 0.34, ...props }) {
  const m = materials();
  const ref = useRef();
  useFrame((_, dt) => { if (tower.open > 0.05) ref.current.rotation.z += dt * 9; });
  return (
    <group {...props}>
      <mesh material={m.trim}><torusGeometry args={[radius, 0.05, 8, 32]} /></mesh>
      <group ref={ref}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={m.trim}><cylinderGeometry args={[radius * 0.32, radius * 0.32, 0.1, 18]} /></mesh>
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} rotation={[0.5, 0, (i / 7) * Math.PI * 2, 'ZXY']} position={[Math.cos((i / 7) * 6.283) * radius * 0.6, Math.sin((i / 7) * 6.283) * radius * 0.6, 0]} material={m.trim}>
            <boxGeometry args={[radius * 0.62, radius * 0.36, 0.015]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** A component that slides out of the case and can be picked. */
function Part({ id, at, out, children }) {
  const ref = useRef();
  const lift = useRef(0);
  const [hover, setHover] = useState(false);
  useCursor(hover);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }, dt) => {
    const e = useExperience.getState();
    const picked = e.part === id;
    lift.current = THREE.MathUtils.damp(lift.current, picked ? 1 : 0, 7, dt);
    const k = tower.open + lift.current * 0.22 * tower.open;
    ref.current.position.set(at[0] + out[0] * k, at[1] + out[1] * k, at[2] + out[2] * k);
    const node = live.partNodes[id];
    if (!node) return;
    const show = tower.open > 0.75 && e.mode === 'story' && live.progress > 1.5 && live.progress < 2.45;
    node.style.visibility = show ? 'visible' : 'hidden';
    if (!show) return;
    ref.current.getWorldPosition(v).project(camera);
    node.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px) translate(-50%, -50%)`;
  });
  return (
    <group
      ref={ref}
      onPointerOver={(e) => { if (tower.open > 0.5) { e.stopPropagation(); setHover(true); } }}
      onPointerOut={() => setHover(false)}
      onClick={(e) => {
        if (tower.open < 0.5 || e.delta > 6) return;
        e.stopPropagation();
        sound.cue('click');
        useExperience.setState((s) => ({ part: s.part === id ? null : id }));
      }}
    >
      {children}
    </group>
  );
}

function Ribbon({ from, to, width = 0.5 }) {
  const m = materials();
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([from, [from[0] - 0.35, (from[1] * 2 + to[1]) / 3, from[2] - 0.3], [to[0] - 0.4, (from[1] + to[1] * 2) / 3, to[2] + 0.2], to].map((p) => new THREE.Vector3(...p)));
    const g = new THREE.PlaneGeometry(1, 1, 1, 30);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const side = p.getX(i) * width;
      const c = curve.getPoint(0.5 - p.getY(i));
      p.setXYZ(i, c.x, c.y, c.z + side);
    }
    g.computeVertexNormals();
    return g;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh geometry={geo} material={m.ribbon} castShadow />;
}

export default function Tower() {
  const m = materials();
  const root = useRef();
  const panel = useRef();
  const tray = useRef();
  const [hover, setHover] = useState(false);
  useCursor(hover);
  const chapter = useExperience((s) => s.chapter);
  const choice = useExperience((s) => s.caseOpen);
  const open = chapter === 2 && (choice ?? true);

  useEffect(() => {
    const tween = gsap.to(tower, { open: open ? 1 : 0, duration: open ? 2 : 1.2, ease: open ? 'power3.inOut' : 'power2.inOut' });
    if (!open) useExperience.setState({ part: null });
    return () => tween.kill();
  }, [open]);
  useEffect(() => { if (chapter !== 2) useExperience.setState({ caseOpen: null }); }, [chapter]);

  const front = useMemo(() => {
    const s = roundedShape(W, H, 0.2);
    s.holes.push(roundedShape(1.62, 0.46, 0.03, 0, 1.62, THREE.Path));
    return new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 4 });
  }, []);
  const label = useMemo(() => canvasTexture(256, 256, (g) => {
    g.fillStyle = '#1f58c9'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#6cb52d'; g.beginPath(); g.moveTo(0, 190); g.quadraticCurveTo(90, 120, 256, 175); g.lineTo(256, 256); g.lineTo(0, 256); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 44px "Trebuchet MS", sans-serif'; g.textAlign = 'center';
    g.fillText('Built for', 128, 74); g.fillText('the hill', 128, 124);
  }), []);

  useFrame(() => {
    const o = tower.open;
    root.current.rotation.y = -0.12 + o * 1.02;
    // The panel slides back first, as on a real case, then drops out of the way.
    panel.current.position.set(-W / 2 - Math.min(1, o * 5) * 0.16, H / 2 - Math.max(0, o - 0.55) * 14, -Math.min(1, o * 1.7) * 4.9);
    panel.current.visible = o < 0.97;
    tray.current.position.z = D / 2 + 0.2 + tower.tray * 1.45;
    tower.trayNode = tray.current;
  });

  const over = { onPointerOver: (e) => { e.stopPropagation(); setHover(true); }, onPointerOut: () => setHover(false) };
  const flip = (e) => {
    e.stopPropagation();
    if (e.delta > 6 || useExperience.getState().chapter !== 2) return;
    sound.cue('click');
    useExperience.setState({ caseOpen: !open });
  };

  return (
    <group ref={root} position={TOWER}>
      {[-0.7, 0.7].map((x) => [-1.7, 1.7].map((z) => (
        <mesh key={`${x}${z}`} position={[x, -0.06, z]} material={m.rubber}><cylinderGeometry args={[0.16, 0.18, 0.12, 16]} /></mesh>
      )))}
      {/* Steel case */}
      <mesh position={[0, 0.03, 0]} material={m.steel} receiveShadow castShadow><boxGeometry args={[W - 0.04, 0.05, D]} /></mesh>
      <mesh position={[W / 2 - 0.03, H / 2, 0]} material={m.steel} receiveShadow castShadow><boxGeometry args={[0.04, H, D]} /></mesh>
      <mesh position={[0, H / 2, -D / 2]} material={m.steel} receiveShadow castShadow><boxGeometry args={[W - 0.04, H, 0.04]} /></mesh>
      <mesh position={[0, H - 0.03, 0]} material={m.shell} receiveShadow castShadow><boxGeometry args={[W, 0.06, D]} /></mesh>
      <mesh position={[W / 2, H / 2, 0]} material={m.shell} castShadow><boxGeometry args={[0.03, H, D]} /></mesh>
      <mesh position={[0, H / 2, D / 2 - 0.02]} material={m.steel} receiveShadow><boxGeometry args={[W - 0.06, H - 0.06, 0.03]} /></mesh>
      <group ref={panel}>
        <mesh material={m.shell} castShadow receiveShadow onClick={flip} {...over}><boxGeometry args={[0.05, H - 0.02, D]} /></mesh>
      </group>

      {/* Front */}
      <mesh geometry={front} position={[0, H / 2, D / 2 + 0.02]} material={m.shell} castShadow receiveShadow />
      <mesh position={[0, H / 2 + 1.62, D / 2 + 0.03]} material={m.slot}><planeGeometry args={[1.64, 0.48]} /></mesh>
      <group ref={tray} position={[0, H / 2 + 1.62, D / 2 + 0.2]}>
        <RoundedBox args={[1.56, 0.36, 0.08]} radius={0.03} material={m.shellDark} castShadow />
        <mesh position={[0, -0.04, -0.75]} material={m.trim} castShadow><boxGeometry args={[1.4, 0.06, 1.42]} /></mesh>
        <mesh position={[0.6, -0.1, 0.05]} material={m.shell}><boxGeometry args={[0.18, 0.06, 0.03]} /></mesh>
      </group>
      <RoundedBox args={[1.62, 0.42, 0.06]} radius={0.03} position={[0, H / 2 + 1.06, D / 2 + 0.3]} material={m.shellDark} />
      <group position={[0, H / 2 + 0.55, D / 2 + 0.3]}>
        <RoundedBox args={[1.15, 0.28, 0.05]} radius={0.03} material={m.shellDark} />
        <mesh position={[0, 0.03, 0.03]} material={m.slot}><boxGeometry args={[0.95, 0.045, 0.01]} /></mesh>
        <mesh position={[0.38, -0.07, 0.03]} material={m.shell}><boxGeometry args={[0.14, 0.06, 0.03]} /></mesh>
      </group>
      <mesh position={[0, H / 2 - 0.15, D / 2 + 0.3]} rotation={[Math.PI / 2, 0, 0]} material={m.silver} castShadow><cylinderGeometry args={[0.24, 0.26, 0.08, 36]} /></mesh>
      <mesh position={[0, H / 2 - 0.15, D / 2 + 0.345]}><ringGeometry args={[0.13, 0.16, 32]} /><meshBasicMaterial color="#62ff74" toneMapped={false} /></mesh>
      <mesh position={[-0.62, H / 2 - 0.15, D / 2 + 0.3]}><planeGeometry args={[0.32, 0.32]} /><meshStandardMaterial map={label} roughness={0.3} /></mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[0, 0.42 + i * 0.13, D / 2 + 0.292]} material={m.slot}><boxGeometry args={[1.35 - Math.abs(i - 3.5) * 0.05, 0.055, 0.01]} /></mesh>
      ))}

      {/* Inside */}
      <group>
        <mesh position={[W / 2 - 0.1, 1.75, -0.75]} material={m.board} receiveShadow><boxGeometry args={[0.05, 3, 2.6]} /></mesh>
        {[[2.5, -1.4], [1.15, 0.1], [0.9, -1.2], [2.7, 0.25]].map(([y, z], i) => (
          <mesh key={i} position={[W / 2 - 0.17, y, z]} material={m.chip} castShadow><boxGeometry args={[0.09, 0.32, 0.32]} /></mesh>
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[W / 2 - 0.2, 2.86 - (i % 3) * 0.16, -1.8 + ((i / 3) | 0) * 0.17]} rotation={[0, 0, Math.PI / 2]} material={i % 2 ? m.copper : m.silver}><cylinderGeometry args={[0.055, 0.055, 0.2, 12]} /></mesh>
        ))}
        {[0.75, 0.5, 0.25].map((y) => (
          <mesh key={y} position={[W / 2 - 0.15, y, -1.25]} material={m.ceramic}><boxGeometry args={[0.1, 0.07, 1.2]} /></mesh>
        ))}
        <mesh position={[W / 2 - 0.55, 0.77, -1.2]} material={m.board} castShadow><boxGeometry args={[0.8, 0.04, 1.6]} /></mesh>
        <mesh position={[W / 2 - 0.6, 0.72, -1.1]} material={m.chip}><boxGeometry args={[0.36, 0.06, 0.36]} /></mesh>
        <Ribbon from={[0.1, 3.3, 0.6]} to={[W / 2 - 0.2, 1.5, 0.35]} />
        <Ribbon from={[0.1, 1.95, 0.75]} to={[W / 2 - 0.2, 1.2, 0.35]} width={0.4} />

        <Part id="drive" at={[0, H / 2 + 1.6, 1.1]} out={[-1.25, 0.35, 0.2]}>
          <mesh material={m.steel} castShadow receiveShadow><boxGeometry args={[1.5, 0.44, 1.9]} /></mesh>
          <mesh position={[0, 0.225, 0]} material={m.silver}><boxGeometry args={[1.3, 0.01, 1.6]} /></mesh>
          <mesh position={[-0.2, 0, -0.96]} material={m.slot}><boxGeometry args={[0.7, 0.14, 0.02]} /></mesh>
        </Part>
        <Part id="disk" at={[0, 1.75, 1.35]} out={[-1.7, 0.05, 0.35]}>
          <RoundedBox args={[1.02, 0.27, 1.47]} radius={0.04} material={m.silver} castShadow receiveShadow />
          <mesh position={[0, 0.14, -0.25]} material={m.steel}><cylinderGeometry args={[0.4, 0.4, 0.02, 36]} /></mesh>
          <mesh position={[0, 0.142, 0.4]}><boxGeometry args={[0.8, 0.012, 0.42]} /><meshStandardMaterial color="#f3f1e8" roughness={0.6} /></mesh>
          <mesh position={[0, -0.14, 0]} material={m.board}><boxGeometry args={[0.95, 0.02, 1.3]} /></mesh>
        </Part>
        <Part id="cpu" at={[W / 2 - 0.42, 2.25, -0.75]} out={[-1.55, 0.05, -0.1]}>
          {Array.from({ length: 11 }, (_, i) => (
            <mesh key={i} position={[0.05, 0, (i - 5) * 0.075]} material={m.silver} castShadow><boxGeometry args={[0.36, 0.78, 0.028]} /></mesh>
          ))}
          <mesh position={[0.27, 0, 0]} material={m.copper}><boxGeometry args={[0.06, 0.6, 0.6]} /></mesh>
          <Fan position={[-0.2, 0, 0]} rotation={[0, Math.PI / 2, 0]} />
        </Part>
        <Part id="ram" at={[W / 2 - 0.4, 2.2, 0.1]} out={[-1.15, 0.1, 0.1]}>
          {[0, 0.2].map((z) => (
            <group key={z} position={[0, 0, z]}>
              <mesh material={m.board} castShadow><boxGeometry args={[0.36, 1.45, 0.03]} /></mesh>
              {[-0.55, -0.32, -0.09, 0.14, 0.37, 0.6].map((y) => (
                <mesh key={y} position={[-0.02, y, 0.03]} material={m.chip}><boxGeometry args={[0.2, 0.17, 0.04]} /></mesh>
              ))}
              <mesh position={[0.17, 0, 0]} material={m.copper}><boxGeometry args={[0.04, 1.35, 0.036]} /></mesh>
            </group>
          ))}
        </Part>
        <Part id="psu" at={[0, 3.65, -1.35]} out={[-1.3, 0.75, -0.2]}>
          <mesh material={m.steel} castShadow receiveShadow><boxGeometry args={[1.5, 0.95, 1.4]} /></mesh>
          <Fan radius={0.36} position={[-0.77, 0, 0]} rotation={[0, Math.PI / 2, 0]} />
          <mesh position={[0, 0, 0.71]}><boxGeometry args={[0.9, 0.55, 0.01]} /><meshStandardMaterial color="#f4e9b8" roughness={0.7} /></mesh>
        </Part>
      </group>
    </group>
  );
}
