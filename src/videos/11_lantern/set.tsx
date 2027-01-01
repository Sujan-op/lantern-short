// "In this town, a lantern burns..." — all sets for the cut list in episode.ts.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Roblox, type RobloxP, type RExpr, type RWho} from '../../engine/chars/roblox';
import {Bush, RockCluster} from '../../engine/kits/forest/forest';
import {Meadow} from '../../library/procedural/flora';
import {StoneWall} from '../../library/reusable/arch';
import {stoneMat, soilMat, grassMat, woodMat, rep} from '../../library/reusable/materials';
import {Prop} from '../../library/props';
import {Weather} from '../../library/envs';
import {tiled} from '../../library/textures';
import {SkyDome, type Tod as SkyTod} from '../../library/kit2/sky';
import {Road, Skyline, Ridges} from '../../library/kit2/street';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import type {Stage} from './stage';
import {SHOTS, type Shot, type V3} from './episode';
import {VOICE, BED} from './audio';

export const AUDIO = {voice: VOICE, bed: BED};
export const KEYWORDS = new Set(['lantern', 'waiting', 'wait', 'light', 'match', 'her', 'gone', 'curtain', 'burning']);
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: string};
const shotAtT = (t: number) => SHOTS.reduce((a, s) => (s.t <= t + 1e-6 ? s : a), SHOTS[0]);
const cl = (x: number) => Math.max(0, Math.min(1, x)), ease = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };

