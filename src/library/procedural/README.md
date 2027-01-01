# Pro Procedural Upgrade Modules (`src/library/procedural/`)

Drop this folder into `src/library/procedural/` in either `forever_it` or `reusable-shorts-assets`.

## Included Systems
- `terrain.ts` — fBM procedural terrain (`createTerrainGeometry`, `sampleTerrainHeight`) and displaced boulders (`createBoulderGeometry`).
- `instancing.tsx` — GPU-instanced `<InstancedForest />` and `<InstancedRocks />` height-snapped to the terrain with per-instance color variation.
- `water.tsx` — Custom GLSL `<WaterSurface />` with dual-wave vertex displacement, Fresnel sky/depth blending, specular sun glint, and crest foam.
- `lighting_shadows.tsx` — `<ProShadowRig />` (4096×4096 soft shadow map + calibrated bias/normalBias + rim light) and bloom-ready `<EmissiveLight />`.
- `particles.tsx` — Deterministic GLSL `<ParticleField />` supporting `snow`, `rain`, `embers`, `fireflies`, and `dust`.

## Example Usage Inside Any Set
```tsx
import {createTerrainGeometry} from './procedural/terrain';
import {InstancedForest, InstancedRocks} from './procedural/instancing';
import {WaterSurface} from './procedural/water';
import {ProShadowRig, EmissiveLight} from './procedural/lighting_shadows';
import {ParticleField} from './procedural/particles';

const terrain = useMemo(() => createTerrainGeometry(110, 96, {amplitude: 3.2, flatRadius: 6}), []);
<>
  <ProShadowRig sunPos={[16, 14, 10]} sunIntensity={3.2} />
  <mesh geometry={terrain} receiveShadow><meshStandardMaterial vertexColors roughness={0.92} /></mesh>
  <InstancedForest count={160} terrainOpts={{amplitude: 3.2, flatRadius: 6}} />
  <InstancedRocks count={70} terrainOpts={{amplitude: 3.2, flatRadius: 6}} />
  <WaterSurface p={[0, -0.35, -18]} size={[80, 40]} t={t} />
  <EmissiveLight p={[0, 1.4, -2.5]} color="#ff9d42" flicker={0.8} t={t} />
  <ParticleField kind="fireflies" count={220} t={t} />
</>
```

Combine with the existing `Video.tsx` `EffectComposer` (`BloomEffect`, `AOPass`, `ToneMappingEffect`) so `<EmissiveLight />` and additive particles glow naturally.
