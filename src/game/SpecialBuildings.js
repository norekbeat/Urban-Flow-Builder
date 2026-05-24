export const SPECIAL_BUILDINGS = {
  town_hall: {
    id: 'town_hall',
    name: 'Ayuntamiento',
    category: 'SMALL',
    type: 'Civismo',
    matrix: [[1,1],[1,1]],
    effects: { happiness: 1 },
    cost: 0,
    maintenance: 2,
    prestige: 0.1,
    unlockPopulation: 0,
    isUnique: true,
    isFirstBuilding: true,
    repairable: true
  },
  hospital: {
    id: 'hospital',
    name: 'Hospital General',
    category: 'SMALL',
    type: 'Salud',
    matrix: [[1,1],[1,0]],
    effects: { happiness: 3 },
    cost: 500,
    maintenance: 5,
    prestige: 0.2,
    unlockPopulation: 50,
    isUnique: true,
    isFirstBuilding: false,
    repairable: true
  },
  stadium: {
    id: 'stadium',
    name: 'Estadio de la Ciudad',
    category: 'SMALL',
    type: 'Ocio',
    matrix: [[1,1],[1,1]],
    effects: { happiness: 4 },
    cost: 1000,
    maintenance: 8,
    prestige: 0.3,
    unlockPopulation: 100,
    isUnique: true,
    isFirstBuilding: false,
    repairable: true
  },
  school: {
    id: 'school',
    name: 'Colegio',
    category: 'SMALL',
    type: 'Educación',
    matrix: [[1,1]],
    effects: { happiness: 2 },
    cost: 300,
    maintenance: 3,
    prestige: 0.15,
    unlockPopulation: 30,
    isUnique: true,
    isFirstBuilding: false,
    repairable: true
  },
  bus_station: {
    id: 'bus_station',
    name: 'Est. de Autobuses',
    category: 'SMALL',
    type: 'Transporte',
    matrix: [[1],[1]],
    effects: { happiness: 2 },
    cost: 250,
    maintenance: 3,
    prestige: 0.15,
    unlockPopulation: 20,
    isUnique: true,
    isFirstBuilding: false,
    repairable: true
  },
  police: {
    id: 'police',
    name: 'Comisaría Central',
    category: 'SMALL',
    type: 'Seguridad',
    matrix: [[1]],
    effects: { happiness: 2 },
    cost: 200,
    maintenance: 2,
    prestige: 0.15,
    unlockPopulation: 15,
    isUnique: true,
    isFirstBuilding: false,
    repairable: true
  },
  fire_station: {
    id: 'fire_station',
    name: 'Parque de Bomberos',
    category: 'SMALL',
    type: 'Seguridad',
    matrix: [[1]],
    effects: { happiness: 2 },
    cost: 200,
    maintenance: 2,
    prestige: 0.15,
    unlockPopulation: 15,
    isUnique: true,
    isFirstBuilding: false,
    repairable: true
  },
  monument: {
    id: 'monument',
    name: 'Obelisco Histórico',
    category: 'SMALL',
    type: 'Monumento',
    matrix: [[1]],
    effects: { happiness: 1 },
    cost: 100,
    maintenance: 1,
    prestige: 0.05,
    unlockPopulation: 0,
    isUnique: false,
    isFirstBuilding: false,
    repairable: false
  },
  university: {
    id: 'university',
    name: 'Campus Universitario',
    category: 'LARGE',
    type: 'Educación Superior',
    matrix: [[1,1,1],[1,1,1],[1,1,1]],
    effects: { happiness: 15 },
    cost: 5000,
    maintenance: 20,
    prestige: 1.0,
    unlockPopulation: 200,
    isUnique: true,
    isFirstBuilding: false,
    repairable: true
  },
  mega_park: {
    id: 'mega_park',
    name: 'Parque del Retiro',
    category: 'LARGE',
    type: 'Ocio Masivo',
    matrix: [[1,1,1,1],[1,1,1,1],[1,1,1,1]],
    effects: { happiness: 20 },
    cost: 8000,
    maintenance: 25,
    prestige: 1.5,
    unlockPopulation: 300,
    isUnique: true,
    isFirstBuilding: false,
    repairable: true
  },
  mega_mall: {
    id: 'mega_mall',
    name: 'Mega Centro Comercial',
    category: 'LARGE',
    type: 'Comercio',
    matrix: [[1,1,1],[1,1,1],[1,1,0]],
    effects: { happiness: 10, incomeBoost: 0.05 },
    cost: 6000,
    maintenance: 18,
    prestige: 1.2,
    unlockPopulation: 250,
    isUnique: true,
    isFirstBuilding: false,
    repairable: true
  },
  industrial_complex: {
    id: 'industrial_complex',
    name: 'Polígono Industrial Principal',
    category: 'LARGE',
    type: 'Industria',
    matrix: [[1,1,1,1],[1,1,1,1]],
    effects: { employment: 20, pollutionReduction: 0.1 },
    cost: 4000,
    maintenance: 15,
    prestige: 0.8,
    unlockPopulation: 150,
    isUnique: true,
    isFirstBuilding: false,
    repairable: true
  }
};

