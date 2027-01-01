// LIBRARY textures: every surface pattern is painted on a canvas (no image files). Patterns are light greys that
// multiply the part's colour, so one "wood" works for any wood colour. TILE = size of one repeat in metres.
import * as THREE from 'three';
export type Tex = 'wood' | 'bark' | 'brick' | 'plaster' | 'stone' | 'blocks' | 'shingles' | 'leaves' | 'fabric' | 'metal' | 'snow' | 'grass' | 'cobble' | 'sand' | 'dirt' | 'asphalt' | 'floor' | 'wallpaper' | 'straw' | 'stripes' | 'skin'
  | 'planks' | 'roof' | 'brick2' | 'knit' | 'gingham' | 'checker' | 'marble' | 'darkcobble' | 'terracotta' | 'hedge' | 'tile'
  // v3 architecture / environment / interior patterns
  | 'stucco' | 'siding' | 'shakes' | 'roofTile' | 'slate' | 'ashlar' | 'cobbleBig' | 'setts' | 'pavers' | 'concrete' | 'terrazzo'
  | 'wainscot' | 'floral' | 'stripeWP' | 'carpet' | 'linen' | 'leather' | 'wicker' | 'tileWall' | 'herringbone' | 'bark2' | 'lawn'
  | 'plasterOld' | 'gravel' | 'chalkboard' | 'paint';
export const TILE: Record<Tex, number> = {wood: 0.8, bark: 0.6, brick: 1.0, plaster: 1.2, stone: 0.9, blocks: 1.1, shingles: 0.9, leaves: 0.8, fabric: 0.45, metal: 0.8, snow: 2.2, grass: 1.8, cobble: 1.15, sand: 2.4, dirt: 2.0, asphalt: 1.6, floor: 1.8, wallpaper: 1.1, straw: 0.6, stripes: 0.5, skin: 0.5,
  planks: 0.9, roof: 0.8, brick2: 0.9, knit: 0.5, gingham: 0.4, checker: 0.4, marble: 1.4, darkcobble: 1.0, terracotta: 0.7, hedge: 0.7, tile: 0.6,
  stucco: 1.4, siding: 1.0, shakes: 0.7, roofTile: 0.75, slate: 0.9, ashlar: 1.6, cobbleBig: 1.25, setts: 0.8, pavers: 1.2, concrete: 2.2, terrazzo: 1.0,
  wainscot: 0.7, floral: 0.9, stripeWP: 0.6, carpet: 0.7, linen: 0.35, leather: 0.5, wicker: 0.4, tileWall: 0.75, herringbone: 1.0, bark2: 1.0, lawn: 1.4,
  plasterOld: 1.5, gravel: 1.1, chalkboard: 1.4, paint: 1.2};
