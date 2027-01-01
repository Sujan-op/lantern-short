// Story props: Sam's porch, the church clock, the turtle, spring shoes, the walking stick, the giant hand, breaking shards.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {canvas, rand} from './scene';
type V3 = [number, number, number];
const Box: React.FC<{p: V3; s: V3; c: string; e?: number; r?: V3}> = ({p, s, c, e = 0, r}) => (
  <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={0.7} emissive={c} emissiveIntensity={e} /></mesh>);

export const Porch: React.FC<{locked?: boolean; shake?: number}> = ({shake = 0}) => (
  <group position={[3, 0, 5.4]}>
    <Box p={[0, 0.12, 0.5]} s={[3.4, 0.24, 2.4]} c="#8a5a3a" />
    {Array.from({length: 8}, (_, i) => <Box key={i} p={[-1.5 + i * 0.43, 0.245, 0.5]} s={[0.4, 0.02, 2.4]} c={i % 2 ? '#9a6844' : '#7f5034'} />)}
    <Box p={[0, 1.6, -0.75]} s={[3.4, 2.8, 0.2]} c="#e8d6b0" />
    {Array.from({length: 9}, (_, i) => <Box key={'s' + i} p={[0, 0.45 + i * 0.3, -0.64]} s={[3.4, 0.03, 0.03]} c="#c9b48c" />)}
    <group position={[shake, 0, 0]}><Box p={[0, 1.25, -0.6]} s={[1.0, 2.05, 0.08]} c="#2f6f73" /><Box p={[0, 1.75, -0.55]} s={[0.6, 0.55, 0.03]} c="#ffd58a" e={0.8} />
      <mesh position={[0.34, 1.15, -0.52]}><sphereGeometry args={[0.07, 16, 12]} /><meshStandardMaterial color="#f0c24a" metalness={0.7} roughness={0.3} /></mesh></group>
    {[-1.55, 1.55].map((x) => <Box key={x} p={[x, 1.55, 1.5]} s={[0.16, 2.7, 0.16]} c="#f4efe2" />)}
    <Box p={[0, 2.98, 0.45]} s={[3.8, 0.18, 2.7]} c="#8e3a2e" r={[0.1, 0, 0]} />
    <pointLight position={[0.9, 2.4, 0.4]} intensity={3} distance={5} color="#ffc47a" />
  </group>);

export const ClockTower: React.FC = () => {
  const face = useMemo(() => canvas(512, 512, (g) => { g.fillStyle = '#f6ecd2'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = '#4a2a18'; g.lineWidth = 22; g.stroke();
    g.fillStyle = '#2a1a10'; g.font = '58px "Archivo Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let h = 1; h <= 12; h++) { const a = h * Math.PI / 6 - Math.PI / 2; g.fillText(String(h), 256 + Math.cos(a) * 188, 256 + Math.sin(a) * 188); }
    const hand = (a: number, l: number, w: number) => { g.strokeStyle = '#2a1a10'; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.sin(a) * l, 256 - Math.cos(a) * l); g.stroke(); };
    hand(4 * Math.PI / 6, 105, 24); hand(0, 160, 14);
    g.strokeStyle = 'rgba(60,30,20,0.6)'; g.lineWidth = 5; g.beginPath(); g.moveTo(120, 70); g.lineTo(210, 190); g.lineTo(190, 240); g.lineTo(270, 330); g.lineTo(255, 390); g.stroke(); }), []);
  return (<group position={[18.6, 0, 6.5]}>
    <Box p={[0, 3.6, 0]} s={[2.4, 7.2, 2.4]} c="#a4503c" /><Box p={[0, 7.25, 0]} s={[2.8, 0.3, 2.8]} c="#e8d6b0" />
    <Box p={[0, 8.6, 0]} s={[2.2, 2.5, 2.2]} c="#e8d6b0" /><Box p={[0, 10, 0]} s={[2.8, 0.3, 2.8]} c="#8a5a3a" />
    <mesh position={[0, 11.3, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[1.9, 2.4, 4]} /><meshStandardMaterial color="#2f6f73" roughness={0.6} /></mesh>
    <mesh position={[-1.12, 8.6, 0]} rotation={[0, -Math.PI / 2, 0]}><circleGeometry args={[1.0, 48]} /><meshStandardMaterial map={face} emissive="#ffffff" emissiveMap={face} emissiveIntensity={0.45} /></mesh>
  </group>);
};

