// Soft additive halo around light sources.
import React from 'react';
import * as THREE from 'three';
let tex: THREE.CanvasTexture | null = null;
const haloTex = () => { if (tex) return tex; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!, r = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,0.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return (tex = new THREE.CanvasTexture(c)); };
export const Halo: React.FC<{p?: [number, number, number]; color?: string; size?: number; o?: number}> = ({p = [0, 0, 0], color = '#ffb45a', size = 0.8, o = 0.55}) =>
  <sprite position={p} scale={size}><spriteMaterial map={haloTex()} color={color} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>;
