/* =========================================================================
   SYS // MASTER INITIALIZATION & ANIMATION ENGINE (NATIVE DOM-SHADER BRIDGE)
   File: js/graph.main.js
   Locked Table Calibration // Instant Hover Illumination // Stationary Inspection
   Universal Lightbox Delegation // Multi-Media (SVG + IMG) Popout Support
   Isolated Caption Extraction // Lightbox Event Bubble Shield
   Two-Column Editorial Spread Lightbox Handler
   ========================================================================= */

import * as THREE from 'three';
window.THREE = THREE;

import { STORAGE_KEY, GRAPH_PHYSICS, RESTING_POSITION, RESTING_ROTATION, masterNodeConfig, tetEdgePairs, palettes } from './graph.config.js?v=1020';
import { geometries, patternIndexMap, buildNodeMaterial, buildOutlineMaterial } from './graph.shaders.js';
import { TITAN_MATTE } from './graph.proscenium.js';
import { SOLAR_CORE } from './graph.sun.js';
import { MOON_MATTE } from './graph.moon.js';
import { RINGED_PLANET as GAS_GIANT } from './graph.planet.js';
import { BONESTELL_RINGED_SILHOUETTE as RINGED_PLANET_SILHOUETTE } from './graph.ring1.js';
import { CAMERA_FLIGHT } from './graph.camera.js';
import { createHUDManager } from './graph.hud.js';
import { mountBlocViewport, unmountBlocViewport } from './bloc.viewport.js';

