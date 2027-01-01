import type {Tod} from '../../engine/look/look';
import {SHOT_REAL} from '@story/timeline';
import {ENVS} from '../../library/envs';
import {SHOTS} from './episode';
export const TOD: [number, Tod][] = Object.entries(SHOT_REAL).map(([n, t]) => [t, ENVS[SHOTS[n].env].tod]);
// Activate Video.tsx interior lamp-pool rig for all livingRoom shots
export const INTERIOR = {
  shots: Object.keys(SHOTS).filter((n) => SHOTS[n].env === 'livingRoom'),
  centre: [0, -1.0] as [number, number],
  pool: [0, 0.2, -1.0] as [number, number, number],
  lamp: [0, 2.5, -1.4] as [number, number, number],
  lampPt: [0, 2.35, -1.4] as [number, number, number],
  cool: [0, 2.2, 1.5] as [number, number, number],
  warm: [0, 2.1, -2.5] as [number, number, number],
};
export const MOOD = (_f: number) => 0;
