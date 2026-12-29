/* =========================================================================
   SYS // GRAPH HUD & SCREEN-SPACE PROJECTION ENGINE
   File: js/graph.hud.js
   2D Screen Anchors // Active Selection // Dynamic Mesa Occlusion
   Distance LOD Attenuation: Automatic Fade-Out on Deep Zoom-Out
   Ghost Matrix Protocol: Persistent Coordinates for Available Nodes
   Calibrated Unselected Opacity Floor: 0.44 (Preserves Constellation Presence)
   Piecewise Titan Butte Silhouette Clamping for Southern Nadir Labels
   Frame-Paced DOM Batching: Zero Compositor Choke During Unfurl & Rotation
   ========================================================================= */

import * as THREE from 'three';

export function createHUDManager({
  nodeMeshes,
  labelElements,
  openInspectorCallback,
  highlightCallback,
  clearHighlightCallback
}) {
  const vPos = new THREE.Vector3();
  const vNodeCenter = new THREE.Vector3();

  // Cached screen bounds to avoid live clientWidth/clientHeight thrashing
  let cachedWidth = window.innerWidth;
  let cachedHeight = window.innerHeight;

  window.addEventListener('resize', () => {
    cachedWidth = window.innerWidth;
    cachedHeight = window.innerHeight;
  }, { passive: true });

  /* =========================================================================
     MESA OCCLUSION TEST (SCREEN SPACE)
     Calibrated directly to the actual TITAN_MATTE silhouette:
     - Left basalt towers (X: 0.0 -> 0.36) crest at Y: ~0.63 to ~0.68
     - Intermediate saddle (X: 0.36 -> 0.46) drops to Y: ~0.70 to ~0.74
     - Desert plain & right shelf (X: > 0.46) tapers from Y: 0.76 down to 0.90
     ========================================================================= */
  function isOccludedByMesa(screenX, screenY, width, height) {
    const normX = screenX / width;
    const normY = screenY / height;

    let mesaCrestY;

    if (normX <= 0.36) {
      // Tall left basalt column and crags
      mesaCrestY = 0.63 + (normX * 0.10); // Calibrated from 0.63 to ~0.67
    } else if (normX <= 0.46) {
      // Step-down saddle notch
      mesaCrestY = 0.67 + ((normX - 0.36) * 0.60); // Drops from 0.67 to 0.73
    } else {
      // Lower right basin floor sloping toward Saturn horizon
      mesaCrestY = 0.73 + ((normX - 0.46) * 0.28); // Slopes from 0.73 to ~0.88
    }

    return normY > mesaCrestY;
  }

  function updateLOD(camera, areLabelsVisible = true) {
    if (!labelElements || labelElements.length === 0) return;

    // Master visibility toggle check
    if (!areLabelsVisible) {
      for (let i = 0; i < labelElements.length; i++) {
        const item = labelElements[i];
        if (item.element && item.element.style.opacity !== '0') {
          item.element.style.opacity = '0';
          item.element.style.pointerEvents = 'none';
        }
      }
      return;
    }

    const width = cachedWidth;
    const height = cachedHeight;

    // Camera Zoom Distance LOD Falloff:
    // Full opacity at default baseline Z <= 18.5; smoothly fades out completely by Z = 22.0
    const camZ = camera.position.z;
    const zoomFade = THREE.MathUtils.clamp(1.0 - (camZ - 18.5) / (22.0 - 18.5), 0.0, 1.0);

    // If completely zoomed out past threshold, disable all label processing immediately
    if (zoomFade <= 0.001) {
      for (let i = 0; i < labelElements.length; i++) {
        const item = labelElements[i];
        if (item.element && item.element.style.opacity !== '0') {
          item.element.style.opacity = '0';
          item.element.style.pointerEvents = 'none';
        }
      }
      return;
    }

    const targetActiveOpacity = (1.0 * zoomFade).toFixed(3);
    const targetDimOpacity = (0.44 * zoomFade).toFixed(3);
    const pointerMode = zoomFade > 0.2 ? 'auto' : 'none';

    for (let i = 0; i < labelElements.length; i++) {
      const item = labelElements[i];
      if (!item.mesh || !item.element) continue;

      // In Ghost Matrix mode: unrevealed nodes do not project labels into screen-space
      if (item.element.classList.contains('unrevealed')) {
        if (item.element.style.opacity !== '0') {
          item.element.style.opacity = '0';
          item.element.style.pointerEvents = 'none';
        }
        continue;
      }

      // 1. Evaluate True Physical Node Center in 3D Space
      item.mesh.getWorldPosition(vNodeCenter);
      vNodeCenter.project(camera);

      const nodeScreenX = (vNodeCenter.x * 0.5 + 0.5) * width;
      const nodeScreenY = (-(vNodeCenter.y * 0.5) + 0.5) * height;

      // Behind the camera frustum check
      if (vNodeCenter.z > 1.0) {
        if (item.element.style.opacity !== '0') {
          item.element.style.opacity = '0';
          item.element.style.pointerEvents = 'none';
        }
        continue;
      }

      // Physical Node Mesa Occlusion: If the sphere itself is behind the mesa rock face, hide label
      if (isOccludedByMesa(nodeScreenX, nodeScreenY, width, height)) {
        if (item.element.style.opacity !== '0') {
          item.element.style.opacity = '0';
          item.element.style.pointerEvents = 'none';
        }
        continue;
      }

      // 2. Compute Southern Nadir Anchor Position for 2D Screen Projection
      item.mesh.getWorldPosition(vPos);
      vPos.y -= 0.72;
      vPos.project(camera);

      const screenX = (vPos.x * 0.5 + 0.5) * width;
      const screenY = (-(vPos.y * 0.5) + 0.5) * height;

      // Behind camera frustum check for anchor
      if (vPos.z > 1.0) {
        if (item.element.style.opacity !== '0') {
          item.element.style.opacity = '0';
          item.element.style.pointerEvents = 'none';
        }
        continue;
      }

      // Direct GPU Transform Matrix with Reactive CSS Hover Settle Hook
      const roundX = Math.round(screenX);
      const roundY = Math.round(screenY);
      item.element.style.transform = `translate3d(${roundX}px, calc(${roundY}px + var(--label-lift, 0px)), 0) translate(-50%, 0%)`;

      // Active / Visited / Neighbor Visual Weighting
      const isSelected = item.element.classList.contains('active');
      const isHovered = item.element.classList.contains('hovered');

      let desiredOpacity = targetActiveOpacity;
      if (!isSelected && !isHovered && item.element.classList.contains('visited')) {
        desiredOpacity = targetDimOpacity;
      }

      if (item.element.style.opacity !== desiredOpacity) {
        item.element.style.opacity = desiredOpacity;
        item.element.style.pointerEvents = pointerMode;
      }
    }
  }

  return {
    updateLOD
  };
}