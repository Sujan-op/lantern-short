import type {Tod} from '../../engine/look/look';
import {start} from './shots';
export const TOD: [number, Tod][] = [[0, 'rbxgold'], [start('rise'), 'rbxdusk'], [start('remember'), 'rbxgold'], [start('stay'), 'rbxdusk'], [start('reveal'), 'rbxgold'], [start('end'), 'rbxdusk']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
