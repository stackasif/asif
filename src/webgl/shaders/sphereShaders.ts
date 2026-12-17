export const sphereVertexShader = /* glsl */ `
  attribute vec3 aNoisePos;
  attribute vec3 aCorePos;
  attribute float aRadius;
  attribute float aSeed;

  uniform float uTime;
  uniform float uOpacity;
  uniform float uSceneMix; // 0.0 = Noise, 1.0 = Core
  uniform float uMotionScale;
  uniform vec3 uMouse3D;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vRadius;
  varying float vSeed;
  varying float vViewDepth;

  void main() {
    vUv = uv;
    vSeed = aSeed;

    // GPU-driven morph between Scene 01 (Noise) and Scene 02 (Core)
    vec3 target = mix(aNoisePos, aCorePos, uSceneMix);

    // Gentle orbital rotation when in Core
    if (uSceneMix > 0.02) {
      float angle = uTime * 0.14 * uSceneMix * uMotionScale;
      float c = cos(angle);
      float s = sin(angle);
      vec3 rot = vec3(
        target.x * c - target.z * s,
        target.y,
        target.x * s + target.z * c
      );
      target = mix(target, rot, uSceneMix);
    }

    // Organic GPU drift
    float drift = (1.0 - uSceneMix * 0.65) * uMotionScale;
    float idx = aSeed * 62.8318;
    target.x += sin(uTime * 0.55 + idx) * 0.12 * drift;
    target.y += cos(uTime * 0.48 + idx * 1.3) * 0.10 * drift;

    // Cursor micro-repulsion
    vec3 toCenter = target - uMouse3D;
    float dist = length(toCenter);
    float push = smoothstep(2.0, 0.0, dist) * 0.20;
    target += normalize(toCenter + vec3(0.0001)) * push;

    vWorldPos = target;
    vRadius = aRadius;

    // Billboard quad facing camera in view space
    vec4 mvCenter = modelViewMatrix * vec4(target, 1.0);
    vViewDepth = -mvCenter.z;

    vec3 localPos = position * aRadius * 2.0;
    mvCenter.xy += localPos.xy;

    gl_Position = projectionMatrix * mvCenter;
  }
`;

export const sphereFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uOpacity;
  uniform vec3 uMouse3D;
  uniform vec3 uCoreLight;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vRadius;
  varying float vSeed;
  varying float vViewDepth;

  void main() {
    if (uOpacity <= 0.005) discard;

    // Reconstruct exact 3D sphere normal from quad UV
    vec2 p = vUv * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;

    float z = sqrt(1.0 - r2);
    vec3 normal = vec3(p.x, p.y, z);
    vec3 viewDir = vec3(0.0, 0.0, 1.0);

    vec3 surfPos = vWorldPos + normal * vRadius;

    // Cursor-following light
    vec3 toMouse = uMouse3D - surfPos;
    float mouseDist = length(toMouse);
    vec3 mouseDir = toMouse / max(mouseDist, 0.001);
    float mouseAtten = 1.0 / (1.0 + mouseDist * mouseDist * 0.38);

    // Scene core light
    vec3 toCore = uCoreLight - surfPos;
    float coreDist = length(toCore);
    vec3 coreDir = toCore / max(coreDist, 0.001);
    float coreAtten = 1.0 / (1.0 + coreDist * coreDist * 0.48);

    float ndv = max(normal.z, 0.0);
    float fresnel = pow(1.0 - ndv, 2.8);
    float rimSharp = pow(1.0 - ndv, 4.5);

    float diffCore = max(dot(normal, coreDir), 0.0);
    float diffMouse = max(dot(normal, mouseDir), 0.0);

    vec3 halfCore = normalize(coreDir + viewDir);
    float specCore = pow(max(dot(normal, halfCore), 0.0), 36.0);

    vec3 halfMouse = normalize(mouseDir + viewDir);
    float specMouse = pow(max(dot(normal, halfMouse), 0.0), 48.0);

    vec3 baseGlass = vec3(0.02, 0.035, 0.065);
    float skyDiff = max(dot(normal, normalize(vec3(-0.35, 0.65, 0.65))), 0.0);
    vec3 coolGlass = vec3(0.16, 0.36, 0.62) * skyDiff * 0.55;

    vec3 warmCoreColor = mix(
      vec3(1.0, 0.42, 0.24),
      vec3(1.0, 0.86, 0.74),
      smoothstep(0.0, 0.85, coreAtten)
    );

    vec3 coolRimColor = mix(
      vec3(0.28, 0.62, 0.98),
      vec3(0.68, 0.88, 1.0),
      fresnel
    );

    vec3 color = baseGlass + coolGlass;
    color += warmCoreColor * (diffCore * 0.95 + fresnel * 0.85) * coreAtten * 1.95;
    color += vec3(1.0, 0.94, 0.88) * specCore * coreAtten * 1.8;

    vec3 cursorTint = mix(vec3(0.55, 0.82, 1.0), vec3(0.86, 0.74, 1.0), fract(vSeed * 3.17));
    color += cursorTint * (diffMouse * 0.75 + fresnel * 0.95) * mouseAtten * 1.35;
    color += vec3(1.0) * specMouse * mouseAtten * 1.4;
    color += coolRimColor * rimSharp * (0.28 + 0.45 * coreAtten + 0.4 * mouseAtten);

    float depthFade = smoothstep(14.5, 4.5, vViewDepth);
    color *= mix(0.25, 1.0, depthFade);

    float edgeAlpha = smoothstep(1.0, 0.90, r2);
    float glassAlpha = mix(0.74, 0.96, fresnel + coreAtten * 0.4 + mouseAtten * 0.3);

    gl_FragColor = vec4(color, edgeAlpha * glassAlpha * uOpacity);
  }
`;

export const bokehVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  uniform float uTime;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    vAlpha = aAlpha * uOpacity;
    vec3 pos = position;
    pos.y += sin(uTime * 0.25 + position.x * 0.7) * 0.08;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * (280.0 / max(-mvPosition.z, 1.0));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const bokehFragmentShader = /* glsl */ `
  precision highp float;
  varying float vAlpha;

  void main() {
    if (vAlpha <= 0.005) discard;
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;
    float soft = pow(1.0 - r, 2.2);
    gl_FragColor = vec4(vec3(0.68, 0.80, 0.96), soft * vAlpha);
  }
`;
