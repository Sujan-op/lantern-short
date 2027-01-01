// ONE EPISODE = this file + script.txt + music.txt. Every [shot] in script.txt needs an entry here.
// env: see src/library/envs.tsx   moves: moves.tsx   props: props.tsx   who/expr: engine/chars/roblox.tsx
// cam: establish wide full medium close low high side    push: in out left right up none
// focus: [x, z] the camera looks at. Actors: face 0 = to camera, 90 = screen right, 180 = away.
import type {RWho, RExpr} from '../../engine/chars/roblox';
export type ActorDef = {who: RWho; at: [number, number]; to?: [number, number]; face?: number; move?: string; expr?: RExpr; delay?: number; y?: number; s?: number; talks?: boolean};
export type PropDef = [name: string, x: number, z: number, ry?: number, scale?: number, y?: number];
export type ShotDef = {env: string; cam: 'establish' | 'wide' | 'full' | 'medium' | 'close' | 'low' | 'high' | 'side'; push?: 'in' | 'out' | 'left' | 'right' | 'up' | 'none';
  focus?: [number, number]; actors?: ActorDef[]; props?: PropDef[]; shake?: number};
export const KEYWORDS = ['knock', 'snowing', 'nobody', 'cold', 'door', 'behind', 'love'];
export const SHOTS: Record<string, ShotDef> = {
  hook: {env: 'snowVillage', cam: 'medium', push: 'in', focus: [0, 0], actors: [{who: 'mia', at: [0, 0], expr: 'scared', move: 'shiver', talks: true}], props: [['door', 0, -1.6]]},
  village: {env: 'snowVillage', cam: 'establish', push: 'in'},
  home: {env: 'livingRoom', cam: 'full', push: 'right', focus: [0, -1], actors: [{who: 'mia', at: [0, -1], move: 'sit', expr: 'smile'}], props: [['chair', 0, -1.15]]},
  knock: {env: 'livingRoom', cam: 'medium', push: 'in', focus: [0, -0.5], actors: [{who: 'mia', at: [0, -0.5], move: 'lookAround', expr: 'worried'}], shake: 0.02},
  scared: {env: 'livingRoom', cam: 'close', push: 'in', focus: [-0.6, -0.5], actors: [{who: 'granny', at: [-0.6, -0.5], expr: 'worried', talks: true}]},
  voice: {env: 'livingRoom', cam: 'close', push: 'in', focus: [0, 0], actors: [{who: 'mia', at: [0, 0], expr: 'shock'}]},
  door: {env: 'snowVillage', cam: 'full', push: 'in', focus: [0, 0], actors: [{who: 'mia', at: [0.1, 0.2], face: 180, move: 'point', expr: 'determined'}], props: [['door', 0, -0.9]]},
  empty: {env: 'snowVillage', cam: 'high', push: 'up', focus: [0, 0], actors: [{who: 'mia', at: [0, 0], move: 'lookAround', expr: 'suspicious'}]},
  behind: {env: 'livingRoom', cam: 'wide', push: 'in', focus: [0, -1.2], actors: [{who: 'mia', at: [0.7, 1.0], face: 180, move: 'scaredBack', expr: 'shock', delay: 1.2}, {who: 'kai', at: [0, -2.6], move: 'sit', expr: 'blank'}], props: [['chair', 0, -2.75]]},
};
