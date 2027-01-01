// Procedural story architecture: brick fireplace, log-cabin front with a swinging door, frosted night window, frost footprints.
import React, {useMemo, useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {texPBR, type Tex} from '../textures';
import {Fire} from './fire';
import {rng} from './noise';

type V3 = [number, number, number];
const std = (color: string, t?: Tex, rough = 0.85) => { const m = t ? texPBR(t) : null; return new THREE.MeshStandardMaterial({color, map: m?.map ?? null, normalMap: m?.normalMap ?? null, roughness: rough}); };
const Box: React.FC<{d: V3; p: V3; m: THREE.Material}> = ({d, p, m}) => <mesh position={p} material={m} castShadow receiveShadow><boxGeometry args={d} /></mesh>;
/** many copies of one geometry: [position, scale, rotation, shade] */
type Inst = {p: V3; s?: V3; r?: V3; c?: number};
const Many: React.FC<{geo: THREE.BufferGeometry; mat: THREE.Material; at: Inst[]}> = ({geo, mat, at}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current!, o = new THREE.Object3D(), c = new THREE.Color();
    at.forEach((a, i) => { o.position.set(...a.p); o.rotation.set(...(a.r ?? [0, 0, 0])); o.scale.set(...(a.s ?? [1, 1, 1])); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setScalar(a.c ?? 1)); });
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [at]);
  return <instancedMesh ref={ref} args={[geo, mat, at.length]} castShadow receiveShadow frustumCulled={false} />;
};

export const Fireplace: React.FC<{cold?: boolean}> = ({cold}) => {
  const {brickG, bricks, m} = useMemo(() => {
    const rand = rng(12), bricks: Inst[] = [];
    for (let row = 0; row < 13; row++) for (let i = -4; i <= 4; i++) {
      const x = i * 0.23 + (row % 2) * 0.115, y = 0.055 + row * 0.11;
      if (Math.abs(x) > 0.93 || (Math.abs(x) < 0.55 && y < 0.82 - x * x * 0.5)) continue;
      bricks.push({p: [x, y, rand() * 0.02], r: [0, (rand() - 0.5) * 0.04, 0], c: 0.7 + rand() * 0.5});
    }
    return {brickG: new THREE.BoxGeometry(0.215, 0.098, 0.46), bricks, m: {brick: std('#a2503a', 'stone'), dark: std('#120b0a'), wood: std('#5a3520', 'wood', 0.6), log: std('#3b2418', 'bark')}};
  }, []);
  return (<group>
    <Many geo={brickG} mat={m.brick} at={bricks} />
    <Box d={[1.2, 0.9, 0.04]} p={[0, 0.45, -0.18]} m={m.dark} />
    <Box d={[2.2, 0.11, 0.64]} p={[0, 1.49, 0.03]} m={m.wood} />
    <Box d={[2.0, 0.07, 0.75]} p={[0, 0.035, 0.12]} m={m.dark} />
    {[0.5, -0.5].map((a, i) => <mesh key={i} position={[0, 0.13 + i * 0.04, 0.14]} rotation={[0, a, Math.PI / 2]} material={m.log} castShadow><cylinderGeometry args={[0.065, 0.075, 0.7, 10]} /></mesh>)}
    <Fire p={[0, 0.14, 0.17]} s={0.95} cold={cold} />
  </group>);
};

