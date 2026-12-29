/* =========================================================================
   SYS // REUSABLE DOSSIER 3D VIEWPORT ENGINE
   File: js/bloc.viewport.js
   Mounts interactive Three.js figures inside .bloc-article panels
   via declarative <figure class="bloc-viewport" data-sim="..."> tags.
   Strict Hex Color Standard (#RRGGBB / #RRGGBBAA) // Zero GPU Memory Leak
   Natural DOM Stacking Context // Zero Z-Index Leaks
   ========================================================================= */

import * as THREE from 'three';

const STUDIO_PALETTE = {
  cahier: 0xB7A07C,
  cymaticTeal: 0x4A7B7C,
  mossGreen: 0x5C6B5A,
  textSilver: 0xACACAC,
  canvasVoid: 0x080808
};

let activeInstance = null;
let stylesInjected = false;

function injectViewportStyles() {
  if (stylesInjected) return;
  stylesInjected = true;

  const style = document.createElement('style');
  style.id = 'bloc-viewport-styles';
  style.textContent = `
    .bloc-viewport {
      position: relative;
      width: 100%;
      margin: 2.2rem 0;
      background: #080808;
      border: 1px solid #B7A07C40;
      border-radius: 4px;
      overflow: hidden;
      font-family: inherit;
      color: #ACACAC;
      user-select: none;
      box-shadow: 0 16px 36px #000000E6, 0 0 12px #B7A07C1A;
    }
    .bloc-viewport__header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 1.15rem;
      background: #111417;
      border-bottom: 1px solid #B7A07C2E;
      font-size: 0.78rem;
      letter-spacing: 0.03em;
      cursor: pointer;
      transition: background 0.2s ease;
    }
    .bloc-viewport__header:hover {
      background: #181D22;
    }
    .bloc-viewport__title {
      color: #B7A07C;
      font-weight: 600;
      font-size: 0.82rem;
    }
    .bloc-viewport__telemetry {
      color: #ACACAC;
      font-family: var(--font-mono, monospace);
      font-size: 0.72rem;
      font-variant-numeric: tabular-nums;
      opacity: 0.90;
      letter-spacing: 0.02em;
    }
    .bloc-viewport__canvas-wrap {
      position: relative;
      width: 100%;
      height: 420px;
      cursor: grab;
      background: radial-gradient(circle at 50% 45%, #141A1E 0%, #080808 80%);
    }
    .bloc-viewport__canvas-wrap:active {
      cursor: grabbing;
    }
    .bloc-viewport__canvas-wrap canvas {
      display: block;
      width: 100% !important;
      height: 100% !important;
    }
    .bloc-viewport__hud {
      position: absolute;
      bottom: 0.85rem;
      left: 1rem;
      right: 1rem;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1.5rem;
      pointer-events: none;
      font-size: 0.72rem;
    }
    .bloc-viewport__guidance {
      flex: 1 1 auto;
      min-width: 0;
      color: #ACACACA6;
      font-size: 0.71rem;
      line-height: 1.45;
      text-shadow: 0 1px 3px #000000, 0 0 6px #000000;
    }
    .bloc-viewport__node-readout {
      flex-shrink: 0;
      max-width: 52%;
      background: #080808ED;
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border: 1px solid #4A7B7C80;
      padding: 0.4rem 0.75rem;
      border-radius: 3px;
      color: #B7A07C;
      font-family: var(--font-mono, monospace);
      font-size: 0.71rem;
      line-height: 1.35;
      text-align: right;
      box-shadow: 0 4px 12px #000000BF;
      letter-spacing: 0.02em;
    }
    .bloc-viewport__controls {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      padding: 1.05rem 1.15rem;
      background: #0A0D0F;
      border-top: 1px solid #B7A07C2E;
    }
    .bloc-viewport__sliders {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 0.95rem 1.5rem;
    }
    .bloc-viewport__control-group {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .bloc-viewport__label-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: 0.75rem;
      color: #ACACAC;
    }
    .bloc-viewport__val {
      color: #B7A07C;
      font-family: var(--font-mono, monospace);
      font-size: 0.74rem;
      font-variant-numeric: tabular-nums;
    }
    .bloc-viewport__slider {
      -webkit-appearance: none;
      appearance: none;
      width: 100%;
      height: 4px;
      background: #ACACAC33;
      border-radius: 2px;
      outline: none;
      transition: background 0.2s ease;
    }
    .bloc-viewport__slider:hover {
      background: #ACACAC55;
    }
    .bloc-viewport__slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 13px;
      height: 13px;
      border-radius: 50%;
      background: #B7A07C;
      border: 2px solid #080808;
      cursor: pointer;
      box-shadow: 0 0 6px #B7A07C66;
      transition: background 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
    }
    .bloc-viewport__slider::-webkit-slider-thumb:hover {
      background: #FCFCFC;
      transform: scale(1.18);
      box-shadow: 0 0 10px #B7A07CCC;
    }
    .bloc-viewport__modes {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      padding-top: 0.35rem;
      border-top: 1px solid #5A5A5A33;
    }
    .bloc-viewport__mode-btn {
      flex: 1;
      min-width: 135px;
      padding: 0.45rem 0.75rem;
      background: #151A1E;
      border: 1px solid #4A7B7C4D;
      color: #ACACAC;
      font-size: 0.73rem;
      font-weight: 500;
      letter-spacing: 0.02em;
      border-radius: 3px;
      cursor: pointer;
      transition: all 0.2s ease;
      text-align: center;
      outline: none;
    }
    .bloc-viewport__mode-btn:hover {
      border-color: #B7A07C;
      color: #FCFCFC;
      background: #1C2329;
    }
    .bloc-viewport__mode-btn.is-active {
      background: #4A7B7C29;
      border-color: #B7A07C;
      color: #B7A07C;
      box-shadow: 0 0 10px #4A7B7C33;
    }
  `;
  document.head.appendChild(style);
}

