// KIT2 geometry builders — reusable, cached by key. Every function returns a THREE.BufferGeometry (shared, never mutated).
// Sizes in metres. Panel/lathe/tube/blob are the "sophisticated" primitives behind the remastered props.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three-stdlib';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const G = new Map<string, THREE.BufferGeometry>();
export const cached = (k: string, f: () => THREE.BufferGeometry) => { let g = G.get(k); if (!g) { g = f(); G.set(k, g); } return g; };
export const disposeAll = () => { for (const g of G.values()) g.dispose(); G.clear(); };

/** rounded box with an explicit bevel radius and smoothness (seg 2 = crisp, 4 = soft) */
export const bevelBox = (w: number, h: number, d: number, r = 0.02, seg = 3) =>
  cached(`bb${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r.toFixed(3)},${seg}`, () => new RoundedBoxGeometry(w, h, d, seg, Math.max(0.001, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3))));

/** deterministic hash noise in [-1, 1] */
export const noise = (x: number, y = 0, z = 0) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
export const rand = (s: number) => { let v = s; return () => ((v = (v * 16807) % 2147483647) / 2147483647); };

export type Outline = 'rect' | 'round' | 'arch' | 'lancet' | 'hex' | 'oct' | 'shield' | 'heart' | 'star' | 'diamond' | 'ellipse' | 'cloud' | 'cross' | 'teardrop' | 'bell' | 'gable' | 'circle' | 'tuft';
/** 2D outline centred on the origin (width w, height h). y up. */
export function shape(kind: Outline, w: number, h: number): THREE.Shape {
  const s = new THREE.Shape(), W = w / 2, H = h / 2, r = Math.min(W, H);
  switch (kind) {
    case 'round': { const k = r * 0.35; s.moveTo(-W + k, -H); s.lineTo(W - k, -H); s.quadraticCurveTo(W, -H, W, -H + k); s.lineTo(W, H - k); s.quadraticCurveTo(W, H, W - k, H); s.lineTo(-W + k, H); s.quadraticCurveTo(-W, H, -W, H - k); s.lineTo(-W, -H + k); s.quadraticCurveTo(-W, -H, -W + k, -H); break; }
    case 'arch': { const k = Math.min(W, h * 0.45); s.moveTo(-W, -H); s.lineTo(W, -H); s.lineTo(W, H - k); s.absarc(0, H - k, W, 0, Math.PI, false); s.lineTo(-W, -H); break; }
    case 'lancet': { s.moveTo(-W, -H); s.lineTo(W, -H); s.lineTo(W, H - h * 0.3); s.quadraticCurveTo(W * 0.9, H - h * 0.08, 0, H); s.quadraticCurveTo(-W * 0.9, H - h * 0.08, -W, H - h * 0.3); s.lineTo(-W, -H); break; }
    case 'hex': case 'oct': { const n = kind === 'hex' ? 6 : 8; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + Math.PI / n, x = Math.cos(a) * W, y = Math.sin(a) * H; i ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath(); break; }
    case 'shield': s.moveTo(-W, H); s.lineTo(W, H); s.lineTo(W, 0); s.quadraticCurveTo(W, -H * 0.6, 0, -H); s.quadraticCurveTo(-W, -H * 0.6, -W, 0); s.lineTo(-W, H); break;
    case 'heart': s.moveTo(0, -H); s.bezierCurveTo(-W * 1.3, -H * 0.1, -W * 1.1, H * 0.9, 0, H * 0.45); s.bezierCurveTo(W * 1.1, H * 0.9, W * 1.3, -H * 0.1, 0, -H); break;
    case 'star': { for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, k = i % 2 ? 0.45 : 1, x = Math.cos(a) * W * k, y = Math.sin(a) * H * k; i ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath(); break; }
    case 'diamond': s.moveTo(0, H); s.lineTo(W, 0); s.lineTo(0, -H); s.lineTo(-W, 0); s.lineTo(0, H); break;
    case 'ellipse': s.absellipse(0, 0, W, H, 0, Math.PI * 2, false, 0); break;
    case 'circle': s.absarc(0, 0, r, 0, Math.PI * 2, false); break;
    case 'cloud': { const k = h * 0.3; s.moveTo(-W, -H * 0.3); s.bezierCurveTo(-W * 1.05, H * 0.4, -W * 0.5, H * 1.05, -W * 0.15, H * 0.6); s.bezierCurveTo(W * 0.1, H * 1.15, W * 0.9, H * 0.95, W * 0.8, H * 0.25); s.bezierCurveTo(W * 1.1, -H * 0.2, W * 0.7, -H * 0.9, W * 0.2, -H * 0.55); s.bezierCurveTo(-W * 0.2, -H * 1.1, -W * 0.9, -H * 1.0, -W, -H * 0.3); break; }
    case 'cross': { const t = r * 0.32; s.moveTo(-t, -H); s.lineTo(t, -H); s.lineTo(t, -t); s.lineTo(W, -t); s.lineTo(W, t); s.lineTo(t, t); s.lineTo(t, H); s.lineTo(-t, H); s.lineTo(-t, t); s.lineTo(-W, t); s.lineTo(-W, -t); s.lineTo(-t, -t); s.lineTo(-t, -H); break; }
    case 'teardrop': s.moveTo(0, H); s.bezierCurveTo(W * 0.9, H * 0.1, W, -H * 0.5, 0, -H); s.bezierCurveTo(-W, -H * 0.5, -W * 0.9, H * 0.1, 0, H); break;
    case 'bell': s.moveTo(-W, -H); s.lineTo(W, -H); s.lineTo(W * 0.75, H * 0.1); s.quadraticCurveTo(W * 0.5, H * 0.8, 0, H); s.quadraticCurveTo(-W * 0.5, H * 0.8, -W * 0.75, H * 0.1); s.lineTo(-W, -H); break;
    case 'gable': s.moveTo(-W, -H); s.lineTo(W, -H); s.lineTo(W, H * 0.1); s.lineTo(0, H); s.lineTo(-W, H * 0.1); s.lineTo(-W, -H); break;
    case 'tuft': s.moveTo(-W, -H); s.quadraticCurveTo(-W * 1.05, H * 0.3, -W * 0.35, H * 0.55); s.quadraticCurveTo(0, H * 1.1, W * 0.35, H * 0.55); s.quadraticCurveTo(W * 1.05, H * 0.3, W, -H); s.lineTo(-W, -H); break;
    default: s.moveTo(-W, -H); s.lineTo(W, -H); s.lineTo(W, H); s.lineTo(-W, H); s.lineTo(-W, -H);
  }
  return s;
}
/** extruded outline of depth `depth` (centred in z), optional edge bevel */
export const panel = (kind: Outline, w: number, h: number, depth: number, bevel = 0.012, curveSeg = 10) =>
  cached(`pn${kind},${w.toFixed(3)},${h.toFixed(3)},${depth.toFixed(3)},${bevel.toFixed(3)}`, () => {
    const b = Math.min(bevel, depth * 0.3, w * 0.1, h * 0.1), g = new THREE.ExtrudeGeometry(shape(kind, w - 2 * b, h - 2 * b), {depth: Math.max(0.001, depth - 2 * b), bevelEnabled: b > 0.0005, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: curveSeg});
    g.translate(0, 0, -(depth - 2 * b) / 2); g.computeVertexNormals(); return g;
  });
