// LIBRARY environments v3: a complete place = sky + light-ready stage + ground + street/canal + backdrops (skyline, ridges, clouds)
// + dressed props + weather + glow. The stage is the area around (0,0): keep actors within x -5..5, z -4..3. Camera at +z looks -z.
import React, {useMemo, useRef, useLayoutEffect} from 'react';
import * as THREE from 'three';
import type {Tod} from './kit2/sky';
import {Prop} from './props';
import {tex, tiled, texPBR, type Tex} from './textures';
import {WaterSurface} from './procedural/water';
import {EmissiveLight} from './procedural/lighting_shadows';
import {ParticleField, type ParticleKind} from './procedural/particles';
import {InstancedRocks} from './procedural/instancing';
import {LIB} from './props';
import {buildInstancedSource} from './kit';
import {SkyDome, CloudCluster, LightShafts} from './kit2/sky';
import {Road, Canal, Skyline, Ridges, scatterPos} from './kit2/street';
import {Room, WallArtPair} from './kit2/interiors';

type Item = [string, number, number, number?, number?, string?, number?];   // prop, x, z, ry, scale, tint, y
type Scatter = {names: string[]; n: number; r: [number, number]; s?: [number, number]; seed: number; tint?: string};
/** repeated props/buildings rendered as InstancedMeshes (one draw call per material for the whole row): deterministic placement fn */
type Block = {name: string; n: number; tint?: string; gen: (i: number) => [number, number, number?, number?]};   // x, z, ry, s
export type EnvDef = {tod: Tod; sky: [string, string]; ground: string; path?: string; items: Item[]; scatter?: Scatter[]; blocks?: Block[];
  water?: number; weather?: 'snow' | 'rain' | 'leaves' | 'petals' | 'fireflies' | 'dust'; indoor?: {wall: string; floor: string};
  glow?: [number, number, number, string, number][]; hills?: string | false; sun?: [number, string];
  // v3: streets, backdrops, atmosphere
  street?: {kind?: 'asphalt' | 'setts' | 'cobble' | 'pavers'; w?: number; walk?: number; markings?: 'dash' | 'solid' | 'none'; crosswalk?: boolean; tint?: string; walkTint?: string; wet?: boolean};
  canal?: {z?: number; w?: number; tint?: string};
  skyline?: {n?: number; dist?: number; seed?: number; h?: number; color?: string; lit?: number; spread?: number};
  ridges?: [string, string] | string | false;
  clouds?: [number, number, number, number?][];   // x, z, scale, seed
  shafts?: {from: [number, number, number]; to: [number, number, number]; color?: string; n?: number; opacity?: number}[];
  fog?: [string, number] | null};
type Look = {g: Tex; p?: Tex; w?: Tex; bits?: ['tuft' | 'pebble' | 'leaf' | 'lump', string, number, number][]};
const LOOKS: Record<string, Look> = {
  snowVillage: {g: 'snow', bits: [['lump', '#eef3fb', 130, 0.14]]},
  nightMarket: {g: 'darkcobble', bits: [['pebble', '#8a7a88', 60, 0.04]]},
  harbour: {g: 'sand', bits: [['pebble', '#c9bda8', 110, 0.05]]},
  autumnStreet: {g: 'gravel', bits: [['leaf', '#d9772e', 260, 0.09], ['leaf', '#b8432e', 120, 0.08]]},
  storybookVillage: {g: 'darkcobble', bits: [['leaf', '#d9772e', 320, 0.09], ['leaf', '#e9a13a', 160, 0.08], ['leaf', '#b8432e', 120, 0.08]]},
  dutchLane: {g: 'cobbleBig', bits: [['leaf', '#f7bcd0', 220, 0.06], ['leaf', '#f2a7c3', 120, 0.06], ['pebble', '#8a8478', 60, 0.05]]},
  marketLane: {g: 'cobble', bits: [['leaf', '#f7bcd0', 260, 0.06], ['leaf', '#f2a7c3', 120, 0.06]]},
  townSquare: {g: 'setts', bits: [['leaf', '#d9772e', 300, 0.09], ['leaf', '#e9a13a', 160, 0.08], ['leaf', '#b8432e', 120, 0.08]]},
  canalDistrict: {g: 'cobbleBig', bits: [['leaf', '#f7bcd0', 240, 0.06], ['leaf', '#f2a7c3', 140, 0.06], ['pebble', '#8a8478', 70, 0.05]]},
  highStreet: {g: 'cobble', bits: [['leaf', '#f7bcd0', 240, 0.06], ['leaf', '#f2a7c3', 130, 0.06]]},
  nightTown: {g: 'asphalt', bits: [['pebble', '#5a5c66', 60, 0.035]]},
  stationPlatform: {g: 'concrete', bits: [['pebble', '#8a8c94', 50, 0.04]]},
  city: {g: 'asphalt', bits: [['pebble', '#5a5c66', 50, 0.035]]},
  academyHall: {g: 'marble', w: 'ashlar', bits: []},
  chapel: {g: 'tile', w: 'stone', bits: []},
  cafeInterior: {g: 'planks', w: 'wainscot', bits: []},
  galleryHall: {g: 'herringbone', w: 'paint', bits: []},
  forestCamp: {g: 'lawn', bits: [['tuft', '#4f7a4a', 420, 0.16], ['pebble', '#7a7e86', 50, 0.07]]},
  graveyard: {g: 'lawn', p: 'gravel', bits: [['tuft', '#56685a', 300, 0.14], ['pebble', '#6c6e76', 70, 0.06]]},
  desertTown: {g: 'sand', bits: [['pebble', '#b08a58', 160, 0.07]]},
  farm: {g: 'lawn', p: 'dirt', bits: [['tuft', '#8fae4a', 420, 0.17]]},
  cherryGarden: {g: 'lawn', p: 'cobbleBig', bits: [['tuft', '#8fb864', 280, 0.12], ['leaf', '#f7bcd0', 220, 0.06]]},
  castleRuins: {g: 'lawn', p: 'blocks', bits: [['tuft', '#6f7a4a', 240, 0.15], ['pebble', '#8a847c', 130, 0.09]]},
  schoolyard: {g: 'asphalt', p: 'pavers', bits: [['leaf', '#8aa85a', 70, 0.07]]},
  bedroom: {g: 'herringbone', w: 'stripeWP'},
  livingRoom: {g: 'herringbone', w: 'wainscot'},
  classroom: {g: 'floor', w: 'wainscot'},
};
const Bits: React.FC<{shape: string; color: string; n: number; size: number; seed: number}> = ({shape, color, n, size, seed}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => shape === 'tuft' ? new THREE.ConeGeometry(0.2, 1, 5).translate(0, 0.5, 0) : shape === 'leaf' ? new THREE.CircleGeometry(0.8, 6).rotateX(-Math.PI / 2).scale(1, 1, 0.6) : shape === 'lump' ? new THREE.SphereGeometry(1, 10, 6).scale(1, 0.3, 1) : new THREE.IcosahedronGeometry(0.8, 0).scale(1, 0.55, 1), [shape]);
  useLayoutEffect(() => {
    const m = ref.current!, r = rand(seed), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const x = -11 + r() * 22, z = -13 + r() * 19, k = size * (0.6 + r() * 0.8), onPath = Math.abs(x) < 2.6;
      o.position.set(x, shape === 'leaf' ? 0.02 + r() * 0.01 : 0, z); o.rotation.set(0, r() * 6.3, 0);
      o.scale.setScalar(onPath && (shape === 'tuft' || shape === 'lump') ? 0 : k); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [seed, n, size, shape]);
  return <instancedMesh ref={ref} args={[geo, undefined, n]} frustumCulled={false} receiveShadow><meshStandardMaterial color={color} roughness={0.85} side={THREE.DoubleSide} /></instancedMesh>;
};
const rand = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const H = Math.PI / 2;
const row = (name: string, n: number, x0: number, dx: number, z: number, ry = 0, s = 1, tint?: string): Item[] => Array.from({length: n}, (_, i) => [name, x0 + i * dx, z, ry, s, tint]);
const WH2 = '#e8e2d8';
// ---- deterministic placement generators for dense building rows / prop lines (blocks) ----
type Gen = Block['gen'];
const jitter = (n: number, seed: number, jit: number) => { const r = rand(seed * 131 + 7); return Array.from({length: Math.max(n, 1)}, () => [(r() - 0.5) * jit, (r() - 0.5) * jit * 0.5, (r() - 0.5) * 0.09, 0.92 + r() * 0.16] as [number, number, number, number]); };
/** row along x: n buildings, spacing dx, facing ry (0 = toward camera) */
const rowG = (n: number, x0: number, dx: number, z: number, ry = 0, s = 1, seed = 1, jit = 0.4): Gen => { const o = jitter(n, seed, jit); return (i) => [x0 + i * dx + o[i][0], z + o[i][1], ry + o[i][2], s * o[i][3]]; };
/** column along z: side streets (ry ±π/2 to face the middle) */
const colG = (n: number, z0: number, dz: number, x: number, ry: number, s = 1, seed = 1, jit = 0.4): Gen => { const o = jitter(n, seed, jit); return (i) => [x + o[i][0] * 0.6, z0 + i * dz + o[i][1], ry + o[i][2], s * o[i][3]]; };
/** free list of placements */
const atG = (...spots: [number, number, number?, number?][]): Gen => (i) => spots[Math.min(i, spots.length - 1)];

