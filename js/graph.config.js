/* =========================================================================
   SYS // GRAPH CONFIGURATION & PROCEDURAL 64-TET LATTICE GENERATOR
   File: js/graph.config.js
   Holofractal Isotropic Vector Matrix (Tet-Oct-Tet / 64-Tet Synergetics)
   Wide Spacing Architecture // Equilateral Isotropic Sightlines
   Restored Original Calibrated Resting Position & Orientation
   Canonical 14-Node Roster: Alphabetical Sequence (Avison to Xenakis)
   Exact 1-to-1 Content URL Binding: n1-avison.html to n14-xenakis.html
   ========================================================================= */

export const STORAGE_KEY = 'FC_NODE_CUSTOMIZATIONS_V76';

export const GRAPH_PHYSICS = {
  openOffsetX: 0.0,
  openOffsetY: 0.0,
  openVelocityKick: 0.0,
  springTension: 0.14,
  springDamping: 0.88,
  restingLerp: 0.009
};

// Calibrated Base Camp coordinates restoring vertical clearance over the proscenium mesa
export const RESTING_POSITION = {
  xPhone: 0.080,
  yPhone: 1.620,
  xPortrait: -0.320,
  yPortrait: 1.740,
  xStandard: -3.158,
  xUltrawide: -4.322,
  yStandard: 1.524,
  yUltrawide: 1.668,
  zOffset: 0.00
};

// Restored to your exact stable Base Camp orientation
export const RESTING_ROTATION = {
  x: 0.0912,
  y: -0.1742,
  z: 0.0063
};

export const PRESET_EXTERIOR_STANDARD = {
  pitch: -15.5,
  yaw: 66.3,
  roll: -9.1
};

export const PRESET_INTERIOR_STANDARD = {
  pitch: -12.8,
  yaw: 71.4,
  roll: -11.3
};

export const palettes = {
  cahier:     { color: 0xB7A07C },
  moss:       { color: 0x5C6B5A },
  olivine:    { color: 0x43523E },
  caliche:    { color: 0xEDE4D0 },
  amber:      { color: 0xC87832 },
  burntamber: { color: 0x9E4E18 },
  clayred:    { color: 0xA64816 },
  ochre:      { color: 0xC49A45 },
  terracotta: { color: 0xB2533E },
  pewter:     { color: 0x8E8D88 },
  grey:       { color: 0x5A5A5A },
  shadegrey:  { color: 0x3E444C },
  linkwhite:  { color: 0xD9D9D9 },
  white:      { color: 0xFCFCFC },
  callout:    { color: 0x1F1F1D },
  cymatic:    { color: 0x4A7B7C },
  slate:      { color: 0x3A5668 },
  nebulaslate:{ color: 0x325874 },
  coffeebrown:{ color: 0x6A4638 },
  sienna:     { color: 0x944C2A },
  midnight:   { color: 0x1C2A38 },
  brightgold: { color: 0xC89B3C }
};

/* =========================================================================
   CANONICAL BLOCS // 14-NODE METADATA & PER-NODE FOCAL CONTROL (DEGREES)
   Alphabetical 1-to-1 Mapping: n1 to n14 matching content/ folder files
   ========================================================================= */
