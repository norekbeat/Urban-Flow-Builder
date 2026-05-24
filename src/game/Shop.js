import { TIER_DEFINITIONS, shuffleArray } from './Terrain.js';
import { rollCardVariant } from './CardVariants.js';

let cardIdCounter = 0;

function generateUUID() {
  return 'card_' + (++cardIdCounter) + '_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

export function generateCard(tier = null, demand = null, eventScheduler = null) {
  let selectedTier = tier;

  if (!selectedTier) {
    // Apply rare tier boost from events (e.g. premium_packs)
    const rareTierBoost = eventScheduler?.getActiveEffect?.('rareTierBoost') || 0;

    const roll = Math.random();
    let cumulative = 0;
    const tierEntries = Object.entries(TIER_DEFINITIONS);

    // Redistribute probability: compress common/uncommon and add to higher tiers
    const boostedProbs = tierEntries.map(([name, def]) => {
      if (name === 'epic' || name === 'legendary') {
        return def.probability + rareTierBoost * def.probability;
      }
      return def.probability - rareTierBoost * def.probability * 0.5;
    });
    const totalProb = boostedProbs.reduce((a, b) => a + b, 0);

    for (let i = 0; i < tierEntries.length; i++) {
      cumulative += boostedProbs[i] / totalProb;
      if (roll < cumulative) {
        selectedTier = tierEntries[i][0];
        break;
      }
    }
    if (!selectedTier) selectedTier = 'common';
  }

  const tierDef = TIER_DEFINITIONS[selectedTier];
  const patterns = tierDef.patterns;
  const patternIndex = Math.floor(Math.random() * patterns.length);
  const basePattern = patterns[patternIndex];

  const quadrants = buildQuadrantsFromPattern(basePattern, selectedTier, demand);

  // Apply gold rush boost from events
  const goldChanceBoost = eventScheduler?.getActiveEffect?.('goldChanceBoost') || 0;
  const variant = rollCardVariant(goldChanceBoost);

  return {
    id: generateUUID(),
    tier: selectedTier,
    quadrants: quadrants,
    rotation: 0,
    price: tierDef.price,
    variant: variant
  };
}

function buildQuadrantsFromPattern(pattern, tier, demand) {
  const types = ['residential', 'park', 'commerce', 'industry'];
  let quadrantCounts = [pattern[0], pattern[1], pattern[2], pattern[3]];

  if (demand) {
    const weights = [
      Math.max(0.1, 1 + demand.residential / 100),
      1,
      Math.max(0.1, 1 + demand.commerce / 100),
      Math.max(0.1, 1 + demand.industry / 100)
    ];

    const totalWeight = weights.reduce((a, b) => a + b, 0);
    const normalizedWeights = weights.map(w => w / totalWeight);

    let maxIdx = 0;
    let maxCount = quadrantCounts[0];
    for (let i = 1; i < 4; i++) {
      if (quadrantCounts[i] > maxCount) {
        maxCount = quadrantCounts[i];
        maxIdx = i;
      }
    }

    if (maxCount > 0 && Math.random() < 0.3) {
      const bonusType = types[maxIdx];
      const bonusIdx = types.indexOf(bonusType);
      if (bonusIdx >= 0) {
        const extraWeight = 0.2;
        const newWeights = [...normalizedWeights];
        newWeights[bonusIdx] += extraWeight;
        const sum = newWeights.reduce((a, b) => a + b, 0);
        const finalWeights = newWeights.map(w => w / sum);

        const remainingEmpty = 4 - quadrantCounts.reduce((a, b) => a + b, 0);
        for (let i = 0; i < remainingEmpty; i++) {
          const r = Math.random();
          let cumulative = 0;
          for (let j = 0; j < 4; j++) {
            cumulative += finalWeights[j];
            if (r < cumulative) {
              quadrantCounts[j]++;
              break;
            }
          }
        }
      }
    }
  }

  const quadrants = [];
  for (let i = 0; i < 4; i++) {
    const count = quadrantCounts[i];
    for (let j = 0; j < count; j++) {
      const isBonus = (tier === 'epic' || tier === 'legendary') && quadrants.length === 0;
      quadrants.push({ type: types[i], bonus: isBonus });
    }
  }

  const emptyCount = 4 - quadrants.length;
  for (let i = 0; i < emptyCount; i++) {
    quadrants.push({ type: 'empty', bonus: false });
  }

  return shuffleArray(quadrants);
}

export function calculatePrice(tier, cardsPlaced, upgrades = {}, currentHandSize = 0) {
  const basePrice = TIER_DEFINITIONS[tier].price;
  const inflationMultiplier = 1 + (cardsPlaced * 0.02);

  let handSizeModifier = 1;
  if (upgrades.warehouseExpand) {
    const extraSlots = upgrades.warehouseExpand * 3;
    const maxHandSize = 8 + extraSlots;
    if (currentHandSize > maxHandSize) {
      handSizeModifier = 1 + ((currentHandSize - maxHandSize) * 0.02);
    }
  }

  return Math.floor(basePrice * inflationMultiplier * handSizeModifier);
}

export function getTierDisplayInfo(tier) {
  const def = TIER_DEFINITIONS[tier];
  return {
    name: def.name,
    color: def.color,
    price: def.price
  };
}

export function canPlayerAccessTier(tier, unlocks) {
  const tierOrder = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
  const tierIndex = tierOrder.indexOf(tier);
  const unlockedIndex = tierOrder.indexOf(Object.keys(unlocks).find(k => unlocks[k])) || 0;
  return tierIndex <= Math.max(1, unlockedIndex + 1);
}