export const ENVS: Record<string, EnvDef> = {
  // ---- storybook village at golden hour (ref: timber houses, cobble plaza, bunting, fairy trees) ----
  storybookVillage: {tod: 'rbxgold', sky: ['#5a6fc0', '#f8a878'], ground: '#6e6670', weather: 'leaves', sun: [0.22, '#ffd9a0'],
    street: {kind: 'setts', w: 4.6, walk: 1.6, markings: 'none', walkTint: '#8a8478'},
    ridges: ['#6a5a8a', '#8a7ab0'], clouds: [[-9, -30, 1.6], [10, -34, 2.0, 4]],
    items: [['tudorHouse', -8.4, -8.2, 0.28], ['tudorHouse', 8.6, -8.6, -0.32, 1, '#e8dcc8'], ['cottage', -0.5, -14, 0, 1.1, '#e8d5b0'], ['rowHouse', -13.5, -10, 0.4, 1, '#c97b5a'], ['bakery', 13, -11, -0.4, 1.05],
      ['marketStall', -4.2, -3.8, 0.3, 1.1, '#c2463d'], ['marketStall', 4.2, -4.0, -0.3, 1.1, '#e9b73f'], ['bench', -3.4, -1.8, 0.3], ['bench', 3.6, -2, -0.3], ['fairyTree', -7.2, -5.5, 0, 1.15], ['fairyTree', 7.4, -6.2, 1, 1.25],
      ['streetLamp', -2.8, -2.2, 0, 1], ['streetLamp', 2.9, -2.8, 3.14, 1], ['barrel', -6, -1.8], ['crate', -5.4, -1.2, 0.4], ['basket', 3.2, -2.8], ['flowerBed', -8.6, -3.2, 0.2], ['flowerBed', 8.8, -3, -0.2],
      ['bunting', 0, -2.6, 0, 1, undefined, 3.0], ['lanternString', 0, -1.6, 0, 1, undefined, 3.4], ['well', 0, -6.6], ['signpost', 6.2, -1.6, -0.4], ['planter', -1.8, -4.6], ['planter', 1.9, -5, 0.4], ['hedge', -11.5, -4.4], ['hedge', 11.8, -4.6]],
    scatter: [{names: ['fairyTree', 'autumnTree', 'maple'], n: 30, r: [11, 26], seed: 9, s: [0.9, 1.5]}, {names: ['hedgeBall', 'bush', 'floweringBush'], n: 18, r: [7, 11], seed: 19}],
    glow: [[-2.8, 3.1, -2.2, '#ffd08a', 10], [2.9, 3.1, -2.8, '#ffd08a', 10], [-5.1, 2.6, -3.8, '#ffb45a', 9], [5.3, 2.6, -4, '#ffb45a', 9], [0, 2.2, -6.6, '#ffcf8a', 7]]},
  // ---- dutch canal lane (ref: stepped-gable houses, awning windows, bicycles, blossom) ----
  dutchLane: {tod: 'rbxday', sky: ['#6a9ad8', '#ffd7d0'], ground: '#9a9184', weather: 'petals', sun: [0.55, '#fff4e0'],
    canal: {z: -6.4, w: 3.4, tint: '#4a7a94'},
    items: [['canalHouse', -8.6, -10.6, 0.16, 1.15], ['canalHouse', -6.0, -11, 0.1, 1.1, '#c97b5a'], ['canalHouse', -3.4, -11.2, 0.06, 1.15, '#8a7a5a'], ['canalHouse', 3.6, -11.2, -0.06, 1.1, '#3f6a8a'], ['canalHouse', 6.2, -11, -0.1, 1.15, '#e0d0b0'], ['canalHouse', 8.8, -10.6, -0.16, 1.05, '#c2506a'],
      ['sailBoat', -4.4, -6.4, 0.1, 0.8], ['rowBoat', 2.4, -6.3, -0.15, 0.8], ['bicycle', -2.6, -3.6, 0.4], ['bicycle', 2.8, -3.4, -0.5], ['bicycleRack', 0, -3.5],
      ['blossomTree', -5.6, -3.2, 0, 1.3], ['blossomTree', 5.8, -3.4, 0, 1.4], ['lilac', 1.4, -2.6], ['streetLamp', -1.6, -3.0, 0, 0.95], ['streetLamp', 1.7, -3.0, 3.14, 0.95],
      ['bench', -3.8, -2.2, 0.3], ['hangingBasket', -1.6, -3.0, 0, 1, undefined, 2.4], ['hangingBasket', 1.7, -3.0, 0, 1, undefined, 2.4], ['planter', -7.4, -3.2], ['planter', 7.6, -3.2], ['postBox', 4.4, -2.6], ['bunting', 0, -2.2, 0, 1, undefined, 2.9]],
    scatter: [{names: ['blossomTree', 'lilac', 'blossomTree'], n: 22, r: [11, 24], seed: 41, s: [0.9, 1.4]}, {names: ['flowers', 'flowerBed', 'hedgeBall'], n: 14, r: [6, 10], seed: 43}],
    clouds: [[-8, -28, 1.7], [9, -32, 2.1, 5]], ridges: ['#8aa0c8', '#b0c0dc']},
  // ---- market lane with cafe row (ref: gabled shops, awnings, clock, tables) ----
  marketLane: {tod: 'rbxday', sky: ['#6a9ad8', '#e8d0e0'], ground: '#8a8a8a', weather: 'petals', sun: [0.6, '#fff4e0'],
    street: {kind: 'pavers', w: 4.4, walk: 1.7, markings: 'none', walkTint: '#c9c0b0'},
    items: [['rowHouse', -8.8, -8.4, 0.2, 1.05, '#c97b5a'], ['rowHouse', -6.2, -8.6, 0.12, 1.05, '#d9a66a'], ['rowHouse', 9, -8.4, -0.2, 1.05, '#8a9ab8'], ['rowHouse', 6.4, -8.6, -0.12, 1.05, '#c2463d'],
      ['cafe', 0, -10.6, 0, 1.15], ['bookshop', -11.5, -9.4, 0.3, 1], ['bakery', 11.8, -9.6, -0.3, 1],
      ['clockPost', -2.9, -3.2, 0, 1.05], ['bench', 3.4, -2.4, -0.3], ['cafeTable', 2.0, -3.8], ['cafeUmbrella', 2.0, -3.8, 0, 1], ['bicycle', -3.8, -1.8, 0.5], ['planter', -5, -3.6], ['planter', 5, -3.6],
      ['bollard', -1.7, -0.8], ['bollard', 1.7, -0.8], ['postBox', -6.2, -3.4, 0.3], ['sacks', 6.8, -3.6], ['bunting', 0, -2.4, 0, 1, undefined, 3.0], ['hangingBasket', -1.7, -0.8, 0, 1, undefined, 1.6], ['hangingBasket', 1.7, -0.8, 0, 1, undefined, 1.6]],
    scatter: [{names: ['blossomTree', 'lilac', 'blossomTree'], n: 22, r: [11, 25], seed: 41, s: [0.9, 1.4]}, {names: ['flowers', 'flowerBed'], n: 12, r: [6, 10], seed: 43}],
    clouds: [[-10, -30, 1.8], [11, -34, 2.2, 6]], ridges: ['#8aa0c8', '#b0c0dc']},
  // ---- autumn street (ref: gabled houses, lit shop, leaves) ----
  autumnStreet: {tod: 'rbxgold', sky: ['#7a8fd0', '#f8bd88'], ground: '#8f7a5c', weather: 'leaves', sun: [0.3, '#ffd9a0'],
    street: {kind: 'asphalt', w: 4.4, walk: 1.8, markings: 'dash', crosswalk: true, tint: '#4a4a52', walkTint: '#b0a898'},
    items: [['townhouse', -7.6, -7.2, 0.24, 1.1], ['cottage', 6.8, -7.4, -0.24, 1.1, '#e8d5b0'], ['shop', -0.8, -11.4, 0, 1.15, '#b65c3e'], ['school', 10.4, -14, -0.15, 1.1], ['church', -12.4, -14, 0.3, 1.1, '#d9d2c4'],
      ['streetLamp', -2.8, -2.6, 0, 1.05], ['streetLamp', 3.0, -3.2, 3.14, 1.05], ['parkBench', -3.8, -2.2, 0.3], ['mailbox', 3.6, -2.8, -0.3], ['hydrant', 2.4, -4.2],
      ['car', -7.4, -1.6, 1.57, 1, '#3a6fb8'], ['pickup', 8.2, -1.4, 1.57, 1, '#7a4a2a'], ['fence', 4.8, -4.6], ['ironFence', -4.8, -4.4], ['pumpkin', -2.2, -3.4], ['jackOLantern', -1.7, -3.5],
      ['hedge', -10.8, -4.2], ['hedge', 11, -4.4], ['trashCan', 5.4, -3.2], ['bicycle', -4.6, -1.6, 0.2], ['autumnTree', -10.2, -6.4, 0, 1.35], ['autumnTree', 10.4, -6.6, 0, 1.3]],
    scatter: [{names: ['autumnTree', 'maple', 'fairyTree'], n: 30, r: [11, 26], seed: 9, s: [0.9, 1.5]}, {names: ['hedgeBall', 'bush', 'floweringBush'], n: 16, r: [7, 11], seed: 19}],
    ridges: ['#6a5a8a', '#8a7ab0'], clouds: [[-8, -30, 1.6], [9, -33, 1.9, 3]],
    glow: [[-2.8, 3.0, -2.6, '#ffd08a', 10], [3.0, 3.0, -3.2, '#ffd08a', 10], [-0.8, 2.6, -10.4, '#ffc07a', 12]]},
  // ---- winter village (kept + upgraded) ----
  snowVillage: {tod: 'rbxnight', sky: ['#1b2350', '#8d8fc4'], ground: '#dfe8f6', weather: 'snow',
    street: {kind: 'cobble', w: 4.2, walk: 1.4, markings: 'none', walkTint: '#c4cede'},
    items: [['logCabin', -5.6, -7.2, 0.35], ['logCabin', 5.2, -7.6, -0.3], ['cottage', 0, -13.4, 0, 1.1, '#8a9ab8'], ['igloo', -9.4, -3.6, 0.7], ['streetLamp', -2.7, -2.8, 0, 1], ['streetLamp', 2.9, -3.6, 3.14, 1],
      ['snowman', 4.6, -2.4, -0.4], ['sled', -4.6, -1.6, 0.6], ['snowDrift', -6.4, -2.2], ['snowDrift', 6.8, -3.2], ['well', 7.8, -6.4], ['pine', -8.2, -5.6, 0, 1.3], ['pine', 8.4, -6, 0, 1.25], ['stringLights', 0, -2.6, 0, 1, undefined, 2.8], ['bench', -3.6, -1.8, 0.3]],
    scatter: [{names: ['snowPine', 'snowPine', 'pine'], n: 42, r: [11, 30], seed: 3, s: [0.9, 1.7]}],
    ridges: ['#8a92c0', '#a8b0d8'], clouds: [[-8, -30, 1.6], [10, -34, 2.0, 4]],
    glow: [[-2.7, 3.1, -2.8, '#ffb45a', 10], [2.9, 3.1, -3.6, '#ffb45a', 10]]},
  // ---- night market (kept + lantern strings) ----
  nightMarket: {tod: 'rbxdusk', sky: ['#0d0b26', '#5a2c5e'], ground: '#4a3f4c', weather: 'fireflies',
    street: {kind: 'cobble', w: 4.6, walk: 1.5, markings: 'none', walkTint: '#5d5060'},
    items: [['marketStall', -4.6, -4.2, 0.45, 1.1, '#c2463d'], ['marketStall', -1.4, -6.2, 0, 1.1, '#3a6fb8'], ['marketStall', 2.0, -6.2, 0, 1.1, '#e9b73f'], ['marketStall', 5.0, -4.2, -0.45, 1.1, '#3f9a8c'], ['foodCart', 4.6, -1.6, -0.5],
      ['torii', 0, -10.6, 0, 1.4], ['barrel', -6, -2.2], ['crate', -5.4, -1.8, 0.4], ['basket', 3.2, -3.2],
      ['townhouse', -8.6, -10.6, 0.3], ['townhouse', 8.8, -10.6, -0.3, 1, '#6a7ab0'], ['townhouse', -3.6, -14.6], ['townhouse', 4.2, -14.6, 0, 1.2, '#8a5a8a'],
      ['lanternString', -2.2, -2.4, 0.1, 1, undefined, 2.7], ['lanternString', 2.2, -2.4, -0.1, 1, undefined, 2.7], ['streetLamp', 0, -2.0, 0, 1.05], ['bunting', 0, -3.2, 0, 1, undefined, 3.1]],
    scatter: [{names: ['paperLantern'], n: 0, r: [1, 2], seed: 1}], ridges: ['#3a2a5a', '#5a4478'],
    glow: [[-3, 2.6, -3.6, '#ff8a4a', 14], [3, 2.6, -3.6, '#ffb45a', 14], [0, 2.8, -2.0, '#ffd08a', 9]]},
  // ---- rainy city night (ref video1: stacked lit buildings, signs) ----
  city: {tod: 'rbxnight', sky: ['#10132e', '#6a4a7a'], ground: '#44464f', weather: 'rain', hills: false,
    street: {kind: 'asphalt', w: 5.0, walk: 1.9, markings: 'dash', tint: '#3c3f46', walkTint: '#55565e', wet: true},
    skyline: {n: 9, dist: 30, seed: 11, h: 1.6, color: '#3b2f4a', lit: 0.55, spread: 70},
    items: [['skyscraper', -10.5, -13, 0.1, 1.15, '#2e3450'], ['skyscraper', 10.8, -13, -0.1, 1.2, '#3b2f4a'], ['skyscraper', -14, -20, 0, 1.4, '#33294a'], ['skyscraper', 14.5, -20, 0, 1.5, '#2a2f48'], ['apartment', -7.8, -9.8, 0.2, 1.05], ['apartment', 8, -9.8, -0.2, 1.05, '#b08060'],
      ['shop', -4.6, -8.4, 0.1, 1.05, '#3f6a4a'], ['bookshop', 4.8, -8.4, -0.1, 1.05],
      ['streetLamp', -2.7, -3.6, 0, 1.1], ['streetLamp', 5.6, -3.0, 3.14, 1.1], ['phoneBooth', 3.2, -3.6, -0.3], ['busStop', -4.8, -3.2, 0.4], ['trashCan', 2.6, -4.6], ['car', 6.4, -7.0, 0.2, 1, '#e9b73f'], ['trafficCone', 5.2, -1.8], ['bicycle', -6.4, -2.0, 0.4], ['postBox', -6.6, -3.4], ['hangingSign', 4.8, -6.9, -0.1, 1, undefined, 2.2], ['hangingSign', -4.6, -6.9, 0.1, 1, undefined, 2.2]],
    ridges: false, clouds: [[-9, -26, 2.0], [10, -30, 2.4, 7]],
    glow: [[-2.7, 3.0, -3.6, '#ffd08a', 12], [5.6, 3.0, -3.0, '#8ab8ff', 10], [-4.6, 2.4, -7.4, '#ffb45a', 9], [4.8, 2.4, -7.4, '#ff8a5a', 9]]},
  // ---- forest camp with shafts (ref video5) ----
  forestCamp: {tod: 'rbxnight', sky: ['#0c1430', '#40507a'], ground: '#33493a', weather: 'fireflies',
    items: [['campfire', 0, -2.6], ['tent', -3.8, -4.2, 0.6], ['tent', 3.8, -4.6, -0.6, 1, '#3a6fb8'], ['log', -1.6, -1.6, 0.9], ['log', 1.8, -1.8, -0.9], ['stump', 3, -1.1], ['mushrooms', -3, -1.4], ['rock', 4.8, -2.6], ['lantern', -2.6, -3.2, 0, 1, undefined, 0.5], ['fir', -6.5, -7.5, 0, 1.5], ['pine', 6.8, -8, 0, 1.4], ['mountain', 6, -48, 0, 2]],
    scatter: [{names: ['pine', 'fir', 'pine', 'oak', 'deadTree'], n: 70, r: [8, 28], seed: 5, s: [1.0, 2.0]}, {names: ['grass', 'bush', 'rock'], n: 40, r: [4.5, 12], seed: 11}],
    ridges: ['#1a2a40', '#2a3a54'],
    shafts: [{from: [3.4, 5.5, -7], to: [1.6, 0.5, -4.2], color: '#9fb8ff', n: 2, opacity: 0.16}, {from: [-4.2, 5, -8], to: [-2.4, 0.5, -4.6], color: '#9fb8ff', n: 2, opacity: 0.13}],
    glow: [[0, 0.9, -2.6, '#ff8a2a', 18]]},
  // ---- academy hall (ref video5: stone, banners, rose window, shafts) ----
  academyHall: {tod: 'rbxdayin', sky: ['#2a3558', '#2a3558'], ground: '#c9b8a0', indoor: {wall: '#b0a898', floor: '#8a6a4a'}, hills: false,
    items: [['column', -3.5, -3.6], ['column', 3.5, -3.6], ['column', -6.5, -3.4], ['column', 6.5, -3.4], ['roseWindow', 0, -3.95, 0, 1.4, undefined, 2.4], ['banner', -2.4, -3.9, 0, 1.1, undefined, 0], ['banner', 2.4, -3.9, 0, 1.1, '#3a5aa8'],
      ['bookshelf', -5.6, -3.6, 0.2], ['bookshelf', 5.6, -3.6, -0.2], ['table', 0, -1.6, 0, 1.3], ['candle', -0.5, -1.6, 0, 1.2, undefined, 0.76], ['candle', 0.5, -1.6, 0, 1.2, undefined, 0.76], ['magicOrb', 0, -1.6, 0, 1.5, undefined, 0.76], ['rug', 0, -0.2, 0, 1.5], ['staff', -2.2, -3.4, 0.3, 1, undefined, 0], ['openBook', 1.6, -1.6, 0.4, 1, undefined, 0.76], ['chandelier', 0, -0.6, 0, 1.1, undefined, 0]],
    shafts: [{from: [-2.6, 4.2, -3.2], to: [-0.8, 0.4, -1.2], color: '#cfe0ff', n: 2, opacity: 0.2}, {from: [2.8, 4.4, -3.2], to: [1.2, 0.4, -1.4], color: '#cfe0ff', n: 2, opacity: 0.18}],
    glow: [[0, 2.6, -3.6, '#8ab8ff', 14], [-0.5, 1.0, -1.6, '#ffcf8a', 6], [0.5, 1.0, -1.6, '#ffcf8a', 6], [0, 2.2, -0.6, '#ffcf8a', 8]]},
  // ---- wedding chapel interior (ref video2) ----
  chapel: {tod: 'indoor', sky: ['#2a3558', '#2a3558'], ground: '#c9b8a0', indoor: {wall: '#dcd6c8', floor: '#c9b8a0'}, hills: false,
    items: [['roseWindow', 0, -4.35, 0, 1.7, undefined, 2.9], ['column', -2.6, -3.8], ['column', 2.6, -3.8], ['column', -2.6, -1.4], ['column', 2.6, -1.4],
      ['diningTable', 0, -3.2, 0, 1.1, WH2], ['bouquet', 0, -3.2, 0, 1.2, undefined, 0.79], ['candle', -0.8, -3.2, 0, 1, undefined, 0.79], ['candle', 0.8, -3.2, 0, 1, undefined, 0.79], ['rug', 0, -1.6, 0, 1.2, '#e8e2d8'],
      ['wallArt', -1.6, -4.15, 0, 1, undefined, 1.9], ['pendantLamp', 0, -0.8, 0, 1.2, undefined, 0], ['flowerBed', -4.2, -3.6, 0.2], ['flowerBed', 4.2, -3.6, -0.2]],
    shafts: [{from: [-2.4, 4.4, -3.4], to: [-0.6, 0.4, -1.6], color: '#ffe2c0', n: 2, opacity: 0.16}, {from: [2.6, 4.4, -3.4], to: [0.9, 0.4, -1.8], color: '#ffe2c0', n: 2, opacity: 0.14}],
    glow: [[0, 3.0, -4.15, '#ffd98a', 8], [0, 1.2, -3.2, '#ffcf8a', 6]]},
  // ---- cozy cafe interior (ref video4) ----
  cafeInterior: {tod: 'rbxkitchen', sky: ['#1a1420', '#1a1420'], ground: '#7a5235', indoor: {wall: '#6a4a34', floor: '#7a5235'}, hills: false,
    items: [['kitchenCounter', 2.2, -3.5, 0, 1.05], ['kitchen', 3.4, -3.45, 0, 0.9], ['diningTable', -1.8, -2.4, 0, 1.1, '#5a3a24'], ['cafeTable', 0.8, -2.0], ['cafeTable', -3.6, -2.8, 0, 1],
      ['chair', 0.8, -1.3, 3.14], ['stool', -1.2, -1.5], ['stool', -2.4, -1.5], ['window', 0.4, -3.92, 0, 1.3], ['curtains', 0.4, -3.8, 0, 1, undefined, 0.2], ['radiator', -4.9, -3.7],
      ['paperLantern', -2.2, -2.4, 0, 0.9, undefined, 2.2], ['paperLantern', 1.4, -2.0, 0, 0.9, '#e9a13a', 2.2], ['pendantLamp', -1.8, -2.4, 0, 1, undefined, 0], ['wallArt', -2.8, -3.85, 0, 1, undefined, 1.6], ['wallShelf', 4.9, -3.6, -1.2],
      ['plate', -1.8, -2.4, 0, 1.1, undefined, 0.79], ['drinkCup', 0.8, -2.0, 0, 1, undefined, 0.74], ['bookStack', 4.9, -3.6, -1.2, 1, undefined, 0.34], ['planter', -5.6, -3.0]],
    glow: [[-1.8, 1.9, -2.4, '#ffcf8a', 8], [1.4, 2.0, -2.0, '#ffb45a', 7], [0.4, 1.8, -3.8, '#ffcf9a', 9]]},
  // ---- white gallery hall (ref video4) ----
  galleryHall: {tod: 'rbxdayin', sky: ['#dfe4ec', '#dfe4ec'], ground: '#e8e4dc', indoor: {wall: '#f1efe8', floor: '#e8e4dc'}, hills: false,
    items: [['wallArt', -2.6, -3.85, 0, 1.3], ['wallArt', 0.2, -3.85, 0, 1.2], ['wallArt', 2.8, -3.85, 0, 1.3], ['bench', -1.4, -2.2, 0, 1], ['planter', -4.6, -3.2], ['planter', 4.6, -3.2], ['pendantLamp', -1.4, -1.8, 0, 1, undefined, 0], ['window', 4.2, -3.9, 0, 1.3], ['urnProp' in LIB ? 'urnProp' : 'planter', 3.4, -2.6, 0, 1]],
    glow: [[0.2, 2.4, -3.6, '#fff2da', 8]]},
  // ---- harbour / farm / cherry / ruins / desert / graveyard / schoolyard (upgraded backdrops) ----
  harbour: {tod: 'rbxday', water: -4.6, sky: ['#5a7fc0', '#f7c59a'], ground: '#a99a86',
    items: [['dock', -3, -4.6], ['dock', 0.7, -4.6], ['dock', 4.4, -4.6], ['rowBoat', -4, -7, 0.2], ['sailBoat', 3, -11, -0.2, 1.2], ['sailBoat', -9, -18, 0.4], ['lighthouse', 13, -22, 0, 1.6], ['anchor', 4.6, -1.8, 0.3], ['barrel', -4.8, -2], ['barrel', -5.4, -1.4], ['crate', -4.2, -2.6, 0.5], ['fishNet', -6.5, -3, 0.7], ['buoy', 1.5, -8], ['buoy', -2, -10], ['shop', -9, -4, 1.0], ['cottage', 9, -3, -0.9, 1, '#d5e0e8'], ['streetLamp', -2.4, -2.2, 0, 1]],
    scatter: [{names: ['seagull' in LIB ? 'seagull' : 'buoy'], n: 0, r: [1, 2], seed: 1}], clouds: [[-10, -30, 2.2], [12, -36, 2.6, 8], [0, -44, 2.0, 9]], ridges: false, sun: [0.5, '#fff0d0']},
  farm: {tod: 'rbxday', sky: ['#6aa0dc', '#f6d9a0'], ground: '#7f9a48',
    items: [['barn', -6.4, -8.4, 0.4], ['cottage', 7.4, -8.4, -0.4], ['windmill', 1.5, -18, 0, 1.6], ['tractor', 5.2, -2.8, -0.5], ['scarecrow', -4.4, -2.8, 0.3], ['hayBale', -3, -4.8], ['hayBale', -2, -5.1, 0.3], ['hayBale', 3, -5.4, 1.2], ...row('fence', 5, -10.4, 2.6, -5.8), ...row('fence', 3, 5.6, 2.6, -5.8), ['sacks', 6.4, -3.8], ['oak', -10, -6, 0, 1.4], ['crate', 3.6, -3.2, 0.2]],
    scatter: [{names: ['oak', 'bush', 'oak'], n: 28, r: [14, 32], seed: 31}, {names: ['flowers', 'grass'], n: 30, r: [4.5, 11], seed: 33}],
    clouds: [[-12, -34, 2.4], [9, -38, 2.6, 10], [0, -44, 2.2, 11]], ridges: ['#7a9a58', '#9ab878'], sun: [0.55, '#fff2d8']},
  cherryGarden: {tod: 'rbxday', sky: ['#8fb6e8', '#ffd7d0'], ground: '#8aa862', weather: 'petals',
    items: [['torii', 0, -7, 0, 1.2], ['pond', 4.6, -4], ['bench', -3.8, -3, 0.3], ['paperLantern', -2.2, -6, 0, 1, undefined, 2.5], ['blossomTree', -5.5, -5, 0, 1.4], ['blossomTree', 6.5, -8, 1, 1.6], ['fountain', -7, -9], ['stoneWall', -3.8, -10], ['stoneWall', 3.8, -10], ['lanternPost', 3.4, -2.8, 3.14]],
    scatter: [{names: ['blossomTree', 'blossomTree', 'bush'], n: 28, r: [12, 28], seed: 41}, {names: ['flowers'], n: 26, r: [4.5, 10], seed: 43}],
    clouds: [[-9, -32, 2.0], [10, -36, 2.2, 12]], ridges: ['#8aa86a', '#a8c088'], sun: [0.55, '#fff0e0']},
  castleRuins: {tod: 'rbxdusk', sky: ['#1a1640', '#c06a5a'], ground: '#5a6048',
    items: [['tower', -7, -10, 0, 1.3], ['tower', 7, -11, 0, 1.0], ['ruinWall', -3.6, -8, 0, 1.6], ['ruinWall', 3.4, -8.5, 0.2, 1.4], ['gate', 0, -8.4, 0, 1.3], ['torch', -2.2, -6.6], ['torch', 2.2, -6.6], ['boulder', -6, -3, 1], ['treasureChest', 3.6, -3, -0.5], ['rock', 5, -2], ['ruinWall', -8.5, -4, 1.2], ['mountain', -16, -44, 0, 1.8]],
    scatter: [{names: ['rock', 'grass', 'bush'], n: 40, r: [6, 20], seed: 51}], ridges: ['#3a2a52', '#5a4470'],
    glow: [[-2.2, 1.9, -6.4, '#ff8a2a', 12], [2.2, 1.9, -6.4, '#ff8a2a', 12]]},
  graveyard: {tod: 'rbxnight', sky: ['#07101f', '#3c4a68'], ground: '#3a4440', weather: 'fireflies',
    items: [['gate', 0, -9], ['stoneWall', -3.6, -9], ['stoneWall', 3.6, -9], ['stoneWall', -6, -9], ['stoneWall', 6, -9], ...[-4.5, -3, 3, 4.5].flatMap((x, i): Item[] => [['gravestone', x, -3.5 - (i % 2), 0.1 * (i - 2)], [i % 2 ? 'crossMarker' : 'gravestone', x * 1.15, -6, -0.08 * i]]), ['deadTree', -7, -4, 0, 1.6], ['deadTree', 7.5, -6, 2, 1.8], ['church', 5, -18, -0.3, 1.2, '#8b8f9c'], ['lanternPost', -2, -5]],
    scatter: [{names: ['deadTree'], n: 22, r: [13, 28], seed: 17, s: [1.1, 1.8]}], ridges: ['#1a2438', '#2a3850'],
    glow: [[-1.6, 1.9, -5, '#9fd0ff', 10], [-2, 2.1, -5, '#cfe0ff', 6]]},
  desertTown: {tod: 'rbxgold', sky: ['#4a86c8', '#f4d6a0'], ground: '#d9b373', weather: 'dust',
    items: [['adobeHouse', -6, -6, 0.4], ['adobeHouse', 5.8, -7, -0.4, 1.1, '#e0b88a'], ['adobeHouse', 0, -13, 0, 1.3, '#c98e62'], ['well', 3.6, -3], ['marketStall', -3.6, -3.6, 0.3, 1, '#7b5ac4'], ['barrel', 5.6, -2], ['sacks', -5.6, -2], ['cactus', -8, -2, 0, 1.2], ['cactus', 8.5, -4, 1.5, 1.5], ['tower', 11, -18]],
    scatter: [{names: ['cactus', 'rock', 'rock', 'boulder'], n: 34, r: [11, 30], seed: 21}], ridges: ['#b08a58', '#d0aa78'], sun: [0.28, '#ffd9a0']},
  schoolyard: {tod: 'rbxday', sky: ['#6f9ee0', '#cfe4f8'], ground: '#9a9488',
    street: {kind: 'pavers', w: 3.6, walk: 1.2, markings: 'none', walkTint: '#b9b2a2'},
    items: [['school', 0, -13, 0, 1.3], ['schoolBus', -7.4, -5, 0.3], ['bench', 4.2, -3, -0.3], ['ball', 2.2, -1.6], ['bicycle', 5.6, -4, -0.2], ['bicycleRack', 6.6, -3.6],
      ...row('ironFence', 4, -13, 2.6, -7), ...row('ironFence', 3, 6.4, 2.6, -7), ['oak', -9, -9, 0, 1.4], ['oak', 9.5, -8, 1, 1.5], ['trashCan', -3.6, -5], ['hedge', -11, -6.4], ['hedge', 11.4, -6.6], ['flagPole' in LIB ? 'flagPole' : 'column', 0, -9.6]],
    scatter: [{names: ['oak', 'bush'], n: 24, r: [16, 32], seed: 61}], clouds: [[-10, -32, 2.0], [11, -36, 2.4, 13]], ridges: ['#8aa0c0', '#aac0d8'], sun: [0.6, '#fff4e0']},
  // ---- station platform (ref video4: platform, train, clock) ----
  stationPlatform: {tod: 'rbxgold', sky: ['#5a6fc0', '#f8a878'], ground: '#8a8478', sun: [0.24, '#ffd9a0'],
    items: [['platform', 0, -3.0, 0, 1], ['trainCarriage', -2.6, -8.6, Math.PI, 1, '#7a2a30'], ['trainCarriage', 2.4, -8.6, Math.PI, 1, '#7a2a30'], ['trainLoco', 5.6, -8.6, Math.PI, 1, '#2a2a34'],
      ['clockPost', -2.6, -2.6, 0, 1.1], ['clockPost', 3.2, -2.8, 3.14, 1.1], ['bench', -0.6, -2.0, 0.2], ['trashCan', 2.0, -2.6], ['streetLamp', 1.2, -2.6, 0, 1.1],
      ['hangingSign', 0.8, -2.8, 0, 1, undefined, 2.4], ['planter', -4.4, -2.8], ['suitcase', -1.6, -2.2, 0.3], ['suitcase', 1.8, -2.4, -0.2]],
    scatter: [{names: ['pine', 'oak'], n: 16, r: [12, 26], seed: 71, s: [1.0, 1.5]}],
    ridges: ['#6a5a8a', '#8a7ab0'], clouds: [[-8, -30, 1.8], [9, -33, 2.0, 14]],
    glow: [[-2.6, 3.3, -2.6, '#ffd08a', 10], [3.2, 3.3, -2.8, '#ffd08a', 10]]},
  // ---- interiors (ref video3: warm practicals, curtains, posters) ----
  bedroom: {tod: 'rbxdayin', sky: ['#20263c', '#20263c'], ground: '#9a6b45', indoor: {wall: '#8f9fc4', floor: '#9a6b45'},
    items: [['bed', -3, -2.4, 0.15], ['nightstand', -1.9, -3.4], ['desk', 3.2, -3.2], ['chair', 3, -2.4, 3.3], ['wardrobe', -1, -3.6], ['window', 1.3, -3.92, 0, 1.2, '#ffd9a0'], ['curtains', 1.3, -3.8, 0, 1, undefined, 0.15], ['bookshelf', 5.2, -2.4, -0.9], ['rug', 0, -0.8],
      ['floorLamp', -4.8, -3.2], ['ball', 4.4, -0.6], ['wallShelf', 0.5, -3.85, 0, 1, undefined, 1.9], ['mirror', -5.6, -3.8, 0.3], ['candle', -1.9, -3.4, 0, 0.9, undefined, 0.55], ['bookStack', 3.2, -3.2, 0.2, 1, undefined, 0.75], ['backpack', 4.2, -1.8, -0.4], ['pendantLamp', 0, -0.6, 0, 1, undefined, 0], ['radiator', -3.2, -3.8]],
    glow: [[-4.6, 1.6, -3, '#ffcf8a', 7], [0, 2.6, -0.6, '#ffe2b8', 6]]},
  livingRoom: {tod: 'rbxgold', sky: ['#2a1e22', '#2a1e22'], ground: '#7a5235', indoor: {wall: '#c9a68a', floor: '#7a5235'},
    items: [['fireplace', 0, -3.6], ['sofa', -3.3, -2.2, 0.5], ['coffeeTable', -3.2, -0.9, 0.5], ['armchair', 3.6, -1.6, -1.3, 1, '#3a5a8a'], ['grandfatherClock', -5.2, -3.4, 0.4], ['bookshelf', 2.2, -3.7], ['window', -2, -3.92], ['curtains', -2, -3.8, 0, 1, undefined, 0.15], ['rugRect', -1.5, -1],
      ['candle', -3.2, -0.9, 0, 1.4, undefined, 0.45], ['photoFrame', -3.4, -0.9, 0.3, 1, undefined, 0.45], ['door', 5.6, -2.2, -1.2], ['wallShelf', 4.6, -3.85, 0, 1, undefined, 1.9], ['coatRack', 5.2, -3.4], ['mirror', -4.6, -3.85, 0.2], ['wallArt', 0, -3.8, 0, 1.2, undefined, 2.0], ['pendantLamp', 0, -0.4, 0, 1.1, undefined, 0]],
    glow: [[0, 0.8, -3, '#ff8a3a', 14], [0, 2.4, -0.4, '#ffcf9a', 8]]},
  classroom: {tod: 'rbxdayin', sky: ['#2a3040', '#2a3040'], ground: '#a98a64', indoor: {wall: '#d9d2b8', floor: '#a98a64'},
    items: [['whiteboard', 0, -3.85], ['lockers', -4.6, -3.6], ['window', 3.4, -3.92], ['window', 5, -3.92], ['curtains', 3.4, -3.8, 0, 1, undefined, 0.15],
      ...[-3.4, 3.4].flatMap((x): Item[] => [['desk', x, -1.8], ['chair', x, -1.1, 3.14], ['desk', x * 1.2, -0.2], ['chair', x * 1.2, 0.5, 3.14]]),
      ['bookshelf', -6.4, -3.4, 0.3], ['planter', 6.2, -3.2], ['pendantLamp', 0, -0.4, 0, 1, undefined, 0], ['wallArt', -2.6, -3.8, 0, 1, undefined, 2.1]],
    glow: [[0, 2.5, -0.4, '#fff0d8', 7]]},
  // ================= dense town places (25-30 buildings each, prop-filled) =================
  // ---- storybook market square: ~30 timber/brick buildings ringing a cobble plaza ----
  townSquare: {tod: 'rbxgold', sky: ['#5a6fc0', '#f8a878'], ground: '#8a8274', weather: 'leaves', sun: [0.22, '#ffd9a0'],
    street: {kind: 'setts', w: 5.4, walk: 1.6, markings: 'none', walkTint: '#8a8478'},
    ridges: ['#6a5a8a', '#8a7ab0'], clouds: [[-11, -36, 2.1], [11, -40, 2.5, 4], [0, -46, 1.9, 8]],
    blocks: [
      // front row flanking the hero shops
      {name: 'cottage', n: 2, tint: '#e8d5b0', gen: rowG(2, -7.2, 3.5, -10.6, 0.08, 1, 11)},
      {name: 'cottage', n: 2, gen: rowG(2, 7.2, 3.5, -10.6, -0.08, 1, 12)},
      // angled wings closing the square at the sides
      {name: 'tudorHouse', n: 3, gen: colG(3, -8.4, 3.1, -9.9, H * 0.62, 1, 13)},
      {name: 'tudorHouse', n: 3, tint: '#e8dcc8', gen: colG(3, -8.6, 3.1, 10.1, -H * 0.62, 1, 14)},
      // second and third rows
      {name: 'tudorHouse', n: 3, tint: '#e8d5b0', gen: rowG(3, -8.6, 3.5, -16.0, 0.04, 1.03, 15)},
      {name: 'rowHouse', n: 4, tint: '#c97b5a', gen: rowG(4, 1.6, 2.85, -16.2, -0.04, 1.02, 16)},
      {name: 'cottage', n: 4, tint: '#d9c8a8', gen: rowG(4, -11.6, 3.4, -21.4, 0, 1.04, 17)},
      {name: 'rowHouse', n: 3, gen: rowG(3, 2.4, 2.85, -21.6, 0, 1.02, 18)},
      {name: 'townhouse', n: 2, gen: rowG(2, 9.2, 3.2, -21.4, 0, 1, 19)},
      // far row (roofline)
      {name: 'cottage', n: 3, gen: rowG(3, -10.2, 3.5, -26.8, 0, 1.1, 20)},
      {name: 'townhouse', n: 2, tint: '#8a9ab8', gen: rowG(2, 0.4, 3.2, -27.0, 0, 1.08, 21)},
      {name: 'cottage', n: 2, tint: '#e8dcc8', gen: rowG(2, 7.2, 3.5, -26.8, 0, 1.1, 22)},
      // hero shops on the plaza edge
      {name: 'bakery', n: 1, gen: atG([2.9, -10.4, -0.05, 1.02])}, {name: 'bookshop', n: 1, gen: atG([-2.9, -10.5, 0.05, 1])},
      {name: 'marketStall', n: 4, tint: '#c2463d', gen: atG([-9.4, -6.6, 0.25, 1.1], [-4.9, -6.9, 0.1, 1.05], [4.9, -6.9, -0.1, 1.1], [9.4, -6.6, -0.25, 1.05])},
      {name: 'marketStall', n: 2, tint: '#e9b73f', gen: atG([-2.3, -13.6, 0, 1.05], [2.6, -13.6, 0.15, 1.05])},
      {name: 'streetLamp', n: 6, gen: atG([-3.4, -3.0], [3.4, -3.0], [-8.6, -4.2, 0.2], [8.6, -4.2, -0.2], [-12.2, -5.4, 0.35], [12.2, -5.4, -0.35])},
      {name: 'bench', n: 6, gen: atG([-2.5, -2.2, 0.4], [2.5, -2.2, -0.4], [-6.8, -2.6, 0.2], [6.8, -2.6, -0.2], [-0.5, -1.6, 3.14], [0.5, 1.9, 0])},
      {name: 'planter', n: 6, gen: atG([-5.0, -3.1], [5.0, -3.1], [-11.0, -3.4], [11.0, -3.4], [-1.9, 2.2], [1.9, 2.2])},
      {name: 'flowerBed', n: 4, gen: atG([-12.2, -5.0, 0.2], [12.2, -5.0, -0.2], [-4.1, 2.4], [4.1, 2.4])},
      {name: 'barrel', n: 4, gen: atG([-10.3, -5.8], [-8.9, -5.5, 0.5], [10.3, -5.8], [11.5, -5.4, 0.3])},
      {name: 'crate', n: 3, gen: atG([-7.6, -5.6, 0.4], [7.6, -5.6, -0.4], [0.9, -13.6, 0.2])},
      {name: 'basket', n: 3, gen: atG([6.3, -5.9], [-6.2, -6.0, 0.3], [3.4, -12.8])},
      {name: 'fairyTree', n: 4, gen: atG([-6.3, -8.0, 0, 1.2], [6.5, -8.2, 0, 1.25], [-8.2, -12.8, 0, 1.15], [8.4, -13.0, 0, 1.15])},
      {name: 'hedgeBall', n: 6, gen: atG([-4.6, -1.2], [4.6, -1.2], [-9.0, -1.4], [9.0, -1.4], [-13.0, -2.2], [13.0, -2.2])},
    ],
    items: [['fountain', 0, -9.4], ['well', -6.4, -13.4, 0.3], ['kiosk', 6.6, -13.2, -0.3], ['cafeTable', -4.6, -8.4, 0.3, 1.1], ['cafeTable', 4.6, -8.4, 0, 1], ['cafeUmbrella', 4.6, -8.4, 0, 1],
      ['bunting', 0, -4.4, 0, 1, undefined, 3.3], ['bunting', 0, -11.8, 0, 1, undefined, 3.4], ['stringLights', -6.0, -7.6, 0.2, 1, undefined, 3.6], ['stringLights', 6.0, -7.6, -0.2, 1, undefined, 3.6],
      ['signpost', 8.0, -2.4, -0.4], ['postBox', -8.2, -2.6, 0.3], ['mailbox', 10.6, -2.8, -0.3], ['lanternString', 0, -14.6, 0, 1, undefined, 3.2], ['paperLantern', -4.9, -6.9, 0, 0.9, undefined, 2.6], ['paperLantern', 4.9, -6.9, 0, 0.9, '#e9a13a', 2.6]],
    scatter: [{names: ['autumnTree', 'maple', 'fairyTree'], n: 26, r: [19, 30], seed: 91, s: [1.0, 1.6]}, {names: ['bush', 'floweringBush'], n: 20, r: [14, 19], seed: 92}],
    glow: [[-3.4, 3.2, -3.0, '#ffd08a', 10], [3.4, 3.2, -3.0, '#ffd08a', 10], [0, 2.2, -9.4, '#ffcf9a', 8], [-2.9, 2.6, -10.4, '#ffc07a', 9], [2.9, 2.6, -10.4, '#ffc07a', 9]]},
  // ---- Dutch canal district: ~30 gabled houses on two quays, bridges, boats ----
  canalDistrict: {tod: 'rbxday', sky: ['#6a9ad8', '#ffd7d0'], ground: '#9a9184', weather: 'petals', sun: [0.55, '#fff4e0'],
    canal: {z: -7.0, w: 3.6, tint: '#4a7a94'},
    ridges: ['#8aa0c8', '#b0c0dc'], clouds: [[-10, -34, 2.0], [10, -38, 2.3, 5]],
    blocks: [
      // far quay: continuous gable row facing the water
      {name: 'canalHouse', n: 4, gen: rowG(4, -10.4, 3.0, -11.8, 0.05, 1.02, 21)},
      {name: 'canalHouse', n: 4, tint: '#c97b5a', gen: rowG(4, 1.7, 3.0, -11.9, -0.05, 1.02, 22)},
      // angled wings on both sides
      {name: 'townhouse', n: 3, gen: colG(3, -8.2, 3.1, -12.9, H * 0.68, 1, 25)},
      {name: 'townhouse', n: 3, tint: '#8a9ab8', gen: colG(3, -8.4, 3.1, 13.1, -H * 0.68, 1, 26)},
      // second row behind the quay
      {name: 'rowHouse', n: 4, tint: '#d9a66a', gen: rowG(4, -9.4, 2.9, -17.7, 0, 1.02, 24)},
      {name: 'canalHouse', n: 2, tint: '#e0d0b0', gen: rowG(2, 2.0, 3.0, -17.8, 0, 1.02, 29)},
      // third row
      {name: 'canalHouse', n: 4, tint: '#3f6a8a', gen: rowG(4, -11.0, 3.0, -23.6, 0, 1.05, 23)},
      {name: 'rowHouse', n: 3, tint: '#c2506a', gen: rowG(3, 1.4, 2.9, -23.8, 0, 1.02, 30)},
      // far roofline + corner shops
      {name: 'cottage', n: 3, tint: '#e8d5b0', gen: rowG(3, -9.8, 3.4, -29.4, 0, 1.1, 27)},
      {name: 'rowHouse', n: 2, gen: rowG(2, 1.6, 2.95, -29.6, 0, 1.08, 28)},
      {name: 'cafe', n: 1, gen: atG([8.4, -29.2, 0, 1.05])}, {name: 'bakery', n: 1, gen: atG([12.0, -29.0, 0, 1])},
      {name: 'bicycle', n: 5, gen: atG([-6.2, -4.5, 0.3], [-5.0, -4.4, -0.2], [-2.4, -9.5, 3.0], [5.2, -4.6, -0.4], [6.4, -4.5, 0.2])},
      {name: 'streetLamp', n: 6, gen: atG([-8.8, -4.7], [8.8, -4.7], [-3.6, -9.4, 3.14], [3.6, -9.4, 3.14], [-11.4, -4.9], [11.4, -4.9])},
      {name: 'planter', n: 6, gen: atG([-7.4, -4.2], [7.4, -4.2], [-10.6, -4.3], [10.6, -4.3], [-2.2, -3.6], [2.2, -3.6])},
      {name: 'bench', n: 4, gen: atG([-9.9, -3.4, 0.15], [9.9, -3.4, -0.15], [-1.4, -3.0, 0], [1.4, 2.0, 0])},
      {name: 'hedgeBall', n: 5, gen: atG([-11.9, -3.2], [11.9, -3.2], [-13.6, -3.6], [13.6, -3.6], [0, 2.6])},
      {name: 'flowerBed', n: 3, gen: atG([-4.0, 2.2], [4.0, 2.2], [0, -3.2])},
    ],
    items: [['stoneBridge', 0, -7.0], ['stoneBridge', 9.8, -7.0, 0, 0.92], ['rowBoat', -3.2, -7.1, 0.12, 0.85, undefined, -0.1], ['sailBoat', 4.4, -7.6, -0.2, 0.85, undefined, -0.1], ['rowBoat', 7.0, -7.0, -0.3, 0.8, undefined, -0.1],
      ['bunting', 0, -7.0, 0, 1, undefined, 3.7], ['hangingBasket', -8.8, -4.7, 0, 1, undefined, 2.5], ['hangingBasket', 8.8, -4.7, 0, 1, undefined, 2.5], ['blossomTree', -5.8, -2.4, 0, 1.3], ['blossomTree', 5.9, -2.5, 0, 1.35], ['lilac', 0.9, -2.2],
      ['postBox', -12.4, -3.0, 0.3], ['signpost', 12.6, -3.0, -0.3], ['mailbox', -1.9, 2.0, 0.2], ['bunting', 0, -2.6, 0, 1, undefined, 3.0]],
    scatter: [{names: ['blossomTree', 'lilac', 'blossomTree'], n: 24, r: [17, 30], seed: 41, s: [0.9, 1.5]}, {names: ['flowers', 'hedgeBall'], n: 16, r: [13, 17], seed: 43}],
    glow: [[-8.8, 3.2, -4.7, '#ffd9a0', 8], [8.8, 3.2, -4.7, '#ffd9a0', 8]]},
  // ---- shopping high street: 6 hero shops + ~23 apartments/rows, market stalls, cafe tables ----
  highStreet: {tod: 'rbxday', sky: ['#6a9ad8', '#e8d0e0'], ground: '#8a8a8a', weather: 'petals', sun: [0.6, '#fff4e0'],
    street: {kind: 'cobble', w: 4.6, walk: 1.8, markings: 'none', crosswalk: true, walkTint: '#c9c0b0'},
    ridges: ['#8aa0c8', '#b0c0dc'], clouds: [[-11, -36, 2.0], [11, -40, 2.4, 6]],
    blocks: [
      // rows of apartments rising behind the shop street
      {name: 'apartment', n: 3, gen: rowG(3, -10.3, 4.1, -15.4, 0.04, 1, 31)},
      {name: 'apartment', n: 3, tint: '#b08060', gen: rowG(3, 1.6, 4.1, -15.5, -0.04, 1, 32)},
      {name: 'apartment', n: 4, tint: '#a8b0c0', gen: rowG(4, -12.3, 4.0, -21.8, 0, 1.05, 33)},
      {name: 'townhouse', n: 3, gen: rowG(3, -1.0, 3.3, -22.0, 0, 1.02, 34)},
      {name: 'rowHouse', n: 3, tint: '#c2506a', gen: rowG(3, 7.0, 3.0, -22.0, 0, 1.02, 39)},
      {name: 'apartment', n: 3, gen: rowG(3, -10.3, 4.1, -27.8, 0, 1.12, 40)},
      {name: 'rowHouse', n: 2, tint: '#3f6a8a', gen: rowG(2, 2.4, 3.0, -28.0, 0, 1.1, 41)},
      {name: 'canalHouse', n: 2, tint: '#c2506a', gen: rowG(2, 8.4, 3.1, -27.8, 0, 1.1, 42)},
      // angled wings
      {name: 'apartment', n: 3, gen: colG(3, -6.8, 3.4, -13.7, H * 0.68, 1, 37)},
      {name: 'apartment', n: 3, tint: '#b08060', gen: colG(3, -6.6, 3.4, 13.9, -H * 0.68, 1, 38)},
      {name: 'streetLamp', n: 6, gen: atG([-5.6, -3.2], [5.6, -3.2], [-11.2, -3.6, 0.2], [11.2, -3.6, -0.2], [-2.9, -7.0, 3.14], [2.9, -7.0, 3.14])},
      {name: 'cafeTable', n: 4, gen: atG([-2.4, -2.2], [-1.2, -2.3], [2.4, -2.2, 3.14], [3.6, -2.3, 3.14])},
      {name: 'cafeUmbrella', n: 2, gen: atG([-1.8, -2.2], [3.0, -2.2])},
      {name: 'bench', n: 5, gen: atG([-7.0, -2.4, 0.2], [7.0, -2.4, -0.2], [-11.6, -2.8], [11.6, -2.8], [0, 2.2, 3.14])},
      {name: 'planter', n: 8, gen: atG([-4.0, -2.4], [4.0, -2.4], [-8.4, -2.6], [8.4, -2.6], [-11.4, -3.0], [11.4, -3.0], [-1.4, 2.4], [1.4, 2.4])},
      {name: 'bicycle', n: 4, gen: atG([-9.6, -2.0, 0.3], [9.6, -2.0, -0.3], [6.2, -6.8, 3.2], [-6.2, -6.8, 3.0])},
      {name: 'marketStall', n: 2, tint: '#3f9a8c', gen: atG([-3.4, -5.6, 0.1, 1.05], [3.4, -5.6, -0.1, 1.05])},
      {name: 'blossomTree', n: 4, gen: atG([-10.0, -5.2, 0, 1.25], [10.0, -5.2, 0, 1.25], [-12.6, -8.4, 0, 1.2], [12.8, -8.4, 0, 1.2])},
      {name: 'hedgeBall', n: 4, gen: atG([-6.8, -1.6], [6.8, -1.6], [-1.9, 2.6], [1.9, 2.6])},
    ],
    items: [['cafe', -8.6, -9.0, 0.1, 1.02], ['bakery', -4.3, -9.2, 0.04, 1], ['bookshop', 0, -9.3, 0, 1.04], ['florist', 4.3, -9.2, -0.04, 1], ['shop', 8.6, -9.0, -0.1, 1, '#b65c3e'], ['cafe', 12.9, -8.9, -0.14, 1, '#3f6a8a'],
      ['kiosk', 14.2, -2.6, -0.3], ['postBox', -14.4, -2.8, 0.3], ['mailbox', 13.0, 1.6, -0.2], ['trashCan', 5.0, -3.4], ['trashCan', -0.4, -3.6], ['hydrant', 8.2, -1.4, -0.4], ['bunting', 0, -3.6, 0, 1, undefined, 3.6], ['bunting', 0, -6.8, 0, 1, undefined, 3.7], ['stringLights', -8.0, -4.8, 0.15, 1, undefined, 3.8], ['stringLights', 8.0, -4.8, -0.15, 1, undefined, 3.8], ['fountain', 0, 0.6], ['signpost', -11.0, 1.4, 0.3]],
    scatter: [{names: ['blossomTree', 'lilac', 'blossomTree'], n: 22, r: [19, 31], seed: 41, s: [0.9, 1.5]}, {names: ['flowers', 'floweringBush'], n: 16, r: [14, 19], seed: 43}],
    glow: [[-5.6, 3.4, -3.2, '#ffd9a0', 8], [5.6, 3.4, -3.2, '#ffd9a0', 8], [0, 2.6, -9.2, '#ffc07a', 9]]},
  // ---- festive night town: 5 lit shops + ~24 apartments + towers, string lights over wet street ----
  nightTown: {tod: 'rbxnight', sky: ['#10132e', '#5a3a6e'], ground: '#44464f', hills: false,
    street: {kind: 'asphalt', w: 5.0, walk: 1.9, markings: 'dash', tint: '#3a3d44', walkTint: '#55565e'},
    skyline: {n: 10, dist: 34, seed: 13, h: 1.7, color: '#3b2f4a', lit: 0.55, spread: 76},
    clouds: [[-10, -30, 2.0], [10, -34, 2.4, 7]],
    blocks: [
      // apartment rows rising behind the lit shop street
      {name: 'apartment', n: 3, gen: rowG(3, -10.3, 4.1, -14.6, 0.04, 1, 41)},
      {name: 'apartment', n: 3, tint: '#8a9ab8', gen: rowG(3, 1.6, 4.1, -14.7, -0.04, 1, 42)},
      {name: 'apartment', n: 3, tint: '#b08060', gen: rowG(3, -10.3, 4.1, -21.0, 0, 1.06, 43)},
      {name: 'townhouse', n: 3, tint: '#c97b5a', gen: rowG(3, 1.6, 3.3, -21.2, 0, 1.02, 44)},
      {name: 'apartment', n: 3, tint: '#a8b0c0', gen: rowG(3, -10.3, 4.1, -27.4, 0, 1.15, 45)},
      {name: 'rowHouse', n: 3, tint: '#c2506a', gen: rowG(3, 1.4, 3.0, -27.6, 0, 1.1, 46)},
      // angled wings
      {name: 'apartment', n: 3, gen: colG(3, -6.6, 3.4, -13.6, H * 0.66, 1.05, 47)},
      {name: 'apartment', n: 3, tint: '#8a9ab8', gen: colG(3, -6.4, 3.4, 13.8, -H * 0.66, 1.05, 48)},
      {name: 'streetLamp', n: 8, gen: atG([-6.0, -3.4], [6.0, -3.4], [-11.6, -3.8, 0.2], [11.6, -3.8, -0.2], [-3.0, -7.4, 3.14], [3.0, -7.4, 3.14], [-13.2, -4.2], [13.2, -4.2])},
      {name: 'bench', n: 4, gen: atG([-7.6, -2.6, 0.2], [7.6, -2.6, -0.2], [-11.8, -3.0], [11.8, -3.0])},
      {name: 'planter', n: 6, gen: atG([-4.2, -2.6], [4.2, -2.6], [-8.8, -2.8], [8.8, -2.8], [-1.6, 2.4], [1.6, 2.4])},
      {name: 'bicycle', n: 3, gen: atG([-9.4, -2.2, 0.3], [9.4, -2.2, -0.3], [5.0, -6.4, 3.1])},
      {name: 'hedgeBall', n: 4, gen: atG([-6.4, -1.4], [6.4, -1.4], [-2.0, 2.8], [2.0, 2.8])},
    ],
    items: [['cafe', -8.8, -9.2, 0.1, 1.05], ['bookshop', -4.4, -9.4, 0.04, 1.05], ['bakery', 0, -9.5, 0, 1.05], ['florist', 4.4, -9.4, -0.04, 1.05], ['shop', 8.8, -9.2, -0.1, 1.05, '#3f6a4a'],
      ['skyscraper', -7.6, -33, 0.1, 1.4, '#2e3450'], ['skyscraper', 7.8, -33, -0.1, 1.45, '#3b2f4a'], ['skyscraper', 0.2, -35, 0, 1.5, '#33294a'],
      ['phoneBooth', 3.4, -3.8, -0.3], ['busStop', -5.2, -3.6, 0.3], ['kiosk', 13.6, -2.8, -0.3], ['postBox', -13.6, -3.0, 0.3], ['trashCan', 1.6, -3.8], ['trashCan', -1.6, -3.8], ['trafficCone', 7.8, -1.8], ['trafficCone', -7.8, -1.6, 0.4],
      ['stringLights', 0, -4.0, 0, 1, undefined, 3.8], ['stringLights', 0, -7.2, 0, 1, undefined, 3.9], ['bunting', 0, -5.6, 0, 1, undefined, 4.0], ['lanternString', -8.2, -5.0, 0.15, 1, undefined, 3.9], ['lanternString', 8.2, -5.0, -0.15, 1, undefined, 3.9],
      ['car', 7.2, -6.2, 0.15, 1, '#e9b73f'], ['hangingSign', -4.4, -7.0, 0.04, 1, undefined, 2.3], ['hangingSign', 4.4, -7.0, -0.04, 1, undefined, 2.3], ['paperLantern', -3.4, -5.6, 0, 0.9, undefined, 2.8], ['paperLantern', 3.4, -5.6, 0, 0.9, '#e9a13a', 2.8]],
    scatter: [{names: ['fir', 'pine'], n: 16, r: [20, 32], seed: 71, s: [1.0, 1.5]}],
    ridges: false,
    glow: [[-6.0, 3.4, -3.4, '#ffd08a', 11], [6.0, 3.4, -3.4, '#ffd08a', 11], [-11.6, 3.4, -3.8, '#ffd08a', 9], [11.6, 3.4, -3.8, '#ffd08a', 9], [0, 2.8, -9.4, '#ffc07a', 10], [-3.0, 3.4, -7.4, '#ffb45a', 8], [3.0, 3.4, -7.4, '#ffb45a', 8]]},
};

