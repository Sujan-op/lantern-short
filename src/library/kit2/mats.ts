// KIT2 materials — shared, cached. Built on the canvas PBR patterns in ../textures (albedo + normal + roughness).
// Glass / metal / clear-coat get a small procedural sky env map (equirect canvas) so reflections read without a scene environment.
import * as THREE from 'three';
import {texPBR, type Tex} from '../textures';

const M = new Map<string, THREE.Material>();
export type MatO = {t?: Tex | null; rough?: number; metal?: number; e?: number; o?: number; flat?: boolean; side?: THREE.Side; ns?: number; env?: number; clear?: number; bump?: number};
let ENV: THREE.Texture | null = null;
/** soft sky + ground + a few bright "windows" — enough for believable highlights on glass and metal */
function envTex(): THREE.Texture {
  if (ENV) return ENV;
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d')!;
  const sky = g.createLinearGradient(0, 0, 0, 128); sky.addColorStop(0, '#8fb4e8'); sky.addColorStop(0.48, '#f4e6d6'); sky.addColorStop(0.52, '#8a7a6a'); sky.addColorStop(1, '#3a3230');
  g.fillStyle = sky; g.fillRect(0, 0, 256, 128);
  g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(70, 22, 22, 11, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,210,0.6)'; g.beginPath(); g.ellipse(190, 40, 34, 14, 0, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; ENV = t; return t;
}

/** the workhorse: lit-colour standard material, optionally patterned (pattern multiplies the colour) */
export function std(color: string, o: MatO = {}): THREE.Material {
  const key = `s${color}|${o.t ?? ''}|${o.rough ?? ''}|${o.metal ?? 0}|${o.e ?? 0}|${o.o ?? ''}|${o.flat ? 1 : 0}|${o.side ?? 0}|${o.ns ?? ''}|${o.bump ?? ''}`;
  let m = M.get(key) as THREE.MeshStandardMaterial; if (m) return m;
  const pbr = o.t ? texPBR(o.t) : null;
  m = new THREE.MeshStandardMaterial({color, roughness: o.rough ?? (pbr ? 1.0 : 0.78), metalness: o.metal ?? 0, emissive: o.e ? color : '#000000', emissiveIntensity: o.e ?? 0,
    transparent: o.o !== undefined, opacity: o.o ?? 1, depthWrite: o.o === undefined, flatShading: !!o.flat, side: o.side ?? THREE.FrontSide,
    map: pbr?.map ?? null, normalMap: pbr?.normalMap ?? null, normalScale: new THREE.Vector2(o.ns ?? 0.9, o.ns ?? 0.9), roughnessMap: pbr?.roughnessMap ?? null,
    bumpMap: o.bump ? pbr?.map ?? null : null, bumpScale: o.bump ?? 0});
  M.set(key, m); return m;
}
/** glass: transparent, mirror-smooth, faint reflections. o = opacity */
export function glass(color = '#cfe9f5', o = 0.38, e = 0): THREE.Material {
  const key = `g${color}|${o}|${e}`; let m = M.get(key) as THREE.MeshPhysicalMaterial; if (m) return m;
  m = new THREE.MeshPhysicalMaterial({color, transparent: true, opacity: o, roughness: 0.04, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.03, envMap: envTex(), envMapIntensity: 1.2, depthWrite: false, side: THREE.DoubleSide,
    emissive: e ? color : '#000000', emissiveIntensity: e});
  M.set(key, m); return m;
}
/** reflective metal */
export function metal(color = '#c9ced6', rough = 0.35): THREE.Material {
  const key = `m${color}|${rough}`; let m = M.get(key) as THREE.MeshStandardMaterial; if (m) return m;
  m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: 0.85, envMap: envTex(), envMapIntensity: 1.0}); M.set(key, m); return m;
}
/** car paint / glazed ceramic: colour under a clear coat */
export function clear(color: string, rough = 0.3): THREE.Material {
  const key = `c${color}|${rough}`; let m = M.get(key) as THREE.MeshPhysicalMaterial; if (m) return m;
  m = new THREE.MeshPhysicalMaterial({color, roughness: rough, metalness: 0.1, clearcoat: 0.8, clearcoatRoughness: 0.08, envMap: envTex(), envMapIntensity: 0.6}); M.set(key, m); return m;
}
/** emissive lamp / window light */
export const glow = (color: string, i = 1.5) => std(color, {e: i, rough: 0.6});
/** plain colours used everywhere in the kit */
export const C = {WD: '#8a5a34', WD2: '#6b4327', WD3: '#a8764a', ST: '#8d8f96', ST2: '#6c6e76', MT: '#4a4f5c', IRON: '#2b2d36', WH: '#f1ede4', BK: '#22222a', GL: '#ffd27a', LF: '#3f7d46', LF2: '#57995a', SN: '#eef3fb', RD: '#c2463d', BL: '#3a6fb8', YL: '#e9b73f',
  CREAM: '#f4ead8', NAVY: '#2b3148', SKIN: '#f2cdb0', TERRA: '#b65c3e', BRICK: '#a9543f', DUTCH: '#c97b5a', PINK: '#f2a7c3', ORANGE: '#e07b26', TEAL: '#3f9a8c', PURPLE: '#7b5ac4', BROWN: '#5a3a24', GREEN: '#4f8f45', GOLD: '#d9a83c', SILVER: '#cfd6e0'};
export const disposeMats = () => { for (const m of M.values()) (m as THREE.Material).dispose(); M.clear(); };
