import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, useCursor } from '@react-three/drei';
import gsap from 'gsap';
import { loft, roundedShape, tubeGlass } from '../lib/geometry.js';
import { canvasTexture } from '../lib/textures.js';
import { materials } from './materials.js';
import { TOP } from './Furniture.jsx';
import { SCREEN, iconsReadyAndWallpaper, paintScreen } from './screenPainter.js';
import { live, useExperience } from '../store/experience.js';
import { useDesktop } from '../store/desktop.js';
import { sound } from '../lib/audio.js';

/** The camera flies to this anchor when the visitor sits down. */
export const screenAnchor = { object: null, w: 3.3, h: 2.475 };

const idleWindows = [
  { id: -2, app: 'mines', title: 'Minesweeper', x: 600, y: 330, w: 240, h: 320 },
  { id: -1, app: 'computer', title: 'My Computer', x: 260, y: 70, w: 560, h: 400 },
];

const time = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

function snapshot(cursor) {
  const e = useExperience.getState();
  const d = useDesktop.getState();
  const phase = !e.power ? 'off' : e.mode === 'flying' && !e.booted ? 'boot' : 'desktop';
  let windows = e.booted ? d.windows : idleWindows;
  if (e.mode === 'story' && (e.chapter === 3 || e.typed)) {
    windows = [...(e.booted ? windows : []), { id: 9999, app: 'notepad', title: 'From the hill - Notepad', x: 190, y: 40, w: 780, h: 560, caret: true, props: { text: e.typed || 'Type something' } }];
  }
  const vw = e.booted ? innerWidth : 1024;
  const vh = e.booted ? innerHeight : 768;
  return { phase, windows, theme: d.prefs.theme, wallpaper: d.prefs.wallpaper, vw, vh, time: time(), cursor };
}

