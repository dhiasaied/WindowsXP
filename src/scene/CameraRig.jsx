import { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { SHOTS } from '../data/shots.js';
import { live } from '../store/experience.js';
import { screenAnchor } from './Monitor.jsx';
import { reducedMotion } from '../lib/quality.js';

const mix = THREE.MathUtils.lerp;

export default function CameraRig() {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const w = useMemo(() => ({
    calm: reducedMotion(), first: true,
    pos: new THREE.Vector3(), at: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3(),
    eye: new THREE.Vector3(), look: new THREE.Vector3(), q: new THREE.Quaternion(), sway: new THREE.Vector2(),
    cur: { pos: new THREE.Vector3(), at: new THREE.Vector3(), fov: 32, sx: 0, sy: 0 },
  }), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const portrait = size.width / size.height < 0.9;
    const shot = (i) => (portrait ? { ...SHOTS[i], ...SHOTS[i].m } : SHOTS[i]);
    const p = Math.min(SHOTS.length - 1, Math.max(0, live.progress));
    const i = Math.min(SHOTS.length - 2, Math.floor(p));
    const A = shot(i);
    const B = shot(i + 1);
    // Rest on each shot for a while, then travel.
    const t = THREE.MathUtils.smootherstep(p - i, 0.22, 0.98);
    w.pos.lerpVectors(w.a.fromArray(A.pos), w.b.fromArray(B.pos), t);
    w.pos.y += Math.sin(t * Math.PI) * 0.9;
    w.pos.z += Math.sin(t * Math.PI) * 2.2;
    w.at.lerpVectors(w.a.fromArray(A.at), w.b.fromArray(B.at), t);
    const c = w.cur;
    const k = w.first || w.calm ? 1 : 1 - Math.exp(-6 * dt);
    w.first = false;
    c.pos.lerp(w.pos, k);
    c.at.lerp(w.at, k);
    c.fov = mix(c.fov, mix(A.fov, B.fov, t), k);
    c.sx = mix(c.sx, mix(A.sx, B.sx, t), k);
    c.sy = mix(c.sy, mix(A.sy, B.sy, t), k);

    const e = live.enter;
    if (!w.calm) w.sway.lerp(w.a.set(live.pointer.x, live.pointer.y, 0), 1 - Math.exp(-3 * dt));
    camera.position.copy(c.pos);
    camera.position.x += w.sway.x * 0.35 * (1 - e);
    camera.position.y += w.sway.y * 0.22 * (1 - e);
    camera.lookAt(c.at);
    let fov = c.fov;

    if (e > 0 && screenAnchor.object) {
      // End close enough for the glass to cover the whole window.
      fov = mix(fov, 30, e);
      const half = Math.tan(THREE.MathUtils.degToRad(15));
      const aspect = size.width / size.height;
      const dist = Math.min(screenAnchor.h / 2 / half, screenAnchor.w / 2 / (half * aspect)) * 0.86;
      screenAnchor.object.localToWorld(w.eye.set(0, 0, dist + 0.14));
      screenAnchor.object.localToWorld(w.look.set(0, 0, 0));
      w.q.copy(camera.quaternion);
      const from = w.pos.copy(camera.position);
      camera.position.copy(w.eye);
      camera.lookAt(w.look);
      const turn = Math.min(1, e * 1.25);
      camera.quaternion.slerpQuaternions(w.q, camera.quaternion.clone(), turn);
      camera.position.lerpVectors(from, w.eye, e);
    }
    camera.fov = fov;
    camera.setViewOffset(size.width, size.height, -c.sx * size.width * (1 - e), c.sy * size.height * (1 - e), size.width, size.height);
  });
  return null;
}
