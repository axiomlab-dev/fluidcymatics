/* =========================================================================
   FLUIDCYMATICS STARFIELD ENGINE (js/_starfield.app.js)
   Micro-Cluster Stellar Mist & Visible Galactic Formations
   =========================================================================
   Architecture Overview:
   - Standalone HTML5 2D Canvas render loop completely decoupled from CSS :root
     timing variables and 3D WebGL scene graphs.
   - High-density clustered mist veils aggregated across negative space windows.
   - Guaranteed single-pixel retina presence (no sub-pixel extinction).
   - Frame-rate independent delta time (dt) calculation for consistent pacing.
   - Support for 2D Celestial Rings with axial inclination and front/back depth.
   - Intelligent lifecycle pause & resume on window blur / tab visibility change.
   - Desktop 30 FPS throttle lock & path batching (eliminates 3,200 draw calls).
   - Drawer-aware dormancy: skips rendering when dossier panel is open.
   - Complete developer comment and celestial body topology retention.
   ========================================================================= */

(() => {
  // --- Canvas Context & State Initialization ---
  const canvas = document.getElementById('starfield-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  let stars = [];
  let planets = [];
  const count = 3200; // Dense particle envelope for luminous mist clouds
  let lastTime = performance.now();
  let lastRenderTime = 0;
  let isPaused = false;
  let animationFrameId = null;

  // Frame pacing budget: 30 FPS ceiling (~33.3ms interval)
  // Frees GPU command buffer for concurrent 3D WebGL operations on Retina viewports
  const FRAME_INTERVAL = 1000 / 30;

  /**
   * Strict Hex to 8-Digit Hexadecimal Conversion Engine.
   * Directly maps #RRGGBB base tokens to #RRGGBBAA using 2-digit alpha hex.
   * Completely avoids raw rgb() or rgba() string definitions.
   */
  function hexWithAlpha(hexStr, alpha) {
    const cleanHex = hexStr.replace('#', '').trim();
    let r = 'FF', g = 'FF', b = 'FF';

    if (cleanHex.length === 6) {
      r = cleanHex.substring(0, 2);
      g = cleanHex.substring(2, 4);
      b = cleanHex.substring(4, 6);
    } else if (cleanHex.length === 3) {
      r = cleanHex[0] + cleanHex[0];
      g = cleanHex[1] + cleanHex[1];
      b = cleanHex[2] + cleanHex[2];
    }

    const clampedAlpha = Math.max(0.0, Math.min(1.0, alpha));
    const alphaInt = Math.round(clampedAlpha * 255);
    const alphaHex = alphaInt.toString(16).padStart(2, '0').toUpperCase();

    return `#${r}${g}${b}${alphaHex}`;
  }

  // --- Spectral Distribution Configuration ---
  const starSpectrums = [
    { hex: '#FCFCFC', weight: 0.62 }, // Piercing Pure White
    { hex: '#C3E6FF', weight: 0.28 }, // Cool O/B-Type Cyan-White
    { hex: '#FFF2D7', weight: 0.10 }  // Warm Solar Ochre / Cahier
  ];

  function pickWeightedSpectrum() {
    const r = Math.random();
    let cumulative = 0;
    for (let s of starSpectrums) {
      cumulative += s.weight;
      if (r <= cumulative) return s.hex;
    }
    return '#FCFCFC';
  }

  // Persistent Pass-1 Batch Cache to eliminate GC allocation thrashing
  const bucketAlphaValues = [0.22, 0.46, 0.72, 0.95];
  const staticBuckets = {
    '#FCFCFC': [[], [], [], []],
    '#C3E6FF': [[], [], [], []],
    '#FFF2D7': [[], [], [], []]
  };

  const precomputedColors = {
    '#FCFCFC': bucketAlphaValues.map(a => hexWithAlpha('#FCFCFC', a)),
    '#C3E6FF': bucketAlphaValues.map(a => hexWithAlpha('#C3E6FF', a)),
    '#FFF2D7': bucketAlphaValues.map(a => hexWithAlpha('#FFF2D7', a))
  };

  function resize() {
    const prevWidth = canvas.width || window.innerWidth;
    const prevHeight = canvas.height || window.innerHeight;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    if (stars.length === 0) {
      initStars();
    } else {
      // Reposition existing stars proportionally on resize without GC thrash or re-seeding
      const scaleX = canvas.width / prevWidth;
      const scaleY = canvas.height / prevHeight;
      for (let i = 0; i < stars.length; i++) {
        stars[i].x = (stars[i].x * scaleX) % canvas.width;
        stars[i].y = (stars[i].y * scaleY) % canvas.height;
      }
    }

    if (planets.length === 0) {
      initPlanets();
    }
  }

  /**
   * Generates Gaussian-distributed offsets around cluster centroids.
   */
  function gaussianRandom(mean = 0, stdev = 1) {
    let u = 1 - Math.random();
    let v = Math.random();
    let z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return z * stdev + mean;
  }

  /**
   * Populates the background buffer using clustered formation dynamics.
   * Produces visible galactic dust corridors and open cluster formations.
   */
  function initStars() {
    stars = [];

    // Macro cluster centroids focused directly into visible stage channels
    const clusters = [
      { x: canvas.width * 0.18, y: canvas.height * 0.24, spreadX: canvas.width * 0.10, spreadY: canvas.height * 0.08, weight: 0.26 }, // Sun-adjacent veil
      { x: canvas.width * 0.33, y: canvas.height * 0.35, spreadX: canvas.width * 0.12, spreadY: canvas.height * 0.10, weight: 0.24 }, // Saddle mist corridor
      { x: canvas.width * 0.46, y: canvas.height * 0.18, spreadX: canvas.width * 0.08, spreadY: canvas.height * 0.07, weight: 0.18 }, // Upper matrix flank
      { x: canvas.width * 0.78, y: canvas.height * 0.25, spreadX: canvas.width * 0.14, spreadY: canvas.height * 0.09, weight: 0.18 }, // Ring backdrop dusting
      { x: canvas.width * 0.88, y: canvas.height * 0.38, spreadX: canvas.width * 0.09, spreadY: canvas.height * 0.07, weight: 0.14 }  // High right flank
    ];

    for (let i = 0; i < count; i++) {
      let x, y;
      const isFormation = Math.random() < 0.82;

      if (isFormation) {
        if (Math.random() < 0.45) {
          // Continuous galactic ribbon connecting the sun quadrant across mid-sky
          const t = Math.random();
          const baseX = canvas.width * (0.10 + t * 0.65);
          const baseY = canvas.height * (0.16 + t * 0.30);
          x = gaussianRandom(baseX, canvas.width * 0.038);
          y = gaussianRandom(baseY, canvas.height * 0.045);
        } else {
          // Centroid Gaussian node
          const r = Math.random();
          let cum = 0;
          let selected = clusters[0];
          for (let c of clusters) {
            cum += c.weight;
            if (r <= cum) {
              selected = c;
              break;
            }
          }
          x = gaussianRandom(selected.x, selected.spreadX);
          y = gaussianRandom(selected.y, selected.spreadY);
        }
      } else {
        // Deep background vacuum dusting
        x = Math.random() * canvas.width;
        y = Math.random() * canvas.height;
      }

      const finalX = (x + canvas.width) % canvas.width;
      const finalY = (y + canvas.height) % canvas.height;

      // Hierarchy: Guaranteed physical pixel presence for display visibility
      const sizeRoll = Math.random();
      let size, baseAlpha;

      if (sizeRoll < 0.80) {
        // 80%: Crisp single-pixel mist dust
        size = Math.random() * 0.30 + 0.52;
        baseAlpha = Math.random() * 0.28 + 0.22;
      } else if (sizeRoll < 0.95) {
        // 15%: Medium needle star
        size = Math.random() * 0.30 + 0.82;
        baseAlpha = Math.random() * 0.30 + 0.42;
      } else {
        // 5%: Primary anchor points
        size = Math.random() * 0.35 + 1.15;
        baseAlpha = Math.random() * 0.20 + 0.65;
      }

      // Calm Twinkle Dynamics: 55% stationary mist; remainder cycle slowly over 14-24s
      const isStatic = Math.random() < 0.55;
      const speed = isStatic ? 0.0 : (Math.random() * 0.024 + 0.008);

      stars.push({
        x: finalX,
        y: finalY,
        size: size,
        alpha: baseAlpha,
        minAlpha: baseAlpha * 0.75,
        maxAlpha: Math.min(1.0, baseAlpha * 1.15),
        speed: speed,
        direction: Math.random() > 0.5 ? 1 : -1,
        baseHex: pickWeightedSpectrum()
      });
    }
  }

  /**
   * Spawns the shooting star along a strictly locked parallel celestial heading,
   * fully constrained to the top hemisphere of the viewport (yRatio 0.04 to 0.38).
   */
  function launchShootingStar(star) {
    if (star.calibrationLock) {
      // Loop repeatedly from the exact test coordinates
      star.xRatio = star.originX;
      star.yRatio = star.originY;
    } else {
      // Pick random origin point strictly within the upper hemisphere of the viewport
      star.xRatio = 0.15 + Math.random() * 0.70;
      star.yRatio = 0.04 + Math.random() * 0.34;
    }

    // Reset trajectory progress without re-assigning redundant flight properties
    star.distanceTraveled = 0.0;
    star.isActive = true;
    star.lifeProgress = 0.0;
  }

  /**
   * Topology definition for persistent celestial bodies.
   * Positions are normalized to viewport ratios (xRatio, yRatio) to preserve composition.
   */
  function initPlanets() {
    planets = [
      {
        // -------------------------------------------------------------
        // BODY 0: "Blue VORTEX GIANT"
        // Swirling electric-blue cybernetic gas giant
        // Location: Top, between Sun and Ringed1.
        // -------------------------------------------------------------
        xRatio: 0.36,
        yRatio: 0.16,
        radius: 4.0,
        hasRings: false,
        glowSpread: 2.0,
        glowOffsetY: 0.0,
        hexCore: '#00DCFF',
        hexGlow: '#0064B4',

        // --- ACTIVE HARMONIC BREATHING CONTROLS ---
        pulseSpeed: 1.2,
        pulseBase: 0.70,
        pulseAmp: 0.36,
        phase: 0.18
      },
      {
        // -------------------------------------------------------------
        // BODY 1: "HIGH FLANK PALE BEACON"
        // Soft white-teal terrestrial dwarf star with extended atmospheric halo
        // Location: Upper-Right corner, DONE
        // -------------------------------------------------------------
        xRatio: 0.916,
        yRatio: 0.203,
        radius: 6.2,
        hasRings: false,
        glowSpread: 12.2,
        glowOffsetY: 0.9,
        hexCore: '#D7E1DC',
        hexGlow: '#87A09B',
        pulseSpeed: 0.8,
        pulseBase: 0.70,
        pulseAmp: 0.28,
        phase: 2.1
      },
      {
        // -------------------------------------------------------------
        // BODY 2: "ION BLUE SATELLITE"
        // Bright cyan/blue atmospheric point
        // Location: Lower-Left sector, below the sun. DONE
        // -------------------------------------------------------------
        xRatio: 0.05,
        yRatio: 0.48,
        radius: 3.8,
        hasRings: false,
        glowSpread: 5.6,
        glowOffsetY: 0.0,
        hexCore: '#FCFCFC',
        hexGlow: '#00E6FF',
        pulseSpeed: 1.1,
        pulseBase: 0.65,
        pulseAmp: 0.30,
        phase: 4.2
      },
      {
        // -------------------------------------------------------------
        // BODY 3: "RED CRIMSON PROTOSTAR"
        // Saturated orange-umber / raw umber thermal body
        // Location: To the RIGHT OF THE SUN. DONE
        // -------------------------------------------------------------
        xRatio: 0.206,
        yRatio: 0.182,
        radius: 1.0,
        hasRings: false,
        glowSpread: 16,
        glowOffsetY: 2.0,
        hexCore: '#CC7856',
        hexGlow: '#C86530',
        coreOpacity: 0.8,
        glowOpacity: 0.38,
        pulseSpeed: 0.6,
        pulseBase: 1.0,
        pulseAmp: 0.42,
        phase: 8.8
      },
      {
        // -------------------------------------------------------------
        // BODY 41: "CLUSTER GROUP First Star"
        // Location: DUEL STAR BLUE PLANET
        // -------------------------------------------------------------
        xRatio: 0.424,
        yRatio: 0.69,
        radius: 1.8,
        hasRings: false,
        glowSpread: 86.6,
        glowOffsetY: 0.36,
        hexCore: '#7CBDD3',
        hexGlow: '#43CAF7',
        coreOpacity: 0.02,
        glowOpacity: 0.68,
        pulseSpeed: 0.6,
        pulseBase: 1.86,
        pulseAmp: 0.4,
        phase: 0.0
      },
      {
        // -------------------------------------------------------------
        // BODY 42: "CLUSTER GROUP Third Star"
        // Location: DUAL STAR YELLOW PART
        // -------------------------------------------------------------
        xRatio: 0.42,
        yRatio: 0.68,
        radius: 1.2,
        hasRings: false,
        glowSpread: 26,
        glowOffsetY: 0.18,
        hexCore: '#63C2DC',
        hexGlow: '#079EB5',
        coreOpacity: 0.68,
        glowOpacity: 0.68,
        pulseSpeed: 0.6,
        pulseBase: 0.8,
        pulseAmp: 0.86,
        phase: 0.0
      },
      {
        // -------------------------------------------------------------
        // BODY 43: "CLUSTER GROUP Second Star"
        // Location: CENTER SCREEN MIDDLE OF BLACK PART OF NEBULA
        // -------------------------------------------------------------
        xRatio: 0.5,
        yRatio: 0.64,
        radius: 1.0,
        hasRings: false,
        glowSpread: 22.8,
        glowOffsetY: 0.68,
        hexCore: '#ECE7DD',
        hexGlow: '#E7C4B3',
        coreOpacity: 0.6,
        glowOpacity: 0.40,
        pulseSpeed: 0.6,
        pulseBase: 0.6,
        pulseAmp: 0.66,
        phase: 2.09
      },
      {
        // -------------------------------------------------------------
        // BODY 44: "CLUSTER GROUP DUPE Star"
        // Location: PURPLE BEHIND THE RINGED GIANT
        // -------------------------------------------------------------
        xRatio: 0.602,
        yRatio: 0.50,
        radius: 2.0,
        hasRings: false,
        glowSpread: 86,
        glowOffsetY: 0.18,
        hexCore: '#DEBCFF',
        hexGlow: '#896DA0',
        coreOpacity: 0.88,
        glowOpacity: 0.74,
        pulseSpeed: 0.36,
        pulseBase: 0.68,
        pulseAmp: 0.18,
        phase: 4.18
      },
      {
        // -------------------------------------------------------------
        // BODY 5: "New Guy on the BLOCK" (BIG BLURRY WHITE MARVIN HAZE - not a planet, a pulsing glow on the)
        // Location: On Nebula Vein over Mesas
        // -------------------------------------------------------------
        xRatio: 0.273,
        yRatio: 0.450,
        radius: 0.0,
        coreOpacity: 0.0,
        hexCore: '#FFFFFF',
        hazeOpacity: 0.88,
        hazeRadius: 166.0,
        hexHaze: '#23D1EB',
        hexGlow: '#5FD1D9',
        hasRings: false,
        glowOffsetY: 0.0,
        pulseSpeed: 0.68,
        pulseBase: 0.86,
        pulseAmp: 1.92,
        phase: 1.8
      },
      {
        // -------------------------------------------------------------
        // BODY 6: "Cafe Rengi"
        // Location: Left flank of the Sun, cutting through the atmospheric wash
        // -------------------------------------------------------------
        xRatio: 0.034,
        yRatio: 0.26,
        radius: 3.0,
        hasRings: false,
        glowSpread: 3.4,
        glowOffsetY: 0.2,
        hexCore: '#A87A4A',
        hexGlow: '#FFC862',
        pulseSpeed: 0.8,
        pulseBase: 0.85,
        pulseAmp: 0.32,
        phase: 1.2
      },
      {
        // -------------------------------------------------------------
        // BODY 7: "GREAT SADDLE COMET"
        // Location: Starts right over the Sun, heading left
        // -------------------------------------------------------------
        isComet: true,
        xRatio: 0.18,
        yRatio: 0.18,
        flightSpeed: 0.0008,
        flightAngle: 2.86,
        autoAlignTail: true,
        fixedTailAngle: -0.45,
        wanderSpeed: 0.0005,
        wanderAmpX: 0.000055,
        wanderAmpY: 0.00005,
        tailWiggleAmp: 0.09,
        radius: 1.35,
        glowSpread: 3.8,
        tailLength: 21.0,
        tailWidth: 4.0,
        ionLineWidth: 1.0,
        hexCore: '#D0D9ED',
        hexGlow: '#21ABC4',
        hexDust: '#253D49',
        pulseSpeed: 0.6,
        pulseBase: 0.96,
        pulseAmp: 0.36,
        phase: 0.4,
        wanderTime: 0.0
      },
      {
        // -------------------------------------------------------------
        // BODY 8: "AJAX MICRO-METEOR"
        // -------------------------------------------------------------
        isComet: true,
        isShootingStar: true,
        calibrationLock: false,
        originX: 0.28,
        originY: 0.23,
        loopPauseSec: 1.6,
        fixedFlightAngle: 2.66,
        flightAngle: 2.66,
        autoAlignTail: false,
        fixedTailAngle: 5.9,
        streakLengthRatio: 0.013,
        baseFlightSpeed: 0.036,
        flightSpeed: 0.036,
        distanceTraveled: 0.0,
        maxFlightDistance: 0.026,
        lifeProgress: 0.0,
        isActive: false,       // Starts inactive so launchShootingStar places it cleanly on boot
        cooldownTimer: 0.1,    // Fires immediately on initial boot
        minCooldownSec: 6.8,
        maxCooldownSec: 8.6,
        xRatio: 0.28,
        yRatio: 0.23,
        radius: 1.0,
        glowSpread: 2.5,
        tailLength: 30.0,
        tailWidth: 2.0,
        ionLineWidth: 1.0,
        tailWiggleAmp: 0.0,
        hexCore: '#FFFFFF',
        hexGlow: '#8BF3DC',
        hexDust: '#396569',
        pulseSpeed: 3.4,
        pulseBase: 0.35,
        pulseAmp: 0.65,
        phase: 0.0,
        wanderTime: 0.0,
        wanderSpeed: 0.0,
        wanderAmpX: 0.0,
        wanderAmpY: 0.0
      }
    ];
  }

  /**
   * Renders a single 2D celestial ring filament with razor-thin precision.
   */
  function drawRings(px, py, p, isFrontPass) {
    const ringRadius = p.radius * (p.ringMultiplier || 2.05);
    const angle = p.ringAngle !== undefined ? p.ringAngle : -0.42;
    const aspect = p.ringAspect !== undefined ? p.ringAspect : 0.28;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(angle);

    const startAngle = isFrontPass ? 0 : Math.PI;
    const endAngle = isFrontPass ? Math.PI : Math.PI * 2;

    ctx.lineWidth = 1.0;
    ctx.strokeStyle = hexWithAlpha(p.ringHex || '#4A7B7C', 0.90);
    ctx.beginPath();
    ctx.ellipse(0, 0, ringRadius, ringRadius * aspect, 0, startAngle, endAngle);
    ctx.stroke();

    ctx.restore();
  }

  function onPause() {
    isPaused = true;
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  function onResume() {
    if (isPaused) {
      isPaused = false;
      lastTime = performance.now();
      if (animationFrameId === null) {
        animationFrameId = requestAnimationFrame(render);
      }
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      onPause();
    } else {
      onResume();
    }
  });

  window.addEventListener('blur', onPause);
  window.addEventListener('focus', onResume);

  function render(currentTime) {
    if (isPaused) {
      animationFrameId = null;
      return;
    }

    // Routine Cap 1: Dormancy Check when Dossier Drawer is open
    const isPanelOpen = document.body.classList.contains('panel-open');
    if (isPanelOpen) {
      lastTime = currentTime;
      animationFrameId = requestAnimationFrame(render);
      return;
    }

    // Routine Cap 2: 30 FPS Hardware Pacing Barrier
    const elapsed = currentTime - lastRenderTime;
    if (elapsed < FRAME_INTERVAL) {
      animationFrameId = requestAnimationFrame(render);
      return;
    }

    lastRenderTime = currentTime - (elapsed % FRAME_INTERVAL);
    const dt = Math.min((currentTime - lastTime) * 0.001, 0.1);
    lastTime = currentTime;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // =========================================================================
    // PASS 1: BATCHED STELLAR MIST (Zero-GC Reused Array Matrix)
    // =========================================================================
    for (let sHex in staticBuckets) {
      const bGroup = staticBuckets[sHex];
      bGroup[0].length = 0;
      bGroup[1].length = 0;
      bGroup[2].length = 0;
      bGroup[3].length = 0;
    }

    for (let i = 0; i < stars.length; i++) {
      const star = stars[i];
      if (star.speed > 0.0) {
        star.alpha += star.speed * star.direction * dt;

        if (star.alpha >= star.maxAlpha) {
          star.alpha = star.maxAlpha;
          star.direction = -1;
        } else if (star.alpha <= star.minAlpha) {
          star.alpha = star.minAlpha;
          star.direction = 1;
        }
      }

      const alphaBucket = Math.min(3, Math.floor(star.alpha * 4));
      const targetArr = staticBuckets[star.baseHex] || staticBuckets['#FCFCFC'];
      targetArr[alphaBucket].push(star);
    }

    for (let colorHex of ['#FCFCFC', '#C3E6FF', '#FFF2D7']) {
      const colorBuckets = staticBuckets[colorHex];
      const preHexArr = precomputedColors[colorHex];
      for (let b = 0; b < 4; b++) {
        const starGroup = colorBuckets[b];
        const groupLen = starGroup.length;
        if (groupLen === 0) continue;

        ctx.fillStyle = preHexArr[b];
        ctx.beginPath();
        for (let j = 0; j < groupLen; j++) {
          const s = starGroup[j];
          ctx.moveTo(s.x + s.size, s.y);
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    }

    // =========================================================================
    // PASS 2: DELTA-SCALED CELESTIAL BODIES (Planets, Rings, Halos, Comets)
    // =========================================================================
    for (let i = 0; i < planets.length; i++) {
      const p = planets[i];

      let lifeEnvelopeAlpha = 1.0;
      if (p.isShootingStar) {
        if (!p.isActive) {
          p.cooldownTimer -= dt;
          if (p.cooldownTimer <= 0) {
            launchShootingStar(p);
          } else {
            continue;
          }
        }

        p.lifeProgress = Math.min(1.0, p.distanceTraveled / p.maxFlightDistance);
        lifeEnvelopeAlpha = Math.max(0.20, Math.sin(p.lifeProgress * Math.PI));

        if (p.lifeProgress >= 1.0) {
          p.isActive = false;
          if (p.calibrationLock) {
            p.cooldownTimer = p.loopPauseSec || 0.8;
          } else {
            const span = (p.maxCooldownSec || 8.0) - (p.minCooldownSec || 4.0);
            p.cooldownTimer = (p.minCooldownSec || 4.0) + Math.random() * span;
          }
          continue;
        }
      }

      if (p.isComet) {
        p.wanderTime += dt * p.wanderSpeed;
        const waveX = Math.cos(p.wanderTime) * p.wanderAmpX;
        const waveY = Math.sin(p.wanderTime * 1.3) * p.wanderAmpY;

        const speed = p.flightSpeed !== undefined ? p.flightSpeed : 0.0;
        const angle = p.flightAngle !== undefined ? p.flightAngle : 0.0;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;

        const stepX = (vx + waveX) * dt;
        const stepY = (vy + waveY) * dt;

        p.xRatio += stepX;
        p.yRatio += stepY;

        if (p.isShootingStar) {
          p.distanceTraveled += speed * dt;
        } else {
          if (p.xRatio < -0.15) p.xRatio = 1.15;
          if (p.xRatio > 1.15) p.xRatio = -0.15;
          if (p.yRatio > 1.15) p.yRatio = -0.15;
          if (p.yRatio < -0.15) p.yRatio = 1.15;
        }
      } else {
        if (p.driftSpeedX) p.xRatio += p.driftSpeedX * dt;
        if (p.driftSpeedY) p.yRatio += p.driftSpeedY * dt;
      }
      
      p.phase += p.pulseSpeed * dt;
      const rawSine = Math.sin(p.phase);
      const minBrightness = 0.55;
      const maxBrightness = 0.85;
      const baseFlicker = minBrightness + ((rawSine + 1.0) * 0.5) * (maxBrightness - minBrightness);
      const flicker = baseFlicker * lifeEnvelopeAlpha;
      
      const px = canvas.width * p.xRatio;
      const py = canvas.height * p.yRatio;

      if (p.isComet && flicker > 0.005) {
        let baseAngle = p.fixedTailAngle !== undefined ? p.fixedTailAngle : -0.45;
        if (p.autoAlignTail && p.flightAngle !== undefined) {
          baseAngle = p.flightAngle + Math.PI;
        }
        const activeTailAngle = baseAngle + Math.sin(p.wanderTime * 2.0) * (p.tailWiggleAmp || 0.0);

        const cosA = Math.cos(activeTailAngle);
        const sinA = Math.sin(activeTailAngle);
        const tLen = p.tailLength;
        const tWidth = p.tailWidth;

        const dustGrad = ctx.createRadialGradient(
          px, py, p.radius * 0.5,
          px + cosA * (tLen * 0.5), py + sinA * (tLen * 0.5), tLen
        );
        dustGrad.addColorStop(0.0, hexWithAlpha(p.hexDust, flicker * 0.65));
        dustGrad.addColorStop(0.4, hexWithAlpha(p.hexDust, flicker * 0.30));
        dustGrad.addColorStop(1.0, hexWithAlpha('#000000', 0.0));

        ctx.fillStyle = dustGrad;
        ctx.beginPath();
        ctx.moveTo(px, py);
        const ctrlX = px + cosA * (tLen * 0.45) - (sinA * tWidth);
        const ctrlY = py + sinA * (tLen * 0.45) + (cosA * tWidth);
        const endX = px + cosA * tLen;
        const endY = py + sinA * tLen;
        ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
        ctx.lineTo(px + cosA * (tLen * 0.8) + (sinA * (tWidth * 0.4)), py + sinA * (tLen * 0.8) - (cosA * (tWidth * 0.4)));
        ctx.closePath();
        ctx.fill();

        const ionEndX = px + cosA * (tLen * 1.15);
        const ionEndY = py + sinA * (tLen * 1.15);
        const ionGrad = ctx.createLinearGradient(px, py, ionEndX, ionEndY);
        ionGrad.addColorStop(0.0, hexWithAlpha(p.hexGlow, flicker * 0.85));
        ionGrad.addColorStop(0.35, hexWithAlpha(p.hexGlow, flicker * 0.40));
        ionGrad.addColorStop(1.0, hexWithAlpha('#000000', 0.0));

        ctx.strokeStyle = ionGrad;
        ctx.lineWidth = p.ionLineWidth;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(ionEndX, ionEndY);
        ctx.stroke();
      }

      if (flicker > 0.005) {
        const hasExplicitHaze = p.hazeRadius !== undefined;
        const haloBase = hasExplicitHaze ? p.hazeRadius : (p.radius * (p.glowSpread || 1.0));
        const glowCenterY = py + (p.radius * (p.glowOffsetY || 0));
        
        const haloScale = i === 0 
          ? (0.80 + flicker * 0.25)
          : Math.max(0.20, 0.91 - flicker * 0.18);
        const haloRadius = Math.max(0.5, haloBase * haloScale);

        const hazeAlphaMaster = p.hazeOpacity !== undefined 
          ? p.hazeOpacity 
          : (p.glowOpacity !== undefined ? p.glowOpacity : 1.0);
        const centerMistColor = p.hexHaze || p.hexCore;

        const glowGrad = ctx.createRadialGradient(px, glowCenterY, 0, px, glowCenterY, haloRadius);
        glowGrad.addColorStop(0.0, hexWithAlpha(centerMistColor, Math.min(1.0, flicker * hazeAlphaMaster)));
        glowGrad.addColorStop(0.20, hexWithAlpha(centerMistColor, Math.min(1.0, flicker * 0.65 * hazeAlphaMaster)));
        glowGrad.addColorStop(0.55, hexWithAlpha(p.hexGlow, Math.min(1.0, flicker * 0.25 * hazeAlphaMaster)));
        glowGrad.addColorStop(1.0, hexWithAlpha('#000000', 0.0));

        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(px, glowCenterY, haloRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (p.hasRings) {
        drawRings(px, py, p, false);
      }

      if (i === 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.clip();

        const brightness = Math.min(1.0, 0.50 + flicker * 0.50);
        const baseGrad = ctx.createLinearGradient(px - p.radius, py - p.radius, px + p.radius, py + p.radius);
        baseGrad.addColorStop(0.00, hexWithAlpha('#B4F5FF', brightness));
        baseGrad.addColorStop(0.35, hexWithAlpha('#1EAADC', brightness * 0.85));
        baseGrad.addColorStop(0.70, hexWithAlpha('#0A468C', brightness * 0.70));
        baseGrad.addColorStop(1.00, hexWithAlpha('#020F23', 1.0));
        ctx.fillStyle = baseGrad;
        ctx.fillRect(px - p.radius, py - p.radius, p.radius * 2, p.radius * 2);

        const eyeX = px - p.radius * 0.25;
        const eyeY = py - p.radius * 0.15;
        
        const stormRings = [
          { r: p.radius * 0.85, hex: '#05285A', alpha: 0.55 },
          { r: p.radius * 0.68, hex: '#00B4EB', alpha: 0.65 },
          { r: p.radius * 0.52, hex: '#0A5096', alpha: 0.70 },
          { r: p.radius * 0.38, hex: '#8CEBFF', alpha: 0.75 },
          { r: p.radius * 0.24, hex: '#041E4B', alpha: 0.85 },
          { r: p.radius * 0.12, hex: '#D2F5FF', alpha: 0.90 },
          { r: p.radius * 0.04, hex: '#020814', alpha: 0.95 }
        ];

        for (let ring of stormRings) {
          const grad = ctx.createRadialGradient(eyeX, eyeY, 0, eyeX, eyeY, Math.max(0.1, ring.r));
          grad.addColorStop(0, hexWithAlpha(ring.hex, Math.min(1.0, ring.alpha * flicker)));
          grad.addColorStop(1, hexWithAlpha('#000000', 0.0));
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        const shadowGrad = ctx.createRadialGradient(px - p.radius * 0.4, py - p.radius * 0.4, p.radius * 0.2, px, py, p.radius);
        shadowGrad.addColorStop(0.0, hexWithAlpha('#FCFCFC', 0.15));
        shadowGrad.addColorStop(0.6, hexWithAlpha('#000000', 0.0));
        shadowGrad.addColorStop(1.0, hexWithAlpha('#02050F', 0.75));
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

      } else {
        const activeCoreAlpha = p.coreOpacity !== undefined ? p.coreOpacity : 1.0;
        if (activeCoreAlpha > 0.001 && flicker > 0.005) {
          const coreGrad = ctx.createRadialGradient(px, py, 0, px, py, p.radius);
          coreGrad.addColorStop(0, hexWithAlpha(p.hexCore, Math.min(1.0, (flicker + 0.35) * activeCoreAlpha)));
          coreGrad.addColorStop(0.75, hexWithAlpha(p.hexCore, Math.min(1.0, (flicker + 0.20) * activeCoreAlpha)));
          coreGrad.addColorStop(1.0, hexWithAlpha(p.hexGlow, flicker * 0.60 * activeCoreAlpha));

          ctx.fillStyle = coreGrad;
          ctx.beginPath();
          ctx.arc(px, py, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (p.hasRings) {
        drawRings(px, py, p, true);
      }
    }

    animationFrameId = requestAnimationFrame(render);
  }

  window.addEventListener('resize', resize);
  resize();
  animationFrameId = requestAnimationFrame(render);
})();