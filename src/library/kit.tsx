// LIBRARY kit: the "parts" language for props. A prop is a list of parts; geometry and materials are shared and cached.
// Sizes in metres, y = up, the prop stands on y = 0, its front faces +z.
// v2 (remaster): new part kinds — x = extruded panel (any named outline), l = lathe (turned profiles), u = tube through points,
// v = organic blob (foliage / snow / dough), h = hip roof — plus per-part scale (sc) and bevel (bv).
// build() now MERGES parts that share a material into one mesh: a 200-part house costs ~10 draw calls instead of 200.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three-stdlib';
import {texPBR, worldUV, TILE, type Tex} from './textures';
import {bevelBox, panel, panelHole, lathe, tube, blob, hipRoof, gableRoof, extrudeProfile, mergeParts, type Outline, type Profile} from './kit2/geo';

type V3 = [number, number, number];
export type Part = {k: 'b' | 'c' | 'n' | 's' | 't' | 'w' | 'r' | 'x' | 'l' | 'u' | 'v' | 'h' | 'm'; d: V3; p: V3; c: string; r?: V3; e?: number; o?: number; m?: number; sc?: V3; bv?: number;
  sh?: Outline; pr?: Profile | [number, number][]; pts?: V3[]; sd?: number; am?: number; tr?: number; fl?: boolean; tx?: string; tc?: string; tf?: string; tex?: Tex; uvs?: number; sm?: boolean; hole?: [number, number, Outline?, number?]};

type O = {r?: V3; e?: number; o?: number; m?: number; sc?: V3; bv?: number; sh?: Outline; pr?: Profile | [number, number][]; pts?: V3[]; sd?: number; am?: number; tr?: number; fl?: boolean; tx?: string; tc?: string; tf?: string; tex?: Tex; uvs?: number; sm?: boolean; hole?: [number, number, Outline?, number?]};
const P = (k: Part['k'], d: V3, p: V3, c: string, o: O = {}): Part => ({k, d, p, c, ...o});
/** box: width, height, depth. o.bv = bevel radius (default 5 cm), o.sc = scale */
export const b = (w: number, h: number, d: number, x: number, y: number, z: number, c: string, o?: O) => P('b', [w, h, d], [x, y, z], c, o);
/** cylinder: radius, height (top radius = radius * taper) */
export const cy = (r: number, h: number, x: number, y: number, z: number, c: string, o?: O, taper = 1) => P('c', [r, h, taper], [x, y, z], c, o);
/** cone: radius, height, sides */
export const cn = (r: number, h: number, x: number, y: number, z: number, c: string, o?: O, sides = 16) => P('n', [r, h, sides], [x, y, z], c, o);
/** sphere / ellipsoid: radii */
export const sp = (rx: number, ry: number, rz: number, x: number, y: number, z: number, c: string, o?: O) => P('s', [rx, ry, rz], [x, y, z], c, o);
/** torus: radius, tube (lies in the xy plane) */
export const to = (r: number, t: number, x: number, y: number, z: number, c: string, o?: O, arc = Math.PI * 2) => P('t', [r, t, arc], [x, y, z], c, o);
/** gable roof: width, height, depth (ridge runs along z), base at y */
export const rf = (w: number, h: number, d: number, x: number, y: number, z: number, c: string, o?: O) => P('w', [w, h, d], [x, y, z], c, o);
/** hip roof: width, height, depth (ridge along the longer axis), base at y */
export const hp = (w: number, h: number, d: number, x: number, y: number, z: number, c: string, o?: O, ridge = 0.45) => P('h', [w, h, d], [x, y, z], c, {...o, tr: ridge});
/** rock / organic blob: radii. o.sd seed, o.am displacement (0.16 = leafy, 0.08 = smooth) */
export const rk = (rx: number, ry: number, rz: number, x: number, y: number, z: number, c: string, o?: O) => P('r', [rx, ry, rz], [x, y, z], c, o);
/** blob: like rk but smooth-shaded and rounder (foliage clumps, clouds, dough). o.sd seed, o.am amplitude */
export const bl = (r: number, x: number, y: number, z: number, c: string, o?: O, squash = 1) => P('v', [r, squash, o?.sd ?? 1], [x, y, z], c, o);
/** extruded panel: outline kind, width, height, depth (centred on x,y; z = front face centre - depth/2). o.bv bevel */
export const xp = (kind: Outline, w: number, h: number, depth: number, x: number, y: number, z: number, c: string, o?: O) => P('x', [w, h, depth], [x, y, z], c, {sh: kind, ...o});
/** lathe (turned profile): profile name, max radius, height, base at y */
export const lt = (pr: Profile | [number, number][], r: number, h: number, x: number, y: number, z: number, c: string, o?: O) => P('l', [r, h, 24], [x, y, z], c, {pr, ...o});
/** tube through points (relative to x,y,z), radius r */
export const tb = (pts: V3[], r: number, x: number, y: number, z: number, c: string, o?: O) => P('u', [r, pts.length, 8], [x, y, z], c, {pts, ...o});
/** moulding run: extruded cross-section profile [(z, y)…] along x by len (centred). r=[0,π/2,0] turns it into a z-run. */
export const md = (pr: [number, number][], len: number, x: number, y: number, z: number, c: string, o?: O) => P('m', [len, 0, 0], [x, y, z], c, {pr, ...o});

