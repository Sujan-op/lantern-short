// Procedural geometry generators: fBM terrain, organic rocks, and multi-tier foliage.
// Pure Three.js — deterministic by seed so Remotion renders identical frames on every machine.
import * as THREE from 'three';

const hash2 = (x: number, z: number, seed: number) => {
  const n = Math.sin(x * 127.1 + z * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
};

const valueNoise = (x: number, z: number, seed: number) => {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz, seed), b = hash2(ix + 1, iz, seed);
  const c = hash2(ix, iz + 1, seed), d = hash2(ix + 1, iz + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

export function fbm(x: number, z: number, seed = 1, octaves = 4): number {
  let sum = 0, amp = 0.5, freq = 1, norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise(x * freq, z * freq, seed + i * 17);
    norm += amp;
    amp *= 0.5;
    freq *= 2.04;
  }
  return sum / norm;
}

/** Sample terrain height so instanced trees, rocks, and characters sit flush on the ground. */
export function sampleTerrainHeight(x: number, z: number, opts?: {seed?: number; amplitude?: number; flatRadius?: number; freq?: number}): number {
  const seed = opts?.seed ?? 7, amp = opts?.amplitude ?? 2.8, flatR = opts?.flatRadius ?? 6.5, freq = opts?.freq ?? 0.045;
  const dist = Math.hypot(x, z);
  const mask = THREE.MathUtils.smoothstep(dist, flatR, flatR + 18);
  const n = fbm(x * freq, z * freq, seed, 4) - 0.35;
  const ridge = Math.abs(fbm(x * freq * 0.6 + 11, z * freq * 0.6 - 7, seed + 5, 3) - 0.5) * 1.4;
  return (n * 0.8 + ridge * 0.45) * amp * mask;
}

export function createTerrainGeometry(size = 110, segs = 96, opts?: {seed?: number; amplitude?: number; flatRadius?: number; freq?: number}): THREE.PlaneGeometry {
  const g = new THREE.PlaneGeometry(size, size, segs, segs);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const lowCol = new THREE.Color('#4d6b43');
  const midCol = new THREE.Color('#6c8450');
  const highCol = new THREE.Color('#7f7c78');
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const y = sampleTerrainHeight(x, z, opts);
    pos.setY(i, y);
    const t = THREE.MathUtils.clamp((y + 0.4) / ((opts?.amplitude ?? 2.8) * 1.15), 0, 1);
    if (t < 0.5) tmp.lerpColors(lowCol, midCol, t * 2);
    else tmp.lerpColors(midCol, highCol, (t - 0.5) * 2);
    colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

/** Organic displaced boulder (no plain unperturbed icosahedron). */
export function createBoulderGeometry(radius = 0.9, seed = 3, detail = 2): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(radius, detail);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = fbm(v.x * 1.4 + seed, v.z * 1.4 - v.y * 0.9, seed, 3);
    const scale = 0.72 + n * 0.52;
    v.multiplyScalar(scale);
    v.y *= 0.72; // gently squash vertically so it rests naturally
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
