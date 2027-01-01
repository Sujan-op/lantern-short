// KIT2 builders — the construction systems behind every prop. Configurable, all Part[] output.
// v3 (environment overhaul): layered facades, recessed framed windows with reveals/curtains/awnings, panelled doors with fanlights,
// solid roofs with thickness/overhang/ridge/gutters/downpipes/dormers, Dutch stepped gables, mansards, shopfronts, jettied timber frames,
// species-driven trees with branch skeletons, street furniture, fences, bunting and string lights.
import {b, cy, cn, sp, to, rf, hp, rk, bl, xp, lt, tb, md, rep, ring, type Part} from '../kit';
import {rand} from './geo';
import type {Tex} from '../textures';

const H = Math.PI / 2;
/** darken/lighten a hex colour by factor k (0.5 = half brightness, 1.3 = brighter) */
export const shade = (c: string, k: number) => { const n = parseInt(c.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0'); };

export const legs = (w: number, d: number, h: number, c: string, t = 0.07, r = 0.01): Part[] => [-1, 1].flatMap((x) => [-1, 1].map((z) => b(t, h, t, x * (w / 2 - t), h / 2, z * (d / 2 - t), c, {bv: r})));
export const place = (ps: Part[], fp: (p: [number, number, number]) => number[], fr?: (r: [number, number, number]) => number[]): Part[] =>
  ps.map((q) => ({...q, p: fp(q.p) as [number, number, number], r: fr ? fr(q.r ?? [0, 0, 0]) as [number, number, number] : q.r}));
export const moved = (ps: Part[], dx: number, dy: number, dz: number): Part[] => ps.map((q) => ({...q, p: [q.p[0] + dx, q.p[1] + dy, q.p[2] + dz] as [number, number, number]}));
export const turnedLeg = (x: number, z: number, h: number, r: number, c: string): Part[] => [lt('baluster', r, h, x, 0, z, c), cy(r * 1.1, 0.04, x, 0.02, z, c)];
export const cushion = (w: number, h: number, d: number, x: number, y: number, z: number, c: string, o: {r?: [number, number, number]} = {}): Part[] =>
  [b(w, h, d, x, y, z, c, {bv: Math.min(h * 0.45, 0.08), tex: 'linen', r: o.r}), b(w * 1.01, h * 0.25, d * 1.01, x, y, z, c, {bv: 0.02, tex: 'linen', r: o.r})];

// ---------- moulding profiles (runs along x; first value = offset from wall face in z, second = height in y) ----------
export const PR_SILL: [number, number][] = [[-0.08, 0], [0.14, 0], [0.14, 0.03], [0.09, 0.06], [0.09, 0.08], [-0.08, 0.08]];
export const PR_BRACKET: [number, number][] = [[0, 0], [0.08, 0], [0.08, 0.05], [0.03, 0.16], [0, 0.16]];
export const PR_CORNICE: [number, number][] = [[-0.10, 0], [0.20, 0], [0.20, 0.045], [0.13, 0.085], [0.17, 0.13], [0.11, 0.175], [0.14, 0.225], [0.08, 0.27], [-0.10, 0.27]];
export const PR_CROWN: [number, number][] = [[-0.06, 0], [0.10, 0], [0.12, 0.04], [0.06, 0.11], [0.08, 0.16], [0, 0.2]];
export const PR_STRING: [number, number][] = [[-0.03, 0], [0.05, 0], [0.05, 0.045], [0.11, 0.09], [0.11, 0.13], [-0.03, 0.13]];
export const PR_BASE: [number, number][] = [[-0.05, 0], [0.08, 0], [0.08, 0.04], [0.04, 0.09], [-0.05, 0.09]];
export const PR_CURB: [number, number][] = [[-0.10, -0.14], [0.10, -0.14], [0.10, 0.03], [0.05, 0.07], [-0.06, 0.07], [-0.10, 0.03]];
export const PR_COPING: [number, number][] = [[-0.10, 0], [0.10, 0], [0.10, 0.045], [0.05, 0.08], [-0.05, 0.08], [-0.10, 0.045]];
export const PR_CAP: [number, number][] = [[-0.12, 0], [0.12, 0], [0.09, 0.07], [-0.09, 0.07]];
export const PR_GUTTER: [number, number][] = [[-0.055, 0.02], [0.055, 0.02], [0.055, -0.035], [0, -0.065], [-0.055, -0.035]];
export const PR_STEP: [number, number][] = [[-0.5, 0], [0.5, 0], [0.5, 0.16], [-0.5, 0.16]];
/** roof profile: top polyline (left eave → right eave) offset downward by thickness t → closed cross-section for an md run */
export const roofPts = (top: [number, number][], t = 0.09): [number, number][] => {
  const out: [number, number][] = [];
  for (let i = 0; i < top.length; i++) { const [x, y] = top[i], prev = top[Math.max(0, i - 1)], next = top[Math.min(top.length - 1, i + 1)];
    const dx = next[0] - prev[0], dy = next[1] - prev[1], l = Math.hypot(dx, dy) || 1; out.push([x + (-dy / l) * t, y + (dx / l) * t]); }
  return [...out, [top[top.length - 1][0], -0.005], [top[0][0], -0.005]];
};
/** rough stone course (used by walls, fireplaces, wells) */
export function stoneCourse(w: number, h: number, d: number, seed: number, c = '*'): Part[] { const out: Part[] = []; const r = rand(seed);
  const rows = Math.max(1, Math.round(h / 0.34));
  for (let j = 0; j < rows; j++) { const n = Math.max(1, Math.round(w / 0.6)), off = (j % 2) * 0.3;
    for (let i = 0; i < n; i++) { const bw = w / n * (0.9 + r() * 0.16), x = -w / 2 + (i + 0.5) * (w / n) + off * (i < n - 1 ? 1 : 0) - off * 0.5;
      out.push(b(Math.min(bw, w / n * 1.05), h / rows * 0.94, d * (0.92 + r() * 0.1), x, h / rows * (j + 0.5), (r() - 0.5) * 0.02, r() < 0.25 ? shade(c === '*' ? '#8d8f96' : c, 0.82) : c, {bv: 0.03, tex: 'stone'})); } }
  return out; }

// ---------- windows ----------
export type WinO = {kind?: 'rect' | 'arch' | 'lancet' | 'circle'; lit?: boolean; frame?: string; sill?: boolean; brackets?: boolean;
  boxes?: boolean | string; shutters?: string; glass?: string; mullions?: boolean; panes?: [number, number]; awning?: [string, string];
  curtain?: string; blind?: number; recess?: number; rail?: boolean; keystone?: string; blindSlats?: string};
/** a window with real depth: proud frame, recessed glass, mullion grid, sill (+brackets), shutters, flower box, awning, curtains when lit. */
export function windowUnit(x: number, y: number, z: number, w: number, h: number, o: WinO = {}): Part[] {
  const fr = o.frame ?? '#f1ede4', k = o.kind ?? 'rect', t = 0.07, out: Part[] = [], dv = o.recess ?? 0.09;
  const glass = o.lit ? '#ffd98a' : (o.glass ?? '#a9cfe8');
  const glassPart = (gw: number, gh: number, gz: number, lit?: boolean): Part[] => {
    const q: Part = xp(k, gw, gh, 0.05, x, y, gz, glass, lit ? {e: 1.05} : {o: 0.85, m: 0.2});
    if (lit && (o.curtain || o.blind)) {
      const cu = o.curtain ?? shade('#e8d0a8', 0.85);
      if (o.curtain) { for (const sx of [-1, 1]) q && out.push(b(gw * 0.22, gh * 0.96, 0.02, x + sx * (gw / 2 - gw * 0.12), y - gh * 0.02, gz + 0.045, cu, {r: [0, sx * 0.06, 0]}));
        out.push(b(gw * 0.94, gh * 0.12, 0.02, x, y + gh * 0.4, gz + 0.045, cu)); }
      if (o.blind) { const bh = gh * o.blind; for (let i = 0; i < 4; i++) out.push(b(gw * 0.92, bh / 4 - 0.008, 0.015, x, y + gh / 2 - bh / 2 + (i + 0.5) * (bh / 4), gz + 0.04, o.blindSlats ?? '#e8e2d4')); }
    }
    return [q];
  };
  if (k === 'rect') {
    out.push(b(w + t * 2, t, 0.16, x, y + h / 2 + t / 2, z + 0.01, fr, {tex: 'paint'}), b(w + t * 2, t, 0.16, x, y - h / 2 - t / 2, z + 0.01, fr, {tex: 'paint'}), b(t, h, 0.16, x - w / 2 - t / 2, y, z + 0.01, fr, {tex: 'paint'}), b(t, h, 0.16, x + w / 2 + t / 2, y, z + 0.01, fr, {tex: 'paint'}));
    out.push(...glassPart(w, h, z - dv + 0.025, o.lit));
    if (o.mullions !== false) { const [pc, pr] = o.panes ?? [w > 0.9 ? 2 : 1, h > 1 ? 2 : 1];
      for (let i = 1; i < pc; i++) out.push(b(0.035, h, 0.05, x - w / 2 + i * (w / pc), y, z - dv + 0.06, fr));
      for (let j = 1; j < pr; j++) out.push(b(w, 0.035, 0.05, x, y - h / 2 + j * (h / pr), z - dv + 0.06, fr)); }
  } else {
    out.push({k: 'x', d: [w + t * 2, h + t * 2, 0.16], p: [x, y, z], c: fr, sh: k, hole: [w, h, k], tex: 'paint'} as Part);
    out.push(...glassPart(w, h, z - dv + 0.03, o.lit));
    if (o.mullions !== false && k !== 'circle') out.push(b(w, 0.035, 0.05, x, y, z - dv + 0.07, fr));
  }
  if (o.keystone && k === 'arch') { out.push(b(0.12, 0.2, 0.2, x, y + h / 2 + t + 0.06, z + 0.02, o.keystone, {tex: 'stone', r: [0, 0, 0]})); }
  if (o.sill !== false) { out.push(md(PR_SILL, w + 0.3, x, y - h / 2 - t - 0.005, z + 0.04, fr, {tex: 'paint'}));
    if (o.brackets) for (const sx of [-1, 1]) out.push(md(PR_BRACKET, 0.07, x + sx * (w / 2 - 0.08), y - h / 2 - t - 0.09, z + 0.05, fr, {tex: 'paint'})); }
  if (o.shutters) for (const sx of [-1, 1]) { const shx = x + sx * (w / 2 + t + w * 0.23);
    out.push(b(w * 0.44, h + t, 0.05, shx, y, z + 0.02, o.shutters, {tex: 'siding'}));
    for (let i = 0; i < 5; i++) out.push(b(w * 0.34, 0.028, 0.024, shx, y - h * 0.38 + i * h * 0.19, z + 0.05, o.shutters, {tex: 'siding'}));
    out.push(b(w * 0.44, 0.05, 0.06, shx, y + h / 2, z + 0.03, o.shutters, {tex: 'siding'}), b(w * 0.44, 0.05, 0.06, shx, y - h / 2, z + 0.03, o.shutters, {tex: 'siding'}),
      tb([[0, 0, 0], [0.05, 0.04, 0.06], [0.07, 0.12, 0.05]], 0.018, shx + sx * w * 0.2, y - h * 0.42, z + 0.05, '#2b2d36', {m: 0.5})); }
  const fl = o.boxes === true ? '#c2463d' : o.boxes;
  if (fl) { const by = y - h / 2 - t - 0.16; out.push(b(w * 0.98, 0.2, 0.26, x, by, z + 0.16, '#6b4327', {tex: 'wood'}), b(w * 1.02, 0.05, 0.28, x, by + 0.11, z + 0.16, '#4a3020', {tex: 'wood'}),
    b(w * 0.9, 0.06, 0.2, x, by + 0.12, z + 0.15, '#3a2f24'));
    for (let i = 0; i < 6; i++) { const px = x - w * 0.36 + i * w * 0.15 + (i % 2) * 0.02; out.push(bl(0.075, px, by + 0.2, z + 0.13 + (i % 2) * 0.07, '#3f7d46', {sd: 3 + i, am: 0.25}),
      sp(0.05, 0.05, 0.05, px, by + 0.27, z + 0.15 + (i % 2) * 0.06, i % 2 ? fl : i % 3 ? '#f4d35e' : '#f2a7c3'), sp(0.03, 0.03, 0.03, px + 0.04, by + 0.33, z + 0.13 + (i % 2) * 0.05, shade(fl, 0.85)));
      out.push(bl(0.05, px + 0.05, by + 0.12, z + 0.24, '#57995a', {sd: 20 + i, am: 0.3}, 0.6)); } }
  if (o.awning) { const [a, bc] = o.awning, aw = w + 0.5, n = Math.max(4, Math.round(w / 0.28));
    for (let i = 0; i < n; i++) out.push(b(aw / n + 0.006, 0.035, 0.62, x - aw / 2 + (i + 0.5) * aw / n, y + h / 2 + t + 0.34, z + 0.3, i % 2 ? a : bc, {r: [0.5, 0, 0], tex: 'paint'}));
    for (let i = 0; i < n; i++) out.push(b(aw / n + 0.004, 0.1, 0.02, x - aw / 2 + (i + 0.5) * aw / n, y + h / 2 + t + 0.14, z + 0.58, i % 2 ? a : bc, {tex: 'paint'}));
    for (const sx of [-1, 1]) out.push(tb([[0, 0, 0], [0, -0.05, 0.22], [0, -0.28, 0.32]], 0.02, x + sx * (aw / 2 - 0.05), y + h / 2 + t + 0.4, z + 0.02, '#2b2d36', {m: 0.5}));
    out.push(md(PR_BRACKET, 0.06, x - aw / 2 + 0.03, y + h / 2 + t + 0.05, z + 0.06, '#2b2d36', {r: [0, 0, 0]}), md(PR_BRACKET, 0.06, x + aw / 2 - 0.03, y + h / 2 + t + 0.05, z + 0.06, '#2b2d36')); }
  if (o.rail) { const ry = y - h / 2 - t, bw = w + 0.36; out.push(b(bw, 0.05, 0.05, x, ry + 0.62, z + 0.2, '#2b2d36', {m: 0.5}), b(bw, 0.04, 0.04, x, ry + 0.1, z + 0.2, '#2b2d36', {m: 0.5}));
    for (let i = 0; i <= Math.round(bw / 0.13); i++) out.push(cy(0.016, 0.56, x - bw / 2 + i * (bw / Math.round(bw / 0.13)), ry + 0.36, z + 0.2, '#2b2d36', {m: 0.5}));
    out.push(b(bw + 0.06, 0.09, 0.16, x, ry + 0.02, z + 0.14, '#6b4327', {tex: 'wood'})); }
  return out;
}
/** three-facet projecting bay window (ground floor). Fronts +z at z; returns parts including its own little roof. */
export function bayWindow(x: number, z: number, w: number, h: number, o: WinO & {roof?: string; wall?: string; wallTex?: Tex; sideWin?: boolean} = {}): Part[] {
  const out: Part[] = [], d = 0.5, fr = o.frame ?? '#f1ede4', wall = o.wall ?? '#e8d5b0';
  out.push(b(w, h, d, x, h / 2, z - d / 2 + 0.05, wall, {tex: o.wallTex ?? 'stucco', bv: 0.02}));
  out.push(...windowUnit(x, h * 0.58, z + 0.02, w * 0.5, h * 0.62, {...o, sill: false, recess: 0.12}));
  for (const sx of [-1, 1]) out.push(...place(windowUnit(0, h * 0.58, 0, w * 0.28, h * 0.62, {...o, sill: false, recess: 0.12}), (p) => [x + sx * (w / 2 - 0.02) + sx * p[2], p[1], z - d / 2 + 0.05 - sx * p[0]], (r) => [r[0], r[1] + sx * H, r[2]]));
  out.push(md(PR_SILL, w + 0.2, x, 0.06, z + 0.02, fr, {tex: 'paint'}), b(w + 0.3, 0.08, d + 0.1, x, 0.04, z - d / 2 + 0.05, '#8d8f96', {tex: 'stone'}));
  if (o.roof) out.push(md(roofPts([[-w / 2 - 0.15, 0], [0, 0.35], [w / 2 + 0.15, 0]], 0.05), d + 0.12, x, h + 0.02, z - d / 2 + 0.05, o.roof, {tex: 'roof', sm: true}), b(0.14, 0.06, d + 0.16, x, h + 0.38, z - d / 2 + 0.05, '#4a3a3a'));
  return out;
}

// ---------- doors ----------
export type DoorO = {kind?: 'rect' | 'arch' | 'lancet'; frame?: string; knob?: string; step?: boolean; canopy?: 'hood' | 'gable' | 'flat' | false | string;
  transom?: boolean; fanlight?: boolean; sidelights?: boolean; panels?: number; lamp?: boolean; number?: string; plate?: string; mailSlot?: boolean; w?: number; h?: number; color?: string; x?: number};
/** a door with depth: proud frame, recessed panelled leaf, hardware, fanlight, sidelights, steps, canopy, lamps, number plaque. */
export function doorUnit(x: number, z: number, w: number, h: number, color: string, o: DoorO = {}): Part[] {
  const fr = o.frame ?? '#f1ede4', k = o.kind ?? 'rect', t = 0.09, out: Part[] = [], dv = 0.08;
  // canopy may be a kind ('hood'|'gable'|'flat') or a colour string (legacy API = hood canopy of that colour)
  const canK = o.canopy && typeof o.canopy === 'string' && (o.canopy === 'hood' || o.canopy === 'gable' || o.canopy === 'flat') ? o.canopy : o.canopy ? 'hood' : false;
  const canC = typeof o.canopy === 'string' && o.canopy.startsWith('#') ? o.canopy : o.plate ?? '#4a3a3a';
  out.push(b(t, h + t, 0.18, x - w / 2 - t / 2, (h + t) / 2, z, fr, {tex: 'paint'}), b(t, h + t, 0.18, x + w / 2 + t / 2, (h + t) / 2, z, fr, {tex: 'paint'}), b(w + t * 2, t, 0.18, x, h + t / 2, z, fr, {tex: 'paint'}));
  out.push(xp(k, w, h, 0.1, x, h / 2, z - dv + 0.05, color, {tex: 'wood'}));
  const ph = k === 'arch' ? h * 0.3 : h * 0.34, pw = w * 0.3;
  for (let i = 0; i < (o.panels ?? 2); i++) for (const px of [x - w * 0.24, x + w * 0.24]) out.push(xp('rect', pw, ph, 0.035, px, h * (0.75 - i * 0.45), z - dv + 0.09, shade(color, 0.88), {tex: 'wood'}), xp('rect', pw + 0.06, ph + 0.06, 0.015, px, h * (0.75 - i * 0.45), z - dv + 0.075, shade(color, 0.7), {tex: 'wood'}));
  out.push(sp(0.045, 0.045, 0.045, x + w * 0.38, h * 0.48, z - dv + 0.12, o.knob ?? '#d9a83c', {m: 0.8}), b(0.09, 0.035, 0.02, x + w * 0.38, h * 0.48 - 0.07, z - dv + 0.12, o.knob ?? '#d9a83c', {m: 0.8}));
  out.push(xp('rect', 0.06, 0.12, 0.02, x - w * 0.3, h * 0.55, z - dv + 0.12, '#a8893c', {m: 0.8}));   // knocker plate
  if (o.mailSlot !== false) out.push(b(0.18, 0.045, 0.02, x + w * 0.05, h * 0.66, z - dv + 0.115, '#2b2d36', {m: 0.6}));
  if (o.number) out.push(xp('round', 0.12, 0.15, 0.03, x - w * 0.32, h * 0.78, z + 0.02, '#2b3148', {tx: o.number, tc: '#f4ead8', tf: 'bold 64px sans-serif'}));
  if (o.fanlight || o.transom) { const fy = h + t * 1.3, fk = k === 'arch' ? 'arch' : 'rect';
    out.push({k: 'x', d: [w * 0.94, h * 0.22, 0.14], p: [x, fy, z], c: fr, sh: fk, hole: [w * 0.8, h * 0.17, fk], tex: 'paint'} as Part);
    out.push(xp(fk, w * 0.8, h * 0.17, 0.04, x, fy, z - dv + 0.03, '#ffd98a', {e: 0.85}));
    for (let i = 0; i < 5; i++) { const a = Math.PI * (0.15 + 0.7 * (i / 4)); out.push(b(0.02, h * 0.15, 0.03, x + Math.cos(a) * w * 0.22, fy - h * 0.02 + Math.sin(a) * h * 0.07, z - dv + 0.06, fr, {r: [0, 0, a - H]})); } }
  if (o.sidelights) for (const sx of [-1, 1]) { const lx = x + sx * (w / 2 + t + 0.16); out.push(b(0.22, h, 0.16, lx, h / 2, z, fr, {tex: 'paint'}), xp('rect', 0.14, h * 0.8, 0.03, lx, h * 0.52, z - dv + 0.04, '#a9cfe8', {o: 0.8, m: 0.2}));
    for (let j = 1; j < 3; j++) out.push(b(0.13, 0.02, 0.04, lx, h * 0.52 + (j - 1.5) * h * 0.26, z - dv + 0.06, fr)); }
  if (o.step !== false) { out.push(md(PR_STEP, w + 0.7, x, 0.09, z + 0.3, '#8d8f96', {tex: 'stone'}), md(PR_STEP, w + 0.5, x, 0.26, z + 0.12, '#9a9ca4', {tex: 'stone'}));
    out.push(b(w + 0.4, 0.035, 0.4, x, 0.36, z + 0.02, '#3a2f2a', {tex: 'carpet'})); }
  if (canK === 'hood' || canK === 'flat') { out.push(md(canK === 'hood' ? PR_CORNICE : [[-0.1, 0], [0.3, 0], [0.3, 0.06], [-0.1, 0.06]], w + 0.9, x, h + (o.fanlight ? 0.62 : 0.14), z + 0.1, canC, {tex: 'roof'}));
    for (const sx of [-1, 1]) out.push(md(PR_BRACKET, 0.08, x + sx * (w / 2 + 0.3), h + (o.fanlight ? 0.62 : 0.14) - 0.28, z + 0.14, canC, {tex: 'wood'})); }
  if (canK === 'gable') { const cy0 = h + (o.fanlight ? 0.75 : 0.2); out.push(md(roofPts([[-w / 2 - 0.5, 0], [0, 0.5], [w / 2 + 0.5, 0]], 0.05), 1.15, x, cy0, z + 0.28, canC, {tex: 'roof', sm: true}));
    for (const sx of [-1, 1]) out.push(...turnedLeg(x + sx * (w / 2 + 0.42), z + 0.72, cy0, 0.05, '#f1ede4')); }
  if (o.lamp) for (const sx of [-1, 1]) { const lx = x + sx * (w / 2 + 0.5); out.push(lt('hat', 0.1, 0.08, lx, h * 0.82, z + 0.08, '#2b2d36', {m: 0.5}), xp('hex', 0.14, 0.2, 0.14, lx, h * 0.74, z + 0.08, '#ffd27a', {e: 2}), cy(0.02, 0.08, lx, h * 0.86, z + 0.06, '#2b2d36', {m: 0.5})); }
  return out;
}

// ---------- roofs, chimneys, gutters ----------
/** gable roof assembly: solid slab with thickness + overhangs, ridge caps, fascia, gutters + downpipes, dormers, attic window, chimney.
 *  ridgeDir 'z' = ridge along z (gable ends face ±x); 'x' = ridge along x (gable face looks at +z, Tudor style). */
export function gableRoof(w: number, rh: number, d: number, color: string, o: {tex?: Tex; ridge?: string; gutters?: string | false; dormers?: number; dormerWall?: string; dormerWin?: WinO; attic?: boolean; chimney?: string; chimneyX?: number; barge?: string; finial?: boolean; wallH?: number; ridgeDir?: 'x' | 'z'} = {}): Part[] {
  const out: Part[] = [], ovX = 0.3, ovZ = 0.24, tex = o.tex ?? 'roof', y0 = o.wallH ?? 0;
  const alongZ = (o.ridgeDir ?? 'z') === 'z';
  const A = alongZ ? w : d, Rn = alongZ ? d : w, ovA = alongZ ? ovX : ovZ, ovR = alongZ ? ovZ : ovX;
  const W = A / 2 + ovA, slope = Math.atan2(rh, A / 2), capC = o.ridge ?? shade(color, 0.72), barge = o.barge ?? shade(color, 0.6);
  // slab: profile across the gable (perp to ridge), extruded along the ridge
  out.push(md(roofPts([[-W, 0], [0, rh], [W, 0]], 0.09), Rn + ovR * 2, 0, y0, 0, color, {tex, sm: true, r: alongZ ? [0, H, 0] : [0, 0, 0]}));
  // ridge cap slats (run along the ridge)
  const rl = Rn + ovR * 2 + 0.1;
  if (alongZ) out.push(b(0.16, 0.045, rl, 0.055 * Math.cos(slope), y0 + rh + 0.055 * Math.sin(slope) + 0.02, 0, capC, {r: [0, 0, -slope], tex}), b(0.16, 0.045, rl, -0.055 * Math.cos(slope), y0 + rh + 0.055 * Math.sin(slope) + 0.02, 0, capC, {r: [0, 0, slope], tex}));
  else out.push(b(rl, 0.045, 0.16, 0, y0 + rh + 0.055 * Math.sin(slope) + 0.02, 0.055 * Math.cos(slope), capC, {r: [slope, 0, 0], tex}), b(rl, 0.045, 0.16, 0, y0 + rh + 0.055 * Math.sin(slope) + 0.02, -0.055 * Math.cos(slope), capC, {r: [-slope, 0, 0], tex}));
  if (o.finial) out.push(lt('pawn', 0.09, 0.3, 0, y0 + rh + 0.05, 0, capC), sp(0.05, 0.07, 0.05, 0, y0 + rh + 0.38, 0, '#d9a83c', {m: 0.7}));
  // fascia + gutters along the eaves (parallel to the ridge)
  for (const sA of [-1, 1]) { const eave = sA * (Rn / 2 + ovR - 0.02), gz = alongZ ? eave : undefined, gx = alongZ ? undefined : sA * (Rn / 2 + ovR - 0.02);
    const fascia: Part = alongZ ? md([[-0.025, 0], [0.025, 0], [0.025, 0.14], [-0.025, 0.14]], A + ovA * 2, 0, y0 - 0.12, gz!, barge, {tex: 'paint'}) : md([[-0.025, 0], [0.025, 0], [0.025, 0.14], [-0.025, 0.14]], A + ovA * 2, gx!, y0 - 0.12, 0, barge, {r: [0, H, 0], tex: 'paint'});
    out.push(fascia);
    if (o.gutters !== false) { out.push(...(alongZ ? [md(PR_GUTTER, A + ovA * 2, 0, y0 - 0.18, sA * (Rn / 2 + ovR + 0.03), o.gutters ?? '#4a4f5c', {m: 0.6})] : [md(PR_GUTTER, A + ovA * 2, sA * (Rn / 2 + ovR + 0.03), y0 - 0.18, 0, o.gutters ?? '#4a4f5c', {r: [0, H, 0], m: 0.6})]));
      for (const sX of [-1, 1]) { const px = alongZ ? sX * (A / 2 - 0.18) : sA * (Rn / 2 + ovR + 0.045), pz = alongZ ? sA * (Rn / 2 + ovR + 0.045) : sX * (A / 2 - 0.18);
        const gy = y0 - 0.16;   // downpipe hugs the wall face: gutter → ground with an elbow shoe
        out.push(cy(0.042, gy - 0.12, px, gy / 2 + 0.06, pz, o.gutters ?? '#4a4f5c', {m: 0.6}), tb([[0, 0, 0], [0, -0.07, 0.07], [0, -0.12, 0.09]], 0.045, px, 0.14, pz, o.gutters ?? '#4a4f5c', {m: 0.6})); } } }
  // bargeboards along the sloped edges of the gable ends
  if (o.barge) { const bs = Math.hypot(rh, Rn / 2 + ovR), bsl = Math.atan2(rh, Rn / 2 + ovR);
    for (const sA of [-1, 1]) for (const sR of [-1, 1]) out.push(...(alongZ ? [b(0.05, 0.14, bs + 0.1, sA * (A / 2 + ovA + 0.02), y0 + rh / 2 - 0.05, sR * (Rn / 4 + ovR / 2), barge, {r: [sR * bsl, 0, 0], tex: 'paint'})]
      : [b(bs + 0.1, 0.14, 0.05, sR * (Rn / 4 + ovR / 2), y0 + rh / 2 - 0.05, sA * (A / 2 + ovA + 0.02), barge, {r: [0, 0, -sR * bsl], tex: 'paint'})])); }
  // dormers on the front slope (ridge-along-z only)
  if (o.dormers && alongZ) for (let i = 0; i < o.dormers; i++) { const n = o.dormers!, dx = n === 1 ? 0 : (i - (n - 1) / 2) * (w / (n + 0.4)), dh = 0.85, dw = 0.85;
    const frac = Math.max(0.18, Math.min(0.55, 1 - Math.abs(dx) / (A / 2 + 0.001) - 0.22)), ySlope = y0 + rh * frac, zPos = d * 0.14;
    out.push(b(dw, dh, dw, dx, ySlope + dh / 2, zPos, o.dormerWall ?? '#e8d5b0', {tex: 'stucco', bv: 0.01}));
    out.push(md(roofPts([[-dw / 2 - 0.1, 0], [0, dh * 0.55], [dw / 2 + 0.1, 0]], 0.05), dw + 0.15, dx, ySlope + dh, zPos, color, {tex, sm: true}));
    out.push(...windowUnit(dx, ySlope + dh * 0.45, zPos + dw / 2 + 0.005, dw * 0.5, dh * 0.55, o.dormerWin ?? {lit: true, recess: 0.06, sill: false}));
    out.push(b(dw + 0.1, 0.07, dw + 0.1, dx, ySlope - 0.02, zPos, o.dormerWall ?? '#e8d5b0', {tex: 'paint'})); }
  // attic window in the gable face (ridge-along-x → the front face; else the ±x end when sides are shown)
  if (o.attic) { if (!alongZ) out.push(...windowUnit(0, y0 + rh * 0.42, d / 2 + ovZ - 0.12, 0.5, 0.5, {kind: 'circle', lit: true, recess: 0.05, sill: false, frame: barge}));
    else for (const sX of [-1, 1]) out.push(...place(windowUnit(0, y0 + rh * 0.42, 0, 0.5, 0.5, {kind: 'circle', lit: true, recess: 0.05, sill: false, frame: barge}), (p) => [sX * (w / 2 + ovX - 0.12) + sX * p[2], p[1], -p[0]], (r2) => [r2[0], r2[1] + sX * H, r2[2]])); }
  if (o.chimney) { const cx = o.chimneyX ?? w * 0.28, ch = rh + 0.8, baseY = y0 + rh * Math.max(0.15, 1 - Math.abs(cx) / (A / 2 + 0.001));
    out.push(b(0.52, ch, 0.52, cx, baseY + ch / 2, -d * 0.12, o.chimney, {tex: 'brick', uvs: 1.6}), b(0.64, 0.1, 0.64, cx, baseY + ch - 0.06, -d * 0.12, '#4a4f5c'), b(0.56, 0.08, 0.56, cx, baseY + ch + 0.02, -d * 0.12, '#5a5c66', {tex: 'stone'}), lt('column', 0.11, 0.3, cx - 0.1, baseY + ch + 0.06, -d * 0.12, '#b65c3e', {tex: 'terracotta'}), lt('column', 0.11, 0.3, cx + 0.12, baseY + ch + 0.06, -d * 0.12 + 0.1, '#b65c3e', {tex: 'terracotta'})); }
  return out;
}
/** mansard roof: steep lower slope + shallow top, iron cresting optional. Ridge along z. */
export function mansardRoof(w: number, rh: number, d: number, color: string, o: {tex?: Tex; crest?: boolean; dormers?: number; wallH?: number; trim?: string} = {}): Part[] {
  const out: Part[] = [], W = w / 2 + 0.22, y0 = o.wallH ?? 0, trim = o.trim ?? '#2b2d36';
  out.push(md(roofPts([[-W, 0], [-W * 0.62, rh * 0.52], [-W * 0.3, rh], [W * 0.3, rh], [W * 0.62, rh * 0.52], [W, 0]], 0.09), d + 0.3, 0, y0, 0, color, {tex: o.tex ?? 'roof', sm: true, r: [0, H, 0]}));
  out.push(md(roofPts([[-w * 0.3, -0.001], [w * 0.3, -0.001]], 0.07), d + 0.3, 0, y0 + rh + 0.02, 0, shade(color, 0.8), {tex: o.tex ?? 'roof', r: [0, H, 0]}));
  if (o.crest) { for (let i = 0; i < 9; i++) { const x = -w * 0.28 + i * w * 0.07; out.push(to(0.075, 0.016, x, y0 + rh + 0.14, 0, trim, {r: [H, 0, 0], m: 0.5}, Math.PI)); }
    out.push(b(w * 0.6, 0.02, 0.02, 0, y0 + rh + 0.07, 0, trim, {m: 0.5})); }
  if (o.dormers) for (let i = 0; i < o.dormers; i++) { const n = o.dormers!, dx = n === 1 ? 0 : (i - (n - 1) / 2) * (w / (n + 0.3)), yS = y0 + rh * 0.3;
    out.push(b(0.75, 0.75, 0.5, dx, yS + 0.375, d * 0.18, '#8a8f9c', {tex: 'siding'}), md(roofPts([[-0.45, 0], [0, 0.4], [0.45, 0]], 0.05), 0.6, dx, yS + 0.78, d * 0.18, shade(color, 0.9), {tex: 'roof', sm: true}),
      ...windowUnit(dx, yS + 0.4, d * 0.18 + 0.26, 0.4, 0.5, {lit: true, recess: 0.05, sill: false})); }
  return out;
}
/** Dutch (Amsterdam) stepped gable on the front face: stacked courses with coping + finial. Base at y0. */
export function dutchGable(w: number, hGable: number, d: number, wall: string, o: {trim?: string; steps?: number; win?: WinO; wallTex?: Tex; y0?: number} = {}): Part[] {
  const out: Part[] = [], steps = o.steps ?? 5, trim = o.trim ?? '#f1ede4', stepH = hGable / (steps + 0.6), y0 = o.y0 ?? 0;
  for (let i = 0; i <= steps; i++) { const sw = w * (1 - (i / steps) * 0.72); out.push(b(sw, stepH, d * 0.96, 0, y0 + stepH * i + stepH / 2, 0, wall, {tex: o.wallTex ?? 'brick2', bv: 0.015}));
    out.push(md(PR_COPING, sw + 0.1, 0, y0 + stepH * (i + 1) - 0.02, d * 0.5 + 0.02, trim, {tex: 'paint'}), md(PR_COPING, sw + 0.1, 0, y0 + stepH * (i + 1) - 0.02, -d * 0.5 - 0.02, trim, {tex: 'paint'})); }
  out.push(md(PR_COPING, w * 0.28, 0, y0 + hGable + 0.06, d * 0.5, trim, {tex: 'paint'}));
  out.push(lt('vase', 0.14, 0.3, 0, y0 + hGable + 0.1, 0, trim, {tex: 'paint'}), sp(0.06, 0.06, 0.06, 0, y0 + hGable + 0.44, 0, '#d9a83c', {m: 0.6}));
  if (o.win) out.push(...windowUnit(0, y0 + hGable * 0.5, d * 0.49, o.win.kind === 'circle' ? 0.5 : 0.55, o.win.kind === 'circle' ? 0.5 : 0.7, o.win));
  // pulley beam (traditional hoisting beam at the top)
  out.push(b(0.12, 0.12, 0.9, 0.18, y0 + hGable + 0.28, d * 0.5 + 0.35, '#4a3020', {tex: 'wood'}), sp(0.05, 0.05, 0.05, 0.18, y0 + hGable + 0.28, d * 0.5 + 0.82, '#2b2d36', {m: 0.5}));
  return out;
}

// ---------- fences / walls / hedges ----------
export function fenceRun(kind: 'picket' | 'iron' | 'post' | 'stone', len: number, c = '*', o: {h?: number; caps?: boolean; posts?: string} = {}): Part[] {
  const out: Part[] = [], h = o.h ?? 1.0, posts = o.posts ?? WD2c;
  if (kind === 'stone') return [...stoneCourse(len, h, 0.35, 5, c === '*' ? '#8d8f96' : c), md(PR_COPING, len, 0, h + 0.03, 0, '#9a9ca4', {tex: 'stone'})];
  const n = Math.round(len / 0.26);
  if (kind === 'picket') { for (let i = 0; i <= n; i++) { const x = -len / 2 + i * (len / n); out.push(b(0.09, h, 0.035, x, h / 2 + 0.04, 0, c, {bv: 0.008, tex: 'paint'}), cn(0.05, 0.14, x, h + 0.1, 0, c, {}, 4)); }
    for (const y of [h * 0.25, h * 0.75]) out.push(b(len, 0.07, 0.04, 0, y, -0.045, c, {tex: 'paint'}));
    for (const x of [-len / 2 + 0.08, len / 2 - 0.08]) out.push(b(0.14, h + 0.18, 0.14, x, (h + 0.18) / 2, 0, posts, {tex: 'wood'}), ...(o.caps ? [xp('gable', 0.2, 0.14, 0.2, x, h + 0.24, 0, posts, {tex: 'wood'})] : [b(0.18, 0.05, 0.18, x, h + 0.21, 0, posts, {tex: 'wood'})])); }
  else if (kind === 'iron') { const bays = Math.max(1, Math.round(len / 1.1));
    for (let i = 0; i <= bays; i++) { const x = -len / 2 + i * (len / bays); out.push(lt('post', 0.06, h + 0.3, x, 0, 0, '#2b2d36', {m: 0.5}), sp(0.055, 0.05, 0.055, x, h + 0.32, 0, '#2b2d36', {m: 0.5}), b(0.16, 0.05, 0.16, x, 0.04, 0, '#2b2d36', {m: 0.5})); }
    for (const y of [h * 0.12, h * 0.55, h * 0.92]) out.push(b(len, 0.035, 0.035, 0, y, 0, '#2b2d36', {m: 0.5}));
    for (let i = 0; i < n; i++) { const x = -len / 2 + 0.13 + i * (len / n); out.push(cy(0.014, h * 0.8, x, h * 0.5, 0, '#2b2d36', {m: 0.5}), cn(0.025, 0.1, x, h * 0.94, 0, '#2b2d36', {m: 0.5}, 4));
      if (i % 4 === 0) out.push(to(0.07, 0.012, x + 0.07, h * 0.72, 0, '#2b2d36', {m: 0.5}, Math.PI)); } }
  else { for (let i = 0; i <= n; i++) { const x = -len / 2 + i * (len / n); out.push(b(0.1, h, 0.06, x, h / 2, 0, c, {bv: 0.01, tex: 'wood'})); }
    out.push(b(len, 0.12, 0.05, 0, h * 0.75, 0, c, {tex: 'wood'}), b(len, 0.06, 0.12, 0, h * 0.75, 0.04, c, {tex: 'wood'}));
    for (const x of [-len / 2 + 0.1, len / 2 - 0.1]) out.push(b(0.16, h + 0.2, 0.16, x, (h + 0.2) / 2, 0, posts, {tex: 'wood'})); }
  return out;
}
const WD2c = '#6b4327';
export function hedgeRun(len: number, h = 0.85, c = '*', seed = 3, flowers?: string): Part[] {
  const out: Part[] = [], r = rand(seed);
  out.push(b(len, h * 0.62, 0.6, 0, h * 0.31, 0, c, {tex: 'hedge', bv: 0.08, sm: true}));
  for (let i = 0; i < Math.round(len / 0.4); i++) { const x = -len / 2 + 0.2 + i * 0.4; out.push(bl(0.28 + r() * 0.08, x, h * 0.68, (r() - 0.5) * 0.2, c, {sd: seed * 10 + i, am: 0.18, tex: 'hedge'}, 0.7)); }
  if (flowers) for (let i = 0; i < Math.round(len / 0.5); i++) { const x = -len / 2 + 0.25 + i * 0.5 + r() * 0.2; out.push(sp(0.035, 0.035, 0.035, x, h * 0.85, 0.28 + r() * 0.06, r() < 0.5 ? flowers : '#f4ead8')); }
  return out;
}

// ---------- shopfront ----------
/** ground-floor shop: fascia + sign, display windows with recessed interior, pilasters, stall riser, optional awning + hanging sign. */
export function shopfront(w: number, zf: number, o: {h?: number; color?: string; frame?: string; sign?: string; signText?: string; awning?: [string, string] | false; hanging?: string; lamps?: boolean; door?: 'center' | 'left' | 'right'; interior?: string; goods?: 'cafe' | 'bakery' | 'books' | 'flowers' | 'market'} = {}): Part[] {
  const out: Part[] = [], h = o.h ?? 2.4, fr = o.frame ?? '#d9a83c', col = o.color ?? '#3f6a4a';
  out.push(b(w, 0.6, 0.14, 0, h + 0.32, zf + 0.05, col, {tex: 'paint'}));
  out.push(b(w - 0.1, 0.4, 0.05, 0, h + 0.32, zf + 0.14, o.sign ?? '#2b3148', {tx: o.signText ?? 'SHOP', tc: '#f4ead8', tf: 'bold 54px sans-serif'}));
  out.push(md(PR_CORNICE, w, 0, h + 0.66, zf + 0.03, o.sign ?? '#f4ead8', {tex: 'paint'}));
  for (let i = 0; i < 5; i++) out.push(md(PR_BRACKET, 0.09, -w / 2 + 0.2 + i * (w - 0.4) / 4, h + 0.16, zf + 0.06, '#d9a83c', {tex: 'paint'}));
  for (const sx of [-1, 1]) out.push(b(0.2, h, 0.16, sx * (w / 2 - 0.1), h / 2, zf + 0.04, fr, {tex: 'paint'}), b(0.26, 0.12, 0.2, sx * (w / 2 - 0.1), h - 0.06, zf + 0.06, '#a8893c', {tex: 'wood'}), b(0.26, 0.12, 0.2, sx * (w / 2 - 0.1), 0.08, zf + 0.06, '#a8893c', {tex: 'wood'}));
  const winW = o.door === 'center' ? (w - 0.4 - 1.0) / 2 : w - 0.4 - (o.door === 'left' || o.door === 'right' ? 1.0 : 0);
  const dw = 0.95, dx = o.door === 'left' ? -w / 2 + 0.2 + dw / 2 : o.door === 'right' ? w / 2 - 0.2 - dw / 2 : 0;
  const winXs: number[] = o.door === 'center' ? [dx - dw / 2 - winW / 2 - 0.05, dx + dw / 2 + winW / 2 + 0.05] : o.door === 'left' ? [dx + dw / 2 + 0.08 + winW / 2] : o.door === 'right' ? [dx - dw / 2 - 0.08 - winW / 2] : [dx - dw / 2 - 0.1 - winW / 2, dx + dw / 2 + 0.1 + winW / 2];
  for (const wx of winXs) { out.push(b(winW, h - 0.85, 0.1, wx, (h + 0.85) / 2 - 0.02, zf + 0.02, fr, {tex: 'paint'}));
    out.push(b(winW - 0.14, h - 1.05, 0.12, wx, (h + 0.85) / 2 - 0.02, zf + 0.04, o.interior ?? '#1f1a16', {e: 0.22}));
    out.push(xp('rect', winW - 0.16, h - 1.0, 0.04, wx, (h + 0.85) / 2 - 0.02, zf + 0.11, '#9fd0e8', {o: 0.5, m: 0.2}));
    out.push(b(winW - 0.1, 0.05, 0.12, wx, h - 0.12, zf + 0.02, fr, {tex: 'paint'}), b(0.05, h - 1.0, 0.12, wx, (h + 0.85) / 2 - 0.02, zf + 0.04, fr, {tex: 'paint'}));
    out.push(b(winW - 0.2, 0.55, 0.12, wx, 0.42, zf + 0.03, '#4a3020', {tex: 'planks'}), b(winW - 0.3, 0.03, 0.03, wx, 0.56, zf + 0.1, '#d9a83c'));
    out.push(md(PR_SILL, winW + 0.1, wx, 0.82, zf + 0.05, fr, {tex: 'paint'}));
    if (o.goods === 'bakery' || o.goods === 'market') { for (let i = 0; i < 4; i++) out.push(bl(0.09, wx - winW / 2 + 0.25 + i * (winW / 4), 0.95, zf + 0.05, ['#e9a13a', '#c2463d', '#8bbf3f', '#e8c89a'][i % 4], {sd: i, am: 0.08})); }
    if (o.goods === 'books') { for (let i = 0; i < 6; i++) out.push(b(0.1, 0.16, 0.18, wx - winW / 2 + 0.18 + i * 0.15, 0.95, zf + 0.05, ['#c2463d', '#3a6fb8', '#e9b73f', '#3f9a8c', '#7b5ac4'][i % 5], {r: [0, (i % 2) * 0.15, (i % 3 - 1) * 0.08]})); }
    if (o.goods === 'flowers') for (let i = 0; i < 5; i++) out.push(sp(0.06, 0.06, 0.06, wx - winW / 2 + 0.2 + i * (winW / 5), 0.95, zf + 0.05, ['#f2a7c3', '#f4d35e', '#e8436a'][i % 3])); }
  out.push(...doorUnit(dx, zf + 0.02, dw, 2.05, '#5a3a24', {kind: 'rect', frame: fr, step: true, panels: 2, mailSlot: true}));
  if (o.awning) { const [a, bc] = o.awning, aw = w + 0.3, n = Math.round(aw / 0.3);
    for (let i = 0; i < n; i++) out.push(b(aw / n + 0.006, 0.035, 0.85, -aw / 2 + (i + 0.5) * aw / n, h + 0.06, zf + 0.42, i % 2 ? a : bc, {r: [0.55, 0, 0], tex: 'paint'}));
    for (let i = 0; i < n; i++) out.push(b(aw / n + 0.004, 0.12, 0.02, -aw / 2 + (i + 0.5) * aw / n, h - 0.14, zf + 0.8, i % 2 ? a : bc, {tex: 'paint'}));
    for (const sx of [-1, 1]) out.push(tb([[0, 0, 0], [0, -0.1, 0.3], [0, -0.35, 0.42]], 0.022, sx * (aw / 2 - 0.06), h + 0.15, zf + 0.05, '#2b2d36', {m: 0.5})); }
  if (o.hanging) { out.push(b(0.5, 0.04, 0.04, w / 2 - 0.12, h - 0.5, zf + 0.35, '#2b2d36', {m: 0.5}), cy(0.02, 0.16, w / 2 - 0.12, h - 0.6, zf + 0.55, '#2b2d36', {m: 0.5}));
    out.push(b(0.4, 0.55, 0.05, w / 2 - 0.12, h - 0.95, zf + 0.55, o.hanging, {r: [0, Math.PI / 2, 0], tx: o.signText ?? '', tc: '#f4ead8', tf: 'bold 52px sans-serif'})); }
  if (o.lamps !== false) for (const sx of [-1, 1]) { const lx = sx * (w / 2 - 0.35); out.push(cy(0.025, 0.2, lx, h - 0.35, zf + 0.1, '#2b2d36', {m: 0.5}), lt('hat', 0.12, 0.1, lx, h - 0.5, zf + 0.1, '#2b2d36', {m: 0.5}), xp('hex', 0.17, 0.24, 0.17, lx, h - 0.62, zf + 0.1, '#ffd27a', {e: 2.2})); }
  return out;
}

// ---------- timber framing (Tudor) ----------
/** timbers for the front/back faces: posts, rails, diagonal braces; jettied upper floor supported by corbels. */
export function timberFrame(w: number, h: number, d: number, floors: number, tbC: string, o: {jetty?: number; nogging?: string} = {}): Part[] {
  const out: Part[] = [], t = 0.12, j = o.jetty ?? 0;
  const zs: [number, number][] = [[d / 2 + j * 0 + 0.03, 0], [-d / 2 - 0.03, Math.PI]];
  for (const [zz] of zs) { const n = Math.max(2, Math.round(w / 0.95));
    for (let i = 0; i <= n; i++) out.push(b(t, h, 0.07, -w / 2 + i * (w / n), h / 2, zz, tbC, {tex: 'wood'}));
    for (let f = 0; f <= floors; f++) out.push(b(w, t, 0.07, 0, (h / floors) * f + 0.1, zz, tbC, {tex: 'wood'}));
    for (let i = 0; i < n; i++) if ((i % 2 === 0)) out.push(b(0.09, 1.15, 0.06, -w / 2 + (i + 0.5) * (w / n), h * 0.62, zz, tbC, {tex: 'wood', r: [0, 0, (i % 4 === 0 ? 0.62 : -0.62)]})); }
  if (j > 0) { out.push(b(w + j * 2, 0.16, d + j * 2, 0, h / floors + 0.08, 0, tbC, {tex: 'wood'}));
    for (let i = 0; i < 6; i++) { const x = -w / 2 + 0.3 + i * (w - 0.6) / 5; out.push(md(PR_BRACKET, 0.12, x, h / floors - 0.45, d / 2 + j + 0.05, tbC, {tex: 'wood'}), md(PR_BRACKET, 0.12, x, h / floors - 0.45, -d / 2 - j - 0.05, tbC, {tex: 'wood'})); } }
  return out;
}

// ---------- building ----------
export type BldgO = {w: number; h: number; d: number; wall: string; wallTex?: Tex; accent?: string; roof?: string; roofTex?: Tex; roofKind?: 'gable' | 'hip' | 'mansard' | 'dutch' | 'flat' | 'shallow'; roofH?: number; ridgeDir?: 'x' | 'z'; floors?: number; sides?: boolean;
  win?: Partial<{cols: number; rows: number; kind: 'rect' | 'arch' | 'lancet' | 'circle'; lit: number; frame: string; boxes: boolean | string; shutters: string; w: number; h: number; skip: number[]; awning: [string, string]; rail: boolean; panes: [number, number]; curtains: string; blind: number}>;
  door?: Partial<{x: number; color: string; kind: 'rect' | 'arch' | 'lancet'; step: boolean; canopy: 'hood' | 'gable' | 'flat' | string; w: number; h: number; frame: string; lamps: boolean; number: string; fanlight: boolean; sidelights: boolean}> | false;
  chimney?: string | false; chimneyX?: number; timber?: string; jetty?: boolean; trim?: string; dormers?: number; cornice?: boolean; brackets?: boolean; parapet?: boolean; gableSteps?: number;
  balcony?: number; awning?: [string, string]; shop?: {awning?: [string, string] | false; sign?: string; signText?: string; hanging?: string; goods?: 'cafe' | 'bakery' | 'books' | 'flowers' | 'market'; interior?: string};
  sign?: string; signText?: string; porch?: boolean; attic?: boolean; stringCourse?: boolean; quoins?: boolean; pilasters?: string; gableDeco?: boolean; seed?: number; crest?: boolean; acUnits?: boolean; ivy?: number; base?: string | null; plinth?: string | null};
/** a complete building: plinth, walls (jetty option), string course, quoins, pilasters, layered windows, cornice with brackets, rich roof
 *  (gable/mansard/dutch/hip/flat) with gutters + downpipes + dormers + chimneys, door with fanlight/lamps/number, shopfront, timber frame. */
export function building(o: BldgO): Part[] {
  const {w, h, d} = o, trim = o.trim ?? '#f1ede4', out: Part[] = [], zf = d / 2;
  const rr = rand((o.seed ?? 3) * 977 + 13), floors = o.floors ?? Math.max(1, Math.round(h / 2.7)), rk = o.roofKind ?? 'gable';
  const wallTex = o.wallTex ?? (rk === 'dutch' ? 'brick2' : 'stucco');
  const roofC = o.roof ?? '#8a3a2a';
  const j = o.jetty ? 0.2 : 0;
  const h0 = floors > 1 && o.jetty ? h / floors * 1.05 : h;
  // structure
  if (o.plinth !== null && o.base !== null) out.push(b(w + 0.1, 0.35, d + 0.1, 0, 0.175, 0, o.plinth ?? o.base ?? '#7a7c86', {tex: 'ashlar', bv: 0.02}));
  out.push(b(w, h0, d, 0, 0.35 + h0 / 2 - 0.02, 0, o.wall, {tex: wallTex, bv: 0.02}));
  if (o.jetty && floors > 1) { out.push(b(w + j * 2, h - h0 + 0.04, d + j * 2, 0, 0.33 + h0 + (h - h0) / 2, 0, o.accent ?? shade(o.wall, 0.92), {tex: wallTex, bv: 0.02}));
    out.push(...timberFrame(w + j * 2, h - h0, d + j * 2, floors - 1, o.timber ?? '#4a3020', {jetty: j})); if (o.timber) out.push(...timberFrame(w, h0, d, 1, o.timber)); }
  const wallTop = 0.33 + h;
  // windows
  const cols = o.win?.cols ?? Math.max(1, Math.floor(w / 1.15)), rows = o.win?.rows ?? floors, ww = o.win?.w ?? 0.62, wh = o.win?.h ?? 0.95;
  const gap = (h - wh - 0.6) / Math.max(1, rows - 1 || 1), skip = new Set(o.win?.skip ?? []);
  let k = 0;
  for (let rI = 0; rI < rows; rI++) { const y = wh / 2 + 0.75 + rI * Math.min(2.3, gap);
    const zF = zf + (rI > 0 && o.jetty ? j : 0);
    for (let c = 0; c < cols; c++) { const x = -w / 2 + (c + 0.5) * (w / cols); if (skip.has(k++)) continue;
      if (o.door !== false && rI === 0 && Math.abs(x - (o.door?.x ?? 0)) < (o.door?.w ?? 1.05) * 0.85) continue;
      const lit = rr() < (o.win?.lit ?? 0.4);
      out.push(...windowUnit(x, y, zF, ww, wh, {kind: o.win?.kind, lit, frame: o.win?.frame, boxes: o.win?.boxes, shutters: rI === 0 && o.win?.shutters ? o.win.shutters : undefined,
        awning: o.win?.awning, rail: o.win?.rail && rI > 0, panes: o.win?.panes, curtain: lit ? o.win?.curtains ?? '#e8d0a8' : undefined, blind: o.win?.blind, recess: 0.09})); } }
  if (o.sides) { const sc = Math.max(1, Math.floor(d / 1.5));
    for (let rI = 0; rI < rows; rI++) { const y = wh / 2 + 0.75 + rI * Math.min(2.3, gap);
      for (let c = 0; c < sc; c++) { const z = -d / 2 + (c + 0.5) * (d / sc);
        for (const sx of [-1, 1]) out.push(...place(windowUnit(0, y, 0, ww, wh, {kind: o.win?.kind, lit: rr() < (o.win?.lit ?? 0.4), frame: o.win?.frame}), (p) => [sx * (w / 2 + (rI > 0 && o.jetty ? j : 0)) + sx * p[2], p[1], z - sx * p[0]], (r2) => [r2[0], r2[1] + sx * H, r2[2]])); } } }
  // string course + quoins + pilasters
  if (o.stringCourse && floors > 1) { const yS = 0.35 + h0 - 0.1; out.push(md(PR_STRING, w + 0.16, 0, yS, zf + 0.06, trim, {tex: 'paint'}), md(PR_STRING, w + 0.16, 0, yS, -zf - 0.06, trim, {tex: 'paint'}));
    for (const sx of [-1, 1]) out.push(md(PR_STRING, d + 0.16, sx * (w / 2 + 0.06), yS, 0, trim, {r: [0, H, 0], tex: 'paint'})); }
  if (o.quoins) for (const sx of [-1, 1]) for (let i = 0; i < Math.floor(h / 0.6); i++) { const y = 0.5 + i * 0.6, long = i % 2 === 0;
    out.push(b(long ? 0.5 : 0.24, 0.5, 0.24, sx * (w / 2 - 0.11 + (long ? 0 : 0.13)), y, zf - 0.02, '#e8e2d4', {tex: 'stone', bv: 0.01}));
    out.push(b(0.24, 0.5, long ? 0.5 : 0.24, sx * (w / 2 - 0.02), y, zf - 0.13 + (long ? 0 : 0.13), '#e8e2d4', {tex: 'stone', bv: 0.01})); }
  if (o.pilasters) for (const sx of [-1, 1]) { out.push(b(0.22, h - 0.3, 0.14, sx * (w / 2 - 0.06), h / 2 + 0.15, zf + 0.03, o.pilasters, {tex: 'paint'}), b(0.3, 0.14, 0.2, sx * (w / 2 - 0.06), 0.42, zf + 0.05, o.pilasters, {tex: 'paint'}), b(0.3, 0.16, 0.2, sx * (w / 2 - 0.06), h - 0.05, zf + 0.05, o.pilasters, {tex: 'paint'})); }
  // shopfront replaces the ground floor of the front face
  if (o.shop) out.push(...shopfront(w - (o.pilasters ? 0.5 : 0.05), zf, {h: 2.45, color: o.shop.sign ?? trim, frame: o.win?.frame ?? '#d9a83c', sign: o.shop.sign, signText: o.shop.signText, awning: o.shop.awning ?? o.awning, hanging: o.shop.hanging, goods: o.shop.goods, interior: o.shop.interior, door: 'center'}));
  else if (o.door !== false) { const dr = o.door ?? {};
    out.push(...doorUnit(dr.x ?? 0, zf, dr.w ?? 1.05, dr.h ?? 2.1, dr.color ?? '#5a3a24', {kind: dr.kind, step: dr.step, canopy: dr.canopy as DoorO['canopy'], frame: dr.frame ?? trim, lamp: dr.lamps ?? true, number: dr.number, fanlight: dr.fanlight ?? (floors > 1), sidelights: dr.sidelights})); }
  else if (o.shop === undefined && o.door === false) { /* garage/loading front */ }
  // cornice
  if (o.cornice) { out.push(md(PR_CORNICE, w + 0.36, 0, wallTop - 0.05, zf + 0.12, trim, {tex: 'paint'}), md(PR_CORNICE, w + 0.36, 0, wallTop - 0.05, -zf - 0.12, trim, {tex: 'paint'}));
    for (const sx of [-1, 1]) out.push(md(PR_CORNICE, d + 0.36, sx * (w / 2 + 0.12), wallTop - 0.05, 0, trim, {r: [0, H, 0], tex: 'paint'}));
    if (o.brackets !== false) for (let i = 0; i < Math.max(3, Math.round(w / 0.55)); i++) { const bx = -w / 2 + 0.25 + i * ((w - 0.5) / Math.max(1, Math.round(w / 0.55) - 1));
      out.push(md(PR_BRACKET, 0.1, bx, wallTop - 0.34, zf + 0.1, trim, {tex: 'paint'}), md(PR_BRACKET, 0.1, bx, wallTop - 0.34, -zf - 0.1, trim, {tex: 'paint'})); } }
  // roof
  const rh = o.roofH ?? h * (rk === 'shallow' ? 0.24 : 0.42);
  if (rk === 'gable' || rk === 'shallow') out.push(...gableRoof(w, rh, d, roofC, {tex: o.roofTex, ridge: shade(roofC, 0.72), dormers: o.dormers, dormerWall: o.wall, attic: o.attic, chimney: o.chimney || undefined, chimneyX: o.chimneyX, barge: o.gableDeco ? trim : shade(roofC, 0.6), finial: o.gableDeco, wallH: wallTop - 0.04, ridgeDir: o.ridgeDir ?? 'z'}));
  else if (rk === 'mansard') out.push(...mansardRoof(w, rh, d, roofC, {tex: o.roofTex, crest: o.crest, dormers: o.dormers ?? 2, wallH: wallTop - 0.04, trim: '#2b2d36'}));
  else if (rk === 'dutch') { out.push(...dutchGable(w, rh, d, o.wall, {trim, wallTex, y0: wallTop - 0.02, steps: o.gableSteps, win: {kind: 'circle', lit: true, recess: 0.05, sill: false, frame: trim}}));
    out.push(md(roofPts([[d / 2 + 0.3, rh * 0.55], [-d / 2 - 0.3, 0]], 0.08), w + 0.3, 0, wallTop + rh - 0.04, 0, roofC, {tex: o.roofTex ?? 'roof', sm: true})); }
  else if (rk === 'hip') { out.push(hp(w + 0.5, rh, d + 0.5, 0, wallTop - 0.02, 0, roofC, {tex: o.roofTex ?? 'roof', sm: true}));
    out.push(b(0.16, 0.09, Math.max(0.5, (w - d) * 0.4) + 0.4, 0, wallTop + rh + 0.03, 0, shade(roofC, 0.72), {tex: o.roofTex ?? 'roof'}));
    for (const sz of [-1, 1]) out.push(md(PR_GUTTER, w + 0.5, 0, wallTop - 0.16, sz * (d / 2 + 0.23), '#4a4f5c', {m: 0.6})); }
  else { // flat: parapet with coping + roof furniture
    if (o.parapet !== false) { for (const [px, pz, pw, pd] of [[0, zf + 0.09, w + 0.2, 0.18], [0, -zf - 0.09, w + 0.2, 0.18], [w / 2 + 0.09, 0, 0.18, d + 0.2], [-w / 2 - 0.09, 0, 0.18, d + 0.2]] as number[][])
        out.push(b(pw, 0.42, pd, px, wallTop + 0.19, pz, o.wall, {tex: wallTex}));
      out.push(md(PR_CAP, w + 0.2, 0, wallTop + 0.4, zf + 0.09, trim, {tex: 'stone'}), md(PR_CAP, w + 0.2, 0, wallTop + 0.4, -zf - 0.09, trim, {tex: 'stone'}), md(PR_CAP, d + 0.2, w / 2 + 0.09, wallTop + 0.4, 0, trim, {r: [0, H, 0], tex: 'stone'}), md(PR_CAP, d + 0.2, -w / 2 - 0.09, wallTop + 0.4, 0, trim, {r: [0, H, 0], tex: 'stone'})); }
    out.push(b(w - 0.2, 0.06, d - 0.2, 0, wallTop + 0.06, 0, '#5a5c66', {tex: 'gravel'}));
    if (o.acUnits !== false) { out.push(b(0.7, 0.42, 0.55, -w * 0.22, wallTop + 0.28, -d * 0.18, '#b9bec8', {tex: 'metal', m: 0.4}), cy(0.2, 0.05, -w * 0.22, wallTop + 0.52, -d * 0.18 + 0.28, '#8a8f9a', {r: [H, 0, 0], m: 0.4})); }
  }
  if (o.chimney && rk !== 'gable') { const cx = o.chimneyX ?? w * 0.28, ch = rh + 1.0;
    out.push(b(0.52, ch, 0.52, cx, wallTop + ch / 2 - 0.1, -d * 0.15, o.chimney, {tex: 'brick', uvs: 1.6}), b(0.66, 0.12, 0.66, cx, wallTop + ch - 0.12, -d * 0.15, '#4a4f5c'), lt('column', 0.11, 0.3, cx + 0.1, wallTop + ch + 0.04, -d * 0.15 + 0.08, '#b65c3e', {tex: 'terracotta'})); }
  // balcony / porch / sign
  if (o.balcony !== undefined) { const by = 0.35 + h0 + 0.35, bw = Math.min(w * 0.62, 2.4);
    out.push(b(bw, 0.12, 0.75, 0, by, zf + 0.42, '#6b4327', {tex: 'wood'}), b(bw, 0.05, 0.05, 0, by + 0.72, zf + 0.76, '#2b2d36', {m: 0.5}), b(bw, 0.04, 0.04, 0, by + 0.12, zf + 0.76, '#2b2d36', {m: 0.5}));
    for (let i = 0; i <= Math.round(bw / 0.14); i++) out.push(cy(0.018, 0.62, -bw / 2 + i * (bw / Math.round(bw / 0.14)), by + 0.4, zf + 0.76, '#2b2d36', {m: 0.5}));
    out.push(...windowUnit(0, by + 1.15, zf, bw * 0.6, 1.3, {kind: 'arch', lit: true, frame: trim, boxes: true, recess: 0.1})); }
  if (o.porch) { const pw = Math.min(w, 3.4); out.push(b(pw, 0.16, 1.4, 0, 0.2, zf + 0.7, '#6b4327', {tex: 'wood'}), md(PR_STEP, pw + 0.2, 0, 0.1, zf + 1.3, '#8d8f96', {tex: 'stone'}));
    for (const sx of [-1, 1]) out.push(...turnedLeg(sx * (pw / 2 - 0.25), zf + 1.2, 2.35, 0.07, trim));
    out.push(md(PR_BASE, pw, 0, 0.28, zf + 1.2, trim, {tex: 'paint'}), b(pw, 0.1, 0.12, 0, 2.6, zf + 1.2, trim, {tex: 'paint'}));
    out.push(md(roofPts([[-pw / 2 - 0.3, 0], [0, 0.7], [pw / 2 + 0.3, 0]], 0.07), 1.9, 0, 2.62, zf + 0.75, roofC, {tex: 'roof', sm: true})); }
  if (o.sign && !o.shop) { out.push(b(w * 0.62, 0.5, 0.08, 0, wallTop - 0.9, zf + 0.06, o.sign, {tx: o.signText ?? '', tc: '#f4ead8', tf: 'bold 56px sans-serif'}), b(w * 0.62 + 0.1, 0.07, 0.1, 0, wallTop - 0.62, zf + 0.06, '#d9a83c'), b(w * 0.62 + 0.1, 0.07, 0.1, 0, wallTop - 1.18, zf + 0.06, '#d9a83c')); }
  if (o.ivy) { const r2 = rand(o.ivy); const cx = (r2() - 0.5) * w * 0.7;
    for (let i = 0; i < 14; i++) { const vx = cx + (r2() - 0.5) * 0.8, vy = 0.5 + r2() * (h - 1), vz = zf + 0.06;
      out.push(bl(0.16 + r2() * 0.12, vx, vy, vz, '#3a6b3a', {sd: o.ivy * 10 + i, am: 0.35, tex: 'leaves'}, 1.3));
      if (i % 4 === 0) out.push(tb([[0, 0, 0], [0.04, 0.3, 0.01], [0.02, 0.6, 0]], 0.02, vx, vy - 0.3, vz - 0.01, '#4a5a34')); } }
  return out;
}

// ---------- trees ----------
export type TreeO = {kind?: 'pine' | 'fir' | 'round' | 'cluster' | 'blossom' | 'cypress' | 'palm' | 'dead' | 'umbrella' | 'willow' | 'birch'; h?: number; leaf?: string[]; trunk?: string; lights?: boolean; snow?: boolean; seed?: number; wide?: number; tint?: string; strands?: boolean};
/** canopy cluster shell: blobs distributed over an ellipsoid shell in 2-3 leaf shades */
function canopy(R: number, cy0: number, leaf: string[], seed: number, o: {n?: number; spread?: number; squash?: number; dark?: number; am?: number} = {}): Part[] {
  const out: Part[] = [], r = rand(seed), n = o.n ?? 10, spread = o.spread ?? 1, sq = o.squash ?? 0.95;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + r() * 0.5, up = r() * 2 - 1;
    const rad = R * (0.42 + r() * 0.5) * spread, sz = R * (0.4 + r() * 0.24), ci = Math.floor(r() * leaf.length);
    out.push(bl(sz, Math.cos(a) * rad, cy0 + up * R * 0.42 * sq, Math.sin(a) * rad, leaf[ci], {sd: seed + i * 7, am: o.am ?? 0.24, tex: 'leaves'}, sq * (0.85 + r() * 0.25))); }
  for (let i = 0; i < 3; i++) out.push(bl(R * (0.55 + r() * 0.2), (r() - 0.5) * R, cy0 - R * 0.35 - r() * R * 0.25, (r() - 0.5) * R, shade(leaf[0], o.dark ?? 0.78), {sd: seed + 40 + i, am: 0.28, tex: 'leaves'}, 0.8));
  return out;
}
/** species-driven tree: trunk with flare, branch skeleton, layered canopy, snow, fairy-light strands */
export function tree(o: TreeO): Part[] {
  const seed = o.seed ?? 1, r = rand(seed * 7919 + 13), H_ = o.h ?? 3.4, leaf = o.leaf ?? ['*'], tk = o.trunk ?? '#6b4327', out: Part[] = [];
  const pick = (i: number) => leaf[i % leaf.length] === '*' && o.tint ? o.tint : leaf[i % leaf.length];
  const flare = (x: number, z: number, tr: number, th: number, c: string) => { out.push(cy(tr, th, x, th / 2, z, c, {tex: 'bark'}, 0.68), cy(tr * 1.35, 0.14, x, 0.07, z, c, {tex: 'bark'})); };
  const branch = (a: number, y0: number, y1: number, L: number, tr: number, c: string, droop = 0.25) => { const dx = Math.cos(a), dz = Math.sin(a);
    out.push(tb([[0, y0, 0], [dx * L * 0.45, y0 + (y1 - y0) * 0.5, dz * L * 0.45], [dx * L, y1 - droop * L * 0.4, dz * L]], tr, 0, 0, 0, c, {tex: 'bark'})); };
  if (o.kind === 'pine' || o.kind === 'fir') {
    const tr = 0.11 + H_ * 0.024, tiers = Math.max(4, Math.round(H_ * 1.7));
    flare(0, 0, tr, H_ * 0.94, tk);
    for (let i = 0; i < tiers; i++) { const t = i / tiers, y = H_ * 0.18 + t * H_ * 0.8, rad = (1.05 - t * 0.85) * (0.5 + H_ * 0.19) * (0.9 + r() * 0.2), nB = 3 + Math.round(r() * 2);
      for (let k = 0; k < nB; k++) { const a = k / nB * Math.PI * 2 + i * 0.8 + r() * 0.4, L = rad * (0.75 + r() * 0.4);
        branch(a, y, y - 0.12 - r() * 0.15, L, 0.045 - t * 0.02, tk, 0.55);
        for (let s = 0; s < 2; s++) { const sa = a + (s ? 0.35 : -0.2), dx = Math.cos(sa), dz = Math.sin(sa), dL = L * (0.45 + s * 0.3);
          out.push(bl(0.24 + (1 - t) * 0.16, dx * dL * 0.55, y - 0.16 - s * 0.1, dz * dL * 0.55, pick(i + s), {sd: seed * 3 + i * 5 + s, am: 0.3, tex: 'leaves', r: [0, -sa, (r() - 0.5) * 0.4]}, 0.5)); } }
      out.push(cn(rad * 0.55, H_ / tiers * 1.5, (r() - 0.5) * 0.08, y + H_ / tiers * 0.4, (r() - 0.5) * 0.08, pick(i + 1), {sd: i, am: 0.2, tex: 'leaves', fl: true}, 8));
      if (o.snow) for (let k = 0; k < 2; k++) out.push(bl(rad * 0.4, Math.cos(i * 2.1 + k) * rad * 0.4, y + 0.18, Math.sin(i * 2.1 + k) * rad * 0.4, '#eef3fb', {sd: 60 + i, am: 0.1, tex: 'snow'}, 0.35)); }
    out.push(cn(0.16, H_ * 0.22, 0, H_ * 0.98, 0, pick(0), {sd: 9, am: 0.2, tex: 'leaves', fl: true}, 8));
    return out;
  }
  if (o.kind === 'cypress') { flare(0, 0, 0.1, H_ * 0.96, tk);
    for (let i = 0; i < 7; i++) { const t = i / 7, y = H_ * 0.1 + t * H_ * 0.82, rad = 0.5 * (1 - t * 0.8) * (0.5 + H_ * 0.14);
      out.push(bl(rad, (r() - 0.5) * 0.1, y, (r() - 0.5) * 0.1, pick(i), {sd: seed + i, am: 0.24, tex: 'leaves'}, 1.35)); }
    return out; }
  if (o.kind === 'palm') { const lean = 0.4, segs = 6; let px = 0, py = 0;
    for (let i = 0; i < segs; i++) { const t = i / segs, nx = lean * t * t * 0.9, ny = H_ * 0.62 * (i + 1) / segs; out.push(cy(0.14 - t * 0.05, H_ * 0.62 / segs + 0.06, (px + nx) / 2, (py + ny) / 2, 0, '#9a7448', {tex: 'bark', r: [Math.atan2(nx - px, ny - py), 0, 0]})); px = nx; py = ny; }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + r() * 0.3, dx = Math.cos(a), dz = Math.sin(a), L = H_ * 0.46 + r() * 0.15, droop = 0.55;
      out.push(tb([[px, py, 0], [px + dx * L * 0.5, py + L * 0.22, dz * L * 0.5], [px + dx * L * 0.85, py + L * 0.1 - droop * L * 0.3, dz * L * 0.85], [px + dx * L, py - droop * L * 0.45, dz * L]], 0.035, 0, 0, 0, '#2f8a52'));
      for (let s = 1; s <= 5; s++) { const st = s / 5, lx = px + dx * L * st * 0.95, ly = py + L * (0.24 - st * droop * 0.3) - st * st * droop * L * 0.3, lz = dz * L * st * 0.95;
        for (const sd of [-1, 1]) out.push(bl(0.2, lx + sd * -dz * 0.06, ly + 0.03, lz + sd * dx * 0.06, pick(i), {sd: seed + i * 8 + s, am: 0.15, tex: 'leaves', r: [sd * 0.5, -a, 0.9]}, 0.35)); } }
    out.push(bl(0.14, px, py - 0.12, 0, '#8a6a40', {sd: 3, am: 0.1}), bl(0.12, px + 0.1, py - 0.1, 0.06, '#8a6a40', {sd: 4, am: 0.1}));
    return out; }
  if (o.kind === 'dead') { out.push(cy(0.16, H_ * 0.4, 0, H_ * 0.2, 0, tk, {tex: 'bark'}, 0.8));
    out.push(tb([[0, 0, 0], [0.05, H_ * 0.3, 0.02], [-0.05, H_ * 0.55, -0.02], [0.07, H_ * 0.78, 0.03], [0, H_, 0]], 0.14, 0, 0, 0, tk, {tex: 'bark'}));
    for (let i = 0; i < 7; i++) { const a = i * 1.1 + r(), y0 = H_ * (0.3 + r() * 0.5), L = H_ * (0.22 + r() * 0.3), dx = Math.cos(a), dz = Math.sin(a);
      out.push(tb([[0, y0, 0], [dx * L * 0.5, y0 + L * 0.3, dz * L * 0.5], [dx * L, y0 + L * 0.5, dz * L]], 0.045, 0, 0, 0, tk, {tex: 'bark'}));
      out.push(tb([[dx * L * 0.55, y0 + L * 0.33, dz * L * 0.55], [dx * L * 0.6 + dz * 0.3, y0 + L * 0.75, dz * L * 0.6 - dx * 0.3]], 0.022, 0, 0, 0, tk, {tex: 'bark'})); }
    return out; }
  if (o.kind === 'birch') { const tr = 0.09, th = H_ * 0.62;
    out.push(cy(tr, th, 0, th / 2, 0, '#e8e4dc', {tex: 'bark2'}, 0.85));
    for (let i = 0; i < 5; i++) branch(i * 1.3 + r(), th * (0.55 + r() * 0.4), th + 0.4, H_ * 0.2, 0.03, '#c9c4b8', 0.4);
    out.push(...canopy(H_ * 0.34, th + H_ * 0.22, leaf.length > 1 ? leaf : ['#7fb069', '#a8c97f', '#5a9e50'], seed, {n: 9, spread: 0.9, squash: 0.9}));
    return out; }
  if (o.kind === 'willow') { const th = H_ * 0.46, R = H_ * 0.5 * (o.wide ?? 1);
    flare(0, 0, 0.16 + H_ * 0.02, th, tk);
    for (let i = 0; i < 4; i++) branch(i * 1.6 + 0.4, th * 0.8, th + R * 0.3, R * 0.7, 0.05, tk, 0.15);
    out.push(...canopy(R, th + R * 0.35, leaf.length > 1 ? leaf : ['#6aa05a', '#8ab86a', '#54944a'], seed, {n: 11, spread: 1.05, squash: 0.62, dark: 0.7}));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + r(), rad = R * (0.55 + r() * 0.35), dy = H_ * (0.1 + r() * 0.22);
      out.push(tb([[Math.cos(a) * rad * 0.8, th + R * 0.25, Math.sin(a) * rad * 0.8], [Math.cos(a) * rad, th - dy * 0.4, Math.sin(a) * rad], [Math.cos(a) * rad, th - dy, Math.sin(a) * rad]], 0.018, 0, 0, 0, '#5a7a44'));
      for (let s = 0; s < 3; s++) out.push(bl(0.13, Math.cos(a) * rad, th - dy * (0.4 + s * 0.28), Math.sin(a) * rad, leaf[s % leaf.length] === '*' ? '#8ab86a' : leaf[s % leaf.length], {sd: seed + i * 5 + s, am: 0.3, tex: 'leaves'}, 1.4)); }
    return out; }
  // round / cluster / blossom / umbrella: trunk + branches + layered canopy
  const th = H_ * (o.kind === 'umbrella' ? 0.6 : 0.5), R = H_ * 0.48 * (o.wide ?? 1);
  flare(0, 0, 0.13 + H_ * 0.03, th, tk);
  const nB = o.kind === 'umbrella' ? 5 : 4;
  for (let i = 0; i < nB; i++) { const a = i / nB * Math.PI * 2 + r() * 0.6;
    branch(a, th * (0.55 + r() * 0.2), th + R * 0.35, R * (0.6 + r() * 0.3), 0.055, tk, o.kind === 'umbrella' ? 0.05 : 0.3);
    if (o.kind !== 'umbrella') out.push(bl(R * 0.3, Math.cos(a) * R * 0.6, th + R * 0.42, Math.sin(a) * R * 0.6, pick(i + 1), {sd: seed + i * 11, am: 0.24, tex: 'leaves'}, 0.85)); }
  const cy0 = th + R * 0.42, sq = o.kind === 'umbrella' ? 0.5 : o.kind === 'blossom' ? 0.8 : 0.95;
  out.push(...canopy(R, cy0, leaf.length > 1 ? leaf : [pick(0), shade(pick(0), 0.85), shade(pick(0), 1.12)], seed, {n: o.kind === 'blossom' ? 12 : 10, spread: o.kind === 'umbrella' ? 1.25 : 1, squash: sq}));
  if (o.kind === 'blossom') for (let i = 0; i < 10; i++) { const a = r() * Math.PI * 2, rad = R * r() * 0.9;
    out.push(sp(0.035, 0.022, 0.035, Math.cos(a) * rad, cy0 + R * 0.5 - r() * R * 0.9, Math.sin(a) * rad, i % 2 ? '#f7bcd0' : '#f2a7c3')); }
  if (o.snow) for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; out.push(bl(R * 0.4, Math.cos(a) * R * 0.5, cy0 + R * 0.5, Math.sin(a) * R * 0.5, '#eef3fb', {sd: 40 + i, am: 0.12, tex: 'snow'}, 0.4)); }
  if (o.lights) { const strands = 4; for (let s = 0; s < strands; s++) { const a = s / strands * Math.PI * 2 + r(), rad = R * (0.6 + r() * 0.2), drop = R * (0.3 + r() * 0.25);
      out.push(tb([[Math.cos(a) * rad * 0.5, cy0 + R * 0.3, Math.sin(a) * rad * 0.5], [Math.cos(a) * rad, cy0 - drop * 0.3, Math.sin(a) * rad], [Math.cos(a) * rad * 0.9, cy0 - drop, Math.sin(a) * rad * 0.9]], 0.008, 0, 0, 0, '#2b2d36'));
      for (let i = 0; i < 7; i++) { const t = i / 6, bx = Math.cos(a) * rad * (0.5 + t * 0.4), by = cy0 + R * 0.3 - t * drop * (0.6 + Math.sin(i) * 0.2), bz = Math.sin(a) * rad * (0.5 + t * 0.4);
        out.push(sp(0.045, 0.055, 0.045, bx, by, bz, i % 2 ? '#ffd27a' : '#ffe9b0', {e: 2.4})); } } }
  return out;
}

