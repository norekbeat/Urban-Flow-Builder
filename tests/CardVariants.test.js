import { describe, it, expect, beforeEach } from 'vitest';
import { CARD_VARIANTS, rollCardVariant, getVariantBonus } from '../../src/game/CardVariants.js';

describe('CardVariants', () => {
  describe('CARD_VARIANTS', () => {
    it('should have normal, silver, and gold variants', () => {
      expect(CARD_VARIANTS.normal).toBeDefined();
      expect(CARD_VARIANTS.silver).toBeDefined();
      expect(CARD_VARIANTS.gold).toBeDefined();
    });

    it('should have correct probabilities that sum to 1', () => {
      const sum = Object.values(CARD_VARIANTS).reduce((acc, variant) => acc + variant.probability, 0);

      expect(sum).toBeCloseTo(1, 2);
    });

    it('should have increasing bonuses for higher variants', () => {
      expect(CARD_VARIANTS.normal.bonus).toBe(0);
      expect(CARD_VARIANTS.silver.bonus).toBe(0.10);
      expect(CARD_VARIANTS.gold.bonus).toBe(0.25);
    });

    it('should have shimmer for special variants', () => {
      expect(CARD_VARIANTS.normal.shimmer).toBeUndefined();
      expect(CARD_VARIANTS.silver.shimmer).toBe(true);
      expect(CARD_VARIANTS.gold.shimmer).toBe(true);
    });
  });

  describe('rollCardVariant', () => {
    it('should return a valid variant', () => {
      const variant = rollCardVariant();

      expect(['normal', 'silver', 'gold']).toContain(variant);
    });

    it('should return normal variant most of the time', () => {
      const results = [];
      for (let i = 0; i < 1000; i++) {
        results.push(rollCardVariant());
      }

      const normalCount = results.filter(r => r === 'normal').length;
      expect(normalCount).toBeGreaterThan(400);
    });

    it('should occasionally return silver', () => {
      const results = [];
      for (let i = 0; i < 1000; i++) {
        results.push(rollCardVariant());
      }

      const silverCount = results.filter(r => r === 'silver').length;
      expect(silverCount).toBeGreaterThan(0);
    });

    it('should rarely return gold', () => {
      const results = [];
      for (let i = 0; i < 1000; i++) {
        results.push(rollCardVariant());
      }

      const goldCount = results.filter(r => r === 'gold').length;
      expect(goldCount).toBeGreaterThan(0);
    });
  });

  describe('getVariantBonus', () => {
    it('should return correct bonus for normal', () => {
      expect(getVariantBonus('normal')).toBe(0);
    });

    it('should return correct bonus for silver', () => {
      expect(getVariantBonus('silver')).toBe(0.10);
    });

    it('should return correct bonus for gold', () => {
      expect(getVariantBonus('gold')).toBe(0.25);
    });

    it('should return 0 for unknown variant', () => {
      expect(getVariantBonus('unknown')).toBe(0);
    });
  });
});