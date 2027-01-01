// Animated water disc: ripple normals, fresnel sky tint, sun glints and a foam rim.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
export const Pond: React.FC<{radius: number; deep?: string; sky?: string; y?: number}> = ({radius, deep = '#155a7a', sky = '#a8dcf4', y = 0.035}) => {
  const t = useCurrentFrame() / 30;
  const m = useMemo(() => new THREE.ShaderMaterial({uniforms: {t: {value: 0}, deep: {value: new THREE.Color(deep)}, sky: {value: new THREE.Color(sky)}, R: {value: radius}, lit: {value: 1}},
    vertexShader: 'varying vec3 w; varying vec2 l; void main(){ l = position.xy; vec4 p = modelMatrix * vec4(position,1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `uniform float t; uniform float lit; uniform float R; uniform vec3 deep; uniform vec3 sky; varying vec3 w; varying vec2 l;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
      float wave(vec2 p){ return (vn(p*1.1 + vec2(t*0.35, t*0.2)) + 0.55*vn(mat2(1.6,1.2,-1.2,1.6)*p - vec2(t*0.5, -t*0.3)) + 0.25*vn(mat2(3.1,-2.4,2.4,3.1)*p + t*0.8)) * 1.5 - 1.35; }
      void main(){
        float e = 0.05, h = wave(w.xz);
        vec3 n = normalize(vec3((h - wave(w.xz + vec2(e,0.0))) * 2.6, 1.0, (h - wave(w.xz + vec2(0.0,e))) * 2.6));
        vec3 v = normalize(cameraPosition - w);
        float fr = pow(1.0 - max(dot(n, v), 0.0), 3.0);
        float d = length(l) / R;
        vec3 col = mix(deep, deep * 1.9 + vec3(0.02,0.08,0.06), smoothstep(0.35, 1.0, d));
        col = mix(col, sky, clamp(fr * 1.3 + 0.08 + h * 0.035, 0.0, 1.0));
        col += vec3(1.0, 0.95, 0.82) * pow(max(dot(reflect(-normalize(vec3(0.4,0.75,0.35)), n), v), 0.0), 90.0) * 1.4;
        float foam = smoothstep(0.93, 0.985, d + 0.018 * sin(atan(l.y,l.x)*23.0 + t*1.8)) + 0.5 * smoothstep(0.03, 0.0, abs(d - 0.88 - 0.025*sin(t*1.4 + atan(l.y,l.x)*9.0)));
        col = mix(col, vec3(0.93,0.98,1.0), clamp(foam, 0.0, 1.0));
        gl_FragColor = vec4(col * lit, 1.0);
        #include <colorspace_fragment>
      }`}), [deep, sky, radius]);
  m.uniforms.t.value = t;
  // follow the light preset: reflect its sky colour and darken with it
  const follow = (_r: unknown, scene: THREE.Scene) => {
    const bg = scene.background as THREE.Color | null; if (!bg || !(bg as any).isColor) return;
    const lum = bg.r * 0.21 + bg.g * 0.72 + bg.b * 0.07;
    m.uniforms.sky.value.set(sky).lerp(bg, 0.6);
    m.uniforms.lit.value = THREE.MathUtils.clamp(0.1 + lum * 1.6, 0.12, 1);
  };
  return <mesh onBeforeRender={follow as any} material={m} position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[radius, 72]} /></mesh>;
};
