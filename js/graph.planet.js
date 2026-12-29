/* =========================================================================
   SYS // RINGED PLANET & STORM MOTION
   File: js/graph.planet.js
   Gas Giant Horizon // Plain Motion Controls
   Stable Loop // Clean Transparency Pass-Through // Early-Z Preservation
   ========================================================================= */

import * as THREE from 'three';

export const RINGED_PLANET = (() => {
  let sceneCamera = null;
  let planetMesh = null;
  let stormMaterial = null;

  /* =========================================================================
     SECTION 1: GAS GIANT CONFIGURATION & STORM CALIBRATION
     All directional and spatial controls are gathered here.
     ========================================================================= */
  const CONFIG = {
    // Distance from the camera lens along the Z-axis
    // Higher number = Pushes the planet further back into deep space.
    // Lower number = Pulls the planet closer to the viewer.
    depthDistance: 38.0,

    // Lateral viewport alignment
    // Higher positive number = Moves planet further RIGHT across the screen.
    // Lower / negative number = Moves planet further LEFT.
    offsetX: 0.23,

    // Vertical viewport alignment
    // Higher number = Raises planet toward the top edge.
    // More negative number = Lowers planet down into the horizon valley.
    offsetY: -0.36,

    // Scale footprint multiplier
    // Higher number = Enlarges the planet disc across the sky.
    // Lower number = Shrinks the planet disc.
    scaleMultiplier: 1.08,

    // Source image aspect ratio (Width / Height of gas-giant-plate.png)
    aspectRatio: 1024 / 768,

    // Storm Center Position (Normalized UV coordinates 0.0 to 1.0)
    // eyeUvX: Higher = moves eye toward the right edge of the disc.
    // eyeUvY: Higher = moves eye toward the top edge of the disc.
    eyeUvX: 0.585,
    eyeUvY: 0.590,

    // Oval Shape Dimensions of the Storm Eye
    // Higher number = Expands radius along that axis.
    eyeRadiusX: 0.210,
    eyeRadiusY: 0.120,

    // Tilt angle of the storm's rotational ellipse (in radians)
    // Negative = Clockwise tilt. Positive = Counter-clockwise tilt.
    eyeAngleTilt: -0.610,

    // Cycle duration in seconds for one complete swirl oscillation
    // LOWER number = Storm rotates and swirls FASTER.
    // HIGHER number = Storm rotates and swirls SLOWER.
    cycleDuration: 30.0,

    // Swirl distortion strength
    // HIGHER number = Tighter, more pronounced cyclonic twist.
    // LOWER number = Gentler, subtle cloud shearing.
    maxTwist: 0.14,

    // Spatial reach of the swirl effect
    // Higher number = Affects clouds further outward from the eye center.
    swirlRadius: 0.95
  };

  /* =========================================================================
     SECTION 2: BOUNDING CALCULATIONS
     Determines the visible frustum dimensions at depthDistance to ensure
     the plate scales proportionally across mobile and desktop viewports.
     ========================================================================= */
  function getBounds(camera) {
    camera.updateMatrixWorld(true);
    camera.updateProjectionMatrix();
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const visibleHeight = 2.0 * Math.tan(vFov / 2.0) * CONFIG.depthDistance;
    const visibleWidth = visibleHeight * camera.aspect;
    return { visibleWidth, visibleHeight };
  }

  /* =========================================================================
     SECTION 3: INITIALIZATION & PROCEDURAL SHADER ASSEMBLY
     Loads the plate asset and builds the GLSL harmonic cyclonic vertex/fragment
     shader pipeline.
     ========================================================================= */
  function init(camera) {
    sceneCamera = camera;

    const textureLoader = new THREE.TextureLoader();
    
    // Stable asset path: clean caching with zero cache-buster query string
    const basePlateTex = textureLoader.load('assets/gas-giant-plate.png', (tex) => {
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      if (stormMaterial) {
        stormMaterial.uniforms.uBasePlate.value = tex;
        stormMaterial.needsUpdate = true;
      }
    });

    const vertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      precision highp float;

      uniform sampler2D uBasePlate;
      uniform float uTime;
      uniform vec2 uEyeCenter;
      uniform vec2 uEyeRadius;
      uniform float uEyeAngleTilt;
      uniform float uCycleDuration;
      uniform float uMaxTwist;
      uniform float uSwirlRadius;

      varying vec2 vUv;

      mat2 rotate2D(float angle) {
        float s = sin(angle);
        float c = cos(angle);
        return mat2(c, -s, s, c);
      }

      vec4 sampleSwirled(vec2 baseUv, vec2 normCoord, mat2 invRot, float twistAmt, float falloff) {
        if (falloff <= 0.0005) return texture2D(uBasePlate, baseUv);

        float angle = twistAmt * falloff;
        mat2 rot = rotate2D(angle);
        vec2 swirledNorm = rot * normCoord;
        vec2 swirledLocal = swirledNorm * uEyeRadius;
        vec2 swirledUv = uEyeCenter + (invRot * swirledLocal);

        swirledUv = clamp(swirledUv, vec2(0.001), vec2(0.999));
        return texture2D(uBasePlate, swirledUv);
      }

      void main() {
        // 1. Read base image and discard empty alpha boundary pixels
        vec4 baseTex = texture2D(uBasePlate, vUv);
        if (baseTex.a <= 0.001) {
          discard;
        }

        // 2. Measure distance vector from the storm eye center
        vec2 stormCoord = vUv - uEyeCenter;
        mat2 rotMat = rotate2D(-uEyeAngleTilt);
        mat2 invRotMat = rotate2D(uEyeAngleTilt);

        vec2 localCoord = rotMat * stormCoord;
        vec2 normCoord = localCoord / uEyeRadius;
        float dist = length(normCoord);

        float falloff = smoothstep(uSwirlRadius, 0.0, dist);
        falloff = pow(falloff, 1.4);

        vec4 plateColor;

        if (dist >= uSwirlRadius) {
          plateColor = baseTex;
        } else {
          // Calculate harmonic cyclonic oscillations
          float cyclePhase = uTime / uCycleDuration;
          float t1 = fract(cyclePhase);
          float t2 = fract(cyclePhase + 0.5);

          // Smooth sinusoidal ease-in/ease-out prevents sharp boundary knots
          float twist1 = sin((t1 - 0.5) * 6.28318530) * uMaxTwist;
          float twist2 = sin((t2 - 0.5) * 6.28318530) * uMaxTwist;

          vec4 sampleA = sampleSwirled(vUv, normCoord, invRotMat, twist1, falloff);
          vec4 sampleB = sampleSwirled(vUv, normCoord, invRotMat, twist2, falloff);

          float blendWeight = sin(t1 * 3.14159265);
          blendWeight = smoothstep(0.0, 1.0, blendWeight);

          plateColor = mix(sampleB, sampleA, blendWeight);
        }

        // 3. Final raster output
        gl_FragColor = plateColor;
      }
    `;

    stormMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      uniforms: {
        uBasePlate:       { value: basePlateTex },
        uTime:            { value: 0.0 },
        uEyeCenter:       { value: new THREE.Vector2(CONFIG.eyeUvX, CONFIG.eyeUvY) },
        uEyeRadius:       { value: new THREE.Vector2(CONFIG.eyeRadiusX, CONFIG.eyeRadiusY) },
        uEyeAngleTilt:    { value: CONFIG.eyeAngleTilt },
        uCycleDuration:   { value: CONFIG.cycleDuration },
        uMaxTwist:        { value: CONFIG.maxTwist },
        uSwirlRadius:     { value: CONFIG.swirlRadius }
      },
      vertexShader: vertexShader,
      fragmentShader: fragmentShader
    });

    planetMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), stormMaterial);
    // Render order -100 anchors the giant behind foreground node clusters and terrain
    planetMesh.renderOrder = -100;
    camera.add(planetMesh);

    updatePlacement();
  }

  /* =========================================================================
     SECTION 4: VIEWPORT PLACEMENT & DYNAMIC RESIZE TRACKING
     ========================================================================= */
  function updatePlacement() {
    if (!planetMesh || !sceneCamera) return;

    const { visibleWidth, visibleHeight } = getBounds(sceneCamera);

    const baseH = visibleHeight * CONFIG.scaleMultiplier;
    const baseW = baseH * CONFIG.aspectRatio;
    planetMesh.scale.set(baseW, baseH, 1.0);

    const posX = visibleWidth * CONFIG.offsetX;
    const posY = visibleHeight * CONFIG.offsetY;
    planetMesh.position.set(posX, posY, -CONFIG.depthDistance);
    planetMesh.updateMatrix();
  }

  /* =========================================================================
     SECTION 5: FRAME TICK DISPATCH
     Advances storm time delta on every active animation loop.
     ========================================================================= */
  function update(delta) {
    if (stormMaterial && stormMaterial.uniforms && stormMaterial.uniforms.uTime) {
      stormMaterial.uniforms.uTime.value += delta;
    }
  }

  function onResize() {
    updatePlacement();
  }

  return {
    init,
    update,
    onResize,
    CONFIG
  };
})();