// ---------- vehicles ----------
export function vehicle(body: string, L = 2.6, W = 1.3, cab = 0.6, o: {glass?: string; wheel?: number; pickup?: boolean; lights?: boolean; trim?: string} = {}): Part[] {
  const wr = o.wheel ?? 0.3, out: Part[] = [], base = 0.3;
  out.push(b(L, 0.5, W, 0, base + 0.25, 0, body, {bv: 0.14}), b(L * 0.94, 0.2, W * 1.02, 0, base + 0.52, 0, body, {bv: 0.08}));
  if (o.pickup) { out.push(b(L * 0.42, 0.5, W * 0.92, L * 0.26, base + 0.75, 0, body, {bv: 0.1}), b(L * 0.5, 0.08, W * 0.9, -L * 0.22, base + 0.6, 0, '#2b2d36')); }
  else { out.push(b(L * 0.5, cab, W * 0.9, -L * 0.05, base + 0.62 + cab / 2, 0, body, {bv: 0.16}));
    out.push(b(L * 0.36, cab * 0.6, W * 0.93, -L * 0.05, base + 0.68 + cab / 2, 0, o.glass ?? '#9fd0e8', {o: 0.8, m: 0.3}), b(L * 0.46, cab * 0.5, W * 0.5, -L * 0.05, base + 0.72 + cab / 2, 0, o.glass ?? '#9fd0e8', {o: 0.8, m: 0.3}));
    out.push(b(0.05, 0.14, 0.03, L * 0.22, base + 0.72, W / 2 + 0.03, '#2b2d36'), b(0.05, 0.14, 0.03, L * 0.22, base + 0.72, -W / 2 - 0.03, '#2b2d36')); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * L * 0.33, z = sz * W * 0.5;
    out.push(to(wr, 0.09, x, wr, z, '#1a1a1e', {r: [H, 0, 0]}), cy(wr * 0.55, 0.2, x, wr, z, '#cfd6e0', {r: [H, 0, 0], m: 0.8}), cy(0.1, 0.22, x, wr, z, '#8a8f9a', {r: [H, 0, 0], m: 0.6})); }
  if (o.lights !== false) { for (const sz of [-1, 1]) { out.push(sp(0.11, 0.08, 0.1, L / 2 + 0.02, base + 0.32, sz * W * 0.32, '#fff6d8', {e: 1.6}), sp(0.09, 0.07, 0.08, -L / 2 - 0.02, base + 0.32, sz * W * 0.34, '#d8342a', {e: 1.2})); }
    out.push(b(0.08, 0.16, W * 0.42, L / 2 + 0.02, base + 0.3, 0, '#2b2d36'), b(0.1, 0.1, W * 0.96, L / 2 + 0.03, base + 0.05, 0, o.trim ?? '#cfd6e0', {m: 0.6}), b(0.1, 0.1, W * 0.96, -L / 2 - 0.03, base + 0.05, 0, o.trim ?? '#cfd6e0', {m: 0.6}));
    for (let i = 0; i < 4; i++) out.push(b(0.03, 0.14, 0.03, L / 2 + 0.04, base + 0.34, -0.15 + i * 0.1, '#4a4f5c', {m: 0.6}));
    out.push(b(0.02, 0.09, 0.4, L / 2 + 0.06, base + 0.1, 0, '#e8e8e8', {tx: undefined})); }
  return out;
}