const G = new Map<string, THREE.BufferGeometry>();
function geo(q: Part, t: Tex | null) {
  const [a, h, d] = q.d, key = q.k + q.d.join(',') + (q.sh ?? '') + (q.pr ?? '') + (q.pts ? q.pts.map((p) => p.join(':')).join('|') : '') + (q.bv ?? '') + (q.tr ?? '') + (q.tx ? 'T' : '') + t + (q.uvs ?? '');
  let g = G.get(key); if (g) return g;
  if (q.k === 'b') g = q.bv !== undefined ? bevelBox(a, h, d, q.bv, 4) : new RoundedBoxGeometry(a, h, d, 2, Math.max(0.001, Math.min(0.05, a * 0.2, h * 0.2, d * 0.2)));
  else if (q.k === 'c') g = new THREE.CylinderGeometry(a * d, a, h, 20);
  else if (q.k === 'n') g = new THREE.ConeGeometry(a, h, d);
  else if (q.k === 's') { g = new THREE.SphereGeometry(1, 24, 16); g.scale(a, h, d); }
  else if (q.k === 't') g = new THREE.TorusGeometry(a, h, 10, 32, d);
  else if (q.k === 'r') { g = blob(1, q.sd ?? 1, q.am ?? 0.1, 1); g.scale(a, h, d); }
  else if (q.k === 'v') g = blob(a, q.sd ?? 1, q.am ?? 0.16, 2, h);   // detail 2 = smooth organic clumps (foliage, clouds)
  else if (q.k === 'x') g = q.hole ? panelHole(q.sh ?? 'rect', a, h, d, q.hole[0], q.hole[1], q.hole[2] ?? q.sh ?? 'rect', q.hole[3] ?? 0) : panel(q.sh ?? 'rect', a, h, d, q.bv ?? 0.012);
  else if (q.k === 'm') { g = extrudeProfile(q.pr as [number, number][] ?? [[-0.05, 0], [0.05, 0], [0.05, 0.1], [-0.05, 0.1]], a); g.rotateY(Math.PI / 2); }
  else if (q.k === 'l') g = lathe(q.pr ?? 'vase', a, h, d);
  else if (q.k === 'u') g = tube(q.pts ?? [[0, 0, 0], [0, h, 0]], a, d);
  else if (q.k === 'h') g = hipRoof(a, h, d, q.tr ?? 0.45);
  else g = gableRoof(a, h, d);
  if (t && q.k !== 'x') worldUV(g, TILE[t] / (q.uvs ?? 1));
  if (q.tx && q.k === 'b') {   // sign plate: the text shows on the +z face only (every other face samples the background corner)
    const uv = g.attributes.uv as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) if (n.getZ(i) < 0.5) uv.setXY(i, 0.02, 0.02);
  }
  G.set(key, g); return g;
}
// which pattern a part gets: named colours first, then its shape
const BY_COLOUR: Record<string, Tex> = {'#8a5a34': 'wood', '#6b4327': 'wood', '#d7ab74': 'wood', '#a8764a': 'wood', '#8d8f96': 'stone', '#6c6e76': 'stone', '#3f7d46': 'leaves', '#57995a': 'leaves', '#eef3fb': 'snow', '#f1ede4': 'plaster', '#4a4f5c': 'metal', '#22222a': 'metal', '#b65c3e': 'terracotta', '#a9543f': 'brick', '#c97b5a': 'brick2', '#5a3a24': 'wood'};
/** per prop: pattern for tinted ('*') parts, and for parts with a colour of their own */
const BY_PROP: Record<string, [Tex?, Tex?]> = {
  pine: ['leaves'], snowPine: ['leaves'], oak: ['leaves'], autumnTree: ['leaves', 'leaves'], blossomTree: ['leaves'], bush: ['leaves'], grass: ['straw'], palm: ['straw', 'bark'], deadTree: ['bark'], cactus: ['skin'],
  rock: ['stone'], boulder: ['stone'], mountain: ['stone'], log: ['bark'], stump: ['bark'], pumpkin: ['skin'], jackOLantern: ['skin'], mushrooms: ['skin', 'plaster'], cloud: [], pond: [],
  cottage: ['plaster'], townhouse: ['brick'], barn: ['plaster'], shop: ['plaster'], school: ['brick'], church: ['blocks'], tower: ['blocks', 'blocks'], lighthouse: ['brick', 'plaster'], windmill: ['blocks'], adobeHouse: ['plaster', 'wood'], skyscraper: ['blocks'],
  tent: ['fabric'], ruinWall: ['stone', 'stone'], stoneWall: ['stone', 'stone'], well: ['blocks'], fountain: ['stone'], torii: ['wood', 'wood'], gate: ['metal'], logCabin: ['bark'], igloo: ['blocks'],
  hayBale: ['straw'], scarecrow: ['fabric', 'straw'], sacks: ['fabric'], basket: ['straw'], bed: ['fabric', 'fabric'], sofa: ['fabric'], rug: ['fabric', 'fabric'], umbrella: ['fabric'], sailBoat: ['fabric', 'wood'], fishNet: ['straw'], marketStall: ['fabric', 'fabric'], foodCart: ['wood', 'fabric'],
  treasureChest: ['wood'], crate: ['planks'], barrel: ['wood'], rowBoat: ['wood'], dock: ['planks'], snowman: ['fabric', 'snow'], gravestone: ['stone'], car: ['metal'], pickup: ['metal'], schoolBus: ['metal'], tractor: ['metal'], oldBook: ['fabric'], map: ['plaster'], drum: ['stripes'], giftBox: ['stripes'],
  mailbox: ['metal'], hydrant: ['metal'], phoneBooth: ['metal'], busStop: ['metal'], lockers: ['metal'], trashCan: ['metal'], cauldron: ['metal'],
  hedge: ['hedge'], flowerBed: ['hedge'], tudorHouse: ['plaster'], rowHouse: ['brick2'], cafe: ['plaster'], station: ['plaster'], bakery: ['plaster'], bookshop: ['brick'], clockPost: ['metal'], bollard: ['metal'], planter: ['wood'],
  nightstand: ['wood'], dresser: ['wood'], armchair: ['fabric'], coffeeTable: ['wood'], stool: ['wood'], kitchenCounter: ['wood'], mirror: ['wood'], wallShelf: ['wood'], coatRack: ['wood'], diningChair: ['wood'],
  smartphone: ['metal'], photoFrame: ['wood'], bookStack: ['fabric'], openBook: ['fabric'], bouquet: ['leaves'], fries: ['stripes'], drinkCup: ['stripes'], plate: ['marble'], iceCreamCone: ['straw'], backpack: ['fabric'], schoolBag: ['fabric'], scroll: ['plaster'], wand: ['wood'], staff: ['wood'],
  windowBox: ['wood'], shutter: ['wood'], stringLights: [], bunting: ['fabric'], stairs: ['wood'], column: ['stone'], banner: ['fabric'], roseWindow: [], doorUnit: ['wood'], windowUnit: ['wood'], porch: ['wood'], balcony: ['wood'], dormer: ['plaster'], chimney: ['brick'], signBoard: ['wood'], awning: ['stripes'],
};
export function pattern(q: Part, name: string): Tex | null {
  if (q.tex) return q.tex;   // builders can pin a pattern per part (roofs, walls, glass …)
  if (q.e || q.o !== undefined) return null;   // glowing and see-through parts stay clean
  if (q.k === 'w' || q.k === 'h') return q.c === '#eef3fb' ? 'snow' : name === 'tent' ? 'fabric' : 'roof';
  if (q.k === 'm') return q.m ? 'metal' : 'paint';
  const own = BY_PROP[name];
  if (q.c === '*') return own?.[0] ?? (q.m ? 'metal' : 'plaster');
  return BY_COLOUR[q.c] ?? own?.[1] ?? (q.m ? 'metal' : q.d[0] > 0.3 ? 'plaster' : null);
}
const M = new Map<string, THREE.MeshStandardMaterial>();
/** a sign label: canvas with the part colour as background and the text in tc (default cream). The texture goes on every face of the part (fine for thin plates). */
function textTex(text: string, bg: string, fg: string, font: string): THREE.Texture {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d')!;
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128); g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 68, 480); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(10, 10, 492, 108);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function mat(q: Part, c: string, t: Tex | null) {
  const key = c + (q.e ?? 0) + (q.o ?? 1) + (q.m ?? 0) + t + (q.tx ?? '');
  let m = M.get(key); if (m) return m;
  const pbr = t ? texPBR(t) : null;
  m = new THREE.MeshStandardMaterial({color: q.tx ? '#ffffff' : c, roughness: pbr ? 1.0 : (q.m ? 0.32 : 0.78), metalness: q.m ?? 0, emissive: q.e ? c : '#000000', emissiveIntensity: q.e ?? 0,
    transparent: q.o !== undefined, opacity: q.o ?? 1, depthWrite: q.o === undefined, flatShading: (q.k === 'r' || q.k === 'w' || q.k === 'h' || !!q.fl) && !q.sm,
    map: q.tx ? textTex(q.tx, c, q.tc ?? '#f4ead8', q.tf ?? 'bold 72px sans-serif') : pbr?.map ?? null, normalMap: pbr?.normalMap ?? null, normalScale: new THREE.Vector2(t === 'snow' || t === 'metal' ? 0.45 : 0.9, t === 'snow' || t === 'metal' ? 0.45 : 0.9),
    roughnessMap: pbr?.roughnessMap ?? null});
  M.set(key, m); return m;
}
/** '*' in a part colour = the prop's tint colour. merge = one mesh per material (default on; off = the v1 one-mesh-per-part layout) */
export function build(parts: Part[], tint: string, name = '', merge = true) {
  const g = new THREE.Group();
  if (!merge) {
    for (const q of parts) { const t = pattern(q, name), o = new THREE.Mesh(geo(q, t), mat(q, q.c === '*' ? tint : q.c, t));
      o.position.set(...q.p); if (q.r) o.rotation.set(...q.r); if (q.sc) o.scale.set(...q.sc); o.castShadow = q.o === undefined && !q.e; o.receiveShadow = true; g.add(o); }
    return g;
  }
  const buckets = new Map<string, {mat: THREE.Material; items: {g: THREE.BufferGeometry; p?: V3; r?: V3; s?: V3}[]; cast: boolean}>();
  for (const q of parts) {
    const t = pattern(q, name), m = mat(q, q.c === '*' ? tint : q.c, t), cast = q.o === undefined && !q.e, key = (m as THREE.MeshStandardMaterial).uuid + (cast ? 1 : 0);
    let bk = buckets.get(key); if (!bk) { bk = {mat: m, items: [], cast}; buckets.set(key, bk); }
    bk.items.push({g: geo(q, t), p: q.p, r: q.r, s: q.sc});
  }
  for (const bk of buckets.values()) { const gm = mergeParts(bk.items); if (!gm) continue; const o = new THREE.Mesh(gm, bk.mat); o.castShadow = bk.cast; o.receiveShadow = true; g.add(o); }
  return g;
}
/** n copies: f(i) -> parts */
export const rep = (n: number, f: (i: number) => Part | Part[]) => Array.from({length: n}, (_, i) => f(i)).flat();
export const ring = (n: number, r: number, f: (x: number, z: number, a: number, i: number) => Part | Part[]) => rep(n, (i) => { const a = i / n * Math.PI * 2; return f(Math.cos(a) * r, Math.sin(a) * r, a, i); });
/** a merged geometry + material list for InstancedMesh scattering (same merge as build()) */
export function buildInstancedSource(parts: Part[], tint: string, name: string): {geo: THREE.BufferGeometry; mat: THREE.Material; cast: boolean}[] {
  const g = build(parts, tint, name, true), out: {geo: THREE.BufferGeometry; mat: THREE.Material; cast: boolean}[] = [];
  g.children.forEach((c) => { const m = c as THREE.Mesh; if (m.isMesh && !Array.isArray(m.material)) out.push({geo: m.geometry, mat: m.material, cast: m.castShadow}); });
  return out;
}
