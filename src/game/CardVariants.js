export const CARD_VARIANTS = {
  normal: {
    name: 'Normal',
    color: '#FFFFFF',
    bonus: 0,
    probability: 0.70,
    borderColor: '#CCCCCC'
  },
  silver: {
    name: 'Plata',
    color: '#E8E8E8',
    bonus: 0.10,
    probability: 0.25,
    borderColor: '#C0C0C0',
    shimmer: true
  },
  gold: {
    name: 'Oro',
    color: '#FFD700',
    bonus: 0.25,
    probability: 0.05,
    borderColor: '#DAA520',
    shimmer: true,
    particles: true
  }
};

export function rollCardVariant(goldChanceBoost = 0) {
  const roll = Math.random();
  let cumulative = 0;
  const variants = Object.entries(CARD_VARIANTS);

  // Adjust gold probability if there's a boost
  const adjustedVariants = variants.map(([key, def]) => {
    if (key === 'gold' && goldChanceBoost > 0) {
      return [key, { ...def, probability: Math.min(0.4, def.probability + goldChanceBoost) }];
    }
    return [key, def];
  });

  // Renormalize
  const total = adjustedVariants.reduce((s, [, d]) => s + d.probability, 0);
  for (const [variant, def] of adjustedVariants) {
    cumulative += def.probability / total;
    if (roll < cumulative) return variant;
  }
  return 'normal';
}

export function getVariantBonus(variant) {
  const variantDef = CARD_VARIANTS[variant];
  return variantDef ? variantDef.bonus : 0;
}
