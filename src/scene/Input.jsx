import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, useCursor } from '@react-three/drei';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { loft } from '../lib/geometry.js';
import { materials } from './materials.js';
import { TOP } from './Furniture.jsx';
import { live, typeKey, useExperience } from '../store/experience.js';
import { sound } from '../lib/audio.js';

const U = 0.215;
/* Each row: [label, code, width in key units]. A bare number is a gap. */
const k = (labels, codes) => labels.map((l, i) => [l, codes[i], 1]);
const letters = (s) => k([...s], [...s].map((c) => `Key${c}`));
const ROWS = [
  [['Esc', 'Escape', 1], 1, ...k(['F1', 'F2', 'F3', 'F4'], ['F1', 'F2', 'F3', 'F4']), 0.5, ...k(['F5', 'F6', 'F7', 'F8'], ['F5', 'F6', 'F7', 'F8']), 0.5, ...k(['F9', 'F10', 'F11', 'F12'], ['F9', 'F10', 'F11', 'F12']), 0.3, ...k(['Prt', 'Scr', 'Brk'], ['PrintScreen', 'ScrollLock', 'Pause'])],
  [['`', 'Backquote', 1], ...k([...'1234567890'], [...'1234567890'].map((d) => `Digit${d}`)), ['-', 'Minus', 1], ['=', 'Equal', 1], ['Back', 'Backspace', 2], 0.3, ...k(['Ins', 'Hm', 'Up'], ['Insert', 'Home', 'PageUp']), 0.3, ...k(['Num', '/', '*', '-'], ['NumLock', 'NumpadDivide', 'NumpadMultiply', 'NumpadSubtract'])],
  [['Tab', 'Tab', 1.5], ...letters('QWERTYUIOP'), ['[', 'BracketLeft', 1], [']', 'BracketRight', 1], ['\\', 'Backslash', 1.5], 0.3, ...k(['Del', 'End', 'Dn'], ['Delete', 'End', 'PageDown']), 0.3, ...k(['7', '8', '9', '+'], ['Numpad7', 'Numpad8', 'Numpad9', 'NumpadAdd'])],
  [['Caps', 'CapsLock', 1.75], ...letters('ASDFGHJKL'), [';', 'Semicolon', 1], ["'", 'Quote', 1], ['Enter', 'Enter', 2.25], 3.6, ...k(['4', '5', '6'], ['Numpad4', 'Numpad5', 'Numpad6'])],
  [['Shift', 'ShiftLeft', 2.25], ...letters('ZXCVBNM'), [',', 'Comma', 1], ['.', 'Period', 1], ['/', 'Slash', 1], ['Shift', 'ShiftRight', 2.75], 1.3, ['▲', 'ArrowUp', 1], 1.3, ...k(['1', '2', '3', '↵'], ['Numpad1', 'Numpad2', 'Numpad3', 'NumpadEnter'])],
  [['Ctrl', 'ControlLeft', 1.25], ['⊞', 'MetaLeft', 1.25], ['Alt', 'AltLeft', 1.25], ['', 'Space', 6.25], ['Alt', 'AltRight', 1.25], ['⊞', 'MetaRight', 1.25], ['≡', 'ContextMenu', 1.25], ['Ctrl', 'ControlRight', 1.25], 0.3, ...k(['◄', '▼', '►'], ['ArrowLeft', 'ArrowDown', 'ArrowRight']), 0.3, ['0', 'Numpad0', 2], ['.', 'NumpadDecimal', 1]],
];
const TOTAL = 22.6;

const KEYS = ROWS.flatMap((row, r) => {
  let x = 0;
  return row.flatMap((key) => {
    if (typeof key === 'number') { x += key; return []; }
    const [label, code, w] = key;
    const out = { label, code, w, x: (x + w / 2 - TOTAL / 2) * U, z: (r - 2.5) * U + (r === 0 ? -0.07 : 0) };
    x += w;
    return [out];
  });
});
const indexOf = new Map(KEYS.map((key, i) => [key.code, i]));