// ---------- small helpers ----------
const canvas = (w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
let _glow: THREE.Texture | null = null;
const glowTex = () => _glow ?? (_glow = canvas(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,0.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
const Glow: React.FC<{p: V3; s: number; c?: string; o?: number}> = ({p, s, c = '#ffb255', o = 0.8}) => (
  <sprite position={p} scale={[s, s, 1]}><spriteMaterial map={glowTex()} color={c} opacity={o} transparent depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></sprite>);
const Box: React.FC<{p: V3; s: V3; c: string; r?: V3; e?: number; rough?: number}> = ({p, s, c, r, e = 0, rough = 0.85}) => (
  <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={rough} emissive={c} emissiveIntensity={e} /></mesh>);

const SKIES: Record<string, [string, string]> = {rbxgold: ['#6a7fc8', '#ffc59a'], rbxdusk: ['#3a3a72', '#c97890'], rbxnight: ['#141c46', '#5a5a96']};
const Sky: React.FC<{tod: string}> = ({tod}) => <SkyDome tod={tod as SkyTod} sky={SKIES[tod] ?? SKIES.rbxnight} night={tod === 'rbxnight'} />;
/** mood weather: same clock for every set */
const Wx: React.FC<{kind: 'petals' | 'rain' | 'snow'; T: number}> = ({kind, T}) => <group position={[0, 0, -3.5]}><Weather kind={kind} f={Math.round(T * 30)} /></group>;

const Lantern: React.FC<{p: V3; k: number; t: number}> = ({p, k, t}) => {
  const fl = k * (1 + 0.08 * Math.sin(t * 11) + 0.05 * Math.sin(t * 23));
  return (<group position={p}>
    <Box p={[0, -0.19, 0]} s={[0.3, 0.05, 0.3]} c="#23242c" rough={0.4} />
    {[-0.12, 0.12].flatMap((x) => [-0.12, 0.12].map((z) => <Box key={`${x}${z}`} p={[x, 0, z]} s={[0.025, 0.36, 0.025]} c="#23242c" rough={0.4} />))}
    <mesh><boxGeometry args={[0.24, 0.34, 0.24]} /><meshStandardMaterial color="#aac4d8" transparent opacity={0.16} roughness={0.1} depthWrite={false} /></mesh>
    <mesh position={[0, 0.23, 0]} castShadow><coneGeometry args={[0.24, 0.14, 4]} /><meshStandardMaterial color="#23242c" roughness={0.4} /></mesh>
    <mesh position={[0, 0.34, 0]}><torusGeometry args={[0.05, 0.012, 8, 20]} /><meshStandardMaterial color="#23242c" /></mesh>
    <Box p={[0, -0.11, 0]} s={[0.05, 0.11, 0.05]} c="#efe6d2" />
    {k > 0.02 && <>
      <mesh position={[0, -0.005, 0]} scale={[fl, fl * 1.7, fl]}><sphereGeometry args={[0.035, 14, 10]} /><meshBasicMaterial color="#ffe39a" /></mesh>
      <Glow p={[0, 0, 0]} s={0.9 * fl} o={0.85 * k} />
      <pointLight position={[0, 0.05, 0.35]} color="#ff9a3c" intensity={5 * fl} distance={6} decay={1.6} />
    </>}
  </group>);
};

// the carving: only readable up close, moss in the grooves
const carveTex = () => canvas(1024, 640, (g) => {
  g.textAlign = 'center'; g.font = 'bold 112px Georgia'; const lines = ["I'll always", 'wait for you', 'here.'];
  lines.forEach((l, i) => { const y = 170 + i * 170; g.fillStyle = '#0d0e14'; g.fillText(l, 518, y + 8); g.fillStyle = '#e8ecff'; g.fillText(l, 512, y); });
  for (let i = 0; i < 260; i++) { const x = (i * 191) % 1024, y = 150 + ((i * 67) % 3) * 170 + ((i * 13) % 40); g.fillStyle = `rgba(${70 + (i % 30)},${120 + (i % 40)},60,0.55)`; g.beginPath(); g.arc(x, y, 2 + (i % 5), 0, 7); g.fill(); }
});

// ---------- people ----------
const WALL_Y = 0.57;
const Sit: React.FC<{who: RWho; x: number; expr: RExpr; look?: number; nod?: number; tilt?: number; T: number; ry?: number; hands?: RobloxP['hands']}> = ({who, x, expr, look = 0, nod = 0, tilt = 0, T, ry = 0, hands}) => (
  <Roblox c={{who, p: [x, WALL_Y, 0.02], ry, expr, sit: 1, sitFix: true, look, nod, tilt, t: T, blink: true, hands}} />);
const Stand: React.FC<Omit<RobloxP, 't'> & {T: number}> = ({T, ...c}) => <Roblox c={{...c, t: T, blink: true}} />;

// ---------- the wall at the end of the forest road ----------
const Forest: React.FC = () => {
  const grass = useMemo(() => rep(grassMat(), 9, 9), []), soil = useMemo(() => rep(soilMat(), 1, 6), []);
  return (<>
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} material={grass}><circleGeometry args={[40, 48]} /></mesh>
    <mesh receiveShadow position={[-0.3, 0.008, 9]} rotation={[-Math.PI / 2, 0, 0]} material={soil}><planeGeometry args={[1.8, 17]} /></mesh>
    <Meadow radius={11} clear={1.3} tufts={900} flowers={160} />
    {Array.from({length: 30}, (_, i) => { const side = i % 2 ? 1 : -1, z = 11 - i * 1.2, x = side * ((side > 0 && z > -1 ? 7.6 : 4.8) + ((i * 7) % 5) * 1.15);
      return <Prop key={i} name={['blossomTree', 'pine', 'maple', 'blossomTree', 'fir'][i % 5]} p={[x, 0, z]} ry={i * 1.7} s={0.85 + (i % 4) * 0.1} />; })}
    {[-11, -6.5, 6.5, 11].map((x, i) => <Prop key={'h' + i} name={i % 2 ? 'canalHouse' : 'cottage'} p={[x, 0, -24 - (i % 2) * 2]} />)}
    <Prop name="parkBench" p={[-3.4, 0, 1.9]} ry={0.7} /><Prop name="bicycle" p={[3.0, 0, 0.5]} ry={-0.5} />
    <Ridges color="#6a6a9a" far="#8a90b8" />
    <Bush p={[-3.6, 0, -0.6]} /><Bush p={[2.7, 0, -0.4]} scale={1.1} /><RockCluster p={[-2.9, 0, 1.4]} /><RockCluster p={[2.8, 0, 1.9]} scale={0.8} />
  </>);
};
// her house, far across the valley
const FarHouse: React.FC<{lit: number}> = ({lit}) => (<group position={[0, 0, -26]}>
  <Prop name="cottage" p={[0, 0, 0]} s={1.25} />
  <Prop name="blossomTree" p={[-3.4, 0, -0.5]} s={0.9} /><Prop name="pine" p={[3.4, 0, -1]} /><Prop name="streetLamp" p={[2.2, 0, 1.2]} />
  {lit > 0.02 && <><mesh position={[-0.85, 1.35, 2.3]}><planeGeometry args={[0.6, 0.6]} /><meshBasicMaterial color="#ffc06a" transparent opacity={lit} fog={false} /></mesh>
    <Box p={[-0.85, 1.35, 2.33]} s={[0.04, 0.6, 0.02]} c="#4a3428" /><Box p={[-0.85, 1.35, 2.33]} s={[0.6, 0.04, 0.02]} c="#4a3428" />
    <Glow p={[-0.85, 1.35, 2.5]} s={3.6} o={0.55 * lit} /></>}
</group>);

const Wall: React.FC<{s: Shot; u: number; T: number}> = ({s, u, T}) => {
  const m = s.m, wall = useMemo(() => StoneWall({len: 3.7, h: 0.75}), []), carve = useMemo(carveTex, []), pillar = useMemo(() => stoneMat('#8d8578'), []), cap = useMemo(() => stoneMat('#9a9284'), []);
  const past = ['wait', 'flame', 'fade', 'join', 'lean', 'next', 'walk'].includes(m);
  const lamp = m === 'lit' ? ease((T - 83.3) / 0.6) : m === 'strike' ? ease((T - 46.3) / 0.5) : m === 'fade' ? 0.8 + 0.2 * Math.sin(u * 3)
    : ['cold', 'touch', 'carve', 'leave', 'ask', 'shrug'].includes(m) ? 0 : 1;
  const farLit = m === 'valley' ? ease((T - 87.6) / 0.5) : m === 'lit' ? 0 : m === 'dark' ? 1 - ease((u - 0.2) / 0.5) : 0;
  return (<>
    <Forest />
    <primitive object={wall} position={[-1.15, 0, 0]} />
    <mesh castShadow receiveShadow position={[1.25, 0.82, -0.02]} material={pillar}><boxGeometry args={[1.0, 1.64, 0.42]} /></mesh>
    <mesh castShadow position={[1.25, 1.7, -0.02]} material={cap}><boxGeometry args={[1.14, 0.12, 0.54]} /></mesh>
    <mesh position={[1.25, 1.12, 0.195]} visible={T >= 75.5}><planeGeometry args={[0.92, 0.575]} /><meshStandardMaterial map={carve} transparent roughness={0.9} polygonOffset polygonOffsetFactor={-2} /></mesh>
    <Lantern p={[1.25, 1.98, 0]} k={lamp} t={T} />
    {m === 'carve' && <pointLight position={[0.6, 1.5, 0.9]} color="#bcd0ff" intensity={1.6} distance={3} />}
    <FarHouse lit={farLit} />
    {past && <Wx kind="petals" T={T} />}
    {['leave', 'ask', 'shrug', 'strike'].includes(m) && <Wx kind="rain" T={T} />}
    {['dark', 'mirror', 'empty'].includes(m) && <Wx kind="snow" T={T} />}

    {m === 'wait' && <Sit who="nora" x={0.05} expr="tender" look={-0.35} T={T} />}
    {m === 'flame' && <Sit who="nora" x={0.05} expr="tender" look={0.7} T={T} />}
    {m === 'fade' && <Sit who="nora" x={0.05} expr={u < 2.2 ? 'tender' : 'teary'} nod={0.14 * ease(u - 1.6)} T={T} />}
    {m === 'walk' && <><Sit who="nora" x={0.05} expr="smile" look={-0.2} T={T} />
      <Stand T={T} who="eli" p={[-0.45, 0, 8.2 - (T - 12.4) * 0.8]} ry={Math.PI} walk={(T - 12.4) * 0.8 / 0.54} stride={1} expr="worried" nod={0.15} /></>}
    {m === 'join' && <><Sit who="nora" x={0.05 + 0.12 * (1 - ease(u * 1.2))} expr={u > 0.9 ? 'tender' : 'worried'} look={-0.45} T={T} />
      <Sit who="eli" x={-1.12} expr={T < 21.8 ? 'teary' : 'tender'} nod={0.25 * (1 - ease((T - 21) / 1.2))} look={0.25} T={T} /></>}
    {m === 'lean' && <><Sit who="nora" x={0.02} expr={T < 27 ? 'smile' : 'grin'} look={-0.5} tilt={0.14} T={T} />
      <Sit who="eli" x={-1.02} expr={T < 27 ? 'sleep' : 'tender'} tilt={-0.3} look={0.3} T={T} /></>}
    {m === 'next' && <><Sit who="nora" x={0.05} expr={u < 1 ? 'smile' : 'tender'} look={-0.55 * ease(u)} T={T} /><Sit who="eli" x={-1.15} expr="smile" look={0.4} T={T} /></>}

    {['leave', 'ask', 'shrug', 'strike'].includes(m) && <>
      <Stand T={T} who="nora" p={[0.1, 0, 0.45]} ry={-0.3} expr={m === 'leave' ? 'sad' : m === 'ask' ? (u < 0.9 ? 'worried' : 'teary') : 'weep'} nod={m === 'leave' ? 0.22 : m === 'strike' ? 0.28 : -0.03}
        look={m === 'leave' ? 0 : -0.3} hands={{r: [-0.08, 1.05, 0.34]}} />
      <Stand T={T} who="eli" p={[m === 'strike' ? -1.5 - u * 0.45 : -1.45, 0, 0.45]} ry={m === 'strike' ? -1.5 : m === 'shrug' ? 0.15 - 0.6 * ease(u) : 0.45}
        walk={m === 'strike' ? u * 0.45 / 0.54 : 0} stride={m === 'strike' ? 0.8 : 0} expr={m === 'leave' ? 'sad' : 'blank' === m ? 'neutral' : 'neutral'} look={m === 'shrug' ? -0.35 : 0} nod={0.12} />
      <Box p={[-2.1, 0.19, 0.8]} s={[0.46, 0.38, 0.24]} c="#5a3a28" /><Box p={[-2.1, 0.42, 0.8]} s={[0.2, 0.08, 0.05]} c="#2a1c14" />
    </>}

    {m === 'cold' && <Stand T={T} who="eli" p={[-0.3 + 0.35 * ease(u / 2.6), 0, 2.6 - 1.4 * ease(u / 2.6)]} ry={2.6} walk={1.6 * ease(u / 2.6) / 0.54} stride={0.7 * (1 - cl(u - 1.8))} expr="worried" />}
    {m === 'touch' && <Stand T={T} who="eli" p={[0.25, 0, 0.55]} ry={1.75} expr="teary" nod={-0.12} hands={{r: [1.08, 1.6 + 0.22 * ease(u), 0.3], space: 'world'}} />}
    {m === 'lit' && <Stand T={T} who="eli" p={[0.2, 0, 0.65]} ry={0.35} expr={T < 83.8 ? 'teary' : 'weep'} nod={0.1} tilt={0.06} />}
    {m === 'valley' && <Stand T={T} who="eli" p={[-0.75, 0, 0.8]} ry={Math.PI - 0.08} expr="teary" />}
    {m === 'dark' && <Stand T={T} who="eli" p={[0.1, 0, 0.65]} ry={0.2} expr={u < 0.7 ? 'worried' : 'weep'} nod={0.08 + 0.18 * ease(u - 0.5)} look={-0.3 * (1 - ease(u))} />}
    {m === 'mirror' && <Sit who="eli" x={0.05} expr={T < 111.2 ? 'teary' : 'weep'} look={-0.35} T={T} />}
    {m === 'empty' && <Sit who="eli" x={0.05} expr="teary" look={T < 116 ? -0.1 : -0.65 * ease(T - 116)} T={T} />}
    <directionalLight position={[-3, 3, 5]} intensity={past ? 0.5 : 0.7} color={past ? '#ffd2a0' : '#8fa8ff'} />
  </>);
};

// ---------- her kitchen window ----------
const curtainGeo = () => { const g = new THREE.PlaneGeometry(1, 1, 60, 1), a = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin((a.getX(i) + 0.5) * Math.PI * 12) * 0.05); g.computeVertexNormals(); return g; };
const Window: React.FC<{s: Shot; u: number; T: number}> = ({s, u, T}) => {
  const m = s.m, shut = m === 'curtain' ? ease((T - 104.1) / 1.5) : 0, cg = useMemo(curtainGeo, []), sway = Math.sin(T * 1.6) * (m === 'saw' || m === 'touch' || m === 'curtain' ? 0 : 1);
  const saw = m === 'saw', at = m === 'touch', cur = m === 'curtain';
  const nx = at ? -0.2 : -0.25 + 0.03 * sway, nz = at ? -0.35 : -0.75;
  return (<>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[30, 32]} /><meshStandardMaterial color="#c8d0e4" /></mesh>
    <Prop name="canalHouse" p={[-6.6, 0, -0.4]} /><Prop name="canalHouse" p={[6.6, 0, -0.4]} tint="#c97b5a" /><Prop name="streetLamp" p={[-2.9, 0, 1.6]} /><Prop name="bicycle" p={[2.6, 0, 0.9]} ry={0.15} />
    <Prop name="planter" p={[-1.7, 0, 0.6]} /><Prop name="planter" p={[1.7, 0, 0.6]} />
    <Wx kind="snow" T={T} />
    {/* outside wall with a hole for the window */}
    {([[-3.2, 2, 4, 4], [3.2, 2, 4, 4], [0, 0.45, 2.4, 0.9], [0, 3.4, 2.4, 1.6]] as const).map(([x, y, w, h], i) => <mesh key={i} position={[x, y, 0]}><boxGeometry args={[w, h, 0.2]} /><meshStandardMaterial color="#d08a74" map={tiled('brick', w, h)} roughness={0.95} /></mesh>)}
    {[-1.55, 1.55].map((x) => <group key={x} position={[x, 1.76, 0.16]}><Box p={[0, 0, 0]} s={[0.42, 1.72, 0.07]} c="#4f7f78" />{Array.from({length: 9}, (_, i) => <Box key={i} p={[0, 0.68 - i * 0.17, 0.05]} s={[0.34, 0.05, 0.03]} c="#3d6560" />)}</group>)}
    <Box p={[0, 3.18, 0.2]} s={[5.4, 0.14, 0.5]} c="#e8ddc4" />
    {Array.from({length: 4}, (_, r) => Array.from({length: 18}, (_, i) => <Box key={r + ':' + i} p={[-2.72 + i * 0.32 + (r % 2) * 0.16, 3.36 + r * 0.22, 0.34 - r * 0.15]} s={[0.3, 0.26, 0.07]} r={[-0.55, 0, 0]} c={(i + r) % 3 ? '#6a4a62' : '#7c5a70'} />))}
    <Box p={[0, 3.36, 0.44]} s={[5.4, 0.07, 0.12]} c="#f4f7fc" />
    <Prop name="lanternString" p={[0, 2.75, 0.3]} s={0.75} /><Prop name="flowerBed" p={[-0.6, 0, 0.5]} s={0.7} /><Prop name="flowerBed" p={[0.7, 0, 0.5]} s={0.7} />
    <Box p={[0, 0.9, 0.12]} s={[2.66, 0.1, 0.24]} c="#e8ddc4" /><Box p={[0, 2.62, 0.1]} s={[2.66, 0.12, 0.14]} c="#e8ddc4" /><Box p={[-1.26, 1.76, 0.1]} s={[0.12, 1.8, 0.14]} c="#e8ddc4" /><Box p={[1.26, 1.76, 0.1]} s={[0.12, 1.8, 0.14]} c="#e8ddc4" />
    {/* warm room */}
    <Box p={[0, 1.6, -2.3]} s={[4.2, 3.4, 0.1]} c="#d99a5c" e={0.12} />
    <Box p={[0, 0.45, -2.0]} s={[3.2, 0.9, 0.5]} c="#8a5a34" /><Box p={[0, 0.93, -1.98]} s={[3.3, 0.07, 0.56]} c="#e9dcc0" />
    <Box p={[-0.85, 2.25, -2.15]} s={[0.9, 0.6, 0.3]} c="#9a6a40" /><Box p={[0.85, 2.25, -2.15]} s={[0.9, 0.6, 0.3]} c="#9a6a40" />
    <mesh position={[0.1, 2.45, -1.2]}><coneGeometry args={[0.26, 0.2, 20, 1, true]} /><meshStandardMaterial color="#c2463d" side={THREE.DoubleSide} /></mesh>
    <Glow p={[0.1, 2.32, -1.2]} s={1.1} o={0.6 * (1 - shut)} />
    <pointLight position={[0.1, 2.2, -0.7]} color="#ffbe78" intensity={6} distance={5} decay={1.3} />

    <Stand T={T} who="nora" p={[nx, 0, nz]} ry={at ? -0.12 : saw ? -0.1 : 0.12 * sway}
      expr={saw ? (u < 0.35 ? 'tender' : 'worried') : at ? 'teary' : cur ? (T < 104.6 ? 'teary' : 'sad') : 'tender'} nod={cur ? 0.2 : at || saw ? -0.04 : 0.08} tilt={at || saw || cur ? 0 : -0.1}
      hands={at ? {r: [-0.42, 1.25, 0.42], l: [0.3, 0.95, 0.28]} : cur ? {r: [-0.75 + 0.35 * shut, 1.5, 0.45], l: [0.3, 0.95, 0.28]} : {l: [0.3, 0.95, 0.28], r: [0.1, 0.9, 0.36]}} />
    <group position={[nx + 0.42, 0.66, nz + 0.2]} rotation={[0, -0.3, 0.14]} scale={0.56}><Roblox c={{who: 'mia', p: [0, 0, 0], ry: 0, expr: 'sleep', tilt: 0.35, t: T}} /></group>
    <Stand T={T} who="sol" p={[0.85, 0, -1.35]} ry={-0.35} expr="smile" look={m === 'man' ? -0.35 : 0} nod={0.1} hands={{l: [0.22, 1.05, 0.4], r: [-0.14 + 0.03 * Math.sin(T * 7), 1.08, 0.42]}} />
    <mesh position={[0.72, 1.07, -0.94]} rotation={[1.3, 0, 0.3]}><cylinderGeometry args={[0.17, 0.17, 0.025, 28]} /><meshStandardMaterial color="#f4f1ea" roughness={0.25} /></mesh>

    {[-1, 1].map((sx) => { const w = 0.22 + 1.02 * shut; return <mesh key={sx} geometry={cg} position={[sx * (1.22 - w / 2), 1.76, -0.08]} scale={[w, 1.72, 1]}><meshStandardMaterial color="#a8453c" side={THREE.DoubleSide} roughness={0.9} /></mesh>; })}
    <Box p={[0, 2.57, -0.06]} s={[2.5, 0.04, 0.04]} c="#4a3428" />
    {(at || saw) && <Glow p={[0.55, 2.05, 0.2]} s={0.35} o={0.75} />}
    <Bush p={[-2.1, 0, 0.7]} /><Bush p={[2.2, 0, 0.8]} scale={0.8} />
    <directionalLight position={[-3, 4, 4]} intensity={0.35} color="#8fa8ff" />
  </>);
};

