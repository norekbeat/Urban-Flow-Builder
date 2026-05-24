export const ZONE_TYPES = {
  residential: {
    color: '#F4A261',
    label: 'Residencial',
    icon: 'house',
    taxContribution: 1.0,
    populationContribution: 1,
    capacity: 10,
    bonusCapacity: 15,
    emoji: 'house'
  },
  park: {
    color: '#2A9D8F',
    label: 'Parque',
    icon: 'park',
    happinessContribution: 1,
    serviceRadius: 3,
    emoji: 'park'
  },
  commerce: {
    color: '#264653',
    label: 'Comercial',
    icon: 'commerce',
    taxContribution: 3.0,
    jobs: 4,
    bonusJobs: 6,
    emoji: 'commerce'
  },
  industry: {
    color: '#6C757D',
    label: 'Industrial',
    icon: 'industry',
    taxContribution: 1.8,
    jobs: 4,
    bonusJobs: 6,
    pollution: 2,
    emoji: 'industry'
  },
  empty: {
    color: '#E9ECEF',
    label: 'Vacío',
    icon: '',
    emoji: ''
  }
};

export const TIER_DEFINITIONS = {
  common: {
    name: 'Común',
    price: 200,
    probability: 0.50,
    color: '#9CA3AF',
    patterns: [
      [3, 1, 0, 0],  // más residencial, sin comercial
      [3, 0, 0, 1],  // residencial + industria
      [2, 1, 0, 1],  // residencial dominante
      [2, 2, 0, 0],  // residencial + parque
      [2, 0, 1, 1],  // mixto con poco comercial
      [4, 0, 0, 0],  // todo residencial
      [1, 1, 1, 1],  // equilibrado
    ],
  },
  uncommon: {
    name: 'Poco común',
    price: 600,
    probability: 0.30,
    color: '#10B981',
    patterns: [
      [3, 1, 0, 0],  // residencial + parque
      [2, 1, 0, 1],  // residencial dominante
      [2, 2, 0, 0],  // residencial + parque
      [1, 1, 1, 1],  // equilibrado
      [2, 0, 0, 2],  // residencial + industria
    ],
  },
  rare: {
    name: 'Raro',
    price: 1500,
    probability: 0.12,
    color: '#3B82F6',
    patterns: [
      [2, 1, 1, 0],  // residencial dominante con poco comercial
      [3, 0, 1, 0],  // mucho residencial
      [2, 0, 0, 2],  // residencial + industria
      [1, 1, 1, 1],  // equilibrado
    ],
  },
  epic: {
    name: 'Épico',
    price: 4000,
    probability: 0.06,
    color: '#8B5CF6',
    patterns: [
      [3, 1, 0, 0],  // residencial + parque
      [2, 1, 0, 1],  // residencial dominante
      [2, 2, 0, 0],  // residencial + parque
    ],
    hasBonus: true,
  },
  legendary: {
    name: 'Legendario',
    price: 10000,
    probability: 0.02,
    color: '#F59E0B',
    patterns: [
      [4, 0, 0, 0],  // todo residencial
      [0, 4, 0, 0],  // todo parque
      [3, 1, 0, 0],  // residencial + parque
      [0, 0, 0, 4],  // todo industria
    ],
    hasBonus: true,
  },
};

export function getZoneColor(type) {
  return ZONE_TYPES[type]?.color || '#E9ECEF';
}

export function getZoneEmoji(type) {
  return ZONE_TYPES[type]?.emoji || '';
}

export function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function rotateQuadrants(quadrants, rotation) {
  const normalizedRotation = ((rotation % 360) + 360) % 360;
  if (normalizedRotation === 90) {
    return [quadrants[2], quadrants[0], quadrants[3], quadrants[1]];
  } else if (normalizedRotation === 180) {
    return [quadrants[3], quadrants[2], quadrants[1], quadrants[0]];
  } else if (normalizedRotation === 270) {
    return [quadrants[1], quadrants[3], quadrants[0], quadrants[2]];
  }
  return [...quadrants];
}