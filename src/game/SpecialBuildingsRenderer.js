import { rotateMatrix, SPECIAL_BUILDINGS } from './SpecialBuildings.js';
import { SPECIAL_BUILDINGS_SVGS } from './SpecialBuildingsSVGs.js';

const ROAD_WIDTH = 4;

const MAP_COLORS = {
  asphalt: '#B8BFC7',       // Aligned with normal card roads
  stripes: '#FFFFFF',       // White for zebra crossings
  block: '#DEE2E6',         // Gray for sidewalks
  buildingShadow: 'rgba(0,0,0,0.25)',
  buildingBorder: 'rgba(0,0,0,0.4)'
};

const svgImageCache = {};
let cachePreloaded = false;

export function preloadSpecialBuildingSVGs() {
  if (cachePreloaded) return;
  if (
    typeof window !== 'undefined' &&
    typeof Image !== 'undefined' &&
    typeof Blob !== 'undefined' &&
    typeof URL !== 'undefined' &&
    typeof URL.createObjectURL === 'function'
  ) {
    try {
      Object.entries(SPECIAL_BUILDINGS_SVGS).forEach(([id, svgString]) => {
        const img = new Image();
        const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
        img.src = URL.createObjectURL(blob);
        svgImageCache[id] = img;
      });
      cachePreloaded = true;
    } catch (e) {
      console.warn('Failed to preload SVGs:', e);
    }
  }
}

// Preload immediately upon import if window is defined
if (typeof window !== 'undefined') {
  preloadSpecialBuildingSVGs();
}

function drawBuildingHelper(ctx, x, y, width, height, color, isLarge) {
  const offset = isLarge ? 3 : 2;
  ctx.fillStyle = MAP_COLORS.buildingShadow;
  ctx.fillRect(x + offset, y + offset, width, height);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = MAP_COLORS.buildingBorder;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, width, height);
}

function drawCircleHelper(ctx, cx, cy, radius, color, isLarge) {
  const ox = isLarge ? 2 : 1;
  const oy = isLarge ? 3 : 2;
  ctx.beginPath();
  ctx.arc(cx + ox, cy + oy, radius, 0, Math.PI * 2);
  ctx.fillStyle = MAP_COLORS.buildingShadow;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  
  if (isLarge) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = MAP_COLORS.buildingBorder;
    ctx.stroke();
  }
}

