// Who is on screen in every shot, and what they do. u = seconds since the shot started, d = shot length, T = absolute time.
import React from 'react';
import {Roblox, type RobloxP} from '../../engine/chars/roblox';
import {Cursed, sm, Ring} from './scene';
import {Turtle, Spring, Stick, GreyHand, Shards, Porch, ClockTower} from './props';
import {start} from './shots';
import {MOUTH} from './mouth';

const CAM = -Math.PI / 2, AWAY = Math.PI / 2, PZ = Math.PI / 2 * 0;   // yaw: facing -x (camera), +x (away), +z
const run = (who: RobloxP['who'], x: number, z: number, ry: number, u: number, v: number, extra: Partial<RobloxP> = {}) => {
  const d = u * v;
  return <Roblox key={who + z} c={{who, p: [x + Math.sin(ry) * d, 0, z + Math.cos(ry) * d], ry, walk: d / 0.5, stride: 1.4, t: u, expr: 'scared', ...extra}} />;
};
const giant = (x: number, o: {y?: number; lean?: number; crack?: number; z?: number} = {}, t = 0) => (
  <group key="giant" position={[x, o.y ?? 0, o.z ?? 12.5]} scale={7}>
    <Cursed c={{who: 'forever', p: [0, 0, 0], ry: CAM, expr: 'blank', t, lean: o.lean ?? 0.08, nod: 0.22, blink: false}} curse={{o: [x, 4, o.z ?? 12.5], r: 60, crack: o.crack ?? 1}} />
  </group>);

