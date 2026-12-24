import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { heightAt, mulberry } from '../lib/terrain.js';
import { grassTexture } from '../lib/textures.js';
import { patchNature } from './nature.js';

function Ground() {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(460, 460, 190, 190);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, []);
  const material = useMemo(() => patchNature(new THREE.MeshLambertMaterial({ map: grassTexture(), color: '#f4ffb4' })), []);
  return <mesh geometry={geometry} material={material} receiveShadow />;
}

function Ridges() {
  const layers = useMemo(() => [
    { r: 330, h: 17, base: 3, color: '#86aede', seed: 3 },
    { r: 300, h: 11, base: 0, color: '#6d9fbe', seed: 8 },
  ].map(({ r, h, base, color, seed }) => {
    const N = 420;
    const pos = [];
    const idx = [];
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      const y = base + h * (0.5 + 0.28 * Math.sin(a * 5 + seed) + 0.16 * Math.sin(a * 13 + seed * 2) + 0.05 * Math.sin(a * 41 + seed) + 0.02 * Math.sin(a * 97));
      pos.push(Math.cos(a) * r, -40, Math.sin(a) * r, Math.cos(a) * r, y, Math.sin(a) * r);
      if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    return { g, color };
  }), []);
  return layers.map(({ g, color }) => (
    <mesh key={color} geometry={g}><meshBasicMaterial color={color} side={THREE.DoubleSide} fog={false} /></mesh>
  ));
}

const place = new THREE.Object3D();

function Blades({ count }) {
  const ref = useRef();
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.32, 0.5, 0.05, 0.32, 0.5, 0.05, 0, 1, 0.2], 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(Array(5).fill([0, 1, 0]).flat(), 3));
    const root = [0.42, 0.5, 0.3];
    const mid = [0.8, 0.86, 0.66];
    g.setAttribute('color', new THREE.Float32BufferAttribute([...root, ...root, ...mid, ...mid, 1.25, 1.2, 0.95], 3));
    g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
    return g;
  }, []);
  const material = useMemo(() => patchNature(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), true), []);
  useLayoutEffect(() => {
    const rnd = mulberry(21);
    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      // Denser near the desk, wider and sparser in the distance.
      const r = 2 + 66 * rnd() ** 1.55;
      const a = rnd() * Math.PI * 2;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const far = r / 66;
      place.position.set(x, heightAt(x, z) - 0.03, z);
      place.rotation.set((rnd() - 0.5) * 0.5, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.5);
      const tall = (0.5 + rnd() * 0.7) * (1 - far ** 2 * 0.86);
      place.scale.set(0.1 + far * 0.4 + rnd() * 0.05, tall, tall);
      place.updateMatrix();
      ref.current.setMatrixAt(i, place.matrix);
      ref.current.setColorAt(i, color.setHSL(0.232 + rnd() * 0.035, 0.72, 0.31 + rnd() * 0.12));
    }
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
  }, [count]);
  return <instancedMesh key={count} ref={ref} args={[geometry, material, count]} receiveShadow frustumCulled={false} />;
}

function Flowers({ count }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const rnd = mulberry(77);
    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const r = 9 + 48 * rnd();
      const a = rnd() * Math.PI * 2;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const s = 0.09 + rnd() * 0.08;
      place.position.set(x, heightAt(x, z) + 0.75 + rnd() * 0.4, z);
      place.rotation.set(rnd() * 0.6, rnd() * 6, 0);
      place.scale.set(s, s * 0.45, s);
      place.updateMatrix();
      ref.current.setMatrixAt(i, place.matrix);
      ref.current.setColorAt(i, color.set(rnd() > 0.25 ? '#ffd92e' : '#fffbe8'));
    }
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
  }, [count]);
  return (
    <instancedMesh key={count} ref={ref} args={[null, null, count]} frustumCulled={false}>
      <icosahedronGeometry args={[1, 1]} />
      <meshLambertMaterial />
    </instancedMesh>
  );
}

export default function Meadow({ tier }) {
  return (
    <>
      <Ground />
      <Ridges />
      <Blades count={tier.blades} />
      <Flowers count={tier.flowers} />
    </>
  );
}
