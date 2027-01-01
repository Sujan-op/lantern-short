// Sparkling snow terrain, instanced snow-laden pines, ridged mountains, breath vapour.
import React, {useMemo, useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';
import {fbm, rng, snowHeight} from './noise';

export const SnowTerrain: React.FC = () => {
  const {geo, mat} = useMemo(() => {
    const geo = new THREE.PlaneGeometry(180, 180, 300, 300).rotateX(-Math.PI / 2);
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, snowHeight(x, z) + (fbm(x * 1.7, z * 1.7) - 0.5) * 0.05); }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({color: '#dfe8f8', roughness: 0.82});
    mat.onBeforeCompile = (s) => {
      s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = (modelMatrix * vec4(position,1.0)).xyz;');
      s.fragmentShader = 'varying vec3 vW;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 cell = floor(vW * 38.0); float r = fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        float view = fract(r * 91.0 + dot(normalize(cameraPosition - vW), vec3(7.0, 3.0, 5.0)));
        totalEmissiveRadiance += vec3(0.75, 0.85, 1.0) * step(0.993, r) * smoothstep(0.55, 1.0, view) * 1.6;`);
    };
    return {geo, mat};
  }, []);
  return <mesh geometry={geo} material={mat} position={[0, -0.012, 0]} receiveShadow />;
};

// one star-shaped, drooping tier of branches: green underneath, snow on top
function tier(r: number, h: number, y: number, seed: number) {
  const g = new THREE.ConeGeometry(r, h, 22, 4, true), p = g.attributes.position as THREE.BufferAttribute, rand = rng(seed);
  const jag = Array.from({length: 22}, (_, i) => (i % 2 ? 0.7 : 1.08) + rand() * 0.14), col: number[] = [];
  const green = new THREE.Color('#1f4a3a'), snow = new THREE.Color('#eaf2ff'), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), py = p.getY(i), down = 0.5 - py / h;   // 0 tip .. 1 rim
    const a = (Math.round((Math.atan2(x, z) / (Math.PI * 2)) * 22) + 22) % 22, k = 1 + (jag[a] - 1) * down;
    p.setXYZ(i, x * k, py - down * down * (jag[a] - 0.7) * 0.45 * h, z * k);
    c.copy(snow).lerp(green, THREE.MathUtils.smoothstep(down + (fbm(x * 5, z * 5) - 0.5) * 0.45, 0.5, 0.8));
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.translate(0, y, 0); g.computeVertexNormals(); return g;
}
export type TreeAt = {x: number; z: number; s: number; ry: number};
export const SnowPines: React.FC<{at: TreeAt[]}> = ({at}) => {
  const trunk = useRef<THREE.InstancedMesh>(null), leaves = useRef<(THREE.InstancedMesh | null)[]>([]);
  const geos = useMemo(() => ({trunk: new THREE.CylinderGeometry(0.11, 0.22, 1.2, 8).translate(0, 0.6, 0),
    tiers: [tier(1.25, 1.1, 1.25, 3), tier(1.02, 1.05, 1.85, 5), tier(0.78, 1.0, 2.42, 7), tier(0.5, 0.95, 2.98, 11)]}), []);
  useLayoutEffect(() => {
    const o = new THREE.Object3D(), c = new THREE.Color(), rand = rng(99);
    at.forEach((t, i) => {
      o.position.set(t.x, snowHeight(t.x, t.z) - 0.1, t.z); o.rotation.set(0, t.ry, 0); o.scale.set(t.s, t.s * (0.9 + rand() * 0.35), t.s); o.updateMatrix();
      trunk.current!.setMatrixAt(i, o.matrix);
      c.setScalar(0.85 + rand() * 0.25);
      leaves.current.forEach((m) => { m!.setMatrixAt(i, o.matrix); m!.setColorAt(i, c); });
    });
    [trunk.current!, ...leaves.current].forEach((m) => { m!.instanceMatrix.needsUpdate = true; if (m!.instanceColor) m!.instanceColor.needsUpdate = true; });
  }, [at]);
  return (<>
    <instancedMesh ref={trunk} args={[geos.trunk, undefined, at.length]} castShadow frustumCulled={false}><meshStandardMaterial color="#4a3228" roughness={0.95} /></instancedMesh>
    {geos.tiers.map((g, i) => <instancedMesh key={i} ref={(m) => { leaves.current[i] = m; }} args={[g, undefined, at.length]} castShadow receiveShadow frustumCulled={false}><meshStandardMaterial vertexColors roughness={0.9} side={THREE.DoubleSide} flatShading /></instancedMesh>)}
  </>);
};

export const Mountain: React.FC<{p: [number, number, number]; s: number; seed: number}> = ({p: pos, s, seed}) => {
  const geo = useMemo(() => {
    const g = new THREE.ConeGeometry(9, 9, 96, 48, true), p = g.attributes.position as THREE.BufferAttribute, col: number[] = [];
    const rock = new THREE.Color('#3d476b'), snow = new THREE.Color('#d5def5'), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), up = y / 9 + 0.5;
      const ridge = 1 - Math.abs(fbm(a * 3.2 + seed, up * 2.5) * 2 - 1), k = 1 + (ridge - 0.6) * 0.7 * (1 - up * 0.8);
      p.setXYZ(i, x * k, y + (fbm(a * 7 + seed, up * 9) - 0.5) * 0.9 * (1 - up), z * k);
      c.copy(rock).lerp(snow, THREE.MathUtils.smoothstep(up + (ridge - 0.6) * 0.55 + (fbm(a * 14, up * 20) - 0.5) * 0.25, 0.42, 0.55)); col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const flat = g.toNonIndexed(); flat.computeVertexNormals(); return flat;
  }, [seed]);
  return <mesh geometry={geo} position={[pos[0], pos[1] + 4.5 * s, pos[2]]} scale={s}><meshStandardMaterial vertexColors roughness={0.95} /></mesh>;
};

const puffTex = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
export const Breath: React.FC<{p: [number, number, number]; yaw: number; t: number}> = ({p, yaw, t}) => {
  const map = useMemo(puffTex, []);
  return (<group position={p} rotation={[0, yaw, 0]}>{[0, 1, 2, 3, 4].map((i) => {
    const life = ((t % 1.8) - i * 0.09) / 1.1; if (life <= 0 || life >= 1) return null;
    return <sprite key={i} position={[(i - 2) * 0.025 * (1 + life), life * 0.2, 0.05 + life * 0.4]} scale={0.08 + life * 0.28}><spriteMaterial map={map} color="#cfe0ff" transparent opacity={0.22 * Math.sin(life * Math.PI)} depthWrite={false} /></sprite>;
  })}</group>);
};
