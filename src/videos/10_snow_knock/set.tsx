// Draws whatever episode.ts says. Normally there is nothing to change here.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import type {Stage} from './stage';
import {SHOT_REAL, END_REAL} from '@story/timeline';
import {Env} from '../../library/envs';
import {Actor} from '../../library/moves';
import {Prop} from '../../library/props';
import {SHOTS, KEYWORDS as KW} from './episode';
import {MOUTH} from './mouth';
import {VOICE, BED} from './audio';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: VOICE, bed: BED};
export const KEYWORDS = new Set(KW);
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const shotAtT = (t: number) => Object.entries(SHOT_REAL).reduce((a, [n, s]) => (s <= t + 1e-6 ? [n, s as number] : a), ['', 0] as [string, number]);
export const SetBefore: React.FC<P> = ({f}) => <Env name={SHOTS[shotAtT(f / 30)[0]].env} f={f} />;
const FaceKey: React.FC<{cam: THREE.Vector3; at: [number, number, number]}> = ({cam, at}) => {
  const tgt = React.useMemo(() => new THREE.Object3D(), []), sub = new THREE.Vector3(...at), d = cam.clone().sub(sub).setY(0).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.75);
  tgt.position.copy(sub);
  return <><primitive object={tgt} /><directionalLight position={[sub.x + d.x * 8, sub.y + 4, sub.z + d.z * 8]} target={tgt} intensity={1.2} color="#ffe2cc" /></>;
};
export const SetAfter: React.FC<P> = ({f, cam}) => {
  const T = f / 30, [n, start] = shotAtT(T), s = SHOTS[n], talk = MOUTH[f] ?? 0, fx = s.focus ?? [0, 0];
  return (<group key={n}>
    {s.props?.map(([name, x, z, ry, sc, y], i) => <Prop key={i} name={name} p={[x, y ?? 0, z]} ry={ry} s={sc} />)}
    {s.actors?.map((a, i) => <Actor key={i} {...a} t={T - start} talk={a.talks ? talk : undefined} />)}
    <FaceKey cam={cam} at={[fx[0], 1.2, fx[1]]} />
  </group>);
};
export const Overlay: React.FC<{f: number}> = ({f}) => {
  const t = f / 30, fade = Math.min(1, Math.max(0, (t - END_REAL + 0.45) / 0.4));
  return (<div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 52%, rgba(10,8,30,0.5) 100%)'}} />
    {fade > 0 && <div style={{position: 'absolute', inset: 0, background: '#000', opacity: fade}} />}
  </div>);
};
