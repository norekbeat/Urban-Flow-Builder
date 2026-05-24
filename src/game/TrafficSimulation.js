import { SPECIAL_BUILDINGS } from './SpecialBuildings.js';

/**
 * Builds a graph of traversable road cells from the grid.
 * A cell is traversable if it has a card (not empty) and is NOT a special building.
 * Returns a Set of "x,y" keys for all valid road cells.
 */
function buildRoadGraph(grid) {
  const roadCells = new Set();
  
  // Add all card cells (these have roads)
  for (const [key, cell] of grid.cells) {
    if (cell.type !== 'empty') {
      roadCells.add(key);
    }
  }
  
  // Special building cells are NOT traversable (they're buildings, not roads)
  // So we explicitly exclude them
  for (const key of grid.specialBuildingsCells.keys()) {
    roadCells.delete(key);
  }
  
  return roadCells;
}

/**
 * Finds the nearest traversable road cell to a given position using BFS expansion.
 * Returns {x, y} of the nearest road cell, or null if none found.
 */
function findNearestRoadCell(startX, startY, roadGraph) {
  // Check if starting position is already on a road
  const startKey = `${startX},${startY}`;
  if (roadGraph.has(startKey)) {
    return { x: startX, y: startY };
  }
  
  // BFS to find nearest road cell
  const queue = [{ x: startX, y: startY, dist: 0 }];
  const visited = new Set([startKey]);
  
  const directions = [
    { dx: 0, dy: -1 },
    { dx: 1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
  ];
  
  while (queue.length > 0) {
    const current = queue.shift();
    
    for (const { dx, dy } of directions) {
      const nx = current.x + dx;
      const ny = current.y + dy;
      const nKey = `${nx},${ny}`;
      
      if (!visited.has(nKey)) {
        visited.add(nKey);
        
        if (roadGraph.has(nKey)) {
          return { x: nx, y: ny };
        }
        
        queue.push({ x: nx, y: ny, dist: current.dist + 1 });
      }
    }
    
    // Safety limit: don't search too far
    if (current.dist > 50) break;
  }
  
  return null;
}

/**
 * BFS pathfinding on the road graph.
 * Returns an array of {x, y} waypoints from start to end, or null if no path exists.
 * Only traverses cells that exist in the roadGraph set.
 */
function bfsPath(startX, startY, endX, endY, roadGraph) {
  const startKey = `${startX},${startY}`;
  const endKey = `${endX},${endY}`;
  
  // Validate start and end are on the road graph
  if (!roadGraph.has(startKey) || !roadGraph.has(endKey)) {
    return null;
  }
  
  // BFS queue: [{x, y, path: [{x, y}, ...]}]
  const queue = [{ x: startX, y: startY, path: [{ x: startX, y: startY }] }];
  const visited = new Set([startKey]);
  
  // Direction offsets (4-connected grid)
  const directions = [
    { dx: 0, dy: -1 }, // up
    { dx: 1, dy: 0 },  // right
    { dx: 0, dy: 1 },  // down
    { dx: -1, dy: 0 }, // left
  ];
  
  while (queue.length > 0) {
    const current = queue.shift();
    
    // Reached destination
    if (current.x === endX && current.y === endY) {
      return current.path;
    }
    
    // Explore neighbors
    for (const { dx, dy } of directions) {
      const nx = current.x + dx;
      const ny = current.y + dy;
      const nKey = `${nx},${ny}`;
      
      if (!visited.has(nKey) && roadGraph.has(nKey)) {
        visited.add(nKey);
        queue.push({
          x: nx,
          y: ny,
          path: [...current.path, { x: nx, y: ny }]
        });
      }
    }
  }
  
  // No path found
  return null;
}

/**
 * Calculates a path between two grid coordinates using BFS on the road network.
 * Falls back to Manhattan path if BFS fails (shouldn't happen in valid cities).
 */
export function calculateRoadPath(startX, startY, endX, endY, grid) {
  const roadGraph = buildRoadGraph(grid);
  
  // Ensure start and end are on road cells
  const roadStart = findNearestRoadCell(startX, startY, roadGraph);
  const roadEnd = findNearestRoadCell(endX, endY, roadGraph);
  
  if (!roadStart || !roadEnd) {
    return calculateManhattanPath(startX, startY, endX, endY);
  }
  
  // Try BFS on road cells only
  const bfsResult = bfsPath(roadStart.x, roadStart.y, roadEnd.x, roadEnd.y, roadGraph);
  if (bfsResult && bfsResult.length > 1) {
    return bfsResult;
  }
  
  // Fallback: Manhattan path (for edge cases or empty grids)
  return calculateManhattanPath(startX, startY, endX, endY);
}

/**
 * Calculates a Manhattan-style path between two grid coordinates (aligned to road centerlines).
 * Used as fallback when BFS pathfinding fails.
 */
export function calculateManhattanPath(startX, startY, endX, endY) {
  const path = [{ x: startX, y: startY }];

  // Decide routing order randomly to distribute traffic routes
  if (Math.random() > 0.5) {
    // Horizontal then Vertical
    if (startX !== endX) {
      path.push({ x: endX, y: startY });
    }
  } else {
    // Vertical then Horizontal
    if (startY !== endY) {
      path.push({ x: startX, y: endY });
    }
  }

  path.push({ x: endX, y: endY });

  // Filter out any duplicate adjacent coordinates
  const uniquePath = [];
  for (let i = 0; i < path.length; i++) {
    if (i === 0 || path[i].x !== path[i - 1].x || path[i].y !== path[i - 1].y) {
      uniquePath.push(path[i]);
    }
  }

  return uniquePath;
}

/**
 * Helper to draw a rounded rectangle on a 2D canvas context.
 */
function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Returns visual properties, dimensions, speed, and color for a specific vehicle model.
 */
function getVehicleModelProperties(type) {
  const rand = Math.random();
  if (type === 'commuter') {
    if (rand < 0.50) {
      // Sedan (balanced size, average speed, diverse colors)
      const colors = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#6366F1', '#EC4899', '#14B8A6', '#475569', '#1E293B', '#F8FAFC'];
      return {
        model: 'sedan',
        length: 5.0,
        width: 2.8,
        maxSpeed: 0.032 + Math.random() * 0.012,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 2.1
      };
    } else if (rand < 0.75) {
      // SUV (slightly larger, slightly slower)
      const colors = ['#1D4ED8', '#B91C1C', '#047857', '#C2410C', '#4F46E5', '#334155', '#0F172A', '#E2E8F0'];
      return {
        model: 'suv',
        length: 5.6,
        width: 3.3,
        maxSpeed: 0.028 + Math.random() * 0.008,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 2.3
      };
    } else if (rand < 0.85) {
      // Delivery Truck (long, heavy, slower)
      const cabColors = ['#DC2626', '#2563EB', '#D97706', '#059669', '#1E293B'];
      return {
        model: 'delivery_truck',
        length: 7.6,
        width: 3.6,
        maxSpeed: 0.022 + Math.random() * 0.005,
        color: cabColors[Math.floor(Math.random() * cabColors.length)],
        size: 2.6
      };
    } else if (rand < 0.95) {
      // Motorcycle (tiny, fast, agile)
      const colors = ['#0F172A', '#DC2626', '#E11D48', '#2563EB', '#16A34A'];
      return {
        model: 'motorcycle',
        length: 3.2,
        width: 1.4,
        maxSpeed: 0.044 + Math.random() * 0.016,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 1.5
      };
    } else {
      // Transit Bus (very long, slow, fixed transit orange/yellow color)
      return {
        model: 'bus',
        length: 9.0,
        width: 3.8,
        maxSpeed: 0.018 + Math.random() * 0.004,
        color: '#F59E0B',
        size: 2.9
      };
    }
  } else {
    // Emergency services: police, fire, ambulance
    if (type === 'police') {
      return {
        model: 'police',
        length: 5.2,
        width: 2.9,
        maxSpeed: 0.075 + Math.random() * 0.015,
        color: '#1E3A8A',
        size: 2.2
      };
    } else if (type === 'fire') {
      return {
        model: 'fire',
        length: 9.5,
        width: 3.8,
        maxSpeed: 0.06 + Math.random() * 0.01,
        color: '#DC2626',
        size: 3.0
      };
    } else if (type === 'ambulance') {
      return {
        model: 'ambulance',
        length: 7.2,
        width: 3.3,
        maxSpeed: 0.065 + Math.random() * 0.01,
        color: '#FFFFFF',
        size: 2.5
      };
    }
  }
}

export class TrafficSimulation {
  constructor() {
    this.vehicles = [];
    this.nextVehicleId = 1;
    this.lastSpawnTime = 0;
  }

  /**
   * Updates all active vehicles and handles dynamic spawns.
   * @param {GameState} gameState
   */
  update(gameState) {
    if (!gameState || !gameState.grid) return;

    const timeScale = gameState.timeScale !== undefined ? gameState.timeScale : 1;
    if (timeScale === 0) return; // Pause vehicle simulation!

    const grid = gameState.grid;
    const population = gameState.citizens || 0;

    // 1. Spawning Logic: Citizens (Commuters)
    const maxCommuters = Math.min(35, Math.floor(population / 6) + 3);
    const activeCommuters = this.vehicles.filter(v => v.type === 'commuter');

    // Random spawn chance if below cap (approx every ~1-2 seconds of frame ticks)
    if (activeCommuters.length < maxCommuters && Math.random() < 0.02 * timeScale) {
      this._spawnCommuter(grid);
    }

    // 2. Spawning Logic: Special Buildings (Emergency Services)
    const placedBuildings = gameState.specialBuildings?.placed || [];
    for (const b of placedBuildings) {
      if (b.isDisabled) continue;

      if (b.id === 'police') {
        const activePolice = this.vehicles.filter(v => v.type === 'police' && v.homeBuildingId === b.id && v.homeX === b.gridX && v.homeY === b.gridY);
        if (activePolice.length < 1 && Math.random() < 0.003 * timeScale) {
          this._spawnEmergencyVehicle(grid, b, 'police');
        }
      } else if (b.id === 'fire_station') {
        const activeFire = this.vehicles.filter(v => v.type === 'fire' && v.homeBuildingId === b.id && v.homeX === b.gridX && v.homeY === b.gridY);
        if (activeFire.length < 1 && Math.random() < 0.003 * timeScale) {
          this._spawnEmergencyVehicle(grid, b, 'fire');
        }
      } else if (b.id === 'hospital') {
        const activeAmbulance = this.vehicles.filter(v => v.type === 'ambulance' && v.homeBuildingId === b.id && v.homeX === b.gridX && v.homeY === b.gridY);
        if (activeAmbulance.length < 1 && Math.random() < 0.003 * timeScale) {
          this._spawnEmergencyVehicle(grid, b, 'ambulance');
        }
      }
    }

    // 3. Update Vehicle Movements & States
    this.vehicles = this.vehicles.filter(v => {
      // Check if target cells still exist (safeguard against overwritten/deleted cards)
      const homeCellKey = `${v.homeGridX},${v.homeGridY}`;
      const destCellKey = `${v.destGridX},${v.destGridY}`;
      
      // For emergency, home is a special building, so check specialBuildingsCells
      const homeExists = v.isSpecial 
        ? grid.specialBuildingsCells.has(homeCellKey)
        : grid.cells.has(homeCellKey);
        
      const destExists = grid.cells.has(destCellKey);

      if (!destExists || !homeExists) {
        // Destination or home was deleted, clean up vehicle immediately
        return false;
      }

      if (v.state === 'to_destination' || v.state === 'to_home') {
        const target = v.path[v.pathIndex + 1];
        if (!target) {
          v.state = 'waiting';
          v.waitTimer = v.waitDuration;
          v.targetSpeed = 0;
          return true;
        }

        // Tailgating/Collision Avoidance check
        let tailgating = false;
        let frontVehicleSpeed = 0;

        for (const other of this.vehicles) {
          if (other.id === v.id) continue;
          if (other.state === 'waiting' && other.direction === 'backward' && v.direction === 'forward') {
            // Opposite directions/phases, they won't meet in the same lane
            continue;
          }

          const rx = other.x - v.x;
          const ry = other.y - v.y;
          const distOther = Math.sqrt(rx * rx + ry * ry);

          if (distOther > 0.8) continue; // too far to be concerned

          // Get v's heading vector to its next waypoint
          const targetNext = v.path[v.pathIndex + 1];
          if (!targetNext) continue;

          const dx = targetNext.x - v.x;
          const dy = targetNext.y - v.y;
          const len = Math.sqrt(dx * dx + dy * dy);
          if (len === 0) continue;

          const ux = dx / len;
          const uy = dy / len;

          const proj = rx * ux + ry * uy; // Distance in front
          const lat = Math.abs(rx * -uy + ry * ux); // Lateral offset

          // Get other's heading vector
          const otherTarget = other.path && other.path[other.pathIndex + 1];
          let oux = ux;
          let ouy = uy;
          if (otherTarget) {
            const odx = otherTarget.x - other.x;
            const ody = otherTarget.y - other.y;
            const olen = Math.sqrt(odx * odx + ody * ody);
            if (olen > 0) {
              oux = odx / olen;
              ouy = ody / olen;
            }
          }

          const dirDot = ux * oux + uy * ouy;

          // If traveling in the same direction, and other is in front (proj > 0.05) and close (proj < 0.65), in the same lane (lat < 0.22)
          if (dirDot > 0.5 && proj > 0.05 && proj < 0.65 && lat < 0.22) {
            tailgating = true;
            frontVehicleSpeed = other.currentSpeed || 0;
            break;
          }
        }

        if (tailgating) {
          // Braking/matching speed: slow down or stop completely
          v.targetSpeed = Math.min(frontVehicleSpeed, v.maxSpeed * 0.1);
        } else {
          v.targetSpeed = v.maxSpeed;
        }

        // Apply smooth acceleration / deceleration
        if (v.currentSpeed < v.targetSpeed) {
          v.currentSpeed = Math.min(v.targetSpeed, v.currentSpeed + 0.003 * timeScale); // Accelerate
        } else if (v.currentSpeed > v.targetSpeed) {
          v.currentSpeed = Math.max(v.targetSpeed, v.currentSpeed - 0.012 * timeScale); // Brake quickly
        }

        const dx = target.x - v.x;
        const dy = target.y - v.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < v.currentSpeed * timeScale) {
          // Snap to turn/destination
          v.x = target.x;
          v.y = target.y;
          v.pathIndex++;

          // If reached final destination
          if (v.pathIndex >= v.path.length - 1) {
            v.state = 'waiting';
            v.waitTimer = v.waitDuration;
            v.targetSpeed = 0;
            v.currentSpeed = 0;
          }
        } else if (v.currentSpeed > 0) {
          // Move towards next path point
          v.x += (dx / dist) * v.currentSpeed * timeScale;
          v.y += (dy / dist) * v.currentSpeed * timeScale;
        }
      } else if (v.state === 'waiting') {
        v.waitTimer -= timeScale;
        v.targetSpeed = 0;
        v.currentSpeed = 0;

        if (v.waitTimer <= 0) {
          if (v.direction === 'forward') {
            // Return back to origin using road-based pathfinding
            v.direction = 'backward';
            const roadGraph = buildRoadGraph(grid);
            const roadStart = findNearestRoadCell(v.destGridX + v.destOffset, v.destGridY + v.destOffset, roadGraph);
            const roadEnd = findNearestRoadCell(v.homeGridX + v.homeOffset, v.homeGridY + v.homeOffset, roadGraph);
            
            if (!roadStart || !roadEnd) {
              return false;
            }
            
            const returnPath = bfsPath(roadStart.x, roadStart.y, roadEnd.x, roadEnd.y, roadGraph);
            if (!returnPath || returnPath.length < 2) {
              return false;
            }
            
            v.path = returnPath;
            v.pathIndex = 0;
            v.x = returnPath[0].x;
            v.y = returnPath[0].y;
            v.visualX = returnPath[0].x;
            v.visualY = returnPath[0].y;
            v.angle = Math.atan2(returnPath[1].y - returnPath[0].y, returnPath[1].x - returnPath[0].x);
            v.state = 'to_home';
            v.targetSpeed = v.maxSpeed;
            v.currentSpeed = 0;
          } else {
            // Arrived back home, despawn vehicle
            return false;
          }
        }
      }

      return true;
    });
  }

  /**
   * Spawns a commuter traveling between a residential cell and work cell.
   */
  _spawnCommuter(grid) {
    const cells = grid.getAllCells();
    const resCells = cells.filter(c => c.type === 'residential');
    const workCells = cells.filter(c => c.type === 'commerce' || c.type === 'industry');

    if (resCells.length === 0 || workCells.length === 0) return;

    const home = resCells[Math.floor(Math.random() * resCells.length)];
    const work = workCells[Math.floor(Math.random() * workCells.length)];

    // Find road cells for pathfinding
    const roadGraph = buildRoadGraph(grid);
    const roadStart = findNearestRoadCell(home.gridX, home.gridY, roadGraph);
    const roadEnd = findNearestRoadCell(work.gridX, work.gridY, roadGraph);
    
    if (!roadStart || !roadEnd) return;

    // Use BFS pathfinding on road network
    const path = bfsPath(roadStart.x, roadStart.y, roadEnd.x, roadEnd.y, roadGraph);
    if (!path || path.length < 2) return;
    
    const props = getVehicleModelProperties('commuter');

    this.vehicles.push({
      id: this.nextVehicleId++,
      type: 'commuter',
      model: props.model,
      isSpecial: false,
      x: roadStart.x,
      y: roadStart.y,
      visualX: roadStart.x,
      visualY: roadStart.y,
      path: path,
      pathIndex: 0,
      maxSpeed: props.maxSpeed,
      currentSpeed: 0,
      targetSpeed: props.maxSpeed,
      color: props.color,
      length: props.length,
      width: props.width,
      size: props.size,
      angle: Math.atan2(path[1].y - path[0].y, path[1].x - path[0].x),
      state: 'to_destination',
      direction: 'forward',
      waitTimer: 0,
      waitDuration: 90 + Math.floor(Math.random() * 90), // ~1.5 - 3 seconds at work
      homeGridX: home.gridX,
      homeGridY: home.gridY,
      homeOffset: 0,
      destGridX: work.gridX,
      destGridY: work.gridY,
      destOffset: 0
    });
  }

  /**
   * Spawns an emergency vehicle from a special service building to a random city cell.
   */
  _spawnEmergencyVehicle(grid, building, type) {
    const cells = grid.getAllCells().filter(c => c.type !== 'empty');
    if (cells.length === 0) return;

    // Pick random target incident location
    const target = cells[Math.floor(Math.random() * cells.length)];

    // Find nearest road cell to the special building (vehicles exit to the street)
    const roadGraph = buildRoadGraph(grid);
    const roadStart = findNearestRoadCell(building.gridX, building.gridY, roadGraph);
    const roadEnd = findNearestRoadCell(target.gridX, target.gridY, roadGraph);
    
    if (!roadStart || !roadEnd) return;

    // Use road-based pathfinding (BFS) for emergency vehicles
    const path = bfsPath(roadStart.x, roadStart.y, roadEnd.x, roadEnd.y, roadGraph);
    if (!path || path.length < 2) return;

    const props = getVehicleModelProperties(type);
    let waitDuration = 150; // On-scene duration (~2.5s)

    this.vehicles.push({
      id: this.nextVehicleId++,
      type: type,
      model: props.model,
      isSpecial: true,
      x: roadStart.x,
      y: roadStart.y,
      visualX: roadStart.x,
      visualY: roadStart.y,
      path: path,
      pathIndex: 0,
      maxSpeed: props.maxSpeed,
      currentSpeed: 0,
      targetSpeed: props.maxSpeed,
      color: props.color,
      length: props.length,
      width: props.width,
      size: props.size,
      angle: Math.atan2(path[1].y - path[0].y, path[1].x - path[0].x),
      state: 'to_destination',
      direction: 'forward',
      waitTimer: 0,
      waitDuration: waitDuration,
      homeGridX: building.gridX,
      homeGridY: building.gridY,
      homeOffset: 0,
      destGridX: target.gridX,
      destGridY: target.gridY,
      destOffset: 0,
      homeBuildingId: building.id
    });
  }

  /**
   * Renders all active vehicles onto the game canvas.
   */
  render(ctx, cellSize, offsetX, offsetY, animationFrame) {
    ctx.save();

    const zoom = cellSize / 64; // Calculate current zoom factor relative to base 64px size

    for (const v of this.vehicles) {
      // 1. Position Initialization & Visual Smoothing (lerping)
      if (v.visualX === undefined || v.visualX === null) v.visualX = v.x;
      if (v.visualY === undefined || v.visualY === null) v.visualY = v.y;

      const lerpFactor = 0.25; // Corner rounding lag
      v.visualX += (v.x - v.visualX) * lerpFactor;
      v.visualY += (v.y - v.visualY) * lerpFactor;

      // 2. Angle Calculation & Smoothing
      let targetAngle = v.angle || 0;
      const target = v.path && v.path[v.pathIndex + 1];
      if (target) {
        const dx = target.x - v.x;
        const dy = target.y - v.y;
        if (dx !== 0 || dy !== 0) {
          targetAngle = Math.atan2(dy, dx);
        }
      }

      if (v.angle === undefined || v.angle === null) {
        v.angle = targetAngle;
      } else {
        let diff = targetAngle - v.angle;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        v.angle += diff * 0.18; // Smooth steering rotation
      }

      // 3. Lane Offsetting (Drive on the right side of the road centerline)
      const vx = Math.cos(v.angle);
      const vy = Math.sin(v.angle);
      const px = -vy; // Right-hand perpendicular vector X
      const py = vx;  // Right-hand perpendicular vector Y

      const laneOffsetGrid = 0.055; // Offset in grid cells (approx 3.5px at cellSize=64)
      const offsetGridX = px * laneOffsetGrid;
      const offsetGridY = py * laneOffsetGrid;

      // Calculate screen positions
      const screenX = (v.visualX + offsetGridX) * cellSize + offsetX;
      const screenY = (v.visualY + offsetGridY) * cellSize + offsetY;

      const length = v.length * zoom;
      const width = v.width * zoom;

      // Draw custom vehicle shadow under the vehicle
      ctx.save();
      ctx.translate(screenX, screenY);
      ctx.rotate(v.angle);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      roundedRect(ctx, -length/2 + 0.8 * zoom, -width/2 + 0.8 * zoom, length, width, 1.2 * zoom);
      ctx.fill();
      ctx.restore();

      // Render the actual vehicle model
      ctx.save();
      ctx.translate(screenX, screenY);
      ctx.rotate(v.angle);

      // Determine colors and pulsing size for sirens
      let drawColor = v.color;
      let sirenActive = (animationFrame % 14 < 7);

      if (v.model === 'sedan') {
        // Base rounded rect
        ctx.fillStyle = drawColor;
        roundedRect(ctx, -length/2, -width/2, length, width, 1.2 * zoom);
        ctx.fill();

        // Windshield and windows (glass block)
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(-length * 0.15, -width * 0.35, length * 0.45, width * 0.7);

        // Roof panel (in body color)
        ctx.fillStyle = drawColor;
        ctx.fillRect(-length * 0.08, -width * 0.28, length * 0.3, width * 0.56);
      } 
      else if (v.model === 'suv') {
        // Base body
        ctx.fillStyle = drawColor;
        roundedRect(ctx, -length/2, -width/2, length, width, 1.4 * zoom);
        ctx.fill();

        // Glass cabin block (longer)
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(-length * 0.3, -width * 0.38, length * 0.65, width * 0.76);

        // Roof panel (longer)
        ctx.fillStyle = drawColor;
        ctx.fillRect(-length * 0.24, -width * 0.3, length * 0.52, width * 0.6);
      } 
      else if (v.model === 'delivery_truck') {
        // Chassis base
        ctx.fillStyle = '#334155';
        roundedRect(ctx, -length/2, -width/2, length, width, 1.0 * zoom);
        ctx.fill();

        // Cargo box at the back
        ctx.fillStyle = '#F8FAFC';
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 0.5 * zoom;
        const boxLength = length * 0.65;
        roundedRect(ctx, -length/2, -width/2, boxLength, width, 0.5 * zoom);
        ctx.fill();
        ctx.stroke();

        // Driver Cab at the front
        ctx.fillStyle = drawColor;
        const cabLength = length * 0.3;
        const cabX = length/2 - cabLength;
        roundedRect(ctx, cabX, -width * 0.45, cabLength, width * 0.9, 0.8 * zoom);
        ctx.fill();

        // Cab windshield
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(cabX + cabLength * 0.35, -width * 0.38, cabLength * 0.32, width * 0.76);
      } 
      else if (v.model === 'bus') {
        // Long body
        ctx.fillStyle = drawColor;
        roundedRect(ctx, -length/2, -width/2, length, width, 1.6 * zoom);
        ctx.fill();

        // Side windows glass strip
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(-length * 0.44, -width * 0.4, length * 0.88, width * 0.8);

        // Long center roof
        ctx.fillStyle = drawColor;
        ctx.fillRect(-length * 0.4, -width * 0.3, length * 0.8, width * 0.6);

        // Draw side window division bars
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 0.6 * zoom;
        const step = length * 0.16;
        for (let wx = -length * 0.32; wx < length * 0.4; wx += step) {
          ctx.beginPath();
          ctx.moveTo(wx, -width * 0.4);
          ctx.lineTo(wx, -width * 0.3);
          ctx.moveTo(wx, width * 0.3);
          ctx.lineTo(wx, width * 0.4);
          ctx.stroke();
        }
      } 
      else if (v.model === 'motorcycle') {
        // Tires
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(-length/2, -width * 0.2, length * 0.25, width * 0.4);
        ctx.fillRect(length/2 - length * 0.25, -width * 0.2, length * 0.25, width * 0.4);

        // Bike frame
        ctx.fillStyle = drawColor;
        ctx.fillRect(-length * 0.25, -width * 0.15, length * 0.5, width * 0.3);

        // Rider (helmet/torso)
        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.arc(-length * 0.05, 0, 1.1 * zoom, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = drawColor; // helmet match frame
        ctx.beginPath();
        ctx.arc(length * 0.1, 0, 0.6 * zoom, 0, Math.PI * 2);
        ctx.fill();
      } 
      else if (v.model === 'police') {
        // Dark base
        ctx.fillStyle = '#0F172A';
        roundedRect(ctx, -length/2, -width/2, length, width, 1.2 * zoom);
        ctx.fill();

        // White doors / roof panel
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(-length * 0.18, -width * 0.5, length * 0.38, width);

        // Re-outline chassis
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 0.5 * zoom;
        roundedRect(ctx, -length/2, -width/2, length, width, 1.2 * zoom);
        ctx.stroke();

        // Windshield
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(-length * 0.15, -width * 0.38, length * 0.4, width * 0.76);

        // White roof plate
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(-length * 0.06, -width * 0.3, length * 0.2, width * 0.6);

        // Siren Lightbar (Flashing)
        ctx.fillStyle = sirenActive ? '#3B82F6' : '#EF4444';
        ctx.fillRect(-length * 0.05, -width * 0.42, length * 0.1, width * 0.84);
        
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, 0, 0.7 * zoom, 0, Math.PI * 2);
        ctx.fill();
      } 
      else if (v.model === 'fire') {
        // Red base body
        ctx.fillStyle = '#DC2626';
        roundedRect(ctx, -length/2, -width/2, length, width, 1.5 * zoom);
        ctx.fill();

        // White cab roof (front)
        ctx.fillStyle = '#F8FAFC';
        roundedRect(ctx, length/2 - length * 0.25, -width * 0.46, length * 0.23, width * 0.92, 0.8 * zoom);
        ctx.fill();

        // Windshield
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(length/2 - length * 0.18, -width * 0.38, length * 0.08, width * 0.76);

        // Silver equipment roll-up doors
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(-length * 0.36, -width * 0.48, length * 0.48, width * 0.06);
        ctx.fillRect(-length * 0.36, width * 0.42, length * 0.48, width * 0.06);

        // Yellow chevron warning stripes at back bumper
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 0.8 * zoom;
        ctx.beginPath();
        ctx.moveTo(-length/2, -width * 0.3);
        ctx.lineTo(-length/2 + 2.5 * zoom, -width * 0.1);
        ctx.moveTo(-length/2, -width * 0.1);
        ctx.lineTo(-length/2 + 2.5 * zoom, width * 0.1);
        ctx.moveTo(-length/2, width * 0.1);
        ctx.lineTo(-length/2 + 2.5 * zoom, width * 0.3);
        ctx.stroke();

        // Dual sirens (corner beacons)
        ctx.fillStyle = sirenActive ? '#00FFFF' : '#FFFFFF';
        ctx.beginPath();
        ctx.arc(length/2 - length * 0.1, -width * 0.35, 1.2 * zoom, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = !sirenActive ? '#EF4444' : '#FFFFFF';
        ctx.beginPath();
        ctx.arc(length/2 - length * 0.1, width * 0.35, 1.2 * zoom, 0, Math.PI * 2);
        ctx.fill();
      } 
      else if (v.model === 'ambulance') {
        // White base body
        ctx.fillStyle = '#FFFFFF';
        roundedRect(ctx, -length/2, -width/2, length, width, 1.2 * zoom);
        ctx.fill();
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 0.4 * zoom;
        ctx.stroke();

        // Red ambulance side stripes
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(-length * 0.45, -width * 0.48, length * 0.8, width * 0.06);
        ctx.fillRect(-length * 0.45, width * 0.42, length * 0.8, width * 0.06);

        // Cab windshield
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(length/2 - length * 0.28, -width * 0.38, length * 0.09, width * 0.76);

        // Red cross insignia on roof
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(-length * 0.12, -width * 0.05, length * 0.18, width * 0.1);
        ctx.fillRect(-length * 0.07, -width * 0.18, length * 0.08, width * 0.36);

        // Sirens
        ctx.fillStyle = sirenActive ? '#3B82F6' : '#EF4444';
        ctx.beginPath();
        ctx.arc(length/2 - length * 0.2, -width * 0.25, 1.1 * zoom, 0, Math.PI * 2);
        ctx.arc(length/2 - length * 0.2, width * 0.25, 1.1 * zoom, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Headlights, Taillights & Glowing Light Beams
      if (v.model !== 'motorcycle') {
        // Headlights (Light yellow)
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(length/2, -width * 0.26, 0.8 * zoom, 0, Math.PI * 2);
        ctx.arc(length/2, width * 0.26, 0.8 * zoom, 0, Math.PI * 2);
        ctx.fill();

        // Headlight glow cones
        ctx.save();
        const beamGrad = ctx.createLinearGradient(length/2, 0, length/2 + 10 * zoom, 0);
        beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.22)');
        beamGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(length/2, -width * 0.26);
        ctx.lineTo(length/2 + 12 * zoom, -width * 0.7);
        ctx.lineTo(length/2 + 12 * zoom, width * 0.7);
        ctx.lineTo(length/2, width * 0.26);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Taillights (Red)
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(-length/2, -width * 0.26, 0.7 * zoom, 0, Math.PI * 2);
        ctx.arc(-length/2, width * 0.26, 0.7 * zoom, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Motorcycle headlight
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(length/2, 0, 0.7 * zoom, 0, Math.PI * 2);
        ctx.fill();

        // Headlight glow cone
        ctx.save();
        const beamGrad = ctx.createLinearGradient(length/2, 0, length/2 + 8 * zoom, 0);
        beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.18)');
        beamGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(length/2, 0);
        ctx.lineTo(length/2 + 10 * zoom, -width * 0.5);
        ctx.lineTo(length/2 + 10 * zoom, width * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Taillight
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(-length/2, 0, 0.6 * zoom, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    ctx.restore();
  }
}
