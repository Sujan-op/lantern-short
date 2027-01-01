// Shader flame (animated noise on crossed planes) with embers and a flickering light. cold = ghost-blue fire.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {ParticleField} from './particles';

const VERT = 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }';
const FRAG = `uniform float t; uniform float seed; uniform vec3 c0; uniform vec3 c1; uniform vec3 c2; varying vec2 v;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  void main(){
    vec2 q = vec2(v.x * 3.0 + seed, v.y * 3.0 - t * 2.6);
    float f = n(q) * 0.65 + n(q * 2.4 - t) * 0.35;
    float x = (v.x - 0.5 + (f - 0.5) * 0.35 * v.y) * 2.0;
    float body = 1.0 - abs(x) / max(1.0 - v.y, 0.05) - v.y * 0.35 + (f - 0.5) * 1.1;
    float a = smoothstep(0.0, 0.35, body) * smoothstep(0.0, 0.08, v.y);
    if (a < 0.01) discard;
    vec3 col = mix(c0, c1, smoothstep(0.1, 0.55, body)); col = mix(col, c2, smoothstep(0.55, 0.95, body));
    gl_FragColor = vec4(col * 1.5, a * 0.85);
  }`;
const PAL = {warm: ['#d8260a', '#ff8a14', '#ffe9a0'], cold: ['#1630c8', '#2fb6ff', '#e6fbff']};
const Flame: React.FC<{w: number; h: number; x: number; z: number; ry: number; seed: number; cold: boolean; t: number}> = ({w, h, x, z, ry, seed, cold, t}) => {
  const m = useMemo(() => { const [a, b, c] = PAL[cold ? 'cold' : 'warm'].map((s) => ({value: new THREE.Color(s)}));
    return new THREE.ShaderMaterial({vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: {t: {value: 0}, seed: {value: seed}, c0: a, c1: b, c2: c}}); }, [cold, seed]);
  m.uniforms.t.value = t;
  return <mesh material={m} position={[x, h / 2, z]} rotation={[0, ry, 0]}><planeGeometry args={[w, h]} /></mesh>;
};
export const Fire: React.FC<{p: [number, number, number]; s?: number; cold?: boolean; light?: number}> = ({p, s = 1, cold = false, light = 7}) => {
  const t = useCurrentFrame() / 30, k = 1 + Math.sin(t * 11) * 0.09 + Math.sin(t * 23.7) * 0.06;
  return (<group position={p} scale={s}>
    <Flame w={0.55} h={0.7 * k} x={0} z={0} ry={0} seed={1} cold={cold} t={t} />
    <Flame w={0.4} h={0.5} x={-0.16} z={0.04} ry={0.6} seed={4} cold={cold} t={t} />
    <Flame w={0.4} h={0.55} x={0.17} z={0.02} ry={-0.6} seed={9} cold={cold} t={t} />
    {!cold && <ParticleField kind="embers" count={26} extent={[0.5, 1.1, 0.2]} p={[0, 0.1, 0.05]} t={t} size={0.04} />}
    <pointLight position={[0, 0.4, 0.5]} color={cold ? '#4fc4ff' : '#ff8a2a'} intensity={light * k} distance={8} decay={1.7} />
  </group>);
};