// ---------- street furniture ----------
export function bench(w = 1.7, wood = '*', iron = '#2b2d36'): Part[] {
  const out: Part[] = [];
  for (let i = 0; i < 4; i++) out.push(b(w, 0.05, 0.1, 0, 0.46, -0.18 + i * 0.12, wood, {bv: 0.015, tex: 'wood'}));
  for (let i = 0; i < 3; i++) out.push(b(w, 0.1, 0.045, 0, 0.63 + i * 0.14, -0.28 - i * 0.04, wood, {bv: 0.015, tex: 'wood'}));
  for (const sx of [-1, 1]) { const ex = sx * (w / 2 - 0.08);
    out.push(b(0.06, 0.42, 0.4, ex, 0.28, -0.05, iron, {m: 0.5}));
    out.push(to(0.09, 0.022, ex, 0.62, -0.3, iron, {r: [H, 0, 0], m: 0.5}, Math.PI), to(0.09, 0.022, ex, 0.62, 0.1, iron, {r: [0, 0, H], m: 0.5}, Math.PI));
    out.push(b(0.05, 0.55, 0.05, ex, 0.72, -0.3, iron, {r: [-0.35, 0, 0], m: 0.5}), b(0.44, 0.04, 0.05, ex + sx * 0, 0.95, -0.36, iron, {r: [-0.35, 0, 0], m: 0.5}));
    out.push(...turnedLeg(ex, 0.14, 0.3, 0.035, iron), ...turnedLeg(ex, -0.22, 0.3, 0.035, iron));
    out.push(to(0.05, 0.015, ex, 0.55, -0.3, iron, {r: [0, H, 0], m: 0.5}, Math.PI * 0.8)); }
  return out;
}
export function lampPost(h = 3.4, metal = '#22445a', glow = '#ffd27a', o: {basket?: boolean; double?: boolean; banner?: string} = {}): Part[] {
  const out: Part[] = [];
  out.push(lt('post', 0.2, 0.55, 0, 0, 0, metal, {m: 0.45, tex: 'metal'}), cy(0.055, h - 0.55, 0, 0.55 + (h - 0.55) / 2, 0, metal, {m: 0.45}));
  out.push(cy(0.085, 0.05, 0, h * 0.32, 0, metal, {m: 0.45}), cy(0.085, 0.05, 0, h * 0.62, 0, metal, {m: 0.45}), cy(0.09, 0.06, 0, h - 0.62, 0, metal, {m: 0.45}));
  const armY = h - 0.15, arm = 0.6;
  out.push(tb([[0, armY, 0], [arm * 0.45, armY + 0.12, 0], [arm, armY + 0.05, 0]], 0.038, 0, 0, 0, metal, {m: 0.45}));
  out.push(to(0.1, 0.02, arm, armY + 0.14, 0, metal, {m: 0.45}, Math.PI), cy(0.03, 0.14, arm, armY - 0.02, 0, metal, {m: 0.45}));
  out.push(lt('hat', 0.2, 0.15, arm, armY - 0.28, 0, metal, {m: 0.45}));
  out.push(xp('hex', 0.21, 0.3, 0.21, arm, armY - 0.45, 0, glow, {e: 1.9}));
  for (const sy of [-1, 1]) out.push(b(0.02, 0.3, 0.02, arm + 0.105, armY - 0.45, sy * 0.105, metal, {m: 0.45}), b(0.02, 0.3, 0.02, arm - 0.105, armY - 0.45, sy * 0.105, metal, {m: 0.45}), b(0.21, 0.02, 0.02, arm, armY - 0.6, sy * 0.105, metal, {m: 0.45}));
  out.push(cy(0.04, 0.06, arm, armY - 0.64, 0, metal, {m: 0.45}), sp(0.045, 0.06, 0.045, arm, armY + 0.06, 0, metal, {m: 0.45}));
  if (o.basket) { out.push(cy(0.02, 0.3, 0.25, h - 1.0, 0.18, metal, {m: 0.45}), lt('bowl', 0.16, 0.14, 0.25, h - 1.28, 0.18, '#4a3020', {tex: 'wicker'}), bl(0.14, 0.25, h - 1.26, 0.18, '#3f7d46', {sd: 5, am: 0.3}), ...rep(4, (i) => sp(0.04, 0.04, 0.04, 0.25 + Math.cos(i * 1.6) * 0.1, h - 1.2, 0.18 + Math.sin(i * 1.6) * 0.1, [RDc, '#f4d35e', '#f2a7c3'][i % 3]))); }
  if (o.double) { out.push(tb([[0, armY, 0], [-arm * 0.45, armY + 0.12, 0], [-arm, armY + 0.05, 0]], 0.038, 0, 0, 0, metal, {m: 0.45}), lt('hat', 0.2, 0.15, -arm, armY - 0.28, 0, metal, {m: 0.45}), xp('hex', 0.21, 0.3, 0.21, -arm, armY - 0.45, 0, glow, {e: 1.9}), sp(0.045, 0.06, 0.045, -arm, armY + 0.06, 0, metal, {m: 0.45})); }
  if (o.banner) { out.push(b(0.5, 0.9, 0.03, 0.02, h * 0.55, 0.09, o.banner, {r: [0, 0, 0]}), b(0.55, 0.05, 0.04, 0.02, h * 0.55 + 0.48, 0.09, '#d9a83c'), b(0.55, 0.05, 0.04, 0.02, h * 0.55 - 0.48, 0.09, '#d9a83c')); }
  return out;
}
const RDc = '#c2463d';
export function cafeSet(c = '#3f6a4a'): Part[] {
  const out: Part[] = [], IRON = '#2b2d36';
  out.push(cy(0.5, 0.04, 0, 0.72, 0, '#e8e2d4', {tex: 'terrazzo'}), md(PR_BASE, 0.1, 0, 0.02, 0, IRON, {r: [0, H, 0], m: 0.5}), cy(0.04, 0.68, 0, 0.38, 0, IRON, {m: 0.5}), cy(0.16, 0.03, 0, 0.7, 0, IRON, {m: 0.5}));
  out.push(cy(0.07, 0.09, 0.14, 0.79, 0.1, '#f4ead8', {}, 1.1), cy(0.05, 0.02, 0.14, 0.85, 0.1, '#5a3a24'), b(0.16, 0.2, 0.02, -0.2, 0.78, 0, '#f4ead8', {r: [0, 0, 0.3]}), b(0.14, 0.18, 0.02, 0.28, 0.79, -0.08, '#e8b0a0', {r: [0, 0, -0.2]}));
  for (const sx of [-1, 1]) { const cx = sx * 0.7;
    out.push(...place(chairParts(c, IRON), (p) => [cx + p[0], p[1], p[2]], (r) => [r[0], r[1] + (sx > 0 ? -H : H), r[2]])); }
  return out;
}
function chairParts(c: string, iron: string): Part[] {
  const out: Part[] = [];
  out.push(b(0.4, 0.04, 0.4, 0, 0.45, 0, c, {tex: 'wood'}), b(0.4, 0.5, 0.04, 0, 0.72, -0.18, c, {tex: 'wood'}), b(0.36, 0.05, 0.05, 0, 0.95, -0.17, c, {tex: 'wood'}));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) out.push(cy(0.015, 0.45, sx * 0.17, 0.225, sz * 0.17, iron, {m: 0.5}));
  out.push(cy(0.015, 0.5, -0.17, 0.68, -0.16, iron, {m: 0.5}), cy(0.015, 0.5, 0.17, 0.68, -0.16, iron, {m: 0.5}));
  out.push(b(0.34, 0.03, 0.03, 0, 0.68, 0.17, iron, {m: 0.5}), b(0.03, 0.03, 0.34, 0.17, 0.68, 0, iron, {m: 0.5}), b(0.03, 0.03, 0.34, -0.17, 0.68, 0, iron, {m: 0.5}));
  out.push(b(0.38, 0.28, 0.03, 0, 0.6, -0.16, c, {r: [-0.12, 0, 0], tex: 'linen'}));
  return out;
}
export function bin(c = '#2e5e48'): Part[] {
  const out: Part[] = [];
  out.push(lt([[0.7, 0], [0.82, 0.04], [0.86, 0.3], [0.8, 0.85], [0.84, 0.95], [0.6, 1]], 0.3, 0.95, 0, 0, 0, c, {tex: 'metal', m: 0.3}));
  out.push(cy(0.31, 0.05, 0, 0.9, 0, '#2b2d36', {m: 0.4}), b(0.28, 0.16, 0.02, 0, 0.98, 0.28, '#2b2d36', {r: [-0.5, 0, 0], m: 0.4}), md(PR_BASE, 0.36, 0, 0.05, 0, '#3a3d46', {tex: 'metal'}));
  for (let i = 0; i < 3; i++) out.push(to(0.27, 0.015, 0, 0.2 + i * 0.28, 0, '#2b2d36', {r: [H, 0, 0], m: 0.4}));
  out.push(cy(0.06, 0.04, 0, 1.05, 0, '#d9a83c', {m: 0.7}));
  return out;
}
export function bunting(len: number, colors: string[], seed = 1): Part[] {
  const out: Part[] = [], n = Math.max(4, Math.round(len / 0.32)), droop = len * 0.12;
  out.push(tb([[-len / 2, droop, 0], [0, 0, 0], [len / 2, droop, 0]], 0.012, 0, droop, 0, '#c9b48a'));
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = -len / 2 + t * len, y = droop * (1 - Math.sin(t * Math.PI)) - 0.02;
    out.push(cn(0.09, 0.22, x, y - 0.11, 0, colors[i % colors.length], {r: [Math.PI, 0, 0], fl: true})); }
  return out;
}
export function stringLights(len: number, n = 10, seed = 2, lanterns = false): Part[] {
  const out: Part[] = [], r = rand(seed), droop = len * 0.1;
  out.push(tb([[-len / 2, droop, 0], [0, 0, 0], [len / 2, droop, 0]], 0.008, 0, droop, 0, '#2b2d36'));
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = -len / 2 + t * len, y = droop * (1 - Math.sin(t * Math.PI));
    if (lanterns && i % 3 === 1) out.push(bl(0.12, x, y - 0.14, 0, i % 2 ? '#e9a13a' : '#c2463d', {sd: i, am: 0.02, e: 1.6}, 1.25), cy(0.05, 0.04, x, y - 0.05, 0, '#2b2d36'), cy(0.05, 0.04, x, y - 0.24, 0, '#2b2d36'));
    else { out.push(cy(0.012, 0.06, x, y - 0.04, 0, '#2b2d36'), sp(0.038, 0.05, 0.038, x, y - 0.1, 0, i % 2 ? '#ffd27a' : '#ffe9b0', {e: 2.4})); } }
  return out;
}
export {H};
