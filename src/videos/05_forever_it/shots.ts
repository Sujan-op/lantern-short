// The shot list: one camera move per shot. Road runs along x (centre z = 12.5), the sun sets at +x.
// Camera looking +x: +z is screen right. Times come from the timeline (your voice), so nothing here is in seconds.
import {SHOT_REAL, END_REAL} from '@story/timeline';
type V3 = [number, number, number];
export type Shot = {eye: V3; eye1?: V3; look: V3; look1?: V3; fov: number; fov1?: number; dusk: number; face?: V3; noArch?: boolean; key?: number; why: string};
export const SHOTS: Record<string, Shot> = {
  hook: {eye: [-3, 6.6, 12.5], eye1: [0, 6.0, 12.5], look: [12, 5.0, 12.5], fov: 52, dusk: 0, why: 'rule sign + giant on frame 0, push in'},
  sundown: {eye: [-6, 3.2, 12.9], eye1: [-3.4, 2.1, 12.8], look: [8, 2.3, 12.5], fov: 50, dusk: 0.15, why: 'fly down to the tag game'},
  tag:     {eye: [-3, 2.3, 11.1], eye1: [-2.2, 1.9, 11.4], look: [2.1, 1.0, 12.45], fov: 36, dusk: 0.15, face: [2.2, 1.2, 12.5], why: 'snap close on the touch'},
  forever: {eye: [-1.3, 1.5, 12.2], eye1: [-0.3, 1.42, 12.2], look: [2, 1.2, 12.2], fov: 36, dusk: 0.2, face: [2, 1.2, 12.2], why: 'face gone'},
  face:    {eye: [10.4, 1.2, 13.2], eye1: [10.6, 1.25, 13.3], look: [14.5, 1.25, 12.35], look1: [23, 5.5, 12.2], fov: 42, fov1: 62, dusk: 0.3, face: [14.5, 1.2, 12.3], why: 'tilt up to the giant, kid eye level'},
  fast:    {eye: [-5, 3.8, 12.5], eye1: [-2.5, 2.7, 12.5], look: [6, 0.9, 12.5], fov: 52, dusk: 0, face: [3, 1.2, 12.5], why: 'wide: everyone playing fast'},
  springs: {eye: [-1.6, 1.0, 11.8], eye1: [-0.8, 1.1, 12], look: [4, 1.7, 12.5], fov: 50, dusk: 0, face: [4, 1.6, 12.5], why: 'low angle on the spring shoes'},
  porch:   {eye: [4.4, 1.7, 12.6], eye1: [3.4, 1.55, 11], look: [3, 1.35, 6.2], fov: 40, dusk: 0, face: [3, 1.3, 6.4], why: 'push in on Sam at his door'},
  grandpa: {eye: [-1.3, 1.9, 14.4], eye1: [-0.3, 1.65, 13.8], look: [4.4, 1.0, 12.2], fov: 42, dusk: 0.05, face: [4.4, 1.2, 12.2], noArch: true, why: 'the long reach'},
  rule:    {eye: [-0.8, 2.7, 12.5], eye1: [1.6, 3.4, 12.5], look: [9, 4.3, 12.5], fov: 44, dusk: 0.2, why: 'the sign again'},
  run:     {eye: [-4.5, 1.4, 12.5], eye1: [-5.5, 2.2, 12.5], look: [6, 1.8, 12.5], fov: 52, dusk: 0.4, face: [3, 1.2, 12.5], why: 'pull back as they scatter'},
  me:      {eye: [0.2, 1.4, 12.5], eye1: [1.0, 1.36, 12.5], look: [3, 1.2, 12.5], fov: 38, dusk: 0.3, face: [3, 1.2, 12.5], why: 'hero to camera'},
  turtle: {eye: [-1.3, 0.75, 13.1], eye1: [-0.8, 0.75, 13.0], look: [3, 0.6, 12.15], fov: 44, dusk: 0.3, face: [3, 0.8, 12.5], why: 'floor level'},
  gline: {eye: [1.8, 1.75, 11.8], eye1: [2.6, 1.65, 10.8], look: [3.15, 1.35, 6.4], fov: 40, dusk: 0.15, face: [3, 1.3, 6.4], why: 'the planted line, slow creep'},
  clock:   {eye: [8, 1.5, 11.5], eye1: [11, 2.6, 10.2], look: [18, 7.6, 6.5], look1: [18, 8.1, 6.5], fov: 42, fov1: 34, dusk: 0.35, why: 'push to the stopped hands'},
  four:    {eye: [-2.5, 2.3, 12.5], eye1: [-2, 1.8, 12.5], look: [6, 1.1, 12.5], look1: [20, 3.6, 11], fov: 52, dusk: 0.55, face: [3, 1.2, 12.5], why: 'from the game up to the setting sun'},
  rise: {eye: [5, 0.7, 14.2], eye1: [6, 0.75, 13.9], look: [19, 2.2, 12.5], look1: [19, 5.0, 12.5], fov: 60, dusk: 0.8, noArch: true, why: 'it rises out of its shadow'},
  tall: {eye: [6.5, 1.0, 8.6], eye1: [7, 1.1, 9.0], look: [19, 2.8, 11.6], look1: [19, 7.8, 12.5], fov: 58, dusk: 0.8, noArch: true, why: 'tilt the whole height'},
  snap:    {eye: [-0.6, 1.0, 11], eye1: [0.2, 0.85, 11.3], look: [3.4, 0.8, 12.6], fov: 46, dusk: 0.82, face: [3.2, 1, 12.5], noArch: true, why: 'springs break'},
  door: {eye: [3.7, 1.75, 13], eye1: [3.3, 1.6, 11.4], look: [3, 1.3, 6.2], fov: 38, dusk: 0.84, face: [3, 1.3, 6.4], why: 'locked'},
  alone:   {eye: [-2.5, 5.5, 12.5], eye1: [-6, 9.5, 12.5], look: [7, 1.2, 12.5], fov: 50, dusk: 0.86, face: [2.5, 1.2, 12.5], noArch: true, why: 'crane up: alone with it'},
  hand:    {eye: [-1, 1.25, 11.2], eye1: [-0.3, 1.3, 11.4], look: [2.5, 1.45, 12.5], look1: [2.5, 1.3, 12.5], fov: 42, dusk: 0.88, face: [2.5, 1.2, 12.5], noArch: true, why: 'the hand comes down'},
  youre:   {eye: [0.1, 1.3, 12.3], eye1: [0.8, 1.3, 12.4], look: [2.5, 1.22, 12.5], fov: 36, dusk: 0.9, face: [2.5, 1.2, 12.5], noArch: true, why: 'grey climbs'},
  sun: {eye: [-1.6, 1.3, 13.3], eye1: [-0.9, 1.3, 13.2], look: [10, 2.0, 11.6], fov: 42, dusk: 0.92, noArch: true, face: [2.5, 1.2, 12.5], why: 'last sliver of sun'},
  remember: {eye: [2.3, 1.95, 9.2], eye1: [2.4, 1.9, 8.6], look: [2.6, 1.8, 6.4], fov: 36, dusk: 0.05, face: [2.6, 1.8, 6.4], why: 'warm flashback'},
  stay: {eye: [0.5, 1.2, 12.1], eye1: [1.2, 1.22, 12.2], look: [2.5, 1.25, 12.5], fov: 34, dusk: 0.94, face: [2.5, 1.2, 12.5], key: 2.3, why: 'eyes, he decides'},
  tagback: {eye: [2.6, 1.0, 16], eye1: [3.4, 1.0, 15.2], look: [4.7, 1.15, 12.5], fov: 46, dusk: 0.95, noArch: true, face: [4, 1.2, 12.5], key: 1.8, why: 'side on: the hand reaches the giant'},
  crack:   {eye: [-5, 1.5, 12.5], eye1: [-3, 1.3, 12.5], look: [7, 4.8, 12.5], fov: 58, dusk: 0.95, face: [4, 1.2, 12.5], why: 'low: the shell breaks'},
  reveal:  {eye: [1.2, 1.25, 12.5], eye1: [2.2, 1.2, 12.5], look: [4.4, 1.12, 12.5], fov: 34, dusk: 0.45, face: [4.4, 1.2, 12.5], why: 'the face'},
  years:   {eye: [-3, 2.3, 12.5], eye1: [-5, 3.8, 12.5], look: [5, 0.9, 12.5], fov: 50, dusk: 0.6, face: [4, 1.2, 12.5], why: 'memory: left alone'},
  walk:    {eye: [-4.5, 1.8, 12.5], eye1: [-3.2, 1.7, 12.5], look: [6, 1.3, 12.5], fov: 44, dusk: 0.6, face: [1, 1.2, 12.5], why: 'walking into the sunset'},
  end:     {eye: [-4, 2, 12.5], eye1: [-6.5, 6.5, 12.5], look: [9, 2.4, 12.5], look1: [10, 4.4, 12.5], fov: 52, dusk: 0.9, face: [3, 1.2, 12.5], why: 'crane up to the sign'},
};
export const ORDER = Object.keys(SHOT_REAL);
export const start = (n: string) => SHOT_REAL[n];
export const end = (n: string) => { const i = ORDER.indexOf(n); return i + 1 < ORDER.length ? SHOT_REAL[ORDER[i + 1]] : END_REAL; };
export const shotNameAt = (t: number) => { let r = ORDER[0]; for (const n of ORDER) if (SHOT_REAL[n] <= t + 1e-6) r = n; return r; };
