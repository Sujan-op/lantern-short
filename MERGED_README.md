# Merged Shorts Studio (`forever-it` + `reusable-shorts-assets` + Procedural Upgrades)

Everything from both uploaded projects merged into one ready-to-render repository:

## Structure
- **`src/videos/05_forever_it/` & `src/videos/10_snow_knock/`** — Story episodes (`10_snow_knock/look.ts` now uses the `INTERIOR` lamp-pool rig).
- **`src/videos/reusable_examples/`** — Reference story templates from `reusable-shorts-assets`.
- **`src/library/`** — Upgraded `forever-it` runtime (`envs.tsx` wired to `WaterSurface`, `EmissiveLight`, `ParticleField`, `InstancedRocks`, and `texPBR()`; 512×512 PBR `textures.ts` + `kit.tsx`).
- **`src/library/procedural/`** — Shared procedural modules (`terrain.ts`, `instancing.tsx`, `water.tsx`, `lighting_shadows.tsx`, `particles.tsx`).
- **`src/library/reusable/`** — Full `reusable-shorts-assets` library (`animations/`, `camera/`, `characters/`, `environment/` with `BackdropHorizon`, `fx/` with soft `GodRays` + halo `LightningBolt`, `lighting/` with lifted night presets + `ProceduralIBL`, `props/`, `materials.ts`, `arch.tsx`).
- **`preview_sheets/`** — Real pre-rendered PNG catalog sheets from `reusable-shorts-assets`.
- **`.github/workflows/render-short.yml`** — GitHub Actions workflow to render shorts in the cloud.

## Quick Render
1. Upload everything inside this folder to a GitHub repo.
2. Go to **Actions → Render short → Run workflow** (or run `npm install` + Remotion locally).
