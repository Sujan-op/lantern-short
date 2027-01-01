// KIT2 interiors: believable room shells (patterned walls, wainscot + chair rail, baseboards, crown moulding, ceiling with beams
// and a pendant/chandelier), so an indoor env is a dressed room rather than an empty box. Furniture comes from props.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {tiled, type Tex} from '../textures';
import {std} from './mats';
import {md} from '../kit';
import {PR_BASE, PR_CROWN} from './builders';

/** room shell centred at (0,0): floor, back/left/right walls, ceiling; wall dressing via `wainscot` colour + `rail` */
export const Room: React.FC<{w?: number; d?: number; h?: number; wallC: string; wallT: Tex; floorC: string; floorT: Tex; wainscot?: string; ceilC?: string; beams?: string; rug?: boolean; rugC?: string}> =
  ({w = 14, d = 9.4, h = 3.2, wallC, wallT, floorC, floorT, wainscot, ceilC = '#e8e0d0', beams, rug = false, rugC = '#8a3a5a'}) => {
    const maps = useMemo(() => ({wall: tiled(wallT, w / 1.1, h / 1.1), floor: tiled(floorT, w / 1.2, d / 1.2), wain: tiled('wainscot', w / 0.7, 1), ceil: tiled('plaster', 6, 6)}), [wallT, floorT, w, d, h]);
    const wm = useMemo(() => std(wallC, {t: wallT, rough: 0.92, ns: 0.8}), [wallC, wallT]);
    const fm = useMemo(() => std(floorC, {t: floorT, rough: 0.7, ns: 0.9}), [floorC, floorT]);
    const wainH = wainscot ? 1.05 : 0;
    const trim = '#f1ede4';
    const walls: [number, number, number, number, number][] = [[0, h / 2, -d / 2 + 0.05, 0, w], [-w / 2 + 0.05, h / 2, 0, Math.PI / 2, d], [w / 2 - 0.05, h / 2, 0, -Math.PI / 2, d]];
    return (<group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[w, d]} /><primitive object={fm} attach="material" /></mesh>
      {walls.map(([x, y, z, ry, len], i) => (<group key={i} position={[x, 0, z]} rotation={[0, ry, 0]}>
        <mesh position={[0, y, 0]} rotation={[0, i === 0 ? 0 : Math.PI, 0]} receiveShadow><planeGeometry args={[len, h]} /><primitive object={wm} attach="material" /></mesh>
        {/* baseboard + crown run the length of every wall */}
        <mesh position={[0, 0.08, 0.04]} castShadow><boxGeometry args={[len, 0.16, 0.07]} /><meshStandardMaterial color={trim} roughness={0.5} /></mesh>
        <mesh position={[0, h - 0.1, 0.05]} castShadow><boxGeometry args={[len, 0.12, 0.09]} /><meshStandardMaterial color={trim} roughness={0.5} /></mesh>
        {wainscot && <mesh position={[0, wainH / 2 + 0.16, 0.02]} receiveShadow><planeGeometry args={[len, wainH]} /><meshStandardMaterial color={wainscot} map={maps.wain} roughness={0.5} /></mesh>}
        {wainscot && <mesh position={[0, wainH + 0.16, 0.06]} castShadow><boxGeometry args={[len, 0.05, 0.08]} /><meshStandardMaterial color={trim} roughness={0.5} /></mesh>}
      </group>))}
      {/* ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, h, 0]}><planeGeometry args={[w, d]} /><meshStandardMaterial color={ceilC} map={maps.ceil} roughness={0.95} /></mesh>
      {beams && [-w / 2 + 1.6, -w / 4, 0, w / 4, w / 2 - 1.6].map((x, i) => (<mesh key={i} position={[x, h - 0.11, 0]} castShadow><boxGeometry args={[0.22, 0.22, d]} /><meshStandardMaterial color={beams} roughness={0.9} /></mesh>))}
      {rug && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -0.4]} receiveShadow><planeGeometry args={[4.4, 3.0]} /><meshStandardMaterial color={rugC} map={tiled('carpet', 4.4 / 0.7, 3.0 / 0.7)} roughness={1} /></mesh>}
    </group>);
  };
/** wall-mounted picture pair with painted canvases (cheap storytelling: family photo / landscape / poster) */
export const WallArtPair: React.FC<{p: [number, number, number]; ry?: number}> = ({p, ry = 0}) => {
  const art = useMemo(() => {
    const c1 = document.createElement('canvas'); c1.width = 128; c1.height = 160; const g1 = c1.getContext('2d')!;
    g1.fillStyle = '#d8e4ee'; g1.fillRect(0, 0, 128, 160); g1.fillStyle = '#7aa06a'; g1.beginPath(); g1.ellipse(40, 120, 50, 34, 0, Math.PI, 0); g1.fill();
    g1.fillStyle = '#5a7a9a'; g1.fillRect(0, 120, 128, 40); g1.fillStyle = '#f4d35e'; g1.beginPath(); g1.arc(94, 40, 16, 0, 7); g1.fill();
    const c2 = document.createElement('canvas'); c2.width = 128; c2.height = 128; const g2 = c2.getContext('2d')!;
    g2.fillStyle = '#e8d8c8'; g2.fillRect(0, 0, 128, 128); g2.fillStyle = '#b48ad8'; g2.beginPath(); g2.arc(64, 70, 30, 0, 7); g2.fill();
    g2.fillStyle = '#3a3028'; g2.fillRect(64, 6, 3, 34); g2.beginPath(); g2.arc(64, 12, 7, 0, 7); g2.fill();
    const t1 = new THREE.CanvasTexture(c1); t1.colorSpace = THREE.SRGBColorSpace;
    const t2 = new THREE.CanvasTexture(c2); t2.colorSpace = THREE.SRGBColorSpace;
    return {t1, t2};
  }, []);
  return (<group position={p} rotation={[0, ry, 0]}>
    <mesh position={[-0.45, 0, 0.03]} castShadow><boxGeometry args={[0.5, 0.66, 0.05]} /><meshStandardMaterial color="#5a4634" roughness={0.6} /></mesh>
    <mesh position={[-0.45, 0, 0.062]}><planeGeometry args={[0.42, 0.56]} /><meshStandardMaterial map={art.t1} roughness={0.8} /></mesh>
    <mesh position={[0.4, 0.05, 0.03]} castShadow><boxGeometry args={[0.44, 0.5, 0.05]} /><meshStandardMaterial color="#2b2d36" roughness={0.6} /></mesh>
    <mesh position={[0.4, 0.05, 0.062]}><planeGeometry args={[0.36, 0.4]} /><meshStandardMaterial map={art.t2} roughness={0.8} /></mesh>
  </group>);
};
export {PR_BASE, PR_CROWN};
