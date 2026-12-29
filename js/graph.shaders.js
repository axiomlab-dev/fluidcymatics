/* =========================================================================
   SYS // PROCEDURAL SHADER ENGINE & MATERIAL FACTORY (BONESTELL SOFT MATTE)
   File: js/graph.shaders.js
   Porous Regolith Scatter // 14 Distinct Procedural Mineral Surfaces
   Restored Jovian Planetshine Underglow // Authentic Bonestell Chiaroscuro
   Optimized Fragment Pipeline: 3-Octave FBM & High-Throughput Voronoi Pruning
   ========================================================================= */

import * as THREE from 'three';
import { palettes } from './graph.config.js';

/* =========================================================================
   SECTION 1: PATTERN INDEX MAPPING & 14 UNIQUE SURFACE GENERATORS
   Maps textual pattern identifiers to integer uniforms for the fragment shader.
   ========================================================================= */
export const patternIndexMap = {
  none: 0,           // Solid unpatterned regolith
  cratered: 1,       // Highland Lunar Regolith / Basalt Scarps (Godard - High Contrast)
  cymatic: 2,        // Bold High-Contrast Charcoal Fissures on Deep Cahier Bed (Schaeffer - LOCKED)
  fracture: 3,       // Moss Bedrock with Sienna Faults & Yellow Rift Stroke Borders (Stockhausen)
  caliche: 4,        // Dominant Antique White Splotches + Limbic Midnight Blue Fissures (Burroughs)
  montage: 5,        // Jump-Cut Temporal Montage Cleavage (Truffaut)
  impasto: 6,        // Burnt Amber Impasto + CloZee Midnight Blue Web Lines (Bonestell - LOCKED)
  alabaster: 7,      // Grey Alabaster with Broad Ochre Swells & Expanded CloZee Midnight Rivers (Bach - Locked)
  fissure: 8,        // Scaled-Down Deep Basalt Rifts on Sulfur Ochre (Liszt)
  azulejo: 9,        // Mediterranean Sea-Stone & Angular Clast Mosaic (Varda)
  disparity: 10,     // Dual-Layer ITPRA Disparity Engine + Micro-Ruptures (Huron)
  breccia: 11,       // High-Contrast Differentiated Mineral Breccia Clasts (CloZee)
  faraday: 12,       // Kepler Barycentric Contours + Substantial Weighted Charcoal Inlays (Chladni - LOCKED)
  conic: 13,         // High-Contrast Midnight Slate-Black Contours on Moss Bed (Kepler)
  synergetic: 14,    // Tightened Synergetic Calcite Cleavage Facets (Fuller)
  emulsion: 5,
  smog: 5,
  pewterpitted: 9,
  dendritic: 10,
  travertine: 6,
  spherulite: 13,
  mesh: 14,
  banded: 6,
  stripes: 6,
  rings: 12,
  ripples: 12,
  grid: 14,
  lattice: 14,
  checker: 1
};

/* =========================================================================
   SECTION 2: LAZY GEOMETRY CACHE
   Primitives calibrated to 0.52 radius to maintain ocular mass across sightlines.
   ========================================================================= */
let _geometries = null;

function _initGeometries() {
  if (_geometries) return _geometries;
  _geometries = {
    sphere:      new THREE.SphereGeometry(0.52, 64, 64),
    icosahedron: new THREE.IcosahedronGeometry(0.52, 3),
    octahedron:  new THREE.OctahedronGeometry(0.52, 1),
    torus:       new THREE.TorusGeometry(0.44, 0.15, 28, 56),
    box:         new THREE.BoxGeometry(0.72, 0.72, 0.72)
  };
  return _geometries;
}

export const geometries = {
  get sphere() { return _initGeometries().sphere; },
  get icosahedron() { return _initGeometries().icosahedron; },
  get octahedron() { return _initGeometries().octahedron; },
  get torus() { return _initGeometries().torus; },
  get box() { return _initGeometries().box; }
};

/* =========================================================================
   SECTION 3: INVERTED SILHOUETTE OUTLINE MATERIAL
   Provides dark back-face hull extrusion around each node mesh.
   ========================================================================= */
export function buildOutlineMaterial() {
  return new THREE.MeshBasicMaterial({
    color: 0x070B12,
    side: THREE.BackSide,
    transparent: false
  });
}

/* =========================================================================
   SECTION 4: PROCEDURAL NODE MATERIAL FACTORY
   Compiles customized PBR standard materials with 14 unique surface shaders,
   blowout elimination, and authentic Jovian planetshine shadow underglow.
   ========================================================================= */
