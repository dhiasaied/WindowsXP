import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, useCursor } from '@react-three/drei';
import gsap from 'gsap';
import { materials } from './materials.js';
import { TOP } from './Furniture.jsx';
import { tower } from './Tower.jsx';
import { canvasTexture } from '../lib/textures.js';
import { TUNES } from '../data/tunes.js';
import { sound } from '../lib/audio.js';
import { useExperience } from '../store/experience.js';

function Speaker({ knob, ...props }) {
  const m = materials();
  const cone = useRef();
  const g = useMemo(() => ({
    cone: new THREE.LatheGeometry([[0, 0.06], [0.1, 0.05], [0.13, 0], [0.3, 0.1], [0.34, 0.13], [0.38, 0.1]].map((p) => new THREE.Vector2(...p)), 40).rotateX(Math.PI / 2),
    small: new THREE.LatheGeometry([[0, 0.05], [0.06, 0.03], [0.14, 0.06], [0.17, 0.04]].map((p) => new THREE.Vector2(...p)), 30).rotateX(Math.PI / 2),
  }), []);
  useFrame(() => { cone.current.position.z = 0.5 + sound.level() * 0.1; });
  return (
    <group {...props}>
      <RoundedBox args={[1.05, 2.1, 1.1]} radius={0.1} smoothness={4} position={[0, 1.05, 0]} material={m.shell} castShadow receiveShadow />
      <RoundedBox args={[0.9, 1.6, 0.08]} radius={0.035} position={[0, 1.2, 0.54]} material={m.trim} />
      <mesh ref={cone} geometry={g.cone} position={[0, 0.88, 0.5]} material={m.steel} />
      <mesh position={[0, 0.88, 0.585]} material={m.silver}><torusGeometry args={[0.39, 0.022, 10, 44]} /></mesh>
      <mesh geometry={g.small} position={[0, 1.62, 0.56]} material={m.silver} />
      {knob && <mesh position={[0, 0.2, 0.58]} rotation={[Math.PI / 2, 0, 0]} material={m.silver} castShadow><cylinderGeometry args={[0.1, 0.11, 0.12, 28]} /></mesh>}
    </group>
  );
}

export function Speakers() {
  return (
    <>
      <Speaker position={[-3.75, TOP, -0.2]} rotation={[0, 0.25, 0]} />
      <Speaker position={[2.35, TOP, -0.2]} rotation={[0, -0.25, 0]} knob />
    </>
  );
}

