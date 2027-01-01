// KIT2 street: complete street cross-sections (road + markings + curbs + sidewalks + drains + manholes) and far-background
// skyline layers. These are environment-scale components (real meshes, instanced where possible), not props.
import React, {useMemo, useRef, useLayoutEffect} from 'react';
import * as THREE from 'three';
import {tiled, type Tex} from '../textures';
import {std} from './mats';
import {PR_CURB, roofPts} from './builders';
import {rand} from './geo';
void 0;

const roadMat = (tint: string, kind: Tex, w: number, l: number) => {
  const t = tiled(kind, w, l); (t as THREE.Texture).rotation = 0;
  return std(tint, {t: kind, rough: kind === 'asphalt' ? 0.9 : 0.85, ns: kind === 'asphalt' ? 0.7 : 1.0}) as THREE.MeshStandardMaterial & {map?: THREE.Texture};
};
/** full street: carriageway (asphalt / setts / cobble) + centre markings + kerbs + raised sidewalks + drains + manholes */
export const Road: React.FC<{len?: number; w?: number; walk?: number; kind?: 'asphalt' | 'setts' | 'cobble' | 'pavers'; walkKind?: Tex; markings?: 'dash' | 'solid' | 'none'; crosswalk?: boolean; tint?: string; walkTint?: string; y?: number}> =
  ({len = 34, w = 4.2, walk = 1.9, kind = 'asphalt', walkKind = 'pavers', markings = 'dash', crosswalk = false, tint = '#3c3f46', walkTint = '#b9b2a4', y = 0}) => {
    const rm = useMemo(() => roadMat(tint, kind as Tex, w, len), [tint, kind, w, len]);
    const wm = useMemo(() => roadMat(walkTint, walkKind, walk, len), [walkTint, walkKind, walk, len]);
    const curbC = '#9a9ca4', lineC = '#e8e4d8';
    const dashes = useMemo(() => { if (markings === 'none') return []; const n = Math.floor(len / 2.2); return Array.from({length: n}, (_, i) => -len / 2 + 1.2 + i * 2.2); }, [markings, len]);
    return (<group position={[0, y, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow><planeGeometry args={[len, w]} /><primitive object={rm} attach="material" /></mesh>
      {dashes.map((x, i) => <mesh key={i} position={[x, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[markings === 'solid' ? len : 1.0, 0.12]} /><meshStandardMaterial color={lineC} roughness={0.8} /></mesh>)}
      {crosswalk && [-1, 1].flatMap((s) => Array.from({length: 5}, (_, i) => (
        <mesh key={`cw${s}${i}`} position={[(i - 2) * 0.5, 0.013, s * (w / 2 - 0.35)]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.28, 0.6]} /><meshStandardMaterial color={lineC} roughness={0.8} /></mesh>)))}
      {[-1, 1].map((s) => (<group key={s}>
        <mesh position={[0, 0.07, s * (w / 2 + 0.05)]} receiveShadow castShadow><boxGeometry args={[len, 0.14, 0.1]} /><meshStandardMaterial color={curbC} roughness={0.9} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.145, s * (w / 2 + walk / 2 + 0.1)]} receiveShadow><planeGeometry args={[len, walk]} /><primitive object={wm} attach="material" /></mesh>
        <mesh position={[0, 0.13, s * (w / 2 + walk + 0.1)]} receiveShadow><boxGeometry args={[len, 0.04, 0.06]} /><meshStandardMaterial color="#8a8c94" roughness={0.9} /></mesh>
        {/* drains + manholes */}
        {[-len / 4, len / 4].map((x, i) => <mesh key={`dr${i}`} position={[x, 0.15, s * (w / 2 + 0.42)]}><boxGeometry args={[0.5, 0.03, 0.22]} /><meshStandardMaterial color="#4a4c54" roughness={0.7} metalness={0.5} /></mesh>)}
        {[-len / 6, len / 6].map((x, i) => <mesh key={`mh${i}`} position={[x, 0.016, s * 0.9]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.32, 16]} /><meshStandardMaterial color="#4a4c54" roughness={0.8} metalness={0.4} /></mesh>)}
      </group>))}
    </group>);
  };
/** canal strip (Dutch street): water plane with stone quay walls + mooring posts */
export const Canal: React.FC<{len?: number; w?: number; z?: number; tint?: string}> = ({len = 34, w = 3.2, z = 0, tint = '#3f6a80'}) => (
  <group position={[0, 0, z]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.16, 0]}><planeGeometry args={[len, w]} /><meshStandardMaterial color={tint} roughness={0.15} metalness={0.55} /></mesh>
    {[-1, 1].map((s) => (<group key={s}>
      <mesh position={[0, 0.02, s * (w / 2 - 0.14)]} receiveShadow><boxGeometry args={[len, 0.36, 0.28]} /><meshStandardMaterial color="#7a7268" roughness={0.95} /></mesh>
      <mesh position={[0, 0.2, s * (w / 2 - 0.14)]} receiveShadow><boxGeometry args={[len, 0.05, 0.34]} /><meshStandardMaterial color="#8d8f96" roughness={0.9} /></mesh>
      {[-len / 3, 0, len / 3].map((x, i) => (<group key={i} position={[x, 0, s * (w / 2 - 0.35)]}>
        <mesh position={[0, 0.28, 0]} castShadow><cylinderGeometry args={[0.09, 0.11, 0.56, 10]} /><meshStandardMaterial color="#3a2f24" roughness={0.95} /></mesh>
        <mesh position={[0, 0.58, 0]}><sphereGeometry args={[0.09, 10, 8]} /><meshStandardMaterial color="#2b2d36" roughness={0.6} metalness={0.5} /></mesh>
        <mesh position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.08, 0.015, 6, 14]} /><meshStandardMaterial color="#2b2d36" metalness={0.6} roughness={0.5} /></mesh>
      </group>))}
    </group>))}
  </group>);