/**
 * Registry of reusable 3D simulation presets.
 */
const SIM_PRESETS = {
  'cymatic-ivm': {
    title: 'Fig 12.1 — IVM Harmonic Tensegrity & Cymatic Morphogenesis',
    controls: {
      sliders: [
        { id: 'harmonicN', label: 'Harmonic Frequency Mode (n)', min: 1, max: 6, step: 1, value: 2 },
        { id: 'tensionK', label: 'Tensegrity Pre-Stress (k)', min: 0.1, max: 1.0, step: 0.05, value: 0.65 }
      ],
      modes: [
        { id: 'tensegrity', label: 'Tensegrity Strut / Cable Web' },
        { id: 'ivm', label: 'IVM Equilibrium Grid' },
        { id: 'morphogenesis', label: 'Morphogenesis Folding' }
      ]
    },
    setup(THREE_ENGINE, scene) {
      const group = new THREE_ENGINE.Group();
      scene.add(group);

      const radius = 3.8;
      const rawCoords = [
        [0, 0, 0],
        [1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0],
        [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
        [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1],
        [0, 1.65, 0]
      ];

      const nodes = [];
      const nodeMeshes = [];
      const sphereGeo = new THREE_ENGINE.SphereGeometry(0.21, 24, 24);
      const coreGeo = new THREE_ENGINE.SphereGeometry(0.36, 32, 32);

      rawCoords.forEach((coord, idx) => {
        const isCore = idx === 0;
        const isOrbital = idx === 13;
        const vec = new THREE_ENGINE.Vector3(coord[0], coord[1], coord[2]);
        if (!isCore && !isOrbital) {
          vec.normalize().multiplyScalar(radius);
        } else if (isOrbital) {
          vec.normalize().multiplyScalar(radius * 1.32);
        }

        const r0 = vec.length();
        const theta = r0 > 0 ? Math.acos(vec.y / r0) : 0;
        const phi = Math.atan2(vec.z, vec.x);

        const mat = new THREE_ENGINE.MeshStandardMaterial({
          color: isCore
            ? STUDIO_PALETTE.cahier
            : isOrbital
            ? STUDIO_PALETTE.mossGreen
            : STUDIO_PALETTE.cymaticTeal,
          roughness: isCore ? 0.25 : 0.4,
          metalness: 0.65,
          emissive: isCore ? STUDIO_PALETTE.cahier : STUDIO_PALETTE.cymaticTeal,
          emissiveIntensity: isCore ? 0.35 : 0.15
        });

        const mesh = new THREE_ENGINE.Mesh(isCore ? coreGeo : sphereGeo, mat);
        mesh.position.copy(vec);
        mesh.userData = {
          index: idx,
          label: isCore ? 'Core (Standing Wave Source)' : `IVM Node n${idx}`,
          basePos: vec.clone(),
          r0,
          theta,
          phi,
          currentStrain: 0
        };

        group.add(mesh);
        nodes.push(mesh.userData);
        nodeMeshes.push(mesh);
      });

      const tensionPairs = [];
      const compressionPairs = [];

      for (let i = 1; i <= 12; i++) {
        compressionPairs.push([0, i]);
        for (let j = i + 1; j <= 12; j++) {
          const dist = nodes[i].basePos.distanceTo(nodes[j].basePos);
          if (dist < radius * 1.08) {
            tensionPairs.push([i, j]);
          }
        }
      }
      tensionPairs.push([13, 1], [13, 2], [13, 9], [13, 11]);

      const tensionPositions = new Float32Array(tensionPairs.length * 6);
      const tensionGeo = new THREE_ENGINE.BufferGeometry();
      tensionGeo.setAttribute('position', new THREE_ENGINE.BufferAttribute(tensionPositions, 3));
      const tensionMat = new THREE_ENGINE.LineBasicMaterial({
        color: STUDIO_PALETTE.cahier,
        transparent: true,
        opacity: 0.72
      });
      const tensionLines = new THREE_ENGINE.LineSegments(tensionGeo, tensionMat);
      group.add(tensionLines);

      const compPositions = new Float32Array(compressionPairs.length * 6);
      const compGeo = new THREE_ENGINE.BufferGeometry();
      compGeo.setAttribute('position', new THREE_ENGINE.BufferAttribute(compPositions, 3));
      const compMat = new THREE_ENGINE.LineBasicMaterial({
        color: STUDIO_PALETTE.cymaticTeal,
        transparent: true,
        opacity: 0.5
      });
      const compLines = new THREE_ENGINE.LineSegments(compGeo, compMat);
      group.add(compLines);

      const morphGeo = new THREE_ENGINE.IcosahedronGeometry(radius * 0.92, 4);
      const morphBasePos = morphGeo.attributes.position.array.slice();
      const morphMat = new THREE_ENGINE.MeshStandardMaterial({
        color: STUDIO_PALETTE.mossGreen,
        emissive: STUDIO_PALETTE.cymaticTeal,
        emissiveIntensity: 0.12,
        wireframe: true,
        transparent: true,
        opacity: 0.0
      });
      const morphMesh = new THREE_ENGINE.Mesh(morphGeo, morphMat);
      morphMesh.visible = false;
      group.add(morphMesh);

      return {
        group,
        nodeMeshes,
        update(time, params, activeMode, selectedMesh) {
          const n = params.harmonicN;
          const k = params.tensionK;
          const omega = 1.6 + n * 0.35;
          const amplitude = (1.15 - k * 0.85) * 0.65;

          nodeMeshes.forEach((mesh, idx) => {
            const d = mesh.userData;
            if (idx === 0) {
              const pulse = 1 + Math.sin(time * omega * 1.5) * 0.08 * (1 - k * 0.5);
              mesh.scale.setScalar(pulse);
              return;
            }

            const standingWave =
              Math.sin(n * d.theta) *
              Math.cos(Math.max(1, n - 1) * d.phi) *
              Math.cos(omega * time);

            const rNew = d.r0 + amplitude * standingWave;
            const scaleRatio = rNew / d.r0;

            mesh.position.copy(d.basePos).multiplyScalar(scaleRatio);
            d.currentStrain = Math.abs(standingWave * amplitude);

            if (selectedMesh === mesh) {
              mesh.material.emissive.setHex(STUDIO_PALETTE.cahier);
              mesh.material.emissiveIntensity = 0.75;
            } else {
              mesh.material.emissive.setHex(STUDIO_PALETTE.cymaticTeal);
              mesh.material.emissiveIntensity = 0.15 + d.currentStrain * 0.45;
            }
          });

          const tArr = tensionGeo.attributes.position.array;
          let tPtr = 0;
          tensionPairs.forEach(([a, b]) => {
            const posA = nodeMeshes[a].position;
            const posB = nodeMeshes[b].position;
            tArr[tPtr++] = posA.x;
            tArr[tPtr++] = posA.y;
            tArr[tPtr++] = posA.z;
            tArr[tPtr++] = posB.x;
            tArr[tPtr++] = posB.y;
            tArr[tPtr++] = posB.z;
          });
          tensionGeo.attributes.position.needsUpdate = true;

          const cArr = compGeo.attributes.position.array;
          let cPtr = 0;
          compressionPairs.forEach(([a, b]) => {
            const posA = nodeMeshes[a].position;
            const posB = nodeMeshes[b].position;
            cArr[cPtr++] = posA.x;
            cArr[cPtr++] = posA.y;
            cArr[cPtr++] = posA.z;
            cArr[cPtr++] = posB.x;
            cArr[cPtr++] = posB.y;
            cArr[cPtr++] = posB.z;
          });
          compGeo.attributes.position.needsUpdate = true;

          if (activeMode === 'tensegrity') {
            tensionMat.opacity = 0.78;
            tensionMat.color.setHex(STUDIO_PALETTE.cahier);
            compMat.opacity = 0.55;
            morphMesh.visible = false;
          } else if (activeMode === 'ivm') {
            tensionMat.opacity = 0.92;
            tensionMat.color.setHex(STUDIO_PALETTE.cymaticTeal);
            compMat.opacity = 0.85;
            morphMesh.visible = false;
          } else if (activeMode === 'morphogenesis') {
            tensionMat.opacity = 0.28;
            compMat.opacity = 0.18;
            morphMesh.visible = true;
            morphMat.opacity = 0.52;

            const posAttr = morphGeo.attributes.position;
            const arr = posAttr.array;
            for (let i = 0; i < arr.length; i += 3) {
              const bx = morphBasePos[i];
              const by = morphBasePos[i + 1];
              const bz = morphBasePos[i + 2];
              const len = Math.sqrt(bx * bx + by * by + bz * bz);
              const th = Math.acos(by / len);
              const ph = Math.atan2(bz, bx);

              const fold =
                Math.sin(n * 2 * th + time * omega) *
                Math.cos(n * 2 * ph - time * omega * 0.5) *
                (0.38 * (1.15 - k * 0.7));

              const factor = (len + fold) / len;
              arr[i] = bx * factor;
              arr[i + 1] = by * factor;
              arr[i + 2] = bz * factor;
            }
            posAttr.needsUpdate = true;
          }

          group.rotation.y += 0.0022;
        }
      };
    }
  },

  'fascial-tensegrity': {
    title: 'Fig 8.1 — 6-Strut Tensegrity Icosahedron (Snelson-Fuller Living Architecture)',
    controls: {
      sliders: [
        { id: 'tensionK', label: 'Continuous Fascial Pre-Stress (k)', min: 0.1, max: 1.0, step: 0.05, value: 0.70 },
        { id: 'recoilAmp', label: 'Dynamic Recoil Response (A)', min: 0.0, max: 1.0, step: 0.05, value: 0.45 }
      ],
      modes: [
        { id: 'biotensegrity', label: 'Dynamic Biotensegrity' },
        { id: 'compression', label: 'Discontinuous Compression' },
        { id: 'fascia', label: 'Continuous Fascial Web' }
      ]
    },
    setup(THREE_ENGINE, scene) {
      const group = new THREE_ENGINE.Group();
      scene.add(group);

      const phi = (1 + Math.sqrt(5)) / 2;
      const scale = 2.4;

      const strutDefs = [
        { pair: [new THREE_ENGINE.Vector3(-1, 0, phi), new THREE_ENGINE.Vector3(1, 0, phi)], label: 'Strut A1 (Sagittal Vector)' },
        { pair: [new THREE_ENGINE.Vector3(-1, 0, -phi), new THREE_ENGINE.Vector3(1, 0, -phi)], label: 'Strut A2 (Sagittal Counter)' },
        { pair: [new THREE_ENGINE.Vector3(0, phi, 1), new THREE_ENGINE.Vector3(0, phi, -1)], label: 'Strut B1 (Coronal Vector)' },
        { pair: [new THREE_ENGINE.Vector3(0, -phi, 1), new THREE_ENGINE.Vector3(0, -phi, -1)], label: 'Strut B2 (Coronal Counter)' },
        { pair: [new THREE_ENGINE.Vector3(phi, 1, 0), new THREE_ENGINE.Vector3(phi, -1, 0)], label: 'Strut C1 (Transverse Vector)' },
        { pair: [new THREE_ENGINE.Vector3(-phi, 1, 0), new THREE_ENGINE.Vector3(-phi, -1, 0)], label: 'Strut C2 (Transverse Counter)' }
      ];

      const vertices = [];
      const nodeMeshes = [];
      const strutMeshes = [];

      const nodeGeo = new THREE_ENGINE.SphereGeometry(0.14, 20, 20);
      const strutMat = new THREE_ENGINE.MeshStandardMaterial({
        color: STUDIO_PALETTE.cahier,
        metalness: 0.8,
        roughness: 0.28,
        emissive: STUDIO_PALETTE.cahier,
        emissiveIntensity: 0.18
      });

      strutDefs.forEach((def, sIdx) => {
        const vA = def.pair[0].clone().multiplyScalar(scale);
        const vB = def.pair[1].clone().multiplyScalar(scale);
        const idxA = vertices.length;
        const idxB = vertices.length + 1;
        vertices.push(vA, vB);

        [vA, vB].forEach((pos, subIdx) => {
          const vIdx = subIdx === 0 ? idxA : idxB;
          const nodeMat = new THREE_ENGINE.MeshStandardMaterial({
            color: STUDIO_PALETTE.cymaticTeal,
            roughness: 0.35,
            metalness: 0.65,
            emissive: STUDIO_PALETTE.cymaticTeal,
            emissiveIntensity: 0.25
          });
          const nMesh = new THREE_ENGINE.Mesh(nodeGeo, nodeMat);
          nMesh.position.copy(pos);
          nMesh.userData = {
            index: vIdx,
            strutIndex: sIdx,
            label: `${def.label} · Node ${vIdx + 1}`,
            basePos: pos.clone(),
            currentStrain: 0
          };
          group.add(nMesh);
          nodeMeshes.push(nMesh);
        });

        const strutLength = vA.distanceTo(vB);
        const strutGeo = new THREE_ENGINE.CylinderGeometry(0.065, 0.065, strutLength, 16);
        const sMesh = new THREE_ENGINE.Mesh(strutGeo, strutMat);

        const mid = new THREE_ENGINE.Vector3().addVectors(vA, vB).multiplyScalar(0.5);
        sMesh.position.copy(mid);
        sMesh.quaternion.setFromUnitVectors(new THREE_ENGINE.Vector3(0, 1, 0), new THREE_ENGINE.Vector3().subVectors(vB, vA).normalize());
        sMesh.userData = {
          strutIndex: sIdx,
          label: def.label,
          idxA,
          idxB,
          baseMid: mid.clone()
        };
        group.add(sMesh);
        strutMeshes.push(sMesh);
      });

      const tensionPairs = [];
      const edgeThreshold = 2 * scale * 1.05;
      for (let i = 0; i < vertices.length; i++) {
        for (let j = i + 1; j < vertices.length; j++) {
          const isSameStrut = (Math.floor(i / 2) === Math.floor(j / 2));
          if (!isSameStrut && vertices[i].distanceTo(vertices[j]) <= edgeThreshold) {
            tensionPairs.push([i, j]);
          }
        }
      }

      const tensionPositions = new Float32Array(tensionPairs.length * 6);
      const tensionGeo = new THREE_ENGINE.BufferGeometry();
      tensionGeo.setAttribute('position', new THREE_ENGINE.BufferAttribute(tensionPositions, 3));
      const tensionMat = new THREE_ENGINE.LineBasicMaterial({
        color: STUDIO_PALETTE.cymaticTeal,
        transparent: true,
        opacity: 0.85
      });
      const tensionLines = new THREE_ENGINE.LineSegments(tensionGeo, tensionMat);
      group.add(tensionLines);

      const slingPairs = [
        [0, 4], [1, 5], [2, 6], [3, 7], [8, 0], [9, 1], [10, 2], [11, 3]
      ];
      const slingPositions = new Float32Array(slingPairs.length * 6);
      const slingGeo = new THREE_ENGINE.BufferGeometry();
      slingGeo.setAttribute('position', new THREE_ENGINE.BufferAttribute(slingPositions, 3));
      const slingMat = new THREE_ENGINE.LineBasicMaterial({
        color: STUDIO_PALETTE.mossGreen,
        transparent: true,
        opacity: 0.45
      });
      const slingLines = new THREE_ENGINE.LineSegments(slingGeo, slingMat);
      group.add(slingLines);

      return {
        group,
        nodeMeshes,
        update(time, params, activeMode, selectedMesh) {
          const k = params.tensionK !== undefined ? params.tensionK : 0.70;
          const a = params.recoilAmp !== undefined ? params.recoilAmp : 0.45;
          const omega = 1.85;

          strutDefs.forEach((def, sIdx) => {
            const sMesh = strutMeshes[sIdx];
            const d = sMesh.userData;
            const nodeA = nodeMeshes[d.idxA];
            const nodeB = nodeMeshes[d.idxB];

            const phaseShift = sIdx * (Math.PI / 3);
            const recoilOsc = Math.sin(time * omega + phaseShift) * (0.18 * a) * (1.1 - k * 0.6);

            const vDir = new THREE_ENGINE.Vector3().subVectors(nodeB.userData.basePos, nodeA.userData.basePos).normalize();
            const orthoPush = new THREE_ENGINE.Vector3(
              Math.sin(time * 0.8 + sIdx),
              Math.cos(time * 0.9 + sIdx),
              Math.sin(time * 0.7 - sIdx)
            ).multiplyScalar(recoilOsc);

            const posA = nodeA.userData.basePos.clone().add(orthoPush).addScaledVector(vDir, -recoilOsc * 0.5);
            const posB = nodeB.userData.basePos.clone().add(orthoPush).addScaledVector(vDir, recoilOsc * 0.5);

            nodeA.position.copy(posA);
            nodeB.position.copy(posB);
            nodeA.userData.currentStrain = Math.abs(recoilOsc);
            nodeB.userData.currentStrain = Math.abs(recoilOsc);

            const mid = new THREE_ENGINE.Vector3().addVectors(posA, posB).multiplyScalar(0.5);
            sMesh.position.copy(mid);
            sMesh.quaternion.setFromUnitVectors(new THREE_ENGINE.Vector3(0, 1, 0), new THREE_ENGINE.Vector3().subVectors(posB, posA).normalize());

            [nodeA, nodeB].forEach((n) => {
              if (selectedMesh === n) {
                n.material.emissive.setHex(STUDIO_PALETTE.cahier);
                n.material.emissiveIntensity = 0.9;
              } else {
                n.material.emissive.setHex(STUDIO_PALETTE.cymaticTeal);
                n.material.emissiveIntensity = 0.2 + n.userData.currentStrain * 0.6;
              }
            });
          });

          const tArr = tensionGeo.attributes.position.array;
          let tPtr = 0;
          tensionPairs.forEach(([iA, iB]) => {
            const pA = nodeMeshes[iA].position;
            const pB = nodeMeshes[iB].position;
            tArr[tPtr++] = pA.x;
            tArr[tPtr++] = pA.y;
            tArr[tPtr++] = pA.z;
            tArr[tPtr++] = pB.x;
            tArr[tPtr++] = pB.y;
            tArr[tPtr++] = pB.z;
          });
          tensionGeo.attributes.position.needsUpdate = true;

          const sArr = slingGeo.attributes.position.array;
          let sPtr = 0;
          slingPairs.forEach(([iA, iB]) => {
            const pA = nodeMeshes[iA].position;
            const pB = nodeMeshes[iB].position;
            sArr[sPtr++] = pA.x;
            sArr[sPtr++] = pA.y;
            sArr[sPtr++] = pA.z;
            sArr[sPtr++] = pB.x;
            sArr[sPtr++] = pB.y;
            sArr[sPtr++] = pB.z;
          });
          slingGeo.attributes.position.needsUpdate = true;

          if (activeMode === 'biotensegrity') {
            strutMat.opacity = 1.0;
            tensionMat.opacity = 0.85;
            tensionMat.color.setHex(STUDIO_PALETTE.cymaticTeal);
            slingMat.opacity = 0.40;
          } else if (activeMode === 'compression') {
            strutMat.opacity = 1.0;
            tensionMat.opacity = 0.18;
            tensionMat.color.setHex(STUDIO_PALETTE.textSilver);
            slingMat.opacity = 0.08;
          } else if (activeMode === 'fascia') {
            strutMat.opacity = 0.28;
            tensionMat.opacity = 0.95;
            tensionMat.color.setHex(STUDIO_PALETTE.cahier);
            slingMat.opacity = 0.65;
          }

          group.rotation.y += 0.0028;
          group.rotation.x = Math.sin(time * 0.3) * 0.08;
        }
      };
    }
  },

  'roche-velocity': {
    title: 'Fig 4.1 — Gravitational Shear & Roche Limit Disruption',
    controls: {
      sliders: [
        { id: 'radialDistance', label: 'Orbital Radius (r / Rp)', min: 1.10, max: 2.80, step: 0.02, value: 1.626 },
        { id: 'particleViscosity', label: 'Tidal Shear Coherence (μ)', min: 0.10, max: 1.00, step: 0.05, value: 0.65 }
      ],
      modes: [
        { id: 'rocheField', label: 'Tidal Shear Stress' },
        { id: 'velocityWell', label: 'Keplerian Velocity' },
        { id: 'resonanceGaps', label: 'Harmonic Gaps' }
      ]
    },
    setup(THREE_ENGINE, scene) {
      const group = new THREE_ENGINE.Group();
      scene.add(group);

      group.rotation.x = 0.24;
      group.rotation.z = -0.08;

      const R_PLANET = 1.12;
      const ROCHE_THRESHOLD = 2.44;

      const planetGeo = new THREE_ENGINE.SphereGeometry(R_PLANET, 48, 48);
      const planetMat = new THREE_ENGINE.MeshStandardMaterial({
        color: STUDIO_PALETTE.cahier,
        metalness: 0.52,
        roughness: 0.38,
        emissive: STUDIO_PALETTE.cahier,
        emissiveIntensity: 0.14
      });
      const planetMesh = new THREE_ENGINE.Mesh(planetGeo, planetMat);
      planetMesh.position.set(0, 0, 0);
      group.add(planetMesh);

      const rocheGeo = new THREE_ENGINE.RingGeometry(ROCHE_THRESHOLD - 0.016, ROCHE_THRESHOLD + 0.016, 128);
      const rocheMat = new THREE_ENGINE.MeshBasicMaterial({
        color: 0xB4481C,
        side: THREE_ENGINE.DoubleSide,
        transparent: true,
        opacity: 0.88
      });
      const rocheRing = new THREE_ENGINE.Mesh(rocheGeo, rocheMat);
      rocheRing.rotation.x = Math.PI * 0.5;
      group.add(rocheRing);

      const ringDecks = [
        { rIn: 1.220, rOut: 1.626, color: STUDIO_PALETTE.cahier, op: 0.42 },
        { rIn: 1.681, rOut: 1.952, color: STUDIO_PALETTE.cymaticTeal, op: 0.48 },
        { rIn: 2.012, rOut: 2.440, color: STUDIO_PALETTE.mossGreen, op: 0.32 }
      ];

      const deckMeshes = [];
      ringDecks.forEach((deck) => {
        const dGeo = new THREE_ENGINE.RingGeometry(deck.rIn, deck.rOut, 128);
        const dMat = new THREE_ENGINE.MeshBasicMaterial({
          color: deck.color,
          side: THREE_ENGINE.DoubleSide,
          transparent: true,
          opacity: deck.op
        });
        const dMesh = new THREE_ENGINE.Mesh(dGeo, dMat);
        dMesh.rotation.x = Math.PI * 0.5;
        group.add(dMesh);
        deckMeshes.push({ mesh: dMesh, baseOpacity: deck.op });
      });

      const moonGeo = new THREE_ENGINE.SphereGeometry(0.20, 28, 28);
      const moonMat = new THREE_ENGINE.MeshStandardMaterial({
        color: 0xFCFCFC,
        roughness: 0.30,
        metalness: 0.70,
        emissive: STUDIO_PALETTE.cahier,
        emissiveIntensity: 0.28
      });
      const moonMesh = new THREE_ENGINE.Mesh(moonGeo, moonMat);
      group.add(moonMesh);

      const DEBRIS_COUNT = 240;
      const debrisGeo = new THREE_ENGINE.BufferGeometry();
      const debrisPositions = new Float32Array(DEBRIS_COUNT * 3);
      debrisGeo.setAttribute('position', new THREE_ENGINE.BufferAttribute(debrisPositions, 3));

      const debrisMat = new THREE_ENGINE.PointsMaterial({
        color: STUDIO_PALETTE.cahier,
        size: 0.052,
        transparent: true,
        opacity: 0.0
      });
      const debrisPoints = new THREE_ENGINE.Points(debrisGeo, debrisMat);
      group.add(debrisPoints);

      let orbitalAngle = 0;

      return {
        group,
        nodeMeshes: [moonMesh],
        update(time, params, activeMode) {
          const r = params.radialDistance !== undefined ? params.radialDistance : 1.626;
          const mu = params.particleViscosity !== undefined ? params.particleViscosity : 0.65;

          const orbitalSpeed = (1.45 / Math.sqrt(Math.max(0.8, r))) * 0.024;
          orbitalAngle += orbitalSpeed;

          const posX = Math.cos(orbitalAngle) * r;
          const posZ = Math.sin(orbitalAngle) * r;
          moonMesh.position.set(posX, 0, posZ);

          const isInsideRoche = r <= ROCHE_THRESHOLD;
          const tidalStrain = Math.max(0, (ROCHE_THRESHOLD - r) / (ROCHE_THRESHOLD - 1.10));

          if (isInsideRoche) {
            const stretchRadial = 1.0 + tidalStrain * (1.75 - mu * 0.45);
            const compressOrtho = Math.max(0.12, 1.0 - tidalStrain * 0.60);

            moonMesh.scale.set(stretchRadial, compressOrtho, compressOrtho);
            moonMesh.quaternion.setFromUnitVectors(
              new THREE_ENGINE.Vector3(1, 0, 0),
              new THREE_ENGINE.Vector3(posX, 0, posZ).normalize()
            );

            moonMat.color.setHex(0xB4481C);
            moonMat.emissive.setHex(0xB4481C);
            moonMat.emissiveIntensity = 0.35 + tidalStrain * 0.60;
            moonMat.opacity = Math.max(0.18, 1.0 - tidalStrain * 0.88);
            moonMat.transparent = true;

            debrisMat.opacity = tidalStrain * 0.95;
            const posArr = debrisGeo.attributes.position.array;
            for (let i = 0; i < DEBRIS_COUNT; i++) {
              const spread = (i / DEBRIS_COUNT - 0.5) * (0.90 + tidalStrain * 1.35);
              const subAngle = orbitalAngle + spread;
              const subR = r + (Math.sin(i * 3.4 + time * 4.2) * 0.075 * tidalStrain) / Math.max(0.1, mu);

              posArr[i * 3]     = Math.cos(subAngle) * subR;
              posArr[i * 3 + 1] = (Math.sin(i * 4.8 + time * 3.2) * 0.022 * tidalStrain);
              posArr[i * 3 + 2] = Math.sin(subAngle) * subR;
            }
            debrisGeo.attributes.position.needsUpdate = true;
          } else {
            moonMesh.scale.set(1.0, 1.0, 1.0);
            moonMat.color.setHex(0xFCFCFC);
            moonMat.emissive.setHex(STUDIO_PALETTE.cahier);
            moonMat.emissiveIntensity = 0.28;
            moonMat.opacity = 1.0;
            moonMat.transparent = false;
            debrisMat.opacity = 0.0;
          }

          if (activeMode === 'rocheField') {
            rocheMat.opacity = 0.95;
            rocheMat.color.setHex(0xB4481C);
            deckMeshes.forEach((d) => { d.mesh.material.opacity = d.baseOpacity * 0.45; });
          } else if (activeMode === 'velocityWell') {
            rocheMat.opacity = 0.40;
            rocheMat.color.setHex(STUDIO_PALETTE.textSilver);
            deckMeshes.forEach((d) => { d.mesh.material.opacity = d.baseOpacity * 0.95; });
          } else if (activeMode === 'resonanceGaps') {
            rocheMat.opacity = 0.30;
            deckMeshes.forEach((d, idx) => {
              d.mesh.material.opacity = idx === 1 ? 0.92 : 0.20;
            });
          }

          group.rotation.y += 0.0010;
        }
      };
    }
  }
};

/**
 * Mounts any `.bloc-viewport` inside the provided container (or document).
 * Automatically unmounts any previously running viewport first.
 */
export function mountBlocViewport(rootContainer = document) {
  unmountBlocViewport();

  const figureEl = rootContainer.querySelector('.bloc-viewport[data-sim]');
  if (!figureEl) return null;

  const simKey = figureEl.getAttribute('data-sim');
  const preset = SIM_PRESETS[simKey];
  if (!preset) {
    return null;
  }

  try {
    injectViewportStyles();

    const state = {
      params: {},
      activeMode: preset.controls.modes[0]?.id || 'default',
      selectedMesh: null
    };
    preset.controls.sliders.forEach((s) => {
      state.params[s.id] = s.value;
    });

    figureEl.innerHTML = `
      <div class="bloc-viewport__header" title="Click to expand 3D simulation in lightbox">
        <span class="bloc-viewport__title">${preset.title}</span>
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <span class="bloc-viewport__telemetry" data-vp-telemetry>
            ${simKey === 'roche-velocity'
              ? `Radius: r = ${state.params.radialDistance.toFixed(3)} Rp · Roche: r = 2.440`
              : `Pre-stress: k = ${state.params.tensionK ? state.params.tensionK.toFixed(2) : '1.00'}`}
          </span>
          <span style="font-family: var(--font-mono, monospace); font-size: 8px; letter-spacing: 0.05em; color: #B7A07C; background: #080808E6; border: 1px solid #B7A07C4D; padding: 2px 6px; border-radius: 2px; text-transform: uppercase; pointer-events: none;">Expand ⤢</span>
        </div>
      </div>
      <div class="bloc-viewport__canvas-wrap" data-vp-canvas-wrap>
        <div class="bloc-viewport__hud">
          <span class="bloc-viewport__guidance">Drag to orbit · Scroll to zoom · Click node to inspect</span>
          <span class="bloc-viewport__node-readout" data-vp-readout>
            ${simKey === 'roche-velocity'
              ? (state.params.radialDistance <= 2.440 ? 'Tidal Disruption: Extreme Shearing Stress' : 'Orbital Equilibrium: Moon Coalescence Stable')
              : 'Floating Fulcrum: Omnidirectional Tension Balanced'}
          </span>
        </div>
      </div>
      <div class="bloc-viewport__controls">
        <div class="bloc-viewport__sliders" data-vp-sliders></div>
        <div class="bloc-viewport__modes" data-vp-modes></div>
      </div>
    `;

    const headerEl = figureEl.querySelector('.bloc-viewport__header');
    headerEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (window.openBlocLightbox) {
        window.openBlocLightbox(simKey, preset.title);
      }
    });

    const canvasWrap = figureEl.querySelector('[data-vp-canvas-wrap]');
    const telemetryEl = figureEl.querySelector('[data-vp-telemetry]');
    const readoutEl = figureEl.querySelector('[data-vp-readout]');
    const slidersWrap = figureEl.querySelector('[data-vp-sliders]');
    const modesWrap = figureEl.querySelector('[data-vp-modes]');

    preset.controls.sliders.forEach((sliderCfg) => {
      const group = document.createElement('div');
      group.className = 'bloc-viewport__control-group';
      group.innerHTML = `
        <div class="bloc-viewport__label-row">
          <span>${sliderCfg.label}</span>
          <span class="bloc-viewport__val" data-val-for="${sliderCfg.id}">${sliderCfg.value}</span>
        </div>
        <input type="range" class="bloc-viewport__slider"
          min="${sliderCfg.min}" max="${sliderCfg.max}" step="${sliderCfg.step}" value="${sliderCfg.value}" />
      `;
      const input = group.querySelector('input');
      const valSpan = group.querySelector(`[data-val-for="${sliderCfg.id}"]`);
      input.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        state.params[sliderCfg.id] = val;
        valSpan.textContent = val;

        if (simKey === 'roche-velocity') {
          const rVal = state.params.radialDistance;
          telemetryEl.textContent = `Radius: r = ${rVal.toFixed(3)} Rp · Roche: r = 2.440`;
          readoutEl.textContent = rVal <= 2.440
            ? `Tidal Disruption: Radial Shear Δv Active (r = ${rVal.toFixed(2)})`
            : `Orbital Equilibrium: Moon Stable Outside Roche (r = ${rVal.toFixed(2)})`;
        } else {
          telemetryEl.textContent = `Pre-stress: k = ${(state.params.tensionK || 0).toFixed(2)} · Recoil: A = ${(state.params.recoilAmp || state.params.harmonicN || 0).toFixed(2)}`;
        }
      });
      slidersWrap.appendChild(group);
    });

    preset.controls.modes.forEach((modeCfg, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `bloc-viewport__mode-btn ${idx === 0 ? 'is-active' : ''}`;
      btn.textContent = modeCfg.label;
      btn.addEventListener('click', () => {
        state.activeMode = modeCfg.id;
        modesWrap.querySelectorAll('.bloc-viewport__mode-btn').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
      });
      modesWrap.appendChild(btn);
    });

    const width = canvasWrap.clientWidth || 560;
    const height = canvasWrap.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    canvasWrap.insertBefore(renderer.domElement, canvasWrap.firstChild);

    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.65);
    scene.add(ambientLight);

    const keyLight = new THREE.PointLight(STUDIO_PALETTE.cahier, 1.85, 30);
    keyLight.position.set(8, 10, 8);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(STUDIO_PALETTE.cymaticTeal, 1.45, 30);
    rimLight.position.set(-8, -6, -6);
    scene.add(rimLight);

    const simInstance = preset.setup(THREE, scene, state);

    const spherical = { radius: 10.8, theta: 0.65, phi: 1.20 };
    let isDragging = false;
    let pointerDownPos = { x: 0, y: 0 };
    let prevPointer = { x: 0, y: 0 };

    function updateCameraOrbit() {
      spherical.phi = Math.max(0.15, Math.min(Math.PI - 0.15, spherical.phi));
      spherical.radius = Math.max(4.5, Math.min(22, spherical.radius));
      camera.position.x = spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta);
      camera.position.y = spherical.radius * Math.cos(spherical.phi);
      camera.position.z = spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta);
      camera.lookAt(0, 0, 0);
    }
    updateCameraOrbit();

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onPointerDown = (e) => {
      e.stopPropagation();
      isDragging = true;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      prevPointer = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevPointer.x;
      const dy = e.clientY - prevPointer.y;
      prevPointer = { x: e.clientX, y: e.clientY };
      spherical.theta -= dx * 0.007;
      spherical.phi -= dy * 0.007;
      updateCameraOrbit();
    };

    const onPointerUp = (e) => {
      if (!isDragging) return;
      isDragging = false;

      const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moveDist < 5 && simInstance.nodeMeshes) {
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);

        const hits = raycaster.intersectObjects(simInstance.nodeMeshes);
        if (hits.length > 0) {
          const hitMesh = hits[0].object;
          state.selectedMesh = hitMesh;
          const rCurrent = hitMesh.position.length();
          readoutEl.textContent = rCurrent <= 2.44
            ? `Particulate Shear: Inside Roche Limit (r = ${rCurrent.toFixed(2)})`
            : `Moon Body: Gravitational Coherence Intact (r = ${rCurrent.toFixed(2)})`;
        } else {
          state.selectedMesh = null;
        }
      }
    };

    const onWheel = (e) => {
      e.preventDefault();
      e.stopPropagation();
      spherical.radius += e.deltaY * 0.006;
      updateCameraOrbit();
    };

    canvasWrap.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvasWrap.addEventListener('wheel', onWheel, { passive: false });

    const resizeObserver = new ResizeObserver(() => {
      const w = canvasWrap.clientWidth;
      const h = canvasWrap.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(canvasWrap);

    let rafId = null;
    const startTime = performance.now();

    function animate(now) {
      rafId = requestAnimationFrame(animate);
      const elapsed = (now - startTime) * 0.001;
      simInstance.update(elapsed, state.params, state.activeMode, state.selectedMesh);
      renderer.render(scene, camera);
    }
    rafId = requestAnimationFrame(animate);

    activeInstance = {
      cleanup() {
        if (rafId) cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
        canvasWrap.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        canvasWrap.removeEventListener('wheel', onWheel);

        scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        });
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      }
    };

    return activeInstance;
  } catch (err) {
    console.warn('[BlocViewport] Initializer caught error (non-fatal):', err);
    return null;
  }
}

/**
 * Cleanly stops the animation loop and releases WebGL GPU memory
 * when the reading panel closes or switches nodes.
 */
export function unmountBlocViewport() {
  if (activeInstance) {
    try {
      activeInstance.cleanup();
    } catch (err) {
      console.warn('[BlocViewport] Cleanup error ignored:', err);
    }
    activeInstance = null;
  }
}

window.BlocViewport = {
  mount: mountBlocViewport,
  unmount: unmountBlocViewport
};