// ---------- six years: the city roof ----------
const winTex = (seed: number) => canvas(128, 256, (g) => { g.fillStyle = '#141b33'; g.fillRect(0, 0, 128, 256); for (let y = 0; y < 12; y++) for (let x = 0; x < 5; x++) { const v = (x * 7 + y * 13 + seed * 5) % 9; g.fillStyle = v < 2 ? '#cfe0ff' : v === 2 ? '#8fa6d8' : '#202a4a'; g.fillRect(10 + x * 23, 10 + y * 20, 13, 11); } });
const City: React.FC<{s: Shot; u: number; T: number}> = ({s, u, T}) => {
  const tex = useMemo(() => [1, 2, 3, 4].map(winTex), []);
  const m = s.m, dot = m === 'gone' || m === 'shock' ? 0 : 0.85 + 0.15 * Math.sin(T * 5);
  const turned = m === 'turn' ? ease((u - 0.2) / 0.9) : 0;
  return (<>
    <Skyline n={14} dist={34} seed={11} h={0.75} night lit={0.5} spread={70} color="#2c3458" />
    {[-9, -5.6, 5.6, 9].map((x, i) => <Prop key={'b' + i} name={i % 2 ? 'townhouse' : 'rowHouse'} p={[x, -3.2, -11 - (i % 2) * 2]} tint={i % 2 ? '#8a9ab8' : '#b07a6a'} />)}
    <Box p={[0, -1.0, -36]} s={[90, 1, 52]} c="#262c48" />
    <Box p={[0, -0.1, 1]} s={[9, 0.2, 7]} c="#3a3f52" /><Box p={[0, 0.45, -1.5]} s={[9, 0.9, 0.3]} c="#50566c" /><Box p={[0, 0.94, -1.5]} s={[9, 0.08, 0.42]} c="#6a7088" />
    {dot > 0 && <><mesh position={[0.5, 2.3, -20]}><sphereGeometry args={[0.07, 12, 8]} /><meshBasicMaterial color="#ffb04a" fog={false} /></mesh><Glow p={[0.5, 2.3, -20]} s={1.5 * dot} o={1} /></>}
    <Stand T={T} who="eli" p={[-0.5, 0, 0.2]} ry={m === 'dot' || m === 'gone' || m === 'far' ? 2.75 : 0.15 - turned * 1.6}
      expr={m === 'smile' ? 'tender' : m === 'worst' ? (u < 0.7 ? 'neutral' : 'sad') : m === 'shock' ? (u < 0.5 ? 'neutral' : u < 1.3 ? 'worried' : 'teary') : 'neutral'}
      look={m === 'smile' ? 0.2 : 0} nod={m === 'worst' ? 0.3 * ease(u - 0.5) : m === 'turn' ? 0.25 * turned : 0} hands={m === 'turn' || m === 'far' ? {r: [-0.2, 1.05, 0.38]} : undefined} />
    <pointLight position={[-1.4, 2.4, 2]} color="#9fc0ff" intensity={5} distance={6} />
    {(m === 'smile' || m === 'worst') && <pointLight position={[0.6, 1.8, 1.4]} color="#ff9a3c" intensity={m === 'smile' ? 2.2 : 0.4} distance={3.5} />}
  </>);
};