const CANONICAL_BLOCS = [
  // --- n1: AVISON --- (Slot 0: [2, 1, 1] — Flanks Fuller)
  { 
    id: "n1",  
    label: "Avison",       
    url: "content/n1-avison.html",       
    shape: "sphere", 
    palette: "moss",       
    color2: "caliche",     
    pattern: "montage",       
    tiling: 1.15,
    focus: { pitch: -16.5, yaw: -157.5, roll: 33.0 },
    latticeCoord: [2, 1, 1]
  },

  // --- n2: BACH --- (Slot 1: [2, 0, 2])
  { 
    id: "n2",  
    label: "Bach",           
    url: "content/n2-bach.html",         
    shape: "sphere", 
    palette: "grey",       
    color2: "midnight",    
    pattern: "alabaster",     
    tiling: 1.12,
    focus: { pitch: 13.5, yaw: -109.5, roll: 98.0 },
    latticeCoord: [2, 0, 2]
  },

  // --- n3: BURROUGHS --- (Slot 2: [2, 2, 0])
  { 
    id: "n3",  
    label: "Burroughs",      
    url: "content/n3-burroughs.html",      
    shape: "sphere", 
    palette: "caliche",    
    color2: "cahier",      
    pattern: "caliche",       
    tiling: 0.94,
    focus: { pitch: -16.0, yaw: 155.0, roll: 23.0 },
    latticeCoord: [2, 2, 0]
  },

  // --- n4: CHLADNI --- (Slot 3: [0, 0, 0])
  { 
    id: "n4",  
    label: "Chladni",        
    url: "content/n4-chladni.html",       
    shape: "sphere", 
    palette: "pewter",     
    color2: "slate",       
    pattern: "faraday",       
    tiling: 1.10,
    focus: { pitch: 29.5, yaw: 63.5, roll: -59.5 },
    latticeCoord: [0, 0, 0]
  },

  // --- n5: FULLER --- (Slot 4: [2, 2, 2] — IVM Origin Seed)
  { 
    id: "n5", 
    label: "Fuller",         
    url: "content/n5-fuller.html",  
    shape: "sphere", 
    palette: "caliche",    
    color2: "callout",     
    pattern: "synergetic",    
    tiling: 1.65,
    focus: { pitch: 0.5, yaw: -93.0, roll: 7.5 },
    latticeCoord: [2, 2, 2]
  },

  // --- n6: GODARD --- (Slot 5: [1, 0, 1])
  { 
    id: "n6",  
    label: "Godard",         
    url: "content/n6-godard.html",         
    shape: "sphere", 
    palette: "callout",    
    color2: "pewter",      
    pattern: "cratered",      
    tiling: 1.25,
    focus: { pitch: -7.0, yaw: -151.5, roll: 117.5 },
    latticeCoord: [1, 0, 1]
  },

  // --- n7: KEPLER --- (Slot 6: [0, 0, 2])
  { 
    id: "n7", 
    label: "Kepler",         
    url: "content/n7-kepler.html",        
    shape: "sphere", 
    palette: "midnight",   
    color2: "cahier",      
    pattern: "conic",       
    tiling: 1.00,
    focus: { pitch: -86.5, yaw: 7.5, roll: -18.5 },
    latticeCoord: [0, 0, 2]
  },

  // --- n8: LISZT --- (Slot 7: [0, 2, 2])
  { 
    id: "n8",  
    label: "Liszt",          
    url: "content/n8-liszt.html",          
    shape: "sphere", 
    palette: "ochre",      
    color2: "callout",     
    pattern: "fissure",       
    tiling: 1.35,
    focus: { pitch: -49.0, yaw: 27.0, roll: 44.0 },
    latticeCoord: [0, 2, 2]
  },

  // --- n9: MEYER-EPPLER --- (Slot 8: [1, 1, 0])
  { 
    id: "n9", 
    label: "Meyer-Eppler",          
    url: "content/n9-meyer-eppler.html",   
    shape: "sphere", 
    palette: "slate",      
    color2: "ochre",       
    pattern: "disparity",     
    tiling: 1.10,
    focus: { pitch: -84.5, yaw: 18.0, roll: -27.0 },
    latticeCoord: [1, 1, 0]
  },

  // --- n10: NEWTON --- (Slot 9: [0, 1, 1])
  { 
    id: "n10",  
    label: "Newton",      
    url: "content/n10-newton.html",      
    shape: "sphere", 
    palette: "burntamber", 
    color2: "midnight",    
    pattern: "impasto",       
    tiling: 1.15,
    focus: { pitch: -66.0, yaw: 115.0, roll: -82.5 },
    latticeCoord: [0, 1, 1]
  },

  // --- n11: SCHAEFFER --- (Slot 10: [2, 0, 0])
  { 
    id: "n11", 
    label: "Schaeffer",      
    url: "content/n11-schaeffer.html",      
    shape: "sphere", 
    palette: "cahier",     
    color2: "moss",        
    pattern: "cymatic",       
    tiling: 1.05,
    focus: { pitch: -5.5, yaw: 176.0, roll: 87.5 },
    latticeCoord: [2, 0, 0]
  },

  // --- n12: SNELSON --- (Slot 11: [0, 2, 0] — Floating Compression Genesis)
  { 
    id: "n12", 
    label: "Snelson",         
    url: "content/n12-snelson.html", 
    shape: "sphere", 
    palette: "pewter",       
    color2: "cahier",    
    pattern: "synergetic",         
    tiling: 1.45,
    focus: { pitch: 42.0, yaw: 85.0, roll: 12.0 },
    latticeCoord: [0, 2, 0]
  },

  // --- n13: STOCKHAUSEN --- (Slot 12: [1, 1, 2] — DIRECT FOREGROUND BLOOM OFF FULLER)
  { 
    id: "n13",  
    label: "Stockhausen",    
    url: "content/n13-stockhausen.html",    
    shape: "sphere", 
    palette: "moss",       
    color2: "sienna",      
    pattern: "fracture",      
    tiling: 1.15,
    focus: { pitch: -69.0, yaw: 2.0, roll: 170.5 },
    latticeCoord: [1, 1, 2]
  },

  // --- n14: XENAKIS --- (Slot 13: [1, 2, 1] — Flanks Fuller)
  { 
    id: "n14",  
    label: "Xenakis",          
    url: "content/n14-xenakis.html",          
    shape: "sphere", 
    palette: "pewter",     
    color2: "cahier",      
    pattern: "azulejo",       
    tiling: 1.25,
    focus: { pitch: -15.0, yaw: 99.0, roll: 26.5 },
    latticeCoord: [1, 2, 1]
  }
];

/* --- 2. Procedural Tet-Oct-Tet (A3 / FCC) 14-Node Lattice Coordinates --- */
const SCALE = 1.98;
const CHORD_LENGTH = Math.SQRT2 * SCALE;
const EPSILON = 0.18;

const RAW_COORDS = CANONICAL_BLOCS.map(bloc => bloc.latticeCoord);

const center = RAW_COORDS.reduce(
  (acc, c) => [acc[0] + c[0], acc[1] + c[1], acc[2] + c[2]],
  [0, 0, 0]
).map(v => v / RAW_COORDS.length);

const TET_OCT_COORDS = RAW_COORDS.map(coord => [
  (coord[0] - center[0]) * SCALE,
  (coord[1] - center[1]) * SCALE,
  (coord[2] - center[2]) * SCALE
]);

export const masterNodeConfig = CANONICAL_BLOCS.map((bloc, index) => ({
  ...bloc,
  pos: TET_OCT_COORDS[index] || [0, 0, 0]
}));

function generateIVMChords(nodes, chordTarget, tolerance) {
  const edges = [];
  const count = nodes.length;

  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      const dx = nodes[i].pos[0] - nodes[j].pos[0];
      const dy = nodes[i].pos[1] - nodes[j].pos[1];
      const dz = nodes[i].pos[2] - nodes[j].pos[2];
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (Math.abs(dist - chordTarget) <= tolerance) {
        edges.push([i, j]);
      }
    }
  }
  return edges;
}

export const tetEdgePairs = generateIVMChords(masterNodeConfig, CHORD_LENGTH, EPSILON);