export default function Monitor() {
  const m = materials();
  const [hover, setHover] = useState(false);
  useCursor(hover);
  const power = useExperience((s) => s.power);
  const anchor = useRef();

  const g = useMemo(() => {
    const bezel = roundedShape(4.2, 3.72, 0.24);
    bezel.holes.push(roundedShape(3.34, 2.52, 0.16, 0, 0.24, THREE.Path));
    return {
      bezel: new THREE.ExtrudeGeometry(bezel, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 4, curveSegments: 10 }),
      well: loft([{ w: 3.36, h: 2.54, r: 0.16, z: 0.02 }, { w: 3.2, h: 2.4, r: 0.16, z: -0.16 }], { capBack: false }),
      shell: loft([
        { w: 4.2, h: 3.72, r: 0.24, z: 0 }, { w: 4.22, h: 3.74, r: 0.26, z: -0.5 }, { w: 4.16, h: 3.66, r: 0.3, z: -1.1 },
        { w: 3.9, h: 3.4, r: 0.4, z: -1.5, y: 0.02 }, { w: 3.1, h: 2.75, r: 0.5, z: -2.6, y: 0.08 },
        { w: 2.6, h: 2.35, r: 0.45, z: -3.5, y: 0.1 }, { w: 2.45, h: 2.2, r: 0.4, z: -3.75, y: 0.1 },
      ]),
      glass: tubeGlass(3.3, 2.475, 0.14),
      foot: new THREE.LatheGeometry([[0, 0], [1.45, 0], [1.5, 0.06], [1.46, 0.16], [0.95, 0.26], [0.7, 0.42], [0.66, 0.7], [0, 0.7]].map((p) => new THREE.Vector2(...p)), 56),
    };
  }, []);

  const badge = useMemo(() => canvasTexture(512, 80, (c, w, h) => {
    c.fillStyle = '#4b4a44';
    c.font = '600 46px "Trebuchet MS", sans-serif';
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.fillText('Hillview 17', w / 2, h / 2);
  }), []);

  const screen = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = SCREEN.w;
    c.height = SCREEN.h;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const uniforms = { uOn: { value: 1 } };
    const material = new THREE.MeshBasicMaterial({ map: t, toneMapped: false });
    material.onBeforeCompile = (s) => {
      s.uniforms.uOn = uniforms.uOn;
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uOn;')
        .replace('#include <map_fragment>', `
          vec2 q = vMapUv - .5;
          // Switching off squeezes the picture into a line, then a dot.
          float sy = max(.004, smoothstep(.25, 1., uOn));
          float sx = max(.01, smoothstep(0., .3, uOn));
          vec2 z = q / vec2(sx, sy);
          vec3 pic = texture2D(map, clamp(z + .5, 0., 1.)).rgb;
          float inside = step(abs(z.x), .5) * step(abs(z.y), .5);
          pic = mix(pic + (1. - sy) * .9, vec3(0.), 1. - inside) * step(.001, uOn);
          float line = vMapUv.y * ${SCREEN.h / 2}.;
          float seen = 1. - smoothstep(.25, .6, fwidth(line));
          pic *= 1. - .16 * seen * (.5 + .5 * sin(line * 6.2832));
          pic *= 1. - .55 * pow(length(q) * 1.25, 4.);
          diffuseColor.rgb = pic * 1.04 + vec3(.012, .014, .016);`);
    };
    return { ctx: c.getContext('2d'), t, uniforms, material };
  }, []);

  // Repaint only when something shown on the screen has changed.
  const dirty = useRef(true);
  useEffect(() => {
    const touch = () => { dirty.current = true; };
    const stop = [useExperience.subscribe(touch), useDesktop.subscribe(touch)];
    iconsReadyAndWallpaper().then(touch);
    document.fonts?.ready.then(touch);
    const id = setInterval(touch, 20000);
    return () => { stop.forEach((f) => f()); clearInterval(id); };
  }, []);

  useEffect(() => {
    const tween = gsap.to(screen.uniforms.uOn, { value: power ? 1 : 0, duration: power ? 0.7 : 0.45, ease: power ? 'power2.out' : 'power2.in' });
    return () => tween.kill();
  }, [power, screen]);

  const last = useRef({ x: 0, y: 0, t: 0 });
  useFrame(({ clock }) => {
    screenAnchor.object = anchor.current;
    const l = last.current;
    const moved = Math.abs(live.pointer.x - l.x) + Math.abs(live.pointer.y - l.y) > 0.01;
    if (!dirty.current && !(moved && clock.elapsedTime - l.t > 0.06)) return;
    Object.assign(l, { x: live.pointer.x, y: live.pointer.y, t: clock.elapsedTime });
    dirty.current = false;
    const cursor = [SCREEN.w * (0.5 + live.pointer.x * 0.46), SCREEN.h * (0.5 - live.pointer.y * 0.44)];
    const s = snapshot(cursor);
    if (s.phase === 'off') return; // the shader collapses the last picture
    paintScreen(screen.ctx, s);
    screen.t.needsUpdate = true;
  });

  const over = { onPointerOver: (e) => { e.stopPropagation(); setHover(true); }, onPointerOut: () => setHover(false) };
  const togglePower = (e) => {
    e.stopPropagation();
    if (e.delta > 6) return;
    sound.cue('click');
    useExperience.setState((s) => ({ power: !s.power }));
  };
  const sit = (e) => {
    e.stopPropagation();
    if (e.delta > 6 || useExperience.getState().mode !== 'story') return;
    useExperience.setState({ power: true, mode: 'flying' });
  };

  return (
    <group position={[-0.7, TOP, -0.5]}>
      <mesh geometry={g.foot} material={m.shell} castShadow receiveShadow />
      <group position={[0, 2.52, 0.55]} rotation={[-0.05, 0, 0]}>
        <mesh geometry={g.bezel} material={m.shell} castShadow receiveShadow />
        <mesh geometry={g.shell} material={m.shell} castShadow receiveShadow />
        <mesh geometry={g.well} position={[0, 0.24, 0.4]} material={m.shellDark} receiveShadow />
        <mesh position={[0, 0.24, 0.1]} material={m.slot}><planeGeometry args={[3.4, 2.6]} /></mesh>
        <group ref={anchor} position={[0, 0.24, 0.2]}>
          <mesh geometry={g.glass} material={screen.material} onClick={sit} {...over} />
          <mesh geometry={g.glass} position={[0, 0, 0.012]}>
            <meshStandardMaterial color="#000" roughness={0.08} metalness={0} envMapIntensity={0.38} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>
        <mesh position={[0, -1.42, 0.418]}><planeGeometry args={[1.15, 0.18]} /><meshBasicMaterial map={badge} transparent /></mesh>
        <mesh position={[1.62, -1.44, 0.41]} rotation={[Math.PI / 2, 0, 0]} material={m.shellDark} castShadow onClick={togglePower} {...over}>
          <cylinderGeometry args={[0.15, 0.15, 0.09, 28]} />
        </mesh>
        <mesh position={[1.35, -1.44, 0.415]}><circleGeometry args={[0.035, 16]} /><meshBasicMaterial color={power ? '#5dff6a' : '#a8641b'} toneMapped={false} /></mesh>
        {[-1.72, -1.52, -1.32, -1.12].map((x) => (
          <RoundedBox key={x} args={[0.13, 0.07, 0.06]} radius={0.02} position={[x, -1.44, 0.42]} material={m.shellDark} />
        ))}
        {Array.from({ length: 11 }, (_, i) => (
          <mesh key={i} position={[(i - 5) * 0.25, 1.873, -0.68]} material={m.slot}><boxGeometry args={[0.1, 0.01, 0.7]} /></mesh>
        ))}
        {Array.from({ length: 9 }, (_, i) => [-1, 1].map((s) => (
          <mesh key={`${i}${s}`} position={[s * 2.108, 0.9 - i * 0.2, -0.65]} material={m.slot}><boxGeometry args={[0.01, 0.08, 0.6]} /></mesh>
        )))}
      </group>
    </group>
  );
}