(() => {
  const container = document.getElementById('layer-3d-graph');
  const canvas = document.getElementById('graph-canvas');
  const labelsContainer = document.getElementById('labels-container');
  const inspectorPanel = document.getElementById('inspector-panel');
  const inspectorContent = document.getElementById('inspector-content');
  const archonTrigger = document.querySelector('.banner-left-asset');
  const sunHitTrigger = document.getElementById('sun-hit-trigger');
  const prosceniumTrigger = document.getElementById('btn-toggle-proscenium');
  const btnReset = document.getElementById('btn-graph-reset');
  const btnToggleLabels = document.getElementById('btn-toggle-labels');
  const btnToggleHUD = document.getElementById('btn-toggle-hud');

  if (!container || !canvas) return;

  function isMobileOrTabletViewport() {
    return window.innerWidth <= 1024 || window.matchMedia('(max-width: 1024px)').matches;
  }

  /* --- 1. Scene & Camera Setup --- */
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 0, 15.0);
  scene.add(camera);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));

  if (SOLAR_CORE && SOLAR_CORE.init) SOLAR_CORE.init(camera);
  if (MOON_MATTE && MOON_MATTE.init) MOON_MATTE.init(camera);
  if (GAS_GIANT && GAS_GIANT.init) GAS_GIANT.init(camera);
  if (RINGED_PLANET_SILHOUETTE && RINGED_PLANET_SILHOUETTE.init) RINGED_PLANET_SILHOUETTE.init(camera);
  if (TITAN_MATTE && TITAN_MATTE.init) TITAN_MATTE.init(camera);
  if (CAMERA_FLIGHT && CAMERA_FLIGHT.init) CAMERA_FLIGHT.init(camera);

  /* --- 2. Master Lighting Rig --- */
  const ambientLight = new THREE.AmbientLight(0x2E3238, 1.15);
  scene.add(ambientLight);

  const sunDirKey = new THREE.DirectionalLight(0xF4EFEA, 2.20);
  sunDirKey.position.set(-8.5, 6.8, 11.5);
  scene.add(sunDirKey);

  const solarLight = new THREE.PointLight(0xFFAA44, 0.0, 35, 1.8);
  solarLight.position.set(-8.5, 6.0, 10.0);
  scene.add(solarLight);

  const solarTarget = { pointIntensity: 0.0 };

  /* --- 3. Topology & Node Setup --- */
  let runtimePreferences = {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) runtimePreferences = JSON.parse(raw);
  } catch (e) {
    console.warn('LocalStorage unavailable');
  }

  const VISITED_KEY = 'FC_VISITED_NODES_V7';
  let visitedNodes = [];
  try {
    const rawVisited = localStorage.getItem(VISITED_KEY);
    if (rawVisited) visitedNodes = JSON.parse(rawVisited);
  } catch (e) {
    visitedNodes = [];
  }

  let touchFocusedNodeId = null;
  let panelStaggerTimeout = null;
  let inspectorStageTimeouts = [];
  let inspectorExitTimeout = null;

  function clearInspectorStageTimeouts() {
    if (inspectorStageTimeouts.length > 0) {
      inspectorStageTimeouts.forEach(t => clearTimeout(t));
      inspectorStageTimeouts = [];
    }
    if (inspectorExitTimeout) {
      clearTimeout(inspectorExitTimeout);
      inspectorExitTimeout = null;
    }
  }

  function markNodeVisited(nodeId) {
    if (!visitedNodes.includes(nodeId)) {
      visitedNodes.push(nodeId);
      try {
        localStorage.setItem(VISITED_KEY, JSON.stringify(visitedNodes));
      } catch (e) {}
      syncExplorationStates();
    }
  }

  function syncExplorationStates() {
    labelElements.forEach((item) => {
      item.element.textContent = item.originalLabel;
      item.element.classList.remove('unexplored', 'locked');
      if (visitedNodes.includes(item.nodeId)) {
        item.element.classList.add('visited');
      }
    });
  }

  const nodeDataBlocks = masterNodeConfig.map(node => ({
    ...node,
    ...(runtimePreferences[node.id] || {})
  }));

  const lineMatRegular = new THREE.LineBasicMaterial({
    color: 0xB7A07C,
    transparent: true,
    opacity: 0.35
  });

  const lineMatHighlight = new THREE.LineBasicMaterial({
    color: 0xFCFCFC,
    transparent: true,
    opacity: 0.95
  });

  const graphGroup = new THREE.Group();
  graphGroup.renderOrder = 100;

  function getDynamicRestingPos() {
    const aspect = window.innerWidth / window.innerHeight;
    const isUltrawide = aspect > 2.0;
    const isPhonePortrait = aspect <= 0.65;
    const isTabletPortrait = aspect > 0.65 && aspect < 1.0;

    let targetX, targetY;
    if (isPhonePortrait) {
      targetX = (RESTING_POSITION.xPhone !== undefined) ? RESTING_POSITION.xPhone : 0.080;
      targetY = (RESTING_POSITION.yPhone !== undefined) ? RESTING_POSITION.yPhone : 1.620;
    } else if (isTabletPortrait) {
      targetX = (RESTING_POSITION.xPortrait !== undefined) ? RESTING_POSITION.xPortrait : -0.320;
      targetY = (RESTING_POSITION.yPortrait !== undefined) ? RESTING_POSITION.yPortrait : 1.740;
    } else if (isUltrawide) {
      targetX = RESTING_POSITION.xUltrawide;
      targetY = RESTING_POSITION.yUltrawide;
    } else {
      targetX = RESTING_POSITION.xStandard;
      targetY = RESTING_POSITION.yStandard;
    }

    const targetZ = RESTING_POSITION.zOffset || 0.0;
    return new THREE.Vector3(targetX, targetY, targetZ);
  }

  let currentRestingPos = getDynamicRestingPos();
  graphGroup.position.copy(currentRestingPos);
  scene.add(graphGroup);

  window.graphGroup = graphGroup;

  const clusterPivot = new THREE.Group();
  clusterPivot.position.set(0.0, 0.0, -0.33);
  graphGroup.add(clusterPivot);

  const hitTargetGeo = new THREE.SphereGeometry(0.54, 16, 16);
  const hitTargetMat = new THREE.MeshBasicMaterial({ visible: false });

  const nodeMeshes = [];
  const hitTargets = [];
  const labelElements = [];
  const edges = [];

  let activeSelectedMesh = null;
  let hoveredMesh = null;
  let areLabelsVisible = true;

  const baseRot = RESTING_ROTATION || { x: 0.0912, y: -0.1742, z: 0.0063 };
  const baseEuler = new THREE.Euler(baseRot.x, baseRot.y, baseRot.z, 'XYZ');
  const calibratedQuat = new THREE.Quaternion().setFromEuler(baseEuler);

  graphGroup.quaternion.copy(calibratedQuat);

  /* --- 4. Highlighting Architecture --- */
  function clearHighlights() {
    nodeMeshes.forEach(m => {
      if (m.material.userData && m.material.userData.uKeyLight) {
        m.material.userData.uKeyLight.value = 0.0;
      }
    });
    labelElements.forEach(l => l.element.classList.remove('active', 'adjacent', 'hovered'));
    edges.forEach(e => {
      if (e.line.visible && e.line.material.opacity > 0.01) {
        e.line.material = lineMatRegular;
      }
    });
  }

  function applyHighlightState() {
    clearHighlights();

    if (activeSelectedMesh) {
      if (labelsContainer) labelsContainer.classList.add('has-active-selection');
      if (activeSelectedMesh.material.userData && activeSelectedMesh.material.userData.uKeyLight) {
        activeSelectedMesh.material.userData.uKeyLight.value = 1.0;
      }
      const activeLabel = labelElements.find(l => l.mesh === activeSelectedMesh);
      if (activeLabel) activeLabel.element.classList.add('active');

      edges.forEach(edge => {
        if (!edge.line.visible) return;
        if (edge.nodeA === activeSelectedMesh || edge.nodeB === activeSelectedMesh) {
          edge.line.material = lineMatHighlight;
          const neighbor = (edge.nodeA === activeSelectedMesh) ? edge.nodeB : edge.nodeA;
          
          if (neighbor.material.userData && neighbor.material.userData.uKeyLight) {
            neighbor.material.userData.uKeyLight.value = 0.35;
          }

          const neighborLabel = labelElements.find(l => l.mesh === neighbor);
          if (neighborLabel) neighborLabel.element.classList.add('adjacent');
        } else {
          edge.line.material = lineMatRegular;
        }
      });
    } else {
      if (labelsContainer) labelsContainer.classList.remove('has-active-selection');
    }

    if (hoveredMesh && hoveredMesh !== activeSelectedMesh) {
      if (hoveredMesh.material.userData && hoveredMesh.material.userData.uKeyLight) {
        hoveredMesh.material.userData.uKeyLight.value = 0.65;
      }
      const hoveredLabel = labelElements.find(l => l.mesh === hoveredMesh);
      if (hoveredLabel) {
        hoveredLabel.element.classList.add('hovered');
      }
    }
  }

  function handleNodeActivation(data) {
    const isTouchDevice = isMobileOrTabletViewport();
    const isPanelOpen = inspectorPanel && inspectorPanel.classList.contains('open');

    if (panelStaggerTimeout) {
      clearTimeout(panelStaggerTimeout);
      panelStaggerTimeout = null;
    }

    if (!isTouchDevice) {
      if (isPanelOpen && currentDossierSource === data.id) {
        closeInspector(() => {
          document.body.setAttribute('data-app-state', '0');
          setSunState(false);
        });
        return;
      }

      markNodeVisited(data.id);

      const mesh = nodeMeshes.find(m => m.userData.id === data.id);
      if (mesh) {
        activeSelectedMesh = mesh;
        applyHighlightState();
      }

      openNodeDossier(data);
      return;
    }

    if (isPanelOpen && currentDossierSource === data.id) {
      closeInspector(() => {
        document.body.setAttribute('data-app-state', '0');
        setSunState(false);
        touchFocusedNodeId = null;
      });
      return;
    }

    if (touchFocusedNodeId !== data.id) {
      touchFocusedNodeId = data.id;
      markNodeVisited(data.id);

      const mesh = nodeMeshes.find(m => m.userData.id === data.id);
      if (mesh) {
        activeSelectedMesh = mesh;
        applyHighlightState();
      }

      if (isPanelOpen) {
        closeInspector(() => {
          document.body.setAttribute('data-app-state', '0');
        });
      }
      return;
    }

    openNodeDossier(data);
  }

  /* --- 5. Spawn All 14 Nodes & Edges Persistently --- */
  nodeDataBlocks.forEach((data) => {
    const parent = new THREE.Group();
    parent.position.set(...data.pos);
    parent.renderOrder = 100;

    const chosenGeo = geometries[data.shape] || geometries.sphere;
    const chosenMat = buildNodeMaterial(data.palette, data.color2, data.pattern, data.tiling, data.color3 || 'moss');

    const mesh = new THREE.Mesh(chosenGeo, chosenMat);
    mesh.renderOrder = 100;

    const zPos = data.pos[2] || 0.0;
    const zScaleFactor = 0.94 + (zPos * 0.035);

    mesh.visible = true;
    mesh.scale.setScalar(zScaleFactor);

    if (mesh.material.userData && mesh.material.userData.uRevealProgress) {
      mesh.material.userData.uRevealProgress.value = 1.0;
    }

    mesh.userData = { 
      ...data, 
      baseMaterial: chosenMat,
      baseScale: zScaleFactor,
      currentShape: data.shape,
      currentPalette: data.palette,
      currentColor2: data.color2 || 'white',
      currentColor3: data.color3 || 'moss',
      currentPattern: data.pattern,
      currentTiling: data.tiling || 1.0
    };

    parent.add(mesh);

    const hitMesh = new THREE.Mesh(hitTargetGeo, hitTargetMat);
    hitMesh.renderOrder = 101;
    hitMesh.visible = true;
    hitMesh.userData = { parentMesh: mesh, data: data, isInteractable: true };
    parent.add(hitMesh);

    clusterPivot.add(parent);
    nodeMeshes.push(mesh);
    hitTargets.push(hitMesh);

    if (labelsContainer) {
      const label = document.createElement('div');
      label.className = 'node-label revealed-active settled';
      label.textContent = data.label;
      label.style.display = 'block';

      labelsContainer.appendChild(label);

      label.addEventListener('click', (e) => {
        e.stopPropagation();
        handleNodeActivation(data);
      });

      label.addEventListener('pointerenter', () => {
        hoveredMesh = mesh;
        applyHighlightState();
      });

      label.addEventListener('pointerleave', () => {
        if (hoveredMesh === mesh) {
          hoveredMesh = null;
        }
        applyHighlightState();
      });

      labelElements.push({ element: label, mesh: mesh, nodeId: data.id, originalLabel: data.label });
    }
  });

  tetEdgePairs.forEach(([idxA, idxB]) => {
    const meshA = nodeMeshes[idxA];
    const meshB = nodeMeshes[idxB];
    if (!meshA || !meshB) return;

    const posA = new THREE.Vector3().fromArray(masterNodeConfig[idxA].pos);
    const posB = new THREE.Vector3().fromArray(masterNodeConfig[idxB].pos);

    const lineGeo = new THREE.BufferGeometry().setFromPoints([posA, posB]);
    const line = new THREE.Line(lineGeo, lineMatRegular.clone());
    line.renderOrder = 98;
    line.visible = true;
    line.material.opacity = 0.35;

    clusterPivot.add(line);
    edges.push({ line, nodeA: meshA, nodeB: meshB });
  });

  syncExplorationStates();

  renderer.compile(scene, camera);

  /* --- 6. Inspector & Control Engine --- */
  const hud = createHUDManager({
    nodeMeshes,
    labelElements,
    openInspectorCallback: (data) => {
      handleNodeActivation(data);
    },
    highlightCallback: applyHighlightState,
    clearHighlightCallback: clearHighlights
  });

  function typesetInspectorMath() {
    if (window.renderMathInElement && inspectorContent && inspectorContent.innerHTML.trim().length > 0) {
      try {
        window.renderMathInElement(inspectorContent, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false }
          ],
          throwOnError: false
        });

        inspectorContent.querySelectorAll('svg').forEach(svg => {
          if (svg.getAttribute('height') === 'auto') {
            svg.removeAttribute('height');
          }
        });
      } catch (err) {
        console.warn('KaTeX formatting non-fatal bypass:', err);
      }
    }
  }

  /* --- Universal Graphic & Viewport Lightbox Global Delegator --- */
  const lightboxDialog = document.getElementById('graphic-lightbox-dialog');
  const lightboxMount = document.getElementById('lightbox-mount-target');
  const lightboxTitle = document.getElementById('lightbox-dialog-title');
  const lightboxCaption = document.getElementById('lightbox-caption-target');

  let lightboxViewportInstance = null;

  function openBlocViewportLightbox(simKey, titleText) {
    if (!lightboxDialog || !lightboxMount) return;
    
    if (lightboxViewportInstance) {
      try { lightboxViewportInstance.cleanup(); } catch(e) {}
      lightboxViewportInstance = null;
    }

    lightboxMount.innerHTML = `
      <div style="width: 100%; height: 100%; display: flex; flex-direction: column; background: #080808;">
        <div class="bloc-viewport" data-sim="${simKey}" style="margin: 0; flex: 1; border: none; border-radius: 0;"></div>
      </div>
    `;

    if (lightboxTitle) lightboxTitle.textContent = `${titleText} // Expanded 3D Simulation`;
    
    const tag = lightboxDialog.querySelector('.lightbox-tag');
    if (tag) tag.textContent = 'INTERACTIVE WEBGL SPATIAL SIMULATION';

    if (lightboxCaption) {
      lightboxCaption.innerHTML = '<p>Interactive WebGL simulation container. Orbit, zoom, and modify parameters in real-time.</p>';
    }

    lightboxDialog.showModal();
    lightboxViewportInstance = mountBlocViewport(lightboxMount);
  }

  window.openBlocLightbox = openBlocViewportLightbox;

  if (lightboxDialog) {
    lightboxDialog.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target === lightboxDialog || e.target.id === 'btn-close-lightbox') {
        lightboxDialog.close();
      }
    });

    lightboxDialog.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });

    lightboxDialog.addEventListener('close', () => {
      if (lightboxViewportInstance) {
        try { lightboxViewportInstance.cleanup(); } catch(e) {}
        lightboxViewportInstance = null;
      }
      if (lightboxMount) lightboxMount.innerHTML = '';
    });
  }

  function openLightboxModal(graphicElement, captionHtml, titleText, tagText) {
    if (!lightboxDialog || !lightboxMount) return;
    lightboxMount.innerHTML = '';

    const isSvg = graphicElement.tagName.toLowerCase() === 'svg';
    let visualHtml = '';

    if (isSvg) {
      visualHtml = graphicElement.outerHTML;
    } else {
      const fullSrc = graphicElement.getAttribute('data-full-src') || graphicElement.src;
      visualHtml = `<img src="${fullSrc}" alt="${graphicElement.alt || ''}">`;
    }

    lightboxMount.innerHTML = `
      <div class="lightbox-visual-pane">
        ${visualHtml}
      </div>
      <div class="lightbox-editorial-pane">
        ${captionHtml || `<p>${graphicElement.alt || ''}</p>`}
      </div>
    `;

    const tag = lightboxDialog.querySelector('.lightbox-tag');
    if (tag) tag.textContent = tagText || (isSvg ? 'ANALYTICAL VECTOR SCHEMATIC' : 'BIOGRAPHICAL DOSSIER & ARCHIVAL PORTRAIT');
    if (lightboxTitle) lightboxTitle.textContent = titleText || 'Graphic Inspector';

    if (lightboxCaption) {
      lightboxCaption.innerHTML = '';
    }

    lightboxDialog.showModal();
  }

  window.addEventListener('click', (e) => {
    const figure = e.target.closest('figure.bloc-figure, figure.article-figure');
    if (!figure || !inspectorPanel.contains(figure)) return;
    if (e.target.closest('button') || e.target.closest('a') || e.target.closest('summary') || e.target.closest('.bloc-viewport')) return;

    const svg = figure.querySelector('svg');
    const img = figure.querySelector('img');
    if (!svg && !img) return;

    e.stopPropagation();

    let captionHtml = '';
    const figcaption = figure.querySelector('figcaption');
    if (figcaption) {
      const clone = figcaption.cloneNode(true);
      clone.querySelectorAll('details').forEach(el => el.remove());
      captionHtml = clone.innerHTML.trim();
    }

    const docTitle = inspectorPanel.querySelector('.bloc-title, .dossier-title')?.textContent || 'Figure Analysis';
    const isSvg = Boolean(svg);

    const dialogTitle = isSvg 
      ? `${docTitle} // Vector Analysis`
      : `${docTitle} — Archival Portrait & Biographical Dossier`;

    const tagLabel = isSvg 
      ? 'ANALYTICAL VECTOR SCHEMATIC' 
      : 'BIOGRAPHICAL DOSSIER & ARCHIVAL PORTRAIT';

    openLightboxModal(svg || img, captionHtml, dialogTitle, tagLabel);
  });

  async function openInspector(data) {
    if (!inspectorPanel || !data) return;

    clearInspectorStageTimeouts();
    unmountBlocViewport();

    const wasAlreadyOpen = inspectorPanel.classList.contains('open');

    if (inspectorContent) {
      inspectorContent.classList.remove('title-settled', 'body-settled', 'hull-exiting');
      inspectorContent.classList.add('hull-staged');
      inspectorContent.innerHTML = '';
    }

    inspectorPanel.scrollTop = 0;
    inspectorPanel.classList.add('open');
    document.body.classList.add('panel-open');

    if (sunHitTrigger) {
      sunHitTrigger.classList.add('expanded-surface');
    }

    if (data.id) {
      const mesh = nodeMeshes.find(m => m.userData.id === data.id);
      if (mesh) {
        activeSelectedMesh = mesh;
        applyHighlightState();
      }
    } else {
      activeSelectedMesh = null;
      applyHighlightState();
    }

    if (!inspectorContent) return;

    const openTimestamp = performance.now();
    const hullGlideTargetMs = wasAlreadyOpen ? 80 : 760;

    const stageDataIntoDockedHull = (html) => {
      const elapsed = performance.now() - openTimestamp;
      const remainingHullGlide = Math.max(0, hullGlideTargetMs - elapsed);

      const tTitle = setTimeout(() => {
        if (!inspectorPanel.classList.contains('open')) return;

        const dismissBar = `
          <div class="inspector-mobile-bar" id="btn-close-mobile-drawer" role="button" tabindex="0" aria-label="Close Dossier">
            <span class="inspector-mobile-bar__title">#DOSSIER // TAP TO RETURN TO GRAPH</span>
            <button type="button" class="inspector-mobile-bar__btn">✕</button>
          </div>
        `;
        inspectorContent.innerHTML = dismissBar + html;

        const closeBtn = document.getElementById('btn-close-mobile-drawer');
        if (closeBtn) {
          closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            closeInspector(() => {
              document.body.setAttribute('data-app-state', '0');
              setSunState(false);
              touchFocusedNodeId = null;
            });
          });
        }

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            inspectorContent.classList.add('title-settled');
          });
        });

        const tBody = setTimeout(() => {
          if (!inspectorPanel.classList.contains('open')) return;
          inspectorContent.classList.add('body-settled');

          const tHeavy = setTimeout(() => {
            if (!inspectorPanel.classList.contains('open')) return;
            mountBlocViewport(inspectorContent);
            if ('requestIdleCallback' in window) {
              window.requestIdleCallback(() => typesetInspectorMath(), { timeout: 300 });
            } else {
              typesetInspectorMath();
            }
          }, 240);
          inspectorStageTimeouts.push(tHeavy);
        }, 220);
        inspectorStageTimeouts.push(tBody);
      }, remainingHullGlide);

      inspectorStageTimeouts.push(tTitle);
    };

    try {
      const bustUrl = `${data.url}?_t=${Date.now()}`;
      const res = await fetch(bustUrl, { cache: 'no-store' });
      if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
      const html = await res.text();
      stageDataIntoDockedHull(html);
    } catch (err) {
      console.error('Inspector file fetch error:', err);
    }
  }

  function closeInspector(onAfterClose) {
    clearInspectorStageTimeouts();
    unmountBlocViewport();

    if (panelStaggerTimeout) {
      clearTimeout(panelStaggerTimeout);
      panelStaggerTimeout = null;
    }

    const isOpen = inspectorPanel && inspectorPanel.classList.contains('open');
    const hasVisibleCopy = inspectorContent && inspectorContent.innerHTML.trim().length > 0;

    if (isOpen && hasVisibleCopy) {
      inspectorContent.classList.add('hull-staged', 'hull-exiting');
      inspectorContent.classList.remove('title-settled', 'body-settled');

      inspectorExitTimeout = setTimeout(() => {
        inspectorExitTimeout = null;
        if (inspectorContent) {
          inspectorContent.innerHTML = '';
          inspectorContent.classList.remove('hull-staged', 'hull-exiting');
        }
        if (inspectorPanel) inspectorPanel.classList.remove('open');
        document.body.classList.remove('panel-open');
        if (sunHitTrigger) {
          sunHitTrigger.classList.remove('expanded-surface');
        }
        activeSelectedMesh = null;
        currentDossierSource = null;
        applyHighlightState();

        if (typeof onAfterClose === 'function') {
          onAfterClose();
        }
      }, 210);
      return;
    }

    if (inspectorContent) {
      inspectorContent.innerHTML = '';
      inspectorContent.classList.remove('hull-staged', 'title-settled', 'body-settled', 'hull-exiting');
    }
    if (inspectorPanel) inspectorPanel.classList.remove('open');
    document.body.classList.remove('panel-open');
    if (sunHitTrigger) {
      sunHitTrigger.classList.remove('expanded-surface');
    }
    activeSelectedMesh = null;
    currentDossierSource = null;
    applyHighlightState();

    if (typeof onAfterClose === 'function') {
      onAfterClose();
    }
  }

  if (inspectorPanel) {
    inspectorPanel.addEventListener('wheel', (e) => {
      e.stopPropagation();
    }, { passive: true });

    let lastTapTime = 0;
    inspectorPanel.addEventListener('touchend', (e) => {
      if (e.target.closest('button') || e.target.closest('a') || e.target.closest('input') || e.target.closest('.bloc-viewport')) return;
      const currentTime = performance.now();
      const tapLength = currentTime - lastTapTime;
      if (tapLength < 280 && tapLength > 0) {
        e.preventDefault();
        closeInspector(() => {
          document.body.setAttribute('data-app-state', '0');
          setSunState(false);
          touchFocusedNodeId = null;
        });
      }
      lastTapTime = currentTime;
    });
  }

  /* --- 7. Source-Aware Drawer Router & State Machine --- */
  let currentDossierSource = null;

  const setSunState = (active) => {
    if (active) {
      document.body.classList.add('sun-active');
      solarTarget.pointIntensity = 2.4;
    } else {
      document.body.classList.remove('sun-active');
      solarTarget.pointIntensity = 0.0;
    }
  };

  function openNodeDossier(data) {
    currentDossierSource = data.id;
    document.body.setAttribute('data-app-state', '0');
    setSunState(false);
    openInspector(data);
  }

  function handleArchonTrigger() {
    const isPanelOpen = inspectorPanel && inspectorPanel.classList.contains('open');

    if (isPanelOpen && currentDossierSource === 'archon') {
      closeInspector(() => {
        document.body.setAttribute('data-app-state', '0');
        setSunState(false);
      });
      return;
    }

    currentDossierSource = 'archon';
    document.body.setAttribute('data-app-state', '1');
    setSunState(false);
    openInspector({ label: "Archon Manuscript", url: "content/archon.info.html" });
  }

  function handleSunTrigger() {
    const isPanelOpen = inspectorPanel && inspectorPanel.classList.contains('open');

    if (isPanelOpen && currentDossierSource === 'sun') {
      closeInspector(() => {
        document.body.setAttribute('data-app-state', '0');
        setSunState(false);
        touchFocusedNodeId = null;
      });
      return;
    }

    currentDossierSource = 'sun';
    document.body.setAttribute('data-app-state', '0');
    setSunState(true);
    openInspector({ label: "Solar Core Dynamics", url: "content/sun.info.html" });
  }

  function handleProsceniumTrigger() {
    const isPanelOpen = inspectorPanel && inspectorPanel.classList.contains('open');

    if (isPanelOpen && currentDossierSource === 'proscenium') {
      closeInspector(() => {
        document.body.setAttribute('data-app-state', '0');
        setSunState(false);
      });
      return;
    }

    currentDossierSource = 'proscenium';
    document.body.setAttribute('data-app-state', '0');
    setSunState(false);
    openInspector({ label: "Chesley Bonestell", url: "content/bonestell.info.html" });
  }

  if (archonTrigger) {
    archonTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      handleArchonTrigger();
    });
  }

  if (sunHitTrigger) {
    sunHitTrigger.addEventListener('click', (e) => {
      raycaster.setFromCamera(mouse, camera);
      const activeTargets = hitTargets.filter(h => h.visible && h.userData.isInteractable);
      const intersects = raycaster.intersectObjects(activeTargets);
      if (intersects.length > 0 && !inspectorPanel?.classList.contains('open')) return;

      e.stopPropagation();
      handleSunTrigger();
    });
  }

  if (prosceniumTrigger) {
    prosceniumTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      handleProsceniumTrigger();
    });
  }

  if (btnToggleLabels) {
    btnToggleLabels.addEventListener('click', (e) => {
      e.stopPropagation();
      areLabelsVisible = !areLabelsVisible;

      if (areLabelsVisible) {
        btnToggleLabels.classList.remove('off');
        if (labelsContainer) labelsContainer.classList.remove('labels-delayed-hidden');
      } else {
        btnToggleLabels.classList.add('off');
        if (labelsContainer) labelsContainer.classList.add('labels-delayed-hidden');
      }
    });
  }

  /* --- 8. Raycasting & Freeform Drag --- */
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2(-1000, -1000);
  let mouseHasMoved = false;

  let isPointerDown = false;
  let isThrowAction = false;
  let startX = 0, startY = 0;
  let lastX = 0, lastY = 0;

  const targetQuat = calibratedQuat.clone();
  const currentQuat = calibratedQuat.clone();
  const identityQuat = calibratedQuat.clone();
  const deltaQuat = new THREE.Quaternion();
  const rotAxis = new THREE.Vector3();

  graphGroup.quaternion.copy(calibratedQuat);

  let panVelX = 0, panVelY = 0;
  let timeSinceLastDrag = 100.0;

  function checkThrowIntent(e) {
    const isSecondaryButton = (e.button === 2 || e.button === 1);
    const hasModifierKey = (e.shiftKey || e.altKey || e.ctrlKey || e.metaKey);
    return isSecondaryButton || hasModifierKey;
  }

  window.addEventListener('contextmenu', (e) => {
    if (!e.target.closest('#inspector-panel') && !e.target.closest('#ui-header') && !e.target.closest('#ui-footer')) {
      e.preventDefault();
      e.stopPropagation();
    }
  });

  window.addEventListener('pointerdown', (e) => {
    if (e.target.closest('#ui-header') || e.target.closest('#ui-footer') || e.target.closest('#inspector-panel')) return;

    isPointerDown = true;
    isThrowAction = checkThrowIntent(e);
    timeSinceLastDrag = 0.0;

    startX = e.clientX;
    startY = e.clientY;
    lastX = e.clientX;
    lastY = e.clientY;

    targetQuat.copy(graphGroup.quaternion);
    currentQuat.copy(graphGroup.quaternion);
    panVelX = 0;
    panVelY = 0;
  });

  window.addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    mouseHasMoved = true;

    if (isPointerDown) {
      timeSinceLastDrag = 0.0;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;

      if (!isThrowAction && checkThrowIntent(e)) {
        isThrowAction = true;
        panVelX = 0;
        panVelY = 0;
      }

      if (!isThrowAction) {
        const dist = Math.hypot(dx, dy);
        if (dist > 0.0001) {
          rotAxis.set(dy, dx, 0.0).normalize();
          const angle = dist * 0.0034;
          deltaQuat.setFromAxisAngle(rotAxis, angle);
          targetQuat.premultiply(deltaQuat);
        }
      } else {
        const vFovRad = THREE.MathUtils.degToRad(camera.fov);
        const visibleHeight = 2.0 * Math.tan(vFovRad / 2.0) * camera.position.z;
        const worldUnitsPerPixel = visibleHeight / window.innerHeight;

        const moveX = dx * worldUnitsPerPixel;
        const moveY = -dy * worldUnitsPerPixel;

        graphGroup.position.x += moveX;
        graphGroup.position.y += moveY;

        panVelX = moveX;
        panVelY = moveY;
      }

      lastX = e.clientX;
      lastY = e.clientY;
    }
  });

  window.addEventListener('pointerup', () => { 
    isPointerDown = false; 
    isThrowAction = false;
    timeSinceLastDrag = 0.0;
  });

  window.addEventListener('wheel', (e) => {
    if (
      e.target.closest('#ui-header') || 
      e.target.closest('#ui-footer') || 
      e.target.closest('#inspector-panel') ||
      e.target.closest('#graphic-lightbox-dialog') ||
      e.target.closest('dialog')
    ) {
      return;
    }
    if (CAMERA_FLIGHT && CAMERA_FLIGHT.handleWheel) CAMERA_FLIGHT.handleWheel(e.deltaY);
  }, { passive: true });

  window.addEventListener('click', (e) => {
    if (e.button !== 0 || checkThrowIntent(e)) return;
    if (e.target.closest('#ui-header') || e.target.closest('#ui-footer')) return;

    const dragDist = Math.hypot(e.clientX - startX, e.clientY - startY);
    if (dragDist > 24.0) return;

    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    if (e.target.closest('#inspector-panel')) return;
    if (e.target.closest('.node-label')) return;

    raycaster.setFromCamera(mouse, camera);
    const activeTargets = hitTargets.filter(h => h.visible && h.userData.isInteractable);
    const intersects = raycaster.intersectObjects(activeTargets);

    const isPanelOpen = inspectorPanel && inspectorPanel.classList.contains('open');

    if (intersects.length > 0) {
      e.stopPropagation();
      const nodeData = intersects[0].object.userData.data;
      if (nodeData) {
        handleNodeActivation(nodeData);
      }
    } else if (!e.target.closest('#sun-hit-trigger') && !e.target.closest('.banner-left-asset')) {
      if (isPanelOpen) {
        e.stopPropagation();
        closeInspector(() => {
          document.body.setAttribute('data-app-state', '0');
          setSunState(false);
          touchFocusedNodeId = null;
        });
      }
    }
  }, false);

  if (btnReset) {
    btnReset.addEventListener('click', () => {
      touchFocusedNodeId = null;
      currentRestingPos = getDynamicRestingPos();
      graphGroup.position.copy(currentRestingPos);
      graphGroup.quaternion.copy(calibratedQuat);
      targetQuat.copy(calibratedQuat);
      currentQuat.copy(calibratedQuat);

      clusterPivot.position.set(0.0, 0.0, -0.33);
      clusterPivot.rotation.set(0, 0, 0);
      panVelX = 0;
      panVelY = 0;
      timeSinceLastDrag = 100.0;
      closeInspector(() => {
        document.body.setAttribute('data-app-state', '0');
        setSunState(false);
      });
      if (CAMERA_FLIGHT && CAMERA_FLIGHT.reset) CAMERA_FLIGHT.reset();
    });
  }

  function updateHover() {
    if (isPointerDown || !mouseHasMoved) return;
    mouseHasMoved = false;

    const activeHoveredElement = document.querySelector('.node-label:hover');
    if (activeHoveredElement) return;

    raycaster.setFromCamera(mouse, camera);
    const activeTargets = hitTargets.filter(h => h.userData.isInteractable);
    const intersects = raycaster.intersectObjects(activeTargets);

    if (intersects.length > 0) {
      const hit = intersects[0].object;
      if (hoveredMesh !== hit.userData.parentMesh) {
        hoveredMesh = hit.userData.parentMesh;
        applyHighlightState();
      }
    } else if (hoveredMesh !== null) {
      hoveredMesh = null;
      applyHighlightState();
    }
  }

  /* --- 9. Clean Animation Loop --- */
  function onResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));

    currentRestingPos = getDynamicRestingPos();

    if (SOLAR_CORE && SOLAR_CORE.onResize) SOLAR_CORE.onResize();
    if (MOON_MATTE && MOON_MATTE.onResize) MOON_MATTE.onResize();
    if (GAS_GIANT && GAS_GIANT.onResize) GAS_GIANT.onResize();
    if (RINGED_PLANET_SILHOUETTE && RINGED_PLANET_SILHOUETTE.onResize) RINGED_PLANET_SILHOUETTE.onResize();
    if (TITAN_MATTE && TITAN_MATTE.onResize) TITAN_MATTE.onResize();
  }

  window.addEventListener('resize', onResize);

  let currentSolarIntensity = 0.0;
  let lastFrameTime = performance.now();
  let floatClock = 0;

  function renderLoop() {
    requestAnimationFrame(renderLoop);

    const now = performance.now();
    const rawDelta = (now - lastFrameTime) / 1000;
    const delta = Math.min(rawDelta, 0.05);
    lastFrameTime = now;
    floatClock += delta;

    if (!isPointerDown) {
      timeSinceLastDrag += delta;
    }

    if (CAMERA_FLIGHT && CAMERA_FLIGHT.update) {
      CAMERA_FLIGHT.update(delta);
    }

    if (SOLAR_CORE && SOLAR_CORE.update) SOLAR_CORE.update(delta);
    if (MOON_MATTE && MOON_MATTE.update) MOON_MATTE.update(delta);
    if (GAS_GIANT && GAS_GIANT.update) GAS_GIANT.update(delta);
    if (RINGED_PLANET_SILHOUETTE && RINGED_PLANET_SILHOUETTE.update) RINGED_PLANET_SILHOUETTE.update(delta);
    if (TITAN_MATTE && TITAN_MATTE.update) TITAN_MATTE.update(delta);

    currentSolarIntensity += (solarTarget.pointIntensity - currentSolarIntensity) * 0.05;
    solarLight.intensity = currentSolarIntensity;

    const slerpFactor = isPointerDown ? 0.32 : Math.min(delta * 0.8, 0.02);
    currentQuat.slerp(targetQuat, slerpFactor);
    graphGroup.quaternion.copy(currentQuat);

    const isInspecting = Boolean(activeSelectedMesh || (inspectorPanel && inspectorPanel.classList.contains('open')));

    if (!isInspecting) {
      if (!isPointerDown && timeSinceLastDrag > 6.0) {
        const holdElapsed = timeSinceLastDrag - 6.0;
        const ramp = Math.min(1.0, holdElapsed / 14.0);
        const easeInSpeed = 0.002 * Math.pow(ramp, 3.0) * delta;

        targetQuat.slerp(identityQuat, easeInSpeed);
      }

      const t1 = floatClock * 0.22;
      const t2 = floatClock * 0.14;

      const rollPitch = Math.sin(t1) * 0.032;
      const rollYaw   = Math.cos(t2) * 0.042;
      const rollAxial = Math.sin(t1 * 1.5 + 0.75) * 0.016;

      clusterPivot.rotation.set(rollPitch, rollYaw, rollAxial);

      const floatX = Math.cos(t2) * 0.018;
      const floatY = (Math.sin(t1 * 1.8) + Math.sin(t2 * 0.9)) * 0.028;
      const floatZ = Math.sin(t1) * 0.014 - 0.33;

      clusterPivot.position.set(floatX, floatY, floatZ);
    }

    if (!isPointerDown || !isThrowAction) {
      graphGroup.position.x += panVelX;
      graphGroup.position.y += panVelY;

      const friction = Math.pow(0.88, delta * 60);
      panVelX *= friction;
      panVelY *= friction;

      if (timeSinceLastDrag > 2.0) {
        const returnElapsed = timeSinceLastDrag - 2.0;
        const freightRamp = Math.min(1.0, returnElapsed / 14.0);
        const rampCurve = Math.pow(freightRamp, 3.2);

        const dx = currentRestingPos.x - graphGroup.position.x;
        const dy = currentRestingPos.y - graphGroup.position.y;
        const dz = currentRestingPos.z - graphGroup.position.z;
        const dist = Math.hypot(dx, dy, dz);

        if (dist > 0.0005) {
          const cruiseRate = Math.min(0.065, dist * 0.08);
          const stepRatio = (cruiseRate / dist) * rampCurve * delta;

          graphGroup.position.x += dx * stepRatio;
          graphGroup.position.y += dy * stepRatio;
          graphGroup.position.z += dz * stepRatio;
        }
      }
    }

    updateHover();

    scene.updateMatrixWorld(true);
    if (hud && hud.updateLOD) hud.updateLOD(camera, areLabelsVisible);

    renderer.render(scene, camera);
  }

  renderLoop();
})();