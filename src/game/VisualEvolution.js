export const CELL_EVOLUTIONS = {
  residential: {
    levels: [
      { name: "Campamento", threshold: 0, color: '#8B7355', size: 0.5, icon: 'tent', animation: 'tent_pulse' },
      { name: "Choza", threshold: 60, color: '#A0826D', size: 0.6, icon: 'hut', animation: 'smoke' },
      { name: "Casa", threshold: 180, color: '#B8956B', size: 0.7, icon: 'house', animation: 'chimney_smoke' },
      { name: "Duplex", threshold: 360, color: '#C4A574', size: 0.8, icon: 'duplex', animation: 'lights' },
      { name: "Apartamento", threshold: 600, color: '#D4B87A', size: 0.9, icon: 'apartment', animation: 'windows_lit' },
      { name: "Rascacielos", threshold: 1000, color: '#E0C48C', size: 1.0, icon: 'skyscraper', animation: 'antenna_glow' },
    ],
    evolutionType: 'age',
    maxLevel: 5
  },
  park: {
    levels: [
      { name: "Pastizal", threshold: 0, color: '#7CB342', size: 0.4, icon: 'grass', animation: 'sway' },
      { name: "Arbustos", threshold: 120, color: '#66BB6A', size: 0.5, icon: 'bush', animation: 'birds' },
      { name: "Jardín", threshold: 300, color: '#4CAF50', size: 0.65, icon: 'flower', animation: 'butterflies' },
      { name: "Parque", threshold: 540, color: '#43A047', size: 0.8, icon: 'park_trees', animation: 'fountain' },
      { name: "Soto", threshold: 900, color: '#388E3C', size: 0.9, icon: 'grove', animation: 'deer' },
      { name: "Bosque", threshold: 1500, color: '#2E7D32', size: 1.0, icon: 'forest', animation: 'fireflies' },
    ],
    evolutionType: 'age',
    maxLevel: 5
  },
  commerce: {
    levels: [
      { name: "Puesto", threshold: 0, color: '#5D6D7E', size: 0.5, icon: 'stall', animation: 'sign_bob' },
      { name: "Tienda", threshold: 100, color: '#6B7B8C', size: 0.6, icon: 'store', animation: 'awning_flutter' },
      { name: "Mercado", threshold: 250, color: '#7A8B9A', size: 0.7, icon: 'market', animation: 'neon_flicker' },
      { name: "Centro Comercial", threshold: 450, color: '#8A9BA8', size: 0.8, icon: 'mall', animation: 'parking_lights' },
      { name: "Centro Empresarial", threshold: 750, color: '#9AABBA', size: 0.9, icon: 'business_center', animation: 'spa_light' },
      { name: "Distrito Financiero", threshold: 1200, color: '#ABBCCA', size: 1.0, icon: 'bank', animation: 'led_board' },
    ],
    evolutionType: 'age',
    maxLevel: 5
  },
  industry: {
    levels: [
      { name: "Taller", threshold: 0, color: '#7A7A7A', size: 0.5, icon: 'tools', animation: 'spark' },
      { name: "Fábrica", threshold: 90, color: '#888888', size: 0.6, icon: 'factory', animation: 'smoke_stack' },
      { name: "Fundición", threshold: 240, color: '#969696', size: 0.7, icon: 'gears', animation: 'gear_turn' },
      { name: "Complejo Industrial", threshold: 420, color: '#A5A5A5', size: 0.8, icon: 'industrial_complex', animation: 'crane_move' },
      { name: "Zona Industrial", threshold: 720, color: '#B3B3B3', size: 0.9, icon: 'warehouse', animation: 'conveyor' },
      { name: "Polígono", threshold: 1100, color: '#C1C1C1', size: 1.0, icon: 'power', animation: 'high_voltage' },
    ],
    evolutionType: 'age',
    maxLevel: 5
  }
};

export class VisualEvolution {
  constructor() {
    this.cellAges = new Map();
    this.lastUpdate = Date.now();
  }

  updateCellAge(gridX, gridY, zoneType) {
    const key = `${gridX},${gridY}`;
    if (!this.cellAges.has(key)) {
      this.cellAges.set(key, 0);
    }
  }

  /** Call when a card overwrites an existing cell — resets evolution progress */
  resetCellAge(gridX, gridY) {
    const key = `${gridX},${gridY}`;
    this.cellAges.set(key, 0);
  }

  tick(deltaSeconds) {
    for (const [key, age] of this.cellAges) {
      this.cellAges.set(key, age + deltaSeconds);
    }
  }

  getCellEvolutionLevel(gridX, gridY, zoneType) {
    const key = `${gridX},${gridY}`;
    const age = this.cellAges.get(key) || 0;
    const evolution = CELL_EVOLUTIONS[zoneType];
    if (!evolution) return 0;

    let level = 0;
    for (let i = evolution.levels.length - 1; i >= 0; i--) {
      if (age >= evolution.levels[i].threshold) {
        level = i;
        break;
      }
    }
    return level;
  }

  getCellVisual(gridX, gridY, zoneType) {
    const key = `${gridX},${gridY}`;
    const age = this.cellAges.get(key) || 0;
    const level = this.getCellEvolutionLevel(gridX, gridY, zoneType);
    const evolution = CELL_EVOLUTIONS[zoneType];
    if (!evolution) return null;

    const levelData = evolution.levels[level];
    return {
      ...levelData,
      level,
      maxLevel: evolution.maxLevel,
      animation: levelData.animation,
      nextLevelThreshold: level < evolution.maxLevel ? evolution.levels[level + 1].threshold : null,
      progressToNext: level < evolution.maxLevel
        ? (age - levelData.threshold) / (evolution.levels[level + 1].threshold - levelData.threshold)
        : 1
    };
  }

  serialize() {
    return Array.from(this.cellAges.entries());
  }

  deserialize(data) {
    this.cellAges = new Map(data);
  }

  clear() {
    this.cellAges.clear();
  }
}