/** flat outline (signs, decals, leaves) */
export const flat = (kind: Outline, w: number, h: number) => cached(`fl${kind},${w.toFixed(3)},${h.toFixed(3)}`, () => new THREE.ShapeGeometry(shape(kind, w, h), 12));

export type Profile = 'vase' | 'column' | 'baluster' | 'post' | 'cup' | 'bottle' | 'urn' | 'bowl' | 'hat' | 'bell' | 'dome' | 'bulb' | 'pawn' | 'teapot' | 'cone' | 'teardrop' | 'apple' | 'pear';
/** lathe profiles as [radius fraction, height fraction] from the bottom (0) to the top (1) */
export const PROFILES: Record<Profile, [number, number][]> = {
  vase: [[0.45, 0], [0.55, 0.04], [0.95, 0.28], [1, 0.4], [0.72, 0.68], [0.5, 0.88], [0.52, 0.97], [0.6, 1]],
  column: [[1, 0], [1, 0.04], [0.82, 0.07], [0.8, 0.93], [0.82, 0.96], [1, 1]],
  baluster: [[0.9, 0], [0.9, 0.1], [0.42, 0.2], [0.72, 0.45], [1, 0.5], [0.62, 0.72], [0.42, 0.86], [0.9, 0.95], [0.9, 1]],
  post: [[1, 0], [1, 0.06], [0.62, 0.1], [0.5, 0.18], [0.34, 0.3], [0.3, 0.94], [0.36, 0.97], [0.36, 1]],
  cup: [[0.68, 0], [0.74, 0.02], [0.92, 0.5], [1, 0.98], [1, 1], [0.94, 1], [0.86, 0.3], [0.7, 0.08]],
  bottle: [[0.9, 0], [1, 0.04], [1, 0.48], [0.92, 0.58], [0.4, 0.7], [0.34, 0.94], [0.38, 0.98], [0.38, 1]],
  urn: [[0.5, 0], [0.58, 0.04], [1, 0.38], [0.96, 0.58], [0.7, 0.78], [0.78, 0.9], [0.86, 0.97], [0.86, 1]],
  bowl: [[0.38, 0], [0.44, 0.04], [0.9, 0.55], [1, 0.92], [1, 1], [0.92, 1], [0.82, 0.6], [0.38, 0.12]],
  hat: [[1, 0], [1, 0.08], [0.72, 0.13], [0.66, 0.82], [0.3, 1], [0, 1]],
  bell: [[1, 0], [1, 0.08], [0.82, 0.3], [0.6, 0.7], [0.5, 0.9], [0.3, 1], [0, 1]],
  dome: [[1, 0], [0.96, 0.3], [0.82, 0.6], [0.5, 0.86], [0, 1]],
  bulb: [[0.2, 0], [0.62, 0.14], [1, 0.48], [0.9, 0.76], [0.5, 0.96], [0, 1]],
  pawn: [[1, 0], [1, 0.1], [0.5, 0.2], [0.36, 0.3], [0.3, 0.6], [0.6, 0.72], [0.62, 0.8], [0.4, 0.86], [0.5, 1], [0, 1]],
  teapot: [[0.5, 0], [0.6, 0.06], [1, 0.4], [0.95, 0.62], [0.6, 0.8], [0.5, 0.88], [0.5, 1], [0, 1]],
  cone: [[1, 0], [0, 1]],
  teardrop: [[0, 0], [0.6, 0.1], [1, 0.45], [0.7, 0.8], [0, 1]],
  apple: [[0.3, 0], [0.95, 0.12], [1, 0.5], [0.8, 0.88], [0.4, 1], [0, 1]],
  pear: [[0.4, 0], [1, 0.3], [0.95, 0.5], [0.55, 0.75], [0.45, 0.95], [0, 1]],
};
/** lathe from a named profile: max radius r, height h (base at y = 0) */
export const lathe = (p: Profile | [number, number][], r: number, h: number, seg = 24) => {
  const prof = typeof p === 'string' ? PROFILES[p] : p, key = `lt${typeof p === 'string' ? p : prof.map((q) => q.join(':')).join('_')},${r.toFixed(3)},${h.toFixed(3)},${seg}`;
  return cached(key, () => { const pts = prof.map(([a, b]) => new THREE.Vector2(Math.max(0, a * r), b * h)); const g = new THREE.LatheGeometry(pts, seg); g.computeVertexNormals(); return g; });
};
/** smooth tube through points (Catmull-Rom), radius r */
export const tube = (pts: [number, number, number][], r: number, seg = 8, closed = false) =>
  cached(`tb${pts.map((p) => p.map((v) => v.toFixed(3)).join(':')).join('|')},${r.toFixed(3)},${seg},${closed}`, () => {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, 'centripetal'); return new THREE.TubeGeometry(c, Math.max(4, pts.length * 6), r, seg, closed);
  });