function drawTreeHelper(ctx, cx, cy, radius, isLarge) {
  const ox = 1;
  const oy = 2;
  const shadowAlpha = isLarge ? 0.2 : 0.15;
  ctx.beginPath();
  ctx.arc(cx + ox, cy + oy, radius, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(0,0,0,${shadowAlpha})`;
  ctx.fill();
  
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  // Deterministic color based on position to avoid flickering on redraws
  const seed = Math.sin(cx * 12.9898 + cy * 78.233) * 43758.5453;
  const hash = seed - Math.floor(seed);
  ctx.fillStyle = hash > 0.4 ? '#2A9D8F' : '#38b000';
  ctx.fill();
}

function drawStripes(ctx, x, y, w, h, isVertical) {
  ctx.fillStyle = MAP_COLORS.stripes;
  const stripeWidth = 1;
  const gap = 2;
  if (isVertical) {
    for (let sx = 0; sx < w; sx += stripeWidth + gap) {
      ctx.fillRect(x + sx, y, stripeWidth, h);
    }
  } else {
    for (let sy = 0; sy < h; sy += stripeWidth + gap) {
      ctx.fillRect(x, y + sy, w, stripeWidth);
    }
  }
}

const CUSTOM_RENDERERS = {
  town_hall: (ctx, isLarge) => {
    // Large U-shaped town hall building
    drawBuildingHelper(ctx, 10, 10, 108, 40, '#F8F9FA', isLarge); // North wing
    drawBuildingHelper(ctx, 10, 50, 32, 68, '#F8F9FA', isLarge);  // West wing
    drawBuildingHelper(ctx, 86, 50, 32, 68, '#F8F9FA', isLarge);  // East wing
    // Central courtyard plaza
    ctx.fillStyle = '#DEE2E6';
    ctx.fillRect(42, 50, 44, 68);
    // Circular fountain
    drawCircleHelper(ctx, 64, 75, 12, '#48CAE4', isLarge);
    drawCircleHelper(ctx, 64, 75, 6, '#CAF0F8', isLarge);
    // Courtyard trees
    drawTreeHelper(ctx, 50, 105, 5, isLarge);
    drawTreeHelper(ctx, 78, 105, 5, isLarge);
  },
  hospital: (ctx, isLarge) => {
    // Primary vertical wing (West)
    drawBuildingHelper(ctx, 10, 10, 44, 108, '#E0FBFC', isLarge);
    // Secondary horizontal wing (North)
    drawBuildingHelper(ctx, 54, 10, 64, 44, '#E0FBFC', isLarge);

    // Helipad on horizontal wing
    drawCircleHelper(ctx, 86, 32, 12, '#495057', isLarge);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('H', 86, 33);

    // Red cross insignia on main roof
    ctx.fillStyle = '#E63946';
    ctx.fillRect(28, 50, 8, 24);
    ctx.fillRect(20, 58, 24, 8);

    // Small forest in the L-shape courtyard
    drawTreeHelper(ctx, 70, 70, 6, isLarge);
    drawTreeHelper(ctx, 90, 80, 8, isLarge);
    drawTreeHelper(ctx, 75, 95, 5, isLarge);
  },
  stadium: (ctx, isLarge) => {
    // Outer stands (concrete oval)
    ctx.beginPath();
    ctx.ellipse(64, 64, 54, 54, 0, 0, Math.PI * 2);
    ctx.fillStyle = MAP_COLORS.buildingShadow;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(62, 62, 54, 54, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ADB5BD'; // Concrete gray
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = MAP_COLORS.buildingBorder;
    ctx.stroke();

    // Grass pitch
    ctx.beginPath();
    ctx.ellipse(62, 62, 38, 24, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#52B788';
    ctx.fill();

    // Pitch line markings
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(34, 46, 56, 32); // Outer boundary box
    ctx.beginPath(); // Midfield line
    ctx.moveTo(62, 46); ctx.lineTo(62, 78);
    ctx.stroke();
    ctx.beginPath(); // Center circle
    ctx.arc(62, 62, 8, 0, Math.PI * 2);
    ctx.stroke();
  },
  school: (ctx, isLarge) => {
    // Main school building block
    drawBuildingHelper(ctx, 10, 10, 50, 44, '#E07A5F', isLarge);

    // Sports courts (Basketball court)
    ctx.fillStyle = '#81B29A';
    ctx.fillRect(70, 10, 48, 44);

    // Basketball court line markings
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1;
    ctx.strokeRect(74, 14, 40, 36);
    ctx.beginPath();
    ctx.moveTo(94, 14); ctx.lineTo(94, 50); // Center line
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(94, 32, 6, 0, Math.PI * 2); // Center circle
    ctx.stroke();

    // Schoolyard trees
    drawTreeHelper(ctx, 15, 32, 4, isLarge);
    drawTreeHelper(ctx, 55, 32, 4, isLarge);
  },
  bus_station: (ctx, isLarge) => {
    // Long terminal building block
    drawBuildingHelper(ctx, 8, 10, 24, 108, '#3D5A80', isLarge);

    // Bus bays (asphalt area)
    ctx.fillStyle = '#98C1D9';
    ctx.fillRect(32, 10, 24, 108);

    // Diagonally parked buses
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(44, 25 + (i * 24));
      ctx.rotate(Math.PI / 4); // 45 degrees

      // Bus shadow
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(-6, -10, 12, 22);
      // Bus body
      ctx.fillStyle = '#F77F00'; // Bright orange
      ctx.fillRect(-8, -12, 12, 20);

      ctx.restore();
    }
  },
  police: (ctx, isLarge) => {
    // Main fortified building block
    drawBuildingHelper(ctx, 10, 10, 44, 44, '#1D3557', isLarge);

    // Rooftop helipad
    drawCircleHelper(ctx, 32, 32, 14, '#343A40', isLarge);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('H', 32, 33);

    // Small police patrol car parked outside
    ctx.fillStyle = '#457B9D';
    ctx.fillRect(10, 56, 8, 4);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(12, 56, 4, 4);
  },
  fire_station: (ctx, isLarge) => {
    // Main station building block
    drawBuildingHelper(ctx, 10, 8, 44, 26, '#E63946', isLarge);

    // Concrete front apron
    ctx.fillStyle = '#CED4DA';
    ctx.fillRect(12, 34, 40, 26);

    // Garage bay doors (3 dark gray doors)
    ctx.fillStyle = '#495057';
    ctx.fillRect(16, 28, 8, 6);
    ctx.fillRect(28, 28, 8, 6);
    ctx.fillRect(40, 28, 8, 6);

    // Fire trucks waiting on the apron
    // Truck 1
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(18, 38, 8, 16);
    ctx.fillStyle = '#C1121F'; ctx.fillRect(16, 36, 8, 16);

    // Truck 2
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(30, 42, 8, 16);
    ctx.fillStyle = '#C1121F'; ctx.fillRect(28, 40, 8, 16);
  },
  monument: (ctx, isLarge) => {
    // Large paved circular plaza
    drawCircleHelper(ctx, 32, 32, 26, '#D3D3D3', isLarge);
    // Concentric decorative circles
    ctx.strokeStyle = '#ADB5BD';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(32, 32, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(32, 32, 14, 0, Math.PI * 2); ctx.stroke();

    // Extra long shadow simulating a very tall obelisk
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.moveTo(32, 32);
    ctx.lineTo(60, -10);
    ctx.lineTo(68, -10);
    ctx.fill();

    // Monument base pedestal
    drawCircleHelper(ctx, 32, 32, 6, '#6C757D', isLarge);
    // Monument spire top
    drawCircleHelper(ctx, 32, 32, 2, '#F8F9FA', isLarge);
  },
  university: (ctx, isLarge) => {
    const colorEdificio = '#E07A5F';

    // Perimeter campus faculties
    drawBuildingHelper(ctx, 12, 12, 168, 40, colorEdificio, isLarge); // North Wing
    drawBuildingHelper(ctx, 12, 60, 40, 120, colorEdificio, isLarge); // West Wing
    drawBuildingHelper(ctx, 140, 60, 40, 120, colorEdificio, isLarge); // East Wing
    drawBuildingHelper(ctx, 60, 140, 72, 40, colorEdificio, isLarge); // Rectorate South

    // Central quad park (green area)
    ctx.fillStyle = '#A3B18A';
    ctx.fillRect(56, 56, 80, 80);

    // Paved campus paths
    ctx.strokeStyle = '#DAD7CD';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(56, 96); ctx.lineTo(136, 96);
    ctx.moveTo(96, 56); ctx.lineTo(96, 136);
    ctx.stroke();

    // Courtyard fountain
    drawCircleHelper(ctx, 96, 96, 16, '#48CAE4', isLarge);
    drawCircleHelper(ctx, 96, 96, 8, '#90E0EF', isLarge);

    // Quad park trees (placed in deterministic positions to avoid flickering)
    const treePositions = [
      [65, 65], [125, 65], [65, 125], [125, 125],
      [75, 75], [115, 75], [75, 115], [115, 115],
      [80, 62], [110, 62], [62, 80], [62, 110]
    ];
    for (const [tx, ty] of treePositions) {
      drawTreeHelper(ctx, tx, ty, 4, isLarge);
    }
  },
  mega_park: (ctx, isLarge) => {
    // Large natural lake (drawn using overlapping circles)
    ctx.fillStyle = '#48CAE4';
    ctx.beginPath();
    ctx.arc(100, 100, 40, 0, Math.PI * 2);
    ctx.arc(140, 80, 30, 0, Math.PI * 2);
    ctx.arc(160, 110, 35, 0, Math.PI * 2);
    ctx.arc(190, 90, 25, 0, Math.PI * 2);
    ctx.fill();

    // Winding dirt walking paths
    ctx.strokeStyle = '#E9EDC9';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(20, 20);
    ctx.bezierCurveTo(80, 20, 40, 160, 120, 170);
    ctx.bezierCurveTo(180, 180, 220, 140, 240, 160);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(240, 30);
    ctx.bezierCurveTo(180, 50, 200, 120, 150, 140);
    ctx.stroke();

    // Dense forest trees (deterministic coordinates instead of random)
    const forestCoords = [
      [15, 15], [30, 25], [45, 15], [20, 40], [35, 50], [50, 35],
      [220, 20], [205, 35], [235, 30], [210, 50], [230, 55],
      [15, 150], [30, 165], [45, 155], [20, 130], [35, 120], [50, 135],
      [220, 150], [205, 165], [235, 155], [210, 130], [230, 120],
      [80, 15], [110, 15], [170, 20],
      [80, 165], [110, 165], [170, 160],
      [240, 80], [245, 105], [235, 120]
    ];
    for (const [tx, ty] of forestCoords) {
      drawTreeHelper(ctx, tx, ty, 5, isLarge);
    }
  },
  mega_mall: (ctx, isLarge) => {
    // Massive L-shaped shopping mall block
    drawBuildingHelper(ctx, 10, 10, 172, 80, '#8ECAE6', isLarge); // North Block
    drawBuildingHelper(ctx, 10, 90, 80, 90, '#8ECAE6', isLarge);  // South-West Block

    // Glass skylights on the roof (technical grid)
    ctx.fillStyle = '#219EBC';
    ctx.fillRect(30, 30, 132, 40); // North Skylight
    ctx.fillRect(30, 90, 40, 70);  // South-West Skylight

    // Add structural framing grids to the skylights
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2;
    for (let i = 30; i < 162; i += 10) { ctx.beginPath(); ctx.moveTo(i, 30); ctx.lineTo(i, 70); ctx.stroke(); }
    for (let i = 30; i < 70; i += 10) { ctx.beginPath(); ctx.moveTo(30, i); ctx.lineTo(162, i); ctx.stroke(); }
    for (let i = 90; i < 160; i += 10) { ctx.beginPath(); ctx.moveTo(30, i); ctx.lineTo(70, i); ctx.stroke(); }

    // Asphalt Parking Lot
    ctx.fillStyle = '#6C757D';
    ctx.fillRect(98, 98, 84, 84);

    // Parking lines and parked cars (deterministic indices)
    ctx.fillStyle = '#FFFFFF';
    const carColors = ['#E63946', '#F4A261', '#FFFFFF', '#1D3557', '#000000'];
    let idx = 0;
    for (let row = 110; row < 180; row += 30) {
      for (let col = 105; col < 175; col += 12) {
        ctx.fillRect(col, row, 2, 10);
        // Place cars deterministically
        if ((idx * 7 + 3) % 10 > 2) {
          ctx.fillStyle = carColors[(idx * 3) % carColors.length];
          ctx.fillRect(col + 3, row + 1, 6, 8);
          ctx.fillStyle = '#FFFFFF'; // Reset
        }
        idx++;
      }
    }
  },
  industrial_complex: (ctx, isLarge) => {
    // Reinforced industrial flooring
    ctx.fillStyle = '#ADB5BD';
    ctx.fillRect(10, 60, 236, 58);

    // Primary assembly warehouse block
    drawBuildingHelper(ctx, 12, 12, 140, 50, '#495057', isLarge);

    // Secondary warehouse block
    drawBuildingHelper(ctx, 160, 12, 80, 80, '#6C757D', isLarge);

    // Connected technical pipes
    ctx.fillStyle = '#343A40';
    ctx.fillRect(152, 30, 8, 12);
    ctx.fillRect(152, 45, 8, 12);

    // Battery of industrial smokestacks (6 stacks)
    for (let i = 0; i < 6; i++) {
      const cx = 30 + (i * 20);
      const cy = 30;
      drawCircleHelper(ctx, cx, cy, 8, '#CED4DA', isLarge);
      ctx.fillStyle = '#212529'; // Opening
      ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
    }

    // Loading docks
    ctx.fillStyle = '#212529';
    ctx.fillRect(20, 62, 100, 16);

    // Semi-trucks parked at loading docks (deterministic colors)
    const cabColors = ['#FCA311', '#E63946', '#1D3557'];
    for (let i = 0; i < 3; i++) {
      const tx = 30 + (i * 30);
      const ty = 70;
      // Cabin
      ctx.fillStyle = cabColors[i];
      ctx.fillRect(tx + 2, ty + 18, 12, 8);
      // White container
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(tx, ty, 16, 18);
    }

    // Large spherical storage tanks
    drawCircleHelper(ctx, 180, 60, 18, '#DEE2E6', isLarge);
    drawCircleHelper(ctx, 220, 60, 18, '#DEE2E6', isLarge);
  }
};

function drawAsphaltAndSidewalks(ctx, matrix, building) {
  const rows = matrix.length;
  const cols = matrix[0].length;

  // 1. Draw Asphalt roads and outer crossings
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (matrix[r][c] === 1) {
        const x = c * 64;
        const y = r * 64;

        ctx.fillStyle = MAP_COLORS.asphalt;
        ctx.fillRect(x, y, 64, 64);

        const rw = ROAD_WIDTH;
        const cw = 5;

        const hasTop = r > 0 && matrix[r - 1][c] === 1;
        const hasBottom = r < rows - 1 && matrix[r + 1][c] === 1;
        const hasLeft = c > 0 && matrix[r][c - 1] === 1;
        const hasRight = c < cols - 1 && matrix[r][c + 1] === 1;

        if (!hasTop) {
          drawStripes(ctx, x + rw, y, cw, rw, false);
          drawStripes(ctx, x + 64 - rw - cw, y, cw, rw, false);
        }
        if (!hasBottom) {
          drawStripes(ctx, x + rw, y + 64 - rw, cw, rw, false);
          drawStripes(ctx, x + 64 - rw - cw, y + 64 - rw, cw, rw, false);
        }
        if (!hasLeft) {
          drawStripes(ctx, x, y + rw, rw, cw, true);
          drawStripes(ctx, x, y + 64 - rw - cw, rw, cw, true);
        }
        if (!hasRight) {
          drawStripes(ctx, x + 64 - rw, y + rw, rw, cw, true);
          drawStripes(ctx, x + 64 - rw, y + 64 - rw - cw, rw, cw, true);
        }
      }
    }
  }

  // 2. Draw Sidewalk blocks (merging adjacent cells internally to form unified courtyards)
  ctx.fillStyle = (building.category === 'LARGE' && building.id !== 'industrial_complex' && building.id !== 'mega_mall') 
                  ? '#A3B18A' // Large parks & campus get turf green grass
                  : MAP_COLORS.block; // Standard concrete sidewalk block

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (matrix[r][c] === 1) {
        const x = c * 64 + ROAD_WIDTH;
        const y = r * 64 + ROAD_WIDTH;
        const size = 64 - (ROAD_WIDTH * 2);

        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, y, size, size, 4);
          ctx.fill();
        } else {
          ctx.fillRect(x, y, size, size);
        }

        const hasBottom = r < rows - 1 && matrix[r + 1][c] === 1;
        const hasRight = c < cols - 1 && matrix[r][c + 1] === 1;
        const hasBottomRight = hasBottom && hasRight && matrix[r + 1][c + 1] === 1;

        if (hasRight) {
          ctx.fillRect(x + size, y, ROAD_WIDTH * 2, size); // Horizontal merging bridge
        }
        if (hasBottom) {
          ctx.fillRect(x, y + size, size, ROAD_WIDTH * 2); // Vertical merging bridge
        }
        if (hasBottomRight) {
          ctx.fillRect(x + size, y + size, ROAD_WIDTH * 2, ROAD_WIDTH * 2); // Corner infill
        }
      }
    }
  }
}

export function renderSpecialBuilding(ctx, building, screenX, screenY, cellSize = 64) {
  const rotation = building.rotation || 0;
  const origMatrix = building.matrix || SPECIAL_BUILDINGS[building.id]?.matrix || [[1]];
  const origRows = origMatrix.length;
  const origCols = origMatrix[0].length;
  
  const rotatedMatrix = rotateMatrix(origMatrix, rotation);
  const rows = rotatedMatrix.length;
  const cols = rotatedMatrix[0].length;

  const zoomScale = cellSize / 64;

  ctx.save();
  // 1. Translate to base screen coordinates
  ctx.translate(screenX, screenY);
  // 2. Scale by zoom factor
  ctx.scale(zoomScale, zoomScale);

  // 3. Rotate around the relative center of the bounding boxes
  ctx.translate(cols * 32, rows * 32);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.translate(-origCols * 32, -origRows * 32);

  // 4. Render the roads, sidewalks and building structures in unrotated local space
  drawAsphaltAndSidewalks(ctx, origMatrix, building);
  
  const cachedImg = svgImageCache[building.id];
  if (cachedImg && (cachedImg.complete || cachedImg.naturalWidth > 0)) {
    ctx.drawImage(cachedImg, 0, 0, origCols * 64, origRows * 64);
  } else {
    const renderer = CUSTOM_RENDERERS[building.id];
    if (renderer) {
      renderer(ctx, building.category === 'LARGE');
    }
  }
  
  ctx.restore();

  // 5. Draw semi-transparent disabled warning overlay if building is damaged/disabled
  if (building.isDisabled) {
    ctx.save();
    ctx.translate(screenX, screenY);
    ctx.scale(zoomScale, zoomScale);
    
    // Fill only the actual occupied shape cells in screen space
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (rotatedMatrix[r][c]) {
          ctx.fillRect(c * 64, r * 64, 64, 64);
        }
      }
    }
    
    // Draw centered warning sign
    const cx = cols * 32;
    const cy = rows * 32;
    ctx.fillStyle = '#EF4444';
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 4;
    ctx.font = 'bold 24px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⚠', cx, cy);
    ctx.restore();
  }
}

export function renderSpecialBuildingPreview(ctx, building, screenX, screenY, cellSize = 64, alpha = 0.6) {
  ctx.save();
  ctx.globalAlpha = alpha;
  renderSpecialBuilding(ctx, building, screenX, screenY, cellSize);
  ctx.restore();

  // Draw dashed blue placement outlines over the occupied cells
  const rotation = building.rotation || 0;
  const rawMatrix = building.matrix || SPECIAL_BUILDINGS[building.id]?.matrix || [[1]];
  const matrix = rotateMatrix(rawMatrix, rotation);
  const rows = matrix.length;
  const cols = matrix[0].length;

  ctx.save();
  ctx.strokeStyle = '#4361EE';
  ctx.lineWidth = 3;
  ctx.setLineDash([5, 5]);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (matrix[r][c]) {
        ctx.strokeRect(screenX + c * cellSize, screenY + r * cellSize, cellSize, cellSize);
      }
    }
  }
  ctx.restore();
}