// KIT2 sky + atmosphere: gradient dome with FBM cumulus clouds / sun / moon / stars, hero cloud clusters,
// per-time-of-day light rigs with fog, volumetric-style light shafts. Used by <Env> and the catalog scene rig.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {blob} from './geo';
import {std} from './mats';

export type Tod = 'day' | 'golden' | 'workshop' | 'indoor' | 'roblox' | 'rbxsoft' | 'rbxnight' | 'rbxkitchen' | 'rbxdayin' | 'rbxday' | 'rbxhouse' | 'rbxgold' | 'rbxdusk' | 'overcast' | 'storm' | 'night';
export type LightPreset = {sun: [number, number, number]; sunC: string; sunI: number; hemiSky: string; hemiGnd: string; hemiI: number; amb: string; ambI: number; rim: [number, number, number]; rimC: string; rimI: number; bounceI: number; fog: string; fogD: number; expo?: number};
const P = (o: LightPreset) => o;
/** calibrated rigs per time of day: warm key / cool fill, long shadows at golden hour, moonlight at night */
export const LIGHTS: Record<Tod, LightPreset> = {
  day: P({sun: [6, 9, 4], sunC: '#fff2e0', sunI: 3.1, hemiSky: '#b9d4ff', hemiGnd: '#8a7a64', hemiI: 0.9, amb: '#ccd6ec', ambI: 0.3, rim: [-5, 5, -7], rimC: '#dfe9ff', rimI: 0.55, bounceI: 0.25, fog: '#dfe9f4', fogD: 0.0028}),
  rbxday: P({sun: [6, 9, 4], sunC: '#fff2e0', sunI: 3.1, hemiSky: '#b9d4ff', hemiGnd: '#8a7a64', hemiI: 0.9, amb: '#ccd6ec', ambI: 0.3, rim: [-5, 5, -7], rimC: '#dfe9ff', rimI: 0.55, bounceI: 0.25, fog: '#dfe9f4', fogD: 0.0028}),
  rbxsoft: P({sun: [5, 7, 5], sunC: '#ffe9d4', sunI: 2.2, hemiSky: '#c6dcf4', hemiGnd: '#9a8a74', hemiI: 1.0, amb: '#d4daea', ambI: 0.35, rim: [-4, 4, -6], rimC: '#e2ecff', rimI: 0.4, bounceI: 0.2, fog: '#e4ebf2', fogD: 0.0032}),
  rbxdayin: P({sun: [4, 6, 5], sunC: '#fff0d8', sunI: 2.4, hemiSky: '#cddcf2', hemiGnd: '#a08a70', hemiI: 0.9, amb: '#e4dccc', ambI: 0.5, rim: [-3, 3, -4], rimC: '#e8ecf4', rimI: 0.3, bounceI: 0.3, fog: '#e8e2d4', fogD: 0.0}),
  indoor: P({sun: [3, 5, 4], sunC: '#ffedd2', sunI: 1.8, hemiSky: '#d4dce8', hemiGnd: '#a08a70', hemiI: 0.85, amb: '#e6d8c4', ambI: 0.55, rim: [-2, 2, -3], rimC: '#dfe4ee', rimI: 0.25, bounceI: 0.35, fog: '#e2d8c8', fogD: 0.0}),
  rbxhouse: P({sun: [3, 5, 4], sunC: '#ffedd2', sunI: 1.8, hemiSky: '#d4dce8', hemiGnd: '#a08a70', hemiI: 0.85, amb: '#e6d8c4', ambI: 0.55, rim: [-2, 2, -3], rimC: '#dfe4ee', rimI: 0.25, bounceI: 0.35, fog: '#e2d8c8', fogD: 0.0}),
  rbxkitchen: P({sun: [2, 4, 5], sunC: '#ffe6c0', sunI: 1.6, hemiSky: '#e0d2bc', hemiGnd: '#8a6a4a', hemiI: 0.8, amb: '#f2dcc0', ambI: 0.6, rim: [-2, 2, -3], rimC: '#e8d8c0', rimI: 0.2, bounceI: 0.4, fog: '#e2d0b4', fogD: 0.0}),
  workshop: P({sun: [2, 4, 3], sunC: '#ffd9a8', sunI: 1.4, hemiSky: '#c9b49a', hemiGnd: '#5a4634', hemiI: 0.7, amb: '#e8cfae', ambI: 0.6, rim: [-2, 2, -3], rimC: '#e0c8a4', rimI: 0.3, bounceI: 0.4, fog: '#d8c0a0', fogD: 0.0}),
  golden: P({sun: [7, 3.2, 3.5], sunC: '#ffbe78', sunI: 3.0, hemiSky: '#eec2a0', hemiGnd: '#6a5a46', hemiI: 0.9, amb: '#eccfae', ambI: 0.36, rim: [-6, 4, -6], rimC: '#b8c4e8', rimI: 0.5, bounceI: 0.25, fog: '#f2c9a0', fogD: 0.0042, expo: 1.05}),
  rbxgold: P({sun: [7, 3.2, 3.5], sunC: '#ffbe78', sunI: 3.0, hemiSky: '#eec2a0', hemiGnd: '#6a5a46', hemiI: 0.9, amb: '#eccfae', ambI: 0.36, rim: [-6, 4, -6], rimC: '#b8c4e8', rimI: 0.5, bounceI: 0.25, fog: '#f2c9a0', fogD: 0.0042, expo: 1.05}),
  rbxdusk: P({sun: [-9, 1.6, -3], sunC: '#ff9666', sunI: 1.1, hemiSky: '#7a68a8', hemiGnd: '#3a3450', hemiI: 0.85, amb: '#8a90bc', ambI: 0.4, rim: [6, 4, -6], rimC: '#9aa0d8', rimI: 0.45, bounceI: 0.15, fog: '#8a7aa8', fogD: 0.005, expo: 1.05}),
  rbxnight: P({sun: [-4, 7, -5], sunC: '#a8bcf0', sunI: 0.85, hemiSky: '#2c3c6e', hemiGnd: '#0e1428', hemiI: 0.6, amb: '#48598c', ambI: 0.3, rim: [5, 5, -6], rimC: '#7f98e0', rimI: 0.4, bounceI: 0.1, fog: '#0f1a34', fogD: 0.0052, expo: 1.1}),
  night: P({sun: [-4, 7, -5], sunC: '#a8bcf0', sunI: 0.85, hemiSky: '#2c3c6e', hemiGnd: '#0e1428', hemiI: 0.6, amb: '#48598c', ambI: 0.3, rim: [5, 5, -6], rimC: '#7f98e0', rimI: 0.4, bounceI: 0.1, fog: '#0f1a34', fogD: 0.0052, expo: 1.1}),
  overcast: P({sun: [4, 7, 3], sunC: '#dfe4ea', sunI: 1.05, hemiSky: '#cfd6de', hemiGnd: '#8a8a84', hemiI: 1.15, amb: '#ccd2d8', ambI: 0.42, rim: [-3, 4, -5], rimC: '#d8dde4', rimI: 0.25, bounceI: 0.15, fog: '#ccd3da', fogD: 0.006}),
  storm: P({sun: [3, 6, 2], sunC: '#b8c2d0', sunI: 0.7, hemiSky: '#5a6472', hemiGnd: '#3a3a3c', hemiI: 0.8, amb: '#7a828e', ambI: 0.4, rim: [-3, 4, -4], rimC: '#8a94a4', rimI: 0.2, bounceI: 0.1, fog: '#5a6270', fogD: 0.008, expo: 0.95}),
  roblox: P({sun: [5, 8, 4], sunC: '#fff0da', sunI: 2.8, hemiSky: '#b9d4ff', hemiGnd: '#8a7a64', hemiI: 0.9, amb: '#ccd6ec', ambI: 0.3, rim: [-5, 5, -7], rimC: '#dfe9ff', rimI: 0.5, bounceI: 0.25, fog: '#dfe9f4', fogD: 0.0028}),
};
const nightTods: Tod[] = ['rbxnight', 'night'], duskTods: Tod[] = ['rbxdusk'], goldTods: Tod[] = ['rbxgold', 'golden'];