/** straight rod between two points */
export const rod = (a: [number, number, number], b: [number, number, number], r: number, seg = 8) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  return cached(`rd${L.toFixed(3)},${r.toFixed(3)},${seg}`, () => { const g = new THREE.CylinderGeometry(r, r, L, seg); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())); g.translate(...a); return g; });
};
/** organic blob: displaced smooth sphere — foliage clumps, clouds, snow, dough (soft normals, unlike the faceted rock kind) */
export const blob = (r: number, seed = 1, amp = 0.16, detail = 2, squash = 1) => cached(`bl${r.toFixed(3)},${seed},${amp},${detail},${squash}`, () => {
  const seg = detail <= 1 ? 12 : detail === 2 ? 22 : 36;
  const g = new THREE.SphereGeometry(1, seg, Math.max(8, Math.round(seg * 0.7))), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = noise(v.x * 1.7 + seed, v.y * 1.7, v.z * 1.7) * 0.6 + noise(v.x * 4.1, v.y * 4.1 + seed, v.z * 4.1) * 0.4; const s = 1 + n * amp; p.setXYZ(i, v.x * s, v.y * s * squash, v.z * s); }
  g.computeVertexNormals(); g.scale(r, r, r); return g;
});
/** regular prism (sides n), radius r, height h, base at 0 */
export const prism = (n: number, r: number, h: number) => cached(`pr${n},${r.toFixed(3)},${h.toFixed(3)}`, () => { const g = new THREE.CylinderGeometry(r, r, h, n); g.translate(0, h / 2, 0); return g; });
/** hip roof: width w (x), height h, depth d (z), base at y = 0. Ridge runs along the longer axis. */
export const hipRoof = (w: number, h: number, d: number, ridgeFrac = 0.45) => cached(`hp${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${ridgeFrac}`, () => {
  const along = w >= d, L = along ? w : d, S = along ? d : w, rl = L * ridgeFrac;
  const A = along ? [-L / 2, 0, -S / 2] : [-S / 2, 0, -L / 2], B = along ? [L / 2, 0, -S / 2] : [S / 2, 0, -L / 2], C = along ? [L / 2, 0, S / 2] : [S / 2, 0, L / 2], D = along ? [-L / 2, 0, S / 2] : [-S / 2, 0, L / 2];
  const R1 = along ? [-rl / 2, h, 0] : [0, h, -rl / 2], R2 = along ? [rl / 2, h, 0] : [0, h, rl / 2];
  const tris = [A, B, R2, A, R2, R1, D, R1, R2, D, R2, C, A, R1, D, B, C, R2], pos = new Float32Array(tris.length * 3), uv = new Float32Array(tris.length * 2);
  tris.forEach((t, i) => { pos.set(t, i * 3); uv.set([t[0] + t[2], t[1] + t[2]], i * 2); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
});
/** gable roof prism (ridge along z), base at y = 0 — replaces the old 'w' part with proper flat normals */
export const gableRoof = (w: number, h: number, d: number) => cached(`gb${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)}`, () => {
  const W = w / 2, D = d / 2, v = [-W, 0, -D, W, 0, -D, 0, h, -D, -W, 0, D, 0, h, D, W, 0, D, -W, 0, D, 0, h, D, 0, h, -D, -W, 0, -D, -W, 0, -D, 0, h, -D, -W, 0, D, W, 0, -D, 0, h, -D, W, 0, D];
  const pos = new Float32Array(v.length), uv = new Float32Array(v.length / 3 * 2);
  for (let i = 0; i < v.length; i += 3) { pos[i] = v[i]; pos[i + 1] = v[i + 1]; pos[i + 2] = v[i + 2]; uv[(i / 3) * 2] = v[i] + v[i + 2]; uv[(i / 3) * 2 + 1] = v[i + 1] + v[i + 2]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
});
/** extrude a 2D profile ([x, y] from left to right, y up) along z by `depth` (centred). Mouldings, cornices, sills, roof sections. */
export const extrudeProfile = (pts: [number, number][], depth: number, bevel = 0) => {
  const key = `ep${pts.map((p) => `${p[0].toFixed(3)}:${p[1].toFixed(3)}`).join('_')},${depth.toFixed(3)},${bevel}`;
  return cached(key, () => {
    const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
    const b = Math.min(bevel, depth * 0.3), g = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: b > 0.0005, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 6});
    g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g;
  });
};
/** solid gable roof: profile with thickness + eaves overhang (x) and gable overhang (z). Fascia edges are real geometry. */
export const gableRoofSolid = (w: number, h: number, d: number, t = 0.09, ovX = 0.25, ovZ = 0.2) => {
  const W = w / 2 + ovX, D = d / 2 + ovZ;
  const slope = h / Math.max(0.001, W), L = Math.hypot(h, W), nx = -slope / Math.hypot(1, slope), ny = 1 / Math.hypot(1, slope);
  const off = (x: number, y: number) => [x + nx * t, y + ny * t] as [number, number];
  const a = off(-W, 0), b = off(0, h + ny * t * 0.2), c = off(W, 0);
  return extrudeProfile([[-W - Math.abs(nx) * t, -0.01], [a[0], a[1]], [b[0], b[1]], [c[0], c[1]], [W + Math.abs(nx) * t, -0.01], [W, -0.01], [0, h], [-W, -0.01]], D * 2, 0.02);
};
/** solid roof from an arbitrary top polyline (left eave → right eave) with thickness t, extruded along z by depth (centred). Mansard / gambrel / shed. */
export const profileRoof = (top: [number, number][], d: number, t = 0.09) => {
  const out: [number, number][] = [];
  for (let i = 0; i < top.length; i++) { const [x, y] = top[i], prev = top[Math.max(0, i - 1)], next = top[Math.min(top.length - 1, i + 1)];
    const dx = (next[0] - prev[0]), dy = (next[1] - prev[1]), l = Math.hypot(dx, dy) || 1; out.push([x + (-dy / l) * t, y + (dx / l) * t]); }
  const under = [...out].reverse().map(([x, y]) => [x, y - 0.001] as [number, number]);
  const leftX = top[0][0], rightX = top[top.length - 1][0];
  return extrudeProfile([...under, [rightX, -0.01], [leftX, -0.01]], d, 0.02);
};
/** extruded outline with a hole (arched gateways, pass-through windows) */
export const panelHole = (kind: Outline, w: number, h: number, depth: number, hw: number, hh: number, hKind: Outline = 'arch', hy = 0) =>
  cached(`ph${kind},${w.toFixed(3)},${h.toFixed(3)},${depth.toFixed(3)},${hw.toFixed(3)},${hh.toFixed(3)},${hKind},${hy}`, () => {
    const s = shape(kind, w, h), hole = shape(hKind, hw, hh); const p = hole.getPoints(24).map((q) => new THREE.Vector2(q.x, q.y + hy)); s.holes.push(new THREE.Path(p));
    const g = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: false, curveSegments: 16}); g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g;
  });
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
export function mergeParts(items: {g: THREE.BufferGeometry; p?: [number, number, number]; r?: [number, number, number]; s?: [number, number, number]}[]): THREE.BufferGeometry | null {
  const list: THREE.BufferGeometry[] = [];
  for (const it of items) {
    const g = it.g.index ? it.g.toNonIndexed() : it.g.clone();
    _e.set(...(it.r ?? [0, 0, 0])); _q.setFromEuler(_e); _m.compose(new THREE.Vector3(...(it.p ?? [0, 0, 0])), _q, new THREE.Vector3(...(it.s ?? [1, 1, 1])));
    g.applyMatrix4(_m);
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    list.push(g);
  }
  const out = list.length ? mergeGeometries(list, false) : null; for (const g of list) g.dispose(); return out;
}
export {mergeGeometries};