const charOf = (key) => {
  if (key.code === 'Space') return ' ';
  if (key.code === 'Backspace' || key.code === 'Enter') return key.code;
  if (key.code === 'NumpadEnter') return 'Enter';
  return key.label.length === 1 && !/[▲▼◄►⊞≡]/.test(key.label) ? key.label.toLowerCase() : '';
};

const dummy = new THREE.Object3D();

export function Keyboard() {
  const m = materials();
  const caps = useRef();
  const marks = useRef();
  const down = useRef(new Float32Array(KEYS.length));
  const [hover, setHover] = useState(false);
  useCursor(hover);
  const G = useMemo(() => {
    const cap = new RoundedBoxGeometry(1, 1, 1, 2, 0.09);
    const p = cap.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setX(i, p.getX(i) * 0.9).setZ(i, p.getZ(i) * 0.84);
    cap.computeVertexNormals();
    const mark = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const cols = 12;
    const cell = 80;
    const rows = Math.ceil(KEYS.length / cols);
    const c = document.createElement('canvas');
    c.width = cols * cell;
    c.height = rows * cell;
    const g = c.getContext('2d');
    g.fillStyle = '#33363d';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const uv = new Float32Array(KEYS.length * 2);
    KEYS.forEach((key, i) => {
      g.font = `600 ${key.label.length > 1 ? 27 : 44}px Arial, sans-serif`;
      g.fillText(key.label, ((i % cols) + 0.5) * cell, (((i / cols) | 0) + 0.52) * cell);
      uv.set([(i % cols) / cols, 1 - (((i / cols) | 0) + 1) / rows], i * 2);
    });
    mark.setAttribute('cell', new THREE.InstancedBufferAttribute(uv, 2));
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    const markMat = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    markMat.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 cell;')
        .replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = uv / vec2(${cols}., ${rows}.) + cell;`);
    };
    const body = loft([
      { w: 5.1, h: 1.66, r: 0.12, z: 0.2 }, { w: 5.2, h: 1.76, r: 0.16, z: 0.12 }, { w: 5.2, h: 1.76, r: 0.16, z: 0 },
    ], { capFront: true });
    body.rotateX(-Math.PI / 2);
    return { cap, mark, markMat, body };
  }, []);

  const lay = () => {
    KEYS.forEach((key, i) => {
      const y = 0.255 - down.current[i] * 0.06;
      dummy.position.set(key.x, y, key.z);
      dummy.scale.set(key.w * U - 0.018, 0.13, U - 0.018);
      dummy.updateMatrix();
      caps.current.setMatrixAt(i, dummy.matrix);
      dummy.position.y = y + 0.067;
      dummy.scale.set(U * 0.86, 1, U * 0.86);
      dummy.updateMatrix();
      marks.current.setMatrixAt(i, dummy.matrix);
    });
    caps.current.instanceMatrix.needsUpdate = true;
    marks.current.instanceMatrix.needsUpdate = true;
  };
  useLayoutEffect(() => { lay(); caps.current.computeBoundingSphere(); }, []);

  useFrame((_, dt) => {
    let moving = false;
    const now = performance.now();
    for (let i = 0; i < KEYS.length; i++) {
      const until = live.keys.get(KEYS[i].code) ?? 0;
      const target = until > now ? 1 : 0;
      const v = THREE.MathUtils.damp(down.current[i], target, 30, dt);
      if (Math.abs(v - down.current[i]) > 0.001) { down.current[i] = v; moving = true; }
    }
    if (moving) lay();
  });

  // The visitor's own keyboard drives the 3D one while this chapter is on screen.
  useEffect(() => {
    const press = (e) => {
      const s = useExperience.getState();
      if (s.mode !== 'story' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (indexOf.has(e.code)) live.keys.set(e.code, Infinity);
      if (s.chapter !== 3) return;
      const onControl = document.activeElement?.closest?.('button, a, input, textarea');
      if ((e.key === ' ' || e.key === 'Enter') && onControl) return;
      if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter') {
        if (e.key === ' ') e.preventDefault();
        typeKey(e.key);
        if (!e.repeat) sound.cue('key');
      }
    };
    const lift = (e) => live.keys.set(e.code, 0);
    const clear = () => live.keys.clear();
    // A button clicked with the mouse lets go of the focus, or the space bar would press it again instead of typing.
    const release = (e) => { if (e.detail > 0) e.target.closest?.('.story button')?.blur(); };
    addEventListener('keydown', press);
    addEventListener('keyup', lift);
    addEventListener('blur', clear);
    addEventListener('click', release);
    return () => { removeEventListener('keydown', press); removeEventListener('keyup', lift); removeEventListener('blur', clear); removeEventListener('click', release); };
  }, []);

  const tap = (e) => {
    e.stopPropagation();
    if (e.delta > 6 || e.instanceId == null) return;
    const key = KEYS[e.instanceId];
    live.keys.set(key.code, performance.now() + 130);
    sound.cue('key');
    const ch = charOf(key);
    if (ch) typeKey(ch);
  };

  return (
    <group position={[-0.75, TOP + 0.02, 2.55]} rotation={[0.07, 0, 0]}>
      <mesh geometry={G.body} material={m.shell} castShadow receiveShadow />
      <mesh position={[0, 0.203, 0.02]} rotation={[-Math.PI / 2, 0, 0]} material={m.shellDark} receiveShadow><planeGeometry args={[4.92, 1.44]} /></mesh>
      <instancedMesh ref={caps} args={[G.cap, m.key, KEYS.length]} castShadow receiveShadow onClick={tap} onPointerOver={() => setHover(true)} onPointerOut={() => setHover(false)} />
      <instancedMesh ref={marks} args={[G.mark, G.markMat, KEYS.length]} raycast={() => null} />
    </group>
  );
}

export function Mouse() {
  const m = materials();
  const ref = useRef();
  const { body, seams } = useMemo(() => {
    const surface = (u, a) => {
      // u: 0 front to 1 back. a: 0 to PI across the back of the mouse.
      const w = 0.35 * Math.sin(Math.PI * (0.17 + 0.73 * u)) ** 0.42;
      const h = 0.42 * Math.sin(Math.PI * (0.1 + 0.86 * u) ** 0.92) ** 0.6;
      const c = Math.cos(a);
      const s = Math.sin(a);
      return [Math.sign(c) * Math.abs(c) ** 0.72 * w, 0.03 + s ** 0.75 * h, -0.62 + u * 1.24];
    };
    const g = new THREE.PlaneGeometry(1, 1, 36, 36);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, ...surface(p.getY(i) + 0.5, (0.5 + p.getX(i)) * Math.PI));
    g.computeVertexNormals();
    const line = (pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 40, 0.009, 6);
    const t = (n) => Array.from({ length: n }, (_, i) => i / (n - 1));
    return {
      body: g,
      seams: [line(t(14).map((i) => surface(0.02 + i * 0.4, Math.PI / 2))), line(t(24).map((i) => surface(0.42, 0.05 + i * (Math.PI - 0.1))))],
    };
  }, []);
  useFrame((_, dt) => {
    const p = ref.current.position;
    p.x = THREE.MathUtils.damp(p.x, live.pointer.x * 0.35, 9, dt);
    p.z = THREE.MathUtils.damp(p.z, -live.pointer.y * 0.3, 9, dt);
  });
  return (
    <group position={[2.9, TOP, 2.7]}>
      <RoundedBox args={[2, 0.05, 2]} radius={0.024} position={[0, 0.026, 0]} material={m.pad} receiveShadow castShadow />
      <group ref={ref}>
        <group position={[0, 0.05, 0]} rotation={[0, 0.06, 0]}>
          <mesh geometry={body} material={m.shell} castShadow receiveShadow />
          {seams.map((g, i) => <mesh key={i} geometry={g} material={m.trim} />)}
          <mesh position={[0, 0.33, -0.36]} rotation={[0, 0, Math.PI / 2]} material={m.trim} castShadow><cylinderGeometry args={[0.1, 0.1, 0.07, 24]} /></mesh>
        </group>
      </group>
    </group>
  );
}
