// Picture sheets of everything in the library. See tools/catalog.sh
import React, {useMemo} from 'react';
import {registerRoot, Composition, AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {build} from '../library/kit';
import {LIB} from '../library/props';
import {Actor, MOVES} from '../library/moves';
import {RWHO, type RExpr} from '../engine/chars/roblox';
import {ENVS, Env, Sky} from '../library/envs';
import {LightRig, LIGHTS} from '../library/kit2/sky';
import {EffectComposer} from '@react-three/postprocessing';
import {BlendFunction, BloomEffect, NoiseEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect} from 'postprocessing';

const W = 1620, H = 1800, COLS = 6, ROWS = 5, CW = W / COLS, CH = H / ROWS, PER = COLS * ROWS;
const EXPRS: RExpr[] = ['neutral', 'smile', 'grin', 'laugh', 'wow', 'shock', 'scared', 'worried', 'sad', 'cry', 'angry', 'determined', 'suspicious', 'smug', 'love', 'dizzy', 'trance', 'sleep', 'blank'];
const cell = (i: number, h = H) => ({x: (i % COLS) * CW + CW / 2 - W / 2, y: h / 2 - Math.floor(i / COLS) * CH - CH / 2});
const Sheet: React.FC<{labels: string[]; children: React.ReactNode; h?: number}> = ({labels, children, h = H}) => (
  <AbsoluteFill style={{background: '#dfe3ee'}}>
    <ThreeCanvas width={W} height={h} orthographic camera={{zoom: 1, position: [0, 0, 9000], near: 1, far: 20000}}>
      <ambientLight intensity={1.3} /><directionalLight position={[3, 5, 6]} intensity={2.2} />
      {children}
    </ThreeCanvas>
    {labels.map((l, i) => <div key={i} style={{position: 'absolute', left: (i % COLS) * CW, top: (Math.floor(i / COLS) + 1) * CH - 30, width: CW, textAlign: 'center', font: 'bold 22px sans-serif', color: '#1d2233'}}>{l}</div>)}
  </AbsoluteFill>);
const Fit: React.FC<{name: string; i: number}> = ({name, i}) => {
  const {obj, s, mid} = useMemo(() => {
    const o = build(LIB[name][1](), LIB[name][0], name), box = new THREE.Box3().setFromObject(o), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
    return {obj: o, s: Math.min((CW - 40) / Math.max(size.x * 1.05, size.z * 0.9, 0.05), (CH - 80) / Math.max(size.y * 1.1, size.z * 0.5, 0.05)), mid};
  }, [name]);
  const c = cell(i);
  return <group position={[c.x, c.y + 10, 0]} rotation={[0.3, -0.5, 0]} scale={s}><primitive object={obj} position={[-mid.x, -mid.y, -mid.z]} /></group>;
};
const NAMES = Object.keys(LIB), MV = Object.keys(MOVES);
const Props: React.FC = () => { const page = NAMES.slice(useCurrentFrame() * PER, (useCurrentFrame() + 1) * PER); return <Sheet labels={page}>{page.map((n, i) => <Fit key={n} name={n} i={i} />)}</Sheet>; };
const Cast: React.FC = () => <Sheet labels={RWHO}>{RWHO.map((w, i) => { const c = cell(i); return <group key={w} position={[c.x, c.y - 140, 0]} scale={150} rotation={[0.08, -0.25, 0]}><Actor who={w} t={0.2} at={[0, 0]} expr="smile" /></group>; })}</Sheet>;
const Faces: React.FC = () => <Sheet labels={EXPRS}>{EXPRS.map((e, i) => { const c = cell(i), z = Math.floor(i / COLS) * 1500; return <group key={e} position={[c.x, c.y, z]}>
  <mesh position={[0, 0, -600]}><planeGeometry args={[CW, CH]} /><meshBasicMaterial color="#dfe3ee" toneMapped={false} /></mesh>
  <group position={[0, -1.29 * 370 + 10, 0]} scale={370}><Actor who="kid" t={0.2} at={[0, 0]} expr={e} /></group></group>; })}{Array.from({length: PER - EXPRS.length}, (_, k) => { const i = EXPRS.length + k, c = cell(i);
  return <mesh key={'pad' + i} position={[c.x, c.y, Math.floor(i / COLS) * 1500 - 600]}><planeGeometry args={[CW, CH]} /><meshBasicMaterial color="#dfe3ee" toneMapped={false} /></mesh>; })}</Sheet>;
const MH = Math.ceil(MV.length / COLS) * CH;
const Moves: React.FC = () => <Sheet labels={MV} h={MH}>{MV.map((m, i) => { const c = cell(i, MH); return <group key={m} position={[c.x, c.y - 120, 0]} scale={m === 'fall' || m === 'getUp' ? 95 : 130} rotation={[0.1, 0, 0]}><Actor who="kid" move={m} t={m === 'fall' ? 1 : m === 'getUp' ? 0.6 : 0.42} at={[0, 0]} face={45} expr="determined" /></group>; })}</Sheet>;
// ---- v2 test scenes: any place through a story-like camera (perspective, full light rig, shadows, post FX) with an actor
//   npx remotion still src/catalog/index.tsx scene out/x.png --props='{"env":"storybookVillage","who":"kid"}'
const Scene: React.FC<{env: string; who?: string; f?: number; cam?: 'wide' | 'close' | 'street' | 'high' | 'up' | 'plaza'; expr?: RExpr; hills?: string | false; sun?: [number, string] | false}> = ({env, who = 'kid', f = 0, cam = 'wide', expr = 'smile', hills, sun}) => {
  const E = ENVS[env];
  const pos: [number, number, number] = cam === 'close' ? [0.6, 1.45, 2.2] : cam === 'street' ? [-2.5, 1.35, 4.6] : cam === 'high' ? [0, 4.5, 9] : cam === 'plaza' ? [0, 6.4, 14.5] : [0, 1.7, 6.5],
    look: [number, number, number] = cam === 'close' ? [0, 1.3, 0] : cam === 'high' ? [0, 0.5, -3] : cam === 'plaza' ? [0, 1.6, -10] : cam === 'up' ? [0, 6, -2] : [0, 1.2, -2.5];
  const fov = cam === 'plaza' ? 60 : 38;
  const night = E.tod === 'rbxnight' || E.tod === 'night';
  const L = LIGHTS[E.tod] ?? LIGHTS.day;
  const fx = useMemo(() => ({bloom: new BloomEffect({blendFunction: BlendFunction.ADD, intensity: night ? 0.7 : 0.42, luminanceThreshold: night ? 0.72 : 0.86, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6}),
    tone: new ToneMappingEffect({mode: ToneMappingMode.ACES_FILMIC}), vig: new VignetteEffect({offset: 0.26, darkness: night ? 0.55 : 0.38}),
    noise: (() => { const n = new NoiseEffect({blendFunction: BlendFunction.OVERLAY, premultiply: true}); n.blendMode.opacity.value = night ? 0.03 : 0.015; return n; })()}), [night]);
  return (<AbsoluteFill style={{background: '#000'}}>
    <ThreeCanvas width={1080} height={1920} shadows="percentage" camera={{fov, position: pos, near: 0.05, far: 480}} onCreated={({camera, gl}) => { camera.lookAt(new THREE.Vector3(look[0], look[1], look[2])); gl.toneMappingExposure = L.expo ?? 1; }}>
      <LightRig tod={E.tod} shadow={cam === 'plaza' ? 30 : 22} sunPos={sun === false ? undefined : sun ? [L.sun[0] * 0.3 + sun[0] * 6, Math.max(1.2, sun[0] * 9), L.sun[2]] : undefined} />
      <Env name={env} f={f} hills={hills} sun={sun} />
      {who && <group position={[0, 0, 0]} rotation={[0, 0.25, 0]}><Actor who={who as any} t={0.2} at={[0, 0]} expr={expr} /></group>}
      <EffectComposer multisampling={4}>
        <primitive object={fx.bloom} dispose={null} /><primitive object={fx.tone} dispose={null} /><primitive object={fx.vig} dispose={null} /><primitive object={fx.noise} dispose={null} />
      </EffectComposer>
    </ThreeCanvas>
  </AbsoluteFill>);
};
registerRoot(() => (<>
  <Composition id="props" component={Props} width={W} height={H} fps={30} durationInFrames={Math.ceil(NAMES.length / PER)} />
  <Composition id="characters" component={Cast} width={W} height={H} fps={30} durationInFrames={1} />
  <Composition id="faces" component={Faces} width={W} height={H} fps={30} durationInFrames={1} />
  <Composition id="moves" component={Moves} width={W} height={MH} fps={30} durationInFrames={1} />
  <Composition id="scene" component={Scene} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{env: 'snowVillage', who: 'kid', cam: 'wide', expr: 'smile'}} />
</>));
