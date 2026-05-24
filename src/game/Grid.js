import { ZONE_TYPES, rotateQuadrants } from './Terrain.js';
import { CARD_VARIANTS } from './CardVariants.js';

export class Grid {
  constructor() {
    this.cells = new Map();
    this.specialBuildingsCells = new Map();
  }

  _key(x, y) {
    return `${x},${y}`;
  }

  get(x, y) {
    return this.cells.get(this._key(x, y)) || null;
  }

  set(x, y, cell) {
    this.cells.set(this._key(x, y), cell);
  }

  delete(x, y) {
    this.cells.delete(this._key(x, y));
  }

  placeCard(card, gridX, gridY) {
    const quadrants = card.quadrants;
    const rotation = card.rotation || 0;
    const rotatedQuads = this._rotateQuadrants(quadrants, rotation);

    const positions = [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1]
    ];

    const variantDef = CARD_VARIANTS[card.variant];
    const variantBonus = variantDef ? variantDef.bonus : 0;

    for (let i = 0; i < 4; i++) {
      const [dx, dy] = positions[i];
      const quad = rotatedQuads[i];
      const cellX = gridX + dx;
      const cellY = gridY + dy;

      const zoneInfo = ZONE_TYPES[quad.type];
      const capacity = quad.bonus && zoneInfo.bonusCapacity ? zoneInfo.bonusCapacity : (zoneInfo.capacity || 0);
      const jobs = quad.bonus && zoneInfo.bonusJobs ? zoneInfo.bonusJobs : (zoneInfo.jobs || 0);

      this.set(cellX, cellY, {
        type: quad.type,
        gridX: cellX,
        gridY: cellY,
        cardId: card.id,
        rotation: rotation,
        quadIndex: i,
        isCorrupted: false,
        isBonus: quad.bonus || false,
        citizens: 0,
        workers: 0,
        capacity: capacity,
        jobs: jobs,
        pollution: zoneInfo.pollution || 0,
        happiness: zoneInfo.happinessContribution || 0,
        taxContribution: zoneInfo.taxContribution || 0,
        age: 0,
        evolutionLevel: 0,
        variantBonus: variantBonus,
        variant: card.variant || 'normal'
      });
    }
  }

  _rotateQuadrants(quadrants, rotation) {
    return rotateQuadrants(quadrants, rotation);
  }

  removeCell(x, y) {
    this.delete(x, y);
  }

  getTotalResidentialCapacity() {
    let total = 0;
    for (const cell of this.cells.values()) {
      if (cell.type === 'residential') {
        total += cell.capacity || 10;
      }
    }
    return total;
  }

  getTotalJobs() {
    let commerceJobs = 0;
    let industryJobs = 0;
    for (const cell of this.cells.values()) {
      if (cell.type === 'commerce') {
        commerceJobs += cell.jobs || 4;
      } else if (cell.type === 'industry') {
        industryJobs += cell.jobs || 4;
      }
    }
    return { commerce: commerceJobs, industry: industryJobs, total: commerceJobs + industryJobs };
  }

  getAllCells() {
    return Array.from(this.cells.values());
  }

  getCellsByType(type) {
    return this.getAllCells().filter(cell => cell.type === type);
  }

  getConnectedCells(cell, type = null) {
    const targetType = type || cell.type;
    const visited = new Set();
    const connected = [];
    const queue = [cell];
    const startKey = this._key(cell.gridX, cell.gridY);
    visited.add(startKey);

    while (queue.length > 0) {
      const current = queue.shift();
      if (current.type === targetType || (targetType === null && current.type !== 'empty')) {
        connected.push(current);
      }

      const neighbors = [
        this.get(current.gridX, current.gridY - 1),
        this.get(current.gridX + 1, current.gridY),
        this.get(current.gridX, current.gridY + 1),
        this.get(current.gridX - 1, current.gridY)
      ];

      for (const neighbor of neighbors) {
        if (neighbor && !visited.has(this._key(neighbor.gridX, neighbor.gridY))) {
          if (neighbor.type === targetType || (targetType === null && neighbor.type !== 'empty')) {
            visited.add(this._key(neighbor.gridX, neighbor.gridY));
            queue.push(neighbor);
          }
        }
      }
    }

    return connected;
  }

  getCellsInRadius(centerX, centerY, radius) {
    const cells = [];
    for (let r = 0; r <= radius; r++) {
      for (let i = 0; i <= r; i++) {
        const j = r - i;
        const coords = [
          [centerX + i, centerY + j],
          [centerX - i, centerY + j],
          [centerX + i, centerY - j],
          [centerX - i, centerY - j]
        ];
        
        // Remove duplicates for i=0 or j=0
        const uniqueCoords = Array.from(new Set(coords.map(c => c.join(',')))).map(s => s.split(',').map(Number));
        
        for (const [x, y] of uniqueCoords) {
          const cell = this.get(x, y);
          if (cell && cell.type !== 'empty') {
            cells.push(cell);
          }
        }
      }
    }
    return cells;
  }

  countConnectedSameType(cell) {
    return this.getConnectedCells(cell).length;
  }

  clear() {
    this.cells.clear();
    this.specialBuildingsCells.clear();
  }

  canPlaceSpecialBuilding(buildingId, gridX, gridY, matrix) {
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (!matrix[r][c]) continue;
        const cellKey = `${gridX + c},${gridY + r}`;
        if (this.cells.has(cellKey) || this.specialBuildingsCells.has(cellKey)) {
          return false;
        }
      }
    }
    return true;
  }

  placeSpecialBuilding(buildingId, gridX, gridY, matrix) {
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (!matrix[r][c]) continue;
        const cellKey = `${gridX + c},${gridY + r}`;
        this.specialBuildingsCells.set(cellKey, {
          type: 'special_building',
          buildingId,
          gridX: gridX + c,
          gridY: gridY + r
        });
      }
    }
  }

  removeSpecialBuilding(buildingId) {
    for (const [key, cell] of this.specialBuildingsCells) {
      if (cell.buildingId === buildingId) {
        this.specialBuildingsCells.delete(key);
      }
    }
  }

  getSpecialBuildingAt(gridX, gridY) {
    return this.specialBuildingsCells.get(`${gridX},${gridY}`) || null;
  }

  serialize() {
    return {
      cells: Array.from(this.cells.entries()),
      specialBuildingsCells: Array.from(this.specialBuildingsCells.entries())
    };
  }

  deserialize(data) {
    this.cells = new Map(data.cells || []);
    this.specialBuildingsCells = new Map(data.specialBuildingsCells || []);
  }
}