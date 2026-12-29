/* =========================================================================
   SYS // CAMERA FLIGHT & WHEEL ZOOM CONTROLLER (STABLE FOCAL LOCK)
   File: js/graph.camera.js
   Dead-Stop Responsive Braking // Zero Elastic Overshoot // No Coast
   Restored Baseline Z = 15.0 // No Auto-Dolly // Stable Header Clearance
   Isolated Aside Layer Scroll: Traps wheel bubbling from #inspector-panel & modals
   ========================================================================= */

import * as THREE from 'three';

export const CAMERA_FLIGHT = {
  camera: null,
  isFlying: false,
  originPos: new THREE.Vector3(),
  targetPos: new THREE.Vector3(),
  targetLookAt: new THREE.Vector3(),
  originLookAt: new THREE.Vector3(),
  currentLookAt: new THREE.Vector3(0, 0, 0),
  progress: 0.0,

  duration: 3.2,

  // Restored to your original baseline depth
  initialZ: 15.0,
  workingZ: 15.0,

  targetZoomZ: 15.0,

  // Hard Stop Wheel Mechanics: Immediate Braking // No Coast // Zero Overshoot
  minZoomZ: 10.2,
  maxZoomZ: 17.5,
  zoomSpeed: 0.0035,
  zoomLerp: 0.16,

  init(camera) {
    this.camera = camera;
    this.camera.position.set(0, 0, this.initialZ);
    this.targetZoomZ = this.initialZ;
    this.currentLookAt.set(0, 0, 0);

    const panel = document.getElementById('inspector-panel');
    if (panel) {
      panel.addEventListener('wheel', (e) => {
        e.stopPropagation();
      }, { passive: true });
    }

    const lightbox = document.getElementById('graphic-lightbox-dialog');
    if (lightbox) {
      lightbox.addEventListener('wheel', (e) => {
        e.stopPropagation();
      }, { passive: true });
    }

    window.addEventListener('wheel', (e) => {
      if (
        e.target.closest('#inspector-panel') || 
        e.target.closest('#ui-header') || 
        e.target.closest('#ui-footer') ||
        e.target.closest('#graphic-lightbox-dialog') ||
        e.target.closest('dialog')
      ) {
        return;
      }
      e.preventDefault();
    }, { passive: false });
  },

  flyTo(targetWorldPos) {
    const leisurelyZoomZ = 10.2;
    const currentZ = this.camera.position.z;

    if (Math.abs(currentZ - leisurelyZoomZ) < 0.75 && !this.isFlying) {
      return;
    }

    this.isFlying = true;
    this.progress = 0.0;
    this.duration = 3.8;

    this.originPos.copy(this.camera.position);
    this.originLookAt.copy(this.currentLookAt);

    this.targetPos.set(
      this.originPos.x,
      this.originPos.y,
      leisurelyZoomZ
    );

    this.targetLookAt.set(0, 0, 0);
    this.targetZoomZ = this.targetPos.z;
  },

  reset() {
    this.isFlying = true;
    this.progress = 0.0;
    this.duration = 5.2;

    this.originPos.copy(this.camera.position);
    this.originLookAt.copy(this.currentLookAt);

    this.targetPos.set(0, 0, this.workingZ);
    this.targetLookAt.set(0, 0, 0);
    this.targetZoomZ = this.workingZ;
  },

  handleWheel(deltaY) {
    if (this.isFlying) this.isFlying = false;

    this.targetZoomZ += deltaY * this.zoomSpeed;
    this.targetZoomZ = THREE.MathUtils.clamp(this.targetZoomZ, this.minZoomZ, this.maxZoomZ);
  },

  cubicEaseOut(t) {
    return 1.0 - Math.pow(1.0 - t, 3.0);
  },

  update(delta) {
    if (this.isFlying) {
      this.progress += delta / this.duration;
      const t = THREE.MathUtils.clamp(this.progress, 0.0, 1.0);
      const ease = this.cubicEaseOut(t);

      this.camera.position.lerpVectors(this.originPos, this.targetPos, ease);
      this.currentLookAt.lerpVectors(this.originLookAt, this.targetLookAt, ease);
      this.camera.lookAt(this.currentLookAt);

      if (t >= 1.0) {
        this.isFlying = false;
        this.camera.position.copy(this.targetPos);
        this.currentLookAt.copy(this.targetLookAt);
        this.camera.lookAt(this.currentLookAt);
      }
    } else {
      const diff = this.targetZoomZ - this.camera.position.z;
      if (Math.abs(diff) > 0.0005) {
        this.camera.position.z += diff * this.zoomLerp;
      } else {
        this.camera.position.z = this.targetZoomZ;
      }
    }
  }
};