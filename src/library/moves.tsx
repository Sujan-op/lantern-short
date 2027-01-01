// LIBRARY moves: named actions for any character. <Actor who="kid" move="punch" t={seconds} at={[x, z]} face={0} expr="angry" />
// face: 0 = toward the camera (+z), 90 = screen right, -90 = screen left, 180 = away. t = seconds since the move started.
// walk / run / sneak travel forward from `at`; pass `to={[x, z]}` to stop there.
import React from 'react';
import {Roblox, type RobloxP, type RWho, type RExpr} from '../engine/chars/roblox';

const sm = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const hit = (t: number, at: number, len = 0.45) => sm(at - len * 0.45, at, t) * (1 - sm(at, at + len * 0.55, t));
type R = Partial<RobloxP> & {rx?: number; rz?: number; dy?: number; dz?: number; dx?: number; ryAdd?: number; speed?: number; step?: number};
// hands are in the character's own frame: +x = its left, y = up from the floor, +z = forward
export const MOVES: Record<string, (t: number) => R> = {
  idle: () => ({}),
  walk: () => ({speed: 1.1, step: 0.5, stride: 1}),
  run: () => ({speed: 2.7, step: 0.55, stride: 1.4}),
  sneak: (t) => ({speed: 0.5, step: 0.35, stride: 0.8, lean: 0.35, nod: -0.2, look: Math.sin(t * 2) * 0.6, hands: {l: [0.3, 0.85, 0.35], r: [-0.3, 0.85, 0.35]}}),
  sleepwalk: () => ({speed: 0.35, step: 0.3, stride: 0.9, sleepwalk: 1}),
  wave: (t) => ({wave: sm(0, 0.3, t), waveT: t}),
  point: (t) => ({hands: {r: [-0.3, 1.1, 0.75], k: sm(0, 0.25, t)}}),
  punch: (t) => { const p = t % 0.9; return {lean: 0.08 + 0.2 * hit(p, 0.4), ryAdd: 0.35 * hit(p, 0.4), dz: 0.18 * hit(p, 0.4),
    hands: {l: [0.18, 1.05, 0.28], r: [-0.12, 1.08, 0.2 + 0.62 * hit(p, 0.4)]}}; },
  comboPunch: (t) => { const p = t % 0.7, side = Math.floor(t / 0.7) % 2; const k = hit(p, 0.3, 0.35);
    return {lean: 0.12, dz: 0.12 * k, ryAdd: (side ? -0.3 : 0.3) * k, hands: {l: [0.15, 1.05, 0.26 + (side ? 0.6 * k : 0)], r: [-0.15, 1.05, 0.26 + (side ? 0 : 0.6 * k)]}}; },
  guard: (t) => ({lean: 0.14, dy: -0.03 + Math.sin(t * 5) * 0.012, hands: {l: [0.14, 1.12, 0.32], r: [-0.14, 1.02, 0.34]}}),
  block: (t) => ({lean: -0.1 * sm(0, 0.15, t), nod: 0.2, hands: {l: [-0.08, 1.2, 0.36], r: [0.08, 1.12, 0.38], k: sm(0, 0.15, t)}}),
  shove: (t) => { const k = sm(0.25, 0.42, t) * (1 - sm(0.7, 1.0, t)); return {lean: 0.3 * k, dz: 0.3 * k, hands: {l: [0.2, 1.0, 0.25 + 0.5 * k], r: [-0.2, 1.0, 0.25 + 0.5 * k], k: sm(0, 0.2, t)}}; },
  hurt: (t) => { const k = hit(t, 0.12, 0.9); return {lean: -0.45 * k, dz: -0.4 * sm(0, 0.35, t), nod: -0.3 * k, arms: {flex: -0.4, abd: 1.0, elbow: 0.3, k}}; },
  dodge: (t) => { const k = hit(t, 0.35, 0.9); return {dx: 0.55 * k, rz: -0.3 * k, lean: 0.2 * k}; },
  kickJump: (t) => { const k = hit(t, 0.45, 0.9); return {dy: 0.65 * k, dz: 1.1 * sm(0.1, 0.75, t), rx: -0.55 * k, sit: k * 0.7, arms: {flex: -0.6, abd: 0.9, elbow: 0.4, k}}; },
  swing: (t) => { const p = t % 1.1, a = sm(0.1, 0.45, p), s = sm(0.45, 0.62, p); return {ryAdd: 0.5 * a - 1.0 * s, lean: 0.25 * s,
    hands: {r: [-0.45 + 0.75 * s, 1.5 - 0.65 * s, -0.05 + 0.6 * s]}}; },
  fall: (t) => { const k = sm(0, 0.55, t); return {rx: -1.5 * k, dz: -0.55 * k, dy: 0.12 * k, arms: {flex: 0.6, abd: 1.2, elbow: 0.3, k}}; },
  getUp: (t) => { const k = 1 - sm(0.2, 1.2, t); return {rx: -1.5 * k, dz: -0.55 * k, dy: 0.12 * k, lean: 0.5 * sm(0.2, 0.7, t) * (1 - sm(0.8, 1.3, t))}; },
  jump: (t) => { const p = (t % 0.8) / 0.8; return {dy: 0.55 * 4 * p * (1 - p), arms: {flex: 0.2, abd: 1.4 * 4 * p * (1 - p), elbow: 0.3}}; },
  cheer: (t) => ({dy: Math.abs(Math.sin(t * 7)) * 0.12, hands: {l: [0.42, 1.75, 0.1], r: [-0.42, 1.75, 0.1], k: sm(0, 0.2, t)}}),
  cry: (t) => ({nod: 0.45, lean: 0.12 + Math.sin(t * 9) * 0.02, hands: {l: [0.1, 1.16, 0.34], r: [-0.1, 1.16, 0.34]}}),
  facepalm: (t) => ({nod: 0.3 * sm(0, 0.3, t), hands: {r: [-0.03, 1.28, 0.34], k: sm(0, 0.3, t)}}),
  think: (t) => ({tilt: 0.14, look: Math.sin(t) * 0.25, hands: {r: [-0.04, 1.0, 0.33], l: [0.12, 0.86, 0.3], k: sm(0, 0.3, t)}}),
  shiver: (t) => ({lean: 0.14 + Math.sin(t * 40) * 0.02, dx: Math.sin(t * 47) * 0.008, hands: {l: [-0.22, 0.92, 0.28], r: [0.22, 0.96, 0.3]}}),
  dance: (t) => ({dy: Math.abs(Math.sin(t * 6)) * 0.07, ryAdd: Math.sin(t * 3) * 0.45, sway: 2, hands: {l: [0.45, 1.0 + 0.4 * Math.max(0, Math.sin(t * 6)), 0.2], r: [-0.45, 1.0 + 0.4 * Math.max(0, -Math.sin(t * 6)), 0.2]}}),
  whisper: (t) => ({lean: 0.18, tilt: -0.12, hands: {r: [-0.16, 1.17, 0.32], k: sm(0, 0.3, t)}}),
  carry: () => ({hands: {l: [0.17, 0.86, 0.4], r: [-0.17, 0.86, 0.4]}, lean: -0.04}),
  sit: () => ({sit: 1, sitFix: true}),
  lookAround: (t) => ({look: Math.sin(t * 2.4) * 1.0}),
  scaredBack: (t) => ({dz: -0.5 * sm(0, 0.6, t), lean: -0.22, hands: {l: [0.28, 1.1, 0.34], r: [-0.28, 1.1, 0.34], k: sm(0, 0.2, t)}}),
};
export type MoveName = keyof typeof MOVES;
type A = {who: RWho; move?: string; t: number; at: [number, number]; to?: [number, number]; face?: number; expr?: RExpr; talk?: number; y?: number; s?: number; delay?: number};
export const Actor: React.FC<A> = ({who, move = 'idle', t: T, at, to, face = 0, expr = 'neutral', talk, y = 0, s = 1, delay = 0}) => {
  const fn = MOVES[move]; if (!fn) throw new Error(`Unknown move "${move}". See src/library/moves.tsx`);
  const t = Math.max(0, T - delay), m = fn(t);
  const {rx = 0, rz = 0, dy = 0, dx = 0, dz = 0, ryAdd = 0, speed, step, ...pose} = m;
  let ry = face * Math.PI / 180, x = at[0], z = at[1], walk: number | undefined, stride = pose.stride;
  if (speed) {
    const len = to ? Math.hypot(to[0] - at[0], to[1] - at[1]) : Infinity, d = Math.min(len, speed * t);
    if (to) ry = Math.atan2(to[0] - at[0], to[1] - at[1]);
    x += Math.sin(ry) * d; z += Math.cos(ry) * d; walk = d / step!;
    if (d >= len) { stride = 0; walk = 0; }
  }
  const fw = [Math.sin(ry), Math.cos(ry)];
  x += fw[0] * dz + fw[1] * dx; z += fw[1] * dz - fw[0] * dx;
  return (<group position={[x, y + dy, z]} rotation={[0, ry + ryAdd, 0]} scale={s}><group rotation={[rx, 0, rz]}>
    <Roblox c={{...pose, who, expr, p: [0, 0, 0], ry: 0, walk, stride, stepLen: step, talk, t: T, blink: true}} />
  </group></group>);
};
