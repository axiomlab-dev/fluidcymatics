// Procedural Ruled Paraboloid Generator for Xenakis Node
function generateXenakisSVG() {
  const size = 600;
  const center = size / 2;
  const radius = 240;
  const rayCount = 46; // Exact match to SOLAR_CORE rayCount
  const innerWaist = 68; // Hyperbolic throat radius

  let lines = [];
  const twoPi = Math.PI * 2;
  const step = twoPi / rayCount;

  // Ruled hyperbolic projection: connecting perimeter point (theta) 
  // to opposing shifted boundary point (theta + offset)
  const angularShift = (rayCount / 4) * step; // 90-degree vector twist produces hyperbolic throat

  for (let i = 0; i < rayCount; i++) {
    const theta1 = i * step;
    const theta2 = theta1 + angularShift;

    const x1 = (center + Math.cos(theta1) * radius).toFixed(2);
    const y1 = (center + Math.sin(theta1) * radius).toFixed(2);
    const x2 = (center + Math.cos(theta2) * (radius * 0.88)).toFixed(2);
    const y2 = (center + Math.sin(theta2) * (radius * 0.88)).toFixed(2);

    // Stagger line opacity via deterministic pseudo-random hash (replaces GPU hash3D)
    const hash = Math.abs(Math.sin(i * 12.9898 + 4.12) * 437.5453) % 1;
    const opacity = (0.25 + hash * 0.65).toFixed(2);
    const strokeWidth = (0.6 + hash * 0.8).toFixed(2);

    lines.push(`    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="url(#xenakis-chord)" stroke-width="${strokeWidth}" opacity="${opacity}" />`);
  }

  // Counter-ruled envelope to establish the saddle tension grid
  for (let i = 0; i < rayCount; i += 2) {
    const theta1 = i * step;
    const theta2 = theta1 - angularShift;

    const x1 = (center + Math.cos(theta1) * (radius * 0.95)).toFixed(2);
    const y1 = (center + Math.sin(theta1) * (radius * 0.95)).toFixed(2);
    const x2 = (center + Math.cos(theta2) * (radius * 0.75)).toFixed(2);
    const y2 = (center + Math.sin(theta2) * (radius * 0.75)).toFixed(2);

    lines.push(`    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#72D2E8" stroke-width="0.5" opacity="0.32" />`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="100%" height="100%">
  <defs>
    <radialGradient id="xenakis-bed" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#0E1724" />
      <stop offset="70%" stop-color="#070B12" />
      <stop offset="100%" stop-color="#020408" />
    </radialGradient>
    <linearGradient id="xenakis-chord" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1E3A4C" />
      <stop offset="50%" stop-color="#72D2E8" />
      <stop offset="100%" stop-color="#FCFCFC" />
    </linearGradient>
  </defs>

  <!-- Ground Disc -->
  <circle cx="${center}" cy="${center}" r="${radius}" fill="url(#xenakis-bed)" stroke="#1E3A4C" stroke-width="1.5" />

  <!-- Ruled String Grid -->
  <g id="ruled-paraboloid-mesh">
${lines.join('\n')}
  </g>

  <!-- Hyperbolic Focal Ring (The Throat) -->
  <circle cx="${center}" cy="${center}" r="${innerWaist}" fill="none" stroke="#D2F1FC" stroke-width="1.0" opacity="0.75" />
  <circle cx="${center}" cy="${center}" r="12" fill="#FFFFFF" opacity="0.95" />
  <circle cx="${center}" cy="${center}" r="${radius}" fill="none" stroke="#070B12" stroke-width="4" />
</svg>`;
}

console.log(generateXenakisSVG());