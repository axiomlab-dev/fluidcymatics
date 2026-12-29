/* =========================================================================
   SYS // 2.5D CELESTIAL MOON MATTE (js/graph.moon.js)
   True Spherical Normals // Solar Key Alignment // Calibrated Planetshine Vector
   Terminal Orbit Docking // X% Depth Recession & Asymptotic Stationkeeping
   Aspect-Preserved Resizing (Zero Boundary Clipping / Frustum Biting)
   One-Way Astronomical Voyage // Permanent Terminal Docking
   Calibrated Size: Distinct Ocular Separation from Foreground IVM Nodes
   ========================================================================= */

import * as THREE from 'three';

export const MOON_MATTE = {
  bigMoonMesh: null,
  camera: null,
  depthDistance: 64.0,            // How far back in 3D camera space the moon sits.

  // --- SCREEN ANCHOR COORDINATES ---
  originScreenX: 0.362,           // Starting further across the right visual field.
  originScreenY: -0.010,          // Elevated starting vertical entry point.

  // Final docking pocket: double-tangent lock grazing both Jovian limb and ring plane
  targetScreenX: 0.295,           // Westward orbital travel toward center.
  targetScreenY: 0.0861,          // Vertical elevation to clear proscenium vortex.

  // --- SCALE DYNAMICS ---
  // Increased from 0.122 to 0.148 to establish decisive optical contrast with nodes
  initialScaleRatio: 0.148,       
  terminalScaleMultiplier: 0.58,  // Proportional orbital recession factor.

  // --- PACING & STATIONKEEPING TIMING ---
  delayHold: 0.0,
  transitDuration: 226,
  transitElapsed: 0.0,

  CONFIG: {
    sunDir: [-0.88, 0.42, 0.22],
    planetshineDir: [-0.62, -0.72, 0.28],

    tintSunlit: '#f0ead9',
    tintPlanetshine: '#D47A34',
    tintVoidAmbient: '#9E988E',

    sunIntensity: 0.54,
    terminatorSoftness: 0.44,
    planetshineIntensity: 0.70,
    planetshineSoftness: 0.58,
    limbDarkening: 0.01,
    blurRadius: 0.0034,
    opacity: 1.0
  },

  getBounds() {
    if (!this.camera) return { visibleWidth: 1, visibleHeight: 1 };
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const visibleHeight = 2.0 * Math.tan(vFov / 2.0) * this.depthDistance;
    const visibleWidth = visibleHeight * this.camera.aspect;
    return { visibleWidth, visibleHeight };
  },

  init(camera) {
    this.camera = camera;
    if (!this.camera) return;

    const textureLoader = new THREE.TextureLoader();
    const moonTex = textureLoader.load('assets/bonestell-moon-matte.png');
    moonTex.minFilter = THREE.LinearMipmapLinearFilter;
    moonTex.magFilter = THREE.LinearFilter;
    moonTex.generateMipmaps = true;

    const geometry = new THREE.PlaneGeometry(1.35, 1.35);

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      depthTest: true,
      uniforms: {
        uTexture:              { value: moonTex },
        uSunDir:               { value: new THREE.Vector3(...this.CONFIG.sunDir).normalize() },
        uPlanetshineDir:       { value: new THREE.Vector3(...this.CONFIG.planetshineDir).normalize() },
        uTintSunlit:           { value: new THREE.Color(this.CONFIG.tintSunlit) },
        uTintPlanetshine:      { value: new THREE.Color(this.CONFIG.tintPlanetshine) },
        uTintVoidAmbient:      { value: new THREE.Color(this.CONFIG.tintVoidAmbient) },
        uSunIntensity:         { value: this.CONFIG.sunIntensity },
        uTerminatorSoftness:   { value: this.CONFIG.terminatorSoftness },
        uPlanetshineIntensity: { value: this.CONFIG.planetshineIntensity },
        uPlanetshineSoftness:  { value: this.CONFIG.planetshineSoftness },
        uLimbDarkening:        { value: this.CONFIG.limbDarkening },
        uBlurRadius:           { value: this.CONFIG.blurRadius },
        uOpacity:              { value: this.CONFIG.opacity }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;

        uniform sampler2D uTexture;
        uniform vec3 uSunDir;
        uniform vec3 uPlanetshineDir;
        uniform vec3 uTintSunlit;
        uniform vec3 uTintPlanetshine;
        uniform vec3 uTintVoidAmbient;

        uniform float uSunIntensity;
        uniform float uTerminatorSoftness;
        uniform float uPlanetshineIntensity;
        uniform float uPlanetshineSoftness;
        uniform float uLimbDarkening;
        uniform float uBlurRadius;
        uniform float uOpacity;

        varying vec2 vUv;

        vec3 sampleFilteredRGB(sampler2D tex, vec2 uv, float radius) {
          vec2 o = vec2(radius);
          vec3 col = texture2D(tex, uv).rgb * 0.40;
          col += texture2D(tex, uv + vec2(-o.x, -o.y)).rgb * 0.15;
          col += texture2D(tex, uv + vec2( o.x, -o.y)).rgb * 0.15;
          col += texture2D(tex, uv + vec2(-o.x,  o.y)).rgb * 0.15;
          col += texture2D(tex, uv + vec2( o.x,  o.y)).rgb * 0.15;
          return col;
        }

        void main() {
          vec2 centeredUv = (vUv - 0.5) * 1.35 + 0.5;

          if (centeredUv.x < 0.0 || centeredUv.x > 1.0 || centeredUv.y < 0.0 || centeredUv.y > 1.0) {
            gl_FragColor = vec4(0.0);
            return;
          }

          vec2 p = (centeredUv - vec2(0.5)) * 2.0;
          float rSq = dot(p, p);

          if (rSq > 1.0) {
            gl_FragColor = vec4(0.0);
            return;
          }

          float softEdgeFade = smoothstep(1.0, 0.96, rSq);

          vec4 baseTex = texture2D(uTexture, centeredUv);
          if (baseTex.a <= 0.005) {
            gl_FragColor = vec4(0.0);
            return;
          }

          float z = sqrt(max(0.0, 1.0 - min(1.0, rSq)));
          vec3 N = normalize(vec3(p.x, p.y, z));

          vec3 texRGB = sampleFilteredRGB(uTexture, centeredUv, uBlurRadius);
          float craterAlbedo = dot(texRGB, vec3(0.299, 0.587, 0.114));
          vec3 softenedAlbedo = mix(vec3(craterAlbedo), texRGB, 0.60);

          float NdotL = dot(N, uSunDir);
          float sunCrescent = smoothstep(-uTerminatorSoftness, uTerminatorSoftness, NdotL);
          vec3 sunlitPart = uTintSunlit * texRGB * (uSunIntensity * sunCrescent);

          float NdotP = dot(N, uPlanetshineDir);
          float planetshineWash = smoothstep(-uPlanetshineSoftness, uPlanetshineSoftness, NdotP);
          
          float darkLimbRollOff = smoothstep(0.0, 0.22, z);
          vec3 planetshinePart = uTintPlanetshine * softenedAlbedo * (uPlanetshineIntensity * planetshineWash * (1.0 - sunCrescent) * darkLimbRollOff);

          vec3 deepShadow = uTintVoidAmbient * craterAlbedo * darkLimbRollOff;
          float limbFactor = pow(max(0.001, z), uLimbDarkening);

          vec3 surfaceColor = (sunlitPart + planetshinePart + deepShadow) * limbFactor;

          gl_FragColor = vec4(surfaceColor, baseTex.a * softEdgeFade * uOpacity);
        }
      `
    });

    this.bigMoonMesh = new THREE.Mesh(geometry, material);
    this.bigMoonMesh.renderOrder = -12;
    this.camera.add(this.bigMoonMesh);

    this.resetCoordinates();

    const btnReset = document.getElementById('btn-graph-reset');
    if (btnReset) {
      btnReset.addEventListener('click', () => this.resetCoordinates());
    }
  },

  resetCoordinates() {
    this.transitElapsed = 0.0;
    this.applyInterpolatedState(0.0);
  },

  getProgress() {
    if (this.transitElapsed <= this.delayHold) return 0.0;
    const activeTransitTime = this.transitElapsed - this.delayHold;
    return THREE.MathUtils.clamp(activeTransitTime / this.transitDuration, 0.0, 1.0);
  },

  applyInterpolatedState(progress) {
    if (!this.bigMoonMesh || !this.camera) return;
    const { visibleWidth, visibleHeight } = this.getBounds();

    const linearProgress = THREE.MathUtils.clamp(progress, 0.0, 1.0);

    const curScreenX = THREE.MathUtils.lerp(this.originScreenX, this.targetScreenX, linearProgress);
    const curScreenY = THREE.MathUtils.lerp(this.originScreenY, this.targetScreenY, linearProgress);

    this.bigMoonMesh.position.x = visibleWidth * curScreenX;
    this.bigMoonMesh.position.y = visibleHeight * curScreenY;
    this.bigMoonMesh.position.z = -this.depthDistance;

    const scaleFactor = THREE.MathUtils.lerp(1.0, this.terminalScaleMultiplier, linearProgress);
    const currentMoonSize = (visibleHeight * this.initialScaleRatio) * scaleFactor;
    this.bigMoonMesh.scale.set(currentMoonSize, currentMoonSize, 1.0);
  },

  update(delta) {
    if (!this.bigMoonMesh) return;

    const safeDelta = Math.min(delta, 0.05);
    this.transitElapsed += safeDelta;

    if (this.transitElapsed <= this.delayHold) {
      this.applyInterpolatedState(0.0);
      return;
    }

    const activeTransitTime = this.transitElapsed - this.delayHold;
    if (activeTransitTime <= this.transitDuration) {
      const progress = activeTransitTime / this.transitDuration;
      this.applyInterpolatedState(progress);
    } else {
      this.applyInterpolatedState(1.0);
    }
  },

  onResize() {
    if (this.transitElapsed <= this.delayHold) {
      this.applyInterpolatedState(0.0);
    } else {
      const activeTransitTime = this.transitElapsed - this.delayHold;
      const progress = Math.min(1.0, activeTransitTime / this.transitDuration);
      this.applyInterpolatedState(progress);
    }
  }
};