export const CabinFront: React.FC<{open?: boolean; t?: number}> = ({open, t = 0}) => {
  const {logG, logs, icG, icicles, m} = useMemo(() => {
    const rand = rng(31), logs: Inst[] = [], icicles: Inst[] = [];
    const span = (a: number, b: number, y: number) => logs.push({p: [(a + b) / 2, y, 0], s: [1, b - a, 1], r: [0, 0, Math.PI / 2], c: 0.75 + rand() * 0.4});
    for (let i = 0; i < 13; i++) { const y = 0.12 + i * 0.23; if (y < 2.3) { span(-2.7, -0.62, y); span(0.62, 2.7, y); } else span(-2.7, 2.7, y); }
    for (let x = -3.0; x <= 3.0; x += 0.11) { const h = 0.08 + Math.pow(rand(), 3) * 0.4; icicles.push({p: [x + rand() * 0.05, 3.05 - h / 2, 0.52], s: [1, h, 1], r: [Math.PI, 0, 0]}); }
    return {logG: new THREE.CylinderGeometry(0.125, 0.125, 1, 12), logs, icG: new THREE.ConeGeometry(0.028, 1, 6), icicles,
      m: {log: std('#6a432a', 'bark'), trim: std('#3a2418', 'wood'), door: std('#7a4a2a', 'wood', 0.65), snow: std('#e8f0ff', 'snow'), stone: std('#565a68', 'stone'),
        ice: new THREE.MeshStandardMaterial({color: '#cfe8ff', roughness: 0.1, transparent: true, opacity: 0.8, emissive: '#3a5a90', emissiveIntensity: 0.4}),
        glow: new THREE.MeshStandardMaterial({color: '#ffc270', emissive: '#ff9a38', emissiveIntensity: 1.5}), brass: new THREE.MeshStandardMaterial({color: '#e0b050', metalness: 0.8, roughness: 0.3})}};
  }, []);
  const k = open ? THREE.MathUtils.smootherstep(t, 0.15, 1.3) : 0;
  return (<group>
    <Many geo={logG} mat={m.log} at={logs} />
    <Many geo={icG} mat={m.ice} at={icicles} />
    {[-0.66, 0.66].map((x) => <Box key={x} d={[0.13, 2.36, 0.34]} p={[x, 1.18, 0]} m={m.trim} />)}
    <Box d={[1.46, 0.14, 0.36]} p={[0, 2.38, 0]} m={m.trim} />
    <Box d={[1.7, 0.1, 0.5]} p={[0, 0.03, 0.2]} m={m.stone} />
    <Box d={[1.2, 2.3, 0.04]} p={[0, 1.15, -0.2]} m={open ? m.glow : m.trim} />
    <group position={[-0.57, 0, 0.02]} rotation={[0, -k * 1.9, 0]}>
      <Box d={[1.14, 2.26, 0.08]} p={[0.57, 1.15, 0]} m={m.door} />
      {[0.45, 1.15, 1.85].map((y) => <Box key={y} d={[1.14, 0.07, 0.03]} p={[0.57, y, 0.055]} m={m.trim} />)}
      <mesh position={[0.95, 1.05, 0.09]} material={m.brass}><sphereGeometry args={[0.05, 14, 10]} /></mesh>
    </group>
    {k > 0 && <pointLight position={[0, 1.3, 0.55]} color="#ffa54a" intensity={9 * k} distance={6} decay={1.6} />}
    {[-1.65, 1.65].map((x) => <group key={x} position={[x, 1.45, 0.14]}>
      <Box d={[0.82, 0.82, 0.06]} p={[0, 0, 0]} m={m.trim} /><Box d={[0.68, 0.68, 0.02]} p={[0, 0, 0.035]} m={m.glow} />
      <Box d={[0.05, 0.68, 0.03]} p={[0, 0, 0.05]} m={m.trim} /><Box d={[0.68, 0.05, 0.03]} p={[0, 0, 0.05]} m={m.trim} />
      <Box d={[0.95, 0.1, 0.22]} p={[0, -0.45, 0.05]} m={m.snow} />
    </group>)}
    {[-1, 1].map((s) => <mesh key={s} position={[s * 1.55, 3.6, -0.3]} rotation={[0, 0, -s * 0.34]} material={m.snow} castShadow receiveShadow><boxGeometry args={[3.35, 0.2, 1.7]} /></mesh>)}
    {[-0.86, 0.86].map((x) => <group key={x} position={[x, 1.95, 0.3]}>
      <Box d={[0.05, 0.05, 0.3]} p={[0, 0.2, -0.12]} m={m.trim} /><Box d={[0.2, 0.26, 0.2]} p={[0, 0, 0]} m={m.glow} />
      <Box d={[0.26, 0.05, 0.26]} p={[0, 0.16, 0]} m={m.trim} /><Box d={[0.24, 0.04, 0.24]} p={[0, -0.15, 0]} m={m.trim} />
      <pointLight position={[0, 0, 0.3]} color="#ffb45a" intensity={4.5} distance={5} decay={1.6} />
    </group>)}
    <Box d={[6.1, 0.16, 0.2]} p={[0, 3.08, 0.42]} m={m.trim} />
  </group>);
};

export const SnowWindow: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const mat = useMemo(() => new THREE.ShaderMaterial({uniforms: {t: {value: 0}},
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float t; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      void main(){ vec3 c = mix(vec3(0.10,0.16,0.38), vec3(0.02,0.04,0.13), v.y);
        for (int i = 0; i < 3; i++) { float s = 7.0 + float(i) * 5.0; vec2 q = v * s + vec2(sin(t * 0.7 + float(i)) * 0.3, t * (1.4 - float(i) * 0.3)); vec2 id = floor(q);
          vec2 o = vec2(h(id), h(id + 3.1)) * 0.6 + 0.2; c += step(0.55, h(id + 7.7)) * smoothstep(0.14, 0.02, length(fract(q) - o)) * 0.75; }
        float e = min(min(v.x, 1.0 - v.x), min(v.y, 1.0 - v.y));
        float frost = smoothstep(0.2, 0.0, e - (h(floor(v * 60.0)) - 0.5) * 0.07);
        gl_FragColor = vec4(mix(c, vec3(0.55,0.7,0.95), frost * 0.8), 1.0);
        #include <colorspace_fragment>
      }`}), []);
  mat.uniforms.t.value = t;
  const m = useMemo(() => std('#e8ddd0', 'wood'), []);
  return (<group position={[0, 1.4, 0]}>
    <Box d={[1.24, 1.24, 0.08]} p={[0, 0, 0]} m={m} />
    <mesh material={mat} position={[0, 0, 0.045]}><planeGeometry args={[1.08, 1.08]} /></mesh>
    <Box d={[0.06, 1.1, 0.04]} p={[0, 0, 0.07]} m={m} /><Box d={[1.1, 0.06, 0.04]} p={[0, 0, 0.07]} m={m} /><Box d={[1.36, 0.09, 0.2]} p={[0, -0.66, 0.06]} m={m} />
  </group>);
};

/** glowing frost prints that appear one by one from `from` to `to` */
export const FrostPrints: React.FC<{from: [number, number]; to: [number, number]; t: number; n?: number}> = ({from, to, t, n = 8}) => {
  const yaw = Math.atan2(to[0] - from[0], to[1] - from[1]);
  return (<>{Array.from({length: n}, (_, i) => {
    const k = i / (n - 1), a = THREE.MathUtils.clamp((t - i * 0.14) / 0.2, 0, 1), side = i % 2 ? 0.13 : -0.13;
    return a > 0 && <mesh key={i} position={[from[0] + (to[0] - from[0]) * k + Math.cos(yaw) * side, 0.035, from[1] + (to[1] - from[1]) * k - Math.sin(yaw) * side]} rotation={[-Math.PI / 2, 0, yaw]} scale={[0.09, 0.16, 1]}>
      <circleGeometry args={[1, 16]} /><meshBasicMaterial color="#bfefff" transparent opacity={0.85 * a} depthWrite={false} toneMapped={false} /></mesh>;
  })}</>);
};
