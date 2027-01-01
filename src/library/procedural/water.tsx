// Animated GLSL water shader with dual wave displacement, Fresnel sky/depth blend,
// specular sun glint, and shoreline foam ripple. Driven by explicit `t` for Remotion determinism.
import React, {useMemo, useEffect} from 'react';
import * as THREE from 'three';

const VERT = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vWave;
  void main() {
    vec3 p = position;
    float w1 = sin(p.x * 0.55 + uTime * 1.35) * cos(p.y * 0.42 + uTime * 0.95) * 0.10;
    float w2 = sin(p.x * 1.15 - p.y * 0.85 + uTime * 2.1) * 0.04;
    p.z += w1 + w2;
    vWave = w1 + w2;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorldPos = wp.xyz;
    float dx = cos(position.x * 0.55 + uTime * 1.35) * 0.55 * 0.10;
    float dy = -sin(position.y * 0.42 + uTime * 0.95) * 0.42 * 0.10;
    vNormal = normalize(mat3(modelMatrix) * normalize(vec3(-dx, -dy, 1.0)));
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform vec3 uSkyColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vWave;
  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunDir);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    vec3 waterCol = mix(uDeepColor, uShallowColor, smoothstep(-0.1, 0.14, vWave));
    vec3 col = mix(waterCol, uSkyColor, clamp(fresnel * 0.85, 0.0, 0.88));
    // Sun specular sparkle
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 96.0);
    col += uSunColor * spec * 1.4;
    // Soft crest foam
    float foam = smoothstep(0.095, 0.135, vWave);
    col = mix(col, vec3(0.92, 0.96, 1.0), foam * 0.45);
    gl_FragColor = vec4(col, 0.86);
  }
`;

export const WaterSurface: React.FC<{
  p?: [number, number, number]; size?: [number, number]; t?: number;
  deepColor?: string; shallowColor?: string; skyColor?: string; sunDir?: [number, number, number]; sunColor?: string;
}> = ({
  p = [0, -0.15, 0], size = [80, 80], t = 0,
  deepColor = '#163f63', shallowColor = '#2e7f9c', skyColor = '#a8c9ea',
  sunDir = [0.6, 0.45, -0.6], sunColor = '#fff0cc',
}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, transparent: true,
    uniforms: {
      uTime: {value: t},
      uDeepColor: {value: new THREE.Color(deepColor)},
      uShallowColor: {value: new THREE.Color(shallowColor)},
      uSkyColor: {value: new THREE.Color(skyColor)},
      uSunDir: {value: new THREE.Vector3(...sunDir)},
      uSunColor: {value: new THREE.Color(sunColor)},
    },
  }), []);
  useEffect(() => {
    mat.uniforms.uTime.value = t;
    mat.uniforms.uDeepColor.value.set(deepColor);
    mat.uniforms.uShallowColor.value.set(shallowColor);
    mat.uniforms.uSkyColor.value.set(skyColor);
    mat.uniforms.uSunDir.value.set(...sunDir);
    mat.uniforms.uSunColor.value.set(sunColor);
  }, [mat, t, deepColor, shallowColor, skyColor, sunDir, sunColor]);
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <mesh position={p} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[size[0], size[1], 72, 72]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
};
