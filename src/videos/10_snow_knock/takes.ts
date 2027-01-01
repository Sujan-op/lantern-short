import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL} from '@story/timeline';
import {SHOTS} from './episode';
type V3 = [number, number, number];
// eye offset from the focus point, look height, vertical field of view
const CAMS: Record<string, {eye: V3; y: number; fov: number}> = {
  establish: {eye: [0, 6.5, 15], y: 2.0, fov: 52}, wide: {eye: [0, 2.3, 7.5], y: 1.0, fov: 44}, full: {eye: [0, 1.6, 5.2], y: 0.9, fov: 40},
  medium: {eye: [0, 1.4, 3.2], y: 1.05, fov: 38}, close: {eye: [0, 1.3, 2.5], y: 1.18, fov: 34}, low: {eye: [0.9, 0.35, 3.6], y: 1.15, fov: 48},
  high: {eye: [0, 5.5, 5], y: 0.5, fov: 46}, side: {eye: [4.8, 1.4, 1.4], y: 1.0, fov: 40},
};
const ADULTS = ['dad', 'mom', 'ollie', 'mrsgreen', 'granny', 'ranger', 'icecream'];
export const PROPS: Props = {};
export const TAKES: Take[] = Object.keys(SHOT_REAL).map((n) => {
  const s = SHOTS[n]; if (!s) throw new Error(`Shot [${n}] is in script.txt but not in episode.ts`);
  const c = CAMS[s.cam], [fx, fz] = s.focus ?? [0, 0];
  // grown-ups are taller: lift the camera for close shots of them
  const lift = (s.cam === 'close' || s.cam === 'medium') && ADULTS.includes(s.actors?.[0]?.who ?? '') ? 0.3 : 0;
  const eye: V3 = [fx + c.eye[0], c.eye[1] + lift, fz + c.eye[2]], look: V3 = [fx, c.y + lift, fz], push = s.push ?? 'in';
  const d = eye.map((v, i) => v - look[i]) as V3;
  const scaled = (k: number): V3 => [look[0] + d[0] * k, look[1] + d[1] * k, look[2] + d[2] * k];
  const eye1: V3 = push === 'in' ? scaled(0.84) : push === 'out' ? scaled(1.2) : push === 'left' ? [eye[0] - 0.7, eye[1], eye[2]] : push === 'right' ? [eye[0] + 0.7, eye[1], eye[2]] : push === 'up' ? [eye[0], eye[1] + 1.6, eye[2] + 0.6] : eye;
  return {name: n, why: n, keys: [K(SHOT_REAL[n], ['pos:' + [...look, 0.5].join(',')], 'MS', 0, 0, c.fov, {eye, eye1, look, ecu: true, occOK: true, dof: s.cam === 'close' ? 10 : 5})]};
});
export const KICKS: Kick[] = Object.keys(SHOT_REAL).filter((n) => SHOTS[n]?.shake).map((n) => ({t: SHOT_REAL[n] + 0.35, a: 8, z: SHOTS[n].shake!}));
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
