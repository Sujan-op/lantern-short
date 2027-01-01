// High-resolution shadow mapping rig + bloom-ready emissive lights.
import React, {useMemo, useRef, useEffect} from 'react';
import * as THREE from 'three';

export const ProShadowRig: React.FC<{
  sunPos?: [number, number, number]; target?: [number, number, number];
  sunColor?: string; sunIntensity?: number;
  skyFill?: string; groundFill?: string; hemiIntensity?: number;
  rimColor?: string; rimIntensity?: number;
  shadowExtent?: number; shadowMapSize?: number;
}> = ({
  sunPos = [14, 18, 12], target = [0, 0, 0],
  sunColor = '#fff0d6', sunIntensity = 3.1,
  skyFill = '#8ab6f2', groundFill = '#8c7258', hemiIntensity = 0.85,
  rimColor = '#a8d0ff', rimIntensity = 0.9,
  shadowExtent = 18, shadowMapSize = 4096,
}) => {
  const ref = useRef<THREE.DirectionalLight>(null);
  const tgt = useMemo(() => { const o = new THREE.Object3D(); o.position.set(...target); return o; }, [target]);
  useEffect(() => { if (ref.current) ref.current.target = tgt; }, [tgt]);
  return (<>
    <primitive object={tgt} />
    <hemisphereLight args={[skyFill, groundFill, hemiIntensity]} />
    <directionalLight
      ref={ref} position={sunPos} intensity={sunIntensity} color={sunColor}
      castShadow
      shadow-mapSize={[shadowMapSize, shadowMapSize]}
      shadow-camera-left={-shadowExtent} shadow-camera-right={shadowExtent}
      shadow-camera-top={shadowExtent} shadow-camera-bottom={-shadowExtent}
      shadow-camera-near={1} shadow-camera-far={90}
      shadow-bias={-0.0003} shadow-normalBias={0.025} shadow-radius={3.5}
    />
    <directionalLight position={[target[0] - sunPos[0] * 0.5, 6, target[2] - sunPos[2] * 0.7]} intensity={rimIntensity} color={rimColor} />
  </>);
};

/** Bloom-ready emissive fixture paired with a synced decaying pointLight (lanterns, campfires, streetlamps). */
export const EmissiveLight: React.FC<{
  p: [number, number, number]; color?: string; radius?: number;
  emissiveIntensity?: number; lightIntensity?: number; distance?: number; t?: number; flicker?: number;
}> = ({p, color = '#ffb45a', radius = 0.16, emissiveIntensity = 2.6, lightIntensity = 12, distance = 11, t = 0, flicker = 0}) => {
  const f = flicker > 0 ? 1 + Math.sin(t * 9.3) * 0.08 * flicker + Math.sin(t * 17.1) * 0.05 * flicker : 1;
  return (<group position={p}>
    <mesh>
      <sphereGeometry args={[radius, 14, 12]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={emissiveIntensity * f} toneMapped={false} roughness={0.2} />
    </mesh>
    <pointLight color={color} intensity={lightIntensity * f} distance={distance} decay={2} />
  </group>);
};
