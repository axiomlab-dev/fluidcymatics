/* =========================================================================
   SYS // 5-TIER MASTER SUN ENGINE (BONESTELL PRODUCTION LOCK + FULL VIEWPORT RAYS)
   File: js/graph.sun.js
   Independent Fusion Core Disc + Separated Boiling Magma Undulation Ring
   Decoupled Layer Stacking & Complete Interactive Calibration Suite
   Restored 100% Production Lock On God Ray Reach (2.6) & Opacity (0.17)
   ========================================================================= */

import * as THREE from 'three';

export const SOLAR_CORE = {
  sunMesh: null,
  rayMesh: null,
  shaftMesh: null,
  sunMaterial: null,
  rayMaterial: null,
  shaftMaterial: null,
  camera: null,
  clock: new THREE.Clock(),

  CONFIG: {
    // --- POSITION & VIEWPORT SCALE ---
    depthDistance: 76.0,          // How far back in 3D space the sun sits.
    shaftDepth: 22.0,             // How close the front light beams sit to the camera.
    baseScaleRatio: 0.26,         // Sun size on screen.
    rayScaleMultiplier: 2.38,     // Ray disc size relative to the sun.
    masterOpacity: 1.0,           // Master transparency for the entire sun.

    screenXRatio: -0.36,          // Horizontal position on screen.
    screenYRatio: 0.20,           // Vertical position on screen.

    // --- LAYER 3: OUTER ATMOSPHERE SOLID DISC ---
    radius3: 0.66,
    blur3: 0.48,
    opacity3: 0.6,
    atmosphereIntensity: 1.76,
    colorAtmosphere: '#0c6d96',

    // --- LAYER 2: IMMEDIATE CORONA DISC ---
    radius2: 0.41,
    blur2: 0.42,
    opacity2: 0.40,
    coronaIntensity: 1.4,
    colorWarmCorona: '#72d2e8',
    pulseSpeed2: 0.82,
    pulseDepth2: 0.048,

    // --- LAYER 1: BOILING MAGMA UNDULATION RING ---
    radiusMagma: 0.16,
    blurMagma: 0.4,
    magmaRoundness: 0.056,
    magmaContrast: 6.0,
    granulationContrast: 1.08,
    scallopScale: 4.0,
    magmaSpeed: 0.01,
    colorCrimson:  '#b9f2f2',
    colorMidAmber: '#cdfafd',
    colorCoreGold: '#e1fbfd',

    // --- LAYER 0: INDEPENDENT FUSION CORE DISC ---
    radiusCore: 0.178,
    blurCore: 0.56,
    coreBrightness: 1.1,

    // --- LAYER 4: NEEDLE DIFFRACTION RAYS ---
    rayCount: 46.0,
    rayInnerStart: 0.058,
    rayMinLen: 0.28,
    rayMaxLen: 0.48,
    rayPulseSpeed: 0.48,
    rayPulseAmplitude: 0.22,
    rayMinWidth: 0.028,
    rayMaxWidth: 0.034,
    rayThreshold: 0.16,
    rayIntensity: 0.74,
    rayAlpha: 0.54,
    colorRay: '#d2f1fc',

    // --- LAYER 5: VISIBLE GOD RAY SHAFTS (CANONICAL RESTORATION: 2.6 REACH) ---
    shaftColor: '#96E2FF',
    shaftOpacity: 0.17,           // Exact canonical resting opacity
    shaftDensity: 12.0,
    shaftWidth: 0.86,
    shaftReach: 2.6,              // Restored canonical 2.6 multiplier ceiling
    shaftSpeed: 0.08,
    shaftPanAmp: 0.18,
    shaftPanSpeed: 0.18
  },

  getBounds(depth) {
    const d = depth || this.CONFIG.depthDistance;
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const visibleHeight = 2.0 * Math.tan(vFov / 2.0) * d;
    const visibleWidth = visibleHeight * this.camera.aspect;
    return { visibleWidth, visibleHeight };
  },

  init(camera) {
    this.camera = camera;

    const size = 512;
    const texCanvas = document.createElement('canvas');
    texCanvas.width = size;
    texCanvas.height = size;
    const tCtx = texCanvas.getContext('2d');
    const imgData = tCtx.createImageData(size, size);
    const data = imgData.data;

    const invScale = 1.0 / 8.0;
    for (let y = 0; y < size; y++) {
      const ny = y * invScale;
      const rowOffset = y * size;
      for (let x = 0; x < size; x++) {
        const index = (rowOffset + x) << 2;
        const nx = x * invScale;
        const n1 = Math.sin(nx * 3.5 + Math.cos(ny * 2.5));
        const n2 = Math.cos(ny * 4.0 - Math.sin(nx * 3.0));
        const val = ((n1 * n2) * 127.5 + 127.5) | 0;
        data[index]     = val;
        data[index + 1] = val;
        data[index + 2] = val;
        data[index + 3] = 255;
      }
    }
    tCtx.putImageData(imgData, 0, 0);

    const magmaTex = new THREE.CanvasTexture(texCanvas);
    magmaTex.needsUpdate = true;
    magmaTex.wrapS = THREE.RepeatWrapping;
    magmaTex.wrapT = THREE.RepeatWrapping;
    magmaTex.minFilter = THREE.LinearFilter;
    magmaTex.magFilter = THREE.LinearFilter;

    const circleGeometry = new THREE.CircleGeometry(1, 64);
    const planeGeometry = new THREE.PlaneGeometry(1, 1);

    // --- Pass 1: Sun Material (Atmosphere, Boiling Magma, and White Core) ---
    this.sunMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uTime:                { value: 0.0 },
        uTexture:             { value: magmaTex },
        uMasterOpacity:       { value: this.CONFIG.masterOpacity },

        // Outer Atmosphere Halos
        uRadius3:             { value: this.CONFIG.radius3 },
        uBlur3:               { value: this.CONFIG.blur3 },
        uOpacity3:            { value: this.CONFIG.opacity3 },
        uAtmosphereIntensity: { value: this.CONFIG.atmosphereIntensity },
        uAtmosphereColor:     { value: new THREE.Color(this.CONFIG.colorAtmosphere) },

        uRadius2:             { value: this.CONFIG.radius2 },
        uBlur2:               { value: this.CONFIG.blur2 },
        uOpacity2:            { value: this.CONFIG.opacity2 },
        uCoronaIntensity:     { value: this.CONFIG.coronaIntensity },
        uWarmCorona:          { value: new THREE.Color(this.CONFIG.colorWarmCorona) },
        uPulseSpeed2:         { value: this.CONFIG.pulseSpeed2 },
        uPulseDepth2:         { value: this.CONFIG.pulseDepth2 },

        // Boiling Magma Ring
        uRadiusMagma:         { value: this.CONFIG.radiusMagma },
        uBlurMagma:           { value: this.CONFIG.blurMagma },
        uMagmaRoundness:      { value: this.CONFIG.magmaRoundness },
        uMagmaContrast:       { value: this.CONFIG.magmaContrast },
        uGranulationContrast: { value: this.CONFIG.granulationContrast },
        uCrimson:             { value: new THREE.Color(this.CONFIG.colorCrimson) },
        uMidAmber:            { value: new THREE.Color(this.CONFIG.colorMidAmber) },
        uCoreGold:            { value: new THREE.Color(this.CONFIG.colorCoreGold) },

        uMagmaSpeed:          { value: this.CONFIG.magmaSpeed },
        uScallopScale:        { value: this.CONFIG.scallopScale },

        // Center Fusion Core Disc
        uRadiusCore:          { value: this.CONFIG.radiusCore },
        uBlurCore:            { value: this.CONFIG.blurCore },
        uCoreBrightness:      { value: this.CONFIG.coreBrightness }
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

        uniform float uTime;
        uniform sampler2D uTexture;
        uniform float uMasterOpacity;

        uniform float uRadius3;
        uniform float uBlur3;
        uniform float uOpacity3;
        uniform float uAtmosphereIntensity;
        uniform vec3 uAtmosphereColor;

        uniform float uRadius2;
        uniform float uBlur2;
        uniform float uOpacity2;
        uniform float uCoronaIntensity;
        uniform vec3 uWarmCorona;
        uniform float uPulseSpeed2;
        uniform float uPulseDepth2;

        uniform float uRadiusMagma;
        uniform float uBlurMagma;
        uniform float uMagmaRoundness;
        uniform float uMagmaContrast;
        uniform float uGranulationContrast;
        uniform vec3 uCrimson;
        uniform vec3 uMidAmber;
        uniform vec3 uCoreGold;

        uniform float uMagmaSpeed;
        uniform float uScallopScale;

        uniform float uRadiusCore;
        uniform float uBlurCore;
        uniform float uCoreBrightness;

        varying vec2 vUv;

        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          if (r > 1.0) {
            gl_FragColor = vec4(0.0);
            return;
          }

          float disk3Mask = 0.0;
          if (uRadius3 > 0.005) {
            float innerEdge3 = max(0.0, uRadius3 * (1.0 - clamp(uBlur3, 0.0, 0.999)));
            disk3Mask = smoothstep(uRadius3, innerEdge3, r);
          }
          vec3 col3 = uAtmosphereColor * uAtmosphereIntensity;
          float a3 = disk3Mask * uOpacity3;

          float dynamicRadius2 = max(0.001, uRadius2 + sin(uTime * uPulseSpeed2) * uPulseDepth2);
          float disk2Mask = 0.0;
          if (dynamicRadius2 > 0.005) {
            float innerEdge2 = max(0.0, dynamicRadius2 * (1.0 - clamp(uBlur2, 0.0, 0.999)));
            disk2Mask = smoothstep(dynamicRadius2, innerEdge2, r);
          }
          vec3 col2 = uWarmCorona * uCoronaIntensity;
          float a2 = disk2Mask * uOpacity2;

          float mTime = uTime * uMagmaSpeed;
          vec2 vortex = vec2(-p.y, p.x) * 0.06 * (1.0 - r);
          vec2 driftOffset1 = vec2(0.65, 0.40) * mTime + vortex;
          vec2 driftOffset2 = vec2(-0.55, 0.50) * mTime - vortex * 1.5;

          vec4 tex1 = texture2D(uTexture, vUv * 2.5 + driftOffset1);
          vec4 tex2 = texture2D(uTexture, vUv * uScallopScale + driftOffset2);

          float rawGranulation = (tex1.r * 0.55 + tex2.r * 0.45);
          float granulation = pow(clamp(rawGranulation, 0.0, 1.0), uMagmaContrast) * uGranulationContrast;

          float edgeNoise = (tex1.r * 0.5 + tex2.r * 0.5);
          float undulatingMagmaRadius = uRadiusMagma + (edgeNoise - 0.5) * uMagmaRoundness;

          float magmaFeather = max(0.005, undulatingMagmaRadius * uBlurMagma);
          float magmaOuterMask = smoothstep(undulatingMagmaRadius + magmaFeather * 0.5, max(0.0, undulatingMagmaRadius - magmaFeather * 0.5), r);

          vec3 magmaChroma = mix(uCrimson, uMidAmber, smoothstep(0.12, 0.65, granulation));
          magmaChroma = mix(magmaChroma, uCoreGold, smoothstep(0.60, 0.95, granulation));

          float coreFeather = max(0.005, uRadiusCore * uBlurCore);
          float coreDiscMask = smoothstep(uRadiusCore + coreFeather * 0.5, max(0.0, uRadiusCore - coreFeather * 0.5), r);
          vec3 fusionWhite = vec3(1.0) * uCoreBrightness;

          vec3 innerCompositeColor = mix(magmaChroma, fusionWhite, coreDiscMask);
          float innerCompositeAlpha = max(magmaOuterMask, coreDiscMask);

          vec3 accRgb = col3 * a3;
          float accAlpha = a3;

          accRgb = col2 * a2 + accRgb * (1.0 - a2);
          accAlpha = a2 + accAlpha * (1.0 - a2);

          accRgb = innerCompositeColor * innerCompositeAlpha + accRgb * (1.0 - innerCompositeAlpha);
          accAlpha = innerCompositeAlpha + accAlpha * (1.0 - innerCompositeAlpha);

          accAlpha *= uMasterOpacity;

          gl_FragColor = vec4(accRgb / max(0.0001, accAlpha), accAlpha);
        }
      `
    });

    // --- Pass 2: Needle Diffraction Rays Material ---
    this.rayMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime:              { value: 0.0 },
        uRayCount:          { value: this.CONFIG.rayCount },
        uRayInnerStart:     { value: this.CONFIG.rayInnerStart },
        uRayMinLen:         { value: this.CONFIG.rayMinLen },
        uRayMaxLen:         { value: this.CONFIG.rayMaxLen },
        uRayPulseSpeed:     { value: this.CONFIG.rayPulseSpeed },
        uRayPulseAmplitude: { value: this.CONFIG.rayPulseAmplitude },
        uRayMinWidth:       { value: this.CONFIG.rayMinWidth },
        uRayMaxWidth:       { value: this.CONFIG.rayMaxWidth },
        uRayThreshold:      { value: this.CONFIG.rayThreshold },
        uRayIntensity:      { value: this.CONFIG.rayIntensity },
        uRayAlpha:          { value: this.CONFIG.rayAlpha },
        uRayColor:          { value: new THREE.Color(this.CONFIG.colorRay) }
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

        uniform float uTime;
        uniform float uRayCount;
        uniform float uRayInnerStart;
        uniform float uRayMinLen;
        uniform float uRayMaxLen;
        uniform float uRayPulseSpeed;
        uniform float uRayPulseAmplitude;
        uniform float uRayMinWidth;
        uniform float uRayMaxWidth;
        uniform float uRayThreshold;
        uniform float uRayIntensity;
        uniform float uRayAlpha;
        uniform vec3 uRayColor;

        varying vec2 vUv;

        float hash(float n) {
          return fract(sin(n) * 437.5453);
        }

        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          if (r > 1.0) {
            gl_FragColor = vec4(0.0);
            return;
          }

          float angle = atan(p.y, p.x);
          float cellWidth = 6.2831853 / max(1.0, uRayCount);
          float rawIndex = (angle + 3.14159265) / cellWidth;
          float rayCell = floor(rawIndex);
          float cellFract = fract(rawIndex) - 0.5;

          float rnd1 = hash(rayCell * 12.9898 + 4.12);
          float rnd2 = hash(rayCell * 78.2330 + 19.38);

          float rayActive = step(uRayThreshold, rnd1);
          float angularPhase = (rayCell / max(1.0, uRayCount)) * 6.2831853;
          float pulse = sin(uTime * uRayPulseSpeed + angularPhase) * uRayPulseAmplitude;
          float dynamicMaxLen = clamp(mix(uRayMinLen, uRayMaxLen, rnd2) + pulse, 0.05, 1.5);

          float constantWidth = mix(uRayMinWidth, uRayMaxWidth, rnd1);
          float rayShape = 1.0 - smoothstep(0.0, constantWidth, abs(cellFract * cellWidth));

          float baseFadeIn = smoothstep(uRayInnerStart, uRayInnerStart + 0.08, r);
          float rayTipFade = smoothstep(dynamicMaxLen, dynamicMaxLen * 0.45, r);
          float rayFade = rayActive * rayTipFade * baseFadeIn;

          gl_FragColor = vec4(uRayColor * rayShape * rayFade * uRayIntensity * 1.25, rayShape * rayFade * uRayAlpha);
        }
      `
    });

    // --- Pass 3: Front-Stage Volumetric Light Shafts Material ---
    this.shaftMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime:          { value: 0.0 },
        uSunScreenPos:  { value: new THREE.Vector2(0.5 + this.CONFIG.screenXRatio, 0.5 + this.CONFIG.screenYRatio) },
        uAspect:        { value: 1.0 },
        uShaftColor:    { value: new THREE.Color(this.CONFIG.shaftColor) },
        uShaftOpacity:  { value: this.CONFIG.shaftOpacity },
        uShaftDensity:  { value: this.CONFIG.shaftDensity },
        uShaftWidth:    { value: this.CONFIG.shaftWidth },
        uShaftReach:    { value: this.CONFIG.shaftReach },
        uShaftSpeed:    { value: this.CONFIG.shaftSpeed },
        uShaftPanAmp:   { value: this.CONFIG.shaftPanAmp },
        uShaftPanSpeed: { value: this.CONFIG.shaftPanSpeed }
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

        uniform float uTime;
        uniform vec2 uSunScreenPos;
        uniform float uAspect;
        uniform vec3 uShaftColor;
        uniform float uShaftOpacity;
        uniform float uShaftDensity;
        uniform float uShaftWidth;
        uniform float uShaftReach;
        uniform float uShaftSpeed;
        uniform float uShaftPanAmp;
        uniform float uShaftPanSpeed;

        varying vec2 vUv;

        void main() {
          vec2 delta = vUv - uSunScreenPos;
          delta.x *= uAspect;

          float dist = length(delta);
          float angle = atan(delta.y, delta.x);

          float sweep = sin(uTime * uShaftPanSpeed) * uShaftPanAmp;
          float dynamicAngle = angle + sweep;

          float t = uTime * uShaftSpeed;
          float wave1 = sin(dynamicAngle * uShaftDensity + t);
          float wave2 = cos(dynamicAngle * (uShaftDensity * 0.5) - t * 0.7);
          float wave3 = sin(dynamicAngle * (uShaftDensity * 1.5) + t * 0.4);

          float broadProfile = (wave1 * 0.55 + wave2 * 0.30 + wave3 * 0.15) * 0.5 + 0.5;
          float shafts = pow(broadProfile, max(0.1, uShaftWidth));

          float reach = smoothstep(0.02, 0.15, dist) * (1.0 / (dist * 0.75 + 0.25));
          reach = clamp(reach, 0.0, uShaftReach);

          float alpha = shafts * reach * uShaftOpacity;
          gl_FragColor = vec4(uShaftColor * alpha, alpha);
        }
      `
    });

    this.sunMesh = new THREE.Mesh(circleGeometry, this.sunMaterial);
    this.rayMesh = new THREE.Mesh(circleGeometry, this.rayMaterial);
    this.shaftMesh = new THREE.Mesh(planeGeometry, this.shaftMaterial);

    this.sunMesh.name = 'SolarCore_SunMesh';
    this.rayMesh.name = 'SolarCore_RayMesh';
    this.shaftMesh.name = 'SolarCore_ShaftMesh';

    this.sunMesh.renderOrder = -10;
    this.rayMesh.renderOrder = -9;
    this.shaftMesh.renderOrder = 45;

    this.syncProjection();

    this.camera.add(this.sunMesh);
    this.camera.add(this.rayMesh);
    this.camera.add(this.shaftMesh);

    this.setupCalibrationUI();
  },

  syncProjection() {
    if (!this.sunMesh || !this.camera) return;
    const { visibleWidth, visibleHeight } = this.getBounds(this.CONFIG.depthDistance);
    const baseSize = visibleHeight * this.CONFIG.baseScaleRatio;

    const posX = visibleWidth * this.CONFIG.screenXRatio;
    const posY = visibleHeight * this.CONFIG.screenYRatio;

    this.sunMesh.scale.set(baseSize, baseSize, 1);
    this.sunMesh.position.set(posX, posY, -this.CONFIG.depthDistance);

    const raySize = baseSize * this.CONFIG.rayScaleMultiplier;
    this.rayMesh.scale.set(raySize, raySize, 1);
    this.rayMesh.position.set(posX, posY, -this.CONFIG.depthDistance + 0.01);

    if (this.shaftMesh) {
      const shaftBounds = this.getBounds(this.CONFIG.shaftDepth);
      this.shaftMesh.scale.set(shaftBounds.visibleWidth, shaftBounds.visibleHeight, 1);
      this.shaftMesh.position.set(0, 0, -this.CONFIG.shaftDepth);

      if (this.shaftMaterial) {
        this.shaftMaterial.uniforms.uAspect.value = this.camera.aspect;
        this.shaftMaterial.uniforms.uSunScreenPos.value.set(
          0.5 + this.CONFIG.screenXRatio,
          0.5 + this.CONFIG.screenYRatio
        );
      }
    }
  },

  update(delta) {
    const d = (typeof delta === 'number' && delta > 0.0) ? delta : this.clock.getDelta();
    
    if (this.sunMaterial && this.sunMaterial.uniforms && this.sunMaterial.uniforms.uTime) {
      this.sunMaterial.uniforms.uTime.value += d;
    }
    if (this.rayMaterial && this.rayMaterial.uniforms && this.rayMaterial.uniforms.uTime) {
      this.rayMaterial.uniforms.uTime.value += d;
    }
    if (this.shaftMaterial && this.shaftMaterial.uniforms && this.shaftMaterial.uniforms.uTime) {
      this.shaftMaterial.uniforms.uTime.value += d;
    }
  },

  onResize() {
    this.syncProjection();
  },

  renderControls() {
    return `
      <section class="inspector-node-controls" id="solar-core-tuner-panel">
        <div class="inspector-node-controls__header">
          <span class="inspector-node-controls__title">Fusion Core Disc (Layer 0)</span>
          <button class="btn-system" style="padding: 2px 6px; font-size: 9px;" onclick="window.SUN_CALIBRATOR.copyConfig()">Copy Config</button>
        </div>
        <div class="inspector-node-controls__grid">
          <div class="inspector-control-row">
            <label for="sun-radius-core">Core Radius (<span id="lbl-radius-core">${this.CONFIG.radiusCore}</span>)</label>
            <input type="range" id="sun-radius-core" class="insp-ctrl" min="0.05" max="0.50" step="0.002" value="${this.CONFIG.radiusCore}"
              oninput="window.SUN_CALIBRATOR.setParam('radiusCore', this.value); document.getElementById('lbl-radius-core').textContent = this.value;">
          </div>
          <div class="inspector-control-row">
            <label for="sun-blur-core">Core Edge Blur (<span id="lbl-blur-core">${this.CONFIG.blurCore}</span>)</label>
            <input type="range" id="sun-blur-core" class="insp-ctrl" min="0.05" max="1.50" step="0.02" value="${this.CONFIG.blurCore}"
              oninput="window.SUN_CALIBRATOR.setParam('blurCore', this.value); document.getElementById('lbl-blur-core').textContent = this.value;">
          </div>
          <div class="inspector-control-row" style="grid-column: span 2;">
            <label for="sun-brightness">Core Brightness / Luminance (<span id="lbl-sun-bright">${this.CONFIG.coreBrightness}</span>)</label>
            <input type="range" id="sun-brightness" class="insp-ctrl" min="0.80" max="6.0" step="0.1" value="${this.CONFIG.coreBrightness}"
              oninput="window.SUN_CALIBRATOR.setParam('coreBrightness', this.value); document.getElementById('lbl-sun-bright').textContent = this.value;">
          </div>
        </div>
      </section>

      <section class="inspector-node-controls" id="solar-magma-tuner-panel" style="margin-top: 14px;">
        <div class="inspector-node-controls__header">
          <span class="inspector-node-controls__title">Boiling Magma Ring (Layer 1)</span>
        </div>
        <div class="inspector-node-controls__grid">
          <div class="inspector-control-row">
            <label for="sun-magma-speed">Wiggle Speed (<span id="lbl-sun-mspeed">${this.CONFIG.magmaSpeed}</span>)</label>
            <input type="range" id="sun-magma-speed" class="insp-ctrl" min="0.00" max="1.0" step="0.002" value="${this.CONFIG.magmaSpeed}"
              oninput="window.SUN_CALIBRATOR.setParam('magmaSpeed', this.value); document.getElementById('lbl-sun-mspeed').textContent = this.value;">
          </div>
          <div class="inspector-control-row">
            <label for="sun-radius-magma">Magma Outer Radius (<span id="lbl-radius-magma">${this.CONFIG.radiusMagma}</span>)</label>
            <input type="range" id="sun-radius-magma" class="insp-ctrl" min="0.15" max="0.75" step="0.01" value="${this.CONFIG.radiusMagma}"
              oninput="window.SUN_CALIBRATOR.setParam('radiusMagma', this.value); document.getElementById('lbl-radius-magma').textContent = this.value;">
          </div>
          <div class="inspector-control-row">
            <label for="sun-blur-magma">Magma Edge Blur (<span id="lbl-blur-magma">${this.CONFIG.blurMagma}</span>)</label>
            <input type="range" id="sun-blur-magma" class="insp-ctrl" min="0.05" max="1.50" step="0.02" value="${this.CONFIG.blurMagma}"
              oninput="window.SUN_CALIBRATOR.setParam('blurMagma', this.value); document.getElementById('lbl-blur-magma').textContent = this.value;">
          </div>
          <div class="inspector-control-row">
            <label for="sun-roundness">Boiling Undulation (<span id="lbl-sun-roundness">${this.CONFIG.magmaRoundness}</span>)</label>
            <input type="range" id="sun-roundness" class="insp-ctrl" min="0.0" max="0.12" step="0.002" value="${this.CONFIG.magmaRoundness}"
              oninput="window.SUN_CALIBRATOR.setParam('magmaRoundness', this.value); document.getElementById('lbl-sun-roundness').textContent = this.value;">
          </div>
          <div class="inspector-control-row">
            <label for="sun-scallop">Granule Frequency (<span id="lbl-sun-scallop">${this.CONFIG.scallopScale}</span>)</label>
            <input type="range" id="sun-scallop" class="insp-ctrl" min="2.0" max="32.0" step="1.0" value="${this.CONFIG.scallopScale}"
              oninput="window.SUN_CALIBRATOR.setParam('scallopScale', this.value); document.getElementById('lbl-sun-scallop').textContent = this.value;">
          </div>
          <div class="inspector-control-row">
            <label for="sun-contrast">Granulation Depth (<span id="lbl-sun-contrast">${this.CONFIG.granulationContrast}</span>)</label>
            <input type="range" id="sun-contrast" class="insp-ctrl" min="0.1" max="2.5" step="0.05" value="${this.CONFIG.granulationContrast}"
              oninput="window.SUN_CALIBRATOR.setParam('granulationContrast', this.value); document.getElementById('lbl-sun-contrast').textContent = this.value;">
          </div>
        </div>
      </section>

      <section class="inspector-node-controls" id="solar-corona-tuner-panel" style="margin-top: 14px;">
        <div class="inspector-node-controls__header">
          <span class="inspector-node-controls__title">Immediate Corona Disc (Layer 2)</span>
        </div>
        <div class="inspector-node-controls__grid">
          <div class="inspector-control-row">
            <label for="sun-pulse-speed-2">Corona Pulse Speed (<span id="lbl-sun-pspeed-2">${this.CONFIG.pulseSpeed2}</span>)</label>
            <input type="range" id="sun-pulse-speed-2" class="insp-ctrl" min="0.05" max="4.0" step="0.05" value="${this.CONFIG.pulseSpeed2}"
              oninput="window.SUN_CALIBRATOR.setParam('pulseSpeed2', this.value); document.getElementById('lbl-sun-pspeed-2').textContent = this.value;">
          </div>
          <div class="inspector-control-row">
            <label for="sun-pulse-depth-2">Corona Pulse Depth (<span id="lbl-sun-pdepth-2">${this.CONFIG.pulseDepth2}</span>)</label>
            <input type="range" id="sun-pulse-depth-2" class="insp-ctrl" min="0.0" max="0.30" step="0.005" value="${this.CONFIG.pulseDepth2}"
              oninput="window.SUN_CALIBRATOR.setParam('pulseDepth2', this.value); document.getElementById('lbl-sun-pdepth-2').textContent = this.value;">
          </div>
        </div>
      </section>

      <section class="inspector-node-controls" id="solar-rays-tuner-panel" style="margin-top: 14px;">
        <div class="inspector-node-controls__header">
          <span class="inspector-node-controls__title">Needle Diffraction Rays</span>
        </div>
        <div class="inspector-node-controls__grid">
          <div class="inspector-control-row">
            <label for="ray-count">Ray Count (<span id="lbl-ray-count">${this.CONFIG.rayCount}</span>)</label>
            <input type="range" id="ray-count" class="insp-ctrl" min="12" max="72" step="2" value="${this.CONFIG.rayCount}"
              oninput="window.SUN_CALIBRATOR.setParam('rayCount', this.value); document.getElementById('lbl-ray-count').textContent = this.value;">
          </div>
          <div class="inspector-control-row">
            <label for="ray-intensity">Intensity (<span id="lbl-ray-intensity">${this.CONFIG.rayIntensity}</span>)</label>
            <input type="range" id="ray-intensity" class="insp-ctrl" min="0.1" max="2.5" step="0.05" value="${this.CONFIG.rayIntensity}"
              oninput="window.SUN_CALIBRATOR.setParam('rayIntensity', this.value); document.getElementById('lbl-ray-intensity').textContent = this.value;">
          </div>
          <div class="inspector-control-row">
            <label for="ray-maxlen">Max Length (<span id="lbl-ray-maxlen">${this.CONFIG.rayMaxLen}</span>)</label>
            <input type="range" id="ray-maxlen" class="insp-ctrl" min="0.2" max="1.2" step="0.02" value="${this.CONFIG.rayMaxLen}"
              oninput="window.SUN_CALIBRATOR.setParam('rayMaxLen', this.value); document.getElementById('lbl-ray-maxlen').textContent = this.value;">
          </div>
          <div class="inspector-control-row">
            <label for="ray-p-amp">Breathing Amplitude (<span id="lbl-ray-pamp">${this.CONFIG.rayPulseAmplitude}</span>)</label>
            <input type="range" id="ray-p-amp" class="insp-ctrl" min="0.0" max="0.50" step="0.02" value="${this.CONFIG.rayPulseAmplitude}"
              oninput="window.SUN_CALIBRATOR.setParam('rayPulseAmplitude', this.value); document.getElementById('lbl-ray-pamp').textContent = this.value;">
          </div>
        </div>
      </section>

      <section class="inspector-node-controls" id="god-rays-tuner-panel" style="margin-top: 14px;">
        <div class="inspector-node-controls__header">
          <span class="inspector-node-controls__title">Volumetric Light Shafts</span>
        </div>
        <div class="inspector-node-controls__grid">
          <div class="inspector-control-row">
            <label for="shaft-opacity-input">Opacity (<span id="lbl-shaft-opacity">${this.CONFIG.shaftOpacity}</span>)</label>
            <input type="range" id="shaft-opacity-input" class="insp-ctrl" min="0.0" max="0.80" step="0.01" value="${this.CONFIG.shaftOpacity}"
              oninput="window.SUN_CALIBRATOR.setParam('shaftOpacity', this.value); document.getElementById('lbl-shaft-opacity').textContent = this.value;">
          </div>
          <div class="inspector-control-row">
            <label for="shaft-density-input">Shaft Count / Density (<span id="lbl-shaft-density">${this.CONFIG.shaftDensity}</span>)</label>
            <input type="range" id="shaft-density-input" class="insp-ctrl" min="1.0" max="12.0" step="0.5" value="${this.CONFIG.shaftDensity}"
              oninput="window.SUN_CALIBRATOR.setParam('shaftDensity', this.value); document.getElementById('lbl-shaft-density').textContent = this.value;">
          </div>
          <div class="inspector-control-row">
            <label for="shaft-width-input">Sheet Fullness (<span id="lbl-shaft-width">${this.CONFIG.shaftWidth}</span>)</label>
            <input type="range" id="shaft-width-input" class="insp-ctrl" min="0.15" max="3.0" step="0.05" value="${this.CONFIG.shaftWidth}"
              oninput="window.SUN_CALIBRATOR.setParam('shaftWidth', this.value); document.getElementById('lbl-shaft-width').textContent = this.value;">
          </div>
          <div class="inspector-control-row">
            <label for="shaft-reach-input">Reach / Penetration (<span id="lbl-shaft-reach">${this.CONFIG.shaftReach}</span>)</label>
            <input type="range" id="shaft-reach-input" class="insp-ctrl" min="1.0" max="6.0" step="0.1" value="${this.CONFIG.shaftReach}"
              oninput="window.SUN_CALIBRATOR.setParam('shaftReach', this.value); document.getElementById('lbl-shaft-reach').textContent = this.value;">
          </div>
          <div class="inspector-control-row">
            <label for="shaft-pan-amp-input">Spotlight Sweep Amp (<span id="lbl-shaft-pan-amp">${this.CONFIG.shaftPanAmp}</span>)</label>
            <input type="range" id="shaft-pan-amp-input" class="insp-ctrl" min="0.0" max="0.50" step="0.01" value="${this.CONFIG.shaftPanAmp}"
              oninput="window.SUN_CALIBRATOR.setParam('shaftPanAmp', this.value); document.getElementById('lbl-shaft-pan-amp').textContent = this.value;">
          </div>
          <div class="inspector-control-row">
            <label for="shaft-pan-speed-input">Spotlight Sweep Speed (<span id="lbl-shaft-pan-speed">${this.CONFIG.shaftPanSpeed}</span>)</label>
            <input type="range" id="shaft-pan-speed-input" class="insp-ctrl" min="0.0" max="0.40" step="0.01" value="${this.CONFIG.shaftPanSpeed}"
              oninput="window.SUN_CALIBRATOR.setParam('shaftPanSpeed', this.value); document.getElementById('lbl-shaft-pan-speed').textContent = this.value;">
          </div>
          <div class="inspector-control-row" style="grid-column: span 2;">
            <label for="shaft-speed-input">Orbital Roll Speed (<span id="lbl-shaft-speed">${this.CONFIG.shaftSpeed}</span>)</label>
            <input type="range" id="shaft-speed-input" class="insp-ctrl" min="0.0" max="0.10" step="0.001" value="${this.CONFIG.shaftSpeed}"
              oninput="window.SUN_CALIBRATOR.setParam('shaftSpeed', this.value); document.getElementById('lbl-shaft-speed').textContent = this.value;">
          </div>
        </div>
      </section>
    `;
  },

  setupCalibrationUI() {
    window.SUN_CALIBRATOR = {
      config: this.CONFIG,
      renderControls: () => this.renderControls(),
      setParam: (key, val) => {
        if (typeof val === 'string' && val.startsWith('#')) {
          this.CONFIG[key] = val;
          if (this.sunMaterial && this.sunMaterial.uniforms) {
            if (key === 'colorWarmCorona') this.sunMaterial.uniforms.uWarmCorona.value.set(val);
            else if (key === 'colorAtmosphere') this.sunMaterial.uniforms.uAtmosphereColor.value.set(val);
            else if (key === 'colorCrimson') this.sunMaterial.uniforms.uCrimson.value.set(val);
            else if (key === 'colorMidAmber') this.sunMaterial.uniforms.uMidAmber.value.set(val);
            else if (key === 'colorCoreGold') this.sunMaterial.uniforms.uCoreGold.value.set(val);
          }
          if (key === 'colorRay' && this.rayMaterial) {
            this.rayMaterial.uniforms.uRayColor.value.set(val);
          } else if (key === 'shaftColor' && this.shaftMaterial) {
            this.shaftMaterial.uniforms.uShaftColor.value.set(val);
          }
          return;
        }

        val = parseFloat(val);
        this.CONFIG[key] = val;

        if (key === 'baseScaleRatio' || key === 'rayScaleMultiplier' || key === 'screenXRatio' || key === 'screenYRatio') {
          this.syncProjection();
        } else if (this.sunMaterial && this.sunMaterial.uniforms) {
          if (key === 'radiusCore') this.sunMaterial.uniforms.uRadiusCore.value = val;
          else if (key === 'blurCore') this.sunMaterial.uniforms.uBlurCore.value = val;
          else if (key === 'coreBrightness') this.sunMaterial.uniforms.uCoreBrightness.value = val;
          else if (key === 'radiusMagma') this.sunMaterial.uniforms.uRadiusMagma.value = val;
          else if (key === 'blurMagma') this.sunMaterial.uniforms.uBlurMagma.value = val;
          else if (key === 'magmaRoundness') this.sunMaterial.uniforms.uMagmaRoundness.value = val;
          else if (key === 'magmaContrast') this.sunMaterial.uniforms.uMagmaContrast.value = val;
          else if (key === 'granulationContrast') this.sunMaterial.uniforms.uGranulationContrast.value = val;
          else if (key === 'magmaSpeed') this.sunMaterial.uniforms.uMagmaSpeed.value = val;
          else if (key === 'scallopScale') this.sunMaterial.uniforms.uScallopScale.value = val;
          else if (key === 'radius2') this.sunMaterial.uniforms.uRadius2.value = val;
          else if (key === 'blur2') this.sunMaterial.uniforms.uBlur2.value = val;
          else if (key === 'opacity2') this.sunMaterial.uniforms.uOpacity2.value = val;
          else if (key === 'coronaIntensity') this.sunMaterial.uniforms.uCoronaIntensity.value = val;
          else if (key === 'pulseSpeed2') this.sunMaterial.uniforms.uPulseSpeed2.value = val;
          else if (key === 'pulseDepth2') this.sunMaterial.uniforms.uPulseDepth2.value = val;
          else if (key === 'radius3') this.sunMaterial.uniforms.uRadius3.value = val;
          else if (key === 'blur3') this.sunMaterial.uniforms.uBlur3.value = val;
          else if (key === 'opacity3') this.sunMaterial.uniforms.uOpacity3.value = val;
          else if (key === 'atmosphereIntensity') this.sunMaterial.uniforms.uAtmosphereIntensity.value = val;
          else if (key === 'masterOpacity') this.sunMaterial.uniforms.uMasterOpacity.value = val;
        }

        if (this.rayMaterial && this.rayMaterial.uniforms) {
          if (key === 'rayMinLen') this.rayMaterial.uniforms.uRayMinLen.value = val;
          else if (key === 'rayMaxLen') this.rayMaterial.uniforms.uRayMaxLen.value = val;
          else if (key === 'rayIntensity') this.rayMaterial.uniforms.uRayIntensity.value = val;
          else if (key === 'rayAlpha') this.rayMaterial.uniforms.uRayAlpha.value = val;
          else if (key === 'rayCount') this.rayMaterial.uniforms.uRayCount.value = val;
          else if (key === 'rayPulseSpeed') this.rayMaterial.uniforms.uRayPulseSpeed.value = val;
          else if (key === 'rayPulseAmplitude') this.rayMaterial.uniforms.uRayPulseAmplitude.value = val;
          else if (key === 'rayMinWidth') this.rayMaterial.uniforms.uRayMinWidth.value = val;
          else if (key === 'rayMaxWidth') this.rayMaterial.uniforms.uRayMaxWidth.value = val;
        }

        if (this.shaftMaterial && this.shaftMaterial.uniforms) {
          if (key === 'shaftOpacity') this.shaftMaterial.uniforms.uShaftOpacity.value = val;
          else if (key === 'shaftDensity') this.shaftMaterial.uniforms.uShaftDensity.value = val;
          else if (key === 'shaftWidth') this.shaftMaterial.uniforms.uShaftWidth.value = val;
          else if (key === 'shaftReach') this.shaftMaterial.uniforms.uShaftReach.value = val;
          else if (key === 'shaftSpeed') this.shaftMaterial.uniforms.uShaftSpeed.value = val;
          else if (key === 'shaftPanAmp') this.shaftMaterial.uniforms.uShaftPanAmp.value = val;
          else if (key === 'shaftPanSpeed') this.shaftMaterial.uniforms.uShaftPanSpeed.value = val;
        }
      },
      copyConfig: () => {
        const payload = JSON.stringify(this.CONFIG, null, 2);
        navigator.clipboard.writeText(payload);
        console.log('Sun Solid Core Config Copied:\n', payload);
      }
    };
  }
};