export const Weather: React.FC<{kind: NonNullable<EnvDef['weather']>; f: number}> = ({kind, f}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const W = {snow: [420, '#ffffff', 0.03, 0.03, 0.8], rain: [500, '#a8c4ff', 0.006, 0.3, 9], leaves: [120, '#e07b26', 0.09, 0.012, 0.7], petals: [200, '#ffc1d8', 0.05, 0.01, 0.45], fireflies: [70, '#ffe27a', 0.022, 0.022, -0.08], dust: [160, '#f4d8a0', 0.015, 0.015, 0.1]}[kind] as [number, string, number, number, number];
  useLayoutEffect(() => {
    const m = ref.current!; const r = rand(97), o = new THREE.Object3D(), t = f / 30, H = kind === 'fireflies' ? 2.6 : 8;
    for (let i = 0; i < W[0]; i++) {
      const x = -11 + r() * 22, z = -12 + r() * 18, ph = r() * 6.3, y = (((r() * H - t * W[4] * (0.7 + r() * 0.6)) % H) + H) % H;
      o.position.set(x + Math.sin(t * 0.9 + ph) * (kind === 'rain' ? 0 : 0.35), y, z + Math.cos(t * 0.7 + ph) * (kind === 'rain' ? 0 : 0.25));
      o.rotation.set(kind === 'leaves' || kind === 'petals' ? t * 2 + ph : 0, ph, kind === 'leaves' || kind === 'petals' ? ph + t : 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  const geo = useMemo(() => kind === 'leaves' ? new THREE.CircleGeometry(0.07, 5).scale(1, 1.4, 1) : kind === 'petals' ? new THREE.CircleGeometry(0.05, 6).scale(1, 1.3, 1) : kind === 'rain' ? new THREE.BoxGeometry(0.012, 0.34, 0.012) : new THREE.BoxGeometry(W[2], W[3], W[2]), [kind]);
  return <instancedMesh ref={ref} args={[geo, undefined, W[0]]} frustumCulled={false}><meshBasicMaterial color={W[1]} transparent opacity={kind === 'rain' ? 0.45 : 0.95} side={THREE.DoubleSide} /></instancedMesh>;
};

/** many copies of one prop as InstancedMeshes (one draw call per material instead of per copy) */
const InstancedProp: React.FC<{name: string; tint?: string; items: Item[]}> = ({name, tint, items}) => {
  const src = useMemo(() => buildInstancedSource(LIB[name][1](), tint ?? LIB[name][0], name), [name, tint]);
  const refs = useRef<(THREE.InstancedMesh | null)[]>([]);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    src.forEach((_, k) => { const m = refs.current[k]; if (!m) return; items.forEach((it, i) => { o.position.set(it[1], it[6] ?? (name === 'cloud' ? 14 : 0), it[2]); o.rotation.set(0, it[3] ?? 0, 0); o.scale.setScalar(it[4] ?? 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; });
  }, [src, items]);
  return <>{src.map((q, k) => <instancedMesh key={k} ref={(el) => (refs.current[k] = el)} args={[q.geo, q.mat, items.length]} castShadow={q.cast} receiveShadow frustumCulled={false} />)}</>;
};
/** legacy Sky export kept for compatibility */
export const Sky: React.FC<{c: [string, string]; night: boolean; sun?: [number, string]}> = ({c, night, sun}) =>
  <SkyDome tod={night ? 'rbxnight' : 'rbxday'} sky={c} sun={sun ? [sun[0], sun[1]] : undefined} />;

export const Env: React.FC<{name: string; f: number; hills?: string | false; sun?: [number, string] | false}> = ({name, f, hills, sun}) => {
  const E = ENVS[name]; if (!E) throw new Error(`Unknown environment "${name}". See src/library/envs.tsx`);
  const scattered = useMemo(() => [
    ...(E.blocks ?? []).flatMap((b) => Array.from({length: b.n}, (_, i) => { const [x, z, ry, s] = b.gen(i); return [b.name, x, z, ry, s, b.tint] as Item; })),
    ...(E.scatter ?? []).flatMap((s) => s.n < 1 ? [] : scatterPos(s.n, s.r[0], s.r[1], s.seed).map((p): Item =>
      [s.names[Math.floor((p[2] * 7.13 + s.seed) % s.names.length)], p[0], p[1], p[2], p[3], s.tint])),
  ], [name]);
  const L = LOOKS[name] ?? {g: 'dirt' as Tex};
  const maps = useMemo(() => ({ground: tiled(L.g, E.indoor ? 14 : 180, E.indoor ? 14 : 180), water: tiled('sand', 180, 90)}), [name]);
  const groups = useMemo(() => { const m = new Map<string, {name: string; tint?: string; items: Item[]}>(); for (const it of scattered) { const k = it[0] + '|' + (it[5] ?? ''); let g = m.get(k); if (!g) { g = {name: it[0], tint: it[5], items: []}; m.set(k, g); } g.items.push(it); } return [...m.values()]; }, [scattered]);
  const night = E.tod === 'rbxnight' || E.tod === 'night';
  const fogC = E.fog ? E.fog[0] : undefined;
  return (<>
    <SkyDome tod={E.tod} sky={E.sky} fogC={fogC} night={night} sun={sun === false ? undefined : sun ?? E.sun} />
    {L.bits?.map(([shape, color, n, size], i) => <Bits key={name + shape + i} shape={shape} color={color} n={n} size={size} seed={71 + i * 13} />)}
    {E.indoor ? <>
      <Room w={15} d={9.6} h={3.4} wallC={E.indoor.wall} wallT={L.w ?? 'plaster'} floorC={E.indoor.floor} floorT={L.g ?? 'floor'} wainscot={name === 'livingRoom' || name === 'classroom' || name === 'cafeInterior' ? '#e8e2d4' : undefined} beams={name === 'cafeInterior' ? '#4a3020' : undefined} ceilC={name === 'galleryHall' ? '#f4f2ec' : '#e8e0d0'} />
    </> : <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} receiveShadow><planeGeometry args={[180, 180]} /><meshStandardMaterial color={E.ground} map={maps.ground} normalMap={texPBR(L.g).normalMap} roughnessMap={texPBR(L.g).roughnessMap} roughness={1.0} /></mesh>
      {!E.street && !E.canal && <InstancedRocks count={28} minRadius={7.5} maxRadius={26} seed={name.length * 31} terrainOpts={{amplitude: 0, flatRadius: 100}} />}
      {E.water !== undefined && <WaterSurface p={[0, 0.02, E.water - 45]} size={[180, 90]} t={f / 30} skyColor={E.sky[1]} />}
      {E.canal && <Canal z={E.canal.z ?? -6.4} w={E.canal.w ?? 3.2} tint={E.canal.tint ?? '#4a7a94'} />}
      {E.street && <Road kind={E.street.kind} w={E.street.w} walk={E.street.walk} markings={E.street.markings} crosswalk={E.street.crosswalk} tint={E.street.tint} walkTint={E.street.walkTint} />}
      {hills !== false && E.hills !== false && !E.ridges && <Hills color={hills ?? E.hills ?? E.sky[1]} seed={name.length * 7} h={name === 'snowVillage' || name === 'forestCamp' ? 1.4 : 1} />}
      {E.ridges && !E.indoor && (typeof E.ridges === 'string' ? <Ridges color={E.ridges} /> : <Ridges color={E.ridges[0]} far={E.ridges[1]} />)}
      {E.skyline && !E.indoor && <Skyline n={E.skyline.n} dist={E.skyline.dist} seed={E.skyline.seed} h={E.skyline.h} color={E.skyline.color} night={night} lit={E.skyline.lit} spread={E.skyline.spread} />}
      {(E.clouds ?? []).map(([x, z, s, sd], i) => <CloudCluster key={i} p={[x, 12 + i * 1.4, z]} s={s} seed={sd ?? i + 1} night={night} />)}
    </>}
    {E.items.map(([n, x, z, ry, s, tint, y], i) => <Prop key={name + i} name={n} p={[x, y ?? (n === 'cloud' ? 14 : n === 'paperLantern' ? 2.5 : n === 'window' ? 0.2 : n === 'candle' ? 0.8 : n === 'windowBox' ? 1.0 : n === 'banner' ? 2.6 : n === 'roseWindow' ? 2.2 : n === 'balcony' ? 2.4 : 0), z]} ry={ry} s={s} tint={tint} />)}
    {groups.map((g) => <InstancedProp key={name + g.name + (g.tint ?? '')} name={g.name} tint={g.tint} items={g.items} />)}
    {E.glow?.map(([x, y, z, c, k], i) => <EmissiveLight key={i} p={[x, y, z]} color={c} radius={0.14} emissiveIntensity={2.6} lightIntensity={k} distance={12} t={f / 30} flicker={name === 'forestCamp' || name === 'castleRuins' || name === 'livingRoom' ? 0.85 : 0.12} />)}
    {(E.shafts ?? []).map((sh, i) => <LightShafts key={i} from={sh.from} to={sh.to} color={sh.color} n={sh.n} opacity={sh.opacity} seed={i + 2} />)}
    {E.weather && (E.weather === 'leaves' || E.weather === 'petals' ? <Weather kind={E.weather} f={f} /> : <ParticleField kind={E.weather as ParticleKind} count={E.weather === 'rain' ? 420 : E.weather === 'snow' ? 360 : 180} extent={[22, 9, 12]} p={[0, 0, -5]} t={f / 30} size={E.weather === 'rain' ? 0.09 : E.weather === 'fireflies' ? 0.20 : 0.12} />)}
  </>);
};
/** a ring of soft hills on the horizon so the ground never ends in a flat line */
const Hills: React.FC<{color: string; seed: number; h?: number}> = ({color, seed, h = 1}) => {
  const ref = useRef<THREE.InstancedMesh>(null), geo = useMemo(() => new THREE.IcosahedronGeometry(1, 2).scale(1, 0.32, 1), []), mat = useMemo(() => new THREE.MeshStandardMaterial({color, roughness: 1, flatShading: true}), [color]);
  useLayoutEffect(() => { const m = ref.current!, r = rand(seed), o = new THREE.Object3D(); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2 + r() * 0.2, d = 70 + r() * 40, s = (22 + r() * 26) * h;
    o.position.set(Math.cos(a) * d, -2.5, Math.sin(a) * d - 10); o.rotation.set(0, r() * 6, 0); o.scale.set(s, s * (0.6 + r() * 0.6), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; }, [seed, h]);
  return <instancedMesh ref={ref} args={[geo, mat, 26]} receiveShadow frustumCulled={false} />;
};
