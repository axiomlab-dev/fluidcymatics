/* =========================================================================
   SYS // 2.5D BONESTELL PROSCENIUM BILLBOARD ENGINE
   File: js/graph.proscenium.js
   Titan Foreground Silhouette // Synchronous Solar Modulation
   Stable Camera Billboard // Clean WebGL Buffer Disposal
   Render Ordering: Absolute Foreground Proscenium (Covers All Graph Elements)
   ========================================================================= */

import * as THREE from 'three';
import { SOLAR_CORE } from './graph.sun.js';

export const TITAN_MATTE = {
  // Distance from camera along the negative Z axis
  depthDistance: 22.0,
  mesh: null,
  material: null,
  camera: null,
  baseColor: null,

  /* =========================================================================
     SECTION 1: PULSE & LUMINANCE CONFIGURATION
     Controls the synchronous solar illumination wave across the rock crags.
     ========================================================================= */
  CONFIG: {
    // Pulse Depth Modulation
    // 0.0 = Muted / completely stationary terrain light.
    // 0.38 = Subtle, atmospheric ground plane respiration.
    // Higher number (e.g. 1.40) = Intense, dramatic illumination flare.
    pulseDepth: 0.40,

    // Base resting RGB tone (Warm earthen sandstone baseline)
    baseR: 1.0,
    baseG: 0.98,
    baseB: 0.95,

    // Crest tint: Calibrated solar flare highlights
    // Balanced ice-teal crest prevents rock shadows from turning bruised or muddy
    pulseR: 1.04,
    pulseG: 1.10,
    pulseB: 1.16,

    // Animation Speed Override:
    // null = Automatically synchronizes with SOLAR_CORE pulse speed.
    // Number (e.g. 1.5) = Forces independent speed. HIGHER = faster flash.
    speedOverride: null
  },

  /* =========================================================================
     SECTION 2: FRUSTUM BOUNDS CALCULATION
     Measures visible width and height at depthDistance (22.0 units) to fit
     the silhouette billboard flush across the lower viewport band.
     ========================================================================= */
  getBounds() {
    this.camera.updateMatrixWorld(true);
    this.camera.updateProjectionMatrix();
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const visibleHeight = 2 * Math.tan(vFov / 2) * this.depthDistance;
    const visibleWidth = visibleHeight * this.camera.aspect;
    return { visibleWidth, visibleHeight };
  },

  /* =========================================================================
     SECTION 2.1: DYNAMIC FOOTER OFFSET & PROSCENIUM GEOMETRY SIZING
     Evaluates live footer element height and preserves panoramic aspect ratio.
     ========================================================================= */
  getFooterHeightPx() {
    const footerEl = document.getElementById('ui-footer') || document.querySelector('footer');
    if (footerEl) {
      const rect = footerEl.getBoundingClientRect();
      if (rect.height > 0) return rect.height;
    }
    // Fallback baseline for desktop / mobile if DOM read is zero
    return window.innerWidth <= 768 ? 36 : 54;
  },

  calculateGeometryDimensions(visibleWidth, visibleHeight) {
    // Height allocation: 40% of viewport frustum height
    const matteHeight = visibleHeight * 0.40;

    // Titan matte native panoramic aspect ratio (21:9 / ~2.333:1)
    const nativeAspect = 2.333;
    const aspectWidth = matteHeight * nativeAspect;

    // Ensure billboard always covers visible width completely without narrow aspect shrinkage
    const matteWidth = Math.max(visibleWidth * 1.05, aspectWidth);

    return { matteWidth, matteHeight };
  },

  /* =========================================================================
     SECTION 3: INITIALIZATION & BILLBOARD ASSEMBLY
     ========================================================================= */
  init(camera) {
    this.camera = camera;
    if (!this.camera) return;

    const bounds = this.getBounds();
    const visibleWidth = bounds.visibleWidth;
    const visibleHeight = bounds.visibleHeight;
    const { matteWidth, matteHeight } = this.calculateGeometryDimensions(visibleWidth, visibleHeight);

    const textureLoader = new THREE.TextureLoader();
    const diffuseMap = textureLoader.load('assets/bonestell-titan-matte.png', (tex) => {
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      if (this.material) {
        this.material.map = tex;
        this.material.needsUpdate = true;
      }
    });

    this.baseColor = new THREE.Color(this.CONFIG.baseR, this.CONFIG.baseG, this.CONFIG.baseB);

    // depthTest: false & renderOrder: 200 guarantee this plane stamps over
    // the 3D graph, occluding any node or line that dips below the ridge.
    this.material = new THREE.MeshBasicMaterial({
      map: diffuseMap,
      color: this.baseColor.clone(),
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide
    });

    const geo = new THREE.PlaneGeometry(matteWidth, matteHeight);
    this.mesh = new THREE.Mesh(geo, this.material);
    
    // Stamped on top of graph (renderOrder 100)
    this.mesh.renderOrder = 200;

    // Anchor precisely flush above footer band across desktop and mobile
    const footerHeightPx = this.getFooterHeightPx();
    const footerOffset = (footerHeightPx / window.innerHeight) * visibleHeight;
    const yAnchor = -(visibleHeight / 2) + (matteHeight / 2) + footerOffset;
    this.mesh.position.set(0, yAnchor, -this.depthDistance);

    this.camera.add(this.mesh);
    this.setupCalibrationUI();
  },

  /* =========================================================================
     SECTION 4: SYNCHRONOUS SOLAR BREATHING (UPDATE LOOP)
     ========================================================================= */
  update(delta) {
    if (!this.material) return;

    let speed = 0.8;
    if (this.CONFIG.speedOverride !== null) {
      speed = this.CONFIG.speedOverride;
    } else if (SOLAR_CORE && SOLAR_CORE.CONFIG && SOLAR_CORE.CONFIG.pulseSpeed2) {
      speed = SOLAR_CORE.CONFIG.pulseSpeed2;
    }

    const depth = this.CONFIG.pulseDepth;

    if (depth <= 0.0001) {
      this.material.color.setRGB(this.CONFIG.baseR, this.CONFIG.baseG, this.CONFIG.baseB);
      return;
    }

    const t = (SOLAR_CORE && SOLAR_CORE.clock) ? SOLAR_CORE.clock.getElapsedTime() : performance.now() * 0.001;
    const wave = (Math.sin(t * speed) * 0.5 + 0.5) * depth;

    // Direct synchronous modulation of the terrain luminance
    this.material.color.r = this.CONFIG.baseR + (this.CONFIG.pulseR - 1.0) * wave;
    this.material.color.g = this.CONFIG.baseG + (this.CONFIG.pulseG - 1.0) * wave;
    this.material.color.b = this.CONFIG.baseB + (this.CONFIG.pulseB - 1.0) * wave;
  },

  /* =========================================================================
     SECTION 5: VIEWPORT RESIZE & BUFFER DISPOSAL
     Safely disposes old PlaneGeometry to eliminate WebGL memory leaks on resize.
     ========================================================================= */
  onResize() {
    if (!this.mesh || !this.camera) return;

    const bounds = this.getBounds();
    const visibleWidth = bounds.visibleWidth;
    const visibleHeight = bounds.visibleHeight;
    const { matteWidth, matteHeight } = this.calculateGeometryDimensions(visibleWidth, visibleHeight);

    // Dispose old GPU buffer
    this.mesh.geometry.dispose();
    this.mesh.geometry = new THREE.PlaneGeometry(matteWidth, matteHeight);

    const footerHeightPx = this.getFooterHeightPx();
    const footerOffset = (footerHeightPx / window.innerHeight) * visibleHeight;
    const yAnchor = -(visibleHeight / 2) + (matteHeight / 2) + footerOffset;
    this.mesh.position.set(0, yAnchor, -this.depthDistance);
  },

  /* =========================================================================
     SECTION 6: INTERACTIVE CALIBRATION UI
     ========================================================================= */
  renderControls() {
    return `
      <section class="inspector-node-controls" id="titan-matte-tuner-panel" style="margin-top: 14px;">
        <div class="inspector-node-controls__header">
          <span class="inspector-node-controls__title">Terrain Rock Pulse (Proscenium)</span>
        </div>
        <div class="inspector-node-controls__grid">
          <div class="inspector-control-row">
            <label for="prosc-pulse-depth">Pulse Depth (<span id="lbl-prosc-depth">${this.CONFIG.pulseDepth}</span>)</label>
            <input type="range" id="prosc-pulse-depth" class="insp-ctrl" min="0.0" max="1.50" step="0.02" value="${this.CONFIG.pulseDepth}"
              oninput="window.PROSCENIUM_CALIBRATOR.setParam('pulseDepth', this.value); document.getElementById('lbl-prosc-depth').textContent = this.value;">
          </div>
          <div class="inspector-control-row">
            <label for="prosc-speed-override">Speed [0=Sun Sync] (<span id="lbl-prosc-speed">${this.CONFIG.speedOverride || 0}</span>)</label>
            <input type="range" id="prosc-speed-override" class="insp-ctrl" min="0.0" max="5.0" step="0.1" value="${this.CONFIG.speedOverride || 0}"
              oninput="window.PROSCENIUM_CALIBRATOR.setParam('speedOverride', this.value); document.getElementById('lbl-prosc-speed').textContent = this.value;">
          </div>
        </div>
      </section>
    `;
  },

  setupCalibrationUI() {
    window.PROSCENIUM_CALIBRATOR = {
      config: this.CONFIG,
      setParam: (key, val) => {
        val = parseFloat(val);
        if (key === 'speedOverride') {
          this.CONFIG.speedOverride = val === 0 ? null : val;
        } else {
          this.CONFIG[key] = val;
        }
      },
      maxOut: () => {
        this.CONFIG.pulseDepth = 1.40;
        console.log('Proscenium pulse depth MAXED: 1.40');
      },
      pullBack: () => {
        this.CONFIG.pulseDepth = 0.22;
        console.log('Proscenium pulse depth restored: 0.22');
      },
      mute: () => {
        this.CONFIG.pulseDepth = 0.0;
        console.log('Proscenium pulse MUTED: 0.0');
      }
    };
  }
};