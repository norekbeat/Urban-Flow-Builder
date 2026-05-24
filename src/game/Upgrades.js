export const UPGRADES = {
  warehouse: {
    id: 'warehouse',
    name: 'Almacén municipal',
    description: 'Reduce la decadencia de cartas del 5% al 2%',
    baseCost: 100,
    maxLevel: 3,
    effect: (level) => ({ decayReduction: level * 0.015 }),
    costMultiplier: 1.5
  },
  disasterInsurance: {
    id: 'disasterInsurance',
    name: 'Seguro contra desastres',
    description: 'Inmunidad total a desastres',
    baseCost: 250,
    maxLevel: 1,
    effect: (level) => ({ disasterImmunity: level > 0 }),
    costMultiplier: 1
  },
  antiCorruption: {
    id: 'antiCorruption',
    name: 'Oficina anticorrupción',
    description: 'Reduce drásticamente la corrupción',
    baseCost: 200,
    maxLevel: 3,
    effect: (level) => ({ corruptionReduction: level * 0.25 }),
    costMultiplier: 1.8
  },
  warehouseExpand: {
    id: 'warehouseExpand',
    name: 'Expandir almacén',
    description: '+3 espacios de mano sin inflación',
    baseCost: 150,
    maxLevel: 5,
    effect: (level) => ({ extraHandSlots: level * 3 }),
    costMultiplier: 2
  },
  repairDept: {
    id: 'repairDept',
    name: 'Departamento de obras',
    description: 'Permite reparar 1 zona corrompida',
    baseCost: 300,
    maxLevel: 3,
    effect: (level) => ({ repairsAvailable: level }),
    costMultiplier: 1.5
  },
  taxRate: {
    id: 'taxRate',
    name: '+Tasa impuestos',
    description: '+20% ingresos por impuestos',
    baseCost: 100,
    maxLevel: 10,
    effect: (level) => ({ taxBonus: level * 0.20 }),
    costMultiplier: 1.4
  },
  popGrowth: {
    id: 'popGrowth',
    name: '+Crecimiento poblacional',
    description: '+25% crecimiento de población',
    baseCost: 120,
    maxLevel: 10,
    effect: (level) => ({ popGrowthBonus: level * 0.25 }),
    costMultiplier: 1.5
  },
  cardRarity: {
    id: 'cardRarity',
    name: '+Rareza cartas',
    description: '+5% probabilidad de tier superior',
    baseCost: 180,
    maxLevel: 5,
    effect: (level) => ({ rarityBonus: level * 0.05 }),
    costMultiplier: 2
  },
  adjacencyBonus: {
    id: 'adjacencyBonus',
    name: '+Bonus adyacencia',
    description: '+15% bonus por adyacencia',
    baseCost: 150,
    maxLevel: 5,
    effect: (level) => ({ adjacencyBonusValue: level * 0.15 }),
    costMultiplier: 1.8
  },
  scratchBrush: {
    id: 'scratchBrush',
    name: 'Broca gruesa',
    description: '+4px grosor de broca al rascar',
    baseCost: 200,
    maxLevel: 5,
    effect: (level) => ({ scratchBrushSize: 22 + level * 4 }),
    costMultiplier: 1.6
  },
  scratchThreshold: {
    id: 'scratchThreshold',
    name: 'Rascado facil',
    description: '-6% porcentaje necesario de rascado',
    baseCost: 250,
    maxLevel: 5,
    effect: (level) => ({ scratchThreshold: 0.96 - level * 0.062 }),
    costMultiplier: 1.7
  }
};

export function getUpgradeCost(upgradeId, currentLevel) {
  const upgrade = UPGRADES[upgradeId];
  if (!upgrade) return Infinity;

  if (currentLevel >= upgrade.maxLevel) return Infinity;

  return Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, currentLevel));
}

export function canBuyUpgrade(upgradeId, currentLevel, money) {
  const cost = getUpgradeCost(upgradeId, currentLevel);
  return money >= cost && currentLevel < UPGRADES[upgradeId].maxLevel;
}

export function getUpgradeEffect(upgradeId, level) {
  const upgrade = UPGRADES[upgradeId];
  if (!upgrade) return {};

  return upgrade.effect(level);
}

export function getAllUpgrades() {
  return Object.values(UPGRADES);
}

export function getUnlockedUpgrades(prestigeCount) {
  const basicUpgrades = ['warehouse', 'disasterInsurance', 'antiCorruption', 'warehouseExpand', 'repairDept', 'taxRate', 'popGrowth', 'cardRarity', 'adjacencyBonus', 'scratchBrush', 'scratchThreshold'];

  const unlockMap = {
    0: ['warehouse', 'disasterInsurance', 'antiCorruption', 'warehouseExpand', 'repairDept', 'taxRate', 'popGrowth', 'cardRarity', 'adjacencyBonus', 'scratchBrush', 'scratchThreshold'],
    1: ['warehouse', 'disasterInsurance', 'antiCorruption', 'warehouseExpand', 'repairDept', 'taxRate', 'popGrowth', 'cardRarity', 'adjacencyBonus', 'scratchBrush', 'scratchThreshold'],
    2: ['warehouse', 'disasterInsurance', 'antiCorruption', 'warehouseExpand', 'repairDept', 'taxRate', 'popGrowth', 'cardRarity', 'adjacencyBonus', 'scratchBrush', 'scratchThreshold']
  };

  return unlockMap[Math.min(prestigeCount, 2)] || unlockMap[2];
}