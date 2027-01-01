// Scenery and effects for "Forever It": the curse shader, sunset sky, street dressing.
import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {Roblox, buildRoblox, poseRoblox, type RobloxP} from '../../engine/chars/roblox';

export const sm = (a: number, b: number, t: number) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
export const rand = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
export const canvas = (w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ---------------- the "It" curse: grey spreads from a touch point, with a burning edge
type Curse = {o: [number, number, number]; r: number; crack?: number};
export const Cursed: React.FC<{c: RobloxP; curse: Curse}> = ({c, curse}) => {
  const {rig, U} = useMemo(() => {
    const rig = buildRoblox(c.who, c.expr ?? 'smile'), U = {uO: {value: new THREE.Vector3()}, uR: {value: 0}, uC: {value: 0}};
    const seen = new Map<THREE.Material, THREE.Material>();
    rig.root.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const src = m.material as THREE.Material; let n = seen.get(src);
      if (!n) { n = src.clone(); n.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
          sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.0)).xyz;');
          sh.fragmentShader = `varying vec3 vW;uniform vec3 uO;uniform float uR;uniform float uC;
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
` + sh.fragmentShader
            .replace('#include <color_fragment>', `#include <color_fragment>
              float dd=distance(vW,uO)+0.035*sin(vW.y*41.0+vW.z*17.0)*sin(vW.z*37.0-vW.x*23.0);
              float gk=1.0-smoothstep(uR-0.02,uR+0.02,dd);
              float lum=dot(diffuseColor.rgb,vec3(0.3,0.59,0.11));
              diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.11,0.12,0.16)+lum*0.28,gk);`)
            .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
              totalEmissiveRadiance+=vec3(1.0,0.36,0.05)*1.5*exp(-pow((dd-uR)/0.016,2.0))*step(0.01,uR)*step(uR,4.0);
              float cr=abs(n3(vW*0.85)+0.3*n3(vW*2.7)-0.65);
              totalEmissiveRadiance+=vec3(1.0,0.32,0.04)*2.0*uC*(1.0-smoothstep(0.002,0.009,cr));`); };
        n.customProgramCacheKey = () => 'curse'; seen.set(src, n); }
      m.material = n; });
    return {rig, U};
  }, [c.who, c.expr]);
  U.uO.value.set(...curse.o); U.uR.value = curse.r; U.uC.value = curse.crack ?? 0;
  poseRoblox(rig, c);
  return <primitive object={rig.root} position={c.p} rotation={[0, c.ry, 0]} />;
};

// ---------------- sky, sun, god rays
export const Sky: React.FC<{dusk: number}> = ({dusk}) => {
  const m = useMemo(() => new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {uD: {value: 0}},
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `varying vec3 d; uniform float uD;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      vec3 c(float r,float g,float b){return pow(vec3(r,g,b)/255.0,vec3(2.2));}
      void main(){ float y=d.y; vec3 col=mix(c(255.,190.,112.),c(244.,128.,104.),smoothstep(0.02,0.16,y));
        col=mix(col,c(150.,92.,150.),smoothstep(0.14,0.34,y)); col=mix(col,c(56.,56.,122.),smoothstep(0.3,0.75,y));
        vec3 s=normalize(vec3(1.0,mix(0.092,-0.002,uD),-0.09)); float a=max(dot(d,s),0.0);
        col+=c(255.,170.,80.)*pow(a,14.0)*0.55 + vec3(3.0,2.2,1.2)*smoothstep(0.99905,0.99935,dot(d,s));
        vec2 q=vec2(atan(d.z,d.x)*3.0,y*16.0); float cl=n(q)*0.6+n(q*2.3)*0.3+n(q*5.1)*0.1;
        float band=smoothstep(0.52,0.72,cl)*smoothstep(0.04,0.12,y)*(1.0-smoothstep(0.34,0.5,y));
        col=mix(col,mix(c(120.,70.,128.),c(255.,168.,120.),pow(a,3.0)+0.25),band*0.85);
        col*=mix(vec3(1.0),vec3(0.58,0.44,0.72),smoothstep(0.35,1.0,uD)*(1.0-0.55*pow(a,6.0)));
        gl_FragColor=vec4(col,1.0); }`}), []);
  m.uniforms.uD.value = dusk;
  return <mesh material={m} position={[0, -4, 12.5]} renderOrder={-10}><sphereGeometry args={[400, 48, 32]} /></mesh>;
};
export const Rays: React.FC = () => {
  const tex = useMemo(() => canvas(128, 512, (g) => { const h = g.createLinearGradient(0, 0, 128, 0); h.addColorStop(0, 'rgba(255,255,255,0)'); h.addColorStop(0.5, 'rgba(255,255,255,1)'); h.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = h; g.fillRect(0, 0, 128, 512); g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 512); }), []);
  return <>{[[18, 6, 5, 0.55, 2.2], [13, 7, 17, -0.45, 1.6], [24, 8, 9, 0.3, 3], [9, 7, 2, 0.6, 1.2]].map(([x, y, z, rz, w], i) =>
    <mesh key={i} position={[x, y, z]} rotation={[rz * 0.9, -Math.PI / 2, rz * 0.35]}><planeGeometry args={[w, 16]} />
      <meshBasicMaterial map={tex} color="#ffb060" transparent opacity={0.085} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} side={THREE.DoubleSide} /></mesh>)}</>;
};

// ---------------- street dressing: cobbles, rule arch, bunting, leaves, motes
export const Cobbles: React.FC = () => {
  const [map, bump] = useMemo(() => { const make = (grey: boolean) => canvas(512, 512, (g) => { const r = rand(91); g.fillStyle = grey ? '#202020' : '#6b4a42'; g.fillRect(0, 0, 512, 512);
      const cols = ['#b98d78', '#a98072', '#c39a80', '#9c786f', '#b5897a'];
      for (let row = 0; row < 10; row++) for (let i = -1; i < 9; i++) { const w = 64, x = i * w + (row % 2) * 32 + 3 + r() * 4, y = row * 51.2 + 3 + r() * 3;
        g.fillStyle = grey ? `rgb(${190 + r() * 40},190,190)` : cols[Math.floor(r() * 5)]; g.beginPath(); g.roundRect(x, y, w - 8 - r() * 4, 44 - r() * 3, 15); g.fill();
        if (!grey) { g.fillStyle = 'rgba(255,225,190,0.18)'; g.beginPath(); g.roundRect(x + 4, y + 3, w - 20, 9, 5); g.fill(); } } });
    const a = make(false), b = make(true); b.colorSpace = THREE.NoColorSpace; for (const t of [a, b]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 4); } return [a, b]; }, []);
  return <mesh position={[30, 0.03, 12.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[100, 8.4]} /><meshStandardMaterial map={map} bumpMap={bump} bumpScale={0.6} roughness={0.72} /></mesh>;
};
export const Arch: React.FC = () => {
  const sign = useMemo(() => canvas(1024, 448, (g) => { g.fillStyle = '#7a3f22'; g.fillRect(0, 0, 1024, 448); const r = rand(5);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '40,18,8' : '190,120,70'},0.25)`; g.fillRect(r() * 1024, r() * 448, 40 + r() * 200, 2 + r() * 3); }
    g.strokeStyle = '#f2c14e'; g.lineWidth = 18; g.strokeRect(22, 22, 980, 404);
    g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = '#2a1208'; g.lineWidth = 20;
    const line = (t: string, y: number, s: number, c: string) => { g.font = `${s}px "Archivo Black", Impact, sans-serif`; g.strokeText(t, 512, y); g.fillStyle = c; g.fillText(t, 512, y); };
    line('NEVER BE "IT"', 195, 116, '#fff3d6'); line('AT SUNSET', 360, 140, '#ffb238'); }), []);
  const wood = <meshStandardMaterial color="#8a3a26" roughness={0.6} />;
  return <group position={[9, 0, 12.5]}>
    {[-3.6, 3.6].map((z) => <mesh key={z} position={[0, 2.9, z]} castShadow receiveShadow><cylinderGeometry args={[0.2, 0.28, 5.8, 16]} />{wood}</mesh>)}
    {[[5.75, 8.6], [5.1, 7.6]].map(([y, w]) => <mesh key={y} position={[0, y, 0]} castShadow><boxGeometry args={[0.34, 0.26, w]} />{wood}</mesh>)}
    <mesh position={[-0.24, 4.2, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[3.9, 1.71]} /><meshStandardMaterial map={sign} emissive="#ffffff" emissiveMap={sign} emissiveIntensity={0.28} roughness={0.7} /></mesh>
  </group>;
};
export const Bunting: React.FC<{f: number}> = ({f}) => {
  const cols = ['#e2533c', '#f2b23a', '#3f9a8c', '#f4e3c2', '#7b5ac4'];
  const tri = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.17, 0, 0, 0.17, 0, -0.4, 0], 3)); g.computeVertexNormals(); return g; }, []);
  return <>{[15, 27].map((x, k) => <group key={x}>{Array.from({length: 26}, (_, i) => { const u = i / 25, z = 4 + u * 17, y = 6.6 - 1.3 * 4 * u * (1 - u) + k * 0.2;
    return <group key={i} position={[x, y, z]} rotation={[0, 0, 0.14 * Math.sin(f / 11 + i * 0.7 + k)]}>
      <mesh geometry={tri}><meshStandardMaterial color={cols[(i + k) % 5]} side={THREE.DoubleSide} emissive={cols[(i + k) % 5]} emissiveIntensity={0.18} /></mesh>
      {i % 3 === 0 && <mesh position={[0, 0.06, 0.3]}><sphereGeometry args={[0.07, 10, 8]} /><meshBasicMaterial color={[4, 2.3, 0.9]} toneMapped={false} /></mesh>}</group>; })}</group>)}</>;
};
export const Leaves: React.FC<{f: number; cam: THREE.Vector3}> = ({f, cam}) => {
  const {ground, air, mote} = useMemo(() => { const g = new THREE.CircleGeometry(0.1, 5); g.scale(1, 0.62, 1);
    const mk = (n: number) => { const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({side: THREE.DoubleSide, roughness: 0.7, emissive: '#5a1e00', emissiveIntensity: 0.5}), n); const r = rand(n + 3), c = ['#e8702a', '#c8402a', '#f0a830', '#a8502a'];
      for (let i = 0; i < n; i++) m.setColorAt(i, new THREE.Color(c[Math.floor(r() * 4)])); m.frustumCulled = false; return m; };
    const ground = mk(900), air = mk(90), o = new THREE.Object3D(), r = rand(17);
    for (let i = 0; i < 900; i++) { const edge = r() < 0.7; o.position.set(-8 + r() * 38, 0.03 + r() * 0.02, edge ? (r() < 0.5 ? 7.6 + r() * 2 : 15.4 + r() * 2) : 9 + r() * 7); o.rotation.set(-Math.PI / 2 + (r() - 0.5) * 0.3, 0, r() * 7); o.scale.setScalar(0.7 + r() * 0.8); o.updateMatrix(); ground.setMatrixAt(i, o.matrix); }
    const pg = new THREE.BufferGeometry(), pos: number[] = []; for (let i = 0; i < 420; i++) pos.push(-6 + r() * 26, 0.2 + r() * 4.2, 8 + r() * 9); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const mote = new THREE.Points(pg, new THREE.PointsMaterial({color: new THREE.Color(3, 1.9, 0.8), size: 0.022, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false}));
    return {ground, air, mote}; }, []);
  const o = new THREE.Object3D(), r = rand(61), t = f / 30;
  for (let i = 0; i < 90; i++) { const x = -5 + r() * 22, z = 8.5 + r() * 8, y0 = r() * 5, sp = 0.3 + r() * 0.5, ph = r() * 7;
    o.position.set(x + Math.sin(t * 1.3 + ph) * 0.35 - t * 0.12, ((y0 - t * sp) % 5 + 5) % 5 + 0.05, z + Math.cos(t + ph) * 0.3); o.rotation.set(t * 2 * sp + ph, ph, t * 1.7 + ph); o.scale.setScalar(o.position.distanceTo(cam) < 1.6 ? 0 : 0.6 + r() * 0.5); o.updateMatrix(); air.setMatrixAt(i, o.matrix); }
  air.instanceMatrix.needsUpdate = true; mote.position.y = Math.sin(t * 0.7) * 0.08;
  return <><primitive object={ground} /><primitive object={air} /><primitive object={mote} /></>;
};
export const Ring: React.FC<{t: number; at: number; p: [number, number, number]}> = ({t, at, p}) => { const u = (t - at) / 0.6; if (u < 0 || u > 1) return null;
  return <mesh position={p} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.2 + u * 3, 0.34 + u * 3.2, 64]} /><meshBasicMaterial color={[3, 1.3, 0.3]} transparent opacity={1 - u} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} side={THREE.DoubleSide} /></mesh>; };

// face light: 45 deg beside the camera, a little above (R3), aimed at the shot's subject
export const FaceKey: React.FC<{cam: THREE.Vector3; at: [number, number, number]; k: number}> = ({cam, at, k}) => {
  const tgt = useMemo(() => new THREE.Object3D(), []), sub = new THREE.Vector3(...at), d = cam.clone().sub(sub).setY(0).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.75);
  tgt.position.copy(sub);
  return <><primitive object={tgt} /><directionalLight position={[sub.x + d.x * 8, sub.y + 4, sub.z + d.z * 8]} target={tgt} intensity={k} color="#ffe2cc" /></>;
};
