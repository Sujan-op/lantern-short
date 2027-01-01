import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOTS} from './episode';
export const PROPS: Props = {};
export const TAKES: Take[] = SHOTS.map((s) => ({name: s.n, why: s.m, keys: [K(s.t, ['pos:' + [...s.look.map((v, i) => (v + s.look1[i]) / 2), 0.5].join(',')], 'MS', 0, 0, s.fov,
  {eye: s.eye, eye1: s.eye1, look: s.look, look1: s.look1, ecu: true, occOK: true, dof: s.fov <= 30 ? 8 : 3} as any)]}));
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
