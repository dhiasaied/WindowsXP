import * as THREE from 'three';
import { noiseTexture } from '../lib/textures.js';

export const SUN = new THREE.Vector3(-0.55, 0.72, 0.42).normalize();
export const shared = { uTime: { value: 0 }, uNoise: { value: null } };

/** Adds drifting cloud shadows, broad colour variation and (for blades) wind to a built-in material. */
export function patchNature(material, blade = false) {
  shared.uNoise.value ??= noiseTexture();
  material.onBeforeCompile = (s) => {
    s.uniforms.uTime = shared.uTime;
    s.uniforms.uNoise = shared.uNoise;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime; uniform sampler2D uNoise; varying vec3 vWorld;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${blade ? `vec3 root = instanceMatrix[3].xyz;
        float gust = textureLod(uNoise, root.xz * .012 - vec2(uTime * .035, uTime * .012), 0.).r;
        float sway = (gust - .4) * 1.5 + sin(uTime * 2.4 + root.x * .7 + root.z * .5) * .1;
        transformed.xz += sway * position.y * position.y * .55;
        vWorld = root;` : 'vWorld = (modelMatrix * vec4(transformed, 1.)).xyz;'}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uTime; uniform sampler2D uNoise; varying vec3 vWorld;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float broad = texture2D(uNoise, vWorld.xz * .0061).r;
        float cloud = texture2D(uNoise, vWorld.xz * .0019 - vec2(uTime * .0016, 0.)).r;
        diffuseColor.rgb *= mix(vec3(.74, .84, .6), vec3(1.2, 1.1, .92), smoothstep(.3, .7, broad));
        diffuseColor.rgb *= mix(.62, 1.1, smoothstep(.64, .5, cloud));`);
  };
  material.customProgramCacheKey = () => (blade ? 'blade' : 'ground');
  return material;
}