const blockTexCache = new Map<string, THREE.CanvasTexture>();
function blockTex(seed: number, lit: number, night: boolean, base: string): THREE.CanvasTexture {
  const key = `${seed}|${lit}|${night}|${base}`; const hit = blockTexCache.get(key); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d')!;
  g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  const r = rand(seed);
  const cols = 4 + Math.floor(r() * 3), rows = 9 + Math.floor(r() * 5);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = 14 + i * (228 / cols), y = 16 + j * (480 / rows), w = 228 / cols - 10, hh = 480 / rows - 12;
    const isLit = r() < lit; g.fillStyle = night ? (isLit ? '#ffda8a' : '#1a2234') : (isLit ? '#c9d8e8' : '#3a4252'); g.fillRect(x, y, w, hh);
    if (night && isLit) { g.fillStyle = 'rgba(255,220,150,0.25)'; g.fillRect(x - 2, y - 2, w + 4, hh + 4); } }
  g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, 0, 256, 10); g.fillRect(0, 502, 256, 10);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; blockTexCache.set(key, t); return t;
}
/** far background city: silhouette blocks with window grids (1-2 draw calls each), tinted toward the sky for depth */
export const Skyline: React.FC<{n?: number; dist?: number; seed?: number; h?: number; color?: string; night?: boolean; lit?: number; spread?: number; z?: number}> = ({n = 10, dist = 38, seed = 5, h = 1, color = '#3a4260', night = false, lit = 0.5, spread = 64, z = 0}) => {
  const items = useMemo(() => { const r = rand(seed), out: {x: number; hh: number; w: number; tex: THREE.CanvasTexture; d: number}[] = [];
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (spread / n) + (r() - 0.5) * 3, hh = (4 + r() * 10) * h, w = 2.2 + r() * 2.4;
      out.push({x, hh, w, d: 2 + r() * 2, tex: blockTex(seed * 31 + i, lit, night, color)}); }
    return out; }, [n, dist, seed, h, color, night, lit, spread]);
  return (<group>
    {items.map((b, i) => (<mesh key={i} position={[b.x, b.hh / 2 - 0.5, z - dist - (i % 3) * 4]}><boxGeometry args={[b.w, b.hh, b.d]} /><meshStandardMaterial map={b.tex} emissiveMap={night ? b.tex : null} emissive={night ? '#ffffff' : '#000000'} emissiveIntensity={night ? 0.75 : 0} roughness={0.9} /></mesh>))}
  </group>);
};
/** layered silhouette ridges for the far horizon (2 rows, farther = lighter) */
export const Ridges: React.FC<{color: string; far?: string; seed?: number; z?: number; h?: number}> = ({color, far, seed = 3, z = 0, h = 1}) => {
  const geo = (s: number, hh: number) => { const r = rand(s); const pts: [number, number][] = [[-70, 0]]; let x = -70;
    while (x < 70) { const w = 8 + r() * 14; x += w; pts.push([x - w / 2, (2.5 + r() * 5) * hh]); pts.push([x, (0.8 + r() * 1.4) * hh]); }
    pts.push([70, 0]); return roofPts(pts, 0.1); };
  const g1 = useMemo(() => geo(seed, 1.6 * h), [seed, h]);
  const g2 = useMemo(() => geo(seed + 9, 1.0 * h), [seed, h]);
  const m = useMemo(() => new THREE.MeshStandardMaterial({color, roughness: 1, flatShading: true}), [color]);
  const m2 = useMemo(() => new THREE.MeshStandardMaterial({color: far ?? color, roughness: 1, flatShading: true}), [far, color]);
  return (<group position={[0, -0.4, z]}>
    <mesh geometry={new THREE.ExtrudeGeometry(new THREE.Shape(g1.map(([x, y]) => new THREE.Vector2(x, y))), {depth: 4, bevelEnabled: false})} material={m2} position={[0, 0, -52]} />
    <mesh geometry={new THREE.ExtrudeGeometry(new THREE.Shape(g2.map(([x, y]) => new THREE.Vector2(x, y))), {depth: 4, bevelEnabled: false})} material={m} position={[0, 0, -30]} />
  </group>);
};
/** scatter helper: deterministic positions in an annulus, avoiding the camera side */
export function scatterPos(n: number, r0: number, r1: number, seed: number, opts: {zMin?: number; xMax?: number; cx?: number; cz?: number} = {}): [number, number, number, number][] {
  const r = rand(seed), out: [number, number, number, number][] = [];
  let guard = 0;
  while (out.length < n && guard++ < n * 8) { const a = r() * Math.PI * 2, d = r0 + r() * (r1 - r0);
    const x = Math.cos(a) * d + (opts.cx ?? 0), z = Math.sin(a) * d - 3 + (opts.cz ?? 0);
    if (z > (opts.zMin ?? -2.2) && Math.abs(x) < (opts.xMax ?? 9)) continue;
    out.push([x, z, r() * 6.3, 0.85 + r() * 0.5]); }
  return out;
}
export {PR_CURB};