let S = 512;   // paint size for the pattern currently being drawn (RES overrides per pattern)
const C = new Map<Tex, THREE.Texture>();
/** key architecture / ground patterns get 1024² so close-ups stay crisp */
const RES: Partial<Record<Tex, number>> = {brick: 1024, brick2: 1024, stucco: 1024, siding: 1024, ashlar: 1024, cobbleBig: 1024, setts: 1024, pavers: 1024, roof: 1024, roofTile: 1024, shakes: 1024, slate: 1024, concrete: 1024, plasterOld: 1024, darkcobble: 1024, herringbone: 1024, tileWall: 1024};
const g8 = (v: number) => { const k = Math.max(0, Math.min(255, Math.round(v * 255))); return `rgb(${k},${k},${k})`; };
function paint(kind: Tex, g: CanvasRenderingContext2D) {
  let s = 11 + kind.length * 37; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const fill = (v: number) => { g.fillStyle = g8(v); g.fillRect(0, 0, S, S); };
  // everything near an edge is drawn again on the other side, so the tile repeats without seams
  const wrap = (x: number, y: number, f: (x: number, y: number) => void) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) f(x + dx, y + dy); };
  const dots = (n: number, lo: number, hi: number, a: number, b: number) => { for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, w = a + r() * (b - a); g.fillStyle = g8(lo + r() * (hi - lo)); wrap(x, y, (px, py) => { g.beginPath(); g.arc(px, py, w, 0, 7); g.fill(); }); } };
  const strokes = (n: number, lo: number, hi: number, len: number, w: number, ang: number, spread: number) => { for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, a = ang + (r() - 0.5) * spread, l = len * (0.5 + r()); g.strokeStyle = g8(lo + r() * (hi - lo)); g.lineWidth = w; wrap(x, y, (px, py) => { g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); g.stroke(); }); } };
  const bricks = (rows: number, cols: number, gap: number, mortar: number, lo: number, hi: number, round = 3) => { fill(mortar); const h = S / rows, w = S / cols;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const v = lo + r() * (hi - lo), x = i * w + (j % 2) * w / 2; g.fillStyle = g8(v); for (const dx of [0, -S]) { g.beginPath(); g.roundRect(x + dx + gap / 2, j * h + gap / 2, w - gap, h - gap, round); g.fill(); } } };
  switch (kind) {
    case 'wood': case 'floor': { const n = kind === 'floor' ? 6 : 4, h = S / n; for (let j = 0; j < n; j++) { const v = 0.82 + r() * 0.18; g.fillStyle = g8(v); g.fillRect(0, j * h, S, h);
        for (let k = 0; k < 9; k++) { const y = j * h + r() * h; g.strokeStyle = g8(v - 0.1 - r() * 0.14); g.lineWidth = 1 + r() * 1.6; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(S * 0.33, y + (r() - 0.5) * 9, S * 0.66, y + (r() - 0.5) * 9, S, y); g.stroke(); }
        g.fillStyle = g8(0.45); g.fillRect(0, j * h, S, 3); const cut = r() * S; g.fillRect(cut, j * h, 3, h); g.fillStyle = g8(0.55); g.beginPath(); g.ellipse((cut + 60) % S, j * h + h / 2, 7, 3, 0, 0, 7); g.fill(); } break; }
    case 'bark': fill(0.86); strokes(240, 0.5, 0.75, 30, 3, Math.PI / 2, 0.3); strokes(120, 0.95, 1, 18, 2, Math.PI / 2, 0.2); break;
    case 'brick': bricks(8, 4, 6, 1.0, 0.66, 0.9); dots(500, 0.6, 0.95, 0.6, 1.6); break;
    case 'plaster': fill(0.95); dots(900, 0.85, 1.0, 1, 5); dots(160, 0.75, 0.85, 0.6, 1.6); strokes(14, 0.72, 0.82, 22, 1.2, 1.2, 1.6); break;
    case 'stone': fill(0.88); dots(260, 0.72, 1.0, 4, 16); dots(700, 0.55, 0.8, 0.6, 2); strokes(22, 0.5, 0.62, 30, 1.6, 0.6, 2.5); break;
    case 'blocks': bricks(5, 3, 8, 0.52, 0.76, 1.0, 9); dots(600, 0.65, 0.95, 0.8, 2.4); break;
    case 'shingles': { fill(0.45); const h = S / 8, w = S / 8; for (let j = 8; j >= -1; j--) for (let i = -1; i < 9; i++) { const x = i * w + (((j % 2) + 2) % 2) * w / 2, y = j * h; g.fillStyle = g8(0.74 + r() * 0.26); g.beginPath(); g.roundRect(x + 2, y, w - 4, h * 1.25, [0, 0, 11, 11]); g.fill(); g.fillStyle = g8(0.5); g.fillRect(x + 4, y + h * 1.25 - 3, w - 8, 3); } break; }
    case 'leaves': fill(0.66); for (let i = 0; i < 420; i++) { const x = r() * S, y = r() * S, a = r() * 7, v = 0.62 + r() * 0.38; wrap(x, y, (px, py) => { g.fillStyle = g8(v); g.beginPath(); g.ellipse(px, py, 11, 5.5, a, 0, 7); g.fill(); g.strokeStyle = g8(v - 0.18); g.lineWidth = 1; g.beginPath(); g.moveTo(px - Math.cos(a) * 9, py - Math.sin(a) * 9); g.lineTo(px + Math.cos(a) * 9, py + Math.sin(a) * 9); g.stroke(); }); } break;
    case 'fabric': fill(0.92); for (let x = 0; x < S; x += 8) { g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(x, 0, 3, S); g.fillRect(0, x, S, 3); } dots(700, 0.8, 1.0, 0.8, 1.8); break;
    case 'stripes': fill(1); for (let x = 0; x < S; x += 64) { g.fillStyle = g8(0.78); g.fillRect(x, 0, 30, S); } dots(600, 0.82, 1.0, 0.6, 1.4); break;
    case 'metal': fill(0.93); strokes(380, 0.78, 1.0, 46, 1, 0, 0.04); dots(60, 0.6, 0.75, 0.6, 1.6); break;
    case 'snow': fill(0.95); dots(130, 0.9, 1.0, 8, 30); dots(500, 0.84, 0.9, 0.8, 2); dots(200, 1, 1, 0.8, 1.4); break;
    case 'grass': fill(0.82); dots(70, 0.68, 0.95, 10, 30); strokes(900, 0.55, 1.0, 10, 2, -Math.PI / 2, 1.1); break;
    case 'cobble': fill(0.5); { const n = 6, w = S / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * w + (j % 2) * w / 2 + w / 2 + (r() - 0.5) * 6, y = j * w + w / 2 + (r() - 0.5) * 6, v = 0.72 + r() * 0.28, rx = w * (0.4 + r() * 0.06), ry = w * (0.37 + r() * 0.08); wrap(x, y, (px, py) => { g.fillStyle = g8(v); g.beginPath(); g.ellipse(px, py, rx, ry, 0, 0, 7); g.fill(); g.strokeStyle = g8(Math.min(1, v + 0.1)); g.lineWidth = 2; g.beginPath(); g.ellipse(px, py - 2, rx - 4, ry - 4, 0, 3.4, 6); g.stroke(); }); } } dots(400, 0.55, 0.8, 0.6, 1.6); break;
    case 'sand': fill(0.93); for (let y = 0; y < S; y += 26) { g.strokeStyle = g8(0.82); g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= S; x += 8) g.lineTo(x, y + Math.sin(x / S * Math.PI * 4 + y) * 6); g.stroke(); } dots(1400, 0.75, 1.0, 0.6, 1.6); break;
    case 'dirt': fill(0.86); dots(160, 0.7, 0.98, 6, 22); dots(500, 0.55, 0.75, 1, 3); dots(160, 0.95, 1.0, 1, 3); break;
    case 'asphalt': fill(0.82); dots(2200, 0.6, 1.0, 0.6, 1.8); strokes(9, 0.45, 0.55, 40, 1.4, 1, 3); break;
    case 'wallpaper': fill(0.96); for (let x = 0; x < S; x += 43) { g.fillStyle = g8(0.86); g.fillRect(x, 0, 15, S); } for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { g.fillStyle = g8(0.76); g.save(); g.translate(i * 43 + 29, j * 43 + (i % 2) * 21); g.rotate(Math.PI / 4); g.fillRect(-4, -4, 8, 8); g.restore(); } break;
    case 'straw': fill(0.82); strokes(800, 0.55, 1.0, 26, 2, 0.15, 0.7); break;
    case 'skin': fill(0.94); strokes(60, 0.75, 0.86, 60, 3, Math.PI / 2, 0.05); dots(200, 0.82, 0.95, 1, 3); break;   // pumpkin / mushroom / fruit
    // ---- kit2 patterns
    case 'planks': { const n = 6, w = S / n; for (let i = 0; i < n; i++) { const v = 0.84 + r() * 0.16; g.fillStyle = g8(v); g.fillRect(i * w, 0, w, S);   // vertical boards with grain + nail dots
        for (let k = 0; k < 10; k++) { const x = i * w + 4 + r() * (w - 8); g.strokeStyle = g8(v - 0.1 - r() * 0.12); g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 8, S * 0.33, x + (r() - 0.5) * 8, S * 0.66, x, S); g.stroke(); }
        g.fillStyle = g8(0.5); g.fillRect(i * w, 0, 3, S); g.fillStyle = g8(0.6); g.beginPath(); g.arc(i * w + w / 2, 20, 2.5, 0, 7); g.arc(i * w + w / 2, S - 20, 2.5, 0, 7); g.fill(); } break; }
    case 'roof': { fill(0.42); const h = S / 6, w = S / 6; for (let j = 6; j >= -1; j--) for (let i = -1; i < 7; i++) { const x = i * w + (((j % 2) + 2) % 2) * w / 2, y = j * h, v = 0.72 + r() * 0.24; g.fillStyle = g8(v); g.beginPath(); g.roundRect(x + 2, y, w - 4, h * 1.2, [0, 0, 6, 6]); g.fill();   // slates
        g.fillStyle = g8(v - 0.2); g.fillRect(x + 4, y + h * 1.2 - 3, w - 8, 3); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x + 4, y + 2, w - 8, 3); } break; }
    case 'brick2': bricks(10, 5, 5, 0.72, 0.78, 1.0, 2); dots(700, 0.7, 0.95, 0.6, 1.4); break;   // light Dutch brick, pale mortar
    case 'knit': { fill(0.9); for (let y = 0; y < S; y += 14) for (let x = 0; x < S; x += 10) { g.fillStyle = g8(0.82 + r() * 0.14); g.beginPath(); g.ellipse(x + 3, y + 7, 3, 6.5, 0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 8, y + 7, 3, 6.5, -0.5, 0, 7); g.fill(); } break; }
    case 'gingham': { fill(1); g.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < S; i += 86) { g.fillRect(i, 0, 43, S); g.fillRect(0, i, S, 43); } g.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < S; i += 86) { g.fillRect(i, 0, 43, 43); g.fillRect(i + 43, 43, 43, 43); } dots(400, 0.85, 1.0, 0.6, 1.2); break; }
    case 'checker': { const n = 8, w = S / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { g.fillStyle = g8((i + j) % 2 ? 0.78 : 1.0); g.fillRect(i * w, j * w, w, w); } dots(300, 0.85, 1.0, 0.6, 1.2); break; }
    case 'marble': fill(0.96); for (let i = 0; i < 18; i++) { g.strokeStyle = g8(0.72 + r() * 0.14); g.lineWidth = 1 + r() * 2.5; g.beginPath(); let x = r() * S, y = 0; g.moveTo(x, y); while (y < S) { y += 20 + r() * 30; x += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } dots(300, 0.9, 1.0, 1, 4); break;
    case 'darkcobble': { fill(0.3); { const n = 6, w = S / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * w + (j % 2) * w / 2 + w / 2 + (r() - 0.5) * 8, y = j * w + w / 2 + (r() - 0.5) * 8, v = 0.72 + r() * 0.26, rx = w * (0.42 + r() * 0.06), ry = w * (0.38 + r() * 0.08); wrap(x, y, (px, py) => { g.fillStyle = g8(v); g.beginPath(); g.roundRect(px - rx, py - ry, rx * 2, ry * 2, w * 0.32); g.fill(); g.strokeStyle = g8(Math.min(1, v + 0.14)); g.lineWidth = 3; g.beginPath(); g.roundRect(px - rx + 4, py - ry + 4, rx * 2 - 8, ry * 2 - 8, w * 0.28); g.stroke(); }); } } dots(500, 0.6, 0.8, 0.6, 1.4); break; }   // storybook village: pale stones on dark grout
    case 'terracotta': bricks(8, 8, 6, 0.55, 0.9, 1.0, 10); break;
    case 'hedge': fill(0.62); for (let i = 0; i < 520; i++) { const x = r() * S, y = r() * S, a = r() * 7, v = 0.6 + r() * 0.4; wrap(x, y, (px, py) => { g.fillStyle = g8(v); g.beginPath(); g.ellipse(px, py, 9, 5, a, 0, 7); g.fill(); }); } break;
    case 'tile': bricks(6, 6, 4, 0.8, 0.9, 1.0, 2); break;
    // ---- v3 patterns
    case 'stucco': { fill(0.94); const trowel = (n: number, lo: number, hi: number, len: number) => { for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, a = r() * 7; g.strokeStyle = g8(lo + r() * (hi - lo)); g.lineWidth = 6 + r() * 14; g.lineCap = 'round'; wrap(x, y, (px, py) => { g.beginPath(); g.arc(px, py, len, a, a + 1.2 + r()); g.stroke(); }); } }; trowel(160, 0.88, 1.0, 22); trowel(90, 0.78, 0.86, 26); dots(700, 0.82, 1.0, 0.6, 2.2); break; }   // swirl render, no seams
    case 'siding': { const n = 9, h = S / n; for (let j = 0; j < n; j++) { const v = 0.9 + r() * 0.1; g.fillStyle = g8(v); g.fillRect(0, j * h, S, h);   // clapboard: plank with grain + shadow gap + highlights
        for (let k = 0; k < 7; k++) { const y = j * h + 2 + r() * (h - 6); g.strokeStyle = g8(v - 0.08 - r() * 0.1); g.lineWidth = 1 + r() * 1.5; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(S * 0.3, y + (r() - 0.5) * 6, S * 0.7, y + (r() - 0.5) * 6, S, y); g.stroke(); }
        g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, j * h, S, 2); g.fillStyle = g8(0.42); g.fillRect(0, j * h + h - 3, S, 3); } break; }
    case 'shakes': { fill(0.4); const h = S / 10, w = S / 7; for (let j = -1; j < 11; j++) for (let i = -1; i < 8; i++) { const x = i * w + (j % 2) * w * 0.5 + (r() - 0.5) * 3, y = j * h, v = 0.7 + r() * 0.3, k = r() < 0.08 ? -0.25 : 0; g.fillStyle = g8(Math.max(0.2, v + k)); g.beginPath(); g.roundRect(x + 2, y, w - 5, h * 1.3, [0, 0, 10, 14]); g.fill(); g.fillStyle = g8(v - 0.25); g.fillRect(x + 4, y + h * 1.3 - 4, w - 9, 4); g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(x + 4, y + 1, w - 9, 2); } break; }   // wood shingles, staggered
    case 'roofTile': { fill(0.5); const h = S / 9, w = S / 9; for (let j = -1; j < 10; j++) for (let i = -1; i < 10; i++) { const x = i * w + (j % 2) * w * 0.5, y = j * h, v = 0.72 + r() * 0.26;   // barrel tiles: rounded columns with shading
        const grd = g.createLinearGradient(x, 0, x + w, 0); grd.addColorStop(0, g8(v - 0.28)); grd.addColorStop(0.45, g8(v + 0.06)); grd.addColorStop(0.75, g8(v)); grd.addColorStop(1, g8(v - 0.3)); g.fillStyle = grd; wrap(x, y, (px, py) => { g.beginPath(); g.ellipse(px + w / 2, py, w * 0.46, h * 0.62, 0, 0, 7); g.fill(); }); g.fillStyle = g8(0.35); g.fillRect(x, y + h * 0.5, w, h); } break; }
    case 'slate': { fill(0.42); const h = S / 7, w = S / 6; for (let j = -1; j < 8; j++) for (let i = -1; i < 7; i++) { const x = i * w + (j % 2) * w * 0.42 + (r() - 0.5) * 4, y = j * h, v = 0.55 + r() * 0.4; g.fillStyle = g8(v); g.beginPath(); g.moveTo(x + 3, y); g.lineTo(x + w - 3, y); g.lineTo(x + w - 2, y + h * 1.16); g.lineTo(x + 2, y + h * 1.12); g.closePath(); g.fill(); g.fillStyle = g8(Math.max(0.15, v - 0.3)); g.fillRect(x + 3, y + h * 1.05, w - 6, 3); } break; }
    case 'ashlar': { fill(0.62); const rows = 6; for (let j = 0; j < rows; j++) { let x = -(j % 2) * 40; while (x < S) { const w = (0.5 + r()) * S / 3.2, h = S / rows, v = 0.78 + r() * 0.2; g.fillStyle = g8(v); wrap(x, j * h, (px, py) => { g.beginPath(); g.roundRect(px + 3, py + 3, Math.min(w, S - px + 40) - 6, h - 6, 6); g.fill(); g.fillStyle = g8(v + 0.1); g.fillRect(px + 6, py + 5, Math.min(w, S - px + 40) - 10, 3); g.fillStyle = g8(v); }); x += w; } } dots(400, 0.6, 0.9, 0.6, 2); break; }   // large dressed blocks
    case 'cobbleBig': { fill(0.3); const n = 7; for (let j = 0; j < n + 1; j++) for (let i = 0; i < n + 1; i++) { const w = S / n, x = i * w + (j % 2) * w * 0.5 + (r() - 0.5) * w * 0.34, y = j * w + (r() - 0.5) * w * 0.34, v = 0.62 + r() * 0.28;   // irregular rounded cobbles, dark grout
        const rx = w * (0.44 + r() * 0.1), ry = w * (0.42 + r() * 0.1); wrap(x, y, (px, py) => { const grd = g.createRadialGradient(px - rx * 0.3, py - ry * 0.4, 2, px, py, rx); grd.addColorStop(0, g8(Math.min(1, v + 0.14))); grd.addColorStop(1, g8(v - 0.14)); g.fillStyle = grd; g.beginPath(); g.ellipse(px, py, rx, ry, (r() - 0.5) * 0.5, 0, 7); g.fill(); g.strokeStyle = g8(Math.min(1, v + 0.1)); g.lineWidth = 2; g.beginPath(); g.ellipse(px, py - 2, rx - 5, ry - 5, 0, 3.6, 5.8); g.stroke(); }); } break; }
    case 'setts': { fill(0.3); const n = 8; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const w = S / n, x = i * w + (r() - 0.5) * 3, y = j * w, v = 0.62 + r() * 0.3; g.fillStyle = g8(v); g.beginPath(); g.roundRect(x + 3, y + 3, w - 6, w - 6, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(x + 5, y + 4, w - 10, 2); g.fillStyle = g8(v - 0.2); g.fillRect(x + 5, y + w - 7, w - 10, 3); } break; }   // granite setts (stone block road)
    case 'pavers': { fill(0.55); const w = S / 4, h = S / 6; for (let j = -1; j < 7; j++) for (let i = -1; i < 5; i++) { const x = i * w + (j % 2) * w * 0.5, y = j * h, v = 0.82 + r() * 0.14; g.fillStyle = g8(v); g.beginPath(); g.roundRect(x + 3, y + 3, w - 6, h - 6, 5); g.fill(); g.fillStyle = g8(v + 0.06); g.fillRect(x + 6, y + 5, w - 12, 2); g.fillStyle = g8(v - 0.14); g.fillRect(x + 6, y + h - 8, w - 12, 2); } dots(300, 0.5, 0.75, 0.5, 1.6); break; }
    case 'concrete': { fill(0.86); dots(1200, 0.7, 0.98, 0.5, 2.4); strokes(26, 0.72, 0.84, 40, 1.2, 0.3, 2.4); for (let i = 0; i < 5; i++) { const x = r() * S, y = r() * S, rr = 30 + r() * 60; g.strokeStyle = g8(0.74); g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, rr, 0, 7); g.stroke(); } break; }
    case 'terrazzo': { fill(0.93); for (let i = 0; i < 320; i++) { const x = r() * S, y = r() * S, rr = 2 + r() * 6; g.fillStyle = ['#e8e4dc', '#c9c4ba', '#a8a49c', '#8a96a8', '#c9a08a'][Math.floor(r() * 5)]; g.beginPath(); g.ellipse(x, y, rr, rr * (0.7 + r() * 0.5), r() * 7, 0, 7); g.fill(); } break; }
    case 'wainscot': { fill(0.92); const h = S / 2.6; g.fillStyle = g8(0.78); g.fillRect(0, h, S, S - h); g.fillStyle = g8(0.95); g.fillRect(0, 0, S, h - 4); g.fillStyle = g8(0.5); g.fillRect(0, h - 4, S, 4);   // panelled lower band: rails + shadow
        const n = 4, w = S / n; for (let i = 0; i < n; i++) { g.fillStyle = g8(0.99); g.fillRect(i * w + 10, 16, w - 20, h - 40); g.strokeStyle = g8(0.6); g.lineWidth = 3; g.strokeRect(i * w + 10, 16, w - 20, h - 40); g.fillStyle = g8(0.82); g.fillRect(i * w + 24, 30, w - 48, h - 68); } break; }
    case 'floral': { fill(0.9); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const cx = i * 128 + 64 + (j % 2) * 64, cy = j * 128 + 64 + (i % 2) * 64; g.fillStyle = g8(0.72); for (let p = 0; p < 6; p++) { const a = p / 6 * 7; g.beginPath(); g.ellipse(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, 14, 8, a, 0, 7); g.fill(); } g.fillStyle = g8(0.6); g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill(); g.strokeStyle = g8(0.8); g.lineWidth = 2; g.beginPath(); g.moveTo(cx + 12, cy + 14); g.quadraticCurveTo(cx + 34, cy + 40, cx + 26, cy + 62); g.stroke(); } break; }
    case 'stripeWP': { fill(0.95); for (let x = 0; x < S; x += 52) { g.fillStyle = g8(0.84); g.fillRect(x, 0, 22, S); g.fillStyle = g8(0.88); g.fillRect(x + 34, 0, 6, S); } dots(300, 0.9, 1.0, 0.4, 1.2); break; }
    case 'carpet': { fill(0.85); for (let i = 0; i < 2400; i++) { const x = r() * S, y = r() * S; g.fillStyle = g8(0.6 + r() * 0.4); g.fillRect(x, y, 3, 6 + r() * 4); } break; }
    case 'linen': { fill(0.93); for (let x = 0; x < S; x += 5) { g.fillStyle = x % 10 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.06)'; g.fillRect(x, 0, 2.5, S); g.fillRect(0, x, S, 2.5); } dots(200, 0.85, 1, 0.4, 1); break; }
    case 'leather': { fill(0.82); dots(900, 0.7, 0.9, 1.4, 3.5); dots(500, 0.9, 1.0, 1, 2.4); strokes(40, 0.68, 0.8, 18, 1.5, 0.5, 3); break; }
    case 'wicker': { fill(0.88); for (let y = 0; y < S; y += 13) for (let x = 0; x < S; x += 26) { const v = 0.74 + r() * 0.18; g.fillStyle = g8(v); g.beginPath(); g.ellipse(x + 13, y + 6, 12, 5.5, (x / 26 + y / 13) % 2 ? 0.2 : -0.2, 0, 7); g.fill(); g.strokeStyle = g8(v - 0.2); g.lineWidth = 1.5; g.beginPath(); g.ellipse(x + 13, y + 6, 12, 5.5, 0, 0, 7); g.stroke(); } break; }
    case 'tileWall': { fill(0.7); const w = S / 6, h = S / 9; for (let j = -1; j < 10; j++) for (let i = -1; i < 7; i++) { const x = i * w + (j % 2) * w * 0.5, y = j * h, v = 0.9 + r() * 0.1; const grd = g.createLinearGradient(x, y, x, y + h); grd.addColorStop(0, g8(v + 0.05)); grd.addColorStop(0.7, g8(v)); grd.addColorStop(1, g8(v - 0.12)); g.fillStyle = grd; g.beginPath(); g.roundRect(x + 3, y + 2, w - 6, h - 4, 3); g.fill(); } break; }
    case 'herringbone': { const planks = (x: number, y: number, a: number, l: number, w: number) => { const v = 0.8 + r() * 0.2; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = g8(v); g.fillRect(0, -w / 2, l, w); for (let k = 0; k < 4; k++) { g.strokeStyle = g8(v - 0.08 - r() * 0.1); g.lineWidth = 1; g.beginPath(); g.moveTo(2, -w / 2 + 3 + k * (w - 6) / 3); g.lineTo(l - 2, -w / 2 + 3 + k * (w - 6) / 3); g.stroke(); } g.strokeStyle = g8(0.4); g.lineWidth = 2; g.strokeRect(0, -w / 2, l, w); g.restore(); };
      fill(0.5); const L = S / 4.2, Wd = S / 9; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const x = i * L * 0.72, y = j * L * 0.72; planks(x, y, Math.PI / 4, L, Wd); planks(x + L * 0.707 + 2, y, -Math.PI / 4, L, Wd); } break; }
    case 'bark2': { fill(0.96); for (let i = 0; i < 40; i++) { const x = r() * S, y = r() * S, w = 8 + r() * 26, h = 3 + r() * 8; g.fillStyle = g8(0.12 + r() * 0.1); g.beginPath(); g.roundRect(x, y, w, h, 3); g.fill(); } strokes(30, 0.8, 0.9, 30, 2, Math.PI / 2, 0.12); break; }   // birch
    case 'lawn': { fill(0.84); dots(120, 0.72, 0.95, 14, 34); strokes(700, 0.6, 1.0, 8, 1.6, -Math.PI / 2, 0.9); for (let i = 0; i < 3; i++) { const y = S * (0.25 + i * 0.25); g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(0, y, S, 8); g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(0, y + 8, S, 8); } break; }   // mown lawn with stripes
    case 'plasterOld': { fill(0.92); dots(700, 0.78, 1.0, 1, 4); for (let i = 0; i < 8; i++) { const x = r() * S, y = r() * S, w = 30 + r() * 90;   // water stains + cracks
        g.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.07})`; g.beginPath(); g.ellipse(x, y, w, w * (0.4 + r() * 0.5), r() * 7, 0, 7); g.fill(); }
        g.strokeStyle = g8(0.6); g.lineWidth = 1.2; for (let i = 0; i < 7; i++) { let x = r() * S, y = r() * S; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 30; y += r() * 24; g.lineTo(x, y); } g.stroke(); } break; }
    case 'gravel': { fill(0.8); for (let i = 0; i < 600; i++) { const x = r() * S, y = r() * S, rr = 2 + r() * 7; g.fillStyle = g8(0.55 + r() * 0.4); g.beginPath(); g.ellipse(x, y, rr, rr * 0.75, r() * 7, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(x + 1, y + rr * 0.5, rr * 0.9, rr * 0.4, 0, 0, 7); g.fill(); } break; }
    case 'chalkboard': { fill(0.16); dots(160, 0.1, 0.2, 3, 14); g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { const y = r() * S; g.beginPath(); g.moveTo(r() * S, y); g.lineTo(r() * S, y + (r() - 0.5) * 8); g.stroke(); } break; }
    case 'paint': { fill(0.96); dots(260, 0.88, 1.0, 1, 3); break; }   // smooth painted wood / metal: near-clean
  }
}
export type PBRSet = {map: THREE.CanvasTexture; normalMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture};
const PBR_C = new Map<Tex, PBRSet>();
function makeNormalAndRough(albedoCanvas: HTMLCanvasElement, size: number, strength = 2.0, baseRough = 0.8): {n: THREE.CanvasTexture; r: THREE.CanvasTexture} {
  const S = size, ctx = albedoCanvas.getContext('2d')!;
  const src = ctx.getImageData(0, 0, S, S).data;
  const nc = document.createElement('canvas'); nc.width = nc.height = S;
  const ng = nc.getContext('2d')!; const ni = ng.createImageData(S, S);
  const rc = document.createElement('canvas'); rc.width = rc.height = S;
  const rg = rc.getContext('2d')!; const ri = rg.createImageData(S, S);
  const h = (x: number, y: number) => src[(((y + S) % S) * S + ((x + S) % S)) * 4] / 255;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (h(x + 1, y - 1) + 2 * h(x + 1, y) + h(x + 1, y + 1)) - (h(x - 1, y - 1) + 2 * h(x - 1, y) + h(x - 1, y + 1));
    const dy = (h(x - 1, y + 1) + 2 * h(x, y + 1) + h(x + 1, y + 1)) - (h(x - 1, y - 1) + 2 * h(x, y - 1) + h(x + 1, y - 1));
    const nx = -dx * strength, ny = -dy * strength, nz = 1;
    const len = Math.hypot(nx, ny, nz) || 1;
    const idx = (y * S + x) * 4;
    ni.data[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
    ni.data[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
    ni.data[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
    ni.data[idx + 3] = 255;
    // Darker crevices = slightly rougher for natural micro-occlusion
    const rv = Math.max(0.08, Math.min(1, baseRough + (0.85 - h(x, y)) * 0.25));
    const rb = Math.round(rv * 255);
    ri.data[idx] = ri.data[idx + 1] = ri.data[idx + 2] = rb; ri.data[idx + 3] = 255;
  }
  ng.putImageData(ni, 0, 0); rg.putImageData(ri, 0, 0);
  const n = new THREE.CanvasTexture(nc); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.anisotropy = 8;
  const r = new THREE.CanvasTexture(rc); r.wrapS = r.wrapT = THREE.RepeatWrapping; r.anisotropy = 8;
  return {n, r};
}
const ROUGH_BASE: Record<Tex, [number, number]> = {
  wood: [0.62, 1.8], floor: [0.52, 1.5], bark: [0.94, 3.0], brick: [0.90, 2.8],
  plaster: [0.84, 1.2], stone: [0.88, 2.6], blocks: [0.86, 2.4], shingles: [0.82, 2.6],
  leaves: [0.90, 1.6], fabric: [0.95, 1.4], stripes: [0.88, 1.0], metal: [0.30, 0.7],
  snow: [0.88, 0.9], grass: [0.92, 1.6], cobble: [0.78, 2.8], sand: [0.94, 1.2],
  dirt: [0.95, 2.0], asphalt: [0.82, 1.8], wallpaper: [0.80, 0.7], straw: [0.94, 2.0],
  skin: [0.70, 0.9],
  planks: [0.66, 1.6], roof: [0.80, 2.6], brick2: [0.90, 2.4], knit: [0.95, 1.2], gingham: [0.92, 1.0], checker: [0.92, 1.0], marble: [0.30, 0.8], darkcobble: [0.74, 3.0], terracotta: [0.82, 2.4], hedge: [0.92, 1.8], tile: [0.35, 1.8],
  stucco: [0.88, 1.6], siding: [0.72, 2.2], shakes: [0.84, 2.8], roofTile: [0.74, 2.8], slate: [0.78, 2.6], ashlar: [0.86, 2.4], cobbleBig: [0.76, 3.0], setts: [0.80, 2.8], pavers: [0.82, 2.2], concrete: [0.86, 1.6], terrazzo: [0.42, 1.2],
  wainscot: [0.42, 1.8], floral: [0.78, 0.9], stripeWP: [0.78, 0.9], carpet: [0.96, 2.0], linen: [0.92, 1.4], leather: [0.52, 1.6], wicker: [0.80, 2.4], tileWall: [0.30, 1.6], herringbone: [0.55, 1.8], bark2: [0.88, 2.6], lawn: [0.92, 1.4],
  plasterOld: [0.88, 1.8], gravel: [0.94, 2.6], chalkboard: [0.92, 0.6], paint: [0.55, 0.5],
};
export function texPBR(kind: Tex): PBRSet {
  const hit = PBR_C.get(kind); if (hit) return hit;
  const Sz = RES[kind] ?? 512;
  S = Sz;
  const c = document.createElement('canvas'); c.width = c.height = Sz; paint(kind, c.getContext('2d')!);
  S = 512;
  const map = new THREE.CanvasTexture(c); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 8;
  const [br, str] = ROUGH_BASE[kind];
  const {n, r} = makeNormalAndRough(c, Sz, str, br);
  const set = {map, normalMap: n, roughnessMap: r};
  PBR_C.set(kind, set); C.set(kind, map);
  return set;
}
export function tex(kind: Tex): THREE.Texture { return texPBR(kind).map; }
/** a copy repeated to cover w x h metres (for ground and walls) */
export function tiled(kind: Tex, w: number, h: number) { const t = tex(kind).clone(); t.needsUpdate = true; t.repeat.set(w / TILE[kind], h / TILE[kind]); return t; }
/** rewrite a geometry's UVs in metres (box projection), so patterns keep the same size on small and large parts */
export function worldUV(g: THREE.BufferGeometry, tile: number) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const [u, v] = ay > ax && ay > az ? [x, z] : ax > az ? [z, y] : [x, y];
    uv[i * 2] = u / tile; uv[i * 2 + 1] = v / tile;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