// ---------- the train home ----------
const Station: React.FC<{T: number}> = ({T}) => (<>
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#8a8478" roughness={0.5} /></mesh>
  <Prop name="platform" p={[0, 0, -3]} />
  {[-2.6, 2.4].map((x) => <Prop key={x} name="trainCarriage" p={[x, 0, -7.6]} ry={Math.PI} tint="#7a2a30" />)}
  <Prop name="clockPost" p={[-2.4, 0, -2.4]} s={1.1} /><Prop name="streetLamp" p={[2.2, 0, -2.6]} s={1.1} /><Prop name="bench" p={[-1.6, 0, -1.8]} ry={0.2} /><Prop name="suitcase" p={[0.65, 0, 0.2]} ry={0.3} />
  <group position={[0, 0, -4]}><Wx kind="rain" T={T} /></group>
  <Roblox c={{who: 'eli', p: [0, 0, 0], ry: 0.25, expr: 'worried', talk: Math.floor(T * 7) % 3 === 0 ? 0.35 : 0, nod: 0.08, t: T, blink: true}} />
  <pointLight position={[1, 2.2, 2]} color="#ffd9b0" intensity={4} distance={6} />
</>);
const Train: React.FC<{s: Shot; u: number; T: number}> = ({s, T}) => s.t < 68 ? <Station T={T} /> : (<>
  {/* outside, sliding past */}
  <Box p={[0, -0.6, -12]} s={[60, 1, 14]} c="#3f5a48" />
  {Array.from({length: 22}, (_, i) => { const x = (((i * 2.1 - T * 5) % 30) + 30) % 30 - 15; return <Prop key={i} name={i % 3 ? 'pine' : 'blossomTree'} p={[x, -0.2, -7 - (i % 4) * 2]} s={0.8 + (i % 3) * 0.2} />; })}
  {/* carriage */}
  <Box p={[-2.6, 1.5, -0.7]} s={[3, 3.4, 0.15]} c="#5b6478" /><Box p={[2.6, 1.5, -0.7]} s={[3, 3.4, 0.15]} c="#5b6478" /><Box p={[0, 0.35, -0.7]} s={[2.2, 1.1, 0.15]} c="#5b6478" /><Box p={[0, 2.95, -0.7]} s={[2.2, 1.0, 0.15]} c="#5b6478" />
  <Box p={[0, 0.92, -0.62]} s={[2.3, 0.08, 0.14]} c="#c9ced8" /><Box p={[0, 2.44, -0.62]} s={[2.3, 0.08, 0.14]} c="#c9ced8" /><Box p={[-1.12, 1.68, -0.62]} s={[0.08, 1.56, 0.14]} c="#c9ced8" /><Box p={[1.12, 1.68, -0.62]} s={[0.08, 1.56, 0.14]} c="#c9ced8" />
  <Box p={[0, 0.3, -0.05]} s={[1.5, 0.24, 0.7]} c="#7a3440" /><Box p={[0, 0.85, -0.45]} s={[1.5, 1.0, 0.18]} c="#8a3c48" /><Box p={[0, -0.05, 0.5]} s={[6, 0.1, 3]} c="#2c2f3a" />
  <Roblox c={{who: 'eli', p: [0.012 * Math.sin(T * 17), 0.09, 0.05], ry: 0, sit: 1, sitFix: true, expr: Math.floor(T * 1.3) % 2 ? 'teary' : 'worried', talk: T < 69.6 && Math.floor(T * 7) % 3 === 0 ? 0.35 : 0, look: 0.2 * Math.sin(T * 0.9), nod: 0.08, t: T, blink: true}} />
  <pointLight position={[1.2, 2.0, 1.4]} color="#ffd0b0" intensity={4} distance={5} />
</>);

