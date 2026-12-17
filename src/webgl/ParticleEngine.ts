import * as THREE from 'three';
import {
  sphereVertexShader,
  sphereFragmentShader,
  bokehVertexShader,
  bokehFragmentShader,
} from './shaders/sphereShaders';
import {
  wholeSphereVertexShader,
  wholeSphereFragmentShader,
  causticVertexShader,
  causticFragmentShader,
} from './shaders/wholeShaders';
import {
  liveSpineVertexShader,
  liveSpineFragmentShader,
  filamentVertexShader,
  filamentFragmentShader,
  orbFragmentShader,
} from './shaders/liveShaders';

export interface EngineTelemetry {
  fps: number;
  sphereCount: number;
}

export class ParticleEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;

  private sphereCount: number;
  private reducedMotion: boolean;
  private rafId: number | null = null;
  private startTime = performance.now();

  // Smooth state
  private scrollProgress = 0;
  private targetScrollProgress = 0;
  private mouse = new THREE.Vector2(0, 0);
  private targetMouse = new THREE.Vector2(0, 0);
  private mouse3D = new THREE.Vector3(0, 0, 1.5);

  // Scene 01 & 02: GPU-driven Instanced Glass Spheres
  private sphereMesh!: THREE.InstancedMesh;
  private sphereMaterial!: THREE.ShaderMaterial;

  // Bokeh starfield
  private bokehPoints!: THREE.Points;
  private bokehMaterial!: THREE.ShaderMaterial;

  // Scene 03: Whole (Liquid Sphere + Caustic Plane)
  private wholeGroup = new THREE.Group();
  private wholeSphereMat!: THREE.ShaderMaterial;
  private causticMat!: THREE.ShaderMaterial;

  // Scene 04: Live (Bioluminescent Spine + Filaments + Orbiting Orb)
  private liveGroup = new THREE.Group();
  private spineMat!: THREE.ShaderMaterial;
  private filamentMat!: THREE.ShaderMaterial;
  private orbMesh!: THREE.Mesh;
  private orbMat!: THREE.ShaderMaterial;
  private orbTrailLine!: THREE.Line;
  private orbTrailPositions!: Float32Array;

  // FPS telemetry & adaptive DPR
  private frameCount = 0;
  private lastFpsTime = performance.now();
  private lowFpsStreak = 0;
  private onTelemetry?: (data: EngineTelemetry) => void;

  constructor(container: HTMLElement, onTelemetry?: (data: EngineTelemetry) => void) {
    this.container = container;
    this.onTelemetry = onTelemetry;

    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    // Balanced density for smooth 60fps in normal browsers & integrated GPUs
    this.sphereCount = this.reducedMotion ? 180 : isMobile ? 280 : 560;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#05070b');

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 50);
    this.camera.position.set(0, 0, 7.2);

    this.renderer = new THREE.WebGLRenderer({
      antialias: false, // Analytical AA in GLSL fragment shader saves ~4x fill-rate
      powerPreference: 'high-performance',
      alpha: false,
    });
    const maxDpr = width > 1440 ? 1.15 : 1.35;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.setSize(width, height);
    container.appendChild(this.renderer.domElement);

    this.initSpheres();
    this.initBokeh();
    this.initWholeScene();
    this.initLiveScene();

    if (this.onTelemetry) {
      this.onTelemetry({ fps: 60, sphereCount: this.sphereCount });
    }

    window.addEventListener('resize', this.handleResize);
    this.start();
  }

  private initSpheres() {
    const N = this.sphereCount;
    const quadGeo = new THREE.PlaneGeometry(1, 1);

    const noiseTargets = new Float32Array(N * 3);
    const coreTargets = new Float32Array(N * 3);
    const sphereRadii = new Float32Array(N);
    const seeds = new Float32Array(N);

    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < N; i++) {
      const i3 = i * 3;
      const t = i / N;
      const seed = Math.sin(i * 12.9898) * 43758.5453;
      const rand1 = seed - Math.floor(seed);
      const rand2 = Math.abs(Math.sin(i * 78.233) * 43758.5453) % 1;
      const rand3 = Math.abs(Math.sin(i * 39.425) * 21345.123) % 1;
      seeds[i] = rand1;

      const r = 0.065 + Math.pow(rand2, 2.1) * 0.19;
      sphereRadii[i] = r;

      // Scene 01 (Noise): Wide flowing horizontal wave/stream
      const nx = (t - 0.42) * 11.5 + (rand1 - 0.5) * 1.4;
      const waveY =
        Math.sin(nx * 0.55) * 0.42 +
        (rand2 - 0.5) * 2.1 * (0.45 + 0.55 * Math.sin(t * Math.PI));
      const nz = (rand3 - 0.5) * 3.4 - Math.max(0, nx - 1.0) * 0.45;
      noiseTargets[i3] = nx;
      noiseTargets[i3 + 1] = waveY;
      noiseTargets[i3 + 2] = nz;

      // Scene 02 (Core): Dense Fibonacci sphere cluster
      const shell = Math.cbrt(0.18 + 0.82 * rand3);
      const y = 1 - (i / (N - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const clusterRadius = 1.42 * shell;

      coreTargets[i3] = Math.cos(theta) * radiusAtY * clusterRadius - 0.35;
      coreTargets[i3 + 1] = y * clusterRadius - 0.05;
      coreTargets[i3 + 2] = Math.sin(theta) * radiusAtY * clusterRadius;
    }

    const instancedGeo = new THREE.InstancedBufferGeometry();
    instancedGeo.index = quadGeo.index;
    instancedGeo.attributes.position = quadGeo.attributes.position;
    instancedGeo.attributes.uv = quadGeo.attributes.uv;

    instancedGeo.setAttribute('aNoisePos', new THREE.InstancedBufferAttribute(noiseTargets, 3));
    instancedGeo.setAttribute('aCorePos', new THREE.InstancedBufferAttribute(coreTargets, 3));
    instancedGeo.setAttribute('aRadius', new THREE.InstancedBufferAttribute(sphereRadii, 1));
    instancedGeo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1));
    instancedGeo.instanceCount = N;

    this.sphereMaterial = new THREE.ShaderMaterial({
      vertexShader: sphereVertexShader,
      fragmentShader: sphereFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 1 },
        uSceneMix: { value: 0 },
        uMotionScale: { value: this.reducedMotion ? 0.25 : 1.0 },
        uMouse3D: { value: new THREE.Vector3(0, 0, 1.5) },
        uCoreLight: { value: new THREE.Vector3(-0.2, -0.1, 1.1) },
      },
      transparent: true,
      depthWrite: false,
      depthTest: true,
    });

    this.sphereMesh = new THREE.InstancedMesh(instancedGeo, this.sphereMaterial, N);
    this.sphereMesh.frustumCulled = false;
    this.scene.add(this.sphereMesh);
  }

  private initBokeh() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = -2 - Math.random() * 6;
      sizes[i] = 0.08 + Math.random() * 0.25;
      alphas[i] = 0.08 + Math.random() * 0.28;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    this.bokehMaterial = new THREE.ShaderMaterial({
      vertexShader: bokehVertexShader,
      fragmentShader: bokehFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0.4 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.bokehPoints = new THREE.Points(geo, this.bokehMaterial);
    this.scene.add(this.bokehPoints);
  }

  private initWholeScene() {
    const sphereGeo = new THREE.IcosahedronGeometry(1.38, 28);
    this.wholeSphereMat = new THREE.ShaderMaterial({
      vertexShader: wholeSphereVertexShader,
      fragmentShader: wholeSphereFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uMouse3D: { value: new THREE.Vector3(0.5, 0.5, 2.5) },
      },
      transparent: true,
    });
    const wholeSphere = new THREE.Mesh(sphereGeo, this.wholeSphereMat);
    wholeSphere.position.set(-0.3, 0.2, 0);
    this.wholeGroup.add(wholeSphere);

    const planeGeo = new THREE.PlaneGeometry(11, 6.5, 1, 1);
    this.causticMat = new THREE.ShaderMaterial({
      vertexShader: causticVertexShader,
      fragmentShader: causticFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const causticPlane = new THREE.Mesh(planeGeo, this.causticMat);
    causticPlane.rotation.x = -Math.PI * 0.41;
    causticPlane.position.set(-0.2, -1.75, -0.4);
    this.wholeGroup.add(causticPlane);

    this.wholeGroup.visible = false;
    this.scene.add(this.wholeGroup);
  }

  private initLiveScene() {
    const spinePoints: THREE.Vector3[] = [];
    const segments = 40;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const y = (t - 0.5) * 5.4;
      const x = 0.85 + Math.sin(t * Math.PI * 1.3) * 0.28;
      const z = Math.cos(t * Math.PI * 1.1) * 0.18;
      spinePoints.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(spinePoints);
    const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.16, 12, false);

    const posAttr = tubeGeo.attributes.position;
    const spineT = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i++) {
      const y = posAttr.getY(i);
      const t = THREE.MathUtils.clamp((y + 2.7) / 5.4, 0, 1);
      spineT[i] = t;
      const taper = Math.sin(t * Math.PI);
      const center = curve.getPointAt(t);
      posAttr.setX(i, center.x + (posAttr.getX(i) - center.x) * (0.25 + 0.85 * taper));
      posAttr.setZ(i, center.z + (posAttr.getZ(i) - center.z) * (0.25 + 0.85 * taper));
    }
    tubeGeo.setAttribute('aSpineT', new THREE.BufferAttribute(spineT, 1));
    tubeGeo.computeVertexNormals();

    this.spineMat = new THREE.ShaderMaterial({
      vertexShader: liveSpineVertexShader,
      fragmentShader: liveSpineFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const spineMesh = new THREE.Mesh(tubeGeo, this.spineMat);
    this.liveGroup.add(spineMesh);

    const ribPairs = 44;
    const ptsPerRib = 12;
    const totalVertices = ribPairs * 2 * (ptsPerRib - 1) * 2;
    const ribPos = new Float32Array(totalVertices * 3);
    const ribProg = new Float32Array(totalVertices);
    const ribPhase = new Float32Array(totalVertices);

    let vIdx = 0;
    for (let r = 0; r < ribPairs; r++) {
      const t = 0.08 + (r / (ribPairs - 1)) * 0.86;
      const origin = curve.getPointAt(t);
      const envelope = Math.sin(t * Math.PI);
      const ribLen = (0.35 + envelope * 1.15) * (0.85 + 0.3 * Math.sin(r * 1.7));

      for (const side of [-1, 1]) {
        const phase = r * 0.35 + side * 1.2;
        for (let s = 0; s < ptsPerRib - 1; s++) {
          const p0 = s / (ptsPerRib - 1);
          const p1 = (s + 1) / (ptsPerRib - 1);

          for (const p of [p0, p1]) {
            const angle = p * 1.35;
            ribPos[vIdx * 3] = origin.x + side * Math.sin(angle) * ribLen * p;
            ribPos[vIdx * 3 + 1] = origin.y + Math.cos(angle * 0.7) * ribLen * 0.32 * p - p * 0.25;
            ribPos[vIdx * 3 + 2] = origin.z + Math.sin(p * Math.PI) * 0.35 * side;
            ribProg[vIdx] = p;
            ribPhase[vIdx] = phase;
            vIdx++;
          }
        }
      }
    }

    const filamentGeo = new THREE.BufferGeometry();
    filamentGeo.setAttribute('position', new THREE.BufferAttribute(ribPos, 3));
    filamentGeo.setAttribute('aProgress', new THREE.BufferAttribute(ribProg, 1));
    filamentGeo.setAttribute('aPhase', new THREE.BufferAttribute(ribPhase, 1));

    this.filamentMat = new THREE.ShaderMaterial({
      vertexShader: filamentVertexShader,
      fragmentShader: filamentFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const filaments = new THREE.LineSegments(filamentGeo, this.filamentMat);
    this.liveGroup.add(filaments);

    const orbGeo = new THREE.PlaneGeometry(1.1, 1.1);
    this.orbMat = new THREE.ShaderMaterial({
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: orbFragmentShader,
      uniforms: { uOpacity: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.orbMesh = new THREE.Mesh(orbGeo, this.orbMat);
    this.liveGroup.add(this.orbMesh);

    const trailLen = 36;
    this.orbTrailPositions = new Float32Array(trailLen * 3);
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(this.orbTrailPositions, 3));
    const trailMat = new THREE.LineBasicMaterial({
      color: '#7cc6ff',
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
    });
    this.orbTrailLine = new THREE.Line(trailGeo, trailMat);
    this.liveGroup.add(this.orbTrailLine);

    this.liveGroup.visible = false;
    this.scene.add(this.liveGroup);
  }

  public setScrollProgress(progress: number) {
    this.targetScrollProgress = THREE.MathUtils.clamp(progress, 0, 4.5);
  }

  public setMouseNormalized(nx: number, ny: number) {
    this.targetMouse.set(nx, ny);
  }

  private handleResize = () => {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private start() {
    const animate = () => {
      this.rafId = requestAnimationFrame(animate);
      const elapsed = (performance.now() - this.startTime) * 0.001;
      const motionScale = this.reducedMotion ? 0.25 : 1.0;

      this.scrollProgress = THREE.MathUtils.lerp(this.scrollProgress, this.targetScrollProgress, 0.1);
      this.mouse.lerp(this.targetMouse, 0.1);
      this.mouse3D.set(this.mouse.x * 4.5, this.mouse.y * 2.6, 1.5);

      const sp = this.scrollProgress;
      const coreMix = THREE.MathUtils.smoothstep(sp, 0.15, 0.85);
      const spheresOpacity = 1.0 - THREE.MathUtils.smoothstep(sp, 1.25, 1.85);
      const wholeOpacity =
        THREE.MathUtils.smoothstep(sp, 1.35, 1.95) *
        (1.0 - THREE.MathUtils.smoothstep(sp, 2.25, 2.85));
      const liveOpacity =
        THREE.MathUtils.smoothstep(sp, 2.35, 2.95) *
        (sp > 3.2 ? THREE.MathUtils.lerp(1.0, 0.45, THREE.MathUtils.clamp(sp - 3.2, 0, 1)) : 1.0);

      // Update Spheres (100% GPU-driven, 0 CPU buffer uploads!)
      this.sphereMesh.visible = spheresOpacity > 0.005;
      if (this.sphereMesh.visible) {
        this.sphereMaterial.uniforms.uTime.value = elapsed;
        this.sphereMaterial.uniforms.uOpacity.value = spheresOpacity;
        this.sphereMaterial.uniforms.uSceneMix.value = coreMix;
        this.sphereMaterial.uniforms.uMouse3D.value.copy(this.mouse3D);
        this.sphereMaterial.uniforms.uCoreLight.value.set(
          THREE.MathUtils.lerp(-0.15, 0.72, coreMix),
          THREE.MathUtils.lerp(-0.18, 0.35, coreMix),
          THREE.MathUtils.lerp(1.15, 1.45, coreMix)
        );
      }

      this.bokehMaterial.uniforms.uTime.value = elapsed;
      this.bokehMaterial.uniforms.uOpacity.value = Math.max(0.15, coreMix * 0.55 + liveOpacity * 0.3);

      // Update Whole Scene (03)
      this.wholeGroup.visible = wholeOpacity > 0.005;
      if (this.wholeGroup.visible) {
        this.wholeSphereMat.uniforms.uTime.value = elapsed * motionScale;
        this.wholeSphereMat.uniforms.uOpacity.value = wholeOpacity;
        this.wholeSphereMat.uniforms.uMouse.value.copy(this.mouse);
        this.wholeSphereMat.uniforms.uMouse3D.value.copy(this.mouse3D);

        this.causticMat.uniforms.uTime.value = elapsed * motionScale;
        this.causticMat.uniforms.uOpacity.value = wholeOpacity;
        this.causticMat.uniforms.uMouse.value.copy(this.mouse);
      }

      // Update Live Scene (04)
      this.liveGroup.visible = liveOpacity > 0.005;
      if (this.liveGroup.visible) {
        this.spineMat.uniforms.uTime.value = elapsed * motionScale;
        this.spineMat.uniforms.uOpacity.value = liveOpacity;

        this.filamentMat.uniforms.uTime.value = elapsed * motionScale;
        this.filamentMat.uniforms.uOpacity.value = liveOpacity;
        this.filamentMat.uniforms.uMouse.value.copy(this.mouse);

        this.orbMat.uniforms.uOpacity.value = liveOpacity;
        (this.orbTrailLine.material as THREE.LineBasicMaterial).opacity = 0.35 * liveOpacity;

        const orbT = elapsed * 0.65 * motionScale;
        this.orbMesh.position.set(
          1.65 + Math.cos(orbT) * 1.15 + this.mouse.x * 0.45,
          Math.sin(orbT * 1.3) * 0.95 + this.mouse.y * 0.35,
          Math.sin(orbT) * 0.6
        );

        const trailLen = this.orbTrailPositions.length / 3;
        for (let i = 0; i < trailLen; i++) {
          const tt = orbT - i * 0.055;
          this.orbTrailPositions[i * 3] =
            1.65 + Math.cos(tt) * 1.15 + this.mouse.x * 0.45 * (1 - i / trailLen);
          this.orbTrailPositions[i * 3 + 1] =
            Math.sin(tt * 1.3) * 0.95 + this.mouse.y * 0.35 * (1 - i / trailLen);
          this.orbTrailPositions[i * 3 + 2] = Math.sin(tt) * 0.6;
        }
        this.orbTrailLine.geometry.attributes.position.needsUpdate = true;
      }

      this.renderer.render(this.scene, this.camera);

      // FPS telemetry + automatic DPR downscale if lagging
      this.frameCount++;
      const now = performance.now();
      if (now - this.lastFpsTime >= 900) {
        const fps = Math.round((this.frameCount * 1000) / (now - this.lastFpsTime));
        this.frameCount = 0;
        this.lastFpsTime = now;

        if (fps < 35) {
          this.lowFpsStreak++;
          if (this.lowFpsStreak >= 2 && this.renderer.getPixelRatio() > 1) {
            this.renderer.setPixelRatio(1);
          }
        } else {
          this.lowFpsStreak = 0;
        }

        if (this.onTelemetry) {
          this.onTelemetry({ fps, sphereCount: this.sphereCount });
        }
      }
    };

    animate();
  }

  public dispose() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    window.removeEventListener('resize', this.handleResize);
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
