// Procedural, instanced flora and rock. Geometry is generated once and shared; wind is a shader driven by the frame.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {useCurrentFrame} from 'remotion';
import {fbm, rng} from './noise';

export const windTime = {value: 0};
/** adds gentle sway: stronger with height above the instance origin */
export function windy(m: THREE.MeshStandardMaterial, amp: number) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uWind = windTime;
    s.vertexShader = 'uniform float uWind;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 io = instanceMatrix[3].xyz;
      #else
        vec3 io = vec3(0.0);
      #endif
      float sw = sin(uWind * 1.7 + io.x * 0.8 + io.z * 0.6 + position.y * 1.3) * ${amp.toFixed(4)};
      transformed.x += sw * max(position.y, 0.0); transformed.z += sw * 0.6 * max(position.y, 0.0);`);
  };
  m.customProgramCacheKey = () => 'wind' + amp;
  return m;
}
const useWind = () => { windTime.value = useCurrentFrame() / 30; };
type Inst = {m: THREE.Matrix4; c: THREE.Color};
export const Instances: React.FC<{geo: THREE.BufferGeometry; mat: THREE.Material; at: Inst[]; cast?: boolean}> = ({geo, mat, at, cast = true}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current!; at.forEach((a, i) => { m.setMatrixAt(i, a.m); m.setColorAt(i, a.c); });
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere();
  }, [at]);
  return <instancedMesh ref={ref} args={[geo, mat, at.length]} castShadow={cast} receiveShadow />;
};
const o = new THREE.Object3D();
export const inst = (p: [number, number, number], s: [number, number, number], r: [number, number, number], color: string, shade = 0): Inst => {
  o.position.set(...p); o.scale.set(...s); o.rotation.set(...r); o.updateMatrix(); return {m: o.matrix.clone(), c: new THREE.Color(color).offsetHSL(0, 0, shade)};
};

/** pointed leaf with a bent midrib, unit length along +y */
function leafGeo() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -0.32, 0.45, 0.06, 0, 0.5, -0.04, 0.32, 0.45, 0.06, 0, 1, 0.05], 3));
  g.setIndex([0, 2, 1, 0, 3, 2, 1, 2, 4, 2, 3, 4]); g.computeVertexNormals(); return g;
}
const LEAF = leafGeo();
const leafM = windy(new THREE.MeshStandardMaterial({roughness: 0.7, side: THREE.DoubleSide}), 0.018);
/** a puff of leaves covering an ellipsoid */
export function leafCloud(centre: [number, number, number], r: [number, number, number], n: number, color: string, seed: number, size = 0.24): Inst[] {
  const R = rng(seed);
  return Array.from({length: n}, () => {
    const u = R() * 2 - 1, a = R() * Math.PI * 2, k = 0.65 + R() * 0.4, q = Math.sqrt(1 - u * u);
    const p: [number, number, number] = [centre[0] + Math.cos(a) * q * r[0] * k, centre[1] + u * r[1] * k, centre[2] + Math.sin(a) * q * r[2] * k];
    const s = size * (0.7 + R() * 0.7);
    return inst(p, [s, s, s], [R() * 2 - 1, R() * 6.3, R() * 2 - 1], color, u * 0.07 + (R() - 0.5) * 0.1);
  });
}

function pineTier(r: number, h: number, y: number, seed: number) {
  const g = new THREE.ConeGeometry(r, h, 26, 5, true), p = g.attributes.position as THREE.BufferAttribute, R = rng(seed);
  const jag = Array.from({length: 26}, (_, i) => (i % 2 ? 0.66 : 1.06) + R() * 0.16), col: number[] = [];
  const dark = new THREE.Color('#1d4a30'), lit = new THREE.Color('#5c9a48'), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), py = p.getY(i), down = 0.5 - py / h;
    const a = (Math.round((Math.atan2(x, z) / (Math.PI * 2)) * 26) + 26) % 26, k = 1 + (jag[a] - 1) * down;
    p.setXYZ(i, x * k, py - down * down * (jag[a] - 0.7) * 0.5 * h, z * k);
    c.copy(dark).lerp(lit, Math.min(1, Math.max(0, down * down + (fbm(x * 7, z * 7) - 0.5) * 0.7))); col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.translate(0, y, 0); g.computeVertexNormals(); return g;
}
const PINE = () => mergeGeometries([pineTier(1.15, 1.15, 1.35, 3), pineTier(0.96, 1.1, 1.95, 5), pineTier(0.76, 1.05, 2.55, 7), pineTier(0.55, 0.98, 3.12, 11), pineTier(0.32, 0.8, 3.62, 13)])!;
let pineG: THREE.BufferGeometry;
const pineM = windy(new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.85, side: THREE.DoubleSide, flatShading: true}), 0.006);
const barkM = new THREE.MeshStandardMaterial({color: '#59402c', roughness: 0.95});
export const Pine: React.FC = () => {
  useWind(); pineG ??= PINE();
  return (<>
    <mesh castShadow position={[0, 0.55, 0]} material={barkM}><cylinderGeometry args={[0.1, 0.2, 1.1, 10]} /></mesh>
    <mesh castShadow receiveShadow geometry={pineG} material={pineM} />
  </>);
};

export const Broadleaf: React.FC<{color?: string; seed?: number}> = ({color = '#5c9a3e', seed = 5}) => {
  useWind();
  const {leaves, limbs} = useMemo(() => {
    const R = rng(seed + 2), limbs: {p: [number, number, number]; r: [number, number, number]; l: number}[] = [];
    const leaves = [...leafCloud([0, 2.65, 0], [1.0, 0.85, 1.0], 620, color, seed + 1)];
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7 + R(), x = Math.cos(a) * 0.8, z = Math.sin(a) * 0.8, y = 2.2 + R() * 0.45;
      leaves.push(...leafCloud([x, y, z], [0.62, 0.52, 0.62], 260, color, seed + 9 + i));
      const d = new THREE.Vector3(x, y - 1.35, z), l = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
      limbs.push({p: [x / 2, (y + 1.35) / 2, z / 2], r: [e.x, e.y, e.z], l});
    }
    return {leaves, limbs};
  }, [color, seed]);
  return (<>
    <mesh castShadow position={[0, 0.9, 0]} material={barkM}><cylinderGeometry args={[0.13, 0.24, 1.8, 12]} /></mesh>
    {limbs.map((b, i) => <mesh key={i} castShadow position={b.p} rotation={b.r} material={barkM}><cylinderGeometry args={[0.04, 0.09, b.l, 8]} /></mesh>)}
    <Instances geo={LEAF} mat={leafM} at={leaves} />
  </>);
};

export const Shrub: React.FC<{color?: string; seed?: number}> = ({color = '#4f8f38', seed = 3}) => {
  useWind();
  const at = useMemo(() => [...leafCloud([0, 0.32, 0], [0.48, 0.34, 0.45], 260, color, seed, 0.17), ...leafCloud([-0.38, 0.22, 0.15], [0.3, 0.24, 0.3], 110, color, seed + 1, 0.15), ...leafCloud([0.4, 0.24, -0.1], [0.32, 0.26, 0.3], 110, color, seed + 2, 0.15)], [color, seed]);
  return <Instances geo={LEAF} mat={leafM} at={at} />;
};

const rocks = new Map<number, THREE.BufferGeometry>();
export function rockGeo(seed: number) {
  let g = rocks.get(seed); if (g) return g;
  const src = new THREE.IcosahedronGeometry(1, 4), p = src.attributes.position as THREE.BufferAttribute, col: number[] = [];
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = fbm(v.x * 1.6 + seed + v.y, v.z * 1.6 - v.y * 1.3), crag = 1 - Math.abs(fbm(v.x * 3.5 + v.y * 2, v.z * 3.5 + seed) * 2 - 1);
    const k = 0.66 + n * 0.55 + crag * 0.16;
    p.setXYZ(i, v.x * k, v.y * k, v.z * k);
    const moss = v.y > 0.55 && fbm(v.x * 4 + 9, v.z * 4) > 0.5, t = 0.72 + crag * 0.34 + (fbm(v.x * 9, v.z * 9 + v.y * 9) - 0.5) * 0.3;
    col.push(moss ? 0.42 * t : t, moss ? 0.62 * t : t, moss ? 0.28 * t : t);
  }
  src.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); src.computeVertexNormals(); rocks.set(seed, src); return src;
}
const rockM = new THREE.MeshStandardMaterial({color: '#908d88', vertexColors: true, roughness: 0.92, flatShading: true});
export const Rock: React.FC<{p: [number, number, number]; s: [number, number, number]; seed?: number; ry?: number}> = ({p, s, seed = 1, ry = 0}) =>
  <mesh castShadow receiveShadow geometry={rockGeo(seed)} material={rockM} position={p} scale={s} rotation={[0, ry, 0]} />;

/** instanced grass tufts, flowers and pebbles over a disc; `clear` keeps a path along z free */
const bladeG = new THREE.ConeGeometry(0.022, 1, 3).translate(0, 0.5, 0);
const bladeM = windy(new THREE.MeshStandardMaterial({roughness: 0.85, side: THREE.DoubleSide}), 0.12);
const petalG = new THREE.IcosahedronGeometry(1, 0), petalM = windy(new THREE.MeshStandardMaterial({roughness: 0.7}), 0.02);
const pebbleM = new THREE.MeshStandardMaterial({roughness: 0.9, flatShading: true});
export const Meadow: React.FC<{radius?: number; inner?: number; clear?: number; tufts?: number; color?: string; flowers?: number; seed?: number; centre?: [number, number]}> =
  ({radius = 11, inner = 0, clear = 0, tufts = 900, color = '#5f9a3a', flowers = 140, seed = 8, centre = [0, 0]}) => {
  useWind();
  const {blades, heads, stones} = useMemo(() => {
    const R = rng(seed), blades: Inst[] = [], heads: Inst[] = [], stones: Inst[] = [];
    const spot = (): [number, number] => { for (;;) { const a = R() * 6.283, d = Math.sqrt(inner * inner + R() * (radius * radius - inner * inner)), x = centre[0] + Math.cos(a) * d, z = centre[1] + Math.sin(a) * d; if (Math.abs(x) >= clear) return [x, z]; } };
    for (let i = 0; i < tufts; i++) { const [x, z] = spot(), sh = (R() - 0.5) * 0.14;
      for (let j = 0; j < 6; j++) blades.push(inst([x + (R() - 0.5) * 0.16, 0, z + (R() - 0.5) * 0.16], [1, 0.14 + R() * 0.22, 1], [(R() - 0.5) * 0.6, R() * 6, (R() - 0.5) * 0.6], color, sh + R() * 0.06)); }
    const pal = ['#f4c84a', '#f2f0e6', '#e8688a', '#9a7ae0'];
    for (let i = 0; i < flowers; i++) { const [x, z] = spot(), y = 0.2 + R() * 0.12, c = pal[Math.floor(R() * pal.length)];
      blades.push(inst([x, 0, z], [0.6, y, 0.6], [0, 0, 0], color, -0.05)); heads.push(inst([x, y, z], [0.045, 0.028, 0.045], [0, R() * 6, 0], c)); }
    for (let i = 0; i < tufts / 9; i++) { const [x, z] = spot(), s = 0.03 + R() * 0.08; stones.push(inst([x, s * 0.3, z], [s, s * 0.6, s], [R(), R() * 6, R()], '#9a968c', (R() - 0.5) * 0.2)); }
    return {blades, heads, stones};
  }, [radius, inner, clear, tufts, color, flowers, seed]);
  return (<>
    <Instances geo={bladeG} mat={bladeM} at={blades} cast={false} />
    {heads.length > 0 && <Instances geo={petalG} mat={petalM} at={heads} cast={false} />}
    <Instances geo={petalG} mat={pebbleM} at={stones} />
  </>);
};