export const Turtle: React.FC<{p: V3; ry: number; t: number}> = ({p, ry, t}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.17, 0]} scale={[0.27, 0.19, 0.33]} castShadow><sphereGeometry args={[1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#3f7a42" roughness={0.5} flatShading /></mesh>
    <mesh position={[0, 0.16, 0]} scale={[0.3, 0.05, 0.36]}><cylinderGeometry args={[1, 1, 1, 24]} /><meshStandardMaterial color="#c9b45a" /></mesh>
    <mesh position={[0, 0.2, 0.43]} scale={0.1} castShadow><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#86b860" /></mesh>
    {[-1, 1].map((x) => <mesh key={'e' + x} position={[x * 0.05, 0.245, 0.51]}><sphereGeometry args={[0.018, 8, 8]} /><meshStandardMaterial color="#111" /></mesh>)}
    {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z], i) => <Box key={i} p={[x * 0.2, 0.07, z * 0.2 + 0.04 * Math.sin(t * 9 + i * 1.7)]} s={[0.1, 0.13, 0.11]} c="#86b860" />)}
  </group>);

export const Spring: React.FC<{p: V3; h: number; r?: V3}> = ({p, h, r}) => {
  const g = useMemo(() => new THREE.TubeGeometry(new (class extends THREE.Curve<THREE.Vector3> { getPoint(u: number, o = new THREE.Vector3()) { return o.set(Math.cos(u * Math.PI * 10) * 0.11, u, Math.sin(u * Math.PI * 10) * 0.11); } })(), 120, 0.022, 8), []);
  return <mesh geometry={g} position={p} rotation={r} scale={[1, Math.max(0.05, h), 1]} castShadow><meshStandardMaterial color="#d8dde6" metalness={0.8} roughness={0.25} emissive="#404858" /></mesh>;
};

export const Stick: React.FC<{a: V3; b: V3}> = ({a, b}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} castShadow><cylinderGeometry args={[0.035, 0.045, d.length(), 10]} /><meshStandardMaterial color="#7a4a26" roughness={0.6} /></mesh>;
};

/** the giant's hand: fingers point down, palm rests at p */
export const GreyHand: React.FC<{p: V3}> = ({p}) => {
  const m = <meshStandardMaterial color="#8a8fa6" roughness={0.6} emissive="#171a26" />;
  return (<group position={p}>
    {[-0.21, -0.07, 0.07, 0.21].map((z, i) => <group key={i} position={[-0.2, 0.02, z]} rotation={[0, 0, -0.35]}><mesh castShadow><boxGeometry args={[0.13, 0.36 - Math.abs(i - 1.5) * 0.04, 0.12]} />{m}</mesh></group>)}
    <mesh position={[0.02, 0.24, 0]} rotation={[0, 0, -0.5]} castShadow><boxGeometry args={[0.42, 0.34, 0.62]} />{m}</mesh>
    <mesh position={[0.55, 1.75, 0.1]} rotation={[0.04, 0, -0.3]} castShadow><boxGeometry args={[0.48, 3, 0.52]} />{m}</mesh>
  </group>);
};

export const Shards: React.FC<{u: number; at: V3; h: number}> = ({u, at, h}) => {
  const mesh = useMemo(() => { const m = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.16), new THREE.MeshStandardMaterial({color: '#777b8e', emissive: '#ff6a10', emissiveIntensity: 0.14, flatShading: true}), 620); m.frustumCulled = false; return m; }, []);
  const r = rand(77), o = new THREE.Object3D();
  for (let i = 0; i < 620; i++) { const y0 = r() * h, x0 = (r() - 0.5) * 2.2, z0 = (r() - 0.5) * 4, vx = -(1 + r() * 4), vy = r() * 3, vz = (r() - 0.5) * 7, delay = r() * 0.45, sc = 0.4 + r() * 1.4;
    const k = Math.max(0, u - delay); o.position.set(at[0] + x0 + vx * k, Math.max(0.08, y0 + vy * k - 4.5 * k * k), at[2] + z0 + vz * k); o.rotation.set(k * 5 + i, k * 3, i);
    o.scale.setScalar(u > delay ? sc * Math.max(0, 1 - Math.max(0, k - 1.6)) : 0); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};