const cover = (tune) => canvasTexture(256, 256, (g, w) => {
  g.fillStyle = tune.color;
  g.fillRect(0, 0, w, w);
  g.fillStyle = 'rgba(255,255,255,.85)';
  g.strokeStyle = 'rgba(255,255,255,.85)';
  g.lineWidth = 9;
  if (tune.art === 'hills') {
    g.beginPath(); g.arc(186, 70, 26, 0, 7); g.fill();
    g.globalAlpha = 0.45; g.beginPath(); g.moveTo(0, 165); g.quadraticCurveTo(90, 90, 256, 160); g.lineTo(256, 256); g.lineTo(0, 256); g.fill();
    g.globalAlpha = 1; g.fillStyle = '#2f6d12'; g.beginPath(); g.moveTo(0, 205); g.quadraticCurveTo(150, 130, 256, 200); g.lineTo(256, 256); g.lineTo(0, 256); g.fill();
  } else if (tune.art === 'waves') {
    for (let i = 0; i < 5; i++) { g.beginPath(); for (let x = 0; x <= w; x += 6) g.lineTo(x, 90 + i * 30 + Math.sin(x / (14 + i * 7)) * 12); g.stroke(); }
  } else if (tune.art === 'bars') {
    [60, 120, 90, 150, 70, 110].forEach((v, i) => g.fillRect(24 + i * 36, 226 - v, 26, v));
  } else {
    [[60, 90, 9], [120, 150, 16], [190, 100, 11], [90, 200, 7], [206, 190, 18], [150, 78, 6]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  }
  g.fillStyle = '#fff';
  g.font = 'bold 27px "Trebuchet MS", sans-serif';
  g.fillText(tune.title, 16, 38);
});

const discMaterials = new Map();
const discMaterial = (tune) => {
  if (!discMaterials.has(tune.id)) {
    const label = canvasTexture(256, 256, (g, w) => {
      const s = g.createConicGradient(0, 128, 128);
      ['#e9eef8', '#b9c7ea', '#f3d3e8', '#d5f3dc', '#f6f0c8', '#c3d8f6', '#e9eef8'].forEach((c, i, a) => s.addColorStop(i / (a.length - 1), c));
      g.fillStyle = s; g.fillRect(0, 0, w, w);
      g.strokeStyle = tune.color; g.lineWidth = 34; g.beginPath(); g.arc(128, 128, 62, 0, 7); g.stroke();
    });
    discMaterials.set(tune.id, new THREE.MeshStandardMaterial({ map: label, metalness: 0.3, roughness: 0.22, side: THREE.DoubleSide }));
  }
  return discMaterials.get(tune.id);
};

const SPOTS = [[-6.4, 1.05, 0.22], [-4.95, 0.95, -0.1], [-6.25, 2.65, -0.14], [-4.8, 2.55, 0.12]];
const S = 1.22;

export function Discs() {
  const m = materials();
  const lids = useRef([]);
  const discs = useRef([]);
  const root = useRef();
  const flight = useRef();
  const [hover, setHover] = useState(-1);
  useCursor(hover >= 0);
  const chosen = useExperience((s) => s.disc);
  const covers = useMemo(() => TUNES.map(cover), []);
  const ring = useMemo(() => new THREE.RingGeometry(0.075, 0.55, 48).rotateX(-Math.PI / 2), []);

  useFrame((_, dt) => {
    discs.current.forEach((d, i) => { if (d?.userData.fly) d.rotation.y += dt * 8; else if (d) d.rotation.y = i; });
  });

  useEffect(() => {
    if (chosen == null) return undefined;
    flight.current?.progress(1).kill();
    const disc = discs.current[chosen];
    const lid = lids.current[chosen];
    const home = disc.userData.home ?? (disc.userData.home = disc.position.clone());
    const target = new THREE.Vector3();
    const from = home.clone();
    const go = { t: 0 };
    tower.flight = true;
    disc.visible = true;
    disc.position.copy(home);
    sound.pause();
    sound.cue('tray');
    const aim = () => {
      if (!tower.trayNode) return;
      target.set(0, 0.06, -0.72);
      tower.trayNode.localToWorld(target);
      root.current.worldToLocal(target);
    };
    const tl = gsap.timeline()
      .to(lid.rotation, { z: 2.1, duration: 0.45, ease: 'power2.out' }, 0)
      .to(tower, { tray: 1, duration: 0.7, ease: 'power2.inOut' }, 0)
      .add(() => { disc.userData.fly = true; }, 0.35)
      .to(go, {
        t: 1, duration: 1.25, ease: 'power2.inOut',
        onUpdate: () => {
          aim();
          disc.position.lerpVectors(from, target, go.t);
          disc.position.y += Math.sin(go.t * Math.PI) * 2.2;
          disc.rotation.x = Math.sin(go.t * Math.PI) * 1.15;
        },
      }, 0.35)
      .to(tower, { tray: 0, duration: 0.6, ease: 'power2.inOut', onStart: () => sound.cue('tray'), onUpdate: () => { aim(); disc.position.copy(target); } })
      .to(lid.rotation, { z: 0, duration: 0.5, ease: 'power2.in' }, '<')
      .add(() => {
        disc.visible = false;
        disc.userData.fly = false;
        tower.flight = false;
        disc.position.copy(home);
        disc.rotation.x = 0;
        sound.play(chosen, 0);
      });
    flight.current = tl;
    return undefined;
  }, [chosen]);

  // A disc goes back in its case when another one is chosen.
  useEffect(() => { discs.current.forEach((d, i) => { if (d && i !== chosen && !d.userData.fly) d.visible = true; }); }, [chosen]);

  return (
    <group ref={root} position={[0, TOP, 0]}>
      {TUNES.map((tune, i) => {
        const [x, z, r] = SPOTS[i];
        return (
          <group
            key={tune.id} position={[x, 0, z]} rotation={[0, r, 0]}
            onPointerOver={(e) => { e.stopPropagation(); setHover(i); }} onPointerOut={() => setHover(-1)}
            onClick={(e) => { e.stopPropagation(); if (e.delta < 6) useExperience.setState({ disc: i }); }}
          >
            <mesh position={[0, 0.03, 0]} material={m.trim} castShadow receiveShadow><boxGeometry args={[S * 1.08, 0.05, S]} /></mesh>
            <group ref={(n) => { lids.current[i] = n; }} position={[-S * 0.54, 0.075, 0]}>
              <group position={[S * 0.54, 0, 0]}>
                <mesh position={[0.05, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[S * 0.96, S * 0.96]} /><meshStandardMaterial map={covers[i]} roughness={0.5} side={THREE.DoubleSide} /></mesh>
                <mesh position={[0, 0.02, 0]} castShadow>
                  <boxGeometry args={[S * 1.08, 0.035, S]} />
                  <meshPhysicalMaterial color={hover === i ? '#ffffff' : '#dfeaf5'} transparent opacity={hover === i ? 0.32 : 0.16} roughness={0.05} clearcoat={1} depthWrite={false} />
                </mesh>
              </group>
            </group>
          </group>
        );
      })}
      {TUNES.map((tune, i) => (
        <mesh key={tune.id} ref={(n) => { discs.current[i] = n; }} geometry={ring} material={discMaterial(tune)} position={[SPOTS[i][0] + 0.03, 0.065, SPOTS[i][1]]} raycast={() => null} castShadow />
      ))}
    </group>
  );
}
