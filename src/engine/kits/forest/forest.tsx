// Forest kit (procedural). Pieces use {p, ry, scale, color}.
import '../../../library/procedural/bevel';
import React from 'react';
import {Pine, Broadleaf, Shrub, Rock, Meadow} from '../../../library/procedural/flora';
import {Halo} from '../../../library/procedural/glow';
import {woodMat, stoneMat, paintedMetalMat, glowMat, soilMat, grassMat, stdMat, rep} from '../../../library/reusable/materials';

type P = {p?: [number, number, number]; ry?: number; scale?: number; color?: string};
const G: React.FC<P & {children: React.ReactNode}> = ({p = [0, 0, 0], ry = 0, scale = 1, children}) => <group position={p} rotation={[0, ry, 0]} scale={scale}>{children}</group>;

export const PineTree: React.FC<P> = (q) => <G {...q}><Pine /></G>;
export const LeafyTree: React.FC<P> = (q) => <G {...q}><Broadleaf color={q.color} seed={Math.abs(Math.round((q.p?.[0] ?? 1) * 7)) + 3} /></G>;
export const Bush: React.FC<P> = (q) => <G {...q}><Shrub color={q.color} seed={Math.abs(Math.round((q.p?.[0] ?? 1) * 5)) + 2} /></G>;
export const RockCluster: React.FC<P> = (q) => (<G {...q}>
  <Rock p={[0, 0.24, 0]} s={[0.52, 0.4, 0.46]} seed={2} /><Rock p={[0.55, 0.13, 0.2]} s={[0.26, 0.22, 0.27]} seed={5} ry={1.3} /><Rock p={[-0.42, 0.1, 0.28]} s={[0.19, 0.15, 0.21]} seed={9} ry={2.4} />
</G>);
export const Mushroom: React.FC<P> = (q) => (<G {...q}>
  {[[0, 0.3, 0], [0.22, 0.18, 0.12], [-0.19, 0.14, 0.15]].map(([x, h, z], i) => <group key={i} position={[x, 0, z]}>
    <mesh castShadow position={[0, h / 2, 0]} material={stdMat('#efe6d2', 0.8)}><cylinderGeometry args={[h * 0.13, h * 0.2, h, 12]} /></mesh>
    <mesh castShadow position={[0, h, 0]} material={stdMat(q.color ?? '#d0342c', 0.45)}><sphereGeometry args={[h * 0.55, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    {[0, 1, 2, 3, 4].map((j) => <mesh key={j} position={[Math.cos(j * 1.26) * h * 0.34, h * 1.41, Math.sin(j * 1.26) * h * 0.34]} material={stdMat('#fff8ea', 0.7)}><sphereGeometry args={[h * 0.07, 8, 6]} /></mesh>)}
  </group>)}
</G>);
export const StoneLantern: React.FC<P> = (q) => { const s = stoneMat('#8d8a82'); return (<G {...q}>
  <mesh castShadow position={[0, 0.08, 0]} material={s}><cylinderGeometry args={[0.3, 0.36, 0.16, 6]} /></mesh>
  <mesh castShadow position={[0, 0.48, 0]} material={s}><cylinderGeometry args={[0.1, 0.14, 0.66, 8]} /></mesh>
  <mesh castShadow position={[0, 0.85, 0]} material={s}><cylinderGeometry args={[0.27, 0.18, 0.12, 6]} /></mesh>
  <mesh position={[0, 1.03, 0]} material={glowMat('#ffc36a', 1.8)}><bevelBoxGeometry args={[0.22, 0.22, 0.22]} /></mesh>
  {[-1, 1].flatMap((x) => [-1, 1].map((z) => <mesh key={`${x}${z}`} position={[x * 0.13, 1.03, z * 0.13]} material={s}><bevelBoxGeometry args={[0.05, 0.24, 0.05]} /></mesh>))}
  <mesh castShadow position={[0, 1.25, 0]} material={s}><coneGeometry args={[0.38, 0.22, 6]} /></mesh>
  <mesh position={[0, 1.41, 0]} material={s}><sphereGeometry args={[0.07, 10, 8]} /></mesh>
  <Halo p={[0, 1.03, 0.14]} size={1.1} />
</G>); };
export const ParkBench: React.FC<P> = (q) => { const w = woodMat('#8a5a33', 'oak'), m = paintedMetalMat('#2e3a30'); return (<G {...q}>
  {[0.26, 0.06, -0.14].map((z) => <mesh key={z} castShadow position={[0, 0.5, z]} material={w}><bevelBoxGeometry args={[1.8, 0.055, 0.16]} /></mesh>)}
  {[0.76, 0.98].map((y, i) => <mesh key={y} castShadow position={[0, y, -0.27 - i * 0.04]} rotation={[-0.18, 0, 0]} material={w}><bevelBoxGeometry args={[1.8, 0.15, 0.05]} /></mesh>)}
  {[-0.82, 0.82].map((x) => <group key={x}>
    <mesh castShadow position={[x, 0.25, 0.24]} material={m}><bevelBoxGeometry args={[0.08, 0.5, 0.1]} /></mesh>
    <mesh castShadow position={[x, 0.52, -0.26]} rotation={[-0.18, 0, 0]} material={m}><bevelBoxGeometry args={[0.08, 1.06, 0.1]} /></mesh>
  </group>)}
</G>); };
export const ParkLamp: React.FC<P & {lit?: boolean}> = (q) => { const m = paintedMetalMat('#2e3b33'); return (<G {...q}>
  <mesh castShadow position={[0, 0.15, 0]} material={m}><cylinderGeometry args={[0.16, 0.24, 0.3, 12]} /></mesh>
  <mesh castShadow position={[0, 1.5, 0]} material={m}><cylinderGeometry args={[0.045, 0.075, 2.8, 12]} /></mesh>
  <mesh position={[0, 3.04, 0]} material={glowMat('#ffd9a0', q.lit === false ? 0.3 : 2)}><cylinderGeometry args={[0.17, 0.11, 0.3, 8]} /></mesh>
  <mesh castShadow position={[0, 3.3, 0]} material={m}><coneGeometry args={[0.28, 0.2, 8]} /></mesh>
  {q.lit !== false && <><Halo p={[0, 3.04, 0]} size={1.5} /><pointLight position={[0, 3.0, 0.2]} color="#ffc878" intensity={5} distance={7} decay={1.8} /></>}
</G>); };
export const FallenLog: React.FC<P> = (q) => { const bark = woodMat('#5d4028', 'walnut'), cut = woodMat('#c89a62', 'pine'); return (<G {...q}>
  <mesh castShadow receiveShadow position={[0, 0.24, 0]} rotation={[0, 0, Math.PI / 2]} material={bark}><cylinderGeometry args={[0.24, 0.27, 1.9, 18]} /></mesh>
  {[-0.956, 0.956].map((x) => <group key={x} position={[x, 0.24, 0]} rotation={[0, Math.sign(x) * Math.PI / 2, 0]}>
    <mesh material={cut}><circleGeometry args={[0.23, 18]} /></mesh>
    {[0.06, 0.12, 0.18].map((r) => <mesh key={r} position={[0, 0, 0.004]} material={bark}><torusGeometry args={[r, 0.006, 4, 24]} /></mesh>)}
  </group>)}
  <mesh castShadow position={[0.3, 0.5, 0]} rotation={[0, 0, -0.5]} material={bark}><cylinderGeometry args={[0.04, 0.08, 0.34, 8]} /></mesh>
  <Mushroom p={[-0.4, 0, 0.34]} scale={0.6} />
</G>); };

export const ForestClearing: React.FC = () => (<>
  <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} material={rep(grassMat(), 7, 7)}><circleGeometry args={[15, 48]} /></mesh>
  <mesh receiveShadow position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} material={rep(soilMat(), 1, 6)}><planeGeometry args={[2.1, 22]} /></mesh>
  <Meadow radius={12} clear={1.25} tufts={1400} flowers={220} />
  {Array.from({length: 26}, (_, i) => { const a = i * 2.399, d = 8 + (i % 4) * 1.5, x = Math.cos(a) * d, z = Math.sin(a) * d - 1;
    return z > 3 && Math.abs(x) < 8 ? null : (i % 3 ? <PineTree key={i} p={[x, 0, z]} ry={a} scale={1 + (i % 5) * 0.14} /> : <LeafyTree key={i} p={[x, 0, z]} scale={0.95 + (i % 2) * 0.25} />); })}
  <ParkBench p={[-2.8, 0, -1.2]} ry={0.5} /><ParkLamp p={[2.3, 0, -2.4]} /><StoneLantern p={[-1.7, 0, 1.2]} /><StoneLantern p={[1.7, 0, -4]} />
  <FallenLog p={[3.4, 0, 0.8]} ry={0.7} /><RockCluster p={[-4, 0, 1.8]} scale={1.2} /><RockCluster p={[3.6, 0, -3.6]} />
  <Mushroom p={[2.4, 0, 2.4]} /><Bush p={[-4.4, 0, -2.8]} /><Bush p={[4.6, 0, -1.4]} scale={1.2} />
</>);