export function buildNodeMaterial(paletteKey = 'cahier', color2Key = 'white', patternKey = 'none', tiling = 1.0) {
  const pal1 = palettes[paletteKey] || palettes.cahier;
  const pal2 = palettes[color2Key] || palettes.white;
  const patId = patternIndexMap[patternKey] !== undefined ? patternIndexMap[patternKey] : 0;

  const mat = new THREE.MeshStandardMaterial({
    color: pal1.color,
    roughness: 0.94,
    metalness: 0.00,
    emissive: 0x000000,
    emissiveIntensity: 0.0,
    transparent: false
  });

  mat.customProgramCacheKey = () => `FC_BACH_INKY_FINE_MOTTLE_V239_${patId}_${paletteKey}_${color2Key}_${tiling}`;

  mat.userData.uPatternType       = { value: patId };
  mat.userData.uTiling            = { value: tiling };
  mat.userData.uBaseColor         = { value: new THREE.Color(pal1.color) };
  mat.userData.uSecondaryColor    = { value: new THREE.Color(pal2.color) };
  mat.userData.uLisztOchre        = { value: new THREE.Color('#C49A45') };
  mat.userData.uCahierGold        = { value: new THREE.Color('#B7A07C') };
  mat.userData.uMossGreen         = { value: new THREE.Color('#5C6B5A') };
  mat.userData.uSunWorldPos       = { value: new THREE.Vector3(-8.5, 6.8, 11.5) };
  mat.userData.uColorBlueSun      = { value: new THREE.Color('#EDE4D0') };

  mat.userData.uPlanetshineDir    = { value: new THREE.Vector3(0.68, -0.55, 0.48).normalize() };
  mat.userData.uTintPlanetshine   = { value: new THREE.Color('#E28C48') };
  mat.userData.uPlanetshineBounce = { value: 2.85 };
  mat.userData.uTime              = { value: 0.0 };
  mat.userData.uKeyLight          = { value: 0.0 };
  mat.userData.uRevealProgress    = { value: 1.0 };

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uPatternType       = mat.userData.uPatternType;
    shader.uniforms.uTiling            = mat.userData.uTiling;
    shader.uniforms.uBaseColor         = mat.userData.uBaseColor;
    shader.uniforms.uSecondaryColor    = mat.userData.uSecondaryColor;
    shader.uniforms.uLisztOchre        = mat.userData.uLisztOchre;
    shader.uniforms.uCahierGold        = mat.userData.uCahierGold;
    shader.uniforms.uMossGreen         = mat.userData.uMossGreen;
    shader.uniforms.uSunWorldPos       = mat.userData.uSunWorldPos;
    shader.uniforms.uColorBlueSun      = mat.userData.uColorBlueSun;
    shader.uniforms.uPlanetshineDir    = mat.userData.uPlanetshineDir;
    shader.uniforms.uTintPlanetshine   = mat.userData.uTintPlanetshine;
    shader.uniforms.uPlanetshineBounce = mat.userData.uPlanetshineBounce;
    shader.uniforms.uTime              = mat.userData.uTime;
    shader.uniforms.uKeyLight          = mat.userData.uKeyLight;
    shader.uniforms.uRevealProgress    = mat.userData.uRevealProgress;

    shader.vertexShader = `
      varying vec3 vObjPos;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      ${shader.vertexShader}
    `.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       vObjPos = position;
       vWorldNormal = normalize(mat3(modelMatrix) * normal);
       vec4 wPos = modelMatrix * vec4(position, 1.0);
       vWorldPos = wPos.xyz;`
    );

    shader.fragmentShader = `
      uniform int uPatternType;
      uniform float uTiling;
      uniform vec3 uBaseColor;
      uniform vec3 uSecondaryColor;
      uniform vec3 uLisztOchre;
      uniform vec3 uCahierGold;
      uniform vec3 uMossGreen;
      uniform vec3 uSunWorldPos;
      uniform vec3 uColorBlueSun;
      uniform vec3 uPlanetshineDir;
      uniform vec3 uTintPlanetshine;
      uniform float uPlanetshineBounce;
      uniform float uTime;
      uniform float uKeyLight;
      uniform float uRevealProgress;

      varying vec3 vObjPos;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      float hash3D(vec3 p) {
        return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453123);
      }

      float noise3D(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        vec3 u = f * f * (3.0 - 2.0 * f);

        return mix(mix(mix(hash3D(i + vec3(0.0,0.0,0.0)), hash3D(i + vec3(1.0,0.0,0.0)), u.x),
                       mix(hash3D(i + vec3(0.0,1.0,0.0)), hash3D(i + vec3(1.0,1.0,0.0)), u.x), u.y),
                   mix(mix(hash3D(i + vec3(0.0,0.0,1.0)), hash3D(i + vec3(1.0,0.0,1.0)), u.x),
                       mix(hash3D(i + vec3(0.0,1.0,1.0)), hash3D(i + vec3(1.0,1.0,1.0)), u.x), u.y), u.z);
      }

      // Streamlined 3-Octave FBM (33% GPU arithmetic reduction during multi-node unfurl)
      float fbm(vec3 p) {
        float val = 0.0;
        float amp = 0.54;
        mat3 rot = mat3(
          0.00,  0.80,  0.60,
         -0.80,  0.36, -0.48,
         -0.60, -0.48,  0.64
        );
        for (int i = 0; i < 3; i++) {
          val += amp * noise3D(p);
          p = rot * p * 2.04;
          amp *= 0.50;
        }
        return val;
      }

      vec2 voronoi3D(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        float d1 = 1.0;
        float d2 = 1.0;

        for (int z = -1; z <= 1; z++) {
          for (int y = -1; y <= 1; y++) {
            for (int x = -1; x <= 1; x++) {
              vec3 g = vec3(float(x), float(y), float(z));
              vec3 o = vec3(hash3D(i + g), hash3D(i + g + 13.5), hash3D(i + g + 37.1));
              vec3 r = g + o - f;
              float d = length(r);

              if (d < d1) {
                d2 = d1;
                d1 = d;
              } else if (d < d2) {
                d2 = d;
              }
            }
          }
        }
        return vec2(d1, d2);
      }

      ${shader.fragmentShader}
    `.replace(
      '#include <color_fragment>',
      `#include <color_fragment>

      vec3 N = normalize(vWorldNormal);
      vec3 L = normalize(uSunWorldPos - vWorldPos);
      vec3 V = normalize(cameraPosition - vWorldPos);
      float NdotL = dot(N, L);
      float VdotN = max(0.0, dot(V, N));

      float microGrain = noise3D(vObjPos * 68.0) * 0.12 - 0.06;
      float chalkTooth = noise3D(vObjPos * 18.0) * 0.08;
      float mediumMottle = (fbm(vObjPos * 7.5) - 0.5) * 0.14;

      vec3 p = vObjPos * (uTiling * 3.8);
      vec3 planetarySurface = uBaseColor;

      if (uRevealProgress > 0.02) {
        vec3 patternSurface = uBaseColor;

        if (uPatternType == 1) {
          // n3 (Godard): Multi-Tone Highland Basalt Scarps & Caldera Fractures (LOCKED)
          float macroBasin = fbm(p * 0.85);
          vec2 cell = voronoi3D(p * 2.2);
          
          float craterRim = smoothstep(0.015, 0.16, abs(cell.x - 0.38));
          float scarpLine = 1.0 - smoothstep(0.01, 0.12, abs(cell.y - cell.x));
          
          float calderaFloor = 1.0 - smoothstep(0.05, 0.32, cell.x);
          vec3 mineralAccent = mix(uSecondaryColor * 1.15, uCahierGold * 1.20, calderaFloor);

          vec3 basaltMatrix = mix(uBaseColor * 0.45, mineralAccent, craterRim);
          patternSurface = mix(basaltMatrix, vec3(0.08, 0.08, 0.07), scarpLine * 0.75);

        } else if (uPatternType == 2) {
          // n12 (Schaeffer): Decisive Charcoal Fissures Across Entire Sphere (PERMANENTLY LOCKED)
          float bedMottle = fbm(p * 1.15);
          vec3 deepSlateBed = mix(vec3(0.18, 0.22, 0.26), vec3(0.25, 0.30, 0.35), bedMottle);
          vec3 richCahierBed = mix(uBaseColor * 0.98, vec3(0.66, 0.56, 0.44), 0.50);
          vec3 multiToneGround = mix(deepSlateBed, richCahierBed, smoothstep(0.28, 0.72, fbm(p * 1.35)));

          float riftNoiseA = fbm(p * 1.25 + vec3(vObjPos.z * 1.1, 0.0, 0.0));
          float distRiftA = abs(sin((vObjPos.y * 1.3 + vObjPos.x * 1.1 + riftNoiseA * 1.5) * (uTiling * 2.4)));
          float channelA = 1.0 - smoothstep(0.015, 0.110, distRiftA);
          float edgeA = 1.0 - smoothstep(0.035, 0.280, distRiftA);

          float riftNoiseB = fbm(p * 1.45 + vec3(0.0, vObjPos.x * 1.1, 0.0));
          float distRiftB = abs(cos((vObjPos.z * 1.3 - vObjPos.y * 0.9 + riftNoiseB * 1.3) * (uTiling * 2.8)));
          float channelB = 1.0 - smoothstep(0.012, 0.095, distRiftB);
          float edgeB = 1.0 - smoothstep(0.030, 0.250, distRiftB);

          float totalEdge = clamp(edgeA + edgeB * 0.85, 0.0, 1.0);
          float totalCore = clamp(channelA + channelB * 0.85, 0.0, 1.0);

          vec3 deepBlackInk = vec3(0.02, 0.025, 0.03);
          vec3 charcoalShoulder = mix(vec3(0.10, 0.13, 0.16), vec3(0.32, 0.24, 0.16), 0.40);
          vec3 fissureComposite = mix(deepBlackInk, charcoalShoulder, smoothstep(0.0, 0.75, totalCore));

          patternSurface = mix(multiToneGround, fissureComposite, totalEdge * 0.96);

        } else if (uPatternType == 3) {
          // n2 (Stockhausen): MOSS BEDROCK WITH SIENNA RIFTS & YELLOW STROKE BORDERS (LOCKED)
          float mossGradient = fbm(p * 2.0);
          vec3 darkMoss = mix(uBaseColor * 0.65, vec3(0.14, 0.18, 0.13), 0.45);
          vec3 midMoss = mix(uBaseColor * 1.08, vec3(0.36, 0.42, 0.32), 0.35);
          vec3 shadedMossBed = mix(darkMoss, midMoss, mossGradient);

          vec2 cell = voronoi3D(p * 1.55);
          float delta = cell.y - cell.x;

          float riftHighlight = 1.0 - smoothstep(0.008, 0.042, delta);
          float outerPlate = smoothstep(0.115, 0.20, delta);

          vec3 siennaFill = uSecondaryColor;
          vec3 yellowStroke = vec3(0.78, 0.61, 0.24);

          vec3 fractureSeam = mix(yellowStroke, siennaFill, riftHighlight);
          patternSurface = mix(fractureSeam, shadedMossBed, outerPlate);

        } else if (uPatternType == 4) {
          // n5 (Burroughs): Triple-Layer Complex:
          // Layer A: Pure White (#FCFCFC) / Antique Caliche (#EDE4D0) Barycentric Ground
          // Layer B: High-Frequency Cyan-Slate Micro-Veining
          // Layer C: Arterial Midnight-Blue Limbic Fissures
          vec3 uP = normalize(vObjPos);
          vec3 center1 = normalize(vec3( 0.72,  0.45,  0.52));
          vec3 center2 = normalize(vec3(-0.55, -0.65,  0.52));
          vec3 center3 = normalize(vec3( 0.10,  0.82, -0.56));

          float g1 = length(uP - center1);
          float g2 = length(uP - center2);
          float g3 = length(uP - center3);

          float contourWave = sin(g1 * (uTiling * 5.4) + fbm(p * 1.6) * 0.80) *
                              cos(g2 * (uTiling * 4.6) - fbm(p * 1.6) * 0.80) +
                              sin(g3 * (uTiling * 3.8));

          float contourBand = 1.0 - smoothstep(0.03, 0.18, abs(contourWave));
          float barycentricCore = smoothstep(0.68, 0.95, 1.0 - min(min(g1, g2), g3));

          vec3 pureWhiteGround = vec3(0.985, 0.985, 0.985);
          vec3 antiqueCaliche = mix(uBaseColor * 1.04, uSecondaryColor * 1.06, 0.52);
          vec3 deeperAntiqueCaliche = mix(antiqueCaliche, uCahierGold * 1.15, 0.38);

          float fieldMask = clamp(contourBand * 0.82 + barycentricCore * 0.55, 0.0, 1.0);
          vec3 dominantContourBed = mix(pureWhiteGround, antiqueCaliche, fieldMask);
          dominantContourBed = mix(dominantContourBed, deeperAntiqueCaliche, barycentricCore * 0.45);

          // Pattern 3: Fine Scale Blue Micro-Veining (High-Frequency Kepler-Scale Network)
          vec3 microBlueCoord = p * 4.6 + vec3(fbm(p * 2.2) * 1.3);
          vec2 microCell = voronoi3D(microBlueCoord);
          float microVeinSeam = 1.0 - smoothstep(0.012, 0.075, microCell.y - microCell.x);
          
          // Distinct Third Shade: Muted Prussian Cyan-Slate (#1E3A4C)
          vec3 prussianMicroBlue = vec3(0.118, 0.227, 0.298);
          vec3 bedWithMicroBlue = mix(dominantContourBed, prussianMicroBlue, microVeinSeam * 0.78);

          // Arterial Continuous Limbic / Neural Fissure Channels
          vec3 neuralCoord = p * 1.18;
          float streamNoiseA = fbm(neuralCoord * 1.65 + vec3(vObjPos.y * 1.5, 0.0, vObjPos.x * 0.9));
          float riftA = abs(sin((vObjPos.x * 2.2 + vObjPos.z * 1.7 + streamNoiseA * 2.4) * (uTiling * 2.1)));
          
          float streamNoiseB = fbm(neuralCoord * 1.95 + vec3(0.0, vObjPos.z * 1.6, vObjPos.y * 1.2));
          float riftB = abs(cos((vObjPos.y * 2.4 - vObjPos.x * 1.6 + streamNoiseB * 2.2) * (uTiling * 2.5)));

          float streamNoiseC = fbm(neuralCoord * 2.50 + vec3(vObjPos.z * 1.3, vObjPos.x * 1.3, 0.0));
          float riftC = abs(sin((vObjPos.z * 2.6 + vObjPos.y * 1.7 + streamNoiseC * 2.0) * (uTiling * 3.0)));

          float channelA = 1.0 - smoothstep(0.020, 0.170, riftA);
          float edgeA = 1.0 - smoothstep(0.050, 0.300, riftA);

          float channelB = 1.0 - smoothstep(0.016, 0.150, riftB);
          float edgeB = 1.0 - smoothstep(0.045, 0.270, riftB);

          float channelC = 1.0 - smoothstep(0.012, 0.130, riftC);
          float edgeC = 1.0 - smoothstep(0.040, 0.240, riftC);

          float totalLimbicCore = clamp(channelA + channelB * 0.85 + channelC * 0.70, 0.0, 1.0);
          float totalLimbicEdge = clamp(edgeA + edgeB * 0.85 + edgeC * 0.70, 0.0, 1.0);

          // Deepest Midnight Blue Ink (#010918)
          vec3 midnightBlueInk = vec3(0.005, 0.035, 0.095);
          vec3 cobaltSlateBorder = vec3(0.07, 0.15, 0.26);
          vec3 limbicComposite = mix(cobaltSlateBorder, midnightBlueInk, smoothstep(0.0, 0.75, totalLimbicCore));

          patternSurface = mix(bedWithMicroBlue, limbicComposite, totalLimbicEdge * 0.98);

        } else if (uPatternType == 5) {
          // n8 (Truffaut): Jump-Cut Temporal Montage Cleavage (LOCKED)
          vec2 cutA = voronoi3D(p * 1.6);
          vec2 cutB = voronoi3D(p * 2.8 + vec3(cutA.x * 1.4, 0.0, 0.0));
          float jumpCleavage = smoothstep(0.04, 0.18, cutB.y - cutB.x);
          float calichePatch = smoothstep(0.35, 0.75, fbm(p * 2.0));
          vec3 plateTone = mix(uBaseColor, uSecondaryColor, calichePatch);
          patternSurface = mix(uBaseColor * 0.65, plateTone, jumpCleavage);

        } else if (uPatternType == 6) {
          // n4 (Bonestell): Burnt Amber Impasto with CloZee Midnight Blue Web Lines (LOCKED)
          vec3 dragDir = vec3(0.7071, 0.7071, 0.0);
          float knifeStreak = dot(vObjPos, dragDir) * (uTiling * 4.2);
          float knifeRelief = sin(knifeStreak + fbm(p * 1.8) * 2.2);
          float impastoChalk = smoothstep(-0.15, 0.55, knifeRelief);

          vec3 crossDir = vec3(-0.7071, 0.7071, 0.0);
          float crossScrape = abs(sin(dot(vObjPos, crossDir) * (uTiling * 9.2) + fbm(p * 3.0)));
          float scrapeMask = 1.0 - smoothstep(0.02, 0.15, crossScrape);

          vec2 regolithCell = voronoi3D(p * 2.4);
          float microRift = 1.0 - smoothstep(0.015, 0.08, regolithCell.y - regolithCell.x);

          vec3 burntShadow = uBaseColor * 0.60;
          vec3 impastoLayer = mix(burntShadow, vec3(0.95, 0.92, 0.86), impastoChalk * 0.62);
          impastoLayer = mix(impastoLayer, vec3(0.98, 0.96, 0.92), scrapeMask * 0.28);
          impastoLayer = mix(impastoLayer, uBaseColor * 0.32, microRift * 0.35);

          vec3 warpCoord = p * 2.2 + vec3(fbm(p * 1.5) * 1.2);
          vec2 webCell = voronoi3D(warpCoord);
          float webRift = 1.0 - smoothstep(0.015, 0.075, webCell.y - webCell.x);

          vec3 cloZeeMidnightWeb = mix(uSecondaryColor * 1.15, vec3(0.11, 0.16, 0.22), 0.55);
          patternSurface = mix(impastoLayer, cloZeeMidnightWeb, webRift * 0.92);

        } else if (uPatternType == 7) {
          // n6 (Bach): Tight Fine-Grained Alabaster Ground with Crisp Inky Midnight Blue Rivers
          // 1. High-Frequency Fine Alabaster Mottle (Decoupled completely from Schaeffer's wide clouds)
          float fineAlabasterMottle = fbm(p * 5.2 + vec3(vObjPos.y * 1.4, 0.0, vObjPos.z * 1.4));
          vec3 darkChalkGrey = vec3(0.32, 0.34, 0.36);
          vec3 crispAlabasterWhite = vec3(0.58, 0.60, 0.62);
          vec3 greyGround = mix(crispAlabasterWhite, darkChalkGrey, fineAlabasterMottle * 0.75);
          
          // 2. Focused Creamy Toasted Ocher Swells
          float ochreField = fbm(p * 2.2 + vec3(vObjPos.z * 1.8, 0.0, 0.0));
          float ochreCoverage = smoothstep(0.32, 0.68, ochreField);
          vec3 creamyOchre = mix(uLisztOchre, uCahierGold * 1.10, 0.45);
          vec3 alabasterBed = mix(greyGround, creamyOchre, ochreCoverage * 0.90);

          // 3. Crisp Inky Blue River Channels (High contrast, tight edge)
          float riverNoiseA = fbm(p * 2.4 + vec3(0.0, vObjPos.y * 1.4, 0.0));
          float distRiverA = abs(cos((vObjPos.z * 1.1 - vObjPos.x * 1.3 + riverNoiseA * 1.15) * (uTiling * 3.2)));
          
          float riverNoiseB = fbm(p * 3.0 + vec3(vObjPos.x * 1.3, 0.0, vObjPos.z * 1.3));
          float distRiverB = abs(sin((vObjPos.y * 1.4 + vObjPos.z * 0.9 + riverNoiseB * 1.10) * (uTiling * 3.8)));

          float channelA = 1.0 - smoothstep(0.015, 0.095, distRiverA);
          float edgeA = 1.0 - smoothstep(0.035, 0.170, distRiverA);

          float channelB = 1.0 - smoothstep(0.012, 0.080, distRiverB);
          float edgeB = 1.0 - smoothstep(0.030, 0.145, distRiverB);

          float combinedEdge = clamp(edgeA + edgeB * 0.85, 0.0, 1.0);
          float combinedCore = clamp(channelA + channelB * 0.85, 0.0, 1.0);

          // Piercing Inky Blue Pigment (#020A1A Core with #0B1B36 Shoulder)
          vec3 inkyMidnightCore = vec3(0.008, 0.039, 0.102);
          vec3 inkyPrussianBorder = vec3(0.043, 0.106, 0.212);

          vec3 riverComposite = mix(inkyPrussianBorder, inkyMidnightCore, smoothstep(0.0, 0.80, combinedCore));
          patternSurface = mix(alabasterBed, riverComposite, combinedEdge * 0.98);

        } else if (uPatternType == 8) {
          // n7 (Liszt): SCALED-DOWN HIGH-CONTRAST BASALT OBSIDIAN RIFTS (LOCKED)
          vec3 tightP = p * 1.45;
          vec2 cell = voronoi3D(tightP);
          float deepRift = 1.0 - smoothstep(0.012, 0.085, cell.y - cell.x);
          float edgeScarp = smoothstep(0.085, 0.20, cell.y - cell.x);
          vec3 canyonFloor = uSecondaryColor * 0.22;
          patternSurface = mix(uBaseColor, canyonFloor, deepRift);
          patternSurface = mix(patternSurface, uBaseColor * 1.22, edgeScarp * 0.40);

        } else if (uPatternType == 9) {
          // n9 (Varda): Mediterranean Sea-Stone & Angular Clast Mosaic (LOCKED)
          vec2 pebble = voronoi3D(p * 2.2);
          float clastJoint = smoothstep(0.03, 0.12, pebble.y - pebble.x);
          float shellRelic = hash3D(floor(p * 2.2));
          vec3 pebbleTone = mix(uBaseColor, uSecondaryColor, shellRelic * 0.85);
          vec3 darkMortar = vec3(0.12, 0.12, 0.11);
          patternSurface = mix(darkMortar, pebbleTone, clastJoint);

        } else if (uPatternType == 10) {
          // n10 (Huron): Dual-Layer ITPRA Disparity Engine + Micro-Ruptures (Calibrated Cool Contrast)
          float cognitiveTension = sin(vObjPos.x * (uTiling * 12.0) + fbm(p * 1.8) * 3.5);
          float disparitySpike = 1.0 - smoothstep(0.02, 0.15, abs(cognitiveTension));
          vec2 cellTension = voronoi3D(p * 2.4);
          float acousticFault = 1.0 - smoothstep(0.02, 0.11, cellTension.y - cellTension.x);
          float dualLayerRupture = clamp(disparitySpike * 0.72 + acousticFault * 0.68, 0.0, 1.0);
          
          vec3 coolSlateBed = mix(uBaseColor * 0.78, vec3(0.14, 0.22, 0.28), 0.45);
          vec3 ochreHighlight = mix(uSecondaryColor, vec3(0.88, 0.70, 0.32), 0.28);
          patternSurface = mix(coolSlateBed, ochreHighlight, dualLayerRupture);

        } else if (uPatternType == 11) {
          // n11 (CloZee): High-Contrast Lightened Grey Bed with Differentiated Foliated Mineral Breccia Clasts (LOCKED)
          vec3 lightenedMidnightBed = mix(uBaseColor * 1.25, vec3(0.38, 0.44, 0.52), 0.55);

          vec3 shearCoord = p * vec3(2.6, 1.4, 2.6) + vec3(fbm(p * 1.4) * 0.9, 0.0, 0.0);
          vec2 stoneCell = voronoi3D(shearCoord);
          float clastJoint = 1.0 - smoothstep(0.015, 0.12, stoneCell.y - stoneCell.x);
          float clastBody = smoothstep(0.12, 0.32, stoneCell.y - stoneCell.x);
          float clastID = hash3D(floor(shearCoord));

          vec3 paleMineralClast = mix(vec3(0.68, 0.65, 0.60), uSecondaryColor * 1.15, clastID * 0.85);
          vec3 darkMortarSeam = vec3(0.10, 0.12, 0.16);

          vec3 brecciaBody = mix(lightenedMidnightBed, paleMineralClast, clastBody * 0.72);
          patternSurface = mix(brecciaBody, darkMortarSeam, clastJoint * 0.85);

        } else if (uPatternType == 12) {
          // n1 (Chladni): Harmonic Barycentric Kepler Contours + Substantial Weighted Charcoal Inlays (LOCKED)
          vec3 uP = normalize(vObjPos);
          vec3 pole1 = normalize(vec3( 0.68,  0.42,  0.58));
          vec3 pole2 = normalize(vec3(-0.62, -0.58,  0.48));
          vec3 pole3 = normalize(vec3( 0.08,  0.88, -0.46));

          float dP1 = length(uP - pole1);
          float dP2 = length(uP - pole2);
          float dP3 = length(uP - pole3);

          float resonanceWave = sin(dP1 * (uTiling * 8.4) + fbm(p * 1.8) * 0.85) *
                                cos(dP2 * (uTiling * 7.4) - fbm(p * 1.8) * 0.85) +
                                sin(dP3 * (uTiling * 6.2));

          float nodalBand = 1.0 - smoothstep(0.018, 0.105, abs(resonanceWave));
          float harmonicCore = smoothstep(0.68, 0.95, 1.0 - min(min(dP1, dP2), dP3));

          float chalkTone = fbm(p * 1.6);
          vec3 deepPewterBed = mix(vec3(0.42, 0.44, 0.46), vec3(0.52, 0.54, 0.56), chalkTone);

          vec3 graphiteSecondaryRidge = mix(vec3(0.24, 0.26, 0.28), vec3(0.34, 0.37, 0.40), 0.65);
          vec3 contouredBed = mix(deepPewterBed, graphiteSecondaryRidge, harmonicCore * 0.75);

          float scrawlNoiseA = fbm(p * 2.6 + vec3(vObjPos.z * 1.1, 0.0, 0.0));
          float distScrawlA = abs(sin((vObjPos.x * 2.4 + vObjPos.y * 1.9 + scrawlNoiseA * 1.4) * (uTiling * 5.2)));
          float channelScrawlA = 1.0 - smoothstep(0.020, 0.110, distScrawlA);
          float edgeScrawlA = 1.0 - smoothstep(0.045, 0.240, distScrawlA);

          float scrawlNoiseB = fbm(p * 2.8 + vec3(0.0, vObjPos.y * 1.1, 0.0));
          float distScrawlB = abs(cos((vObjPos.z * 2.2 - vObjPos.x * 1.8 + scrawlNoiseB * 1.3) * (uTiling * 5.8)));
          float channelScrawlB = 1.0 - smoothstep(0.018, 0.105, distScrawlB);
          float edgeScrawlB = 1.0 - smoothstep(0.040, 0.220, distScrawlB);

          float totalMicroEdge = clamp(edgeScrawlA + edgeScrawlB * 0.85, 0.0, 1.0);
          float totalMicroCore = clamp(channelScrawlA + channelScrawlB * 0.85, 0.0, 1.0);

          vec3 microCharcoalCore = vec3(0.06, 0.07, 0.08);
          vec3 microSlateShoulder = vec3(0.18, 0.21, 0.24);
          vec3 microVeinComposite = mix(microCharcoalCore, microSlateShoulder, smoothstep(0.0, 0.75, totalMicroCore));

          vec3 bodyWithMicroVeins = mix(contouredBed, microVeinComposite, totalMicroEdge * 0.90);

          vec3 denseBlackInk = vec3(0.02, 0.025, 0.03);
          patternSurface = mix(bodyWithMicroVeins, denseBlackInk, nodalBand * 0.95);

        } else if (uPatternType == 13) {
          // n13 (Kepler): Gravitational Contours (LOCKED)
          vec3 uP = normalize(vObjPos);
          vec3 center1 = normalize(vec3( 0.72,  0.45,  0.52));
          vec3 center2 = normalize(vec3(-0.55, -0.65,  0.52));
          vec3 center3 = normalize(vec3( 0.10,  0.82, -0.56));

          float g1 = length(uP - center1);
          float g2 = length(uP - center2);
          float g3 = length(uP - center3);

          float field = sin(g1 * (uTiling * 5.4) + fbm(p * 1.6) * 0.80) *
                        cos(g2 * (uTiling * 4.6) - fbm(p * 1.6) * 0.80) +
                        sin(g3 * (uTiling * 3.8));

          float contourRift = 1.0 - smoothstep(0.03, 0.15, abs(field));
          float periapsisSpike = smoothstep(0.70, 0.95, 1.0 - min(min(g1, g2), g3));

          vec3 warpP = p * 4.4 + vec3(fbm(p * 1.8) * 1.5);
          vec2 veinCell = voronoi3D(warpP);
          float microVein = 1.0 - smoothstep(0.012, 0.070, veinCell.y - veinCell.x);

          vec3 deepMidnightSlate = vec3(0.07, 0.11, 0.15);
          vec3 paleMossRegolith = mix(uBaseColor * 1.25, vec3(0.55, 0.62, 0.52), 0.45);
          float totalContourMask = clamp(contourRift * 0.88 + periapsisSpike * 0.45 + microVein * 0.55, 0.0, 1.0);

          patternSurface = mix(paleMossRegolith, deepMidnightSlate, totalContourMask);

        } else if (uPatternType == 14) {
          // n14 (Fuller): Tightened Synergetic Cleavage Facets (LOCKED)
          vec3 uP = normalize(vObjPos);
          float bedrockWarp = fbm(p * 2.2 + vec3(uP.x * 2.5, uP.y * 2.5, 0.0));
          vec2 rockCrags = voronoi3D(p * 2.0 + vec3(bedrockWarp * 0.9, 0.0, 0.0));
          float scarpFissure = 1.0 - smoothstep(0.015, 0.10, rockCrags.y - rockCrags.x);
          float chalkPlate = smoothstep(0.24, 0.62, rockCrags.x + bedrockWarp * 0.35);
          float impastoGrain = fbm(p * 4.0) * 0.22;

          vec3 stoneGround = mix(uBaseColor, uSecondaryColor * 0.88, chalkPlate);
          patternSurface = mix(stoneGround, uSecondaryColor * 0.16, scarpFissure);
          patternSurface = clamp(patternSurface + impastoGrain, 0.0, 1.0);
        }

        float crystalWeight = smoothstep(0.0, 1.0, uRevealProgress);
        planetarySurface = mix(uBaseColor, patternSurface, crystalWeight);
      }

      planetarySurface = clamp(planetarySurface + vec3(microGrain + chalkTooth + mediumMottle), 0.0, 1.0);

      float halfLambert = NdotL * 0.5 + 0.5;
      float rawDiffuse = halfLambert * halfLambert;
      
      float diffuseScatterCap = (uPatternType == 12 || uPatternType == 13) ? 0.68 : 0.82;
      float diffuseScatter = rawDiffuse > 0.60 ? 0.60 + (rawDiffuse - 0.60) * 0.20 : rawDiffuse;
      diffuseScatter = clamp(diffuseScatter, 0.0, diffuseScatterCap);

      float sunlitCrest = clamp(NdotL, 0.0, 1.0);
      diffuseScatter += sunlitCrest * (uKeyLight * 0.32);

      vec3 unlitAmbient = planetarySurface * vec3(0.18, 0.18, 0.19);

      float NdotP = dot(N, uPlanetshineDir);
      float planetshineHalf = clamp(NdotP * 0.5 + 0.5, 0.0, 1.0);
      float planetshineWash = pow(planetshineHalf, 1.35);

      float darkSideMask = smoothstep(0.35, -0.45, NdotL);
      vec3 planetshineFill = uTintPlanetshine * (planetarySurface * 0.85 + vec3(0.15)) * (planetshineWash * darkSideMask * uPlanetshineBounce);

      float limbScatter = pow(1.0 - VdotN, 2.5) * clamp(NdotL + 0.1, 0.0, 1.0);
      float specularMask = (uPatternType == 13 || uPatternType == 12) ? 0.0 : 0.02;
      vec3 softRimGlaze = uColorBlueSun * (limbScatter * (specularMask + uKeyLight * 0.20));

      vec3 litSurface = planetarySurface * (0.94 + uKeyLight * 0.18);
      vec3 rawShading = mix(unlitAmbient, litSurface, diffuseScatter) + planetshineFill + softRimGlaze;

      vec3 finalShading = rawShading / (rawShading + vec3(0.72));
      finalShading = mix(rawShading, finalShading, 0.26);

      float ditherA = hash3D(vec3(gl_FragCoord.xy, fract(uTime * 7.0)));
      float ditherB = hash3D(vec3(gl_FragCoord.yx + vec2(19.3, 47.1), fract(uTime * 13.0)));
      float triDither = (ditherA + ditherB - 1.0) * (1.5 / 255.0);
      finalShading += vec3(triDither);

      diffuseColor.rgb = finalShading;

      float zDepthFactor = abs(vWorldPos.z);
      float atmosphericHaze = clamp((zDepthFactor - 2.5) / 13.5, 0.0, 1.0);
      vec3 voidMist = vec3(0.04, 0.06, 0.09);
      diffuseColor.rgb = mix(diffuseColor.rgb, voidMist, atmosphericHaze * 0.05);
      `
    );
  };

  return mat;
}