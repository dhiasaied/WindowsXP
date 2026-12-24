import * as THREE from 'three';
import { speckle, woodTexture } from '../lib/textures.js';

const std = (o) => new THREE.MeshStandardMaterial(o);
let set;

/** One shared set of materials, so objects batch well and age the same way. */
export function materials() {
  if (set) return set;
  const grain = speckle();
  set = {
    shell: std({ color: '#e8dfca', roughness: 0.62, bumpMap: grain, bumpScale: 0.35 }),
    shellDark: std({ color: '#c6bda8', roughness: 0.66, bumpMap: grain, bumpScale: 0.35 }),
    key: std({ color: '#efe8d8', roughness: 0.55 }),
    trim: std({ color: '#2b2f36', roughness: 0.5 }),
    slot: std({ color: '#14161a', roughness: 0.9 }),
    silver: std({ color: '#c3c8ce', roughness: 0.32, metalness: 0.85 }),
    steel: std({ color: '#c9ced3', roughness: 0.5, metalness: 0.35, side: THREE.DoubleSide }),
    wood: std({ map: woodTexture(), color: '#ffe9cc', roughness: 0.55 }),
    leg: std({ color: '#3a3f47', roughness: 0.4, metalness: 0.6 }),
    cable: std({ color: '#33363b', roughness: 0.7 }),
    board: std({ color: '#1d6b45', roughness: 0.6 }),
    chip: std({ color: '#1b1d21', roughness: 0.45 }),
    copper: std({ color: '#d79a4e', roughness: 0.3, metalness: 0.9 }),
    ribbon: std({ color: '#aeb4bd', roughness: 0.8, side: THREE.DoubleSide }),
    fabric: std({ color: '#46597c', roughness: 0.95, bumpMap: grain, bumpScale: 0.8 }),
    pad: std({ color: '#4a74ad', roughness: 0.95, bumpMap: grain, bumpScale: 0.5 }),
    rubber: std({ color: '#26282c', roughness: 0.85 }),
    ceramic: new THREE.MeshPhysicalMaterial({ color: '#f4f1ea', roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
  };
  return set;
}