export class SpecialBuildingsManager {
  constructor() {
    this.placed = [];
    this.purchasedIds = [];
    this.cityName = null;
    this.cityNameSet = false;
  }

  getUnlocked(currentPopulation) {
    return Object.values(SPECIAL_BUILDINGS).filter(b => b.unlockPopulation <= currentPopulation);
  }

  getAvailable(currentPopulation) {
    const unlocked = this.getUnlocked(currentPopulation);
    return unlocked.filter(b => {
      if (b.isUnique) {
        return !this.placed.some(p => p.id === b.id) && !this.purchasedIds.includes(b.id);
      }
      return !this.purchasedIds.includes(b.id);
    });
  }

  isTownHallActive() {
    const th = this.placed.find(p => p.id === 'town_hall');
    return th && !th.isDisabled;
  }

  canBuyCard() {
    return this.isTownHallActive();
  }

  getTotalHappiness() {
    let total = 0;
    for (const placed of this.placed) {
      if (placed.isDisabled) continue;
      const def = SPECIAL_BUILDINGS[placed.id];
      if (def?.effects?.happiness) total += def.effects.happiness;
    }
    return total;
  }

  getTotalMaintenance() {
    let total = 0;
    for (const placed of this.placed) {
      if (placed.isDisabled) continue;
      const def = SPECIAL_BUILDINGS[placed.id];
      if (def) total += def.maintenance;
    }
    return total;
  }

  getTotalPrestigeBonus() {
    let total = 0;
    for (const placed of this.placed) {
      if (placed.isDisabled) continue;
      const def = SPECIAL_BUILDINGS[placed.id];
      if (def) total += def.prestige;
    }
    return total;
  }

  disable(buildingId) {
    const placed = this.placed.find(p => p.id === buildingId);
    if (placed) placed.isDisabled = true;
  }

  repair(buildingId) {
    const placed = this.placed.find(p => p.id === buildingId);
    if (placed) placed.isDisabled = false;
  }

  addPurchased(buildingId) {
    if (!this.purchasedIds.includes(buildingId)) {
      this.purchasedIds.push(buildingId);
    }
  }

  removePurchased(buildingId) {
    this.purchasedIds = this.purchasedIds.filter(id => id !== buildingId);
  }

  isPurchased(buildingId) {
    return this.purchasedIds.includes(buildingId);
  }

  isPlaced(buildingId) {
    return this.placed.some(p => p.id === buildingId);
  }

  serialize() {
    return JSON.stringify({
      placed: this.placed,
      purchasedIds: this.purchasedIds,
      cityName: this.cityName,
      cityNameSet: this.cityNameSet
    });
  }

  deserialize(data) {
    try {
      const d = JSON.parse(data);
      this.placed = d.placed || [];
      this.purchasedIds = d.purchasedIds || [];
      this.cityName = d.cityName || null;
      this.cityNameSet = d.cityNameSet || false;
    } catch (e) {
      console.warn('Failed to deserialize special buildings:', e);
    }
  }

  clear() {
    this.placed = [];
    this.purchasedIds = [];
    this.cityName = null;
    this.cityNameSet = false;
  }
}

export const specialBuildingsManager = new SpecialBuildingsManager();

export function rotateMatrix(matrix, rotation) {
  const steps = (((rotation % 360) + 360) % 360) / 90;
  let result = matrix;
  for (let i = 0; i < steps; i++) {
    const rows = result.length;
    const cols = result[0].length;
    const rotated = [];
    for (let c = 0; c < cols; c++) {
      const newRow = [];
      for (let r = rows - 1; r >= 0; r--) {
        newRow.push(result[r][c]);
      }
      rotated.push(newRow);
    }
    result = rotated;
  }
  return result;
}