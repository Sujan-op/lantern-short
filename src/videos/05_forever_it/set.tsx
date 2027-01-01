// "Forever It": Maple Street at sunset. Scenery, cast and screen effects.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {Suburb} from '../../engine/kits/suburb/suburb';
import type {Stage} from './stage';
import {Sky, Cobbles, Arch, Bunting, Leaves, Rays, FaceKey, sm, rand} from './scene';
import {Cast} from './cast';
import {SHOTS, shotNameAt, start, end} from './shots';
import {VOICE, BED} from './audio';
import {END_REAL} from '@story/timeline';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: VOICE, bed: BED};
export const KEYWORDS = new Set(['it', 'forever', 'face', 'grey', 'orange', 'slowest', 'turtle', 'sunset', 'back', "you're"]);
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({f, cam, tod}) => { const n = shotNameAt(f / 30); return (<>
  <Suburb lampsOff={tod !== 'rbxdusk'} noSky clearRoad /><Sky dusk={SHOTS[n].dusk} /><Cobbles />{!SHOTS[n].noArch && <><Arch /><Bunting f={f} /></>}<Leaves f={f} cam={cam} />
</>); };
export const SetAfter: React.FC<P> = ({f, cam, tod}) => {
  const T = f / 30, n = shotNameAt(T), s = SHOTS[n];
  return (<><Cast key={n} shot={n} u={T - start(n)} d={end(n) - start(n)} T={T} />{tod === 'rbxgold' && <Rays />}
    <FaceKey cam={cam} at={s.face ?? s.look} k={s.key ?? (s.face ? (tod === 'rbxdusk' ? 1.25 : 1.35) : 0.4)} /></>);
};

// ---------------- screen effects: vignette, speed lines + colour split on hits, flashback tint, fade out
const HITS: [string, number][] = [['forever', 0], ['youre', 0], ['tagback', 0.4], ['rise', 1.2]];
export const Overlay: React.FC<{f: number; width: number; height: number}> = ({f, width, height}) => {
  const t = f / 30, n = shotNameAt(t), r = rand(23 + Math.floor(f / 2));
  const hit = Math.max(0, ...HITS.map(([s, o]) => { const u = t - start(s) - o; return u >= 0 ? 1 - u / 0.55 : 0; }));
  const tint = n === 'years' ? 'rgb(150,112,70)' : n === 'remember' ? 'rgb(235,170,90)' : null;
  const fade = sm(END_REAL - 0.45, END_REAL - 0.03, t);
  return (<div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    {tint && <div style={{position: 'absolute', inset: 0, background: tint, mixBlendMode: n === 'years' ? 'color' : 'soft-light', opacity: n === 'years' ? 0.75 : 0.85}} />}
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 52%, rgba(28,8,36,0.5) 100%)'}} />
    <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', background: 'radial-gradient(ellipse 70% 30% at 62% 8%, rgba(255,170,80,0.28), rgba(0,0,0,0) 70%)'}} />
    {hit > 0 && <svg width={width} height={height} viewBox="0 0 540 960" style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 70}, (_, i) => { const a = r() * Math.PI * 2, r0 = 250 + r() * 110, w = 0.006 + r() * 0.012;
        const pt = (rr: number, aa: number) => `${270 + Math.cos(aa) * rr},${440 + Math.sin(aa) * rr * 1.45}`;
        return <polygon key={i} points={`${pt(r0, a)} ${pt(700, a - w)} ${pt(700, a + w)}`} fill="#fff" opacity={hit * 0.75} />; })}
    </svg>}
    {hit > 0 && <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: hit, boxShadow: `inset ${width * 0.04}px 0 ${width * 0.09}px rgba(255,0,60,0.6), inset -${width * 0.04}px 0 ${width * 0.09}px rgba(0,190,255,0.6)`}} />}
    {fade > 0 && <div style={{position: 'absolute', inset: 0, background: '#000', opacity: fade}} />}
  </div>);
};
