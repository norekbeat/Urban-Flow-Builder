import { describe, it, expect, beforeEach } from 'vitest';
import { generateCard, calculatePrice, getTierDisplayInfo, canPlayerAccessTier } from '../../src/game/Shop.js';
import { TIER_DEFINITIONS } from '../../src/game/Terrain.js';

describe('Shop', () => {
  describe('generateCard', () => {
    it('should generate a card with valid structure', () => {
      const card = generateCard('common');

      expect(card).toBeDefined();
      expect(card.id).toBeDefined();
      expect(card.tier).toBe('common');
      expect(card.quadrants).toHaveLength(4);
      expect(card.rotation).toBe(0);
      expect(card.price).toBe(TIER_DEFINITIONS.common.price);
    });

    it('should generate different tiers based on parameters', () => {
      const tiers = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
      const card = generateCard('rare');

      expect(card.tier).toBe('rare');
      expect(card.quadrants.length).toBe(4);
    });

    it('should assign a variant to each card', () => {
      const card = generateCard('common');

      expect(card.variant).toBeDefined();
      expect(['normal', 'silver', 'gold']).toContain(card.variant);
    });
  });

  describe('calculatePrice', () => {
    it('should return base price for first card', () => {
      const price = calculatePrice('common', 0);

      expect(price).toBe(200);
    });

    it('should increase price with cards placed', () => {
      const price10 = calculatePrice('common', 10);
      const price20 = calculatePrice('common', 20);

      expect(price10).toBeGreaterThan(200);
      expect(price20).toBeGreaterThan(price10);
    });

    it('should apply inflation multiplier correctly', () => {
      const basePrice = 200;
      const price = calculatePrice('common', 50);

      expect(price).toBe(400);
    });
  });

  describe('getTierDisplayInfo', () => {
    it('should return correct info for common tier', () => {
      const info = getTierDisplayInfo('common');

      expect(info.name).toBe('Común');
      expect(info.color).toBe('#9CA3AF');
      expect(info.price).toBe(200);
    });

    it('should return correct info for legendary tier', () => {
      const info = getTierDisplayInfo('legendary');

      expect(info.name).toBe('Legendario');
      expect(info.color).toBe('#F59E0B');
      expect(info.price).toBe(10000);
    });
  });

  describe('canPlayerAccessTier', () => {
    it('should allow access to common tier always', () => {
      expect(canPlayerAccessTier('common', {})).toBe(true);
      expect(canPlayerAccessTier('common', { common: true })).toBe(true);
    });

    it('should unlock next tier when common is unlocked', () => {
      const unlocks = { common: true };

      expect(canPlayerAccessTier('uncommon', unlocks)).toBe(true);
      expect(canPlayerAccessTier('rare', unlocks)).toBe(false);
    });

    it('should allow access based on unlocks object', () => {
      const unlocks = { uncommon: true, rare: true };

      expect(canPlayerAccessTier('uncommon', unlocks)).toBe(true);
      expect(canPlayerAccessTier('rare', unlocks)).toBe(true);
    });
  });
});