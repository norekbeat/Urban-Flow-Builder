import { describe, it, expect } from 'vitest';
import { ZONE_TYPES, TIER_DEFINITIONS, getZoneColor, getZoneEmoji, shuffleArray, rotateQuadrants } from '../../src/game/Terrain.js';

describe('Terrain', () => {
  describe('ZONE_TYPES', () => {
    it('should have all zone types', () => {
      expect(ZONE_TYPES.residential).toBeDefined();
      expect(ZONE_TYPES.park).toBeDefined();
      expect(ZONE_TYPES.commerce).toBeDefined();
      expect(ZONE_TYPES.industry).toBeDefined();
      expect(ZONE_TYPES.empty).toBeDefined();
    });

    it('should have correct colors for zones', () => {
      expect(ZONE_TYPES.residential.color).toBe('#F4A261');
      expect(ZONE_TYPES.park.color).toBe('#2A9D8F');
      expect(ZONE_TYPES.commerce.color).toBe('#264653');
      expect(ZONE_TYPES.industry.color).toBe('#6C757D');
    });

    it('should define tax contributions', () => {
      expect(ZONE_TYPES.residential.taxContribution).toBeDefined();
      expect(ZONE_TYPES.commerce.taxContribution).toBeDefined();
      expect(ZONE_TYPES.industry.taxContribution).toBeDefined();
    });

    it('should define happiness for parks', () => {
      expect(ZONE_TYPES.park.happinessContribution).toBeGreaterThan(0);
    });

    it('should define pollution for industry', () => {
      expect(ZONE_TYPES.industry.pollution).toBeDefined();
      expect(ZONE_TYPES.industry.pollution).toBeGreaterThan(0);
    });
  });

  describe('TIER_DEFINITIONS', () => {
    it('should have all tier definitions', () => {
      expect(TIER_DEFINITIONS.common).toBeDefined();
      expect(TIER_DEFINITIONS.uncommon).toBeDefined();
      expect(TIER_DEFINITIONS.rare).toBeDefined();
      expect(TIER_DEFINITIONS.epic).toBeDefined();
      expect(TIER_DEFINITIONS.legendary).toBeDefined();
    });

    it('should have correct probabilities that sum to 1', () => {
      const sum = Object.values(TIER_DEFINITIONS).reduce((acc, tier) => acc + tier.probability, 0);

      expect(sum).toBeCloseTo(1, 2);
    });

    it('should have increasing prices for higher tiers', () => {
      expect(TIER_DEFINITIONS.common.price).toBeLessThan(TIER_DEFINITIONS.uncommon.price);
      expect(TIER_DEFINITIONS.uncommon.price).toBeLessThan(TIER_DEFINITIONS.rare.price);
      expect(TIER_DEFINITIONS.rare.price).toBeLessThan(TIER_DEFINITIONS.epic.price);
      expect(TIER_DEFINITIONS.epic.price).toBeLessThan(TIER_DEFINITIONS.legendary.price);
    });

    it('should have patterns for each tier', () => {
      for (const [tierName, tier] of Object.entries(TIER_DEFINITIONS)) {
        expect(tier.patterns).toBeDefined();
        expect(tier.patterns.length).toBeGreaterThan(0);
        for (const pattern of tier.patterns) {
          expect(pattern).toHaveLength(4);
          const sum = pattern.reduce((a, b) => a + b, 0);
          expect(sum).toBeLessThanOrEqual(4);
        }
      }
    });

    it('should mark epic and legendary as having bonus', () => {
      expect(TIER_DEFINITIONS.epic.hasBonus).toBe(true);
      expect(TIER_DEFINITIONS.legendary.hasBonus).toBe(true);
    });
  });

  describe('getZoneColor', () => {
    it('should return correct color for known zones', () => {
      expect(getZoneColor('residential')).toBe('#F4A261');
      expect(getZoneColor('park')).toBe('#2A9D8F');
      expect(getZoneColor('commerce')).toBe('#264653');
      expect(getZoneColor('industry')).toBe('#6C757D');
    });

    it('should return default color for unknown zones', () => {
      expect(getZoneColor('unknown')).toBe('#E9ECEF');
      expect(getZoneColor('')).toBe('#E9ECEF');
    });
  });

  describe('getZoneEmoji', () => {
    it('should return emoji for known zones', () => {
      expect(getZoneEmoji('residential')).toBe('house');
      expect(getZoneEmoji('park')).toBe('park');
      expect(getZoneEmoji('commerce')).toBe('commerce');
      expect(getZoneEmoji('industry')).toBe('industry');
    });

    it('should return empty string for unknown zones', () => {
      expect(getZoneEmoji('unknown')).toBe('');
    });
  });

  describe('shuffleArray', () => {
    it('should return array of same length', () => {
      const original = [1, 2, 3, 4];
      const shuffled = shuffleArray(original);

      expect(shuffled).toHaveLength(original.length);
    });

    it('should contain all original elements', () => {
      const original = [1, 2, 3, 4];
      const shuffled = shuffleArray(original);

      original.forEach(item => {
        expect(shuffled).toContain(item);
      });
    });

    it('should not modify original array', () => {
      const original = [1, 2, 3, 4];
      const originalCopy = [...original];
      shuffleArray(original);

      expect(original).toEqual(originalCopy);
    });
  });

  describe('rotateQuadrants', () => {
    it('should rotate quadrants 90 degrees', () => {
      const quadrants = [
        { type: 'residential' },
        { type: 'park' },
        { type: 'commerce' },
        { type: 'industry' }
      ];

      const rotated = rotateQuadrants(quadrants, 90);

      expect(rotated[0].type).toBe('commerce');
      expect(rotated[3].type).toBe('park');
    });

    it('should rotate quadrants 180 degrees', () => {
      const quadrants = [
        { type: 'residential' },
        { type: 'park' },
        { type: 'commerce' },
        { type: 'industry' }
      ];

      const rotated = rotateQuadrants(quadrants, 180);

      expect(rotated[0].type).toBe('industry');
      expect(rotated[2].type).toBe('park');
    });

    it('should rotate quadrants 270 degrees', () => {
      const quadrants = [
        { type: 'residential' },
        { type: 'park' },
        { type: 'commerce' },
        { type: 'industry' }
      ];

      const rotated = rotateQuadrants(quadrants, 270);

      expect(rotated[0].type).toBe('park');
      expect(rotated[1].type).toBe('industry');
    });

    it('should return same array for 0 rotation', () => {
      const quadrants = [
        { type: 'residential' },
        { type: 'park' },
        { type: 'commerce' },
        { type: 'industry' }
      ];

      const rotated = rotateQuadrants(quadrants, 0);

      expect(rotated).toEqual(quadrants);
    });

    it('should not modify original array', () => {
      const quadrants = [
        { type: 'residential' },
        { type: 'park' },
        { type: 'commerce' },
        { type: 'industry' }
      ];

      const original = [...quadrants];
      rotateQuadrants(quadrants, 90);

      expect(quadrants).toEqual(original);
    });
  });
});