import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { materials } from './materials.js';
import { cable } from '../lib/geometry.js';
import { canvasTexture } from '../lib/textures.js';
import { live } from '../store/experience.js';

export const TOP = 7.4;

/** Rounded board whose grain runs along it, at the same scale on every board. */
function Plank({ args, radius = 0.05, ...props }) {
  const [w, h, d] = args;
  const g = useMemo(() => {
    const box = new RoundedBoxGeometry(w, h, d, 3, radius);
    const p = box.attributes.position;
    const n = box.attributes.normal;
    const uv = box.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const side = Math.abs(n.getX(i)) > 0.7;
      const top = Math.abs(n.getY(i)) > 0.7;
      uv.setXY(i, (side ? p.getZ(i) : p.getX(i)) / 11 + w * 0.13, (top ? p.getZ(i) : p.getY(i)) / 5.5 + h * 0.21);
    }
    return box;
  }, [w, h, d, radius]);
  return <mesh geometry={g} material={materials().wood} castShadow receiveShadow {...props} />;
}

export function Desk() {
  const m = materials();
  return (
    <group>
      <Plank args={[17, 0.32, 8]} radius={0.08} position={[0, TOP - 0.16, 0]} />
      {[-7.9, 7.9].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {[-3.2, 3.2].map((z) => (
            <RoundedBox key={z} args={[0.36, 7.2, 0.36]} radius={0.06} position={[0, 3.55, z]} material={m.leg} castShadow />
          ))}
          <mesh position={[0, 0.9, 0]} material={m.leg} castShadow><boxGeometry args={[0.22, 0.22, 6.2]} /></mesh>
          <mesh position={[0, 6.85, 0]} material={m.leg}><boxGeometry args={[0.22, 0.4, 6.2]} /></mesh>
        </group>
      ))}
      <Plank args={[15.6, 2.6, 0.16]} position={[0, 5.6, -3.3]} />
      <group position={[5.6, 4.7, 0.1]}>
        <Plank args={[3.6, 4.6, 6]} />
        {[1.45, 0.35, -1.2].map((y, i) => (
          <group key={y} position={[0, y, 3.06]}>
            <Plank args={[3.35, i === 2 ? 1.9 : 0.98, 0.12]} />
            <mesh position={[0, 0.1, 0.16]} material={m.silver} castShadow><boxGeometry args={[1.1, 0.1, 0.12]} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/** Waits beside the desk, then rolls into place and turns round for the last chapter. */
export function Chair() {
  const root = useRef();
  useFrame(() => {
    const t = THREE.MathUtils.smootherstep(live.progress, 4.15, 4.95);
    root.current.position.set(THREE.MathUtils.lerp(12.4, 7.2, t), 0, THREE.MathUtils.lerp(1.2, 7.6, t));
    root.current.rotation.y = THREE.MathUtils.lerp(-1.1, -0.35, t);
  });
  const m = materials();
  const back = useMemo(() => {
    const g = new THREE.BoxGeometry(4, 4.2, 0.55, 14, 14, 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) / 2;
      const y = p.getY(i) / 2.1;
      const k = 1 - 0.14 * y ** 4;
      p.setXYZ(i, p.getX(i) * k * (1 - 0.1 * Math.abs(y) ** 3), p.getY(i) * (1 - 0.1 * x ** 4), p.getZ(i) * (1 - 0.4 * x ** 6) + x * x * 0.45 + Math.sin(y * 2.2) * 0.12);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group ref={root}>
      <RoundedBox args={[4.4, 0.75, 4.2]} radius={0.34} smoothness={5} position={[0, 4.6, 0]} material={m.fabric} castShadow receiveShadow />
      <mesh geometry={back} position={[0, 7.8, -2]} rotation={[-0.12, 0, 0]} material={m.fabric} castShadow />
      <mesh position={[0, 5.2, -2.35]} rotation={[-0.08, 0, 0]} material={m.trim} castShadow><boxGeometry args={[0.7, 3, 0.2]} /></mesh>
      <mesh position={[0, 4.15, -1.2]} material={m.trim}><boxGeometry args={[0.7, 0.2, 2.6]} /></mesh>
      <mesh position={[0, 2.7, 0]} material={m.silver} castShadow><cylinderGeometry args={[0.22, 0.22, 3, 20]} /></mesh>
      <mesh position={[0, 1.9, 0]} material={m.trim} castShadow><cylinderGeometry args={[0.36, 0.42, 1.9, 20]} /></mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
          <mesh position={[0, 0.95, 1.15]} rotation={[0.12, 0, 0]} material={m.trim} castShadow><boxGeometry args={[0.42, 0.3, 2.4]} /></mesh>
          <mesh position={[0, 0.42, 2.2]} rotation={[0, 0, Math.PI / 2]} material={m.rubber} castShadow><cylinderGeometry args={[0.38, 0.38, 0.34, 18]} /></mesh>
        </group>
      ))}
    </group>
  );
}

export function Mug(props) {
  const m = materials();
  const cup = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.4, 0], [0.45, 0.05], [0.46, 1.02], [0.44, 1.05], [0.41, 1.02], [0.4, 0.12], [0, 0.1]].map((p) => new THREE.Vector2(...p)), 40), []);
  const art = useMemo(() => canvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = '#8cc6f5'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; [[60, 34, 18], [80, 30, 24], [104, 36, 16]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    g.fillStyle = '#5aa325'; g.beginPath(); g.moveTo(0, 88); g.quadraticCurveTo(70, 48, 150, 82); g.quadraticCurveTo(210, 104, 256, 72); g.lineTo(256, 128); g.lineTo(0, 128); g.fill();
  }), []);
  return (
    <group {...props}>
      <mesh geometry={cup} material={m.ceramic} castShadow />
      <mesh position={[0, 0.54, 0]} rotation={[0, -0.9, 0]}>
        <cylinderGeometry args={[0.467, 0.462, 0.6, 32, 1, true, 0, 1.9]} />
        <meshStandardMaterial map={art} roughness={0.3} />
      </mesh>
      <mesh position={[0.5, 0.55, 0]} material={m.ceramic} castShadow><torusGeometry args={[0.27, 0.06, 10, 28]} /></mesh>
      <mesh position={[0, 0.88, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.41, 32]} /><meshStandardMaterial color="#3a2012" roughness={0.15} /></mesh>
    </group>
  );
}

/** Everything that plugs in, including one lead that runs off the desk and into the grass. */
export function Cables() {
  const m = materials();
  const geos = useMemo(() => [
    cable([[-0.6, TOP + 0.5, -2.6], [0.4, TOP + 0.1, -3.4], [2.4, TOP + 0.06, -3.2], [5, TOP + 0.5, -2.6]], 0.07),
    cable([[-0.6, TOP + 0.14, 1.75], [-0.5, TOP + 0.07, 1.2], [1.7, TOP + 0.06, 0.2], [2.6, TOP + 0.06, -2.6], [5, TOP + 0.6, -2.6]], 0.045),
    cable([[2.75, TOP + 0.12, 2.15], [2.8, TOP + 0.06, 1.5], [3, TOP + 0.05, -0.4], [3.3, TOP + 0.06, -2.7], [5, TOP + 0.8, -2.6]], 0.04),
    cable([[5.4, TOP + 0.6, -2.5], [5.3, TOP + 0.4, -4.1], [4.6, 4, -4.5], [3.4, 0.6, -5], [-2, 0.35, -7], [-9, 0.3, -6], [-14, 0.4, -10], [-22, 0.3, -12]], 0.09, 90),
  ], []);
  return geos.map((g, i) => <mesh key={i} geometry={g} material={m.cable} castShadow />);
}
