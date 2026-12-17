export const wholeSphereVertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewPos;

  // Compact 3D sine-lattice organic displacement
  float organicNoise(vec3 p, float t) {
    float n = sin(p.x * 2.1 + t * 0.9) * cos(p.y * 1.9 - t * 0.7) * sin(p.z * 2.2 + t * 0.8);
    n += 0.45 * sin(p.x * 4.3 - t * 1.3 + p.y * 2.7) * cos(p.z * 3.8 + t * 1.1);
    return n;
  }

  void main() {
    vec3 p = position;
    float disp = organicNoise(normalize(p), uTime) * 0.095;

    // Gentle cursor-reactive lean
    vec3 displaced = p + normal * disp;
    displaced.x += uMouse.x * 0.06 * displaced.y;
    displaced.y += uMouse.y * 0.06 * displaced.x;

    // Approximate perturbed normal via finite difference
    float eps = 0.04;
    vec3 tangent1 = normalize(cross(normal, vec3(0.0, 1.0, 0.001)));
    vec3 tangent2 = normalize(cross(normal, tangent1));
    float d1 = organicNoise(normalize(p + tangent1 * eps), uTime) * 0.095;
    float d2 = organicNoise(normalize(p + tangent2 * eps), uTime) * 0.095;
    vec3 pertNormal = normalize(normal - tangent1 * ((d1 - disp) / eps) * 0.55 - tangent2 * ((d2 - disp) / eps) * 0.55);

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPos.xyz;
    vec4 mvPos = viewMatrix * worldPos;
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * pertNormal);

    gl_Position = projectionMatrix * mvPos;
  }
`;

export const wholeSphereFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uMouse3D;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewPos;

  void main() {
    if (uOpacity <= 0.005) discard;

    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    vec3 R = reflect(-V, N);

    // Fresnel for dark glossy liquid glass
    float ndv = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - ndv, 3.0);

    // Deep obsidian-blue liquid core
    vec3 coreColor = vec3(0.025, 0.055, 0.12);
    vec3 midColor = vec3(0.08, 0.19, 0.36);
    vec3 color = mix(coreColor, midColor, fresnel * 0.85);

    // Procedural studio softbox reflections in reflection vector R
    float refl1 = smoothstep(0.45, 0.85, sin(R.x * 3.2 + R.y * 2.4 + uTime * 0.25) * cos(R.y * 2.8 - R.z * 1.9));
    float refl2 = smoothstep(0.55, 0.92, cos(R.x * 4.5 - R.z * 3.1 - uTime * 0.2));
    color += vec3(0.55, 0.72, 0.92) * refl1 * (0.25 + fresnel * 0.45);
    color += vec3(0.75, 0.88, 1.0) * refl2 * (0.15 + fresnel * 0.35);

    // Cursor-tracked bright core specular
    vec3 L = normalize(uMouse3D - vWorldPos);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 36.0);
    float softGlow = pow(max(dot(N, L), 0.0), 3.0);
    color += vec3(0.45, 0.72, 1.0) * softGlow * 0.45;
    color += vec3(0.85, 0.95, 1.0) * spec * 1.35;

    // Rim highlight
    color += vec3(0.35, 0.62, 0.98) * pow(1.0 - ndv, 4.2) * 0.65;

    gl_FragColor = vec4(color, uOpacity);
  }
`;

export const causticVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const causticFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uOpacity;
  uniform vec2 uMouse;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  // Dual-layer wave interference caustic pattern (optimized 3-iteration)
  float causticPattern(vec2 p, float t) {
    vec2 i = p;
    float c = 1.0;
    float inten = 0.0055;
    for (int n = 0; n < 3; n++) {
      float fn = float(n + 1);
      float time = t * (1.0 - (3.2 / fn));
      i = p + vec2(
        cos(time - i.x) + sin(time + i.y),
        sin(time - i.y) + cos(time + i.x)
      );
      c += 1.0 / length(vec2(
        p.x / (sin(i.x + time) / inten),
        p.y / (cos(i.y + time) / inten)
      ));
    }
    c /= 3.0;
    c = 1.17 - pow(c, 1.4);
    return pow(abs(c), 7.5);
  }

  void main() {
    if (uOpacity <= 0.005) discard;

    vec2 centered = (vUv - 0.5) * 2.0;
    float dist = length(centered);
    float radialFade = smoothstep(0.95, 0.15, dist);

    vec2 p = vUv * 5.2 + uMouse * 0.25;
    float c1 = causticPattern(p, uTime * 0.42);
    float c2 = causticPattern(p * 1.15 + vec2(1.7, 3.1), -uTime * 0.31);

    float caustic = clamp(c1 * 0.75 + c2 * 0.55, 0.0, 1.5);
    vec3 color = mix(vec3(0.04, 0.12, 0.28), vec3(0.62, 0.84, 1.0), caustic);

    float alpha = (caustic * 0.85 + 0.08) * radialFade * uOpacity;
    gl_FragColor = vec4(color, alpha);
  }
`;
