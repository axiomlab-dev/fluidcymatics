/* =========================================================================
   SYS // BONESTELL RINGED PLANET 3D GEOMETRY — HYBRID ZONAL-WAVE ATMOSPHERE
   File: js/graph.ring1.js
   True 3D Geometry: THREE.SphereGeometry + THREE.RingGeometry
   Calibrated: Keplerian Harmonic Ratio Rings + Fluid Churning Jovian Vortex
   Analytical Conic Umbra Shadow // Stable Viewport-Relative Projection & Back-Face Clip
   Zero Stroke Outline // Multi-Tier Nested Golden Oval Underlay
   Two-Tone Striated Pewter Belt // Triple-Tier Vortex (Teardrop + Kidney + Squircle)
   Added Controls: Pewter Band Blur/Opacity + Global Pole-to-Pole Cord Controls
   ========================================================================= */

import * as THREE from 'three';

export const BONESTELL_RINGED_SILHOUETTE = (() => {
  let sceneCamera = null;
  let meshGroup = null;
  let planetMesh = null;
  let ringMesh = null;
  let planetMaterial = null;
  let ringMaterial = null;
  let basePosY = 0;
  let elapsedClock = 0;

  /* =========================================================================
     SECTION 1: MASTER CONFIGURATION & HYBRID ATMOSPHERIC CONTROL KNOBS
     ========================================================================= */

  const CONFIG = {
    /* =======================================================================
       ⭐️ SCREEN-SPACE SHADOW & TERMINATOR CONTROLS ⭐
       ======================================================================= */

    shadowProgression: 0.22,   // Shifts day/night terminator boundary across the sphere
    gradientWidth: 0.36,       // Sets penumbra softness/width of the terminator line
    sunScreenAngle: -0.15,     // Rotates light direction in screen plane (view X/Y)
    sunForwardTilt: 0.35,      // Sets sunlight depth angle (view Z) for crescent vs gibbous

    /* -----------------------------------------------------------------------
       DOMAIN I: TRANSLUCENT MULTI-STRIPE CHROMATIC RING SYSTEM
       ----------------------------------------------------------------------- */

    ringWaveSpeed: 0.32,       // Velocity of azimuthal phase waves rippling around rings
    ringWaveDensity: 28.0,     // Frequency of harmonic radial micro-grooves
    ringBanding: 0.52,         // Contrast intensity of harmonic density ripples

    ringPulseSpeed: 0.85,      // Rate of radial breathing/expansion cycles across rings A/B/C
    ringPulseAmpA: 0.09,       // Breathing amplitude of innermost ring A
    ringPulseAmpB: 0.14,       // Breathing amplitude of middle ring B
    ringPulseAmpC: 0.14,       // Breathing amplitude of outer ring C
    ringPulsePhaseOffset: 0.45,// Phase offset timing between rings B and C

    ringInnerRadius: 1.22,     // Inner geometric radius cutoff for RingGeometry generation
    ringWidthA: 0.406,         // Width of innermost Ring A
    ringGapAB: 0.055,          // Width of dark gap separating rings A and B
    ringWidthB: 0.271,         // Width of middle Ring B
    ringGapBC: 0.060,          // Width of Cassini-style division separating rings B and C
    ringWidthC: 0.428,         // Width of outermost Ring C
    ringEdgeFeather: 0.045,    // Soft alpha-feathering width at inner/outer ring boundaries

    opacityRingA: 0.52,        // Alpha opacity ceiling for Ring A
    opacityRingB: 0.72,        // Alpha opacity ceiling for Ring B
    opacityRingC: 0.58,        // Alpha opacity ceiling for Ring C
    opacity: 1.0,              // Global ring material alpha ceiling

    colorRingA: '#ffb347',     // Warm gold/amber color tone for Ring A
    colorRingB: '#3a2e2b',     // Dark mocha/slate tone for Ring B
    colorRingC: '#8b5a2b',     // Burnt ochre tone for Ring C
    colorRingShine: '#3a2718', // Specular forward-scatter bounce tint on rings
    ringBackscatter: 0.72,     // Optical forward/backward phase glare multiplier
    ringContrast: 0.88,        // Gamma power curve governing ring stripe punchiness

    /* -----------------------------------------------------------------------
       DOMAIN II: RING SHADOW (ANALYTICAL BONESTELL CONIC UMBRA)
       ----------------------------------------------------------------------- */

    shadowAngle: 0.28,         // Corrected positive angle casting umbra across right/deep ring plane
    shadowTaper: 0.24,         // Geometric narrowing rate of shadow cone over distance
    shadowSoftness: 0.08,      // Tightened to match Bonestell architectural shadow edge
    shadowOblateness: 0.915,   // Flattening factor matching planetary spheroid profile
    umbraStrength: 0.78,       // Light attenuation depth inside the umbra core
    umbraAmbientFloor: 0.22,   // Ambient floor preventing ring shadow dropping to #000

    /* -----------------------------------------------------------------------
       DOMAIN III: PLANET BODY & CALIBRATED FLUID VORTEX
       ----------------------------------------------------------------------- */

    planetRadius: 1.0,         // Geometric radius of Three.js SphereGeometry

    // --- Color Palette: Inverted Zonal Role Swap + Two-Tone Pewter ---
    colorLitCrescent: '#DFBA65',   // Base Deck: Desert Buff Yellow
    colorDarkBody: '#0B0E14',      // Softened unlit nightside base hemisphere color
    colorBelt: '#858782',          // Mid-band: Primary Sandstone-Pewter
    colorBeltPewterDark: '#4A4C49',// Mid-band: Secondary Deep Umber-Pewter Striation
    colorBeltDeep: '#100401',      // Deep umber core color
    colorRustBrown: '#662612',     // Base rust undertone for exhaust wake channel
    colorCinnabarOrange: '#B4481C',// Harmonized rust tone
    colorBandNorth1: '#B4481C',    // Rust Belt tone (Seam band & lower rust strip)
    colorBandNorth2: '#383632',    // Warm umber-pewter shadow tone
    colorBandNorth3: '#DFBA65',    // Desert Buff Yellow
    colorBlueSun: '#5599FF',       // Solar atmospheric limb tint
    blueSolarTint: 0.16,           // Controlled limb scatter preserving metallic warmth

    // --- Pewter Band Internal Striation Controls ---
    pewterWaveFreq: 38.0,          // Density / repetition of the dark lines across the pewter band
    pewterWaveOpacity: 0.98,       // Opacity / depth of the dark stripes (0.0 = solid pewter, 1.0 = deep contrast)
    pewterWaveBlur: 0.86,          // Softness of the transitions between sandstone and dark pewter

    // --- Global Pole-to-Pole Filament (Orange/Copper Cord) Controls ---
    cordStriationOpacity: 0.86,    // Overall opacity / intensity of the orange cord striations
    cordStriationBlur: 0.40,       // Edge feathering / blur of the cord filaments

    // --- ⭐️ STRIPE WIGGLE / STRAIGHTNESS KNOBS ⭐ ---
    waveDistortionStrength: 0.000, // Amplitude knob: 0.000 = straight lines
    waveFrequencyLon:       6.5,   // Longitudinal harmonic frequency
    waveFrequencyLat:      26.0,   // Latitudinal harmonic frequency

    // --- Venturi Anchor in View Space (Positioned ON the Upper Rust Belt) ---
    vortexCenterScreenX: -0.42,    // Exact horizontal anchor
    vortexCenterScreenY: -0.025,   // Exact vertical anchor: centered directly on rust belt
    vortexRadiusX:        0.220,   // Horizontal scale factor
    vortexRadiusY:        0.170,   // Vertical scale factor
    vortexWakeLength:     0.960,   // Downstream length across visible disc before tapering

    // --- TIER 1: Venturi Teardrop Cushion Underlay Controls ---
    colorVortexHalo:     '#662612', // Rich cinnabar-rust cushion tone
    opacityVortexHalo:    0.90,     // Direct uniform opacity ceiling (0.0 to 1.0)
    vortexHaloOffsetX:    0.028,    // Independent X offset
    vortexHaloOffsetY:   -0.010,    // Independent Y offset
    vortexHaloSize:       0.36,     // Teardrop scale
    vortexHaloAspectX:    0.56,     // Horizontal elongation
    vortexHaloAspectY:    0.86,     // Vertical height
    vortexHaloFeather:    0.026,    // Soft feathered boundary
    vortexTearTaper:      0.36,     // Asymmetric taper
    vortexTearSharpen:    0.16,     // Boundary softness
    venturiIngestBrown:   4.68,     // Intake distortion override

    // --- TIER 2: Venturi Kidney Bean Core Controls ---
    colorVortexCore:     '#1C2A38', // Deep Prussian slate blue inner core
    vortexCoreOffsetX:    0.038,    // Independent X offset
    vortexCoreOffsetY:    0.004,    // Independent Y offset
    vortexCoreAspectX:    1.06,     // Core horizontal stretch
    vortexCoreAspectY:    0.98,     // Core vertical stretch
    vortexCoreNotch:      0.28,     // Kidney notch depth
    vortexCoreSize:       0.16,     // Core radius
    vortexCoreSharpen:    0.46,     // Blended core boundary softness

    // --- TIER 3: Bubbling Void (Squircle / Superellipse Sub-Core) Controls ---
    colorVortexSquircle:      '#383632', // Deep obsidian/vacuum black sub-core
    opacityVortexSquircle:     0.98,     // Opacity ceiling of squircle sub-core
    vortexSquircleOffsetX:     0.036,    // Squircle X offset relative to venturi center
    vortexSquircleOffsetY:    -0.004,    // Squircle Y offset relative to venturi center
    vortexSquircleSize:        0.10,
    vortexSquircleAspectX:     1.06,     // Horizontal elongation
    vortexSquircleAspectY:     0.98,     // Vertical compression
    vortexSquircleCurvature:   2.6,      // Superellipse power: 2.0 = ellipse, 4.0 = squircle
    vortexSquircleRotation:    0.68,     // Rotation angle in radians
    vortexSquircleFeather:     0.092,    // Edge softness

    // --- Exhaust Ingredient Colors ---
    colorExhaustBase:    '#662612', // Base rust foundation tone
    colorExhaustNorth:   '#3A1F13', // Northern golden-brown cable
    colorExhaustCenter:  '#B4481C', // Central rust streamer
    colorExhaustSouth:   '#383632', // Southern rust streamer
    colorExhaustCore:    '#1C2A38', // Deep Prussian slate blue core

    // --- Exhaust Arc Tuning ---
    exhaustOffsetX:       0.020,    // Horizontal exit offset from teardrop nozzle
    exhaustThickness:    28.0,      // Confinement strictly to the rust latitude curve
    exhaustSharpness:     2.8,      // Streamer sharpness
    exhaustCableSpread:   0.016,    // Spacing between braided cables

    // --- Interactive Controls ---
    simulationSpeed:      0.001,    // Animation clock multiplier
    isFrozen:             false,    // Spacebar toggle

    darkSideAmbient:      0.1064,   // Ambient floor: carries illuminated strata across nightside
    limbDarkening:        0.89,     // Cosine power curve darkening sphere perimeter
    colorSaturation:      1.24,     // Global saturation multiplier

    /* -----------------------------------------------------------------------
       DOMAIN IV: SPATIAL PLACEMENT & GRAVITATIONAL FLOAT
       ----------------------------------------------------------------------- */

    depthDistance: 79.0,           // Camera distance along -Z axis
    screenX: 0.17,                 // Horizontal placement offset
    screenY: 0.25,                 // Vertical placement offset
    scaleMultiplier: 0.272,        // Size scale proportional to camera height

    axialTiltX: 0.58,              // 3D rotation X
    axialTiltY: -0.74,             // 3D rotation Y
    axialTiltZ: 0.22,              // 3D rotation Z

    floatEnabled: true,            // Toggles subtle gravitational bobbing
    floatAmplitude: 0.005,         // Vertical bobbing travel distance
    floatFrequency: 0.48           // Speed of gravitational bobbing
  };

  /* =========================================================================
     SECTION 2: STAGE PROJECTION & RADIUS HELPERS
     ========================================================================= */

  function getBounds(camera) {
    camera.updateMatrixWorld(true);
    camera.updateProjectionMatrix();
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const visibleHeight = 2.0 * Math.tan(vFov / 2.0) * CONFIG.depthDistance;
    const visibleWidth = visibleHeight * camera.aspect;
    return { visibleWidth, visibleHeight };
  }

  function getRingMaxRadius() {
    return CONFIG.ringInnerRadius + 
           CONFIG.ringWidthA + 
           CONFIG.ringGapAB + 
           CONFIG.ringWidthB + 
           CONFIG.ringGapBC + 
           CONFIG.ringWidthC;
  }

  /* =========================================================================
     SECTION 3: SHADER DEFINITIONS
     ========================================================================= */

  const planetVertexShader = `
    varying vec3 vViewNormal;
    varying vec3 vViewPosition;
    varying vec3 vLocalPosition;

    void main() {
      vLocalPosition = position;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = -mvPosition.xyz;
      vViewNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const planetFragmentShader = `
    precision highp float;

    varying vec3 vViewNormal;
    varying vec3 vViewPosition;
    varying vec3 vLocalPosition;

    uniform float uTime;
    uniform vec3 uLightDirView;
    uniform float uShadowProgression;
    uniform float uGradientWidth;
    uniform float uDarkSideAmbient;
    uniform float uLimbDarkening;
    uniform float uColorSaturation;

    uniform float uWaveDistortionStrength;
    uniform float uWaveFrequencyLon;
    uniform float uWaveFrequencyLat;

    uniform float uPewterWaveFreq;
    uniform float uPewterWaveOpacity;
    uniform float uPewterWaveBlur;

    uniform float uCordStriationOpacity;
    uniform float uCordStriationBlur;

    uniform float uVortexCenterScreenX;
    uniform float uVortexCenterScreenY;
    uniform float uVortexWakeLength;

    uniform float uVortexHaloOffsetX;
    uniform float uVortexHaloOffsetY;
    uniform float uVortexHaloSize;
    uniform float uVortexHaloAspectX;
    uniform float uVortexHaloAspectY;
    uniform float uVortexHaloFeather;
    uniform float uVortexTearTaper;
    uniform float uVortexTearSharpen;
    uniform float uOpacityVortexHalo;

    uniform float uVortexCoreOffsetX;
    uniform float uVortexCoreOffsetY;
    uniform float uVortexCoreAspectX;
    uniform float uVortexCoreAspectY;
    uniform float uVortexCoreNotch;
    uniform float uVortexCoreSize;
    uniform float uVortexCoreSharpen;

    uniform float uVortexSquircleOffsetX;
    uniform float uVortexSquircleOffsetY;
    uniform float uVortexSquircleSize;
    uniform float uVortexSquircleAspectX;
    uniform float uVortexSquircleAspectY;
    uniform float uVortexSquircleCurvature;
    uniform float uVortexSquircleRotation;
    uniform float uVortexSquircleFeather;
    uniform float uOpacityVortexSquircle;
    uniform vec3 uColorVortexSquircle;

    uniform float uExhaustOffsetX;
    uniform float uExhaustThickness;
    uniform float uExhaustSharpness;
    uniform float uExhaustCableSpread;

    uniform float uBlueSolarTint;

    uniform vec3 uColorLit;
    uniform vec3 uColorBelt;
    uniform vec3 uColorBeltPewterDark;
    uniform vec3 uColorBeltDeep;
    uniform vec3 uColorVortexCore;
    uniform vec3 uColorVortexHalo;

    uniform vec3 uColorExhaustBase;
    uniform vec3 uColorExhaustNorth;
    uniform vec3 uColorExhaustCenter;
    uniform vec3 uColorExhaustSouth;
    uniform vec3 uColorExhaustCore;

    uniform vec3 uColorBandNorth1;
    uniform vec3 uColorBandNorth2;
    uniform vec3 uColorBandNorth3;
    uniform vec3 uColorDark;
    uniform vec3 uColorBlueSun;
    uniform float uOpacity;

    vec3 adjustSaturation(vec3 color, float sat) {
      float gray = dot(color, vec3(0.299, 0.587, 0.114));
      return mix(vec3(gray), color, sat);
    }

    float hash21(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float valueNoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);

      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));

      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    float fbmNoise(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * valueNoise(p);
        p *= 2.04;
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec3 N = normalize(vViewNormal);
      vec3 V = normalize(vViewPosition);

      if (dot(N, V) < -0.05) discard;

      vec3 L = normalize(uLightDirView);

      // Local planetary coordinates
      vec3 localNorm = normalize(vLocalPosition);
      float baseLat = localNorm.y;
      float lon = atan(localNorm.z, localNorm.x);

      // Subtle boundary noise jitter
      float blurTurbulence = (fbmNoise(vec2(lon * 24.0, baseLat * 48.0)) - 0.5) * 0.007;
      float microTooth = (hash21(localNorm.xy * 128.0) - 0.5) * 0.003;

      float latWave = sin(lon * uWaveFrequencyLon + baseLat * uWaveFrequencyLat + uTime * 0.035) * uWaveDistortionStrength;
      float dynamicLat = baseLat + latWave + blurTurbulence + microTooth;

      // Soft Gaussian roll-off boundary width
      float edgeSoft = 0.026;

      // =====================================================================
      // 🪐 STRATA MAPPING:
      // =====================================================================

      // 1. TOP POLAR CAP (0.580 to 1.000) — Desert Buff Yellow
      float bandYellowTop = smoothstep(0.580 - edgeSoft, 0.580 + edgeSoft, dynamicLat);
      float tYellowTop = clamp((dynamicLat - 0.580) / 0.420, 0.0, 1.0);
      vec3 colorYellowTop = mix(uColorBandNorth3, mix(uColorBandNorth3, vec3(0.95, 0.88, 0.76), 0.22), tYellowTop);

      // 2. NORTHERN DECK (0.480 to 0.580) — Desert Buff Yellow (#DFBA65)
      float bandYellowNorth = smoothstep(0.480 - edgeSoft, 0.480 + edgeSoft, dynamicLat) *
                              (1.0 - smoothstep(0.580 - edgeSoft, 0.580 + edgeSoft, dynamicLat));
      vec3 colorYellowNorth = uColorLit;

      // 3. RUST NORTH (0.320 to 0.480) — Center 0.400 with internal warmth gradient
      float bandRustNorth = smoothstep(0.320 - edgeSoft, 0.320 + edgeSoft, dynamicLat) *
                            (1.0 - smoothstep(0.480 - edgeSoft, 0.480 + edgeSoft, dynamicLat));
      float tRustNorth = clamp((dynamicLat - 0.320) / 0.160, 0.0, 1.0);
      vec3 colorRustNorth = mix(uColorExhaustBase, uColorBandNorth1, smoothstep(0.0, 0.45, tRustNorth));
      colorRustNorth = mix(colorRustNorth, uColorExhaustCenter, smoothstep(0.45, 1.0, tRustNorth));

      // 4. EQUATORIAL MID-BAND (0.060 to 0.200) — TWO-TONE STRIATED SANDSTONE-PEWTER
      float bandPewterMid = smoothstep(0.060 - edgeSoft, 0.060 + edgeSoft, dynamicLat) *
                            (1.0 - smoothstep(0.200 - edgeSoft, 0.200 + edgeSoft, dynamicLat));
      float tPewterNorm = clamp((dynamicLat - 0.060) / 0.140, 0.0, 1.0);
      
      // Pewter Wave calculation with adjustable blur and opacity
      float rawPewterWave = sin(tPewterNorm * uPewterWaveFreq + lon * 4.5);
      float pBlur = max(0.01, uPewterWaveBlur);
      float pewterMicroWave = smoothstep(-pBlur, pBlur, rawPewterWave);
      vec3 colorPewterMid = mix(uColorBelt, uColorBeltPewterDark, pewterMicroWave * clamp(uPewterWaveOpacity, 0.0, 1.0));

      // 5. BROWN SOUTH (-0.200 to -0.060)
      float bandBrownSouth = smoothstep(-0.200 - edgeSoft, -0.200 + edgeSoft, dynamicLat) *
                             (1.0 - smoothstep(-0.060 - edgeSoft, -0.060 + edgeSoft, dynamicLat));
      float tBrownSouth = clamp((dynamicLat - (-0.200)) / 0.140, 0.0, 1.0);
      vec3 colorBrownSouth = mix(uColorBandNorth2, uColorExhaustBase, tBrownSouth);

      // 6. RUST SOUTH (-0.360 to -0.200)
      float bandRustSouth = smoothstep(-0.360 - edgeSoft, -0.360 + edgeSoft, dynamicLat) *
                            (1.0 - smoothstep(-0.200 - edgeSoft, -0.200 + edgeSoft, dynamicLat));
      float tRustSouth = clamp((dynamicLat - (-0.360)) / 0.160, 0.0, 1.0);
      vec3 colorRustSouth = mix(uColorBandNorth1, uColorExhaustBase, tRustSouth);

      // 7. BOTTOM DESERT BUFF POLAR CAP (-1.000 to -0.500)
      float bandYellowBottom = 1.0 - smoothstep(-0.500 - edgeSoft, -0.500 + edgeSoft, dynamicLat);
      float tYellowBottom = clamp((-0.500 - dynamicLat) / 0.500, 0.0, 1.0);
      vec3 colorYellowBottom = mix(uColorBandNorth3, vec3(0.78, 0.58, 0.24), tYellowBottom * 0.45);

      // Base Deck Floor (Desert Buff Yellow #DFBA65)
      vec3 richPlanetSurface = uColorLit;

      // Composite macro belts
      richPlanetSurface = mix(richPlanetSurface, colorYellowTop,     bandYellowTop     * 0.90);
      richPlanetSurface = mix(richPlanetSurface, colorYellowNorth,   bandYellowNorth   * 0.94);
      richPlanetSurface = mix(richPlanetSurface, colorRustNorth,     bandRustNorth     * 0.88);
      richPlanetSurface = mix(richPlanetSurface, colorPewterMid,     bandPewterMid     * 0.88);
      richPlanetSurface = mix(richPlanetSurface, colorBrownSouth,    bandBrownSouth    * 0.80);
      richPlanetSurface = mix(richPlanetSurface, colorRustSouth,     bandRustSouth     * 0.82);
      richPlanetSurface = mix(richPlanetSurface, colorYellowBottom,  bandYellowBottom  * 0.82);

      // =====================================================================
      // 🪐 GLOBAL HORIZONTAL CLOUD SHEAR STRIATIONS (ORANGE/COPPER CORDS)
      // =====================================================================
      vec2 cordCoord = vec2(lon * 5.2 + uTime * 0.05, dynamicLat * 85.0);
      float microCordNoise = fbmNoise(cordCoord);
      
      float fineFilaments = sin(dynamicLat * 160.0 + microCordNoise * 4.2);
      float filamentFactor = (fineFilaments * 0.5 + 0.5) * (microCordNoise * 0.65 + 0.35);

      vec3 spunCopper = vec3(0.82, 0.42, 0.22);
      vec3 deepBronzeTrough = vec3(0.36, 0.15, 0.07);
      vec3 rawCopperFilament = mix(deepBronzeTrough, spunCopper, filamentFactor);

      float cBlurLow = max(0.01, 0.12 - uCordStriationBlur * 0.1);
      float cBlurHigh = min(0.99, 0.95 + uCordStriationBlur * 0.1);
      float cordMask = smoothstep(cBlurLow, cBlurHigh, filamentFactor);

      richPlanetSurface = mix(richPlanetSurface, rawCopperFilament, clamp(uCordStriationOpacity, 0.0, 1.0) * cordMask);

      // =====================================================================
      // 🌀 3-TIER VENTURI: TEARDROP CUSHION + KIDNEY BEAN + SQUIRCLE SUB-CORE
      // =====================================================================
      float diskX = N.x;
      float diskY = N.y;
      float dX = diskX - uVortexCenterScreenX;
      float dY = diskY - uVortexCenterScreenY;

      vec2 haloOffset     = vec2(dX - uVortexHaloOffsetX,     dY - uVortexHaloOffsetY);
      vec2 coreOffset     = vec2(dX - uVortexCoreOffsetX,     dY - uVortexCoreOffsetY);
      vec2 squircleOffset = vec2(dX - uVortexSquircleOffsetX, dY - uVortexSquircleOffsetY);

      // TIER 1: Asymmetric Teardrop Cushion Underlay
      float tearNoise = (fbmNoise(haloOffset * 48.0 + uTime * 0.04) - 0.5) * 0.032;
      float tearScaleX = haloOffset.x / max(0.001, uVortexHaloAspectX * 0.18);
      float tearTaperMod = exp(-tearScaleX * uVortexTearTaper);
      vec2 tearCoord = vec2(tearScaleX, (haloOffset.y * tearTaperMod) / max(0.001, uVortexHaloAspectY * 0.14));
      float rTear = length(tearCoord) + tearNoise;

      float tearHalfWidth = max(0.0012, uVortexHaloFeather / max(0.1, uVortexTearSharpen));
      float haloMask = smoothstep(uVortexHaloSize + tearHalfWidth, uVortexHaloSize - tearHalfWidth, rTear);
      
      vec3 blendedTearColor = mix(richPlanetSurface, uColorVortexHalo, 0.85);
      float tearAlpha = haloMask * clamp(uOpacityVortexHalo, 0.0, 1.0);
      richPlanetSurface = mix(richPlanetSurface, blendedTearColor, tearAlpha);

      // TIER 2: Inner Deep Prussian Slate Blue Kidney Bean Core
      vec2 coreCoord = vec2(
        coreOffset.x / max(0.001, uVortexCoreAspectX * 0.18),
        (coreOffset.y + uVortexCoreNotch * coreOffset.x * coreOffset.x * 5.0) / max(0.001, uVortexCoreAspectY * 0.14)
      );
      float rOffsetEye = length(coreCoord);
      
      float coreEdgeHalfWidth = max(0.0008, 0.038 / max(0.1, uVortexCoreSharpen));
      float pitSingularity = smoothstep(uVortexCoreSize + coreEdgeHalfWidth, uVortexCoreSize - coreEdgeHalfWidth, rOffsetEye);
      
      vec3 blendedCoreColor = mix(blendedTearColor, uColorVortexCore, pitSingularity);
      richPlanetSurface = mix(richPlanetSurface, blendedCoreColor, pitSingularity * 0.98);

      // TIER 3: Nested Squircle (Superellipse / Lamé Curve) Sub-Core Void
      float cosRot = cos(uVortexSquircleRotation);
      float sinRot = sin(uVortexSquircleRotation);
      vec2 rotSquircleUV = vec2(
        squircleOffset.x * cosRot - squircleOffset.y * sinRot,
        squircleOffset.x * sinRot + squircleOffset.y * cosRot
      );

      float normSqX = abs(rotSquircleUV.x / max(0.001, uVortexSquircleAspectX * 0.18));
      float normSqY = abs(rotSquircleUV.y / max(0.001, uVortexSquircleAspectY * 0.14));
      float pCurve = max(1.5, uVortexSquircleCurvature);
      float squircleMetric = pow(pow(normSqX, pCurve) + pow(normSqY, pCurve), 1.0 / pCurve);

      float sqEdgeSoft = max(0.001, uVortexSquircleFeather);
      float squircleMask = smoothstep(uVortexSquircleSize + sqEdgeSoft, uVortexSquircleSize - sqEdgeSoft, squircleMetric);

      vec3 finalSquircleColor = mix(blendedCoreColor, uColorVortexSquircle, squircleMask);
      richPlanetSurface = mix(richPlanetSurface, finalSquircleColor, squircleMask * clamp(uOpacityVortexSquircle, 0.0, 1.0));

      // =====================================================================
      // 🌊 EXHAUST WRAP: MATHEMATICALLY LOCKED TO RUST LATITUDE ARC
      // =====================================================================
      float downstream = N.x - uVortexCenterScreenX - uExhaustOffsetX;
      float validStream = step(0.0, downstream) * step(downstream, uVortexWakeLength);

      float wakeEnvelope = validStream * smoothstep(0.0, 0.08, downstream) * 
                           smoothstep(uVortexWakeLength, uVortexWakeLength * 0.16, downstream);

      float exLat = dynamicLat - 0.400;

      float wakeChannelMask = exp(-pow(exLat * uExhaustThickness, 2.0)) * wakeEnvelope;
      vec3 exhaustBaseTone = mix(uColorExhaustBase, uColorExhaustNorth, smoothstep(-0.04, 0.04, exLat));
      richPlanetSurface = mix(richPlanetSurface, exhaustBaseTone, wakeChannelMask * 0.92);

      float wakeVelocityX = downstream * 3.5 - uTime * 0.65;
      vec2 wakeMarblingUV = vec2(wakeVelocityX * 4.5, exLat * 45.0);
      float wakeNoise = fbmNoise(wakeMarblingUV);

      float waveAmp1 = 0.008 * sin(wakeVelocityX * 6.0);
      float waveAmp2 = 0.006 * cos(wakeVelocityX * 7.5 + wakeNoise * 2.5);

      float cDistNorth  = 0.020 * uExhaustCableSpread;
      float cDistMid    = 0.006 * uExhaustCableSpread;
      float cSharpOuter = 55.0 * uExhaustSharpness;
      float cSharpInner = 65.0 * uExhaustSharpness;

      float cableNorth       = exp(-abs(exLat - (cDistNorth + waveAmp1)) * cSharpOuter) * wakeEnvelope;
      float cableCenterNorth = exp(-abs(exLat - (cDistMid + waveAmp2)) * cSharpInner) * wakeEnvelope;
      float cableCenterSouth = exp(-abs(exLat + (cDistMid + waveAmp1)) * cSharpInner) * wakeEnvelope;
      float cableSouth       = exp(-abs(exLat + (cDistNorth + waveAmp2)) * cSharpOuter) * wakeEnvelope;

      float coreStreamer   = exp(-abs(exLat) * (75.0 * uExhaustSharpness)) * 
                             (0.65 + 0.35 * cos(wakeVelocityX * 9.0 + wakeNoise * 3.5)) * wakeEnvelope;
      float rakeWakeEddies = smoothstep(-0.25, 0.50, sin(exLat * 85.0 + wakeNoise * 4.5 + wakeVelocityX * 4.0)) * wakeChannelMask;

      richPlanetSurface = mix(richPlanetSurface, uColorExhaustNorth,  (cableNorth + cableCenterNorth) * 0.92);
      richPlanetSurface = mix(richPlanetSurface, uColorExhaustCenter, cableCenterNorth * wakeEnvelope * 0.75);
      richPlanetSurface = mix(richPlanetSurface, uColorExhaustSouth,  (cableSouth + cableCenterSouth) * 0.90);
      richPlanetSurface = mix(richPlanetSurface, uColorExhaustCore,   coreStreamer * 0.95);
      richPlanetSurface = mix(richPlanetSurface, uColorExhaustCenter, rakeWakeEddies * 0.45);

      // Global Saturation & Limb Darkening
      richPlanetSurface = adjustSaturation(richPlanetSurface, uColorSaturation);

      float VdotN = max(0.0, dot(V, N));
      float limbFactor = pow(VdotN, uLimbDarkening);
      richPlanetSurface *= limbFactor;

      // Anti-Blowout Lighting
      float NdotL = dot(N, L);
      float cutoff = uShadowProgression * 0.90; 
      float halfGrad = max(0.01, uGradientWidth * 0.5);
      float litCrescent = smoothstep(cutoff - halfGrad, cutoff + halfGrad, NdotL);

      float wakeTwilightBoost = wakeEnvelope * (1.0 - litCrescent) * 0.35;
      float finalLitCrescent = clamp(litCrescent + wakeTwilightBoost, 0.0, 1.0);

      vec3 sunlitMetallic = mix(richPlanetSurface, vec3(0.92, 0.76, 0.60), 0.26);
      vec3 sunlitTinted = mix(sunlitMetallic, uColorBlueSun, uBlueSolarTint * 0.12);

      vec3 darkHemisphere = mix(uColorDark, richPlanetSurface, uDarkSideAmbient);

      vec3 finalSurface = mix(darkHemisphere, sunlitTinted, finalLitCrescent);

      gl_FragColor = vec4(finalSurface, uOpacity);
    }
  `;

  const ringVertexShader = `
    varying vec2 vRingLocalPos;
    varying vec3 vRingViewPosition;

    void main() {
      vRingLocalPos = position.xy;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vRingViewPosition = -mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const ringFragmentShader = `
    precision highp float;

    varying vec2 vRingLocalPos;
    varying vec3 vRingViewPosition;

    uniform float uTime;
    uniform float uRingWaveSpeed;
    uniform float uRingWaveDensity;

    uniform float uRingPulseSpeed;
    uniform float uRingPulseAmpA;
    uniform float uRingPulseAmpB;
    uniform float uRingPulseAmpC;
    uniform float uRingPulsePhaseOffset;

    uniform float uRingInnerRadius;
    uniform float uRingWidthA;
    uniform float uRingGapAB;
    uniform float uRingWidthB;
    uniform float uRingGapBC;
    uniform float uRingWidthC;
    uniform float uRingEdgeFeather;

    uniform float uOpacityRingA;
    uniform float uOpacityRingB;
    uniform float uOpacityRingC;

    uniform float uRingBanding;
    uniform float uRingBackscatter;
    uniform float uRingContrast;

    uniform float uUmbraStrength;
    uniform float uUmbraAmbientFloor;
    uniform float uShadowAngle;
    uniform float uShadowTaper;
    uniform float uShadowSoftness;
    uniform float uShadowOblateness;

    uniform vec3 uColorRingA;
    uniform vec3 uColorRingB;
    uniform vec3 uColorRingC;
    uniform vec3 uColorRingShine;
    uniform vec3 uColorDarkBody;
    uniform vec3 uColorBlueSun;
    uniform float uBlueSolarTint;
    uniform float uOpacity;

    void main() {
      float r = length(vRingLocalPos);

      float rInnerA = uRingInnerRadius;
      float rOuterA = rInnerA + uRingWidthA;
      float rInnerB = rOuterA + uRingGapAB;
      float rOuterB = rInnerB + uRingWidthB;
      float rInnerC = rOuterB + uRingGapBC;
      float rOuterC = rInnerC + uRingWidthC;

      float f = max(0.001, uRingEdgeFeather);
      if (r < (rInnerA - f) || r > (rOuterC + f)) discard;

      float inRingA = smoothstep(rInnerA - f, rInnerA + f, r) * (1.0 - smoothstep(rOuterA - f, rOuterA + f, r));
      float inRingB = smoothstep(rInnerB - f, rInnerB + f, r) * (1.0 - smoothstep(rOuterB - f, rOuterB + f, r));
      float inRingC = smoothstep(rInnerC - f, rInnerC + f, r) * (1.0 - smoothstep(rOuterC - f, rOuterC + f, r));

      float ringAlphaMask = max(inRingA, max(inRingB, inRingC));
      if (ringAlphaMask <= 0.001) discard;

      float harmonicPitch = log2(max(0.001, r / uRingInnerRadius));

      float harmonicOctaveWave = sin(harmonicPitch * uRingWaveDensity * 6.28318 - uTime * uRingWaveSpeed);
      float harmonicFifthWave  = cos(harmonicPitch * (uRingWaveDensity * 1.50) * 6.28318 + uTime * (uRingWaveSpeed * 0.65));
      float harmonicFourthWave = sin(harmonicPitch * (uRingWaveDensity * 1.3333) * 6.28318 - uTime * uRingWaveSpeed * 1.25);

      float multiStripe = (harmonicOctaveWave * 0.52 + harmonicFifthWave * 0.30 + harmonicFourthWave * 0.18);
      float bandFactor = 1.0 - (multiStripe * uRingBanding);

      float pulseCycle = uTime * uRingPulseSpeed;
      float pulseA = 1.0 + sin(pulseCycle) * uRingPulseAmpA;
      float pulseB = 1.0 + sin(pulseCycle - uRingPulsePhaseOffset) * uRingPulseAmpB;
      float pulseC = 1.0 + sin(pulseCycle - uRingPulsePhaseOffset * 2.0) * uRingPulseAmpC;

      float tA = (r - rInnerA) / max(0.001, uRingWidthA);
      vec3 deepAmber = vec3(0.42, 0.22, 0.08);
      vec3 goldenOchre = vec3(0.85, 0.55, 0.22);
      vec3 brightStripe = vec3(0.98, 0.82, 0.48);
      vec3 burntChestnut = vec3(0.58, 0.28, 0.12);

      vec3 gradA = mix(deepAmber, goldenOchre, smoothstep(0.0, 0.33, tA));
      gradA = mix(gradA, brightStripe, smoothstep(0.33, 0.66, tA));
      gradA = mix(gradA, burntChestnut, smoothstep(0.66, 1.0, tA));
      vec3 colorA = gradA * bandFactor * pulseA;

      float tB = (r - rInnerB) / max(0.001, uRingWidthB);
      vec3 darkChocolate = vec3(0.18, 0.12, 0.09);
      vec3 solarTealSlate = vec3(0.24, 0.35, 0.38);
      vec3 warmOchreMid = vec3(0.72, 0.48, 0.22);

      vec3 gradB = mix(darkChocolate, solarTealSlate, smoothstep(0.0, 0.50, tB));
      gradB = mix(gradB, warmOchreMid, smoothstep(0.50, 1.0, tB));
      vec3 colorB = gradB * bandFactor * pulseB;

      float tC = (r - rInnerC) / max(0.001, uRingWidthC);
      vec3 innerBrownC = vec3(0.35, 0.22, 0.15);
      vec3 outerSlateC = vec3(0.20, 0.24, 0.28);

      vec3 gradC = mix(innerBrownC, outerSlateC, tC);
      vec3 colorC = gradC * bandFactor * pulseC;

      float totalWeight = max(0.0001, inRingA + inRingB + inRingC);
      vec3 baseRingColor = (colorA * inRingA + colorB * inRingB + colorC * inRingC) / totalWeight;
      baseRingColor = pow(baseRingColor, vec3(uRingContrast));

      // Realigned shadow coordinate system: positive angle projects toward right limb
      float cosA = cos(uShadowAngle);
      float sinA = sin(uShadowAngle);
      float axial = vRingLocalPos.x * cosA + vRingLocalPos.y * sinA;
      float lateral = -vRingLocalPos.x * sinA + vRingLocalPos.y * cosA;

      float shadowFactor = 1.0;

      if (axial > 0.0) {
        float distPastTerminator = max(0.0, axial - 1.0);
        float halfWidth = uShadowOblateness * max(0.12, 1.0 - uShadowTaper * distPastTerminator);
        
        float dLateral = abs(lateral);
        float penumbra = max(0.001, uShadowSoftness);

        float edge = smoothstep(halfWidth - penumbra, halfWidth + penumbra, dLateral);
        float axialStart = smoothstep(0.60, 1.0, axial);
        shadowFactor = mix(1.0, edge, axialStart);
      }

      float directLight = mix(1.0 - uUmbraStrength, 1.0, shadowFactor);

      vec3 V = normalize(vRingViewPosition);
      vec3 viewDirFlat = normalize(vec3(V.xy, 0.0));
      float backscatterTerm = pow(max(0.0, dot(viewDirFlat, vec3(-cosA, -sinA, 0.0))), 3.0) * uRingBackscatter;

      vec3 litPortion = baseRingColor * mix(uRingBackscatter, 1.0 + backscatterTerm, directLight);
      litPortion = mix(litPortion, uColorBlueSun, uBlueSolarTint * 0.28 * directLight);

      vec3 shadowAmbient = mix(uColorDarkBody, uColorRingShine, 0.45) * bandFactor * 1.6;
      vec3 shadedRing = mix(shadowAmbient, baseRingColor * uUmbraAmbientFloor, directLight);

      vec3 finalColor = mix(shadedRing, litPortion, directLight);

      float layerAlpha = (inRingA * uOpacityRingA) + (inRingB * uOpacityRingB) + (inRingC * uOpacityRingC);
      layerAlpha *= mix(0.75, 1.0, shadowFactor);

      gl_FragColor = vec4(finalColor, layerAlpha * uOpacity);
    }
  `;

  /* =========================================================================
     SECTION 4: KEYBOARD LISTENERS (WITH EVENT PREVENT-DEFAULT)
     ========================================================================= */

  function setupControls() {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        CONFIG.isFrozen = !CONFIG.isFrozen;
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        CONFIG.simulationSpeed = Math.min(10.0, CONFIG.simulationSpeed + 0.5);
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        CONFIG.simulationSpeed = Math.max(0.01, CONFIG.simulationSpeed - 0.05);
      }
    });
  }

  /* =========================================================================
     SECTION 5: INITIALIZATION ENGINE
     ========================================================================= */

  function computeLightDirView() {
    const lx = -Math.cos(CONFIG.sunScreenAngle);
    const ly = Math.sin(CONFIG.sunScreenAngle);
    const lz = CONFIG.sunForwardTilt;
    return new THREE.Vector3(lx, ly, lz).normalize();
  }

  function init(camera) {
    sceneCamera = camera;

    meshGroup = new THREE.Group();
    meshGroup.renderOrder = -95;

    planetMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      depthTest: true,
      uniforms: {
        uTime:                   { value: 0.0 },
        uLightDirView:           { value: computeLightDirView() },
        uShadowProgression:      { value: CONFIG.shadowProgression },
        uGradientWidth:          { value: CONFIG.gradientWidth },
        uDarkSideAmbient:        { value: CONFIG.darkSideAmbient },
        uLimbDarkening:          { value: CONFIG.limbDarkening },
        uColorSaturation:        { value: CONFIG.colorSaturation },

        uWaveDistortionStrength: { value: CONFIG.waveDistortionStrength },
        uWaveFrequencyLon:       { value: CONFIG.waveFrequencyLon },
        uWaveFrequencyLat:       { value: CONFIG.waveFrequencyLat },

        uPewterWaveFreq:         { value: CONFIG.pewterWaveFreq },
        uPewterWaveOpacity:      { value: CONFIG.pewterWaveOpacity },
        uPewterWaveBlur:         { value: CONFIG.pewterWaveBlur },

        uCordStriationOpacity:   { value: CONFIG.cordStriationOpacity },
        uCordStriationBlur:      { value: CONFIG.cordStriationBlur },

        uVortexCenterScreenX:    { value: CONFIG.vortexCenterScreenX },
        uVortexCenterScreenY:    { value: CONFIG.vortexCenterScreenY },
        uVortexWakeLength:       { value: CONFIG.vortexWakeLength },

        uVortexHaloOffsetX:      { value: CONFIG.vortexHaloOffsetX },
        uVortexHaloOffsetY:      { value: CONFIG.vortexHaloOffsetY },
        uVortexHaloSize:         { value: CONFIG.vortexHaloSize },
        uVortexHaloAspectX:      { value: CONFIG.vortexHaloAspectX },
        uVortexHaloAspectY:      { value: CONFIG.vortexHaloAspectY },
        uVortexHaloFeather:      { value: CONFIG.vortexHaloFeather },
        uVortexTearTaper:        { value: CONFIG.vortexTearTaper },
        uVortexTearSharpen:      { value: CONFIG.vortexTearSharpen },
        uOpacityVortexHalo:      { value: CONFIG.opacityVortexHalo },

        uVortexCoreOffsetX:      { value: CONFIG.vortexCoreOffsetX },
        uVortexCoreOffsetY:      { value: CONFIG.vortexCoreOffsetY },
        uVortexCoreAspectX:      { value: CONFIG.vortexCoreAspectX },
        uVortexCoreAspectY:      { value: CONFIG.vortexCoreAspectY },
        uVortexCoreNotch:        { value: CONFIG.vortexCoreNotch },
        uVortexCoreSize:         { value: CONFIG.vortexCoreSize },
        uVortexCoreSharpen:      { value: CONFIG.vortexCoreSharpen },

        uVortexSquircleOffsetX:    { value: CONFIG.vortexSquircleOffsetX },
        uVortexSquircleOffsetY:    { value: CONFIG.vortexSquircleOffsetY },
        uVortexSquircleSize:       { value: CONFIG.vortexSquircleSize },
        uVortexSquircleAspectX:    { value: CONFIG.vortexSquircleAspectX },
        uVortexSquircleAspectY:    { value: CONFIG.vortexSquircleAspectY },
        uVortexSquircleCurvature:  { value: CONFIG.vortexSquircleCurvature },
        uVortexSquircleRotation:   { value: CONFIG.vortexSquircleRotation },
        uVortexSquircleFeather:    { value: CONFIG.vortexSquircleFeather },
        uOpacityVortexSquircle:    { value: CONFIG.opacityVortexSquircle },
        uColorVortexSquircle:      { value: new THREE.Color(CONFIG.colorVortexSquircle) },

        uExhaustOffsetX:         { value: CONFIG.exhaustOffsetX },
        uExhaustThickness:       { value: CONFIG.exhaustThickness },
        uExhaustSharpness:       { value: CONFIG.exhaustSharpness },
        uExhaustCableSpread:     { value: CONFIG.exhaustCableSpread },

        uBlueSolarTint:          { value: CONFIG.blueSolarTint },

        uColorLit:               { value: new THREE.Color(CONFIG.colorLitCrescent) },
        uColorBelt:              { value: new THREE.Color(CONFIG.colorBelt) },
        uColorBeltPewterDark:    { value: new THREE.Color(CONFIG.colorBeltPewterDark) },
        uColorBeltDeep:          { value: new THREE.Color(CONFIG.colorBeltDeep) },
        uColorVortexCore:        { value: new THREE.Color(CONFIG.colorVortexCore) },
        uColorVortexHalo:        { value: new THREE.Color(CONFIG.colorVortexHalo) },

        uColorExhaustBase:       { value: new THREE.Color(CONFIG.colorExhaustBase) },
        uColorExhaustNorth:      { value: new THREE.Color(CONFIG.colorExhaustNorth) },
        uColorExhaustCenter:     { value: new THREE.Color(CONFIG.colorExhaustCenter) },
        uColorExhaustSouth:      { value: new THREE.Color(CONFIG.colorExhaustSouth) },
        uColorExhaustCore:       { value: new THREE.Color(CONFIG.colorExhaustCore) },

        uColorBandNorth1:        { value: new THREE.Color(CONFIG.colorBandNorth1) },
        uColorBandNorth2:        { value: new THREE.Color(CONFIG.colorBandNorth2) },
        uColorBandNorth3:        { value: new THREE.Color(CONFIG.colorBandNorth3) },
        uColorDark:              { value: new THREE.Color(CONFIG.colorDarkBody) },
        uColorBlueSun:           { value: new THREE.Color(CONFIG.colorBlueSun) },
        uOpacity:                { value: 1.0 }
      },
      vertexShader: planetVertexShader,
      fragmentShader: planetFragmentShader
    });

    const planetGeo = new THREE.SphereGeometry(CONFIG.planetRadius, 64, 64);
    planetMesh = new THREE.Mesh(planetGeo, planetMaterial);
    meshGroup.add(planetMesh);

    ringMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        uTime:                { value: 0.0 },
        uRingWaveSpeed:       { value: CONFIG.ringWaveSpeed },
        uRingWaveDensity:     { value: CONFIG.ringWaveDensity },

        uRingPulseSpeed:       { value: CONFIG.ringPulseSpeed },
        uRingPulseAmpA:        { value: CONFIG.ringPulseAmpA },
        uRingPulseAmpB:        { value: CONFIG.ringPulseAmpB },
        uRingPulseAmpC:        { value: CONFIG.ringPulseAmpC },
        uRingPulsePhaseOffset: { value: CONFIG.ringPulsePhaseOffset },

        uRingInnerRadius:     { value: CONFIG.ringInnerRadius },
        uRingWidthA:          { value: CONFIG.ringWidthA },
        uRingGapAB:           { value: CONFIG.ringGapAB },
        uRingWidthB:          { value: CONFIG.ringWidthB },
        uRingGapBC:           { value: CONFIG.ringGapBC },
        uRingWidthC:          { value: CONFIG.ringWidthC },
        uRingEdgeFeather:     { value: CONFIG.ringEdgeFeather },

        uOpacityRingA:        { value: CONFIG.opacityRingA },
        uOpacityRingB:        { value: CONFIG.opacityRingB },
        uOpacityRingC:        { value: CONFIG.opacityRingC },

        uRingBanding:         { value: CONFIG.ringBanding },
        uRingBackscatter:     { value: CONFIG.ringBackscatter },
        uRingContrast:        { value: CONFIG.ringContrast },

        uUmbraStrength:       { value: CONFIG.umbraStrength },
        uUmbraAmbientFloor:   { value: CONFIG.umbraAmbientFloor },
        uShadowAngle:         { value: CONFIG.shadowAngle },
        uShadowTaper:         { value: CONFIG.shadowTaper },
        uShadowSoftness:      { value: CONFIG.shadowSoftness },
        uShadowOblateness:    { value: CONFIG.shadowOblateness },

        uColorRingA:          { value: new THREE.Color(CONFIG.colorRingA) },
        uColorRingB:          { value: new THREE.Color(CONFIG.colorRingB) },
        uColorRingC:          { value: new THREE.Color(CONFIG.colorRingC) },
        uColorRingShine:      { value: new THREE.Color(CONFIG.colorRingShine) },
        uColorDarkBody:       { value: new THREE.Color(CONFIG.colorDarkBody) },
        uColorBlueSun:        { value: new THREE.Color(CONFIG.colorBlueSun) },
        uBlueSolarTint:       { value: CONFIG.blueSolarTint },
        uOpacity:             { value: CONFIG.opacity }
      },
      vertexShader: ringVertexShader,
      fragmentShader: ringFragmentShader
    });

    const maxR = getRingMaxRadius();
    const ringGeo = new THREE.RingGeometry(CONFIG.ringInnerRadius, maxR, 128, 4);
    ringMesh = new THREE.Mesh(ringGeo, ringMaterial);
    ringMesh.rotation.x = -Math.PI * 0.5;

    meshGroup.add(ringMesh);

    camera.add(meshGroup);
    applyOrientation();
    updatePlacement();
    setupControls();
  }

  function applyOrientation() {
    if (!meshGroup) return;
    meshGroup.rotation.set(CONFIG.axialTiltX, CONFIG.axialTiltY, CONFIG.axialTiltZ);
  }

  function updatePlacement() {
    if (!meshGroup || !sceneCamera) return;
    const { visibleWidth, visibleHeight } = getBounds(sceneCamera);

    const size = visibleHeight * CONFIG.scaleMultiplier;
    meshGroup.scale.set(size, size, size);

    const posX = visibleWidth * CONFIG.screenX;
    basePosY = visibleHeight * CONFIG.screenY;
    meshGroup.position.set(posX, basePosY, -CONFIG.depthDistance);
  }

  function update(delta) {
    if (!sceneCamera || !meshGroup || !planetMaterial || !ringMaterial) return;

    if (delta && !CONFIG.isFrozen) {
      elapsedClock += delta * CONFIG.simulationSpeed;

      planetMaterial.uniforms.uTime.value = elapsedClock;
      ringMaterial.uniforms.uTime.value = elapsedClock;

      if (CONFIG.floatEnabled) {
        const { visibleHeight } = getBounds(sceneCamera);
        const bobOffset = Math.sin(elapsedClock * CONFIG.floatFrequency) * (visibleHeight * CONFIG.floatAmplitude * 0.1);
        meshGroup.position.y = basePosY + bobOffset;
      }
    }
  }

  function onResize() {
    updatePlacement();
  }

  function setWaveDynamics({ speed, density }) {
    if (speed !== undefined && ringMaterial) {
      CONFIG.ringWaveSpeed = speed;
      ringMaterial.uniforms.uRingWaveSpeed.value = speed;
    }
    if (density !== undefined && ringMaterial) {
      CONFIG.ringWaveDensity = density;
      ringMaterial.uniforms.uRingWaveDensity.value = density;
    }
  }

  function setPulseDynamics({ speed, ampA, ampB, ampC, phaseOffset }) {
    if (speed !== undefined && ringMaterial) {
      CONFIG.ringPulseSpeed = speed;
      ringMaterial.uniforms.uRingPulseSpeed.value = speed;
    }
    if (ampA !== undefined && ringMaterial) {
      CONFIG.ringPulseAmpA = ampA;
      ringMaterial.uniforms.uRingPulseAmpA.value = ampA;
    }
    if (ampB !== undefined && ringMaterial) {
      CONFIG.ringPulseAmpB = ampB;
      ringMaterial.uniforms.uRingPulseAmpB.value = ampB;
    }
    if (ampC !== undefined && ringMaterial) {
      CONFIG.ringPulseAmpC = ampC;
      ringMaterial.uniforms.uRingPulseAmpC.value = ampC;
    }
    if (phaseOffset !== undefined && ringMaterial) {
      CONFIG.ringPulsePhaseOffset = phaseOffset;
      ringMaterial.uniforms.uRingPulsePhaseOffset.value = phaseOffset;
    }
  }

  function setBandColors({ band1, band2, band3, ringA, ringB, ringC }) {
    if (band1 && planetMaterial) {
      CONFIG.colorBandNorth1 = band1;
      planetMaterial.uniforms.uColorBandNorth1.value.set(band1);
    }
    if (band2 && planetMaterial) {
      CONFIG.colorBandNorth2 = band2;
      planetMaterial.uniforms.uColorBandNorth2.value.set(band2);
    }
    if (band3 && planetMaterial) {
      CONFIG.colorBandNorth3 = band3;
      planetMaterial.uniforms.uColorBandNorth3.value.set(band3);
    }
    if (ringA && ringMaterial) {
      CONFIG.colorRingA = ringA;
      ringMaterial.uniforms.uColorRingA.value.set(ringA);
    }
    if (ringB && ringMaterial) {
      CONFIG.colorRingB = ringB;
      ringMaterial.uniforms.uColorRingB.value.set(ringB);
    }
    if (ringC && ringMaterial) {
      CONFIG.colorRingC = ringC;
      ringMaterial.uniforms.uColorRingC.value.set(ringC);
    }
  }

  function setShadowDynamics({ softness, taper, angle, oblateness, umbraStrength, ambientFloor }) {
    if (softness !== undefined && ringMaterial) {
      CONFIG.shadowSoftness = softness;
      ringMaterial.uniforms.uShadowSoftness.value = softness;
    }
    if (taper !== undefined && ringMaterial) {
      CONFIG.shadowTaper = taper;
      ringMaterial.uniforms.uShadowTaper.value = taper;
    }
    if (angle !== undefined && ringMaterial) {
      CONFIG.shadowAngle = angle;
      ringMaterial.uniforms.uShadowAngle.value = angle;
    }
    if (oblateness !== undefined && ringMaterial) {
      CONFIG.shadowOblateness = oblateness;
      ringMaterial.uniforms.uShadowOblateness.value = oblateness;
    }
    if (umbraStrength !== undefined && ringMaterial) {
      CONFIG.umbraStrength = umbraStrength;
      ringMaterial.uniforms.uUmbraStrength.value = umbraStrength;
    }
    if (ambientFloor !== undefined && ringMaterial) {
      CONFIG.umbraAmbientFloor = ambientFloor;
      ringMaterial.uniforms.uUmbraAmbientFloor.value = ambientFloor;
    }
  }

  function setPewterStriationControls({ freq, opacity, blur }) {
    if (freq !== undefined && planetMaterial) {
      CONFIG.pewterWaveFreq = freq;
      planetMaterial.uniforms.uPewterWaveFreq.value = freq;
    }
    if (opacity !== undefined && planetMaterial) {
      CONFIG.pewterWaveOpacity = opacity;
      planetMaterial.uniforms.uPewterWaveOpacity.value = opacity;
    }
    if (blur !== undefined && planetMaterial) {
      CONFIG.pewterWaveBlur = blur;
      planetMaterial.uniforms.uPewterWaveBlur.value = blur;
    }
  }

  function setCordStriationControls({ opacity, blur }) {
    if (opacity !== undefined && planetMaterial) {
      CONFIG.cordStriationOpacity = opacity;
      planetMaterial.uniforms.uCordStriationOpacity.value = opacity;
    }
    if (blur !== undefined && planetMaterial) {
      CONFIG.cordStriationBlur = blur;
      planetMaterial.uniforms.uCordStriationBlur.value = blur;
    }
  }

  function setVortexHaloOpacity(val) {
    if (val !== undefined && planetMaterial) {
      CONFIG.opacityVortexHalo = val;
      planetMaterial.uniforms.uOpacityVortexHalo.value = val;
    }
  }

  function setVortexSquircleDynamics({ x, y, size, aspectX, aspectY, curvature, rotation, opacity, color }) {
    if (x !== undefined && planetMaterial) {
      CONFIG.vortexSquircleOffsetX = x;
      planetMaterial.uniforms.uVortexSquircleOffsetX.value = x;
    }
    if (y !== undefined && planetMaterial) {
      CONFIG.vortexSquircleOffsetY = y;
      planetMaterial.uniforms.uVortexSquircleOffsetY.value = y;
    }
    if (size !== undefined && planetMaterial) {
      CONFIG.vortexSquircleSize = size;
      planetMaterial.uniforms.uVortexSquircleSize.value = size;
    }
    if (aspectX !== undefined && planetMaterial) {
      CONFIG.vortexSquircleAspectX = aspectX;
      planetMaterial.uniforms.uVortexSquircleAspectX.value = aspectX;
    }
    if (aspectY !== undefined && planetMaterial) {
      CONFIG.vortexSquircleAspectY = aspectY;
      planetMaterial.uniforms.uVortexSquircleAspectY.value = aspectY;
    }
    if (curvature !== undefined && planetMaterial) {
      CONFIG.vortexSquircleCurvature = curvature;
      planetMaterial.uniforms.uVortexSquircleCurvature.value = curvature;
    }
    if (rotation !== undefined && planetMaterial) {
      CONFIG.vortexSquircleRotation = rotation;
      planetMaterial.uniforms.uVortexSquircleRotation.value = rotation;
    }
    if (opacity !== undefined && planetMaterial) {
      CONFIG.opacityVortexSquircle = opacity;
      planetMaterial.uniforms.uOpacityVortexSquircle.value = opacity;
    }
    if (color && planetMaterial) {
      CONFIG.colorVortexSquircle = color;
      planetMaterial.uniforms.uColorVortexSquircle.value.set(color);
    }
  }

  function setVortexHaloPosition(x, y) {
    if (x !== undefined && planetMaterial) {
      CONFIG.vortexHaloOffsetX = x;
      planetMaterial.uniforms.uVortexHaloOffsetX.value = x;
    }
    if (y !== undefined && planetMaterial) {
      CONFIG.vortexHaloOffsetY = y;
      planetMaterial.uniforms.uVortexHaloOffsetY.value = y;
    }
  }

  function setVortexCorePosition(x, y) {
    if (x !== undefined && planetMaterial) {
      CONFIG.vortexCoreOffsetX = x;
      planetMaterial.uniforms.uVortexCoreOffsetX.value = x;
    }
    if (y !== undefined && planetMaterial) {
      CONFIG.vortexCoreOffsetY = y;
      planetMaterial.uniforms.uVortexCoreOffsetY.value = y;
    }
  }

  function setVortexOffsets({ haloX, haloY, coreX, coreY }) {
    if (haloX !== undefined || haloY !== undefined) {
      setVortexHaloPosition(haloX, haloY);
    }
    if (coreX !== undefined || coreY !== undefined) {
      setVortexCorePosition(coreX, coreY);
    }
  }

  function setDarkSideLighting({ ambientFloor, darkBodyColor }) {
    if (ambientFloor !== undefined && planetMaterial) {
      CONFIG.darkSideAmbient = ambientFloor;
      planetMaterial.uniforms.uDarkSideAmbient.value = ambientFloor;
    }
    if (darkBodyColor && planetMaterial && ringMaterial) {
      CONFIG.colorDarkBody = darkBodyColor;
      planetMaterial.uniforms.uColorDark.value.set(darkBodyColor);
      ringMaterial.uniforms.uColorDarkBody.value.set(darkBodyColor);
    }
  }

  return {
    init,
    update,
    onResize,
    setWaveDynamics,
    setPulseDynamics,
    setBandColors,
    setShadowDynamics,
    setPewterStriationControls,
    setCordStriationControls,
    setVortexHaloOpacity,
    setVortexSquircleDynamics,
    setVortexHaloPosition,
    setVortexCorePosition,
    setVortexOffsets,
    setDarkSideLighting,
    CONFIG
  };
})();