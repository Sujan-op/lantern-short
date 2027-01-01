// Soft GPU particle systems with custom GLSL radial falloff (no blocky squares).
// Deterministic in `t` so every Remotion frame renders identically.
import React, {useMemo, useEffect} from 'react';
import * as THREE from 'three';

export type ParticleKind = 'snow' | 'rain' | 'embers' | 'fireflies' | 'dust';

const VERT = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uSize;
  uniform float uKind; // 0=snow, 1=rain, 2=embers, 3=fireflies, 4=dust
  uniform vec3 uExtent;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float s = aSeed;
    if (uKind < 0.5) {
      p.y = mod(p.y - uTime * (0.65 + s * 0.55), uExtent.y);
      p.x += sin(uTime * (0.8 + s) + s * 20.0) * 0.45;
      p.z += cos(uTime * (0.6 + s) + s * 15.0) * 0.35;
      vAlpha = 0.78;
    } else if (uKind < 1.5) {
      p.y = mod(p.y - uTime * (6.5 + s * 3.0), uExtent.y);
      p.x += sin(s * 12.0) * 0.1;
      vAlpha = 0.48;
    } else if (uKind < 2.5) {
      float life = fract(uTime * (0.28 + s * 0.25) + s);
      p.y = life * uExtent.y;
      p.x += sin(uTime * 2.2 + s * 30.0) * (0.25 + life * 0.5);
      p.z += cos(uTime * 1.9 + s * 25.0) * (0.25 + life * 0.4);
      vAlpha = sin(life * 3.14159);
    } else if (uKind < 3.5) {
      p.x += sin(uTime * (0.7 + s * 0.5) + s * 40.0) * 0.8;
      p.y += sin(uTime * (0.9 + s * 0.4) + s * 25.0) * 0.55;
      p.z += cos(uTime * (0.6 + s * 0.5) + s * 35.0) * 0.8;
      vAlpha = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(uTime * (2.5 + s * 3.0) + s * 50.0), 2.0);
    } else {
      p.x += sin(uTime * 0.3 + s * 30.0) * 0.6;
      p.y += cos(uTime * 0.22 + s * 20.0) * 0.35;
      vAlpha = 0.32;
    }
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (280.0 / max(-mv.z, 1.0));
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    float a = smoothstep(0.5, 0.08, d) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(uColor, a);
  }
`;

const KIND_ID: Record<ParticleKind, number> = {snow: 0, rain: 1, embers: 2, fireflies: 3, dust: 4};
const DEFAULT_COL: Record<ParticleKind, string> = {snow: '#f2f6ff', rain: '#c8def6', embers: '#ff8a3a', fireflies: '#ffe87a', dust: '#e8d9bd'};

export const ParticleField: React.FC<{
  kind?: ParticleKind; count?: number; extent?: [number, number, number];
  p?: [number, number, number]; t?: number; size?: number; color?: string; seed?: number;
}> = ({kind = 'fireflies', count = 240, extent = [18, 9, 18], p = [0, 0, 0], t = 0, size = 0.14, color, seed = 7}) => {
  const {geo, mat} = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    let s = seed * 9301 + 49297;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (r() - 0.5) * extent[0];
      pos[i * 3 + 1] = r() * extent[1];
      pos[i * 3 + 2] = (r() - 0.5) * extent[2];
      seeds[i] = r();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, transparent: true,
      depthWrite: false, blending: kind === 'embers' || kind === 'fireflies' ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: {
        uTime: {value: t},
        uSize: {value: size},
        uKind: {value: KIND_ID[kind]},
        uExtent: {value: new THREE.Vector3(...extent)},
        uColor: {value: new THREE.Color(color ?? DEFAULT_COL[kind])},
      },
    });
    return {geo: g, mat: m};
  }, [count, extent[0], extent[1], extent[2], kind, seed]);

  useEffect(() => {
    mat.uniforms.uTime.value = t;
    mat.uniforms.uSize.value = size;
    mat.uniforms.uColor.value.set(color ?? DEFAULT_COL[kind]);
  }, [mat, t, size, color, kind]);

  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);
  return <points position={p} geometry={geo} material={mat} frustumCulled={false} />;
};
