import { useMemo } from 'react';
import * as THREE from 'three';
import { Environment } from '@react-three/drei';
import { SUN, shared } from './nature.js';
import { noiseTexture } from '../lib/textures.js';

const vertexShader = `varying vec3 vDir;
void main(){ vDir = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`;

const fragmentShader = `uniform float uTime; uniform sampler2D uNoise; uniform vec3 uSun; uniform float uGround;
varying vec3 vDir;
float puff(vec2 p){
  return texture2D(uNoise, p).r * .56 + texture2D(uNoise, p * 2.7 + .31).r * .24 + texture2D(uNoise, p * 7.1 + .7).r * .13 + texture2D(uNoise, p * 17.).r * .07;
}
void main(){
  vec3 d = normalize(vDir);
  float h = max(d.y, 0.);
  vec3 col = mix(vec3(.62, .82, .98), vec3(.19, .46, .9), smoothstep(0., .3, h));
  col = mix(col, vec3(.05, .2, .62), smoothstep(.25, .95, h));
  float s = max(dot(d, uSun), 0.);
  vec2 p = d.xz / (h + .16) * .1 + vec2(uTime * .0011, .13);
  float n = puff(p);
  float m = smoothstep(.49, .68, n);
  float thick = smoothstep(.5, .78, puff(p + uSun.xz * .012));
  vec3 cloud = mix(vec3(1.), vec3(.72, .8, .92), thick * .75);
  col = mix(col, cloud, m * smoothstep(.015, .12, h) * .96);
  float wisp = texture2D(uNoise, p * vec2(.5, 2.4) + .5).r;
  col = mix(col, vec3(1.), smoothstep(.5, .85, wisp) * .28 * smoothstep(.05, .3, h));
  col += vec3(1., .93, .75) * (pow(s, 600.) * 6. * uGround + pow(s, 12.) * .12);
  col = mix(col, vec3(.2, .36, .08), uGround * smoothstep(.0, -.06, d.y));
  gl_FragColor = vec4(col, 1.);
  gl_FragColor.rgb = pow(gl_FragColor.rgb, vec3(1.25));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function Dome({ ground = 0 }) {
  const material = useMemo(() => new THREE.ShaderMaterial({
    vertexShader, fragmentShader, side: THREE.BackSide, depthWrite: false, toneMapped: false,
    uniforms: { uTime: shared.uTime, uNoise: { value: noiseTexture() }, uSun: { value: SUN }, uGround: { value: ground } },
  }), [ground]);
  return (
    <mesh frustumCulled={false} renderOrder={-10} material={material}>
      <sphereGeometry args={[ground ? 40 : 500, 32, 24]} />
    </mesh>
  );
}

export default function Sky() {
  return (
    <>
      <Dome />
      {/* The same sky, captured once, lights and reflects in every object. */}
      <Environment frames={1} resolution={256} environmentIntensity={0.75}>
        <Dome ground={1} />
      </Environment>
    </>
  );
}
