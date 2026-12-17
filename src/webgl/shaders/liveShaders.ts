export const liveSpineVertexShader = /* glsl */ `
  attribute float aSpineT;
  uniform float uTime;
  varying float vSpineT;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vSpineT = aSpineT;
    vec3 pos = position;
    // Organic living sway along the spine
    float wave = sin(pos.y * 1.8 - uTime * 1.4) * 0.14;
    pos.x += wave;
    pos.z += cos(pos.y * 1.4 - uTime * 1.1) * 0.09;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const liveSpineFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uOpacity;
  varying float vSpineT;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    if (uOpacity <= 0.005) discard;

    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float ndv = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - ndv, 2.2);

    // Prismatic rainbow refraction band near the middle-lower spine
    float prismBand = exp(-pow((vSpineT - 0.48) * 5.0, 2.0));
    vec3 rainbow = 0.5 + 0.5 * cos(6.2831 * (vSpineT * 2.2 - uTime * 0.12 + vec3(0.0, 0.33, 0.67)));

    vec3 baseCyan = mix(vec3(0.08, 0.22, 0.42), vec3(0.58, 0.86, 1.0), fresnel);
    vec3 color = mix(baseCyan, rainbow * 1.25, prismBand * 0.72);

    // Subtle cellular wireframe-like shimmer
    float shimmer = 0.7 + 0.3 * sin(vSpineT * 42.0 - uTime * 2.0);
    color *= shimmer;

    float alpha = (0.35 + fresnel * 0.65) * uOpacity;
    gl_FragColor = vec4(color, alpha);
  }
`;

export const filamentVertexShader = /* glsl */ `
  attribute float aProgress;
  attribute float aPhase;
  uniform float uTime;
  uniform vec2 uMouse;
  varying float vProgress;

  void main() {
    vProgress = aProgress;
    vec3 pos = position;

    // Organic tentacle/rib sway amplified toward tips
    float sway = sin(uTime * 1.5 + aPhase + aProgress * 3.5) * 0.16 * aProgress;
    pos.x += sway + uMouse.x * 0.18 * aProgress;
    pos.y += cos(uTime * 1.2 + aPhase) * 0.08 * aProgress;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const filamentFragmentShader = /* glsl */ `
  precision highp float;
  uniform float uOpacity;
  varying float vProgress;

  void main() {
    if (uOpacity <= 0.005) discard;
    float fade = smoothstep(1.0, 0.05, vProgress);
    vec3 color = mix(vec3(0.55, 0.85, 1.0), vec3(0.12, 0.38, 0.72), vProgress);
    gl_FragColor = vec4(color, fade * 0.55 * uOpacity);
  }
`;

export const orbFragmentShader = /* glsl */ `
  precision highp float;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    if (uOpacity <= 0.005) discard;
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;
    float core = exp(-r * r * 14.0);
    float halo = exp(-r * r * 3.2) * 0.65;
    vec3 color = vec3(0.88, 0.96, 1.0) * core + vec3(0.32, 0.68, 1.0) * halo;
    gl_FragColor = vec4(color, clamp(core + halo, 0.0, 1.0) * uOpacity);
  }
`;
