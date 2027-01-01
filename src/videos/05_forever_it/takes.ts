import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOTS, ORDER, start} from './shots';
export const PROPS: Props = {};
export const TAKES: Take[] = ORDER.map((n) => { const s = SHOTS[n]; return {name: n, why: s.why, keys: [
  K(start(n), ['pos:' + [...s.look, 0.5].join(',')], 'MS', 0, 0, s.fov, {eye: s.eye, eye1: s.eye1, look: s.look, look1: s.look1, fov1: s.fov1, ecu: true, occOK: true, dof: n === 'hook' || n === 'alone' || n === 'end' ? 6 : 14})]}; });
export const KICKS: Kick[] = [{t: start('tag') + 0.55, a: 5, z: 0.02}, {t: start('forever'), a: 9, z: 0.04}, {t: start('rise') + 1.2, a: 7, z: 0.02},
  {t: start('snap') + 0.45, a: 6, z: 0.02}, {t: start('youre'), a: 9, z: 0.04}, {t: start('tagback') + 0.4, a: 12, z: 0.06}, {t: start('crack') + 1.0, a: 8, z: 0.02}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [{t: start('forever'), a: 0.55}, {t: start('youre'), a: 0.45}, {t: start('tagback') + 0.4, a: 0.85}, {t: start('reveal'), a: 0.8}];