/** the sky dome: 4-stop gradient, sun disc + horizon glow, two FBM cumulus layers with top-lighting, stars, moon */
export const SkyDome: React.FC<{tod: Tod; sky: [string, string]; fogC?: string; sun?: [number, string, number?]; night?: boolean}> = ({tod, sky, fogC, sun, night}) => {
  const N = (night ?? nightTods.includes(tod)) ? 1 : 0, dusk = duskTods.includes(tod) ? 1 : 0, gold = goldTods.includes(tod) ? 1 : 0;
  const m = useMemo(() => {
    const sunV = sun ?? [0.35, N ? '#e8ecff' : '#fff2d0', 0.3] as [number, string, number];
    return new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {top: {value: new THREE.Color(sky[0])}, bot: {value: new THREE.Color(sky[1])}, fogC: {value: new THREE.Color(fogC ?? sky[1])},
        night: {value: N}, dusk: {value: dusk}, gold: {value: gold}, sunC: {value: new THREE.Color(sunV[1])}, sunY: {value: sunV[0]}, sunA: {value: sunV[2] ?? 0.3}, t: {value: 0}},
      vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 top; uniform vec3 bot; uniform vec3 fogC; uniform float night; uniform float dusk; uniform float gold; uniform vec3 sunC; uniform float sunY; uniform float sunA;
        varying vec3 v;
        float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
        float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.13 + vec2(19.7, 7.3); a *= 0.5; } return s; }
        void main(){
          float y = clamp(v.y, -0.2, 1.0);
          vec3 col = mix(bot, top, smoothstep(0.02, 0.62, y));
          // sun direction
          float ca = cos(sunA), sa = sin(sunA);
          vec3 sd = normalize(vec3(ca * 0.9, sunY, sa * 0.9));
          float d = max(dot(v, sd), 0.0);
          // horizon haze toward the fog colour
          col = mix(col, fogC, (1.0 - smoothstep(0.0, 0.24, abs(y - 0.05))) * 0.55);
          // cumulus layer 1: rounded puffs from shaped fbm, lit from the sun side (planar projection: no atan seam)
          vec2 q = v.xz / max(0.32, v.y + 0.58) * 1.5;
          float c1 = fbm(q * 1.15 + vec2(3.7, 1.2));
          float puff1 = smoothstep(0.52, 0.64, c1) * smoothstep(0.55, 0.16, abs(y - 0.24));
          float lite1 = clamp(0.62 + (c1 - fbm(q * 1.15 + sd.xz * 0.22 + vec2(3.7, 1.2))) * 3.2, 0.0, 1.0);
          vec3 cl1 = mix(fogC * 0.92, vec3(1.0), lite1 * (1.0 - night * 0.75));
          col = mix(col, cl1, puff1 * 0.9);
          // high wispy layer 2
          float c2 = fbm(q * 2.6 + vec2(11.3, 5.1));
          float puff2 = smoothstep(0.58, 0.75, c2) * smoothstep(0.5, 0.2, abs(y - 0.42));
          col = mix(col, mix(fogC, vec3(1.0), 0.65 - night * 0.55), puff2 * 0.5);
          // sunset/sunrise warm glow around the sun + on clouds
          col += sunC * pow(d, 7.0) * (0.28 + gold * 0.22 + dusk * 0.3);
          col = mix(col, col * vec3(1.06, 0.94, 0.86), gold * puff1 * 0.8);
          // sun disc + halo
          col += sunC * (smoothstep(0.9986, 0.9994, d) * 1.7 + pow(d, 90.0) * 0.5);
          // moon at night
          vec3 md = normalize(vec3(-0.5, 0.62, -0.55));
          float dm = max(dot(v, md), 0.0);
          col += vec3(0.92, 0.94, 1.0) * (smoothstep(0.99965, 0.99985, dm) * 1.4 * night + pow(dm, 160.0) * 0.22 * night);
          // stars (planar cells: continuous across the dome)
          vec2 s = v.xz / max(0.3, v.y + 0.5) * 34.0;
          vec2 cell = floor(s); float st = h21(cell);
          float star = step(0.992, st) * (1.0 - smoothstep(0.06, 0.42, length(fract(s) - 0.5)));
          col += vec3(star) * night * smoothstep(0.12, 0.4, y) * (0.55 + 0.45 * h21(cell + 7.0));
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }`});
  }, [sky[0], sky[1], fogC, N, dusk, gold, sun?.[0], sun?.[1], sun?.[2]]);
  return <mesh material={m} frustumCulled={false} renderOrder={-10}><sphereGeometry args={[300, 48, 28]} /></mesh>;
};

/** a hero cloud: smooth blobs, lit top + shaded belly, slowly drifting via frame offset (handled by caller) */
export const CloudCluster: React.FC<{p: [number, number, number]; s?: number; seed?: number; tint?: string; night?: boolean}> = ({p, s = 1, seed = 1, tint = '#ffffff', night}) => {
  const g = useMemo(() => {
    const grp = new THREE.Group();
    const top = std(night ? '#8a92b8' : tint, {rough: 1, e: night ? 0.14 : 0.24, flat: false}), under = std(night ? '#3a4260' : '#e6e9f2', {rough: 1});
    const put = (mat: THREE.Material, items: [number, number, number, number, number, number][]) => { for (const [r, x, y, z, sq, sd] of items) { const m = new THREE.Mesh(blob(r, sd, 0.1, 2, sq), mat); m.position.set(x, y, z); grp.add(m); } };
    put(top, [[1.5, 0, 0.3, 0, 0.62, seed], [1.0, -1.2, 0.18, 0.1, 0.6, seed + 1], [1.05, 1.1, 0.34, -0.1, 0.6, seed + 2], [0.7, 0.3, 0.85, 0.2, 0.55, seed + 3], [0.85, -0.55, 0.62, -0.15, 0.55, seed + 4], [0.6, 1.7, 0.1, 0.15, 0.6, seed + 5]]);
    put(under, [[1.05, 0.05, -0.18, 0.05, 0.5, seed + 6], [0.7, -1.0, -0.12, 0, 0.5, seed + 7], [0.72, 0.95, -0.1, -0.05, 0.5, seed + 8]]);
    return grp;
  }, [tint, seed, night]);
  return <primitive object={g} position={p} scale={s} />;
};

/** the light rig: sun + sky fill + bounce + rim, scene fog and exposure set from the preset */
export const LightRig: React.FC<{tod: Tod; shadow?: number; sunPos?: [number, number, number]; fogOverride?: [string, number] | null; expo?: number}> = ({tod, shadow = 26, sunPos, fogOverride, expo}) => {
  const L = LIGHTS[tod] ?? LIGHTS.day;
  const scene = useThree((s) => s.scene), gl = useThree((s) => s.gl);
  const [fogC, fogD] = fogOverride ?? [L.fog, L.fogD];
  const sp = sunPos ?? L.sun;
  useMemo(() => { scene.fog = fogD > 0 ? new THREE.FogExp2(fogC, fogD) : null; }, [scene, fogC, fogD]);
  useMemo(() => { gl.toneMappingExposure = expo ?? L.expo ?? 1; }, [gl, expo, L.expo]);
  return (<>
    <ambientLight intensity={L.ambI} color={L.amb} />
    <hemisphereLight args={[L.hemiSky, L.hemiGnd, L.hemiI]} />
    <directionalLight position={sp} intensity={L.sunI} color={L.sunC} castShadow shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-shadow} shadow-camera-right={shadow} shadow-camera-top={shadow} shadow-camera-bottom={-shadow} shadow-camera-near={1} shadow-camera-far={80} shadow-bias={-0.0004} shadow-normalBias={0.03} />
    <directionalLight position={L.rim} intensity={L.rimI} color={L.rimC} />
    {L.bounceI > 0 && <directionalLight position={[0, -3, 7]} intensity={L.bounceI} color={L.hemiGnd} />}
  </>);
};

const shaftTex = (() => { if (typeof document === 'undefined') return null as unknown as THREE.Texture;
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d')!;
  const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(255,255,255,0.85)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 256);
  g.globalCompositeOperation = 'destination-in'; const hgrad = g.createLinearGradient(0, 0, 64, 0); hgrad.addColorStop(0, 'rgba(0,0,0,0)'); hgrad.addColorStop(0.5, 'rgba(0,0,0,1)'); hgrad.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hgrad; g.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
/** volumetric-style light shafts: additive gradient planes (sun through trees / windows) */
export const LightShafts: React.FC<{from: [number, number, number]; to: [number, number, number]; n?: number; spread?: number; color?: string; opacity?: number; seed?: number}> = ({from, to, n = 3, spread = 1.6, color = '#ffe9b8', opacity = 0.24, seed = 2}) => {
  const {items, yaw} = useMemo(() => { const out: {p: [number, number, number]; rot: number; w: number; h: number}[] = []; const dir = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    const len = dir.length(); const yaw0 = Math.atan2(dir.x, dir.z), pitch = Math.atan2(Math.hypot(dir.x, dir.z), dir.y);
    for (let i = 0; i < n; i++) { const o = ((i * 7919 + seed * 13) % 100) / 100 - 0.5;
      out.push({p: [dir.x * 0.5 + o * spread, dir.y * 0.5, dir.z * 0.5 + o * spread * 0.6], rot: pitch, w: 0.5 + ((i * 31) % 40) / 40, h: len}); }
    return {items: out, yaw: yaw0}; }, [from, to, n, spread, seed]);
  return (<group position={from} rotation={[0, yaw, 0]}>
    {items.map((it, i) => (<mesh key={i} position={it.p} rotation={[it.rot, 0, 0]}>
      <planeGeometry args={[it.w, it.h]} />
      <meshBasicMaterial map={shaftTex} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>))}
  </group>);
};