// ---------- inserts: the match and the tin ----------
const SKIN = '#dfa985', SKIN2 = '#f0c6a6';
const Hand: React.FC<{p: V3; side: number; c: string; sleeve: string}> = ({p, side, c, sleeve}) => (<group position={p}>
  <Box p={[side * 0.2, -0.04, 0]} s={[0.2, 0.17, 0.16]} c={c} />{[0, 1, 2].map((i) => <Box key={i} p={[side * 0.07, 0.02 - i * 0.055, 0]} s={[0.12, 0.048, 0.15]} c={c} />)}
  <Box p={[side * 0.46, -0.08, 0]} s={[0.34, 0.2, 0.2]} c={sleeve} />
</group>);
const Insert: React.FC<{s: Shot; u: number; T: number}> = ({s, u, T}) => {
  const m = s.m;
  if (m === 'tin') { const shut = ease((T - 31.4) / 0.8); return (<>
    <Box p={[0, 0.9, 0]} s={[4, 0.1, 4]} c="#6a4a32" />
    <Box p={[0, 0.975, 0]} s={[0.62, 0.05, 0.4]} c="#7f8a96" rough={0.35} />{[[0, 0.21, 0.64, 0.02], [0, -0.21, 0.64, 0.02]].map(([x, z, w, d], i) => <Box key={i} p={[x, 1.03, z]} s={[w, 0.1, d]} c="#aab4c0" rough={0.3} />)}
    {[-0.32, 0.32].map((x) => <Box key={x} p={[x, 1.03, 0]} s={[0.02, 0.1, 0.42]} c="#aab4c0" rough={0.3} />)}
    <group rotation={[0, 0.35, 0]}><Box p={[0, 1.02, 0]} s={[0.36, 0.024, 0.024]} c="#e8c890" /><Box p={[0.19, 1.02, 0]} s={[0.055, 0.042, 0.042]} c="#c2342c" /></group>
    <group position={[0, 1.08, -0.22]} rotation={[-2.0 * (1 - shut), 0, 0]}><Box p={[0, 0, 0.22]} s={[0.66, 0.035, 0.44]} c="#8f9aa8" rough={0.3} /></group>
    <Hand p={[0.42, 1.14, -0.02 - 0.4 * (1 - shut)]} side={1} c={SKIN2} sleeve="#d99a3a" />
    <pointLight position={[-0.6, 1.9, 0.5]} color="#ffca80" intensity={3} distance={4} />
  </>); }
  const last = m === 'last', held = m === 'held';
  const lit = held ? 0 : ease((u - (last ? 1.2 : 0.55)) / 0.25), shake = (last || held) ? 0.01 * Math.sin(T * 31) + 0.006 * Math.sin(T * 47) : 0;
  const drag = held ? 0 : ease((u - (last ? 0.7 : 0.2)) / 0.45);
  return (<>
    <mesh position={[0, 1.2, -1.4]}><planeGeometry args={[9, 9]} /><meshBasicMaterial color={s.tod === 'rbxgold' ? '#3a2418' : '#121630'} fog={false} /></mesh>
    <Glow p={[-0.55, 1.6, -1.3]} s={0.7} o={0.25} c={s.tod === 'rbxgold' ? '#ffb060' : '#7f9cff'} /><Glow p={[0.5, 0.75, -1.3]} s={0.9} o={0.2} c={s.tod === 'rbxgold' ? '#ff9050' : '#6f7cd0'} />
    <group position={[shake, shake * 0.6, 0]}>
      <Box p={[0, 1.08, 0]} s={[0.022, 0.3, 0.022]} c="#e8c890" r={[0, 0, -0.35]} /><Box p={[0.056, 1.23, 0]} s={[0.04, 0.055, 0.04]} c={lit > 0.5 ? '#2a1a14' : '#c2342c'} />
      <Hand p={[-0.05, 1.0, 0]} side={-1} c={held || !last ? SKIN2 : SKIN} sleeve={held || !last ? '#d99a3a' : '#35557a'} />
    </group>
    {!held && <><Box p={[0.34 - 0.3 * drag, 1.3, -0.05]} s={[0.26, 0.11, 0.08]} c="#3f5f9a" /><Box p={[0.34 - 0.3 * drag, 1.3, -0.005]} s={[0.26, 0.05, 0.012]} c="#4a3020" /></>}
    {lit > 0.02 && <><mesh position={[0.075 + 0.006 * Math.sin(T * 19), 1.3, 0.02]} scale={[lit, lit * 1.9, lit]}><sphereGeometry args={[0.032, 14, 10]} /><meshBasicMaterial color="#ffe08a" /></mesh>
      <Glow p={[0.075, 1.3, 0.05]} s={0.42 * lit} o={0.6} /><pointLight position={[0.1, 1.35, 0.35]} color="#ff9a3c" intensity={0.8 * lit} distance={3} /></>}
    <pointLight position={[-0.8, 1.7, 1]} color={s.tod === 'rbxgold' ? '#ffd0a0' : '#8fa8ff'} intensity={0.7} distance={4} />
  </>);
};

const LIFT: Record<string, [string, string, number]> = {rbxgold: ['#ffe8d0', '#c8a890', 0.9], rbxdusk: ['#d8d4ff', '#a89098', 1.1], rbxnight: ['#b8c8ff', '#8880a8', 1.15]};
export const SetBefore: React.FC<P> = ({f}) => { const tod = shotAtT(f / 30).tod, l = LIFT[tod] ?? LIFT.rbxnight; return <><Sky tod={tod} /><hemisphereLight args={[l[0], l[1], l[2]]} /></>; };
export const SetAfter: React.FC<P> = ({f}) => {
  const T = f / 30, s = shotAtT(T), u = T - s.t;
  const C = {wall: Wall, window: Window, city: City, train: Train, insert: Insert}[s.set];
  return <group key={s.set}><C s={s} u={u} T={T} /></group>;
};
export const Overlay: React.FC<{f: number}> = ({f}) => {
  const t = f / 30, s = shotAtT(t), fade = cl((t - 117.6) / 0.9);
  return (<div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) ${s.set === 'insert' ? 30 : 52}%, rgba(8,6,24,0.3) 100%)`}} />
    {fade > 0 && <div style={{position: 'absolute', inset: 0, background: '#000', opacity: fade}} />}
  </div>);
};