export const Cast: React.FC<{shot: string; u: number; d: number; T: number}> = ({shot, u, d, T}) => {
  const talk = MOUTH[Math.floor(T * 30)] ?? 0;
  const out: React.ReactNode[] = [];
  const add = (...n: React.ReactNode[]) => out.push(...n.map((x, i) => <React.Fragment key={out.length + '.' + i}>{x}</React.Fragment>));
  const curseKid = (r: number, p: [number, number, number], c: Partial<RobloxP> = {}) => <Cursed c={{who: 'kid', p, ry: CAM, t: T, expr: 'scared', ...c}} curse={{o: [p[0], 1.05, p[2] + 0.32], r}} />;
  const grandpaOnPorch = (expr: RobloxP['expr']) => add(<Porch />, <Roblox c={{who: 'ollie', p: [2.6, 0.26, 6.3], ry: PZ + 0.25, expr, t: T, talk, blink: true, nod: 0.04 * talk}} />);
  switch (shot) {
    case 'hook': case 'sundown': {
      const T0 = T, x = 3.6 - T0 * 0.35;
      add(giant(22, {lean: 0.04}, T),
        <Roblox c={{who: 'sam', p: [x, 0, 11.5], ry: CAM, walk: T0 * 2.3 / 0.48, stride: 1.4, expr: 'laugh', t: T}} />,
        <Roblox c={{who: 'nina', p: [x + 1.15, 0, 12.1], ry: CAM + 0.15, walk: T0 * 2.3 / 0.48 + 0.4, stride: 1.4, expr: 'grin', t: T, hands: {r: [-0.3, 0.85, 0.65], k: 1}}} />,
        <Roblox c={{who: 'kid', p: [3.8, 0, 13.7], ry: CAM - 0.12, expr: 'worried', t: T, blink: true}} />,
        <Roblox c={{who: 'maya', p: [6.2, 0, 10.4], ry: CAM + 0.3, expr: 'laugh', t: T, wave: 1, waveT: T}} />,
        <Roblox c={{who: 'leo', p: [6.8, 0, 14.6], ry: CAM - 0.4, expr: 'smile', t: T}} />);
      break; }
    case 'tag': {
      const touch = 0.55, r = sm(touch, d + 0.2, u) * 0.95, back = sm(touch + 0.4, d, u);
      add(<Cursed c={{who: 'sam', p: [2.0, 0, 12.2], ry: CAM, expr: u < touch ? 'smile' : 'scared', t: T, look: 0.35 * sm(touch, touch + 0.3, u)}} curse={{o: [2.0, 0.98, 12.5], r}} />,
        <Roblox c={{who: 'nina', p: [2.25 + back * 0.4, 0, 12.92 + back * 0.4], ry: CAM + 0.1, expr: u < touch ? 'grin' : 'scared', t: T, hands: {r: [2.04, 1.0, 12.47], k: sm(0.15, 0.5, u) * (1 - back), space: 'world'}}} />,
        <Roblox c={{who: 'kid', p: [4.6, 0, 10.2], ry: CAM + 0.3, expr: 'scared', t: T}} />);
      break; }
    case 'forever':
      add(<Cursed c={{who: 'sam', p: [2.0, 0, 12.2], ry: CAM, expr: 'blank', t: T}} curse={{o: [2.0, 0.98, 12.5], r: 0.95 + sm(0, 0.35, u) * 1.2}} />,
        <Ring t={u} at={0} p={[2, 0.06, 12.2]} />);
      break;
    case 'face':
      add(giant(24, {lean: 0.1}, T), <Cursed c={{who: 'sam', p: [14.5, 0, 12.35], ry: CAM, expr: 'blank', t: T, nod: 0.08}} curse={{o: [14.5, 1, 12.35], r: 30}} />);
      break;
    case 'fast':
      add(run('sam', 7, 10.8, CAM + 0.25, u, 2.4, {expr: 'laugh'}), run('nina', 8.3, 11.5, CAM + 0.2, u, 2.4, {expr: 'grin'}),
        run('maya', -0.5, 14, AWAY - 0.2, u, 2.2, {expr: 'laugh'}), run('leo', -1.8, 14.6, AWAY - 0.25, u, 2.1, {expr: 'grin'}),
        run('dad', 9, 14.5, CAM - 0.3, u, 2.0), run('mom', 2, 9.6, AWAY + 0.15, u, 1.8, {expr: 'laugh'}),
        <Roblox c={{who: 'kid', p: [3, 0, 12.6], ry: CAM, expr: 'worried', t: T, look: Math.sin(u * 3) * 0.7}} />);
      break;
    case 'springs': {
      const b = Math.abs(Math.sin(u * 4.2)), y = 0.45 + b * 1.15, x = 4 - u * 0.25;
      add(<Roblox c={{who: 'nina', p: [x, y, 12.5], ry: CAM, expr: 'grin', t: T, arms: {flex: 0.3, abd: 1.1 * b + 0.3, elbow: 0.4}}} />,
        <Spring p={[x, 0, 12.35]} h={y} />, <Spring p={[x, 0, 12.65]} h={y} />,
        <Roblox c={{who: 'sam', p: [6.5, 0, 14], ry: CAM - 0.2, expr: 'wow', t: T}} />);
      break; }
    case 'porch':
      add(<Porch />, <Roblox c={{who: 'sam', p: [3, 0.26, 6.2], ry: Math.sin(u * 2.2) * 0.25, expr: u < d * 0.5 ? 'smile' : 'worried', t: T, look: Math.sin(u * 3.4) * 0.8, blink: true, hands: {l: [3.5, 1.35, 4.9], k: 0.8, space: 'world'}}} />,
        run('maya', -4, 9.4, AWAY, u, 2.4, {expr: 'laugh'}));
      break;
    case 'grandpa': {
      const k = sm(0.2, d * 0.7, u), tip: [number, number, number] = [4.35 - k * 0.35, 1.05, 11.9 + k * 0.85];
      add(<Roblox c={{who: 'ollie', p: [5.2, 0, 11.2], ry: CAM + 0.55, expr: 'grin', t: T, lean: 0.15 * k, hands: {r: [4.85, 1.15, 11.45], k: 1, space: 'world'}}} />,
        <Stick a={[4.95, 1.18, 11.38]} b={tip} />,
        <Roblox c={{who: 'maya', p: [3.7 - k * 0.3, 0, 13.0 + k * 0.3], ry: CAM - 0.2, expr: k > 0.7 ? 'wow' : 'scared', t: T, lean: -0.2 * k}} />,
        k > 0.95 ? <Ring t={u} at={d * 0.66} p={[4, 0.06, 12.75]} /> : null);
      break; }
    case 'rule':
      add(<Roblox c={{who: 'kid', p: [6.4, 0, 11], ry: AWAY, expr: 'worried', t: T}} />, <Roblox c={{who: 'maya', p: [6.8, 0, 13.6], ry: AWAY, expr: 'worried', t: T}} />);
      break;
    case 'run':
      add(run('sam', 4, 11.5, -0.35, u, 2.6, {}), run('nina', 3, 14, Math.PI + 0.9, u, 2.4), run('maya', 6.5, 12, 0.6, u, 2.3),
        run('leo', 1.5, 10.5, Math.PI - 0.6, u, 2.0), run('mom', 8, 13, 0.3, u, 1.8), run('dad', 9.5, 10.5, Math.PI, u, 1.6),
        <Roblox c={{who: 'kid', p: [2 + u * 0.15, 0, 12.6], ry: CAM, walk: u * 0.9, stride: 0.7, expr: 'worried', t: T}} />);
      break;
    case 'me':
      add(<Roblox c={{who: 'kid', p: [3, 0, 12.5], ry: CAM, expr: u < d * 0.25 ? 'wow' : 'worried', t: T, talk, blink: true, hands: u < d * 0.3 ? {r: [2.72, 1.0, 12.62], k: 1, space: 'world'} : undefined, tilt: 0.06 * Math.sin(u * 2)}} />,
        run('sam', 7, 11.2, AWAY, u, 2.6), run('nina', 8, 14, AWAY, u, 2.9), run('maya', 10, 12.4, AWAY, u, 2.4));
      break;
    case 'turtle': {
      const half = d * 0.62, k = u < half ? u / half : (u - half) / (d - half);
      add(<Roblox c={{who: 'kid', p: [3.1, 0, 12.55], ry: CAM, walk: u * 0.5, stride: 0.35, expr: u < half ? 'sad' : 'wow', t: T, nod: 0.3}} />,
        u < half ? <Turtle p={[2.5, 0, 13.2 - k * 1.5]} ry={Math.PI} t={u} /> : <Turtle p={[2.35, 0, 11.75 + k * 1.4]} ry={0} t={u} />);
      break; }
    case 'gline':
      grandpaOnPorch('smile');
      add(<Roblox c={{who: 'kid', p: [3.75, 0.26, 6.55], ry: -0.55, expr: 'neutral', t: T, blink: true, look: -0.2}} />);
      break;
    case 'remember':
      grandpaOnPorch('smile');
      break;
    case 'clock':
      add(<ClockTower />, <Roblox c={{who: 'maya', p: [14, 0, 9.5], ry: AWAY - 0.4, expr: 'wow', t: T}} />);
      break;
    case 'four':
      add(<ClockTower />, run('sam', 7, 11, CAM + 0.2, u, 0.9, {expr: 'laugh'}), run('nina', 8.5, 12, CAM + 0.15, u, 0.9, {expr: 'grin'}),
        run('leo', 1, 14.4, AWAY - 0.1, u, 0.7, {expr: 'smile'}),
        <Roblox c={{who: 'kid', p: [3.6, 0, 13.4], ry: CAM, expr: u < d * 0.55 ? 'smile' : 'scared', t: T, blink: true}} />,
        <Roblox c={{who: 'maya', p: [5, 0, 11], ry: AWAY, expr: 'smile', t: T, wave: 1, waveT: T}} />);
      break;
    case 'rise': {
      const k = sm(0.1, d * 0.85, u);
      add(giant(19, {y: -11 * (1 - k), lean: 0.1}, T),
        <mesh position={[17, 0.05, 12.5]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.6, 1, 1]}><circleGeometry args={[1 + sm(0, 0.8, u) * 2.4, 48]} /><meshBasicMaterial color="#0c0614" transparent opacity={0.82} depthWrite={false} /></mesh>,
        <Ring t={u} at={d * 0.5} p={[17, 0.08, 12.5]} />);
      break; }
    case 'tall':
      add(giant(19, {lean: 0.12}, T), <Roblox c={{who: 'kid', p: [15, 0, 11.2], ry: AWAY, expr: 'scared', t: T}} />);
      break;
    case 'snap': {
      const br = sm(0.45, 0.8, u), y = 0.7 * (1 - br);
      add(giant(19, {lean: 0.14}, T),
        <Roblox c={{who: 'nina', p: [3.3, y, 12.5], ry: CAM, expr: br > 0 ? 'scared' : 'worried', t: T, lean: 0.55 * br, arms: {flex: 1.3 * br, abd: 0.8, elbow: 0.3}}} />,
        br < 0.05 ? <><Spring p={[3.3, 0, 12.35]} h={y} /><Spring p={[3.3, 0, 12.65]} h={y} /></> :
          <><Spring p={[3.0 - br, 0.12 + Math.sin(br * Math.PI), 12.1 - br]} h={0.6} r={[br * 4, 0, 1.2]} /><Spring p={[3.4, 0.12 + Math.sin(br * Math.PI) * 0.7, 13 + br * 0.8]} h={0.6} r={[1.4, br * 3, br * 2]} /></>,
        <Ring t={u} at={0.45} p={[3.3, 0.06, 12.5]} />);
      break; }
    case 'door': {
      const yank = Math.sin(u * 13) * 0.04;
      add(<Porch shake={yank} />, <Roblox c={{who: 'sam', p: [2.75, 0.26, 5.6], ry: Math.PI - 0.35, expr: 'scared', t: T, look: u > d * 0.55 ? 1.1 : 0, hands: {r: [3.34, 1.15, 4.92 + yank * 2], k: 1, space: 'world'}}} />,
        run('mom', -1, 7.7, AWAY, u, 3), run('leo', -2.5, 8.1, AWAY, u, 2.8), run('dad', 8, 7.9, CAM, u, 3));
      break; }
    case 'alone':
      add(giant(14 - u * 0.5, {lean: 0.14}, T), <Roblox c={{who: 'kid', p: [2.5, 0, 12.5], ry: AWAY + sm(d * 0.55, d * 0.8, u) * Math.PI, expr: 'scared', t: T}} />);
      break;
    case 'hand': {
      const k = sm(0.1, d * 0.75, u);
      add(giant(7.5, {lean: 0.2}, T), <Roblox c={{who: 'kid', p: [2.5, 0, 12.5], ry: CAM, expr: 'scared', t: T, look: -0.45 * sm(d * 0.7, d, u), nod: -0.05}} />,
        <GreyHand p={[2.62, 1.34 + (1 - k) * 1.5, 12.98]} />);
      break; }
    case 'youre':
      add(giant(7.5, {lean: 0.22}, T), curseKid(sm(0, d + 0.4, u) * 0.55, [2.5, 0, 12.5]), <GreyHand p={[2.62, 1.34, 12.98]} />, <Ring t={u} at={0} p={[2.5, 0.06, 12.5]} />);
      break;
    case 'sun':
      add(giant(8, {lean: 0.12, z: 9.2}, T), curseKid(0.55 + 0.15 * u / d, [2.5, 0, 12.5], {nod: 0.2, expr: 'sad'}));
      break;
    case 'stay':
      add(giant(8, {lean: 0.18}, T), curseKid(0.72, [2.5, 0, 12.5], {expr: u < d * 0.45 ? 'worried' : 'angry', nod: 0.18 * (1 - sm(d * 0.35, d * 0.6, u))}));
      break;
    case 'tagback': {
      const k = sm(0.05, 0.4, u);
      add(giant(6, {lean: 0.1}, T),
        <Cursed c={{who: 'kid', p: [3.2 + k * 1.05, 0, 12.5], ry: AWAY, t: T, expr: 'angry', lean: 0.25 * k, walk: k * 2, stride: 1 - sm(0.3, 0.5, u), hands: {r: [5.0, 1.05, 12.62], k, space: 'world'}}} curse={{o: [3.2 + k * 1.05, 1.05, 12.2], r: 0.72 * (1 - sm(0.45, 1.0, u))}} />,
        <Ring t={u} at={0.4} p={[5, 0.08, 12.5]} />, <Ring t={u} at={0.55} p={[5, 0.1, 12.5]} />);
      break; }
    case 'crack': {
      const burst = d * 0.55, gone = u > burst + 0.25;
      add(gone ? null : giant(6, {lean: 0.1 - 0.1 * sm(0, 0.6, u), crack: 1 + 4 * sm(0.2, burst, u)}, 0),
        <Shards u={u - burst} at={[6, 0, 12.5]} h={10} />,
        <Roblox c={{who: 'kid', p: [3.4, 0, 14.2], ry: AWAY - 0.5, expr: 'wow', t: T}} />,
        gone ? <Roblox c={{who: 'forever', p: [6, 0, 12.5], ry: CAM, expr: 'sleep', t: T, nod: 0.3}} /> : null);
      break; }
    case 'reveal': {
      const g = u > d * 0.62;
      add(<Roblox c={{who: 'forever', p: [4.4, 0, 12.5], ry: CAM, expr: u < d * 0.18 ? 'sleep' : g ? 'grin' : u < d * 0.4 ? 'wow' : 'smile', t: T, nod: 0.2 * (1 - sm(0, d * 0.3, u)), tilt: g ? 0.08 : 0, blink: true}} />,
        <Shards u={1.2 + u * 0.8} at={[7, 0, 12.5]} h={3} />);
      break; }
    case 'years':
      add(<Roblox c={{who: 'forever', p: [4, 0, 12.5], ry: CAM, expr: 'sad', t: T, nod: 0.25 * sm(d * 0.3, d * 0.7, u)}} />,
        run('sam', 3.6, 11.2, Math.PI + 0.5, u, 1.6), run('nina', 4.8, 13.8, 0.4, u, 1.5), run('maya', 6, 11, AWAY + 0.3, u, 1.7), run('leo', 5.5, 14, AWAY - 0.5, u, 1.4));
      break;
    case 'walk': case 'end': {
      const tw = T - start('walk'), x = -0.5 + tw * 0.55, look = sm(0.3, 1.0, u) * (shot === 'walk' ? 1 - sm(d - 0.8, d, u) : 0);
      add(<Roblox c={{who: 'kid', p: [x, 0, 12.0], ry: AWAY, walk: tw * 0.55 / 0.5, stride: 0.75, expr: 'smile', t: T, look: 0.7 * look}} />,
        <Roblox c={{who: 'forever', p: [x, 0, 13.05], ry: AWAY, walk: tw * 0.55 / 0.46 + 0.5, stride: 0.75, expr: 'grin', t: T, look: -0.7 * look}} />);
      if (shot === 'end') add(<Porch />);
      break; }
  }
  return <>{out}</>;
};
