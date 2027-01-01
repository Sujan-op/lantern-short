// GPU instanced environment scatter for hundreds of trees, rocks, and grass tufts
// with zero per-prop React overhead and deterministic height-snapping.
import React, {useMemo, useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';
import {sampleTerrainHeight, createBoulderGeometry} from './terrain';

const mulberry32 = (seed: number) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const InstancedForest: React.FC<{
  count?: number; minRadius?: number; maxRadius?: number; seed?: number;
  terrainOpts?: {seed?: number; amplitude?: number; flatRadius?: number; freq?: number};
  foliageBase?: string;
}> = ({count = 140, minRadius = 9, maxRadius = 46, seed = 42, terrainOpts, foliageBase = '#2f6038'}) => {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const tier1Ref = useRef<THREE.InstancedMesh>(null);
  const tier2Ref = useRef<THREE.InstancedMesh>(null);
  const tier3Ref = useRef<THREE.InstancedMesh>(null);

  const geos = useMemo(() => ({
    trunk: new THREE.CylinderGeometry(0.14, 0.24, 1.5, 7).translate(0, 0.75, 0),
    t1: new THREE.ConeGeometry(1.35, 2.2, 8).translate(0, 2.1, 0),
    t2: new THREE.ConeGeometry(1.05, 1.9, 8).translate(0, 3.25, 0),
    t3: new THREE.ConeGeometry(0.72, 1.6, 8).translate(0, 4.25, 0),
  }), []);

  useLayoutEffect(() => {
    const r = mulberry32(seed);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const base = new THREE.Color(foliageBase);
    const hsl = {h: 0, s: 0, l: 0}; base.getHSL(hsl);

    for (let i = 0; i < count; i++) {
      const ang = r() * Math.PI * 2;
      const rad = minRadius + Math.sqrt(r()) * (maxRadius - minRadius);
      const x = Math.cos(ang) * rad, z = Math.sin(ang) * rad;
      const y = sampleTerrainHeight(x, z, terrainOpts) - 0.12;
      const s = 0.75 + r() * 1.15;
      dummy.position.set(x, y, z);
      dummy.rotation.set((r() - 0.5) * 0.06, r() * Math.PI * 2, (r() - 0.5) * 0.06);
      dummy.scale.set(s, s * (0.9 + r() * 0.28), s);
      dummy.updateMatrix();
      trunkRef.current!.setMatrixAt(i, dummy.matrix);
      tier1Ref.current!.setMatrixAt(i, dummy.matrix);
      tier2Ref.current!.setMatrixAt(i, dummy.matrix);
      tier3Ref.current!.setMatrixAt(i, dummy.matrix);

      col.setHSL(hsl.h + (r() - 0.5) * 0.05, Math.min(1, hsl.s + (r() - 0.5) * 0.12), Math.max(0.12, hsl.l + (r() - 0.5) * 0.12));
      tier1Ref.current!.setColorAt(i, col);
      col.offsetHSL(0, 0, 0.03);
      tier2Ref.current!.setColorAt(i, col);
      col.offsetHSL(0, 0, 0.04);
      tier3Ref.current!.setColorAt(i, col);
    }
    [trunkRef, tier1Ref, tier2Ref, tier3Ref].forEach((ref) => {
      ref.current!.instanceMatrix.needsUpdate = true;
      if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
    });
  }, [count, minRadius, maxRadius, seed, terrainOpts, foliageBase]);

  return (<group>
    <instancedMesh ref={trunkRef} args={[geos.trunk, undefined, count]} castShadow receiveShadow>
      <meshStandardMaterial color="#5b3e26" roughness={0.95} />
    </instancedMesh>
    <instancedMesh ref={tier1Ref} args={[geos.t1, undefined, count]} castShadow receiveShadow>
      <meshStandardMaterial roughness={0.9} flatShading />
    </instancedMesh>
    <instancedMesh ref={tier2Ref} args={[geos.t2, undefined, count]} castShadow receiveShadow>
      <meshStandardMaterial roughness={0.88} flatShading />
    </instancedMesh>
    <instancedMesh ref={tier3Ref} args={[geos.t3, undefined, count]} castShadow receiveShadow>
      <meshStandardMaterial roughness={0.85} flatShading />
    </instancedMesh>
  </group>);
};

export const InstancedRocks: React.FC<{
  count?: number; minRadius?: number; maxRadius?: number; seed?: number;
  terrainOpts?: {seed?: number; amplitude?: number; flatRadius?: number; freq?: number};
}> = ({count = 65, minRadius = 6, maxRadius = 38, seed = 101, terrainOpts}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => createBoulderGeometry(0.65, seed, 2), [seed]);
  useLayoutEffect(() => {
    const r = mulberry32(seed + 7);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const ang = r() * Math.PI * 2;
      const rad = minRadius + Math.sqrt(r()) * (maxRadius - minRadius);
      const x = Math.cos(ang) * rad, z = Math.sin(ang) * rad;
      const y = sampleTerrainHeight(x, z, terrainOpts) - 0.14;
      const sx = 0.45 + r() * 1.4, sy = 0.35 + r() * 0.9, sz = 0.45 + r() * 1.3;
      dummy.position.set(x, y, z);
      dummy.rotation.set(r() * 0.3, r() * Math.PI * 2, r() * 0.3);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      ref.current!.setMatrixAt(i, dummy.matrix);
      const v = 0.38 + r() * 0.24;
      col.setRGB(v * 0.96, v, v * 1.04);
      ref.current!.setColorAt(i, col);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
  }, [count, minRadius, maxRadius, seed, terrainOpts]);
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]} castShadow receiveShadow>
      <meshStandardMaterial roughness={0.9} metalness={0.04} />
    </instancedMesh>
  );
};
