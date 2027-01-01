import type {Tod} from '../../engine/look/look';
import {SHOTS} from './episode';
export const TOD: [number, Tod][] = SHOTS.map((s) => [s.t, s.tod]);
export const INTERIOR = null as any;
export const MOOD = (_f: number) => 0;
